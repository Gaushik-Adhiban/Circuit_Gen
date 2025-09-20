from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
import uuid
from datetime import datetime, timezone
import json

# Import AI integration
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# In-memory storage for MVP
circuits_db = {}

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class ComponentModel(BaseModel):
    name: str
    type: str
    pins: Dict[str, str]
    position: Dict[str, float] = {"x": 0, "y": 0}

class ConnectionModel(BaseModel):
    from_component: str
    from_pin: str
    to_component: str
    to_pin: str

class CircuitModel(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    user_input: str
    components: List[ComponentModel]
    connections: List[ConnectionModel]
    arduino_code: str
    simulation_state: Dict[str, Any] = {}
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CircuitRequest(BaseModel):
    user_input: str
    session_id: str = Field(default_factory=lambda: str(uuid.uuid4()))

class CircuitResponse(BaseModel):
    id: str
    session_id: str
    components: List[ComponentModel]
    connections: List[ConnectionModel]
    arduino_code: str
    simulation_state: Dict[str, Any]

class SimulationUpdate(BaseModel):
    circuit_id: str
    component_id: str
    state: Dict[str, Any]

# AI Circuit Generation System
CIRCUIT_GENERATION_PROMPT = """You are CircuitGen AI, an expert electronics engineer who converts natural language descriptions into structured circuit designs.

IMPORTANT: You must respond with VALID JSON ONLY. No explanation, no markdown, just clean JSON.

Your task is to analyze the user's request and return ONLY a JSON response with this exact structure:

{
  "components": [
    {"name": "Arduino Uno", "type": "microcontroller", "pins": {"digital_13": "LED", "digital_2": "button", "gnd": "ground", "5v": "power"}},
    {"name": "LED (Red)", "type": "led", "pins": {"anode": "resistor", "cathode": "ground"}},
    {"name": "220Ω Resistor", "type": "resistor", "pins": {"pin1": "arduino_d13", "pin2": "led_anode"}},
    {"name": "Push Button", "type": "button", "pins": {"pin1": "arduino_d2", "pin2": "ground"}}
  ],
  "connections": [
    {"from_component": "Arduino Uno", "from_pin": "digital_13", "to_component": "220Ω Resistor", "to_pin": "pin1"},
    {"from_component": "220Ω Resistor", "from_pin": "pin2", "to_component": "LED (Red)", "to_pin": "anode"},
    {"from_component": "LED (Red)", "from_pin": "cathode", "to_component": "Arduino Uno", "to_pin": "gnd"},
    {"from_component": "Push Button", "from_pin": "pin1", "to_component": "Arduino Uno", "to_pin": "digital_2"},
    {"from_component": "Push Button", "from_pin": "pin2", "to_component": "Arduino Uno", "to_pin": "gnd"}
  ],
  "arduino_code": "void setup() {\n  pinMode(13, OUTPUT);\n  pinMode(2, INPUT_PULLUP);\n}\n\nvoid loop() {\n  if (digitalRead(2) == LOW) {\n    digitalWrite(13, HIGH);\n  } else {\n    digitalWrite(13, LOW);\n  }\n  delay(50);\n}",
  "simulation_state": {"led_on": false, "button_pressed": false}
}

RULES:
1. RESPOND WITH VALID JSON ONLY - NO EXTRA TEXT
2. Use common Arduino components: Arduino Uno, LEDs, resistors, buttons, sensors, motors  
3. Include proper pin assignments and connections
4. Generate complete, compilable Arduino code (use \\n for newlines in JSON)
5. Set initial simulation state for interactive components
6. Always include current-limiting resistors for LEDs
7. Use INPUT_PULLUP for buttons when appropriate
8. Make circuits match the user's specific request

User Request: """

async def generate_circuit(user_input: str, session_id: str) -> CircuitModel:
    """Generate circuit using Gemini AI"""
    try:
        # Initialize AI chat
        chat = LlmChat(
            api_key=os.environ['GOOGLE_AI_STUDIO_API_KEY'],
            session_id=session_id,
            system_message=CIRCUIT_GENERATION_PROMPT
        ).with_model("gemini", "gemini-1.5-flash")
        
        # Send user request
        user_message = UserMessage(text=user_input)
        response = await chat.send_message(user_message)
        
        # Parse AI response
        try:
            # Clean the response to extract JSON
            response_text = response.strip()
            
            # Remove markdown code blocks
            if response_text.startswith('```json'):
                response_text = response_text[7:]  # Remove ```json
            if response_text.startswith('```'):
                response_text = response_text[3:]  # Remove ```
            if response_text.endswith('```'):
                response_text = response_text[:-3]  # Remove ```
            
            # Clean control characters and invalid JSON characters
            import re
            response_text = re.sub(r'[\x00-\x1f\x7f-\x9f]', '', response_text)  # Remove control characters
            response_text = response_text.replace('\n', ' ').replace('\r', ' ')  # Replace newlines
            response_text = re.sub(r'\s+', ' ', response_text)  # Normalize whitespace
            
            # Find JSON content between braces
            start_brace = response_text.find('{')
            end_brace = response_text.rfind('}')
            
            if start_brace != -1 and end_brace != -1 and end_brace > start_brace:
                json_content = response_text[start_brace:end_brace + 1]
                circuit_data = json.loads(json_content)
            else:
                raise json.JSONDecodeError("No valid JSON found", response_text, 0)
            
            # Create CircuitModel
            components = [ComponentModel(**comp) for comp in circuit_data['components']]
            connections = [ConnectionModel(**conn) for conn in circuit_data['connections']]
            
            circuit = CircuitModel(
                session_id=session_id,
                user_input=user_input,
                components=components,
                connections=connections,
                arduino_code=circuit_data['arduino_code'],
                simulation_state=circuit_data.get('simulation_state', {})
            )
            
            return circuit
            
        except json.JSONDecodeError as e:
            # Fallback circuit for demo purposes
            logging.error(f"Failed to parse AI response: {e}")
            return create_fallback_circuit(user_input, session_id)
            
    except Exception as e:
        logging.error(f"AI generation failed: {e}")
        return create_fallback_circuit(user_input, session_id)

def create_fallback_circuit(user_input: str, session_id: str) -> CircuitModel:
    """Create a simple LED blink circuit as fallback"""
    components = [
        ComponentModel(
            name="Arduino Uno",
            type="microcontroller",
            pins={"digital_13": "LED", "gnd": "ground", "5v": "power"}
        ),
        ComponentModel(
            name="LED (Red)",
            type="led",
            pins={"anode": "resistor", "cathode": "ground"}
        ),
        ComponentModel(
            name="220Ω Resistor",
            type="resistor",
            pins={"pin1": "arduino_d13", "pin2": "led_anode"}
        )
    ]
    
    connections = [
        ConnectionModel(
            from_component="Arduino Uno",
            from_pin="digital_13",
            to_component="220Ω Resistor",
            to_pin="pin1"
        ),
        ConnectionModel(
            from_component="220Ω Resistor",
            from_pin="pin2",
            to_component="LED (Red)",
            to_pin="anode"
        ),
        ConnectionModel(
            from_component="LED (Red)",
            from_pin="cathode",
            to_component="Arduino Uno",
            to_pin="gnd"
        )
    ]
    
    arduino_code = """void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
}"""
    
    return CircuitModel(
        session_id=session_id,
        user_input=user_input,
        components=components,
        connections=connections,
        arduino_code=arduino_code,
        simulation_state={"led_on": False}
    )

# API Routes
@api_router.get("/")
async def root():
    return {"message": "CircuitGen AI Backend Ready"}

@api_router.post("/generate-circuit", response_model=CircuitResponse)
async def generate_circuit_endpoint(request: CircuitRequest):
    """Generate a circuit from natural language description"""
    try:
        # Generate circuit using AI
        circuit = await generate_circuit(request.user_input, request.session_id)
        
        # Store in memory for MVP
        circuit_dict = circuit.dict()
        circuit_dict['timestamp'] = circuit_dict['timestamp'].isoformat()
        circuits_db[circuit.id] = circuit_dict
        
        # Return response
        return CircuitResponse(
            id=circuit.id,
            session_id=circuit.session_id,
            components=circuit.components,
            connections=circuit.connections,
            arduino_code=circuit.arduino_code,
            simulation_state=circuit.simulation_state
        )
        
    except Exception as e:
        logging.error(f"Circuit generation failed: {e}")
        raise HTTPException(status_code=500, detail=f"Circuit generation failed: {str(e)}")

@api_router.get("/circuits/{circuit_id}")
async def get_circuit(circuit_id: str):
    """Get a specific circuit by ID"""
    circuit = circuits_db.get(circuit_id)
    if not circuit:
        raise HTTPException(status_code=404, detail="Circuit not found")
    return circuit

@api_router.get("/circuits/session/{session_id}")
async def get_session_circuits(session_id: str):
    """Get all circuits for a session"""
    circuits = [circuit for circuit in circuits_db.values() if circuit['session_id'] == session_id]
    return circuits

@api_router.post("/simulate")
async def update_simulation(update: SimulationUpdate):
    """Update simulation state for a circuit"""
    try:
        if update.circuit_id not in circuits_db:
            raise HTTPException(status_code=404, detail="Circuit not found")
            
        circuits_db[update.circuit_id]['simulation_state'] = update.state
        return {"success": True, "message": "Simulation state updated"}
        
    except Exception as e:
        logging.error(f"Simulation update failed: {e}")
        raise HTTPException(status_code=500, detail=f"Simulation update failed: {str(e)}")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_handler():
    logging.info("Shutting down CircuitGen AI Backend")