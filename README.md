# PrivateCV - Smart Resume Assistant

An advanced, AI-powered web application designed to automate resume screening and tailor CVs for specific jobs. PrivateCV leverages lightweight, local Large Language Models (LLMs) via Ollama, ensuring data privacy, zero API costs, and professional-grade resume optimization.

## Key Features

- **Automated CV Screening**: Upload your resume (PDF/DOCX) and a Job Description to get an instant AI-driven similarity score based on skills, experience, and domain expertise.
- **Granular AI Tailoring**: Unlock 6 specialized AI optimization tasks when your CV meets the initial screening threshold:
    1. **Spot Flaws**: Identify weak areas, buzzwords, and structural inconsistencies.
    2. **Rewrite for Impact**: Rephrase duties into quantifiable achievements.
    3. **ATS Boost**: Intelligently weave in missing, high-value keywords from the JD.
    4. **Craft My Hook**: Generate a compelling professional summary.
    5. **Upgrade Experience**: Elevate the language of your work history.
    6. **Tailor for Role**: Align your overall narrative specifically to the target job.
- **Fine-Tune & Live Edit**: Consolidate selected AI recommendations into a single, cohesive CV. Review the results in a live, syntax-highlighted Markdown editor where you can manually tweak the final text.
- **Clean PDF Generation**: Export your finalized, beautifully formatted Markdown CV directly into a clean, ATS-friendly PDF structure using modern Python conversion tools.
- **Local & Private AI Processing**: Full integration with **Ollama**, meaning your sensitive personal data never leaves your machine. Choose between models like Llama 3.1 directly from the UI.
- **Audit Logging**: Persistent storage of your extracted CV text, JD analysis, and generated PDFs inside local `logs/` directories for full transparency.

## 🛠️ Tech Stack

### Backend (Python/FastAPI)
- **Framework**: FastAPI (Asynchronous REST API)
- **AI Processing**: Native Python `ollama` library for local LLM inference
- **Document Parsing**: `pdfplumber` (PDFs), `python-docx` (Word Documents)
- **Text Similarity**: `rapidfuzz` (Fuzzy matching metrics)
- **PDF Generation**: `markdown` & `markdown-pdf` (Formatting syntax and direct PDF export)
- **Data Validation**: Pydantic v2

### Frontend (React/Vite)
- **Library**: React 19
- **Build Tool**: Vite (Lightning-fast HMR)
- **Networking**: Axios (Centralized API service architecture)
- **Styling**: Vanilla CSS with a responsive, modern Dark/Light aesthetic
- **Markdown Rendering**: `react-markdown`, `remark-gfm`, `rehype-highlight` (for live editing and viewing results)

## Installation & Setup

### Local Ollama Prerequisites
PrivateCV requires a running local instance of Ollama to process the text.

1. **Install Ollama**: Download and install from [ollama.com](https://ollama.com/).
2. **Pull Required Models**: Open your terminal and run:
    ```bash
    ollama pull llama3.1:8b  # The default model used by the application
    ```
3. **Keep it Running**: Ensure the Ollama background service is active before starting the backend.

### Docker Deployment (Recommended)
You can spin up the entire application stack easily using Docker Compose. The `docker-compose.yml` is configured to route traffic securely to your host OS's Ollama instance.

1. **Build and Run**:
    ```bash
    docker compose up -d --build
    ```
2. **Access the App**: 
    - Frontend Interface: [http://localhost:3000](http://localhost:3000)
    - Backend API Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

### Manual Local Setup
If you prefer running without Docker:

**1. Backend Server**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # macOS/Linux
# .\venv\Scripts\activate   # Windows

pip install -r requirements.txt
python main.py
```

**2. Frontend Server**
```bash
cd frontend
npm install
npm run dev
```

## API Documentation

The backend exposes several key REST endpoints:

- `GET /api/models`: Fetches the available local LLM models dynamically from Ollama.
- `POST /api/upload-cv`: Accepts a `multipart/form-data` file (`.pdf`, `.docx`) and returns the parsed plaintext.
- `POST /api/update-extracted-text`: Persists the user's manual edits to the plain CV text back to the server.
- `POST /api/screen`: Analyzes the CV against the provided Job Description across 4 structural stages, returning a similarity score and detailed feedback.
- `POST /api/tailor`: Executes a specific AI task (e.g., `ats_boost`, `spot_flaws`) on the CV.
- `POST /api/fine-tune-cv`: Takes a batch of approved optimization results and strategically merges them into a finalized version of the CV.
- `GET /api/generate-pdf`: Receives a filename, reads the corresponding tailored Markdown file, and converts it into a styled PDF blob.

## Usage Guide

1. **Upload Resume**: Navigate to the upload section and drop your current CV (`.pdf` or `.docx`). The system securely extracts the plain text.
2. **Paste Job Details**: Provide the Job Role/Description and select your preferred local LLM (e.g., Llama 3.1).
3. **Check Similarity**: Click "Check Similarity". The backend will analyze both texts and provide a match score alongside a detailed breakdown of strengths and gaps.
4. **Run Tailoring Tasks**: Choose individual optimization tools from the left sidebar or run all of them concurrently. 
5. **Fine-Tune**: Select which AI recommendations you want to keep and click "Apply All & Update CV". 
6. **Edit & Export**: Review the integrated changes in the editable text box. Make your final adjustments, then proceed to the download menu to generate your final PDF!

## Project Structure

- `frontend/src/components/`: Modular, split React architecture (`jsx/` files and their dedicated `css/` files).
- `frontend/src/services/api.js`: Centralized endpoint references.
- `backend/main.py`: The core FastAPI application routing logic and LLM triggers.
- `backend/llm_handler.py`: Specialized system prompts and LLM generation logic.
- `backend/logs/`: Persistent runtime volume capturing your AI interactions.

## License
MIT License - Developed for smarter, private career progression.
