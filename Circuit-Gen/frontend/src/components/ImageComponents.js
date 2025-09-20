// Image-based Circuit Components using actual thumbnails
import React, { useState, useEffect } from 'react';
import { SVGComponents, SVGFilters } from './SVGComponents';

// Component mapping with thumbnail images
export const ComponentImages = {
  // Core components
  'arduino': 'arduinoUnoR3.png',
  'microcontroller': 'arduinoUnoR3.png',
  'arduino_uno': 'arduinoUnoR3.png',
  
  // LEDs
  'led': 'led.png',
  'led_rgb': 'ledRGB.png',
  'neopixel': 'neopixelBreadboard.png',
  'neopixel_ring': 'neopixelRing12.png',
  'neopixel_strip': 'neopixelStrip8.png',
  
  // Basic components
  'resistor': 'resistor.png',
  'button': 'pushButton.png',
  'push_button': 'pushButton.png',
  'switch': 'slideSwitch.png',
  'potentiometer': 'potentiometer.png',
  
  // Capacitors
  'capacitor': 'capacitor.png',
  'capacitor_polarized': 'capacitorPolarized.png',
  
  // Power
  'battery_9v': 'battery9V.png',
  'battery_aa': 'batteryAA.png',
  'battery_coin': 'batteryCoinCell.png',
  'power_supply': 'powerSupply.png',
  'regulator_5v': 'regulator5V.png',
  'regulator_3v': 'regulator3V.png',
  
  // Breadboards
  'breadboard': 'breadboard.png',
  'breadboard_mini': 'breadboardMini.png',
  'breadboard_small': 'breadboardSmall.png',
  
  // Sensors
  'ultrasonic': 'sensorUltrasonicDistance.png',
  'ultrasonic_4pin': 'sensorUltrasonicDistance4Pin.png',
  'temperature': 'sensorTemperature.png',
  'pir': 'sensorPassiveInfrared.png',
  'infrared': 'sensorInfrared.png',
  'gas': 'sensorGas.png',
  'moisture': 'sensorSoilMoisture.png',
  'force': 'sensorForce.png',
  'flex': 'sensorFlex.png',
  'tilt': 'sensorTilt.png',
  'photoresistor': 'photoResistor.png',
  'photodiode': 'photoDiode.png',
  'phototransistor': 'photoTransistor.png',
  
  // Motors
  'servo': 'motorServoDFRobotKit.png',
  'dc_motor': 'motorDCArduinoKit.png',
  'vibration_motor': 'motorVibration.png',
  'motor': 'motorDCHobbyGear.png',
  
  // Displays
  'lcd_16x2': 'displayLCD16x2.png',
  'lcd_i2c': 'displayLCD16x2I2C.png',
  '7segment': 'display7SegmentCommonAnode.png',
  '7segment_i2c': 'display7SegmentI2C.png',
  
  // ICs
  'timer_555': 'icTimer555.png',
  'opamp_741': 'icOperationalAmplifier741.png',
  'h_bridge': 'icHBridgeL293D.png',
  'shift_register': 'ic74HC595.png',
  
  // Transistors
  'npn': 'transistorNPN.png',
  'pnp': 'transistorPNP.png',
  'nmos': 'transistorNMOS.png',
  'pmos': 'transistorPMOS.png',
  'tip120': 'transistorTIP120.png',
  
  // Diodes
  'diode': 'diode.png',
  'zener': 'diodeZener.png',
  
  // Other
  'piezo': 'piezo.png',
  'buzzer': 'piezo.png',
  'relay': 'relaySPDTBlack.png',
  'keypad': 'keypad.png',
  'ir_remote': 'infraredRemoteControl.png',
  'inductor': 'inductor.png',
  'multimeter': 'multimeter.png',
  'oscilloscope': 'oscilloscope.png'
};

