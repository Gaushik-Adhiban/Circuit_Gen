const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// In-memory storage
const circuits = {};

// Circuit template function
function getCircuitTemplate(userInput) {
  const input = userInput.toLowerCase();
  
  if (input.includes('button') && input.includes('led')) {
    return {
      components: [
        {
          name: "Arduino Uno",
          type: "microcontroller",
          pins: { "digital_13": "LED", "digital_2": "button", "gnd": "ground", "5v": "power" }
        },
        {
          name: "LED (Red)",
          type: "led",
          pins: { "anode": "resistor", "cathode": "ground" }
        },
        {
          name: "220Ω Resistor",
          type: "resistor",
          pins: { "pin1": "arduino_d13", "pin2": "led_anode" }
        },
        {
          name: "Push Button",
          type: "button",
          pins: { "pin1": "arduino_d2", "pin2": "ground" }
        }
      ],
      connections: [
        { from_component: "Arduino Uno", from_pin: "digital_13", to_component: "220Ω Resistor", to_pin: "pin1" },
        { from_component: "220Ω Resistor", from_pin: "pin2", to_component: "LED (Red)", to_pin: "anode" },
        { from_component: "LED (Red)", from_pin: "cathode", to_component: "Arduino Uno", to_pin: "gnd" },
        { from_component: "Push Button", from_pin: "pin1", to_component: "Arduino Uno", to_pin: "digital_2" },
        { from_component: "Push Button", from_pin: "pin2", to_component: "Arduino Uno", to_pin: "gnd" }
      ],
      arduino_code: `void setup() {
  pinMode(13, OUTPUT);
  pinMode(2, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(2) == LOW) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
  delay(50);
}`,
      simulation_state: { led_on: false, button_pressed: false }
    };
  }
  
  if (input.includes('traffic light')) {
    return {
      components: [
        {
          name: "Arduino Uno",
          type: "microcontroller",
          pins: { "digital_13": "red_led", "digital_12": "yellow_led", "digital_11": "green_led", "gnd": "ground" }
        },
        {
          name: "Red LED",
          type: "led",
          pins: { "anode": "resistor1", "cathode": "ground" }
        },
        {
          name: "Yellow LED",
          type: "led",
          pins: { "anode": "resistor2", "cathode": "ground" }
        },
        {
          name: "Green LED",
          type: "led",
          pins: { "anode": "resistor3", "cathode": "ground" }
        },
        {
          name: "220Ω Resistor (Red)",
          type: "resistor",
          pins: { "pin1": "arduino_d13", "pin2": "red_led_anode" }
        },
        {
          name: "220Ω Resistor (Yellow)",
          type: "resistor",
          pins: { "pin1": "arduino_d12", "pin2": "yellow_led_anode" }
        },
        {
          name: "220Ω Resistor (Green)",
          type: "resistor",
          pins: { "pin1": "arduino_d11", "pin2": "green_led_anode" }
        }
      ],
      connections: [
        { from_component: "Arduino Uno", from_pin: "digital_13", to_component: "220Ω Resistor (Red)", to_pin: "pin1" },
        { from_component: "Arduino Uno", from_pin: "digital_12", to_component: "220Ω Resistor (Yellow)", to_pin: "pin1" },
        { from_component: "Arduino Uno", from_pin: "digital_11", to_component: "220Ω Resistor (Green)", to_pin: "pin1" }
      ],
      arduino_code: `void setup() {
  pinMode(13, OUTPUT); // Red LED
  pinMode(12, OUTPUT); // Yellow LED
  pinMode(11, OUTPUT); // Green LED
}

void loop() {
  // Red light
  digitalWrite(13, HIGH);
  delay(3000);
  digitalWrite(13, LOW);
  
  // Yellow light
  digitalWrite(12, HIGH);
  delay(1000);
  digitalWrite(12, LOW);
  
  // Green light
  digitalWrite(11, HIGH);
  delay(3000);
  digitalWrite(11, LOW);
  
  // Yellow light again
  digitalWrite(12, HIGH);
  delay(1000);
  digitalWrite(12, LOW);
}`,
      simulation_state: { red_on: false, yellow_on: false, green_on: false }
    };
  }
  
  // Default LED blink circuit
  return {
    components: [
      {
        name: "Arduino Uno",
        type: "microcontroller",
        pins: { "digital_13": "LED", "gnd": "ground", "5v": "power" }
      },
      {
        name: "LED (Red)",
        type: "led",
        pins: { "anode": "resistor", "cathode": "ground" }
      },
      {
        name: "220Ω Resistor",
        type: "resistor",
        pins: { "pin1": "arduino_d13", "pin2": "led_anode" }
      }
    ],
    connections: [
      { from_component: "Arduino Uno", from_pin: "digital_13", to_component: "220Ω Resistor", to_pin: "pin1" },
      { from_component: "220Ω Resistor", from_pin: "pin2", to_component: "LED (Red)", to_pin: "anode" },
      { from_component: "LED (Red)", from_pin: "cathode", to_component: "Arduino Uno", to_pin: "gnd" }
    ],
    arduino_code: `void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
}`,
    simulation_state: { led_on: false }
  };
}

