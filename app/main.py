from fastapi import FastAPI
from app.api.debug import router as debug_router
from fastapi.middleware.cors import CORSMiddleware
app = FastAPI(
    title="AI Code Debugging Assistant",
    description="A RAG-powered AI assistant for code debugging and explanation",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(debug_router, prefix="/api/debug", tags=["Debugging"])


@app.get("/")
def home():
    return {
        "message": "AI Code Debugging Assistant is running!",
        "status": "success"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