// Component categories for the palette with both image and SVG options
export const ComponentCategories = {
  'Microcontrollers': [
    { key: 'arduino', name: 'Arduino Uno', image: 'arduinoUnoR3.png', svg: 'ArduinoUno', type: 'microcontroller' },
    { key: 'attiny', name: 'ATtiny', image: 'attiny.png', type: 'microcontroller' },
    { key: 'microbit', name: 'micro:bit', image: 'microbit.png', type: 'microcontroller' }
  ],
  'LEDs & Displays': [
    { key: 'led', name: 'LED', image: 'led.png', svg: 'LED', type: 'led' },
    { key: 'led_rgb', name: 'RGB LED', image: 'ledRGB.png', type: 'led' },
    { key: 'neopixel', name: 'NeoPixel', image: 'neopixelBreadboard.png', type: 'led' },
    { key: 'neopixel_ring', name: 'NeoPixel Ring', image: 'neopixelRing12.png', type: 'led' },
    { key: 'lcd_16x2', name: 'LCD 16x2', image: 'displayLCD16x2.png', type: 'display' },
    { key: '7segment', name: '7-Segment', image: 'display7SegmentCommonAnode.png', type: 'display' }
  ],
  'Basic Components': [
    { key: 'resistor', name: 'Resistor', image: 'resistor.png', svg: 'Resistor', type: 'resistor' },
    { key: 'capacitor', name: 'Capacitor', image: 'capacitor.png', type: 'capacitor' },
    { key: 'button', name: 'Push Button', image: 'pushButton.png', svg: 'Button', type: 'button' },
    { key: 'switch', name: 'Switch', image: 'slideSwitch.png', type: 'switch' },
    { key: 'potentiometer', name: 'Potentiometer', image: 'potentiometer.png', type: 'potentiometer' },
    { key: 'diode', name: 'Diode', image: 'diode.png', type: 'diode' }
  ],
  'Sensors': [
    { key: 'ultrasonic', name: 'Ultrasonic', image: 'sensorUltrasonicDistance.png', svg: 'UltrasonicSensor', type: 'sensor' },
    { key: 'temperature', name: 'Temperature', image: 'sensorTemperature.png', type: 'sensor' },
    { key: 'pir', name: 'PIR Motion', image: 'sensorPassiveInfrared.png', type: 'sensor' },
    { key: 'photoresistor', name: 'LDR', image: 'photoResistor.png', type: 'sensor' },
    { key: 'force', name: 'Force Sensor', image: 'sensorForce.png', type: 'sensor' },
    { key: 'gas', name: 'Gas Sensor', image: 'sensorGas.png', type: 'sensor' }
  ],
  'Motors & Actuators': [
    { key: 'servo', name: 'Servo Motor', image: 'motorServoDFRobotKit.png', svg: 'ServoMotor', type: 'motor' },
    { key: 'dc_motor', name: 'DC Motor', image: 'motorDCArduinoKit.png', type: 'motor' },
    { key: 'piezo', name: 'Piezo Buzzer', image: 'piezo.png', type: 'actuator' },
    { key: 'relay', name: 'Relay', image: 'relaySPDTBlack.png', type: 'relay' }
  ],
  'Power & Breadboards': [
    { key: 'breadboard', name: 'Breadboard', image: 'breadboard.png', svg: 'Breadboard', type: 'breadboard' },
    { key: 'battery_9v', name: '9V Battery', image: 'battery9V.png', type: 'power' },
    { key: 'battery_aa', name: 'AA Battery', image: 'batteryAA.png', type: 'power' },
    { key: 'power_supply', name: 'Power Supply', image: 'powerSupply.png', type: 'power' }
  ]
};