// API Routes
app.get('/api', (req, res) => {
  res.json({ message: 'CircuitGen AI Backend Ready (Node.js Mock)' });
});

app.post('/api/generate-circuit', (req, res) => {
  try {
    const { user_input, session_id } = req.body;
    
    if (!user_input) {
      return res.status(400).json({ error: 'User input is required' });
    }
    
    const circuitId = uuidv4();
    const template = getCircuitTemplate(user_input);
    
    const circuit = {
      id: circuitId,
      session_id: session_id || uuidv4(),
      user_input,
      ...template,
      timestamp: new Date().toISOString()
    };
    
    // Store circuit
    circuits[circuitId] = circuit;
    
    console.log(`Generated circuit for: "${user_input}"`);
    
    res.json({
      id: circuit.id,
      session_id: circuit.session_id,
      components: circuit.components,
      connections: circuit.connections,
      arduino_code: circuit.arduino_code,
      simulation_state: circuit.simulation_state
    });
    
  } catch (error) {
    console.error('Circuit generation failed:', error);
    res.status(500).json({ error: 'Circuit generation failed' });
  }
});

app.get('/api/circuits/:circuit_id', (req, res) => {
  const circuit = circuits[req.params.circuit_id];
  if (!circuit) {
    return res.status(404).json({ error: 'Circuit not found' });
  }
  res.json(circuit);
});

app.get('/api/circuits/session/:session_id', (req, res) => {
  const sessionCircuits = Object.values(circuits).filter(
    circuit => circuit.session_id === req.params.session_id
  );
  res.json(sessionCircuits);
});

app.post('/api/simulate', (req, res) => {
  try {
    const { circuit_id, component_id, state } = req.body;
    
    if (!circuits[circuit_id]) {
      return res.status(404).json({ error: 'Circuit not found' });
    }
    
    circuits[circuit_id].simulation_state = state;
    
    console.log(`Updated simulation for circuit ${circuit_id}:`, state);
    
    res.json({ success: true, message: 'Simulation state updated' });
    
  } catch (error) {
    console.error('Simulation update failed:', error);
    res.status(500).json({ error: 'Simulation update failed' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 CircuitGen AI Backend (Node.js Mock) running on port ${PORT}`);
  console.log(`📡 API endpoints:`);
  console.log(`   POST /api/generate-circuit - Generate circuit from description`);
  console.log(`   GET  /api/circuits/:id - Get circuit by ID`);
  console.log(`   POST /api/simulate - Update simulation state`);
  console.log(`🔗 Frontend should connect to: http://localhost:${PORT}`);
});

module.exports = app;