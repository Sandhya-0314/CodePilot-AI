# CodePilot AI – AI-Powered Python Debugging Assistant

CodePilot AI is an AI-powered Python debugging application that helps developers identify, understand, and fix Python programming errors. It combines static code analysis, code execution, Large Language Models (LLMs), and Retrieval-Augmented Generation (RAG) to generate debugging suggestions and corrected code.

## Features

- **Automated Error Detection:** Analyzes Python code to identify programming errors and potential issues.
- **AI-Powered Diagnosis:** Uses an LLM to explain the root cause of detected errors.
- **Suggested Fixes:** Provides possible solutions and a recommended correction.
- **Corrected Code Generation:** Generates a corrected version of the submitted Python code.
- **Code Verification:** Executes the proposed correction to check whether it runs successfully.
- **RAG-Based Knowledge Retrieval:** Uses ChromaDB to retrieve relevant technical information.
- **Technical Documentation Search:** Integrates Tavily for external technical documentation retrieval.
- **Interactive Code Editor:** Provides a React-based interface for submitting code and viewing debugging results.
- **AI Chat Assistant:** Supports follow-up questions about Python programming and debugging.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Python, FastAPI |
| AI Model | Ollama, Qwen 2.5 Coder 1.5B |
| RAG | ChromaDB |
| Embeddings | Sentence Transformers |
| Code Analysis | Ruff |
| Code Execution | Python Subprocess |
| Documentation Search | Tavily |
| API Communication | REST API |

## System Architecture

1. The user submits Python code through the React frontend.
2. The FastAPI backend receives the submitted code.
3. Static analysis and code execution help identify errors.
4. The RAG module retrieves relevant technical information using ChromaDB and the documentation search component.
5. The Ollama-hosted language model analyzes the code and generates a debugging report.
6. The proposed corrected code is validated through static analysis and execution.
7. The frontend displays the diagnosis, suggested fixes, corrected code, and verification results.

## Project Structure

```text
CodePilot-AI/
│
├── app/
│   ├── api/
│   │   └── debug.py
│   ├── rag/
│   │   ├── retriever.py
│   │   ├── vector_store.py
│   │   └── web_search.py
│   ├── services/
│   │   ├── code_analyzer.py
│   │   ├── code_executor.py
│   │   └── llm_service.py
│   └── main.py
│
├── data/
│   └── knowledge_base/
│       └── python_exceptions.md
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── tests/
│   └── test_diagnosis.py
│
├── requirements.txt
├── test_executor.py
├── README.md
└── .gitignore
```

## Installation and Setup

### Prerequisites

- Python 3.12
- Node.js and npm
- Ollama
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Sandhya-0314/CodePilot-AI.git
cd CodePilot-AI
```

### 2. Set Up the Backend

Create and activate a virtual environment:

```bash
python -m venv env
```

Windows PowerShell:

```powershell
.\env\Scripts\Activate.ps1
```

Install the Python dependencies:

```bash
pip install -r requirements.txt
```

### 3. Set Up Ollama

Install Ollama and download the required language model:

```bash
ollama pull qwen2.5-coder:1.5b
```

Ensure Ollama is running before starting the backend.

### 4. Start the Backend

From the project root, run:

```bash
python -m uvicorn app.main:app --reload
```

Backend address:

`http://127.0.0.1:8000`

FastAPI documentation:

`http://127.0.0.1:8000/docs`

### 5. Set Up the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend in your browser at:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/debug/submit` | Submit Python code for debugging |
| POST | `/api/debug/chat` | Interact with the debugging assistant |

## How It Works

1. Open CodePilot AI in your browser.
2. Enter or paste Python code into the code editor.
3. Click **Debug my code**.
4. Review the detected error and its root-cause explanation.
5. Examine the suggested fixes and recommended correction.
6. Review the corrected code and its verification result.

## Future Enhancements

- Improve debugging accuracy across a wider range of Python errors.
- Optimize response time and retrieval performance.
- Expand the technical knowledge base.
- Enhance validation of AI-generated code corrections.

## Author

**Sandhya B L**

AI & ML Student | Aspiring AI/ML Engineer

GitHub: [Sandhya-0314](https://github.com/Sandhya-0314)

---

*CodePilot AI – Making Python debugging smarter and easier.*