// Hybrid Component for rendering both SVG and Image components
export const HybridComponent = ({ 
  componentKey, 
  x, 
  y, 
  scale = 1, 
  isHovered = false, 
  isSelected = false, 
  onClick, 
  rotation = 0,
  opacity = 1,
  state = {},
  showLabel = true,
  renderMode = 'image' // 'image' or 'svg'
}) => {
  const component = Object.values(ComponentCategories)
    .flat()
    .find(comp => comp.key === componentKey);
    
  if (!component) return null;
  
  // Render SVG version if available and requested
  if (renderMode === 'svg' && component.svg && SVGComponents[component.svg]) {
    const SVGComp = SVGComponents[component.svg];
    return (
      <g transform={`rotate(${rotation} ${x} ${y})`} opacity={opacity}>
        <SVGComp 
          x={x - 25 * scale} 
          y={y - 25 * scale}
          scale={scale * 0.8}
          isHovered={isHovered}
          isOn={state.isOn || state.led_on}
          isPressed={state.isPressed || state.button_pressed}
          angle={state.angle || state.servo_angle || 0}
          isActive={state.isActive || state.sensor_active}
          onClick={onClick}
          color={state.color || '#ff0000'}
          value={component.name.includes('220') ? '220Ω' : undefined}
          label={showLabel ? component.name.substring(0, 8) : ''}
        />
        {/* Selection/hover indicators */}
        {(isHovered || isSelected) && (
          <rect
            x={x - 30 * scale} y={y - 30 * scale}
            width={60 * scale} height={60 * scale}
            fill="none"
            stroke={isSelected ? '#667eea' : '#10b981'}
            strokeWidth="2"
            rx="4"
            strokeDasharray={isHovered && !isSelected ? "5,5" : "none"}
          />
        )}
      </g>
    );
  }
  
  // Fall back to image version
  return (
    <ImageComponent
      componentKey={componentKey}
      x={x}
      y={y}
      scale={scale}
      isHovered={isHovered}
      isSelected={isSelected}
      onClick={onClick}
      rotation={rotation}
      opacity={opacity}
      state={state}
      showLabel={showLabel}
    />
  );
};
export const ImageComponent = ({ 
  componentKey, 
  x, 
  y, 
  scale = 1, 
  isHovered = false, 
  isSelected = false, 
  onClick, 
  rotation = 0,
  opacity = 1,
  state = {},
  showLabel = true
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  
  const imageName = ComponentImages[componentKey] || ComponentImages['resistor'];
  const imageUrl = `/thumbnails/${imageName}`;
  
  // Handle image load/error
  useEffect(() => {
    const img = new Image();
    img.onload = () => setImageLoaded(true);
    img.onerror = () => setImageError(true);
    img.src = imageUrl;
  }, [imageUrl]);

  // Get component dimensions (rough estimates based on common sizes)
  const getDimensions = (key) => {
    const sizes = {
      'arduino': { width: 80, height: 60 },
      'breadboard': { width: 120, height: 40 },
      'led': { width: 20, height: 30 },
      'resistor': { width: 50, height: 15 },
      'button': { width: 25, height: 25 },
      'servo': { width: 40, height: 35 },
      'ultrasonic': { width: 45, height: 20 },
      'lcd_16x2': { width: 60, height: 25 },
      'battery_9v': { width: 25, height: 45 },
      'default': { width: 40, height: 30 }
    };
    return sizes[key] || sizes['default'];
  };

  const dimensions = getDimensions(componentKey);
  const width = dimensions.width * scale;
  const height = dimensions.height * scale;

  // LED glow effect
  const getLEDGlow = () => {
    if (componentKey.includes('led') && state.isOn) {
      return `0 0 20px ${state.color || '#ff0000'}, 0 0 40px ${state.color || '#ff0000'}`;
    }
    return 'none';
  };

  return (
    <g 
      transform={`translate(${x - width/2}, ${y - height/2}) rotate(${rotation} ${width/2} ${height/2})`}
      className={`image-component ${componentKey} ${isHovered ? 'hovered' : ''} ${isSelected ? 'selected' : ''}`}
      onClick={onClick}
      style={{ cursor: 'pointer' }}
    >
      {/* Component shadow */}
      <rect
        x="2" y="2"
        width={width} height={height}
        fill="rgba(0,0,0,0.2)"
        rx="2"
      />
      
      {/* Selection/hover border */}
      {(isHovered || isSelected) && (
        <rect
          x="-2" y="-2"
          width={width + 4} height={height + 4}
          fill="none"
          stroke={isSelected ? '#667eea' : '#10b981'}
          strokeWidth="2"
          rx="4"
          strokeDasharray={isHovered && !isSelected ? "5,5" : "none"}
        />
      )}
      
      {/* Component image */}
      {imageLoaded && !imageError ? (
        <image
          href={imageUrl}
          x="0" y="0"
          width={width} height={height}
          opacity={opacity}
          style={{
            filter: `drop-shadow(${getLEDGlow()})`,
            imageRendering: 'pixelated'
          }}
        />
      ) : (
        // Fallback rectangle if image fails to load
        <rect
          x="0" y="0"
          width={width} height={height}
          fill="#ddd"
          stroke="#999"
          strokeWidth="1"
          rx="2"
        />
      )}
      
      {/* Component label */}
      {showLabel && (
        <text
          x={width/2} y={height + 15}
          textAnchor="middle"
          fontSize="10"
          fill="#333"
          fontWeight="500"
        >
          {componentKey.replace(/_/g, ' ').toUpperCase()}
        </text>
      )}
      
      {/* State indicators */}
      {componentKey.includes('led') && (
        <circle
          cx={width - 5} cy="5"
          r="3"
          fill={state.isOn ? (state.color || '#00ff00') : '#666'}
          opacity="0.8"
        />
      )}
      
      {componentKey === 'button' && state.isPressed && (
        <circle
          cx={width - 5} cy="5"
          r="3"
          fill="#ff6666"
          opacity="0.8"
        />
      )}
      
      {/* Loading indicator */}
      {!imageLoaded && !imageError && (
        <g>
          <rect x="0" y="0" width={width} height={height} fill="#f0f0f0" rx="2" />
          <circle cx={width/2} cy={height/2} r="8" fill="none" stroke="#ccc" strokeWidth="2" strokeDasharray="12,4">
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0;360"
              dur="1s"
              repeatCount="indefinite"
            />
          </circle>
        </g>
      )}
    </g>
  );
};

// Enhanced Component Palette with SVG/Image toggle
export const ComponentPalette = ({ onComponentSelect, selectedCategory = 'Basic Components' }) => {
  const [activeCategory, setActiveCategory] = useState(selectedCategory);
  const [renderMode, setRenderMode] = useState('image'); // 'image' or 'svg'
  
  return (
    <div className="component-palette">
      <div className="palette-header">
        <h3>🧰 Component Library</h3>
        <p>Choose between thumbnail images and SVG components</p>
        
        {/* Render Mode Toggle */}
        <div className="render-mode-toggle">
          <button
            className={`mode-btn ${renderMode === 'image' ? 'active' : ''}`}
            onClick={() => setRenderMode('image')}
            title="Realistic thumbnail images"
          >
            📷 Images
          </button>
          <button
            className={`mode-btn ${renderMode === 'svg' ? 'active' : ''}`}
            onClick={() => setRenderMode('svg')}
            title="TinkerCAD-style SVG components"
          >
            🎨 SVG
          </button>
        </div>
      </div>
      
      {/* Category tabs */}
      <div className="category-tabs">
        {Object.keys(ComponentCategories).map(category => (
          <button
            key={category}
            className={`category-tab ${activeCategory === category ? 'active' : ''}`}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>
      
      {/* Component grid */}
      <div className="component-grid">
        {ComponentCategories[activeCategory]?.map(component => {
          const hasSVG = component.svg && SVGComponents[component.svg];
          const showSVGIndicator = hasSVG && renderMode === 'svg';
          const showImageIndicator = renderMode === 'image';
          
          return (
            <div
              key={component.key}
              className={`component-item ${renderMode} ${hasSVG ? 'has-svg' : 'image-only'}`}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('componentKey', component.key);
                e.dataTransfer.setData('componentName', component.name);
                e.dataTransfer.setData('renderMode', renderMode);
              }}
              onClick={() => onComponentSelect && onComponentSelect({...component, renderMode})}
              title={`${component.name} (${renderMode === 'svg' && hasSVG ? 'SVG' : 'Image'} mode)`}
            >
              <div className="component-thumbnail">
                {/* SVG Preview */}
                {renderMode === 'svg' && hasSVG ? (
                  <svg width="50" height="50" viewBox="0 0 100 100">
                    <SVGFilters />
                    {React.createElement(SVGComponents[component.svg], {
                      x: 10,
                      y: 10,
                      scale: 0.6,
                      isHovered: false,
                      isOn: component.type === 'led',
                      angle: component.type === 'servo' ? 45 : 0,
                      value: component.type === 'resistor' ? '220Ω' : undefined
                    })}
                  </svg>
                ) : (
                  /* Image Preview */
                  <>
                    <img 
                      src={`/thumbnails/${component.image}`} 
                      alt={component.name}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'block';
                      }}
                    />
                    <div className="fallback-icon" style={{ display: 'none' }}>
                      📦
                    </div>
                  </>
                )}
                
                {/* Mode indicators */}
                <div className="mode-indicators">
                  {hasSVG && (
                    <span className={`svg-indicator ${showSVGIndicator ? 'active' : ''}`} title="SVG available">
                      🎨
                    </span>
                  )}
                  <span className={`image-indicator ${showImageIndicator ? 'active' : ''}`} title="Image available">
                    📷
                  </span>
                </div>
              </div>
              <span className="component-name">{component.name}</span>
              <span className="component-type">{component.type}</span>
            </div>
          );
        })}
      </div>
      
      {/* Component count and stats */}
      <div className="palette-stats">
        <div className="stat-item">
          <span className="stat-label">Total Components:</span>
          <span className="stat-value">
            {Object.values(ComponentCategories).flat().length}
          </span>
        </div>
        <div className="stat-item">
          <span className="stat-label">SVG Available:</span>
          <span className="stat-value">
            {Object.values(ComponentCategories).flat().filter(c => c.svg).length}
          </span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Current Mode:</span>
          <span className="stat-value">{renderMode.toUpperCase()}</span>
        </div>
      </div>
    </div>
  );
};

