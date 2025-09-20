import React, { useState, useEffect, useRef } from 'react';
import "./App.css";
import axios from "axios";
import AdvancedCircuitSimulation from './components/AdvancedCircuitSimulation';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// TinkerCAD-inspired CircuitGen AI App
function App() {
  const [userInput, setUserInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [circuit, setCircuit] = useState(null);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const [simulationState, setSimulationState] = useState({});
  const canvasRef = useRef(null);
  const [hoveredComponent, setHoveredComponent] = useState(null);

  // Generate circuit from user input
  const generateCircuit = async () => {
    if (!userInput.trim()) return;
    
    setIsGenerating(true);
    try {
      const response = await axios.post(`${API}/generate-circuit`, {
        user_input: userInput,
        session_id: sessionId
      });
      
      setCircuit(response.data);
      setSimulationState(response.data.simulation_state || {});
      
      // Clear input after successful generation
      setUserInput("");
      
    } catch (error) {
      console.error('Circuit generation failed:', error);
      alert('Failed to generate circuit. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle Enter key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !isGenerating) {
      generateCircuit();
    }
  };

  // Update simulation state
  const updateSimulation = async (componentId, newState) => {
    const updatedState = { ...simulationState, [componentId]: newState };
    setSimulationState(updatedState);
    
    if (circuit) {
      try {
        await axios.post(`${API}/simulate`, {
          circuit_id: circuit.id,
          component_id: componentId,
          state: updatedState
        });
      } catch (error) {
        console.error('Simulation update failed:', error);
      }
    }
  };

  return (
    <div className="app">
      {/* Header with TinkerCAD style */}
      <div className="header">
        <div className="header-content">
          <div className="logo-section">
            <div className="logo-icon">⚡</div>
            <div>
              <h1 className="title">CircuitGen AI</h1>
              <p className="subtitle">TinkerCAD-Style Circuit Designer</p>
            </div>
          </div>
          <div className="header-tools">
            <button className="tool-btn">🔧 Components</button>
            <button className="tool-btn">📋 Code</button>
            <button className="tool-btn">🎮 Simulate</button>
          </div>
        </div>
      </div>

      {/* Input Section */}
      <div className="input-section">
        <div className="input-container">
          <div className="input-wrapper">
            <div className="input-icon">🤖</div>
            <input
              type="text"
              className="circuit-input"
              placeholder="Describe your circuit... (e.g., 'Make an LED blink when I press a button')"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isGenerating}
            />
            <button 
              className="generate-btn"
              onClick={generateCircuit}
              disabled={isGenerating || !userInput.trim()}
            >
              {isGenerating ? (
                <div className="loading-spinner">⚡</div>
              ) : (
                "Generate"
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Loading Animation */}
      {isGenerating && (
        <div className="loading-section">
          <div className="ai-thinking tinkercad-style">
            <div className="thinking-robot">🤖</div>
            <div className="thinking-text">
              <p>🔍 Analyzing circuit requirements...</p>
              <p>🔧 Selecting components...</p>
              <p>⚡ Generating connections...</p>
              <p>💻 Writing Arduino code...</p>
            </div>
            <div className="progress-bar">
              <div className="progress-fill"></div>
            </div>
          </div>
        </div>
      )}

      {/* Main Workspace */}
      {circuit && !isGenerating && (
        <div className="workspace">
          <div className="main-workspace">
            {/* Advanced Circuit Designer */}
            <AdvancedCircuitSimulation 
              circuit={circuit}
              onCircuitChange={setCircuit}
            />
          </div>
          
          {/* Side Panel for Code and Components */}
          {circuit && (
            <div className="side-panel">
              <div className="panel-tabs">
                <button className="tab-btn active">💻 Code</button>
                <button className="tab-btn">📦 Components</button>
              </div>
              
              <div className="code-section">
                <div className="code-tools">
                  <button className="code-btn" onClick={() => navigator.clipboard.writeText(circuit.arduino_code)}>
                    📋 Copy Code
                  </button>
                  <button className="code-btn">🔍 Verify</button>
                  <button className="code-btn">📥 Upload</button>
                </div>
                
                <div className="code-editor">
                  <div className="line-numbers">
                    {circuit.arduino_code.split('\n').map((_, i) => (
                      <div key={i} className="line-number">{i + 1}</div>
                    ))}
                  </div>
                  <pre className="arduino-code">
                    <code>{circuit.arduino_code}</code>
                  </pre>
                </div>
                
                <div className="component-list">
                  <h4>📦 Components Used</h4>
                  <div className="components-grid">
                    {circuit.components.map((component, index) => (
                      <div key={index} className="component-card">
                        <div className={`component-icon ${component.type}`}>
                          {getComponentIcon(component.type)}
                        </div>
                        <div className="component-info">
                          <div className="component-name">{component.name}</div>
                          <div className="component-type">{component.type}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Welcome Screen */}
      {!circuit && !isGenerating && (
        <div className="welcome-section tinkercad-welcome">
          <div className="welcome-content">
            <div className="hero-section">
              <div className="hero-icon">🔬</div>
              <h2>Design Circuits with AI</h2>
              <p>Experience TinkerCAD-style circuit design powered by artificial intelligence</p>
            </div>
            
            <div className="feature-showcase">
              <div className="showcase-item">
                <div className="showcase-preview">
                  <div className="mini-breadboard">
                    <div className="mini-component arduino">Arduino</div>
                    <div className="mini-component led">LED</div>
                    <div className="mini-component resistor">Resistor</div>
                  </div>
                </div>
                <h3>Realistic Components</h3>
                <p>3D-style components just like TinkerCAD</p>
              </div>
              
              <div className="showcase-item">
                <div className="showcase-preview">
                  <div className="wire-animation"></div>
                </div>
                <h3>Smart Wiring</h3>
                <p>Automatic wire routing and connections</p>
              </div>
              
              <div className="showcase-item">
                <div className="showcase-preview">
                  <div className="code-preview">
                    <div className="code-line">void setup() &#123;</div>
                    <div className="code-line">  pinMode(13, OUTPUT);</div>
                    <div className="code-line">&#125;</div>
                  </div>
                </div>
                <h3>Ready Code</h3>
                <p>Complete Arduino code that compiles</p>
              </div>
            </div>
            
            <div className="example-prompts">
              <h3>Try These Examples:</h3>
              <div className="prompt-grid">
                {[
                  "LED blink with button control",
                  "Traffic light system",
                  "Temperature sensor display", 
                  "Servo motor control",
                  "RGB LED color mixer",
                  "Ultrasonic distance sensor"
                ].map((prompt, index) => (
                  <button 
                    key={index}
                    className="example-prompt-btn"
                    onClick={() => setUserInput(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Helper function for component icons
const getComponentIcon = (type) => {
  const icons = {
    'microcontroller': '🔌',
    'led': '💡',
    'resistor': '〰️',
    'button': '🔘',
    'sensor': '📡',
    'motor': '⚙️'
  };
  return icons[type] || '🔧';
};

export default App;