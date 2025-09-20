// Advanced Circuit Simulation Engine
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { TinkerCADComponent, TinkerCADComponentPalette, COMPONENT_MAPPING } from './TinkerCADComponents';
import './AdvancedCircuitSimulation.css';

// Circuit Engine for electrical simulation
class CircuitEngine {
  constructor() {
    this.components = new Map();
    this.wires = new Map();
    this.simulationRunning = false;
  }

  addComponent(id, type, position, properties = {}) {
    const componentDef = COMPONENT_MAPPING[type];
    if (!componentDef) return false;

    const component = {
      id, type, position,
      properties: { ...componentDef.properties, ...properties },
      pins: componentDef.pins.reduce((acc, pin) => {
        acc[pin] = { voltage: 0, current: 0, connected: [] };
        return acc;
      }, {}),
      state: this.getInitialState(type),
      electricalState: { powered: false, active: false, voltage: 0 }
    };

    this.components.set(id, component);
    return component;
  }

  getInitialState(type) {
    const states = {
      'button': { pressed: false },
      'led': { on: false, brightness: 0 },
      'motor': { running: false, speed: 0 },
      'servo': { angle: 0 },
      'battery': { voltage: 9, capacity: 100 },
      'buzzer': { on: false, frequency: 1000 }
    };
    return states[type] || {};
  }

  addWire(id, fromComponent, fromPin, toComponent, toPin) {
    const wire = {
      id,
      from: { component: fromComponent, pin: fromPin },
      to: { component: toComponent, pin: toPin },
      current: 0, voltage: 0
    };
    this.wires.set(id, wire);
    
    const comp1 = this.components.get(fromComponent);
    const comp2 = this.components.get(toComponent);
    
    if (comp1 && comp2) {
      comp1.pins[fromPin].connected.push({ component: toComponent, pin: toPin, wire: id });
      comp2.pins[toPin].connected.push({ component: fromComponent, pin: fromPin, wire: id });
    }
    return wire;
  }

  simulateCircuit() {
    // Find power sources
    const powerSources = Array.from(this.components.values()).filter(comp => 
      comp.type.includes('battery') || comp.type === 'arduino_uno'
    );

    // Reset voltages
    this.components.forEach(comp => {
      Object.keys(comp.pins).forEach(pin => {
        comp.pins[pin].voltage = 0;
        comp.pins[pin].current = 0;
      });
      comp.electricalState = { powered: false, active: false, voltage: 0 };
    });

    // Propagate power from sources
    powerSources.forEach(source => {
      if (source.type === 'arduino_uno') {
        this.propagatePower(source.id, '5V', 5.0);
        this.propagatePower(source.id, 'GND', 0.0);
      } else if (source.type.includes('battery')) {
        this.propagatePower(source.id, '+', source.state.voltage);
        this.propagatePower(source.id, '-', 0.0);
      }
    });

    // Update component states based on electrical conditions
    this.updateComponentStates();
  }

  propagatePower(componentId, pinName, voltage) {
    const component = this.components.get(componentId);
    if (!component || !component.pins[pinName]) return;

    const visited = new Set();
    const queue = [{ componentId, pinName, voltage }];

    while (queue.length > 0) {
      const { componentId: currentCompId, pinName: currentPin, voltage: currentVoltage } = queue.shift();
      const key = `${currentCompId}:${currentPin}`;
      
      if (visited.has(key)) continue;
      visited.add(key);

      const currentComp = this.components.get(currentCompId);
      if (!currentComp || !currentComp.pins[currentPin]) continue;

      currentComp.pins[currentPin].voltage = currentVoltage;
      currentComp.electricalState.voltage = Math.max(currentComp.electricalState.voltage, currentVoltage);
      currentComp.electricalState.powered = currentVoltage > 0;

      // Propagate to connected components
      currentComp.pins[currentPin].connected.forEach(conn => {
        const connectedComp = this.components.get(conn.component);
        if (connectedComp) {
          let propagatedVoltage = currentVoltage;
          
          // Apply voltage drops for certain components
          if (connectedComp.type === 'led' && currentVoltage > 2) {
            propagatedVoltage = Math.max(0, currentVoltage - 2.1);
          } else if (connectedComp.type === 'diode' && currentVoltage > 0.7) {
            propagatedVoltage = Math.max(0, currentVoltage - 0.7);
          }

          queue.push({
            componentId: conn.component,
            pinName: conn.pin,
            voltage: propagatedVoltage
          });
        }
      });
    }
  }