// Enhanced Circuit Canvas with hybrid components (SVG + Image)
export const EnhancedCircuitCanvas = ({ 
  circuit, 
  simulationState = {}, 
  onComponentClick, 
  onComponentHover,
  hoveredComponent,
  selectedComponents = [],
  canvasRef,
  renderMode = 'image' // 'image' or 'svg'
}) => {
  const [draggedComponent, setDraggedComponent] = useState(null);
  
  // Handle component drop
  const handleDrop = (e) => {
    e.preventDefault();
    const componentKey = e.dataTransfer.getData('componentKey');
    const componentName = e.dataTransfer.getData('componentName');
    const dropRenderMode = e.dataTransfer.getData('renderMode') || renderMode;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    if (componentKey) {
      // Add component to circuit at drop position
      console.log(`Adding ${componentName} at (${x}, ${y}) in ${dropRenderMode} mode`);
      // This would integrate with your circuit generation system
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  if (!circuit) return null;

  return (
    <div className="enhanced-circuit-canvas">
      <svg
        ref={canvasRef}
        width="800"
        height="600"
        className="circuit-svg"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        {/* Grid background */}
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e0e0e0" strokeWidth="0.5"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        
        {/* Breadboard background */}
        <HybridComponent
          componentKey="breadboard"
          x={400} y={300}
          scale={2}
          showLabel={false}
          renderMode={renderMode}
        />
        
        {/* Circuit components */}
        {circuit.components?.map((component, index) => {
          const position = component.position || { 
            x: 200 + (index * 100), 
            y: 200 + Math.sin(index) * 50 
          };
          
          return (
            <HybridComponent
              key={`${component.type}-${index}`}
              componentKey={component.type}
              x={position.x}
              y={position.y}
              scale={0.8}
              isHovered={hoveredComponent === index}
              isSelected={selectedComponents.includes(index)}
              onClick={() => onComponentClick && onComponentClick(component, index)}
              onMouseEnter={() => onComponentHover && onComponentHover(index)}
              onMouseLeave={() => onComponentHover && onComponentHover(-1)}
              renderMode={renderMode}
              state={{
                isOn: simulationState[`${component.type}_on`] || simulationState.led_on,
                isPressed: simulationState.button_pressed,
                color: component.color || '#ff0000',
                angle: simulationState.servo_angle || 0,
                isActive: simulationState.sensor_active
              }}
            />
          );
        })}
        
        {/* Wires/connections with enhanced styling */}
        {circuit.connections?.map((connection, index) => {
          const wireColor = connection.wire_color || '#00ff88';
          const fromPos = { x: connection.from?.x || 100, y: connection.from?.y || 100 };
          const toPos = { x: connection.to?.x || 200, y: connection.to?.y || 200 };
          
          return (
            <g key={`wire-${index}`} className="wire-connection">
              {/* Wire path with curve */}
              <path
                d={`M ${fromPos.x} ${fromPos.y} Q ${(fromPos.x + toPos.x) / 2} ${(fromPos.y + toPos.y) / 2 + 20} ${toPos.x} ${toPos.y}`}
                stroke={wireColor}
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
                className="wire-path"
              />
              
              {/* Connection points */}
              <circle cx={fromPos.x} cy={fromPos.y} r="3" fill={wireColor} className="connection-point" />
              <circle cx={toPos.x} cy={toPos.y} r="3" fill={wireColor} className="connection-point" />
              
              {/* Wire label */}
              <text 
                x={(fromPos.x + toPos.x) / 2} 
                y={(fromPos.y + toPos.y) / 2 + 25} 
                textAnchor="middle" 
                fontSize="8" 
                fill={wireColor}
                className="wire-label"
              >
                {wireColor.toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default { ImageComponent, HybridComponent, ComponentPalette, EnhancedCircuitCanvas, ComponentImages, ComponentCategories };