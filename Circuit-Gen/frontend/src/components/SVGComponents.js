// SVG Circuit Components Library - TinkerCAD Style
import React from 'react';

export const SVGComponents = {
  // Arduino Uno Component
  ArduinoUno: ({ x, y, scale = 1, isHovered = false, onClick, rotation = 0 }) => (
    <g 
      transform={`translate(${x}, ${y}) scale(${scale}) rotate(${rotation})`}
      className={`component arduino-uno ${isHovered ? 'hovered' : ''}`}
      onClick={onClick}
      style={{ cursor: 'pointer' }}
    >
      {/* Arduino Board */}
      <rect
        x="0" y="0" width="120" height="80"
        fill="#005C87"
        stroke="#003D5C"
        strokeWidth="2"
        rx="5"
        filter={isHovered ? 'url(#glow)' : ''}
      />
      
      {/* USB Connector */}
      <rect x="-8" y="25" width="8" height="20" fill="#CCCCCC" stroke="#999" />
      
      {/* Power Jack */}
      <circle cx="128" cy="20" r="6" fill="#333" stroke="#000" />
      <circle cx="128" cy="20" r="3" fill="#000" />
      
      {/* Digital Pins */}
      {Array.from({length: 14}, (_, i) => (
        <rect key={`d${i}`} x={10 + i * 7} y="-3" width="2" height="6" fill="#FFD700" />
      ))}
      
      {/* Analog Pins */}
      {Array.from({length: 6}, (_, i) => (
        <rect key={`a${i}`} x={10 + i * 7} y="77" width="2" height="6" fill="#FFD700" />
      ))}
      
      {/* Power LED */}
      <circle cx="25" cy="15" r="2" fill="#00FF00" opacity={0.8} />
      
      {/* Pin 13 LED */}
      <circle cx="35" cy="15" r="2" fill="#FF6600" opacity={0.6} />
      
      {/* Arduino Label */}
      <text x="60" y="35" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">
        ARDUINO
      </text>
      <text x="60" y="50" textAnchor="middle" fill="white" fontSize="6">
        UNO
      </text>
      
      {/* Pin Labels */}
      <text x="15" y="-8" fontSize="4" fill="#666">~3</text>
      <text x="22" y="-8" fontSize="4" fill="#666">~5</text>
      <text x="29" y="-8" fontSize="4" fill="#666">~6</text>
      <text x="85" y="-8" fontSize="4" fill="#666">13</text>
    </g>
  ),

  // LED Component
  LED: ({ x, y, scale = 1, color = '#FF0000', isOn = false, isHovered = false, onClick, label = 'LED' }) => (
    <g 
      transform={`translate(${x}, ${y}) scale(${scale})`}
      className={`component led ${isHovered ? 'hovered' : ''} ${isOn ? 'on' : 'off'}`}
      onClick={onClick}
      style={{ cursor: 'pointer' }}
    >
      {/* LED Body */}
      <circle
        cx="15" cy="15" r="12"
        fill={isOn ? color : '#444'}
        stroke={isOn ? '#FFF' : '#666'}
        strokeWidth="2"
        filter={isOn ? 'url(#ledGlow)' : ''}
      />
      
      {/* LED Lens Effect */}
      <circle cx="12" cy="12" r="4" fill="rgba(255,255,255,0.3)" />
      
      {/* LED Legs */}
      <line x1="8" y1="27" x2="8" y2="40" stroke="#C0C0C0" strokeWidth="3" strokeLinecap="round" />
      <line x1="22" y1="27" x2="22" y2="40" stroke="#C0C0C0" strokeWidth="3" strokeLinecap="round" />
      
      {/* Polarity indicators */}
      <text x="6" y="35" fontSize="6" fill="#666">-</text>
      <text x="20" y="35" fontSize="6" fill="#666">+</text>
      
      {/* Label */}
      <text x="15" y="-5" textAnchor="middle" fontSize="8" fill="#333" fontWeight="bold">
        {label}
      </text>
      
      {/* Glow effect when on */}
      {isOn && (
        <circle
          cx="15" cy="15" r="18"
          fill={color}
          opacity="0.3"
          filter="blur(4px)"
        />
      )}
    </g>
  ),

  // Resistor Component
  Resistor: ({ x, y, scale = 1, value = '220Ω', isHovered = false, onClick }) => (
    <g 
      transform={`translate(${x}, ${y}) scale(${scale})`}
      className={`component resistor ${isHovered ? 'hovered' : ''}`}
      onClick={onClick}
      style={{ cursor: 'pointer' }}
    >
      {/* Resistor Body */}
      <rect
        x="5" y="12" width="40" height="6"
        fill="#D4AF37"
        stroke="#B8860B"
        strokeWidth="1"
        rx="3"
      />
      
      {/* Color Bands for 220Ω (Red-Red-Brown-Gold) */}
      <rect x="8" y="10" width="3" height="10" fill="#FF0000" />
      <rect x="13" y="10" width="3" height="10" fill="#FF0000" />
      <rect x="18" y="10" width="3" height="10" fill="#8B4513" />
      <rect x="35" y="10" width="3" height="10" fill="#FFD700" />
      
      {/* Leads */}
      <line x1="0" y1="15" x2="5" y2="15" stroke="#C0C0C0" strokeWidth="3" strokeLinecap="round" />
      <line x1="45" y1="15" x2="50" y2="15" stroke="#C0C0C0" strokeWidth="3" strokeLinecap="round" />
      
      {/* Value Label */}
      <text x="25" y="-5" textAnchor="middle" fontSize="8" fill="#333" fontWeight="bold">
        {value}
      </text>
    </g>
  ),

  // Push Button Component
  Button: ({ x, y, scale = 1, isPressed = false, isHovered = false, onClick, label = 'BTN' }) => (
    <g 
      transform={`translate(${x}, ${y}) scale(${scale})`}
      className={`component button ${isHovered ? 'hovered' : ''} ${isPressed ? 'pressed' : ''}`}
      onClick={onClick}
      style={{ cursor: 'pointer' }}
    >
      {/* Button Base */}
      <rect
        x="0" y="0" width="30" height="30"
        fill="#666"
        stroke="#444"
        strokeWidth="2"
        rx="3"
      />
      
      {/* Button Top */}
      <rect
        x="5" y={isPressed ? "8" : "3"} width="20" height="15"
        fill={isPressed ? '#FF6666' : '#FF4444'}
        stroke="#CC0000"
        strokeWidth="1"
        rx="2"
        filter={isHovered ? 'url(#buttonGlow)' : ''}
      />
      
      {/* Highlight when not pressed */}
      {!isPressed && (
        <rect x="7" y="5" width="16" height="3" fill="rgba(255,255,255,0.5)" rx="1" />
      )}
      
      {/* Button Pins */}
      <rect x="-3" y="8" width="6" height="3" fill="#C0C0C0" />
      <rect x="27" y="8" width="6" height="3" fill="#C0C0C0" />
      <rect x="-3" y="19" width="6" height="3" fill="#C0C0C0" />
      <rect x="27" y="19" width="6" height="3" fill="#C0C0C0" />
      
      {/* Label */}
      <text x="15" y="-8" textAnchor="middle" fontSize="8" fill="#333" fontWeight="bold">
        {label}
      </text>
      
      {/* State indicator */}
      <text x="15" y="40" textAnchor="middle" fontSize="6" fill={isPressed ? '#FF0000' : '#666'}>
        {isPressed ? 'PRESSED' : 'RELEASED'}
      </text>
    </g>
  ),

  // Breadboard Component
  Breadboard: ({ x, y, scale = 1, isHovered = false }) => (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} className={`component breadboard ${isHovered ? 'hovered' : ''}`}>
      {/* Main Breadboard Body */}
      <rect
        x="0" y="0" width="400" height="200"
        fill="#F5F5DC"
        stroke="#DDD"
        strokeWidth="2"
        rx="8"
      />
      
      {/* Power Rails */}
      <line x1="20" y1="25" x2="380" y2="25" stroke="#FF0000" strokeWidth="4" />
      <line x1="20" y1="175" x2="380" y2="175" stroke="#0000FF" strokeWidth="4" />
      
      {/* Power Rail Labels */}
      <text x="10" y="30" fontSize="12" fill="#FF0000" fontWeight="bold">+</text>
      <text x="10" y="180" fontSize="12" fill="#0000FF" fontWeight="bold">-</text>
      
      {/* Tie Points */}
      {Array.from({length: 30}, (_, col) => 
        Array.from({length: 5}, (_, row) => (
          <circle
            key={`t1-${col}-${row}`}
            cx={25 + col * 12}
            cy={50 + row * 8}
            r="1.5"
            fill="#333"
          />
        ))
      )}
      
      {Array.from({length: 30}, (_, col) => 
        Array.from({length: 5}, (_, row) => (
          <circle
            key={`t2-${col}-${row}`}
            cx={25 + col * 12}
            cy={110 + row * 8}
            r="1.5"
            fill="#333"
          />
        ))
      )}
      
      {/* Center Divider */}
      <line x1="20" y1="100" x2="380" y2="100" stroke="#DDD" strokeWidth="2" />
    </g>
  ),

  // Wire Component
  Wire: ({ x1, y1, x2, y2, color = '#00FF88', isHighlighted = false, isHovered = false }) => (
    <g className={`wire ${isHighlighted ? 'highlighted' : ''} ${isHovered ? 'hovered' : ''}`}>
      <defs>
        <filter id="wireGlow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
          <feMerge> 
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      
      {/* Wire Path */}
      <path
        d={`M ${x1} ${y1} Q ${(x1+x2)/2} ${(y1+y2)/2 + 20} ${x2} ${y2}`}
        stroke={color}
        strokeWidth={isHighlighted ? "6" : "4"}
        fill="none"
        strokeLinecap="round"
        filter={isHighlighted ? 'url(#wireGlow)' : ''}
        opacity={isHovered ? 0.8 : 1}
      />
      
      {/* Connection Points */}
      <circle cx={x1} cy={y1} r="4" fill={color} />
      <circle cx={x2} cy={y2} r="4" fill={color} />
    </g>
  ),

  // Ultrasonic Sensor
  UltrasonicSensor: ({ x, y, scale = 1, isActive = false, isHovered = false, onClick }) => (
    <g 
      transform={`translate(${x}, ${y}) scale(${scale})`}
      className={`component ultrasonic ${isHovered ? 'hovered' : ''}`}
      onClick={onClick}
      style={{ cursor: 'pointer' }}
    >
      {/* Sensor Body */}
      <rect x="0" y="0" width="45" height="20" fill="#4169E1" stroke="#1E40AF" strokeWidth="2" rx="3" />
      
      {/* Ultrasonic Transducers */}
      <circle cx="10" cy="10" r="6" fill="#C0C0C0" stroke="#999" strokeWidth="1" />
      <circle cx="35" cy="10" r="6" fill="#C0C0C0" stroke="#999" strokeWidth="1" />
      
      {/* Transducer Mesh */}
      <circle cx="10" cy="10" r="4" fill="#666" />
      <circle cx="35" cy="10" r="4" fill="#666" />
      
      {/* Pins */}
      <rect x="5" y="20" width="2" height="8" fill="#FFD700" />
      <rect x="15" y="20" width="2" height="8" fill="#FFD700" />
      <rect x="25" y="20" width="2" height="8" fill="#FFD700" />
      <rect x="35" y="20" width="2" height="8" fill="#FFD700" />
      
      {/* Pin Labels */}
      <text x="6" y="32" fontSize="4" fill="#666">VCC</text>
      <text x="15" y="32" fontSize="4" fill="#666">TRIG</text>
      <text x="24" y="32" fontSize="4" fill="#666">ECHO</text>
      <text x="35" y="32" fontSize="4" fill="#666">GND</text>
      
      {/* Label */}
      <text x="22.5" y="-5" textAnchor="middle" fontSize="6" fill="#333" fontWeight="bold">
        HC-SR04
      </text>
      
      {/* Active indicator - sound waves */}
      {isActive && (
        <g opacity="0.7">
          <path d="M 22.5 10 Q 30 5 35 10 Q 30 15 22.5 10" stroke="#00FF00" strokeWidth="1" fill="none" />
          <path d="M 22.5 10 Q 35 0 45 10 Q 35 20 22.5 10" stroke="#00FF00" strokeWidth="1" fill="none" opacity="0.5" />
        </g>
      )}
    </g>
  ),

  // Servo Motor
  ServoMotor: ({ x, y, scale = 1, angle = 0, isHovered = false, onClick }) => (
    <g 
      transform={`translate(${x}, ${y}) scale(${scale})`}
      className={`component servo ${isHovered ? 'hovered' : ''}`}
      onClick={onClick}
      style={{ cursor: 'pointer' }}
    >
      {/* Servo Body */}
      <rect x="0" y="0" width="40" height="20" fill="#FF6B35" stroke="#E55934" strokeWidth="2" rx="3" />
      
      {/* Servo Horn */}
      <g transform={`translate(20, 10) rotate(${angle})`}>
        <circle cx="0" cy="0" r="8" fill="#333" stroke="#000" strokeWidth="1" />
        <rect x="-1" y="-12" width="2" height="10" fill="#FFF" />
        <circle cx="0" cy="0" r="2" fill="#666" />
      </g>
      
      {/* Servo Wires */}
      <rect x="12" y="20" width="2" height="8" fill="#8B4513" />
      <rect x="18" y="20" width="2" height="8" fill="#FF0000" />
      <rect x="24" y="20" width="2" height="8" fill="#FFD700" />
      
      {/* Wire Labels */}
      <text x="13" y="32" fontSize="4" fill="#666">GND</text>
      <text x="18" y="32" fontSize="4" fill="#666">PWR</text>
      <text x="23" y="32" fontSize="4" fill="#666">SIG</text>
      
      {/* Label */}
      <text x="20" y="-5" textAnchor="middle" fontSize="6" fill="#333" fontWeight="bold">
        SERVO
      </text>
      
      {/* Angle indicator */}
      <text x="20" y="35" textAnchor="middle" fontSize="6" fill="#666">
        {angle}°
      </text>
    </g>
  )
};

// SVG Filters and Effects
export const SVGFilters = () => (
  <defs>
    {/* Glow Effect */}
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
      <feMerge> 
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    
    {/* LED Glow Effect */}
    <filter id="ledGlow" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="8" result="coloredBlur"/>
      <feMerge> 
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    
    {/* Button Glow Effect */}
    <filter id="buttonGlow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
      <feMerge> 
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
);

export default SVGComponents;