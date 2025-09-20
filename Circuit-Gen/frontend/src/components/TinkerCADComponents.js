import React, { useState, useEffect } from 'react';
import './TinkerCADComponents.css';

// Complete component mapping based on actual SVG files
const COMPONENT_MAPPING = {
  // Microcontrollers
  'arduino_uno': { 
    file: 'arduinoUnoR3.svg', 
    name: 'Arduino Uno', 
    category: 'Microcontroller', 
    type: 'microcontroller',
    pins: ['D0','D1','D2','D3','D4','D5','D6','D7','D8','D9','D10','D11','D12','D13','A0','A1','A2','A3','A4','A5','GND','5V','3V3','VIN','RESET'],
    properties: { voltage: '5V', current: 40 }
  },
  'attiny': { 
    file: 'attiny.svg', 
    name: 'ATtiny', 
    category: 'Microcontroller', 
    type: 'microcontroller',
    pins: ['PB0','PB1','PB2','PB3','PB4','PB5','GND','VCC'],
    properties: { voltage: '5V', current: 20 }
  },
  'microbit': { 
    file: 'microbit.svg', 
    name: 'micro:bit', 
    category: 'Microcontroller', 
    type: 'microcontroller',
    pins: ['P0','P1','P2','P3','P4','P5','P6','P7','P8','P9','P10','P11','P12','P13','P14','P15','P16','P19','P20','3V','GND'],
    properties: { voltage: '3.3V', current: 30 }
  },

  // LEDs and Outputs
  'led': { 
    file: 'led.svg', 
    name: 'LED', 
    category: 'Output', 
    type: 'led',
    pins: ['Anode','Cathode'],
    properties: { color: 'red', voltage: 2.1, current: 20 }
  },
  'led_rgb': { 
    file: 'ledRGB.svg', 
    name: 'RGB LED', 
    category: 'Output', 
    type: 'led',
    pins: ['R','G','B','Cathode'],
    properties: { colors: ['red','green','blue'], voltage: 3.3, current: 60 }
  },
  'light_bulb': { 
    file: 'lightBulb.svg', 
    name: 'Light Bulb', 
    category: 'Output', 
    type: 'bulb',
    pins: ['+','-'],
    properties: { voltage: 5, power: 1 }
  },
  
  // Neopixels
  'neopixel': { 
    file: 'neopixelBreadboard.svg', 
    name: 'NeoPixel', 
    category: 'Output', 
    type: 'neopixel',
    pins: ['Data','VCC','GND'],
    properties: { leds: 1, voltage: 5, current: 60 }
  },
  'neopixel_ring_12': { 
    file: 'neopixelRing12.svg', 
    name: 'NeoPixel Ring 12', 
    category: 'Output', 
    type: 'neopixel',
    pins: ['Data','VCC','GND'],
    properties: { leds: 12, voltage: 5, current: 720 }
  },
  'neopixel_ring_16': { 
    file: 'neopixelRing16.svg', 
    name: 'NeoPixel Ring 16', 
    category: 'Output', 
    type: 'neopixel',
    pins: ['Data','VCC','GND'],
    properties: { leds: 16, voltage: 5, current: 960 }
  },
  'neopixel_ring_24': { 
    file: 'neopixelRing24.svg', 
    name: 'NeoPixel Ring 24', 
    category: 'Output', 
    type: 'neopixel',
    pins: ['Data','VCC','GND'],
    properties: { leds: 24, voltage: 5, current: 1440 }
  },

  // Passive Components
  'resistor': { 
    file: 'resistor.svg', 
    name: 'Resistor', 
    category: 'Passive', 
    type: 'resistor',
    pins: ['A','B'],
    properties: { resistance: 1000, tolerance: 5 }
  },
  'capacitor': { 
    file: 'capacitor.svg', 
    name: 'Capacitor', 
    category: 'Passive', 
    type: 'capacitor',
    pins: ['A','B'],
    properties: { capacitance: 0.00001, voltage: 25 }
  },
  'capacitor_polarized': { 
    file: 'capacitorPolarized.svg', 
    name: 'Polarized Capacitor', 
    category: 'Passive', 
    type: 'capacitor',
    pins: ['+','-'],
    properties: { capacitance: 0.000047, voltage: 16, polarity: true }
  },
  'inductor': { 
    file: 'inductor.svg', 
    name: 'Inductor', 
    category: 'Passive', 
    type: 'inductor',
    pins: ['A','B'],
    properties: { inductance: 0.01, current: 1 }
  },

  // Semiconductors
  'diode': { 
    file: 'diode.svg', 
    name: 'Diode', 
    category: 'Semiconductor', 
    type: 'diode',
    pins: ['Anode','Cathode'],
    properties: { voltage_drop: 0.7, current: 1 }
  },
  'diode_zener': { 
    file: 'diodeZener.svg', 
    name: 'Zener Diode', 
    category: 'Semiconductor', 
    type: 'zener',
    pins: ['Anode','Cathode'],
    properties: { zener_voltage: 5.1, power: 0.5 }
  },

  // Transistors
  'transistor_npn': { 
    file: 'transistorNPN.svg', 
    name: 'NPN Transistor', 
    category: 'Semiconductor', 
    type: 'transistor',
    pins: ['Collector','Base','Emitter'],
    properties: { type: 'NPN', gain: 100 }
  },
  'transistor_pnp': { 
    file: 'transistorPNP.svg', 
    name: 'PNP Transistor', 
    category: 'Semiconductor', 
    type: 'transistor',
    pins: ['Collector','Base','Emitter'],
    properties: { type: 'PNP', gain: 100 }
  },
  'transistor_nmos': { 
    file: 'transistorNMOS.svg', 
    name: 'N-Channel MOSFET', 
    category: 'Semiconductor', 
    type: 'mosfet',
    pins: ['Drain','Gate','Source'],
    properties: { type: 'NMOS', voltage: 60 }
  },
  'transistor_pmos': { 
    file: 'transistorPMOS.svg', 
    name: 'P-Channel MOSFET', 
    category: 'Semiconductor', 
    type: 'mosfet',
    pins: ['Drain','Gate','Source'],
    properties: { type: 'PMOS', voltage: 60 }
  },

  // Input Components
  'push_button': { 
    file: 'pushButton.svg', 
    name: 'Push Button', 
    category: 'Input', 
    type: 'button',
    pins: ['1','2'],
    properties: { type: 'momentary', voltage: 12 }
  },
  'slide_switch': { 
    file: 'slideSwitch.svg', 
    name: 'Slide Switch', 
    category: 'Input', 
    type: 'switch',
    pins: ['1','2'],
    properties: { type: 'SPST', voltage: 250 }
  },
  'potentiometer': { 
    file: 'potentiometer.svg', 
    name: 'Potentiometer', 
    category: 'Input', 
    type: 'potentiometer',
    pins: ['A','B','Wiper'],
    properties: { resistance: 10000, position: 0.5 }
  },
  'keypad': { 
    file: 'keypad.svg', 
    name: 'Keypad 4x3', 
    category: 'Input', 
    type: 'keypad',
    pins: ['R1','R2','R3','R4','C1','C2','C3'],
    properties: { rows: 4, cols: 3 }
  },

  // Sensors
  'sensor_temperature': { 
    file: 'sensorTemperature.svg', 
    name: 'Temperature Sensor', 
    category: 'Sensor', 
    type: 'temperature',
    pins: ['VCC','GND','OUT'],
    properties: { range: [-40, 125], accuracy: 2 }
  },
  'sensor_ultrasonic': { 
    file: 'sensorUltrasonicDistance.svg', 
    name: 'Ultrasonic Sensor', 
    category: 'Sensor', 
    type: 'ultrasonic',
    pins: ['VCC','GND','Trig','Echo'],
    properties: { range: [2, 400], frequency: 40000 }
  },
  'photo_resistor': { 
    file: 'photoResistor.svg', 
    name: 'Photoresistor', 
    category: 'Sensor', 
    type: 'ldr',
    pins: ['A','B'],
    properties: { resistance_dark: 1000000, resistance_light: 1000 }
  },
  'sensor_flex': { 
    file: 'sensorFlex.svg', 
    name: 'Flex Sensor', 
    category: 'Sensor', 
    type: 'flex',
    pins: ['A','B'],
    properties: { resistance_flat: 25000, resistance_bent: 100000 }
  },
  'sensor_force': { 
    file: 'sensorForce.svg', 
    name: 'Force Sensor', 
    category: 'Sensor', 
    type: 'force',
    pins: ['A','B'],
    properties: { resistance_no_force: 1000000, sensitivity: 1000 }
  },
  'sensor_tilt': { 
    file: 'sensorTilt.svg', 
    name: 'Tilt Sensor', 
    category: 'Sensor', 
    type: 'tilt',
    pins: ['1','2'],
    properties: { angle: 30 }
  },
  'sensor_infrared': { 
    file: 'sensorInfrared.svg', 
    name: 'IR Sensor', 
    category: 'Sensor', 
    type: 'infrared',
    pins: ['VCC','GND','OUT'],
    properties: { range: [2, 30], wavelength: 950 }
  },
  'sensor_gas': { 
    file: 'sensorGas.svg', 
    name: 'Gas Sensor', 
    category: 'Sensor', 
    type: 'gas',
    pins: ['VCC','GND','AOUT','DOUT'],
    properties: { gases: ['CO', 'alcohol', 'smoke'] }
  },
  'sensor_pir': { 
    file: 'sensorPassiveInfrared.svg', 
    name: 'PIR Motion Sensor', 
    category: 'Sensor', 
    type: 'pir',
    pins: ['VCC','GND','OUT'],
    properties: { range: 7, angle: 110 }
  },

  // Power Sources
  'battery_9v': { 
    file: 'battery9V.svg', 
    name: '9V Battery', 
    category: 'Power', 
    type: 'battery',
    pins: ['+','-'],
    properties: { voltage: 9, capacity: 565, chemistry: 'alkaline' }
  },
  'battery_aa': { 
    file: 'batteryAA.svg', 
    name: 'AA Battery', 
    category: 'Power', 
    type: 'battery',
    pins: ['+','-'],
    properties: { voltage: 1.5, capacity: 2500, chemistry: 'alkaline' }
  },
  'battery_coin': { 
    file: 'batteryCoinCell.svg', 
    name: 'Coin Cell Battery', 
    category: 'Power', 
    type: 'battery',
    pins: ['+','-'],
    properties: { voltage: 3, capacity: 240, chemistry: 'lithium' }
  },
  'solar_cell': { 
    file: 'solarCell.svg', 
    name: 'Solar Cell', 
    category: 'Power', 
    type: 'solar',
    pins: ['+','-'],
    properties: { voltage: 0.5, current: 100 }
  },

  // Motors and Actuators
  'motor_dc': { 
    file: 'motorDCArduinoKit.svg', 
    name: 'DC Motor', 
    category: 'Output', 
    type: 'motor',
    pins: ['+','-'],
    properties: { voltage: 6, current: 300, rpm: 200 }
  },
  'motor_servo': { 
    file: 'motorServoDFRobotKit.svg', 
    name: 'Servo Motor', 
    category: 'Output', 
    type: 'servo',
    pins: ['Signal','VCC','GND'],
    properties: { angle: 0, range: 180, torque: 1.8 }
  },
  'motor_vibration': { 
    file: 'motorVibration.svg', 
    name: 'Vibration Motor', 
    category: 'Output', 
    type: 'vibration',
    pins: ['+','-'],
    properties: { voltage: 3, current: 100 }
  },

  // Audio
  'piezo': { 
    file: 'piezo.svg', 
    name: 'Piezo Buzzer', 
    category: 'Output', 
    type: 'buzzer',
    pins: ['+','-'],
    properties: { frequency: [100, 20000], voltage: 12 }
  },

  // Displays
  'display_7seg': { 
    file: 'display7SegmentCommonAnode.svg', 
    name: '7-Segment Display', 
    category: 'Output', 
    type: 'display',
    pins: ['A','B','C','D','E','F','G','DP','COM'],
    properties: { digits: 1, type: 'common_anode' }
  },
  'display_lcd': { 
    file: 'displayLCD16x2.svg', 
    name: 'LCD 16x2', 
    category: 'Output', 
    type: 'lcd',
    pins: ['VSS','VDD','V0','RS','RW','E','D4','D5','D6','D7','A','K'],
    properties: { cols: 16, rows: 2, backlight: true }
  },

  // Breadboards
  'breadboard': { 
    file: 'breadboard.svg', 
    name: 'Breadboard', 
    category: 'Breadboard', 
    type: 'breadboard',
    pins: Array.from({length: 64}, (_, i) => `P${i+1}`),
    properties: { size: 'full', tie_points: 840 }
  },
  'breadboard_small': { 
    file: 'breadboardSmall.svg', 
    name: 'Small Breadboard', 
    category: 'Breadboard', 
    type: 'breadboard',
    pins: Array.from({length: 32}, (_, i) => `P${i+1}`),
    properties: { size: 'small', tie_points: 400 }
  },
  'breadboard_mini': { 
    file: 'breadboardMini.svg', 
    name: 'Mini Breadboard', 
    category: 'Breadboard', 
    type: 'breadboard',
    pins: Array.from({length: 17}, (_, i) => `P${i+1}`),
    properties: { size: 'mini', tie_points: 170 }
  },

  // ICs and Integrated Circuits
  'ic_555': { 
    file: 'icTimer555.svg', 
    name: '555 Timer', 
    category: 'IC', 
    type: 'timer',
    pins: ['GND','TRIG','OUT','RST','VCC','DISC','THRES','CTRL'],
    properties: { frequency_max: 2000000 }
  },
  'ic_opamp_741': { 
    file: 'icOperationalAmplifier741.svg', 
    name: 'Op-Amp 741', 
    category: 'IC', 
    type: 'opamp',
    pins: ['OFFSET1','IN-','IN+','VCC-','OFFSET2','OUT','VCC+','NC'],
    properties: { gain: 100000, bandwidth: 1000000 }
  },
  'ic_74hc595': { 
    file: 'ic74HC595.svg', 
    name: '74HC595 Shift Register', 
    category: 'IC', 
    type: 'shift_register',
    pins: ['QB','QC','QD','QE','QF','QG','QH','GND','QH_S','SRCLR','SRCLK','RCLK','OE','SER','QA','VCC'],
    properties: { bits: 8, output_current: 35 }
  }
};

