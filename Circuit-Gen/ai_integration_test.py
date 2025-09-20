#!/usr/bin/env python3
"""
Additional AI Integration Tests for CircuitGen AI
Tests the Google AI Studio integration with various circuit requests
"""

import asyncio
import aiohttp
import json
import uuid

BACKEND_URL = "https://speak2circuit.preview.emergentagent.com/api"

async def test_ai_circuit_generation():
    """Test AI with various circuit generation requests"""
    
    test_cases = [
        {
            "input": "make an LED blink",
            "expected_components": ["led", "arduino", "resistor"],
            "expected_code_keywords": ["setup", "loop", "digitalWrite", "delay"]
        },
        {
            "input": "button controlled LED circuit",
            "expected_components": ["led", "button", "arduino"],
            "expected_code_keywords": ["digitalRead", "digitalWrite", "INPUT"]
        },
        {
            "input": "traffic light system",
            "expected_components": ["led", "arduino"],
            "expected_code_keywords": ["delay", "digitalWrite"],
            "min_leds": 2
        }
    ]
    
    async with aiohttp.ClientSession() as session:
        print("🤖 Testing AI Integration with Google Gemini")
        print("=" * 50)
        
        for i, test_case in enumerate(test_cases, 1):
            print(f"\nTest {i}: {test_case['input']}")
            
            test_data = {
                "user_input": test_case["input"],
                "session_id": str(uuid.uuid4())
            }
            
            try:
                async with session.post(
                    f"{BACKEND_URL}/generate-circuit",
                    json=test_data,
                    headers={"Content-Type": "application/json"}
                ) as response:
                    
                    if response.status == 200:
                        data = await response.json()
                        
                        # Check components
                        component_types = [comp.get("type", "").lower() for comp in data["components"]]
                        component_names = [comp.get("name", "").lower() for comp in data["components"]]
                        all_components = component_types + component_names
                        
                        missing_components = []
                        for expected in test_case["expected_components"]:
                            if not any(expected in comp for comp in all_components):
                                missing_components.append(expected)
                        
                        if missing_components:
                            print(f"   ❌ Missing components: {missing_components}")
                            continue
                            
                        # Check Arduino code
                        arduino_code = data["arduino_code"].lower()
                        missing_keywords = []
                        for keyword in test_case["expected_code_keywords"]:
                            if keyword.lower() not in arduino_code:
                                missing_keywords.append(keyword)
                                
                        if missing_keywords:
                            print(f"   ❌ Missing code keywords: {missing_keywords}")
                            continue
                            
                        # Check LED count for traffic light
                        if "min_leds" in test_case:
                            led_count = sum(1 for comp in all_components if "led" in comp)
                            if led_count < test_case["min_leds"]:
                                print(f"   ❌ Expected at least {test_case['min_leds']} LEDs, got {led_count}")
                                continue
                        
                        print(f"   ✅ Generated {len(data['components'])} components")
                        print(f"   ✅ Arduino code: {len(data['arduino_code'])} characters")
                        print(f"   ✅ Simulation state: {len(data['simulation_state'])} states")
                        
                    else:
                        print(f"   ❌ HTTP {response.status}: {await response.text()}")
                        
            except Exception as e:
                print(f"   ❌ Error: {str(e)}")
                
        print("\n" + "=" * 50)
        print("AI Integration testing complete!")

if __name__ == "__main__":
    asyncio.run(test_ai_circuit_generation())