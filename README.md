# LangChain Multi-Agent Research System

> An autonomous AI research assistant that uses a pipeline of specialized LangChain agents to conduct comprehensive web research on any topic — from search and scraping to report writing and quality critique — with a responsive Next.js frontend.

[![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)](https://python.org)
[![Next.js](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-latest-green.svg)](https://fastapi.tiangolo.com)
[![LangChain](https://img.shields.io/badge/LangChain-latest-orange.svg)](https://langchain.com)
[![Groq](https://img.shields.io/badge/Groq-LLM-purple.svg)](https://groq.com)
[![Tavily](https://img.shields.io/badge/Tavily-Search-red.svg)](https://tavily.com)

---

## Problem Statement

Conducting thorough research on a topic is time-consuming. Users must manually:
1. Search the web for relevant sources
2. Open and read multiple articles
3. Synthesize findings into a structured report
4. Review the report for accuracy and completeness

Existing tools often handle only one step in isolation. There is no lightweight, open-source system that orchestrates the entire research workflow end-to-end with specialized agents working in sequence.

## Solution

The **LangChain Multi-Agent Research System** automates the full research lifecycle using four autonomous agents working in a sequential pipeline:

1. **Search Agent** – Finds recent, reliable sources via Tavily search API
2. **Reader Agent** – Scrapes and extracts deep content from the most relevant URL
3. **Writer Agent** – Synthesizes findings into a structured plain-text research report
4. **Critic Agent** – Reviews the report for factual accuracy, clarity, completeness, and suggests improvements

A **FastAPI backend** serves the pipeline via REST endpoints, while a **Next.js 16 frontend** provides a modern, mobile-responsive interface with real-time agent progress tracking.

---

## Architecture Diagram

```mermaid
flowchart TD
    A[User] -->|Enter Topic| B[Next.js Frontend<br/>Port 3000]
    B -->|POST /api/research| C[FastAPI Backend<br/>Port 5000]
    C -->|asyncio.to_thread| D[Research Pipeline]
    D --> E[Search Agent<br/>Tavily Search]
    E --> F[Reader Agent<br/>Web Scraping]
    F --> G[Writer Agent<br/>Groq LLM]
    G --> H[Critic Agent<br/>Groq LLM]
    H -->|Store Result| I[In-Memory Store]
    C -->|GET /api/research/:id| J[Frontend Polling<br/>Every 2s]
    J --> K[Display Report & Feedback]
```

### Agent Pipeline Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend as Next.js Frontend
    participant API as FastAPI Backend
    participant Search as Search Agent
    participant Reader as Reader Agent
    participant Writer as Writer Agent
    participant Critic as Critic Agent

    User->>Frontend: Enter research topic
    Frontend->>API: POST /api/research
    API->>Search: Find sources
    Search-->>API: Search results
    API->>Reader: Scrape top URL
    Reader-->>API: Scraped content
    API->>Writer: Generate report
    Writer-->>API: Research report
    API->>Critic: Review report
    Critic-->>API: Quality feedback
    API-->>Frontend: Store complete
    Frontend->>API: GET /api/research/:id (poll)
    API-->>Frontend: Return results
    Frontend->>User: Display report & feedback
```

### System Component Diagram

```mermaid
graph LR
    subgraph Frontend [Next.js 16 Frontend]
        UI[React Components<br/>Tailwind CSS]
        Poll[2s Polling Interval]
    end

    subgraph Backend [FastAPI Backend]
        API[REST API<br/>Port 5000]
        Store[In-Memory Research Store]
    end

    subgraph Agents [LangChain Agent Pipeline]
        SA[Search Agent<br/>Tavily]
        RA[Reader Agent<br/>Trafilatura]
        WA[Writer Agent<br/>Groq LLM]
        CA[Critic Agent<br/>Groq LLM]
    end

    UI -->|HTTP| API
    API -->|async| Store
    API --> SA
    SA --> RA
    RA --> WA
    WA --> CA
    CA --> Store
```

---

## Features

| Feature | Description |
|---------|-------------|
| 🔍 **Search Agent** | Queries Tavily search API for recent, reliable sources on any topic |
| 📖 **Reader Agent** | Extracts deep article content using Trafilatura web scraping |
| ✍️ **Writer Agent** | Generates structured plain-text reports (Introduction, Key Findings, Conclusion, Sources) |
| 🔎 **Critic Agent** | Evaluates reports for accuracy, clarity, completeness, and suggests improvements |
| ⚡ **Real-time Progress** | Frontend polls the backend every 2 seconds with a visual agent stepper |
| 📱 **Mobile-Responsive** | Next.js + Tailwind UI that adapts to mobile, tablet, and desktop |
| 🔄 **Session Recovery** | Handles backend restarts gracefully with session-expired detection |
| 📊 **API Documentation** | Auto-generated Swagger docs at `/docs` |

---

## Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| **Python 3.8+** | Core runtime |
| **FastAPI** | Async REST API server |
| **LangChain** | Agent orchestration framework |
| **Groq (GPT-OSS-120B)** | LLM for report writing and critique |
| **Tavily** | Web search API |
| **Trafilatura** | Web content extraction |
| **Beautiful Soup** | HTML parsing |
| **python-dotenv** | Environment variable management |
| **Uvicorn** | ASGI server |

### Frontend
| Technology | Purpose |
|------------|---------|
| **Next.js 16** | React framework with App Router |
| **TypeScript** | Type safety |
| **Tailwind CSS v4** | Utility-first styling |
| **React 19** | UI library |

---

## Project Structure

```
Langchain-MultiAgent-Research-System/
├── api_server.py              # FastAPI backend entry point
├── main.py                    # CLI entry point
├── requirements.txt           # Python dependencies
├── README.md                  # Project documentation
├── .env                       # Environment variables (create locally)
├── venv/                      # Python virtual environment
├── src/
│   ├── agents/
│   │   └── agent.py           # Search, Reader, Writer, Critic agent definitions
│   ├── tools/
│   │   └── tools.py           # Tavily search + Trafilatable scraping tools
│   └── pipelines/
│       └── pipeline.py        # 4-stage sequential research pipeline
└── frontend/
    ├── app/
    │   ├── page.tsx           # Main page (form + results)
    │   └── layout.tsx         # Root layout
    ├── components/
    │   ├── Icons.tsx          # SVG icon library
    │   ├── ResearchForm.tsx   # Topic input form
    │   └── ResearchResults.tsx # Agent progress + report views
    ├── package.json           # Node dependencies
    └── next.config.ts         # Next.js configuration
```

---

## Setup Instructions

### Prerequisites

- Python 3.8+
- Node.js 18+
- Groq API Key ([get one here](https://console.groq.com))
- Tavily API Key ([get one here](https://tavily.com))

### 1. Clone the Repository

```bash
git clone https://github.com/ymikenzy55/Langchain-MultiAgent-Research-System.git
cd Langchain-MultiAgent-Research-System
```

### 2. Backend Setup

```bash
# Create virtual environment
python -m venv venv

# Activate (Windows PowerShell)
.\venv\Scripts\Activate.ps1

# Activate (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Environment Variables

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key_here
TAVILY_API_KEY=your_tavily_api_key_here
```

### 4. Frontend Setup

```bash
cd frontend
npm install
```

---

## Running the Application

You need **two terminals** — one for the backend, one for the frontend.

### Terminal 1: Backend

```bash
# From project root
.\run_backend.bat
# Or manually:
# .\venv\Scripts\Activate.ps1
# python api_server.py
```

Backend runs on `http://localhost:5000`  
API docs: `http://localhost:5000/docs`

### Terminal 2: Frontend

```bash
# From project root
.\run_frontend.bat
# Or manually:
# cd frontend
# npm run dev
```

Frontend runs on `http://localhost:3000`

### 3. Use the App

1. Open **http://localhost:3000**
2. Enter a research topic (e.g., *"Impact of AI on healthcare in 2025"*)
3. Click **"Start Research"**
4. Watch the agent pipeline progress through Search → Reader → Writer → Critic
5. View the final report, quality review, and source data

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/research` | Start a new research task (body: `{ "topic": "string" }`) |
| `GET` | `/api/research/{id}` | Get research status and results |
| `GET` | `/api/health` | Health check |

### Example: Start Research

```bash
curl -X POST http://localhost:5000/api/research \
  -H "Content-Type: application/json" \
  -d '{"topic": "quantum computing breakthroughs 2025"}'
```

Response:
```json
{
  "research_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "started",
  "topic": "quantum computing breakthroughs 2025"
}
```

### Example: Get Results

```bash
curl http://localhost:5000/api/research/550e8400-e29b-41d4-a716-446655440000
```

---

## How It Works: Agent Pipeline

The `run_research_pipeline` function in `src/pipelines/pipeline.py` orchestrates four sequential stages:

### Stage 1: Search Agent
- Queries Tavily search API for the topic
- Returns titles, URLs, and snippets from top 5 results
- Stores `search_results` in pipeline state

### Stage 2: Reader Agent
- Extracts the most relevant URL from search results
- Scrapes full article content using Trafilatura
- Stores `scraped_content` in pipeline state

### Stage 3: Writer Agent
- Combines search results + scraped content
- Generates a structured report using Groq LLM
- Output format: Introduction, Key Findings (numbered), Conclusion, Sources
- Stores `report` in pipeline state

### Stage 4: Critic Agent
- Evaluates the report for factual accuracy, clarity, completeness
- Provides actionable improvement suggestions
- Stores `feedback` in pipeline state

---

## Frontend Views

| View | Description |
|------|-------------|
| **Progress** | Live agent stepper with progress bar, current agent name, and stage descriptions |
| **Research Report** | Final synthesized report from the Writer Agent |
| **Quality Review** | Critic Agent feedback and improvement suggestions |
| **Sources & Data** | Raw search results and scraped webpage content |

---

## Mobile Responsiveness

The frontend is fully responsive with Tailwind CSS:
- **Mobile**: Stacked layouts, collapsible navigation, touch-friendly buttons, smaller icons
- **Tablet**: Adaptive grid layouts with adjusted padding and typography
- **Desktop**: Full two-column layouts with expanded content areas

---

## Future Improvements

- [ ] Persistent database (PostgreSQL/MongoDB) instead of in-memory store
- [ ] User authentication and research history
- [ ] Export reports to PDF/Markdown
- [ ] Support for multiple search results (not just top URL)
- [ ] WebSocket-based real-time updates instead of polling
- [ ] Docker containerization
- [ ] CI/CD pipeline with GitHub Actions

---

## License

MIT License. See [LICENSE](LICENSE) for details.

---

## Author

**ymikenzy55** – [GitHub](https://github.com/ymikenzy55)

Built with LangChain, FastAPI, Next.js, Groq, and Tavily.
