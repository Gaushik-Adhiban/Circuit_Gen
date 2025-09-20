# CircuitGenie AI 🔧⚡

[![Hugging Face Spaces](https://img.shields.io/badge/%F0%9F%A4%97%20Hugging%20Face-Spaces-blue)](https://huggingface.co/spaces/Dupu/Circuit-Gen)

**Transform Natural Language into Working Circuits!**

CircuitGenie AI is an innovative web application that converts natural language descriptions into working circuit diagrams and simulations. Perfect for students, educators, and electronics enthusiasts who want to learn circuit design through AI-powered generation.

## 🌟 Features

- **🗣️ Natural Language Input**: Describe circuits in plain English
- **🤖 AI-Powered Generation**: Smart circuit design using advanced AI models (Google Gemini & Groq)
- **📊 Interactive Simulations**: Live circuit simulations for hands-on learning
- **💻 Arduino Code**: Complete, working microcontroller code generation
- **🎓 Educational Content**: Built for learning with explanations and safety notes
- **🎨 Visual Circuit Builder**: TinkerCAD-style circuit visualization

## 🚀 Quick Start

### On Hugging Face Spaces:
1. Click "Setup Servers" to initialize the backend and frontend
2. Enter your circuit description (e.g., "blink an LED with a button")
3. Choose complexity level (beginner/intermediate/advanced)
4. Get instant circuit diagrams and Arduino code!

### For Full Interactive Experience:
After setup, visit `http://localhost:3000` for the complete web interface with:
- Interactive circuit diagrams
- Live component simulations
- Visual circuit builder
- Real-time code generation

## 💡 Example Inputs

Try these circuit descriptions:

**Beginner Level:**
- "Blink an LED with a button"
- "Simple LED circuit"
- "Button controlled light"

**Intermediate Level:**
- "Temperature sensor with LCD display"
- "Traffic light system"
- "Ultrasonic distance sensor"
- "Motion detector alarm"

**Advanced Level:**
- "Smart home security system"
- "RGB LED color changer with remote"
- "Automated plant watering system"
- "Digital thermometer with alarm"

## 🏗️ Architecture

```
CircuitGenie AI
├── Frontend (React.js)
│   ├── Interactive UI
│   ├── Circuit Visualization
│   └── Live Simulations
├── Backend (Node.js)
│   ├── AI Integration
│   ├── Circuit Generation
│   └── API Endpoints
└── AI Models
    ├── Google Gemini (Primary)
    └── Groq LLaMA (Fallback)
```

## 🔧 Technology Stack

- **Frontend**: React.js, TailwindCSS, Canvas API
- **Backend**: Node.js, Express.js, Winston Logging
- **AI Models**: Google Gemini AI, Groq LLaMA 3.3
- **Deployment**: Hugging Face Spaces, Gradio Interface
- **Circuit Simulation**: Custom JavaScript simulation engine

## 📚 Educational Value

CircuitGenie AI is designed for:

- **Electronics Students**: Learn circuit design through AI-generated examples
- **Educators**: Create instant circuit examples for teaching
- **Hobbyists**: Quickly prototype circuit ideas
- **Beginners**: Understand electronics through guided explanations

## 🛠️ Development

### Local Setup:

1. **Clone the repository**
```bash
git clone https://huggingface.co/spaces/Dupu/Circuit-Gen
cd Circuit-Gen
```

2. **Install Backend Dependencies**
```bash
cd backend
npm install
```

3. **Install Frontend Dependencies**
```bash
cd ../frontend
npm install
```

4. **Set Up Environment Variables**
```bash
# Backend/.env
GOOGLE_AI_STUDIO_API_KEY=your_google_ai_key
GROQ_API_KEY=your_groq_key
```

5. **Start Development Servers**
```bash
# Terminal 1 - Backend
cd backend
node server-enhanced.js

# Terminal 2 - Frontend
cd frontend
npm start
```

## 🔐 API Configuration

The application uses AI APIs that require API keys:

- **Google AI Studio**: For primary AI circuit generation
- **Groq**: For fallback AI generation when primary fails

Add your API keys to the `.env` file in the backend directory.

## 🎯 Use Cases

### For Students:
- **Circuit Learning**: Understand how different components work together
- **Code Learning**: See complete Arduino code for each circuit
- **Simulation**: Test circuits virtually before building physically

### For Educators:
- **Instant Examples**: Generate circuit examples for any topic
- **Interactive Teaching**: Show live simulations during lessons
- **Assignment Creation**: Create varied circuit problems quickly

### For Makers:
- **Rapid Prototyping**: Quickly visualize circuit ideas
- **Code Generation**: Get starter Arduino code for projects
- **Component Selection**: See which components are needed

## 🚀 Deployment

This application is deployed on Hugging Face Spaces using Gradio for easy access and sharing. The deployment includes:

- Automatic dependency installation
- Server orchestration for backend and frontend
- Public access through Hugging Face infrastructure
- Easy sharing and collaboration features

## 🤝 Contributing

We welcome contributions! Areas for improvement:

- Additional circuit templates
- More AI model integrations
- Enhanced simulation features
- Mobile responsiveness
- Multilingual support

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- **Google AI**: For Gemini AI model access
- **Groq**: For LLaMA model API
- **Hugging Face**: For hosting and deployment platform
- **Electronics Community**: For inspiration and feedback

---

**Built with ❤️ for the electronics and AI community**

*Transform your circuit ideas into reality with the power of AI!*