// Component categories for the palette
const CATEGORIES = {
  'Microcontroller': ['arduino_uno', 'attiny', 'microbit'],
  'Power': ['battery_9v', 'battery_aa', 'battery_coin', 'solar_cell'],
  'Output': ['led', 'led_rgb', 'light_bulb', 'neopixel', 'neopixel_ring_12', 'neopixel_ring_16', 'neopixel_ring_24', 'motor_dc', 'motor_servo', 'motor_vibration', 'piezo', 'display_7seg', 'display_lcd'],
  'Input': ['push_button', 'slide_switch', 'potentiometer', 'keypad'],
  'Sensor': ['sensor_temperature', 'sensor_ultrasonic', 'photo_resistor', 'sensor_flex', 'sensor_force', 'sensor_tilt', 'sensor_infrared', 'sensor_gas', 'sensor_pir'],
  'Passive': ['resistor', 'capacitor', 'capacitor_polarized', 'inductor'],
  'Semiconductor': ['diode', 'diode_zener', 'transistor_npn', 'transistor_pnp', 'transistor_nmos', 'transistor_pmos'],
  'IC': ['ic_555', 'ic_opamp_741', 'ic_74hc595'],
  'Breadboard': ['breadboard', 'breadboard_small', 'breadboard_mini']
};

