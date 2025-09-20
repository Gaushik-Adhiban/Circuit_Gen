@echo off
echo ========================================
echo  CircuitGenie AI v2.0 - Deployment
echo ========================================
echo.

echo [1/3] Starting Enhanced Backend Server...
cd backend
start "CircuitGenie Backend" cmd /k "node server-enhanced.js"
timeout /t 3 /nobreak > nul

echo [2/3] Opening Enhanced Frontend Application...
start "" "app-enhanced.html"
timeout /t 2 /nobreak > nul

echo [3/3] Opening API Documentation...
start "" "http://localhost:8000/api"

echo.
echo ========================================
echo  🚀 CircuitGenie AI v2.0 is now running!
echo ========================================
echo.
echo 📡 Backend API: http://localhost:8000
echo 🎨 Frontend App: app-enhanced.html
echo 📚 API Docs: http://localhost:8000/api
echo.
echo Features:
echo ✅ Google Gemini AI Integration
echo ✅ GroqCloud AI Fallback
echo ✅ Professional UI/UX
echo ✅ Real-time Simulation
echo ✅ Interactive Components
echo ✅ Arduino Code Generation
echo ✅ Educational Content
echo.
echo Press any key to continue...
pause > nul