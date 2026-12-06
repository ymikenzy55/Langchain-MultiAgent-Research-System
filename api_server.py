from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from src.pipelines.pipeline import run_research_pipeline
import asyncio
from typing import Dict, Optional
import uuid
from dotenv import load_dotenv

load_dotenv(override=True)

app = FastAPI(title="AI Research Assistant API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        # Add your Vercel frontend URL here, e.g. "https://<your-project>.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Store research results temporarily
research_store: Dict[str, dict] = {}

class ResearchRequest(BaseModel):
    topic: str

class ResearchResponse(BaseModel):
    research_id: str
    status: str
    topic: str

@app.post("/api/research", response_model=ResearchResponse)
async def start_research(request: ResearchRequest):
    """Start a research task"""
    if not request.topic:
        raise HTTPException(status_code=400, detail="Topic is required")
    
    # Generate a unique ID
    research_id = str(uuid.uuid4())
    
    # Initialize the research state
    research_store[research_id] = {
        'status': 'running',
        'topic': request.topic,
        'result': None
    }
    
    # Run the research in background
    async def run_research():
        try:
            result = await asyncio.to_thread(run_research_pipeline, request.topic)
            research_store[research_id]['status'] = 'completed'
            research_store[research_id]['result'] = result
        except Exception as e:
            research_store[research_id]['status'] = 'failed'
            research_store[research_id]['error'] = str(e)
    
    # Start background task
    asyncio.create_task(run_research())
    
    return ResearchResponse(
        research_id=research_id,
        status='started',
        topic=request.topic
    )

@app.get("/api/research/{research_id}")
async def get_research(research_id: str):
    """Get research results"""
    if research_id not in research_store:
        raise HTTPException(status_code=404, detail="Research not found")
    
    return research_store[research_id]

@app.get("/api/health")
async def health():
    """Health check endpoint"""
    return {"status": "healthy"}

if __name__ == '__main__':
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