  updateComponentStates() {
    this.components.forEach(component => {
      const { type, pins, electricalState } = component;
      
      switch (type) {
        case 'led':
          const ledVoltage = Math.max(...Object.values(pins).map(p => p.voltage));
          component.state.on = ledVoltage >= 2.0;
          component.state.brightness = Math.min(100, (ledVoltage / 5.0) * 100);
          component.electricalState.active = component.state.on;
          break;
          
        case 'motor':
          const motorVoltage = Math.max(...Object.values(pins).map(p => p.voltage));
          component.state.running = motorVoltage >= 3.0;
          component.state.speed = Math.min(100, (motorVoltage / 12.0) * 100);
          component.electricalState.active = component.state.running;
          break;
          
        case 'buzzer':
          const buzzerVoltage = Math.max(...Object.values(pins).map(p => p.voltage));
          component.state.on = buzzerVoltage >= 1.0;
          component.electricalState.active = component.state.on;
          break;
      }
    });
  }

  updateComponentState(componentId, newState) {
    const component = this.components.get(componentId);
    if (component) {
      component.state = { ...component.state, ...newState };
      this.simulateCircuit();
    }
  }
}

// Advanced Circuit Simulation Component
const AdvancedCircuitSimulation = ({ circuit, onCircuitChange }) => {
  const canvasRef = useRef(null);
  const [engine] = useState(() => new CircuitEngine());
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [placingComponent, setPlacingComponent] = useState(null);
  const [components, setComponents] = useState(new Map());
  const [wires, setWires] = useState(new Map());
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    if (isSimulating) {
      const interval = setInterval(() => {
        engine.simulateCircuit();
        setComponents(new Map(engine.components));
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isSimulating, engine]);

  const handleComponentSelect = useCallback((componentType, componentDef) => {
    setPlacingComponent({ type: componentType, def: componentDef });
  }, []);

  const handleCanvasClick = useCallback((e) => {
    if (!placingComponent) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const componentId = `comp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const component = engine.addComponent(componentId, placingComponent.type, { x, y });
    
    if (component) {
      setComponents(new Map(engine.components));
      setPlacingComponent(null);
    }
  }, [placingComponent, engine]);

  const handleComponentClick = useCallback((componentId, component) => {
    setSelectedComponent(componentId);
    
    // Handle interactive components
    if (component.type === 'push_button') {
      engine.updateComponentState(componentId, { pressed: !component.state.pressed });
      setComponents(new Map(engine.components));
    }
  }, [engine]);

  const toggleSimulation = () => {
    setIsSimulating(!isSimulating);
    if (!isSimulating) {
      engine.simulateCircuit();
      setComponents(new Map(engine.components));
    }
  };

  return (
    <div className="advanced-circuit-simulation">
      <div className="simulation-toolbar">
        <div className="toolbar-section">
          <h3>🔬 Circuit Simulator</h3>
          <button 
            className={`sim-btn ${isSimulating ? 'active' : ''}`}
            onClick={toggleSimulation}
          >
            {isSimulating ? '⏸️ Pause' : '▶️ Start'} Simulation
          </button>
        </div>
        <div className="toolbar-section">
          <button className="tool-btn">🔌 Auto Wire</button>
          <button className="tool-btn">🧹 Clear All</button>
          <button className="tool-btn">💾 Save Circuit</button>
        </div>
      </div>

      <div className="simulation-workspace">
        <TinkerCADComponentPalette onComponentSelect={handleComponentSelect} />
        
        <div className="circuit-canvas-container">
          <canvas
            ref={canvasRef}
            className="circuit-canvas"
            width={800}
            height={600}
            onClick={handleCanvasClick}
            style={{ cursor: placingComponent ? 'crosshair' : 'default' }}
          />
          
          {/* Render Components */}
          {Array.from(components.values()).map(component => (
            <TinkerCADComponent
              key={component.id}
              componentId={component.type}
              position={component.position}
              selected={selectedComponent === component.id}
              electricalState={component.electricalState}
              onClick={() => handleComponentClick(component.id, component)}
            />
          ))}
          
          {placingComponent && (
            <div className="placement-hint">
              Click to place: {placingComponent.def.name}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdvancedCircuitSimulation;
