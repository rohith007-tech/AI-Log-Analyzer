# AI Log Analyzer

An AI-powered, full-stack application built to parse, analyze, and query server log files. The system leverages local vector search (ChromaDB) and the Google Gemini API to automatically detect anomalies and allow users to chat with their log context using a Retrieval-Augmented Generation (RAG) pipeline.

## Features

- **Progressive UI Flow:** Upload logs, index context, run AI analysis, and chat—all sequentially revealed via a modern React interface.
- **Async AI Analysis:** Background tasks via Celery and Redis to summarize logs, detect anomalies, and suggest actionable fixes without blocking the UI.
- **RAG Chat System:** Talk to your logs! Embedded chunks are persisted locally using ChromaDB and fed to Google Gemini for grounded conversational insights.
- **Database Migrations:** Seamless schema management using `Flask-Migrate`.

---

## Architecture

- **Frontend:** React + Vite, Tailwind CSS
- **Backend:** Flask, SQLAlchemy (SQLite)
- **Background Tasks:** Celery + Redis
- **Vector Database:** ChromaDB (Local, ONNX `all-MiniLM-L6-v2`)
- **LLM Provider:** Google Gemini API (`gemini-2.5-flash-lite`)

---

## Key Technical Decisions

### 1. **ChromaDB for Vector Storage**
- **Why:** Local vector database with ONNX embeddings eliminates external API dependencies, ensures data privacy, and provides fast semantic search without cloud costs
- **Benefit:** Fully self-contained, no vendor lock-in; offline-capable

### 2. **Celery + Redis for Async Tasks**
- **Why:** Long-running AI operations (summarization, anomaly detection) need to run in the background to keep the UI responsive and prevent timeouts
- **Benefit:** Enables progressive UI flow; users see real-time updates as tasks complete; scalable for production

### 3. **Google Gemini API (gemini-2.5-flash-lite)**
- **Why:** Lightweight, fast, and cost-effective LLM perfect for RAG scenarios; lower latency compared to larger models like GPT-4
- **Benefit:** Quick response times for chat interactions; suitable for on-premise deployment with rate limits

### 4. **React + Vite Frontend**
- **Why:** Vite provides near-instant HMR and fast production builds; React's component model is ideal for managing complex UI state across upload, analysis, and chat flows
- **Benefit:** Excellent developer experience; fast page load times

### 5. **Flask + SQLAlchemy + SQLite**
- **Why:** SQLite is zero-setup, file-based persistence; Flask is lightweight and pairs well with Celery; SQLAlchemy provides ORM for clean data modeling
- **Benefit:** Minimal infrastructure; easy local development; Flask-Migrate handles schema versioning seamlessly

### 6. **RAG (Retrieval-Augmented Generation) Architecture**
- **Why:** Embedding log chunks and feeding them to the LLM grounds responses in actual log data, reducing hallucinations and improving accuracy
- **Benefit:** Users get contextual, accurate answers about their logs without expensive fine-tuning

---

## Future Enhancements

- **Background Indexing:** Currently, log indexing (embedding and storing chunks in ChromaDB) happens synchronously, which can freeze the UI for large files. Future versions will move indexing to Celery background workers, enabling real-time progress updates and keeping the UI fully responsive during the ingestion process.

---

## Getting Started

### 1. Prerequisites
- Python 3.9+
- Node.js 18+
- [Redis](https://redis.io/) (running on `localhost:6379`)
- Google Gemini API Key

### 2. Environment Variables
Create a `.env` file in the root directory:
```env
GEMINI_API_KEY="your_api_key_here"
CELERY_BROKER_URL="redis://localhost:6379/0"
CELERY_RESULT_BACKEND="redis://localhost:6379/0"
DATABASE_URL="sqlite:///app.db"
```

---

## Running the Application

You will need **three separate terminal windows** to run the full stack.

### Terminal 1: Flask Backend
Activate the virtual environment and start the Flask server:
```powershell
cd d:\PROJECTS\Ai-log-analyzer
.\venv\Scripts\activate
python run.py
```
*(Server runs on http://127.0.0.1:5000)*

### Terminal 2: Celery Worker
Activate the virtual environment and start the background task worker:
```powershell
cd d:\PROJECTS\Ai-log-analyzer
.\venv\Scripts\activate
celery -A run.celery_app worker --loglevel=info --pool=solo
```

### Terminal 3: Vite Frontend
Start the frontend development server:
```powershell
cd d:\PROJECTS\Ai-log-analyzer\frontend
npm run dev
```
*(App runs on http://localhost:3000)*

---

## Database Migrations

The project uses `Flask-Migrate` for schema changes. If you add or modify a column in any SQLAlchemy model (inside `app/models/`), follow these steps to update the database:

**1. Generate the migration script**
```powershell
.\venv\Scripts\activate
flask --app run db migrate -m "Description of your changes"
```

**2. Apply the migration to the database**
```powershell
flask --app run db upgrade
```

---

## Troubleshooting

- **Redis Error:** If the Celery worker crashes immediately, ensure your local Redis server is running on port 6379.
- **ChromaDB Downloading:** On the very first run, ChromaDB will download the ONNX embedding model (~79MB) to your `~/.cache/` directory. Be patient while indexing your first log file.
- **Database Locked:** If SQLite throws a locked error, ensure no other processes or DB viewers are locking the file. Restarting the Flask server usually clears connections.