// TinkerCAD Component Palette
export const TinkerCADComponentPalette = ({ onComponentSelect, selectedCategory = 'All' }) => {
  const [activeCategory, setActiveCategory] = useState(selectedCategory);
  const [searchTerm, setSearchTerm] = useState('');

  const getFilteredComponents = () => {
    let components = [];
    
    if (activeCategory === 'All') {
      components = Object.keys(COMPONENT_MAPPING);
    } else {
      components = CATEGORIES[activeCategory] || [];
    }
    
    if (searchTerm) {
      components = components.filter(id => 
        COMPONENT_MAPPING[id].name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        COMPONENT_MAPPING[id].category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    return components;
  };

  return (
    <div className="tinkercad-component-palette">
      <div className="palette-header">
        <h3>🔧 Components</h3>
        <div className="search-box">
          <input
            type="text"
            placeholder="Search components..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="component-search"
          />
        </div>
      </div>
      
      <div className="category-tabs">
        <button 
          className={`category-tab ${activeCategory === 'All' ? 'active' : ''}`}
          onClick={() => setActiveCategory('All')}
        >
          All
        </button>
        {Object.keys(CATEGORIES).map(category => (
          <button 
            key={category}
            className={`category-tab ${activeCategory === category ? 'active' : ''}`}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>
      
      <div className="component-grid">
        {getFilteredComponents().map(componentId => {
          const component = COMPONENT_MAPPING[componentId];
          return (
            <div 
              key={componentId}
              className="component-item"
              onClick={() => onComponentSelect(componentId, component)}
              title={`${component.name} - ${component.category}`}
            >
              <div className="component-preview">
                <img 
                  src={`/components/${component.file}`}
                  alt={component.name}
                  className="component-svg"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
                <div className="component-fallback" style={{display: 'none'}}>
                  <span className="fallback-icon">🔧</span>
                </div>
              </div>
              <div className="component-label">
                <div className="component-name">{component.name}</div>
                <div className="component-category">{component.category}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Individual TinkerCAD Component
export const TinkerCADComponent = ({ 
  componentId, 
  position = { x: 0, y: 0 }, 
  rotation = 0, 
  selected = false,
  electricalState = {},
  onStateChange,
  onClick,
  onDrag
}) => {
  const component = COMPONENT_MAPPING[componentId];
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  if (!component) return null;

  const handleMouseDown = (e) => {
    if (onDrag) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
      e.preventDefault();
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging && onDrag) {
      onDrag({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragStart]);

  const getComponentClasses = () => {
    let classes = 'tinkercad-component';
    if (selected) classes += ' selected';
    if (isDragging) classes += ' dragging';
    if (electricalState.powered) classes += ' powered';
    if (electricalState.active) classes += ' active';
    return classes;
  };

  const getElectricalIndicator = () => {
    if (component.type === 'led' && electricalState.on) {
      return <div className="electrical-indicator led-glow" style={{backgroundColor: component.properties.color || 'red'}}></div>;
    }
    if (component.type === 'motor' && electricalState.running) {
      return <div className="electrical-indicator motor-spin">⚙️</div>;
    }
    if (electricalState.voltage > 0) {
      return <div className="electrical-indicator voltage">{electricalState.voltage.toFixed(1)}V</div>;
    }
    return null;
  };

  return (
    <div 
      className={getComponentClasses()}
      style={{
        transform: `translate(${position.x}px, ${position.y}px) rotate(${rotation}deg)`,
        cursor: onDrag ? 'grab' : 'pointer'
      }}
      onMouseDown={handleMouseDown}
      onClick={() => onClick && onClick(componentId, component)}
    >
      <div className="component-body">
        <img 
          src={`/components/${component.file}`}
          alt={component.name}
          className="component-svg"
          draggable={false}
          onError={(e) => {
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'flex';
          }}
        />
        <div className="component-fallback" style={{display: 'none'}}>
          <span className="fallback-icon">🔧</span>
          <span className="fallback-name">{component.name}</span>
        </div>
      </div>
      
      {getElectricalIndicator()}
      
      <div className="component-pins">
        {component.pins.map((pin, index) => (
          <div 
            key={index}
            className={`component-pin ${electricalState.pins?.[pin]?.connected ? 'connected' : ''}`}
            title={`${pin}: ${electricalState.pins?.[pin]?.voltage || 0}V`}
            data-pin={pin}
          >
            <div className="pin-dot"></div>
          </div>
        ))}
      </div>
      
      {selected && (
        <div className="component-controls">
          <div className="component-info">
            <span className="component-name">{component.name}</span>
            <span className="component-type">{component.category}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export { COMPONENT_MAPPING, CATEGORIES };
export default TinkerCADComponent;