#!/usr/bin/env python3
"""
CircuitGenie AI - Hugging Face Spaces App
A web app that turns natural language descriptions into working circuit diagrams and simulations.
"""

import gradio as gr
import subprocess
import os
import signal
import time
import threading
import requests
import json
from pathlib import Path

# Global variables for process management
backend_process = None
frontend_process = None

def start_backend():
    """Start the Node.js backend server"""
    global backend_process
    try:
        backend_dir = Path(__file__).parent / "backend"
        backend_process = subprocess.Popen(
            ["node", "server-enhanced.js"],
            cwd=backend_dir,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        print("✅ Backend server started on port 8000")
        return True
    except Exception as e:
        print(f"❌ Failed to start backend: {e}")
        return False

def start_frontend():
    """Start the React frontend server"""
    global frontend_process
    try:
        frontend_dir = Path(__file__).parent / "frontend"
        # Build the React app first
        subprocess.run(["npm", "run", "build"], cwd=frontend_dir, check=True)
        
        # Serve the built app
        frontend_process = subprocess.Popen(
            ["npx", "serve", "-s", "build", "-l", "3000"],
            cwd=frontend_dir,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        print("✅ Frontend server started on port 3000")
        return True
    except Exception as e:
        print(f"❌ Failed to start frontend: {e}")
        return False

def install_dependencies():
    """Install backend and frontend dependencies"""
    try:
        # Install backend dependencies
        backend_dir = Path(__file__).parent / "backend"
        subprocess.run(["npm", "install"], cwd=backend_dir, check=True)
        print("✅ Backend dependencies installed")
        
        # Install frontend dependencies
        frontend_dir = Path(__file__).parent / "frontend"
        subprocess.run(["npm", "install"], cwd=frontend_dir, check=True)
        print("✅ Frontend dependencies installed")
        
        return True
    except Exception as e:
        print(f"❌ Failed to install dependencies: {e}")
        return False

def generate_circuit(user_input, complexity="beginner"):
    """Generate a circuit using the backend API"""
    try:
        response = requests.post(
            "http://localhost:8000/api/generate-circuit",
            json={
                "user_input": user_input,
                "complexity": complexity
            },
            timeout=30
        )
        
        if response.status_code == 200:
            circuit_data = response.json()
            
            # Format the response for display
            result = f"""
# Circuit Generated: {circuit_data.get('circuit_name', 'Unknown')}

**Description:** {circuit_data.get('description', 'No description available')}

**Difficulty:** {circuit_data.get('difficulty', 'beginner')}

## Components:
"""
            for component in circuit_data.get('components', []):
                result += f"- **{component.get('name', 'Unknown')}** ({component.get('type', 'unknown')})\n"
            
            result += f"\n## Arduino Code:\n```cpp\n{circuit_data.get('arduino_code', 'No code available')}\n```"
            
            result += f"\n## Explanation:\n{circuit_data.get('explanation', 'No explanation available')}"
            
            return result
        else:
            return f"❌ Error generating circuit: {response.status_code}"
            
    except Exception as e:
        return f"❌ Failed to generate circuit: {str(e)}"

def setup_servers():
    """Setup and start both servers"""
    print("🔧 Installing dependencies...")
    if not install_dependencies():
        return "❌ Failed to install dependencies"
    
    print("🚀 Starting backend server...")
    if not start_backend():
        return "❌ Failed to start backend server"
    
    # Wait for backend to be ready
    time.sleep(5)
    
    print("🚀 Starting frontend server...")
    if not start_frontend():
        return "❌ Failed to start frontend server"
    
    return "✅ CircuitGenie servers are running!\n\nBackend: http://localhost:8000\nFrontend: http://localhost:3000"

def cleanup():
    """Cleanup processes on exit"""
    global backend_process, frontend_process
    
    if backend_process:
        backend_process.terminate()
        backend_process = None
    
    if frontend_process:
        frontend_process.terminate() 
        frontend_process = None

# Create Gradio interface
with gr.Blocks(title="CircuitGenie AI", theme=gr.themes.Soft()) as app:
    gr.Markdown("""
    # 🔧 CircuitGenie AI
    
    ### Transform Natural Language into Working Circuits!
    
    A web app that turns descriptions into working circuits with AI-generated schematics and microcontroller code.
    
    **How to use:**
    1. Click "Setup Servers" to start the backend and frontend
    2. Enter your circuit description (e.g., "blink an LED with a button")
    3. Choose complexity level
    4. Get generated circuit diagrams and Arduino code!
    
    **For the full interactive experience, visit the frontend at http://localhost:3000 after setup.**
    """)
    
    with gr.Row():
        with gr.Column():
            setup_btn = gr.Button("🚀 Setup Servers", variant="primary", size="lg")
            setup_output = gr.Textbox(label="Setup Status", lines=3, interactive=False)
            
        with gr.Column():
            gr.Markdown("### Quick Circuit Generation")
            user_input = gr.Textbox(
                label="Circuit Description",
                placeholder="e.g., 'blink an LED with a button', 'temperature sensor with LCD', 'motion detector alarm'",
                lines=2
            )
            complexity = gr.Dropdown(
                choices=["beginner", "intermediate", "advanced"],
                value="beginner",
                label="Complexity Level"
            )
            generate_btn = gr.Button("Generate Circuit", variant="secondary")
    
    circuit_output = gr.Markdown(label="Generated Circuit")
    
    gr.Markdown("""
    ## 🌐 Full Web Interface
    
    For the complete CircuitGenie experience with interactive circuit diagrams, live simulations, and visual circuit builder:
    
    1. First click "Setup Servers" above
    2. Then visit: **http://localhost:3000**
    
    ## ⚡ Features
    
    - **Natural Language Input**: Describe circuits in plain English
    - **AI-Powered Generation**: Smart circuit design using advanced AI models
    - **Interactive Simulations**: Live circuit simulations for learning
    - **Arduino Code**: Complete, working microcontroller code
    - **Educational Content**: Perfect for students and educators
    
    ## 🔬 Example Inputs
    
    Try these example descriptions:
    - "Blink an LED with a button"
    - "Temperature sensor with LCD display"
    - "Motion detector alarm system"
    - "RGB LED color changer"
    - "Traffic light system"
    - "Ultrasonic distance sensor"
    """)
    
    # Event handlers
    setup_btn.click(fn=setup_servers, outputs=setup_output)
    generate_btn.click(
        fn=generate_circuit,
        inputs=[user_input, complexity],
        outputs=circuit_output
    )

# Cleanup on exit
import atexit
atexit.register(cleanup)

if __name__ == "__main__":
    app.launch(
        server_name="0.0.0.0",
        server_port=7860,
        share=True,
        show_error=True
    )