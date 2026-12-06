"""
Quick setup checker script
Run this to verify everything is ready
"""
import os
import sys
from pathlib import Path

def check_mark(condition):
    return "✅" if condition else "❌"

def main():
    print("\n" + "="*50)
    print("🔍 AI Research Assistant - Setup Checker")
    print("="*50 + "\n")
    
    checks = []
    
    # Check Python version
    py_version = sys.version_info
    py_ok = py_version.major == 3 and py_version.minor >= 8
    print(f"{check_mark(py_ok)} Python {py_version.major}.{py_version.minor}.{py_version.micro}")
    checks.append(py_ok)
    
    # Check virtual environment
    venv_path = Path("venv")
    venv_ok = venv_path.exists() and venv_path.is_dir()
    print(f"{check_mark(venv_ok)} Virtual environment (venv folder)")
    checks.append(venv_ok)
    
    # Check .env file
    env_file = Path(".env")
    env_ok = env_file.exists()
    print(f"{check_mark(env_ok)} .env file with API keys")
    checks.append(env_ok)
    
    if env_ok:
        # Check for required keys
        with open(".env", "r") as f:
            env_content = f.read()
            has_groq = "GROQ_API_KEY" in env_content
            has_tavily = "TAVILY_API_KEY" in env_content
            print(f"  {check_mark(has_groq)} GROQ_API_KEY found")
            print(f"  {check_mark(has_tavily)} TAVILY_API_KEY found")
            checks.append(has_groq and has_tavily)
    
    # Check frontend folder
    frontend_path = Path("frontend")
    frontend_ok = frontend_path.exists() and frontend_path.is_dir()
    print(f"{check_mark(frontend_ok)} Frontend folder")
    checks.append(frontend_ok)
    
    # Check node_modules
    node_modules = Path("frontend/node_modules")
    node_ok = node_modules.exists()
    print(f"{check_mark(node_ok)} Frontend dependencies (node_modules)")
    checks.append(node_ok)
    
    # Check key Python files
    files_to_check = [
        "api_server.py",
        "start_api.py",
        "requirements.txt",
        "src/agents/agent.py",
        "src/tools/tools.py",
        "src/pipelines/pipeline.py",
    ]
    
    print(f"\n📄 Core Files:")
    all_files_ok = True
    for file in files_to_check:
        file_path = Path(file)
        file_ok = file_path.exists()
        print(f"  {check_mark(file_ok)} {file}")
        all_files_ok = all_files_ok and file_ok
    checks.append(all_files_ok)
    
    # Try importing key modules
    print(f"\n📦 Python Packages:")
    packages = [
        "fastapi",
        "uvicorn",
        "langchain",
        "langchain_groq",
        "tavily",
        "dotenv",
    ]
    
    packages_ok = True
    for package in packages:
        try:
            __import__(package)
            print(f"  ✅ {package}")
        except ImportError:
            print(f"  ❌ {package} (not installed)")
            packages_ok = False
    checks.append(packages_ok)
    
    # Summary
    print("\n" + "="*50)
    if all(checks):
        print("✅ ALL CHECKS PASSED!")
        print("\nYou're ready to run the application:")
        print("1. Terminal 1: .\\run_backend.bat")
        print("2. Terminal 2: .\\run_frontend.bat")
        print("3. Browser: http://localhost:3000")
    else:
        print("❌ SOME CHECKS FAILED")
        print("\nPlease fix the issues above before running.")
        print("See START_HERE.md for detailed setup instructions.")
    print("="*50 + "\n")

if __name__ == "__main__":
    main()
