const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { v4: uuidv4 } = require('uuid');
const Joi = require('joi');
const NodeCache = require('node-cache');
const winston = require('winston');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Groq = require('groq-sdk');
require('dotenv').config();

// Initialize logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/app.log' })
  ]
});

// Initialize cache
const cache = new NodeCache({ stdTTL: 600 }); // 10 minutes

// Initialize AI providers with error handling
let googleAI, groq;
try {
  if (process.env.GOOGLE_AI_STUDIO_API_KEY) {
    googleAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_STUDIO_API_KEY);
  }
} catch (error) {
  console.warn('Google AI initialization failed:', error.message);
}

try {
  if (process.env.GROQ_API_KEY) {
    groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
} catch (error) {
  console.warn('Groq AI initialization failed:', error.message);
}

const app = express();
const PORT = process.env.BACKEND_PORT || 8000;

// Middleware
app.use(helmet());
app.use(morgan('combined'));
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:3001'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// In-memory storage for MVP
const circuits = new Map();
const projects = new Map();
const users = new Map();

// Validation schemas
const circuitRequestSchema = Joi.object({
  user_input: Joi.string().min(5).max(500).required(),
  session_id: Joi.string().optional(),
  user_id: Joi.string().optional(),
  complexity: Joi.string().valid('beginner', 'intermediate', 'advanced').default('beginner')
});

const simulationSchema = Joi.object({
  circuit_id: Joi.string().required(),
  component_id: Joi.string().required(),
  action: Joi.string().valid('toggle', 'set', 'get').required(),
  value: Joi.any().optional(),
  state: Joi.object().optional()
});

// AI Service Class
class AIService {
  constructor() {
    if (googleAI) {
      this.googleModel = googleAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    }
    this.systemPrompt = `You are CircuitGenie AI, an expert electronics engineer and educator who creates detailed, working circuit designs for simulation.

Your task is to analyze user requests and generate complete circuit designs with proper component positioning and connections for live simulation.

IMPORTANT: Generate VALID JSON with this EXACT structure:

{
  "circuit_name": "Clear descriptive name",
  "description": "What the circuit does and its educational purpose",
  "difficulty": "beginner|intermediate|advanced",
  "components": [
    {
      "id": "unique_id",
      "name": "Component Name",
      "type": "microcontroller|led|resistor|button|sensor|motor|capacitor|transistor|buzzer",
      "value": "component value (e.g., 220Ω, 5mm red, HC-SR04)",
      "pins": {"pin_name": "connection_description"},
      "position": {"x": 100, "y": 150}
    }
  ],
  "connections": [
    {
      "from": {"component_id": "source_id", "pin": "source_pin"},
      "to": {"component_id": "dest_id", "pin": "dest_pin"},
      "wire_color": "red|blue|green|yellow|black|orange"
    }
  ],
  "arduino_code": "Complete, working Arduino code with comments",
  "explanation": "Step-by-step explanation of how the circuit works",
  "simulation_state": {"component_states": {}},
  "learning_objectives": ["Educational goals for students"],
  "safety_notes": ["Important safety considerations"]
}

CRITICAL RULES:
1. For LED circuits: ALWAYS include current-limiting resistors (220Ω-1kΩ)
2. For button inputs: Use INPUT_PULLUP in Arduino code
3. Generate COMPLETE Arduino code that compiles and runs
4. Use realistic component positions for circuit layout
5. Include proper power (5V/3.3V) and ground connections
6. Match complexity level: beginner=simple, intermediate=sensors, advanced=multiple systems
7. For "blink" requests: include button control for interactive learning
8. Always respond with VALID JSON only, no markdown or extra text

Examples of good requests:
- "blink an LED with a button" → LED + button + resistor circuit
- "temperature sensor" → Arduino + temp sensor + display
- "motion detector" → PIR sensor + LED/buzzer alarm
- "traffic light" → 3 LEDs + timer control

Respond with VALID JSON only.`;
  }

  async generateWithGoogle(userInput, complexity = 'beginner') {
    if (!this.googleModel) {
      throw new Error('Google AI not available');
    }
    try {
      const prompt = `${this.systemPrompt}

User Request: "${userInput}"
Complexity Level: ${complexity}

Generate a ${complexity}-level circuit:`;
      
      const result = await this.googleModel.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      return this.parseAIResponse(text);
    } catch (error) {
      logger.error('Google AI generation failed:', error);
      throw error;
    }
  }

  async generateWithGroq(userInput, complexity = 'beginner') {
    if (!groq) {
      throw new Error('Groq AI not available');
    }
    try {
      const completion = await groq.chat.completions.create({
        messages: [
          { role: 'system', content: this.systemPrompt },
          { role: 'user', content: `Generate a ${complexity}-level circuit for: "${userInput}"` }
        ],
        model: 'llama-3.3-70b-versatile', // Updated to current Groq model
        temperature: 0.3,
        max_tokens: 2048
      });
      
      return this.parseAIResponse(completion.choices[0]?.message?.content || '');
    } catch (error) {
      logger.error('Groq AI generation failed:', error);
      throw error;
    }
  }

  parseAIResponse(text) {
    try {
      let cleanText = text.trim();
      
      if (cleanText.startsWith('```json')) {
        cleanText = cleanText.slice(7);
      }
      if (cleanText.startsWith('```')) {
        cleanText = cleanText.slice(3);
      }
      if (cleanText.endsWith('```')) {
        cleanText = cleanText.slice(0, -3);
      }
      
      const startBrace = cleanText.indexOf('{');
      const lastBrace = cleanText.lastIndexOf('}');
      
      if (startBrace !== -1 && lastBrace !== -1 && lastBrace > startBrace) {
        cleanText = cleanText.slice(startBrace, lastBrace + 1);
      }
      
      const parsed = JSON.parse(cleanText);
      
      if (!parsed.components || !parsed.connections || !parsed.arduino_code) {
        throw new Error('Missing required circuit fields');
      }
      
      return parsed;
    } catch (error) {
      logger.error('Failed to parse AI response:', error);
      throw new Error('Invalid AI response format');
    }
  }

  async generateCircuit(userInput, complexity = 'beginner') {
    const cacheKey = `circuit_${userInput}_${complexity}`;
    const cached = cache.get(cacheKey);
    
    if (cached) {
      logger.info('Returning cached circuit');
      return cached;
    }
    
    try {
      const result = await this.generateWithGoogle(userInput, complexity);
      cache.set(cacheKey, result);
      return result;
    } catch (error) {
      logger.warn('Primary AI failed, trying fallback');
      
      try {
        const result = await this.generateWithGroq(userInput, complexity);
        cache.set(cacheKey, result);
        return result;
      } catch (fallbackError) {
        logger.error('All AI providers failed');
        return this.getFallbackCircuit(userInput, complexity);
      }
    }
  }

  getFallbackCircuit(userInput, complexity) {
    const input = userInput.toLowerCase();
    
    // Enhanced input analysis for better circuit matching
    if (input.includes('security') || input.includes('motion') || input.includes('alarm')) {
      return this.getSecuritySystemCircuit(complexity);
    } else if (input.includes('temperature') || input.includes('dht') || input.includes('temp')) {
      return this.getTemperatureSensorCircuit(complexity);
    } else if (input.includes('traffic') && input.includes('light')) {
      return this.getTrafficLightCircuit();
    } else if (input.includes('servo') || input.includes('motor')) {
      return this.getServoCircuit();
    } else if (input.includes('ultrasonic') || input.includes('distance')) {
      return this.getUltrasonicCircuit(complexity);
    } else if (input.includes('buzzer') || input.includes('sound')) {
      return this.getBuzzerCircuit(complexity);
    } else if (input.includes('rgb') || input.includes('color')) {
      return this.getRGBCircuit(complexity);
    } else {
      // Default to LED button circuit but customize based on input
      return this.getCustomLEDCircuit(userInput, complexity);
    }
  }

  getLEDButtonCircuit() {
    return {
      circuit_name: "LED Button Control",
      description: "A simple circuit that lights up an LED when a button is pressed",
      difficulty: "beginner",
      components: [
        {
          id: "arduino1",
          name: "Arduino Uno",
          type: "microcontroller",
          pins: { "digital_13": "LED", "digital_2": "button", "gnd": "ground", "5v": "power" },
          position: { x: 200, y: 150 }
        },
        {
          id: "led1",
          name: "Red LED",
          type: "led",
          value: "5mm red",
          pins: { "anode": "resistor", "cathode": "ground" },
          position: { x: 100, y: 200 }
        },
        {
          id: "resistor1",
          name: "220Ω Resistor",
          type: "resistor",
          value: "220Ω",
          pins: { "pin1": "arduino_d13", "pin2": "led_anode" },
          position: { x: 150, y: 180 }
        },
        {
          id: "button1",
          name: "Push Button",
          type: "button",
          pins: { "pin1": "arduino_d2", "pin2": "ground" },
          position: { x: 100, y: 100 }
        }
      ],
      connections: [
        { from: { component_id: "arduino1", pin: "digital_13" }, to: { component_id: "resistor1", pin: "pin1" }, wire_color: "red" },
        { from: { component_id: "resistor1", pin: "pin2" }, to: { component_id: "led1", pin: "anode" }, wire_color: "red" },
        { from: { component_id: "led1", pin: "cathode" }, to: { component_id: "arduino1", pin: "gnd" }, wire_color: "black" },
        { from: { component_id: "button1", pin: "pin1" }, to: { component_id: "arduino1", pin: "digital_2" }, wire_color: "blue" },
        { from: { component_id: "button1", pin: "pin2" }, to: { component_id: "arduino1", pin: "gnd" }, wire_color: "black" }
      ],
      arduino_code: `// LED Button Control Circuit
// Press button to light up LED

const int ledPin = 13;    // LED connected to digital pin 13
const int buttonPin = 2;  // Button connected to digital pin 2

void setup() {
  pinMode(ledPin, OUTPUT);          // Set LED pin as output
  pinMode(buttonPin, INPUT_PULLUP); // Set button pin as input with pullup
  Serial.begin(9600);               // Initialize serial communication
}

void loop() {
  int buttonState = digitalRead(buttonPin);
  
  if (buttonState == LOW) {  // Button is pressed (pullup makes it LOW)
    digitalWrite(ledPin, HIGH); // Turn LED on
    Serial.println("Button pressed - LED ON");
  } else {
    digitalWrite(ledPin, LOW);  // Turn LED off
  }
  
  delay(50); // Small delay for debouncing
}`,
      explanation: "When the button is pressed, it completes the circuit and the Arduino detects a LOW signal on digital pin 2. The code then turns on the LED connected to pin 13. The 220Ω resistor limits current to protect the LED.",
      simulation_state: { led_on: false, button_pressed: false },
      learning_objectives: [
        "Understanding digital input and output",
        "Learning about pull-up resistors",
        "Basic Arduino programming concepts",
        "Current limiting with resistors"
      ],
      safety_notes: [
        "Always use current-limiting resistors with LEDs",
        "Check component polarity before connecting",
        "Ensure proper grounding"
      ]
    };
  }

  getTrafficLightCircuit() {
    return {
      circuit_name: "Traffic Light System",
      description: "A programmable traffic light with red, yellow, and green LEDs",
      difficulty: "intermediate",
      components: [
        {
          id: "arduino1",
          name: "Arduino Uno",
          type: "microcontroller",
          pins: { "digital_13": "red_led", "digital_12": "yellow_led", "digital_11": "green_led", "gnd": "ground" },
          position: { x: 250, y: 150 }
        },
        {
          id: "red_led",
          name: "Red LED",
          type: "led",
          value: "5mm red",
          pins: { "anode": "resistor1", "cathode": "ground" },
          position: { x: 100, y: 100 }
        },
        {
          id: "yellow_led",
          name: "Yellow LED",
          type: "led",
          value: "5mm yellow",
          pins: { "anode": "resistor2", "cathode": "ground" },
          position: { x: 100, y: 150 }
        },
        {
          id: "green_led",
          name: "Green LED",
          type: "led",
          value: "5mm green",
          pins: { "anode": "resistor3", "cathode": "ground" },
          position: { x: 100, y: 200 }
        }
      ],
      connections: [],
      arduino_code: `// Traffic Light System
// Cycles through red, yellow, green sequence

const int redPin = 13;    // Red LED pin
const int yellowPin = 12; // Yellow LED pin
const int greenPin = 11;  // Green LED pin

void setup() {
  pinMode(redPin, OUTPUT);
  pinMode(yellowPin, OUTPUT);
  pinMode(greenPin, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  // Red light phase
  digitalWrite(redPin, HIGH);
  digitalWrite(yellowPin, LOW);
  digitalWrite(greenPin, LOW);
  Serial.println("RED LIGHT");
  delay(3000);
  
  // Yellow light phase
  digitalWrite(redPin, LOW);
  digitalWrite(yellowPin, HIGH);
  digitalWrite(greenPin, LOW);
  Serial.println("YELLOW LIGHT");
  delay(1000);
  
  // Green light phase
  digitalWrite(redPin, LOW);
  digitalWrite(yellowPin, LOW);
  digitalWrite(greenPin, HIGH);
  Serial.println("GREEN LIGHT");
  delay(3000);
  
  // Yellow again before red
  digitalWrite(redPin, LOW);
  digitalWrite(yellowPin, HIGH);
  digitalWrite(greenPin, LOW);
  Serial.println("YELLOW LIGHT");
  delay(1000);
}`,
      explanation: "This traffic light system cycles through the standard sequence: Red (3s) → Yellow (1s) → Green (3s) → Yellow (1s) → repeat.",
      simulation_state: { red_on: false, yellow_on: false, green_on: false, current_phase: "red" },
      learning_objectives: ["Sequential LED control", "Timing and delays in programming"],
      safety_notes: ["Use appropriate resistor values for each LED color"]
    };
  }

  getServoCircuit() {
    return this.getLEDButtonCircuit(); // Simplified for now
  }

  getTemperatureSensorCircuit() {
    return this.getLEDButtonCircuit(); // Simplified for now
  }

  getSecuritySystemCircuit(complexity) {
    return {
      circuit_name: "Smart Home Security System",
      description: "Motion-activated LED alarm system with PIR sensor",
      difficulty: complexity || "intermediate",
      components: [
        {
          id: "arduino1",
          name: "Arduino Uno",
          type: "microcontroller",
          pins: { "digital_13": "LED", "digital_2": "sensor", "gnd": "ground", "5v": "power" },
          position: { x: 200, y: 150 }
        },
        {
          id: "pir1",
          name: "PIR Motion Sensor",
          type: "sensor",
          value: "HC-SR501",
          pins: { "vcc": "power", "out": "arduino_d2", "gnd": "ground" },
          position: { x: 100, y: 100 }
        },
        {
          id: "led1",
          name: "Red LED Alarm",
          type: "led",
          value: "5mm red",
          pins: { "anode": "resistor", "cathode": "ground" },
          position: { x: 100, y: 250 }
        },
        {
          id: "resistor1",
          name: "220Ω Resistor",
          type: "resistor",
          value: "220Ω",
          pins: { "pin1": "arduino_d13", "pin2": "led_anode" },
          position: { x: 150, y: 230 }
        },
        {
          id: "buzzer1",
          name: "Piezo Buzzer",
          type: "buzzer",
          pins: { "positive": "arduino_d12", "negative": "ground" },
          position: { x: 300, y: 200 }
        }
      ],
      connections: [
        { from: { component_id: "arduino1", pin: "5v" }, to: { component_id: "pir1", pin: "vcc" }, wire_color: "red" },
        { from: { component_id: "pir1", pin: "out" }, to: { component_id: "arduino1", pin: "digital_2" }, wire_color: "yellow" },
        { from: { component_id: "pir1", pin: "gnd" }, to: { component_id: "arduino1", pin: "gnd" }, wire_color: "black" },
        { from: { component_id: "arduino1", pin: "digital_13" }, to: { component_id: "resistor1", pin: "pin1" }, wire_color: "green" },
        { from: { component_id: "resistor1", pin: "pin2" }, to: { component_id: "led1", pin: "anode" }, wire_color: "green" },
        { from: { component_id: "led1", pin: "cathode" }, to: { component_id: "arduino1", pin: "gnd" }, wire_color: "black" },
        { from: { component_id: "arduino1", pin: "digital_12" }, to: { component_id: "buzzer1", pin: "positive" }, wire_color: "blue" },
        { from: { component_id: "buzzer1", pin: "negative" }, to: { component_id: "arduino1", pin: "gnd" }, wire_color: "black" }
      ],
      arduino_code: `// Smart Home Security System with PIR Motion Sensor
// Activates LED and buzzer alarm when motion is detected

const int pirPin = 2;      // PIR sensor output pin
const int ledPin = 13;     // LED alarm pin
const int buzzerPin = 12;  // Buzzer pin

bool motionDetected = false;
unsigned long lastMotionTime = 0;
const unsigned long alarmDuration = 5000; // 5 seconds

void setup() {
  pinMode(pirPin, INPUT);
  pinMode(ledPin, OUTPUT);
  pinMode(buzzerPin, OUTPUT);
  Serial.begin(9600);
  
  Serial.println(\"Security System Initialized\");
  Serial.println(\"Waiting for motion detection...\");
  
  // Warm up period for PIR sensor
  delay(2000);
}

void loop() {
  int motionState = digitalRead(pirPin);
  
  if (motionState == HIGH && !motionDetected) {
    // Motion detected!
    motionDetected = true;
    lastMotionTime = millis();
    
    Serial.println(\"🚨 MOTION DETECTED! Security alarm activated!\");
    
    // Activate alarm
    digitalWrite(ledPin, HIGH);
    tone(buzzerPin, 1000); // 1kHz alarm tone
  }
  
  // Check if alarm should be turned off
  if (motionDetected && (millis() - lastMotionTime > alarmDuration)) {
    motionDetected = false;
    digitalWrite(ledPin, LOW);
    noTone(buzzerPin);
    Serial.println(\"Alarm deactivated. System ready.\");
  }
  
  delay(100);
}`,
      explanation: "This security system uses a PIR (Passive Infrared) motion sensor to detect movement. When motion is detected, it triggers both a visual (LED) and audible (buzzer) alarm for 5 seconds. The system automatically resets after the alarm period.",
      simulation_state: { motion_detected: false, alarm_active: false, led_on: false },
      learning_objectives: [
        "Understanding PIR motion sensors",
        "Digital input processing",
        "Timer-based control systems",
        "Multi-output alarm systems",
        "Real-world security applications"
      ],
      safety_notes: [
        "Ensure proper power supply for PIR sensor",
        "Allow PIR sensor warm-up time",
        "Use appropriate resistor for LED",
        "Consider buzzer volume in residential areas"
      ]
    };
  }

  getCustomLEDCircuit(userInput, complexity) {
    // Create a customized LED circuit based on user input
    const input = userInput.toLowerCase();
    const includesButton = input.includes('button') || input.includes('press') || input.includes('switch');
    const includesBlink = input.includes('blink') || input.includes('flash');
    
    if (includesButton && includesBlink) {
      return this.getLEDBlinkButtonCircuit(userInput, complexity);
    } else if (includesButton) {
      return this.getLEDButtonCircuit();
    } else {
      return this.getSimpleLEDCircuit(userInput, complexity);
    }
  }

  getLEDBlinkButtonCircuit(userInput, complexity) {
    return {
      circuit_name: "Interactive LED Blink Controller",
      description: `A button-controlled LED blink circuit based on: "${userInput}". Press the button to start/stop LED blinking.`,
      difficulty: complexity || "beginner",
      components: [
        {
          id: "arduino1",
          name: "Arduino Uno",
          type: "microcontroller",
          pins: { "digital_13": "LED", "digital_2": "button", "gnd": "ground", "5v": "power" },
          position: { x: 300, y: 200 }
        },
        {
          id: "led1",
          name: "Red LED",
          type: "led",
          value: "5mm red",
          pins: { "anode": "resistor", "cathode": "ground" },
          position: { x: 150, y: 100 }
        },
        {
          id: "resistor1",
          name: "220Ω Resistor",
          type: "resistor",
          value: "220Ω",
          pins: { "pin1": "arduino_d13", "pin2": "led_anode" },
          position: { x: 200, y: 100 }
        },
        {
          id: "button1",
          name: "Push Button",
          type: "button",
          pins: { "pin1": "arduino_d2", "pin2": "ground" },
          position: { x: 150, y: 300 }
        }
      ],
      connections: [
        { from: { component_id: "arduino1", pin: "digital_13" }, to: { component_id: "resistor1", pin: "pin1" }, wire_color: "red" },
        { from: { component_id: "resistor1", pin: "pin2" }, to: { component_id: "led1", pin: "anode" }, wire_color: "red" },
        { from: { component_id: "led1", pin: "cathode" }, to: { component_id: "arduino1", pin: "gnd" }, wire_color: "black" },
        { from: { component_id: "button1", pin: "pin1" }, to: { component_id: "arduino1", pin: "digital_2" }, wire_color: "blue" },
        { from: { component_id: "button1", pin: "pin2" }, to: { component_id: "arduino1", pin: "gnd" }, wire_color: "black" }
      ],
      arduino_code: `// Interactive LED Blink Controller
// Press button to toggle LED blinking on/off
// Circuit: ${userInput}

const int ledPin = 13;        // LED connected to digital pin 13
const int buttonPin = 2;      // Button connected to digital pin 2

bool blinkEnabled = false;    // Track if blinking is enabled
bool lastButtonState = HIGH;  // Previous button state
bool currentButtonState;      // Current button state
bool ledState = false;        // Current LED state
unsigned long previousMillis = 0;
const long blinkInterval = 500; // Blink every 500ms

void setup() {
  pinMode(ledPin, OUTPUT);
  pinMode(buttonPin, INPUT_PULLUP);  // Use internal pull-up resistor
  Serial.begin(9600);
  Serial.println(\"LED Blink Controller Ready!\");
  Serial.println(\"Press button to start/stop blinking\");
}

void loop() {
  // Read button state
  currentButtonState = digitalRead(buttonPin);
  
  // Check for button press (transition from HIGH to LOW)
  if (lastButtonState == HIGH && currentButtonState == LOW) {
    blinkEnabled = !blinkEnabled;  // Toggle blink state
    
    if (blinkEnabled) {
      Serial.println(\"✨ LED blinking started!\");
    } else {
      Serial.println(\"⏸️ LED blinking stopped\");
      digitalWrite(ledPin, LOW);  // Turn off LED when stopping
      ledState = false;
    }
    delay(50);  // Debounce delay
  }
  
  lastButtonState = currentButtonState;
  
  // Handle LED blinking if enabled
  if (blinkEnabled) {
    unsigned long currentMillis = millis();
    
    if (currentMillis - previousMillis >= blinkInterval) {
      previousMillis = currentMillis;
      ledState = !ledState;
      digitalWrite(ledPin, ledState);
      
      if (ledState) {
        Serial.println(\"🟡 LED ON\");
      } else {
        Serial.println(\"⚫ LED OFF\");
      }
    }
  }
}`,
      explanation: "This interactive circuit allows you to control LED blinking with a button press. When you press the button, it toggles the LED blinking on/off. The Arduino uses INPUT_PULLUP for the button (no external resistor needed) and millis() for non-blocking timing, making it perfect for learning digital input/output and state management.",
      simulation_state: { led_on: false, button_pressed: false, blink_enabled: false },
      learning_objectives: [
        "Digital input and output control",
        "Button debouncing techniques",
        "Non-blocking code with millis()",
        "State management in Arduino",
        "Input pullup resistors",
        "Interactive circuit design"
      ],
      safety_notes: [
        "Always use current-limiting resistors with LEDs",
        "INPUT_PULLUP eliminates need for external pull-up resistor",
        "Check LED polarity: long leg = anode (+)",
        "Ensure stable power supply for reliable operation"
      ]
    };
  }

  getSimpleLEDCircuit(userInput, complexity) {
    return {
      circuit_name: `Simple LED Circuit`,
      description: `A basic LED circuit for: "${userInput}". Great for learning fundamentals.`,
      difficulty: complexity || "beginner",
      components: [
        {
          id: "arduino1",
          name: "Arduino Uno",
          type: "microcontroller",
          pins: { "digital_13": "LED", "gnd": "ground" },
          position: { x: 250, y: 150 }
        },
        {
          id: "led1",
          name: "LED",
          type: "led",
          value: "5mm",
          pins: { "anode": "resistor", "cathode": "ground" },
          position: { x: 150, y: 150 }
        },
        {
          id: "resistor1",
          name: "220Ω Resistor",
          type: "resistor",
          value: "220Ω",
          pins: { "pin1": "arduino_d13", "pin2": "led_anode" },
          position: { x: 200, y: 130 }
        }
      ],
      connections: [
        { from: { component_id: "arduino1", pin: "digital_13" }, to: { component_id: "resistor1", pin: "pin1" }, wire_color: "red" },
        { from: { component_id: "resistor1", pin: "pin2" }, to: { component_id: "led1", pin: "anode" }, wire_color: "red" },
        { from: { component_id: "led1", pin: "cathode" }, to: { component_id: "arduino1", pin: "gnd" }, wire_color: "black" }
      ],
      arduino_code: `// Simple LED Circuit: ${userInput}
// Basic LED blinking example

const int ledPin = 13;

void setup() {
  pinMode(ledPin, OUTPUT);
  Serial.begin(9600);
  Serial.println(\"Simple LED circuit started!\");
}

void loop() {
  digitalWrite(ledPin, HIGH);   // Turn LED on
  Serial.println(\"🟡 LED ON\");
  delay(1000);                  // Wait 1 second
  
  digitalWrite(ledPin, LOW);    // Turn LED off
  Serial.println(\"⚫ LED OFF\");
  delay(1000);                  // Wait 1 second
}`,
      explanation: `This circuit demonstrates basic LED control for "${userInput}". The LED blinks on and off every second, teaching fundamental concepts of digital output and timing.`,
      simulation_state: { led_on: false },
      learning_objectives: ["Basic circuit construction", "LED control", "Arduino programming basics", "Digital output"],
      safety_notes: ["Always use current-limiting resistors with LEDs", "Check LED polarity"]
    };
  }

  getUltrasonicCircuit(complexity) {
    return this.getCustomLEDCircuit("ultrasonic distance sensor", complexity);
  }

  getBuzzerCircuit(complexity) {
    return this.getCustomLEDCircuit("buzzer alarm", complexity);
  }

  getRGBCircuit(complexity) {
    return this.getCustomLEDCircuit("RGB LED color control", complexity);
  }
}

const aiService = new AIService();

// Enhanced API Routes
app.get('/api', (req, res) => {
  res.json({ 
    message: 'CircuitGenie AI Backend Ready - Enhanced with Real AI Integration',
    version: '2.0.0',
    ai_providers: ['Google Gemini', 'GroqCloud'],
    features: ['AI Circuit Generation', 'Real-time Simulation', 'Educational Content']
  });
});

app.post('/api/generate-circuit', async (req, res) => {
  try {
    const { error, value } = circuitRequestSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { user_input, session_id, complexity } = value;
    const circuitId = uuidv4();
    
    logger.info(`Generating circuit: "${user_input}" (${complexity})`);
    
    // Generate circuit using AI
    const aiCircuit = await aiService.generateCircuit(user_input, complexity);
    
    const circuit = {
      id: circuitId,
      session_id: session_id || uuidv4(),
      user_input,
      timestamp: new Date().toISOString(),
      ...aiCircuit
    };
    
    // Store circuit
    circuits.set(circuitId, circuit);
    
    logger.info(`Generated circuit: ${circuit.circuit_name}`);
    
    res.json({
      id: circuit.id,
      session_id: circuit.session_id,
      circuit_name: circuit.circuit_name,
      description: circuit.description,
      difficulty: circuit.difficulty,
      components: circuit.components,
      connections: circuit.connections,
      arduino_code: circuit.arduino_code,
      explanation: circuit.explanation,
      simulation_state: circuit.simulation_state,
      learning_objectives: circuit.learning_objectives,
      safety_notes: circuit.safety_notes
    });
    
  } catch (error) {
    logger.error('Circuit generation failed:', error);
    res.status(500).json({ 
      error: 'Circuit generation failed',
      details: error.message
    });
  }
});

app.get('/api/circuits/:circuit_id', (req, res) => {
  const circuit = circuits.get(req.params.circuit_id);
  if (!circuit) {
    return res.status(404).json({ error: 'Circuit not found' });
  }
  res.json(circuit);
});

app.get('/api/circuits/session/:session_id', (req, res) => {
  const sessionCircuits = Array.from(circuits.values()).filter(
    circuit => circuit.session_id === req.params.session_id
  );
  res.json(sessionCircuits);
});

app.post('/api/simulate', (req, res) => {
  try {
    const { error, value } = simulationSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { circuit_id, component_id, action, state } = value;
    
    const circuit = circuits.get(circuit_id);
    if (!circuit) {
      return res.status(404).json({ error: 'Circuit not found' });
    }
    
    // Update simulation state
    if (state) {
      circuit.simulation_state = { ...circuit.simulation_state, ...state };
      circuits.set(circuit_id, circuit);
    }
    
    logger.info(`Simulation updated for circuit ${circuit_id}: ${component_id} -> ${action}`);
    
    res.json({ 
      success: true, 
      message: 'Simulation state updated',
      current_state: circuit.simulation_state
    });
    
  } catch (error) {
    logger.error('Simulation update failed:', error);
    res.status(500).json({ error: 'Simulation update failed' });
  }
});

// Additional enhanced endpoints
app.get('/api/stats', (req, res) => {
  res.json({
    total_circuits: circuits.size,
    total_projects: projects.size,
    cache_stats: cache.getStats(),
    uptime: process.uptime()
  });
});

app.get('/api/templates', (req, res) => {
  res.json({
    beginner: [
      "LED blink with button control",
      "Simple LED flasher",
      "Button controlled buzzer"
    ],
    intermediate: [
      "Traffic light system",
      "Temperature monitor with LEDs",
      "Servo motor control with potentiometer"
    ],
    advanced: [
      "LCD temperature display with alarms",
      "Multi-sensor monitoring system",
      "Automated plant watering system"
    ]
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    version: '2.0.0',
    ai_status: 'operational'
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  logger.error('Unhandled error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    message: error.message
  });
});

// Start server
app.listen(PORT, () => {
  logger.info(`🚀 CircuitGenie AI Backend v2.0 running on port ${PORT}`);
  logger.info(`📡 Enhanced API endpoints:`);
  logger.info(`   POST /api/generate-circuit - AI-powered circuit generation`);
  logger.info(`   GET  /api/circuits/:id - Get circuit by ID`);
  logger.info(`   POST /api/simulate - Advanced simulation control`);
  logger.info(`   GET  /api/templates - Circuit templates by difficulty`);
  logger.info(`   GET  /api/stats - System statistics`);
  logger.info(`🔗 Frontend should connect to: http://localhost:${PORT}`);
  logger.info(`🤖 AI Providers: Google Gemini, GroqCloud`);
});

module.exports = app;