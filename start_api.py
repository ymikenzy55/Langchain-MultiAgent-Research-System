"""
Simple script to start the FastAPI server
Run this instead of api_server.py
"""
import uvicorn

if __name__ == "__main__":
    print("Starting AI Research Assistant API...")
    print("API will be available at: http://localhost:5000")
    print("API docs available at: http://localhost:5000/docs")
    print("\nPress CTRL+C to stop the server\n")
    
    uvicorn.run(
        "api_server:app",
        host="0.0.0.0",
        port=5000,
        reload=False,  # Disabled to avoid venv issues
        log_level="info"
    )
