// Enhanced Circuit Simulation with Image Components
import React, { useState, useEffect, useRef } from 'react';
import { HybridComponent, ComponentPalette, EnhancedCircuitCanvas } from './ImageComponents';
import './CircuitSimulation.css';

const CircuitSimulation = ({ circuit, onSimulationUpdate, isActive = true }) => {
  const canvasRef = useRef(null);
  const [simulationState, setSimulationState] = useState({
    led_on: false,
    button_pressed: false,
    servo_angle: 0,
    sensor_active: false,
    component_states: {}
  });
  
  const [selectedComponents, setSelectedComponents] = useState([]);
  const [hoveredComponent, setHoveredComponent] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [simulationSpeed, setSimulationSpeed] = useState(1);
  const [showPalette, setShowPalette] = useState(false);
  const [renderMode, setRenderMode] = useState('image'); // 'image' or 'svg'

  // Auto-update simulation state based on circuit logic
  useEffect(() => {
    if (!circuit || !isActive) return;

    const interval = setInterval(() => {
      if (isPlaying) {
        updateSimulationLogic();
      }
    }, 1000 / simulationSpeed);

    return () => clearInterval(interval);
  }, [circuit, isPlaying, simulationSpeed, simulationState]);

  // Enhanced circuit logic simulation based on actual connections
  const updateSimulationLogic = () => {
    if (!circuit) return;

    const newState = { ...simulationState };
    
    // Analyze circuit connections and simulate electrical flow
    const circuitAnalysis = analyzeCircuitConnections(circuit, newState);
    
    // Update component states based on electrical simulation
    Object.assign(newState, circuitAnalysis);

    setSimulationState(newState);
    onSimulationUpdate && onSimulationUpdate(newState);
  };

  // Circuit connection analysis engine
  const analyzeCircuitConnections = (circuit, currentState) => {
    const newState = { ...currentState };
    const connections = circuit.connections || [];
    const components = circuit.components || [];
    
    // Create a component lookup map
    const componentMap = {};
    components.forEach(comp => {
      componentMap[comp.id || comp.name] = comp;
    });
    
    // Simulate power flow through the circuit
    const powerNodes = new Set();
    const groundNodes = new Set();
    
    // Find power sources (Arduino, batteries, power supplies)
    components.forEach(comp => {
      if (comp.type === 'microcontroller' || comp.type === 'arduino') {
        powerNodes.add(comp.id || comp.name);
      }
      if (comp.type === 'battery_9v' || comp.type === 'battery_aa' || comp.type === 'power_supply') {
        powerNodes.add(comp.id || comp.name);
      }
    });
    
    // Analyze each connection for electrical flow
    connections.forEach(connection => {
      const fromComp = componentMap[connection.from_component] || componentMap[connection.from];
      const toComp = componentMap[connection.to_component] || componentMap[connection.to];
      
      if (!fromComp || !toComp) return;
      
      // Simulate current flow based on connection types
      simulateCurrentFlow(fromComp, toComp, connection, newState, powerNodes);
    });
    
    // Apply component-specific logic
    components.forEach(comp => {
      applyComponentLogic(comp, newState, connections, componentMap);
    });
    
    return newState;
  };
  
  // Simulate current flow between two components
  const simulateCurrentFlow = (fromComp, toComp, connection, state, powerNodes) => {
    const wireColor = connection.wire_color || 'black';
    
    // Power wire (red) - provides power
    if (wireColor === 'red' && powerNodes.has(fromComp.id || fromComp.name)) {
      // Power is available to the destination component
      if (toComp.type === 'led') {
        // LED lights up if there's a complete circuit
        const hasGround = checkGroundConnection(toComp, connection, state);
        const hasCurrentLimit = checkCurrentLimiting(toComp, connection);
        
        if (hasGround && hasCurrentLimit) {
          state.led_on = true;
          state[`${toComp.id || toComp.name}_powered`] = true;
        }
      }
    }
    
    // Ground wire (black) - completes circuit
    if (wireColor === 'black' || wireColor === 'blue') {
      state[`${toComp.id || toComp.name}_grounded`] = true;
    }
    
    // Signal wire (yellow/green) - digital signals
    if (wireColor === 'yellow' || wireColor === 'green') {
      if (fromComp.type === 'button' && state.button_pressed) {
        state[`${toComp.id || toComp.name}_signal`] = true;
      }
      if (fromComp.type === 'ultrasonic' && state.sensor_active) {
        state[`${toComp.id || toComp.name}_signal`] = true;
      }
    }
  };
  
  // Check if component has proper ground connection
  const checkGroundConnection = (component, connection, state) => {
    return state[`${component.id || component.name}_grounded`] || 
           connection.wire_color === 'black' || 
           connection.wire_color === 'blue';
  };
  
  // Check if current limiting resistor is present
  const checkCurrentLimiting = (component, connection) => {
    if (component.type === 'led') {
      // Check if there's a resistor in the circuit path
      return circuit.components?.some(comp => comp.type === 'resistor');
    }
    return true;
  };
  
  // Apply component-specific electrical behavior
  const applyComponentLogic = (component, state, connections, componentMap) => {
    const compId = component.id || component.name;
    
    switch (component.type) {
      case 'led':
        // LED needs power, ground, and current limiting
        const isPowered = state[`${compId}_powered`];
        const isGrounded = state[`${compId}_grounded`];
        const hasResistor = circuit.components?.some(c => c.type === 'resistor');
        
        if (isPowered && isGrounded && hasResistor) {
          state.led_on = true;
        } else if (!isPowered || !isGrounded) {
          state.led_on = false;
        }
        break;
        
      case 'button':
        // Button controls signal flow when pressed
        if (state.button_pressed) {
          // Find connected components and send signal
          connections.forEach(conn => {
            if (conn.from_component === compId || conn.from === compId) {
              const targetComp = componentMap[conn.to_component || conn.to];
              if (targetComp && targetComp.type === 'led') {
                state.led_on = true;
              }
            }
          });
        }
        break;
        
      case 'servo':
        // Servo moves based on control signals
        if (state[`${compId}_signal`] || state[`${compId}_powered`]) {
          state.servo_angle = (state.servo_angle + 10) % 180;
        }
        break;
        
      case 'ultrasonic':
        // Ultrasonic sensor simulates distance detection
        if (state[`${compId}_powered`]) {
          state.sensor_active = Math.random() > 0.7;
          
          // Send signal to connected components
          if (state.sensor_active) {
            connections.forEach(conn => {
              if (conn.from_component === compId || conn.from === compId) {
                const targetComp = componentMap[conn.to_component || conn.to];
                if (targetComp) {
                  state[`${targetComp.id || targetComp.name}_signal`] = true;
                }
              }
            });
          }
        }
        break;
        
      case 'temperature':
        // Temperature sensor simulation
        if (state[`${compId}_powered`]) {
          state.temperature_value = 20 + Math.sin(Date.now() / 10000) * 10; // Simulate temperature
        }
        break;
        
      default:
        // Generic component behavior
        break;
    }
  };

  // Enhanced component interactions based on circuit connections
  const handleComponentClick = (component, index) => {
    const newState = { ...simulationState };
    const compId = component.id || component.name;

    switch (component.type) {
      case 'button':
      case 'push_button':
        newState.button_pressed = !newState.button_pressed;
        
        // Simulate button press effect through circuit connections
        if (circuit.connections) {
          circuit.connections.forEach(conn => {
            if ((conn.from_component === compId || conn.from === compId) && newState.button_pressed) {
              // Button pressed - allow current flow
              const targetCompId = conn.to_component || conn.to;
              const targetComp = circuit.components?.find(c => (c.id || c.name) === targetCompId);
              
              if (targetComp?.type === 'led') {
                // Check if LED has complete circuit (power + ground + resistor)
                const hasCompleteCircuit = checkCompleteCircuit(targetComp, circuit);
                if (hasCompleteCircuit) {
                  newState.led_on = newState.button_pressed;
                }
              }
              
              if (targetComp?.type === 'microcontroller' || targetComp?.type === 'arduino') {
                // Send digital signal to microcontroller
                newState[`${targetCompId}_input_signal`] = newState.button_pressed;
                
                // Microcontroller processes input and controls outputs
                processArduinoLogic(targetComp, newState, circuit);
              }
            }
          });
        }
        break;
        
      case 'led':
        // Manual LED toggle (for testing)
        if (!isPlaying) { // Only allow manual control when simulation is paused
          newState.led_on = !newState.led_on;
        }
        break;
        
      case 'servo':
        newState.servo_angle = (newState.servo_angle + 45) % 180;
        
        // Simulate servo movement affecting connected sensors
        if (circuit.connections) {
          circuit.connections.forEach(conn => {
            if (conn.from_component === compId || conn.from === compId) {
              const targetCompId = conn.to_component || conn.to;
              newState[`${targetCompId}_servo_position`] = newState.servo_angle;
            }
          });
        }
        break;
        
      case 'ultrasonic':
      case 'temperature':
      case 'pir':
        // Sensor activation (simulate environmental trigger)
        newState.sensor_active = !newState.sensor_active;
        newState[`${compId}_triggered`] = newState.sensor_active;
        
        // Send sensor data through connections
        if (circuit.connections && newState.sensor_active) {
          circuit.connections.forEach(conn => {
            if (conn.from_component === compId || conn.from === compId) {
              const targetCompId = conn.to_component || conn.to;
              const targetComp = circuit.components?.find(c => (c.id || c.name) === targetCompId);
              
              if (targetComp?.type === 'microcontroller' || targetComp?.type === 'arduino') {
                // Send sensor data to Arduino
                newState[`${targetCompId}_sensor_data`] = {
                  type: component.type,
                  value: getSensorValue(component.type),
                  timestamp: Date.now()
                };
                
                // Process sensor input
                processArduinoLogic(targetComp, newState, circuit);
              }
            }
          });
        }
        break;
        
      default:
        console.log(`Clicked on ${component.type}`);
    }

    setSimulationState(newState);
    onSimulationUpdate && onSimulationUpdate(newState);
    
    // Toggle selection
    setSelectedComponents(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };
  
  // Check if a component has a complete electrical circuit
  const checkCompleteCircuit = (component, circuit) => {
    const compId = component.id || component.name;
    const connections = circuit.connections || [];
    
    let hasPower = false;
    let hasGround = false;
    let hasCurrentLimiting = false;
    
    // Check for power connection (red wire from power source)
    connections.forEach(conn => {
      if ((conn.to_component === compId || conn.to === compId)) {
        const sourceComp = circuit.components?.find(c => 
          (c.id || c.name) === (conn.from_component || conn.from)
        );
        
        if (sourceComp) {
          // Power sources
          if (sourceComp.type === 'microcontroller' || sourceComp.type === 'arduino' || 
              sourceComp.type === 'battery_9v' || sourceComp.type === 'power_supply') {
            if (conn.wire_color === 'red') hasPower = true;
          }
          
          // Ground connections
          if (conn.wire_color === 'black' || conn.wire_color === 'blue') {
            hasGround = true;
          }
        }
      }
    });
    
    // Check for current limiting resistor
    hasCurrentLimiting = circuit.components?.some(c => c.type === 'resistor');
    
    return hasPower && hasGround && (component.type !== 'led' || hasCurrentLimiting);
  };
  
  // Simulate Arduino/microcontroller logic processing
  const processArduinoLogic = (arduino, state, circuit) => {
    const arduinoId = arduino.id || arduino.name;
    
    // Simulate Arduino code execution based on inputs
    const hasButtonInput = state[`${arduinoId}_input_signal`];
    const hasSensorData = state[`${arduinoId}_sensor_data`];
    
    // Basic Arduino logic patterns
    if (hasButtonInput) {
      // Button input triggers LED output
      const ledComponents = circuit.components?.filter(c => c.type === 'led') || [];
      ledComponents.forEach(led => {
        if (checkCompleteCircuit(led, circuit)) {
          state.led_on = true;
        }
      });
      
      // Button might also trigger servo
      const servoComponents = circuit.components?.filter(c => c.type === 'servo') || [];
      servoComponents.forEach(servo => {
        state.servo_angle = (state.servo_angle + 45) % 180;
      });
    }
    
    if (hasSensorData) {
      const sensorData = state[`${arduinoId}_sensor_data`];
      
      // React to different sensor types
      switch (sensorData.type) {
        case 'ultrasonic':
          // Distance sensor might trigger LED or servo
          if (sensorData.value < 10) { // Close object detected
            state.led_on = true;
          }
          break;
          
        case 'pir':
        case 'motion':
          // Motion detected - activate alarm LED
          state.led_on = true;
          state.alarm_active = true;
          break;
          
        case 'temperature':
          // Temperature threshold logic
          if (sensorData.value > 25) {
            state.led_on = true; // Heat warning
          }
          break;
      }
    }
  };
  
  // Generate realistic sensor values
  const getSensorValue = (sensorType) => {
    switch (sensorType) {
      case 'ultrasonic':
        return Math.random() * 30; // Distance in cm
      case 'temperature':
        return 20 + Math.random() * 15; // Temperature in °C
      case 'pir':
      case 'motion':
        return Math.random() > 0.5; // Boolean motion detection
      case 'photoresistor':
        return Math.random() * 1024; // Analog light value
      default:
        return Math.random();
    }
  };

  // Component placement on breadboard/canvas
  const getComponentPosition = (component, index) => {
    const positions = {
      'arduino': { x: 150, y: 150 },
      'microcontroller': { x: 150, y: 150 },
      'breadboard': { x: 400, y: 300 },
      'led': { x: 350 + (index * 50), y: 200 },
      'button': { x: 250, y: 100 },
      'resistor': { x: 300, y: 250 },
      'servo': { x: 500, y: 150 },
      'ultrasonic': { x: 200, y: 250 },
      'lcd_16x2': { x: 450, y: 100 },
      'temperature': { x: 350, y: 350 }
    };
    
    return positions[component.type] || { 
      x: 200 + (index * 80), 
      y: 200 + Math.sin(index) * 50 
    };
  };

  // Reset simulation
  const resetSimulation = () => {
    setSimulationState({
      led_on: false,
      button_pressed: false,
      servo_angle: 0,
      sensor_active: false,
      component_states: {}
    });
    setSelectedComponents([]);
    setIsPlaying(false);
  };

  // Enhanced component state display with electrical status
  const renderComponentStates = () => {
    if (!circuit?.components) return null;

    return (
      <div className="component-states">
        <h4>🎆 Circuit Analysis</h4>
        <div className="states-grid">
          {circuit.components.map((component, index) => {
            const compId = component.id || component.name;
            const isPowered = simulationState[`${compId}_powered`] || false;
            const isGrounded = simulationState[`${compId}_grounded`] || false;
            const hasSignal = simulationState[`${compId}_signal`] || false;
            const circuitComplete = checkCompleteCircuit(component, circuit);
            
            return (
              <div key={index} className={`state-item ${component.type} ${circuitComplete ? 'complete' : 'incomplete'}`}>
                <div className="state-icon">
                  <img 
                    src={`/thumbnails/${getComponentImage(component.type)}`} 
                    alt={component.type}
                    width="24"
                    height="24"
                  />
                  {/* Electrical status indicators */}
                  <div className="electrical-indicators">
                    {isPowered && <span className="power-indicator" title="Has Power">⚡</span>}
                    {isGrounded && <span className="ground-indicator" title="Grounded">↓</span>}
                    {hasSignal && <span className="signal-indicator" title="Signal Active">📶</span>}
                  </div>
                </div>
                <div className="state-info">
                  <div className="state-name">{component.name || component.type}</div>
                  <div className="state-value">
                    {getEnhancedComponentStateText(component.type, compId)}
                  </div>
                  <div className="electrical-status">
                    <span className={`status-badge ${circuitComplete ? 'complete' : 'incomplete'}`}>
                      {circuitComplete ? '✓ Circuit OK' : '⚠ Check Wiring'}
                    </span>
                  </div>
                </div>
                <div className={`state-indicator ${getComponentStateClass(component.type)}`} />
              </div>
            );
          })}
        </div>
        
        {/* Wire connections analysis */}
        <div className="connections-analysis">
          <h5>🔌 Connection Status</h5>
          <div className="connections-list">
            {(circuit.connections || []).map((conn, index) => {
              const fromComp = circuit.components?.find(c => (c.id || c.name) === (conn.from_component || conn.from));
              const toComp = circuit.components?.find(c => (c.id || c.name) === (conn.to_component || conn.to));
              
              if (!fromComp || !toComp) return null;
              
              return (
                <div key={index} className={`connection-item wire-${conn.wire_color}`}>
                  <span className="connection-from">{fromComp.name || fromComp.type}</span>
                  <span className={`wire-indicator ${conn.wire_color}`}>
                    {getWireSymbol(conn.wire_color)}
                  </span>
                  <span className="connection-to">{toComp.name || toComp.type}</span>
                  <span className="connection-type">{getConnectionType(conn.wire_color)}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };
  
  // Enhanced component state text with electrical details
  const getEnhancedComponentStateText = (type, compId) => {
    const baseState = getComponentStateText(type);
    const voltage = simulationState[`${compId}_voltage`] || 0;
    const current = simulationState[`${compId}_current`] || 0;
    
    switch (type) {
      case 'led':
        const brightness = simulationState.led_on ? '100%' : '0%';
        return `${baseState} (${brightness})`;
        
      case 'servo':
        return `${baseState} (PWM: ${Math.round(simulationState.servo_angle / 180 * 100)}%)`;
        
      case 'ultrasonic':
        const distance = getSensorValue('ultrasonic').toFixed(1);
        return `${baseState} (${distance}cm)`;
        
      case 'temperature':
        const temp = (simulationState.temperature_value || getSensorValue('temperature')).toFixed(1);
        return `${baseState} (${temp}°C)`;
        
      case 'button':
        return `${baseState} ${simulationState.button_pressed ? '(Contact Closed)' : '(Contact Open)'}`;
        
      case 'resistor':
        return `${baseState} (${getResistorValue(compId)}Ω)`;
        
      case 'microcontroller':
      case 'arduino':
        const inputs = Object.keys(simulationState).filter(key => key.includes('input_signal')).length;
        return `${baseState} (${inputs} inputs active)`;
        
      default:
        return baseState;
    }
  };
  
  // Get wire symbol based on color/type
  const getWireSymbol = (wireColor) => {
    const symbols = {
      'red': '━━━',      // Power
      'black': '───',    // Ground
      'blue': '───',     // Ground
      'yellow': '∿∿∿',   // Signal
      'green': '∿∿∿',    // Signal
      'white': '⋯⋯⋯'     // Data
    };
    return symbols[wireColor] || '───';
  };
  
  // Get connection type description
  const getConnectionType = (wireColor) => {
    const types = {
      'red': 'Power (+)',
      'black': 'Ground (-)',
      'blue': 'Ground (-)',
      'yellow': 'Digital Signal',
      'green': 'Analog Signal',
      'white': 'Data/Communication'
    };
    return types[wireColor] || 'Connection';
  };
  
  // Get resistor value (simplified)
  const getResistorValue = (compId) => {
    // Common resistor values used in LED circuits
    const commonValues = [220, 330, 470, 1000];
    return commonValues[Math.abs(compId.length) % commonValues.length];
  };

  // Helper functions
  const getComponentImage = (type) => {
    const imageMap = {
      'arduino': 'arduinoUnoR3.png',
      'microcontroller': 'arduinoUnoR3.png',
      'led': 'led.png',
      'button': 'pushButton.png',
      'resistor': 'resistor.png',
      'servo': 'motorServoDFRobotKit.png',
      'ultrasonic': 'sensorUltrasonicDistance.png',
      'breadboard': 'breadboard.png'
    };
    return imageMap[type] || 'resistor.png';
  };

  const getComponentStateText = (type) => {
    switch (type) {
      case 'led':
        return simulationState.led_on ? 'ON' : 'OFF';
      case 'button':
        return simulationState.button_pressed ? 'PRESSED' : 'RELEASED';
      case 'servo':
        return `${simulationState.servo_angle}°`;
      case 'ultrasonic':
        return simulationState.sensor_active ? 'DETECTING' : 'IDLE';
      default:
        return 'READY';
    }
  };

  const getComponentStateClass = (type) => {
    switch (type) {
      case 'led':
        return simulationState.led_on ? 'active' : 'inactive';
      case 'button':
        return simulationState.button_pressed ? 'active' : 'inactive';
      case 'servo':
        return 'active';
      case 'ultrasonic':
        return simulationState.sensor_active ? 'active' : 'inactive';
      default:
        return 'inactive';
    }
  };

  if (!circuit) {
    return (
      <div className="simulation-placeholder">
        <div className="placeholder-content">
          <div className="placeholder-icon">🎮</div>
          <h3>Interactive Circuit Simulation</h3>
          <p>Generate a circuit to start simulating!</p>
          <div className="placeholder-features">
            <div className="feature-item">
              <span className="feature-icon">🖱️</span>
              <span>Click components to interact</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">⚡</span>
              <span>Real-time state changes</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🎛️</span>
              <span>Component state monitoring</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="circuit-simulation">
      {/* Simulation Controls */}
      <div className="simulation-controls">
        <div className="control-section">
          <h4>🎮 Simulation Controls</h4>
          <div className="control-buttons">
            <button 
              className={`control-btn ${isPlaying ? 'active' : ''}`}
              onClick={() => setIsPlaying(!isPlaying)}
            >
              {isPlaying ? '⏸️ Pause' : '▶️ Play'}
            </button>
            <button className="control-btn" onClick={resetSimulation}>
              🔄 Reset
            </button>
            <button 
              className={`control-btn ${showPalette ? 'active' : ''}`}
              onClick={() => setShowPalette(!showPalette)}
            >
              🧰 Components
            </button>
          </div>
        </div>

        <div className="control-section">
          <label>⚡ Speed: {simulationSpeed}x</label>
          <input
            type="range"
            min="0.5"
            max="3"
            step="0.5"
            value={simulationSpeed}
            onChange={(e) => setSimulationSpeed(parseFloat(e.target.value))}
            className="speed-slider"
          />
        </div>

        <div className="control-section">
          <label>🎨 Render Mode:</label>
          <div className="render-mode-toggle">
            <button
              className={`mode-btn ${renderMode === 'image' ? 'active' : ''}`}
              onClick={() => setRenderMode('image')}
              title="Realistic thumbnail images"
            >
              📷
            </button>
            <button
              className={`mode-btn ${renderMode === 'svg' ? 'active' : ''}`}
              onClick={() => setRenderMode('svg')}
              title="TinkerCAD-style SVG components"
            >
              🎨
            </button>
          </div>
        </div>
      </div>

      {/* Main Simulation Area */}
      <div className="simulation-main">
        {/* Component Palette */}
        {showPalette && (
          <div className="palette-sidebar">
            <ComponentPalette 
              onComponentSelect={(component) => {
                console.log('Selected component:', component);
                // Handle component selection
              }}
            />
          </div>
        )}

        {/* Circuit Canvas */}
        <div className="simulation-canvas">
          <EnhancedCircuitCanvas
            circuit={circuit}
            simulationState={simulationState}
            onComponentClick={handleComponentClick}
            onComponentHover={setHoveredComponent}
            hoveredComponent={hoveredComponent}
            selectedComponents={selectedComponents}
            canvasRef={canvasRef}
            renderMode={renderMode}
          />
          
          {/* Overlay information */}
          <div className="canvas-overlay">
            <div className="simulation-info">
              <div className="info-item">
                <span className="info-label">Status:</span>
                <span className={`info-value ${isPlaying ? 'active' : 'inactive'}`}>
                  {isPlaying ? 'Running' : 'Paused'}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Components:</span>
                <span className="info-value">{circuit.components?.length || 0}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Connections:</span>
                <span className="info-value">{circuit.connections?.length || 0}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Component States Panel */}
        <div className="states-panel">
          {renderComponentStates()}
          
          {/* Quick Actions */}
          <div className="quick-actions">
            <h4>⚡ Quick Actions</h4>
            <div className="action-buttons">
              {circuit.components?.some(c => c.type === 'led') && (
                <button 
                  className={`action-btn led ${simulationState.led_on ? 'active' : ''}`}
                  onClick={() => {
                    const newState = { ...simulationState, led_on: !simulationState.led_on };
                    setSimulationState(newState);
                  }}
                >
                  💡 Toggle LED
                </button>
              )}
              
              {circuit.components?.some(c => c.type === 'button') && (
                <button 
                  className={`action-btn button ${simulationState.button_pressed ? 'active' : ''}`}
                  onClick={() => {
                    const newState = { 
                      ...simulationState, 
                      button_pressed: !simulationState.button_pressed,
                      led_on: !simulationState.button_pressed // Link LED to button
                    };
                    setSimulationState(newState);
                  }}
                >
                  🔘 Press Button
                </button>
              )}
              
              {circuit.components?.some(c => c.type === 'servo') && (
                <button 
                  className="action-btn servo"
                  onClick={() => {
                    const newState = { 
                      ...simulationState, 
                      servo_angle: (simulationState.servo_angle + 45) % 180 
                    };
                    setSimulationState(newState);
                  }}
                >
                  ⚙️ Move Servo
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Help Panel */}
      <div className="simulation-help">
        <details>
          <summary>❓ How to use the simulation</summary>
          <div className="help-content">
            <ul>
              <li><strong>Click components</strong> to interact with them</li>
              <li><strong>Use Play/Pause</strong> to control automatic simulation</li>
              <li><strong>Adjust speed</strong> to change simulation rate</li>
              <li><strong>Reset</strong> to return to initial state</li>
              <li><strong>Components palette</strong> to add new components</li>
            </ul>
          </div>
        </details>
      </div>
    </div>
  );
};

export default CircuitSimulation;