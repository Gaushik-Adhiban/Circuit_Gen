#!/usr/bin/env python3
"""
CircuitGen AI Backend Testing Suite
Tests all backend API endpoints and AI integration functionality
"""

import asyncio
import aiohttp
import json
import sys
import uuid
from datetime import datetime
from typing import Dict, Any, List

# Backend URL from frontend environment
BACKEND_URL = "https://speak2circuit.preview.emergentagent.com/api"

class CircuitGenTester:
    def __init__(self):
        self.session = None
        self.test_results = []
        self.generated_circuit_id = None
        self.test_session_id = str(uuid.uuid4())
        
    async def setup(self):
        """Initialize HTTP session"""
        self.session = aiohttp.ClientSession()
        
    async def cleanup(self):
        """Clean up HTTP session"""
        if self.session:
            await self.session.close()
            
    def log_test(self, test_name: str, success: bool, details: str = "", response_data: Any = None):
        """Log test results"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}")
        if details:
            print(f"   Details: {details}")
        if response_data and not success:
            print(f"   Response: {response_data}")
        print()
        
        self.test_results.append({
            "test": test_name,
            "success": success,
            "details": details,
            "response": response_data
        })
        
    async def test_health_check(self):
        """Test the health check endpoint"""
        try:
            async with self.session.get(f"{BACKEND_URL}/") as response:
                if response.status == 200:
                    data = await response.json()
                    if "message" in data and "CircuitGen AI" in data["message"]:
                        self.log_test("Health Check", True, "Backend is responding correctly")
                        return True
                    else:
                        self.log_test("Health Check", False, f"Unexpected response format", data)
                        return False
                else:
                    self.log_test("Health Check", False, f"HTTP {response.status}", await response.text())
                    return False
        except Exception as e:
            self.log_test("Health Check", False, f"Connection error: {str(e)}")
            return False
            
    async def test_circuit_generation_led_blink(self):
        """Test circuit generation with LED blink request"""
        test_data = {
            "user_input": "make an LED blink",
            "session_id": self.test_session_id
        }
        
        try:
            async with self.session.post(
                f"{BACKEND_URL}/generate-circuit",
                json=test_data,
                headers={"Content-Type": "application/json"}
            ) as response:
                
                if response.status == 200:
                    data = await response.json()
                    
                    # Validate response structure
                    required_fields = ["id", "session_id", "components", "connections", "arduino_code", "simulation_state"]
                    missing_fields = [field for field in required_fields if field not in data]
                    
                    if missing_fields:
                        self.log_test("Circuit Generation - LED Blink", False, 
                                    f"Missing fields: {missing_fields}", data)
                        return False
                        
                    # Store circuit ID for later tests
                    self.generated_circuit_id = data["id"]
                    
                    # Validate components
                    if not data["components"] or len(data["components"]) == 0:
                        self.log_test("Circuit Generation - LED Blink", False, 
                                    "No components in response", data)
                        return False
                        
                    # Check for Arduino and LED components
                    component_types = [comp.get("type", "") for comp in data["components"]]
                    has_microcontroller = any("microcontroller" in comp_type or "arduino" in comp_type.lower() 
                                            for comp_type in component_types)
                    has_led = any("led" in comp_type.lower() for comp_type in component_types)
                    
                    if not has_microcontroller:
                        self.log_test("Circuit Generation - LED Blink", False, 
                                    "No microcontroller/Arduino found in components", data)
                        return False
                        
                    if not has_led:
                        self.log_test("Circuit Generation - LED Blink", False, 
                                    "No LED found in components", data)
                        return False
                        
                    # Validate Arduino code
                    if not data["arduino_code"] or len(data["arduino_code"].strip()) < 50:
                        self.log_test("Circuit Generation - LED Blink", False, 
                                    "Arduino code is missing or too short", data)
                        return False
                        
                    # Check for basic Arduino functions
                    arduino_code = data["arduino_code"].lower()
                    if "setup" not in arduino_code or "loop" not in arduino_code:
                        self.log_test("Circuit Generation - LED Blink", False, 
                                    "Arduino code missing setup() or loop() functions", data)
                        return False
                        
                    self.log_test("Circuit Generation - LED Blink", True, 
                                f"Generated circuit with {len(data['components'])} components and {len(data['connections'])} connections")
                    return True
                    
                else:
                    error_text = await response.text()
                    self.log_test("Circuit Generation - LED Blink", False, 
                                f"HTTP {response.status}", error_text)
                    return False
                    
        except Exception as e:
            self.log_test("Circuit Generation - LED Blink", False, f"Request error: {str(e)}")
            return False
            
    async def test_circuit_generation_button_led(self):
        """Test circuit generation with button controlled LED"""
        test_data = {
            "user_input": "make an LED blink when I press a button",
            "session_id": self.test_session_id
        }
        
        try:
            async with self.session.post(
                f"{BACKEND_URL}/generate-circuit",
                json=test_data,
                headers={"Content-Type": "application/json"}
            ) as response:
                
                if response.status == 200:
                    data = await response.json()
                    
                    # Check for button and LED components
                    component_types = [comp.get("type", "").lower() for comp in data["components"]]
                    has_button = any("button" in comp_type for comp_type in component_types)
                    has_led = any("led" in comp_type for comp_type in component_types)
                    
                    if not has_button:
                        self.log_test("Circuit Generation - Button LED", False, 
                                    "No button found in components", data)
                        return False
                        
                    if not has_led:
                        self.log_test("Circuit Generation - Button LED", False, 
                                    "No LED found in components", data)
                        return False
                        
                    # Check simulation state includes button and LED states
                    sim_state = data.get("simulation_state", {})
                    has_button_state = any("button" in key.lower() for key in sim_state.keys())
                    has_led_state = any("led" in key.lower() for key in sim_state.keys())
                    
                    if not (has_button_state or has_led_state):
                        self.log_test("Circuit Generation - Button LED", False, 
                                    "Simulation state missing button or LED states", data)
                        return False
                        
                    self.log_test("Circuit Generation - Button LED", True, 
                                f"Generated interactive circuit with button and LED")
                    return True
                    
                else:
                    error_text = await response.text()
                    self.log_test("Circuit Generation - Button LED", False, 
                                f"HTTP {response.status}", error_text)
                    return False
                    
        except Exception as e:
            self.log_test("Circuit Generation - Button LED", False, f"Request error: {str(e)}")
            return False
            
    async def test_get_circuit_by_id(self):
        """Test retrieving a circuit by ID"""
        if not self.generated_circuit_id:
            self.log_test("Get Circuit by ID", False, "No circuit ID available from previous tests")
            return False
            
        try:
            async with self.session.get(f"{BACKEND_URL}/circuits/{self.generated_circuit_id}") as response:
                if response.status == 200:
                    data = await response.json()
                    
                    # Validate circuit data
                    if data.get("id") != self.generated_circuit_id:
                        self.log_test("Get Circuit by ID", False, 
                                    f"Circuit ID mismatch: expected {self.generated_circuit_id}, got {data.get('id')}")
                        return False
                        
                    if not data.get("components") or not data.get("arduino_code"):
                        self.log_test("Get Circuit by ID", False, 
                                    "Retrieved circuit missing components or Arduino code", data)
                        return False
                        
                    self.log_test("Get Circuit by ID", True, 
                                f"Successfully retrieved circuit {self.generated_circuit_id}")
                    return True
                    
                elif response.status == 404:
                    self.log_test("Get Circuit by ID", False, 
                                f"Circuit not found in database: {self.generated_circuit_id}")
                    return False
                else:
                    error_text = await response.text()
                    self.log_test("Get Circuit by ID", False, 
                                f"HTTP {response.status}", error_text)
                    return False
                    
        except Exception as e:
            self.log_test("Get Circuit by ID", False, f"Request error: {str(e)}")
            return False
            
    async def test_get_circuits_by_session(self):
        """Test retrieving circuits by session ID"""
        try:
            async with self.session.get(f"{BACKEND_URL}/circuits/session/{self.test_session_id}") as response:
                if response.status == 200:
                    data = await response.json()
                    
                    if not isinstance(data, list):
                        self.log_test("Get Circuits by Session", False, 
                                    "Response is not a list", data)
                        return False
                        
                    # Should have at least the circuits we generated
                    if len(data) < 1:
                        self.log_test("Get Circuits by Session", False, 
                                    f"No circuits found for session {self.test_session_id}")
                        return False
                        
                    # Validate session IDs match
                    for circuit in data:
                        if circuit.get("session_id") != self.test_session_id:
                            self.log_test("Get Circuits by Session", False, 
                                        f"Circuit session ID mismatch: {circuit.get('session_id')}")
                            return False
                            
                    self.log_test("Get Circuits by Session", True, 
                                f"Retrieved {len(data)} circuits for session")
                    return True
                    
                else:
                    error_text = await response.text()
                    self.log_test("Get Circuits by Session", False, 
                                f"HTTP {response.status}", error_text)
                    return False
                    
        except Exception as e:
            self.log_test("Get Circuits by Session", False, f"Request error: {str(e)}")
            return False
            
    async def test_simulation_update(self):
        """Test updating simulation state"""
        if not self.generated_circuit_id:
            self.log_test("Simulation Update", False, "No circuit ID available from previous tests")
            return False
            
        test_data = {
            "circuit_id": self.generated_circuit_id,
            "component_id": "led_1",
            "state": {"led_on": True, "button_pressed": False}
        }
        
        try:
            async with self.session.post(
                f"{BACKEND_URL}/simulate",
                json=test_data,
                headers={"Content-Type": "application/json"}
            ) as response:
                
                if response.status == 200:
                    data = await response.json()
                    
                    if not data.get("success"):
                        self.log_test("Simulation Update", False, 
                                    "Response indicates failure", data)
                        return False
                        
                    self.log_test("Simulation Update", True, 
                                "Successfully updated simulation state")
                    return True
                    
                elif response.status == 404:
                    self.log_test("Simulation Update", False, 
                                f"Circuit not found for simulation update: {self.generated_circuit_id}")
                    return False
                else:
                    error_text = await response.text()
                    self.log_test("Simulation Update", False, 
                                f"HTTP {response.status}", error_text)
                    return False
                    
        except Exception as e:
            self.log_test("Simulation Update", False, f"Request error: {str(e)}")
            return False
            
    async def test_ai_integration(self):
        """Test AI integration with complex circuit request"""
        test_data = {
            "user_input": "create a traffic light system with three LEDs that cycle through red, yellow, and green",
            "session_id": str(uuid.uuid4())
        }
        
        try:
            async with self.session.post(
                f"{BACKEND_URL}/generate-circuit",
                json=test_data,
                headers={"Content-Type": "application/json"}
            ) as response:
                
                if response.status == 200:
                    data = await response.json()
                    
                    # Check for multiple LEDs (should have 3 for traffic light)
                    led_components = [comp for comp in data["components"] 
                                    if "led" in comp.get("type", "").lower()]
                    
                    if len(led_components) < 2:  # At least 2 LEDs (may not always generate exactly 3)
                        self.log_test("AI Integration - Traffic Light", False, 
                                    f"Expected multiple LEDs for traffic light, got {len(led_components)}", data)
                        return False
                        
                    # Check Arduino code mentions delay (for timing)
                    arduino_code = data["arduino_code"].lower()
                    if "delay" not in arduino_code:
                        self.log_test("AI Integration - Traffic Light", False, 
                                    "Arduino code should include delay for traffic light timing", data)
                        return False
                        
                    self.log_test("AI Integration - Traffic Light", True, 
                                f"AI generated complex traffic light circuit with {len(led_components)} LEDs")
                    return True
                    
                else:
                    error_text = await response.text()
                    self.log_test("AI Integration - Traffic Light", False, 
                                f"HTTP {response.status}", error_text)
                    return False
                    
        except Exception as e:
            self.log_test("AI Integration - Traffic Light", False, f"Request error: {str(e)}")
            return False
            
    async def run_all_tests(self):
        """Run all backend tests"""
        print("🔧 CircuitGen AI Backend Testing Suite")
        print("=" * 50)
        print(f"Testing backend at: {BACKEND_URL}")
        print(f"Test session ID: {self.test_session_id}")
        print()
        
        await self.setup()
        
        try:
            # Test in order of dependency
            tests = [
                self.test_health_check,
                self.test_circuit_generation_led_blink,
                self.test_circuit_generation_button_led,
                self.test_get_circuit_by_id,
                self.test_get_circuits_by_session,
                self.test_simulation_update,
                self.test_ai_integration
            ]
            
            for test in tests:
                await test()
                await asyncio.sleep(0.5)  # Small delay between tests
                
        finally:
            await self.cleanup()
            
        # Summary
        print("=" * 50)
        print("📊 TEST SUMMARY")
        print("=" * 50)
        
        passed = sum(1 for result in self.test_results if result["success"])
        total = len(self.test_results)
        
        print(f"Tests passed: {passed}/{total}")
        print(f"Success rate: {(passed/total)*100:.1f}%")
        print()
        
        # Failed tests
        failed_tests = [result for result in self.test_results if not result["success"]]
        if failed_tests:
            print("❌ FAILED TESTS:")
            for test in failed_tests:
                print(f"  - {test['test']}: {test['details']}")
        else:
            print("✅ All tests passed!")
            
        return passed == total

async def main():
    """Main test runner"""
    tester = CircuitGenTester()
    success = await tester.run_all_tests()
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    asyncio.run(main())