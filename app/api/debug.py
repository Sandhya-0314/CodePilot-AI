import json
import re
import time
import traceback

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.rag.retriever import retrieve_technical_knowledge
from app.services.code_analyzer import analyze_code
from app.services.code_executor import execute_code, verify_corrected_code
from app.services.llm_service import generate_debug_report, generate_response

router = APIRouter()


class CodeSubmission(BaseModel):
    code: str
    error_message: str | None = None



def extract_error_details(analysis, execution, supplied_error):

    runtime_error = execution.get("error") if execution else ""
    error_message = runtime_error or supplied_error or ""

    if not error_message:
        error_message = analysis.get("error_message") or ""

    error_name = "Unknown Error"

    if analysis.get("error_type") == "SyntaxError" and not runtime_error:
        error_name = "SyntaxError"

    else:
        match = re.search(
            r"(?:^|\n)([A-Za-z_][A-Za-z0-9_]*(?:Error|Exception)):",
            error_message
        )

        if match:
            error_name = match.group(1)
        elif analysis.get("error_type") == "F821":
            error_name = "NameError"

    line_number = None

    if not runtime_error and analysis.get("error_type") == "SyntaxError":
        line_number = analysis.get("line_number")

    if line_number is None:
        code_frames = re.findall(
            r'File ["\'](?:<string>|submitted_code\.py)["\'], line (\d+)',
            error_message
        )
        if code_frames:
            line_number = int(code_frames[-1])

    if line_number is None and not runtime_error:
        line_matches = re.findall(
            r"\bline\s+(\d+)\b",
            error_message,
            re.IGNORECASE
        )
        if line_matches:
            line_number = int(line_matches[-1])

    if line_number is None:
        line_number = analysis.get("line_number")

    if error_name == "Unknown Error" and analysis.get("error_type") == "F821":
        error_name = "NameError"

    return {
        "error_name": error_name,
        "error_message": error_message,
        "line_number": line_number
    }


@router.post("/submit")
def submit_code(submission: CodeSubmission):

    try:

        # 1. Code analysis
        start_time = time.perf_counter()
        analysis = analyze_code(submission.code)

        print(
            "Code Analysis Time:",
            round(time.perf_counter() - start_time, 2),
            "seconds"
        )

        # 2. Code execution
        start_time = time.perf_counter()

        if analysis.get("error_type") == "SyntaxError":
            execution = None
        else:
            execution = execute_code(submission.code)

        print(
            "Code Execution Time:",
            round(time.perf_counter() - start_time, 2),
            "seconds"
        )

        error_details = extract_error_details(
            analysis,
            execution,
            submission.error_message
        )

        has_error = (
            analysis.get("error_type") is not None
            or (execution is not None and not execution["success"])
            or bool(submission.error_message)
        )

        if not has_error:
            return {
                "message": "No error detected",
                "report": None,
                "verification": None,
                "execution": {
                    "success": execution["success"],
                    "output": execution["output"] or "None",
                    "error": execution["error"] or "None"
                }
            }

        query = f"""
        Python debugging documentation.

        Error type:
        {error_details['error_name']}

        Error message:
        {error_details['error_message']}

        Error line:
        {error_details['line_number']}

        Submitted Python code:
        {submission.code}

        Find official Python documentation and reliable technical
        explanations relevant to the actual error, the operations
        involved, and the programming concepts used in this code.
        """

        # 3. RAG retrieval
        start_time = time.perf_counter()

        evidence = retrieve_technical_knowledge(
            query,
            max_results=3,
            top_k=3
        )

        print(
            "RAG Retrieval Time:",
            round(time.perf_counter() - start_time, 2),
            "seconds"
        )

        # 4. AI diagnosis
        start_time = time.perf_counter()

        report = generate_debug_report(
            submission.code,
            error_details,
            evidence
        )

        print(
            "AI Diagnosis Time:",
            round(time.perf_counter() - start_time, 2),
            "seconds"
        )

        # 5. Verification
        start_time = time.perf_counter()

        verification = verify_corrected_code(
            report["corrected_code"]
        )

        print(
            "Verification Time:",
            round(time.perf_counter() - start_time, 2),
            "seconds"
        )

        return {
            "message": "Debugging analysis completed",
            "report": report,
            "verification": verification
        }

    except Exception as error:

        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=f"Debugging process failed: {error!s}"
        )


class ChatMessage(BaseModel):
    message: str
    context: dict | None = None


@router.post("/chat")
def chat_with_assistant(chat: ChatMessage):

    try:
        
        question = chat.message.strip().lower()

        if any(phrase in question for phrase in [
            "how do i use the website",
            "how to use the website",
            "how do i use codepilot",
            "how to use codepilot",
            "how does this website work"
        ]):
            return {
                "answer": """To use CodePilot AI:

1. Write or paste your Python code in the Monaco editor.
2. Optionally enter an existing error message.
3. Click **Debug my code**.
4. Review the debugging report and corrected code.
5. Check the automatic verification result."""
            }

        prompt = f"""
        You are CodePilot AI Assistant, the built-in assistant
        for the CodePilot AI Python debugging application.

        ACTUAL WEBSITE FEATURES:
        1. Monaco code editor for writing or pasting Python code.
        2. Optional field for entering an existing error message.
        3. "Debug my code" button to start debugging.
        4. AI-generated debugging reports containing:
        - Error name
        - Error line and location
        - Root cause
        - Possible fixes
        - Recommended fix
        - Corrected code
        5. Automatic verification of corrected code.
        6. AI Assistant chatbot for website and Python questions.

        STRICT RULES:
        - Explain only features that actually exist.
        - Never invent buttons, pages, or workflows.
        - Do not claim users can sign up, log in, upload files,
        create projects, or set breakpoints.
        - Do not mention a separate Verify button.
        - If a feature is unavailable, clearly say so.
        - Never claim that corrected code is automatically formatted.
        - Verification checks whether corrected code executes successfully.
        - Never guarantee an exact error line or location.
        - Answer Python programming questions accurately.

        
        RESPONSE STYLE:
        - Answer the user's exact question directly.
        - Use simple, beginner-friendly language.
        - Keep answers concise and informative.
        - Avoid unnecessary introductions and conclusions.
        - Use compact paragraphs and lists.
        - Use headings only when necessary.
        - Avoid repeating information.
        - Do not invent application features.
        - For simple questions, use 2-4 sentences.
        - For technical questions, explain step by step when needed.
        - For Python questions, provide relevant examples when useful.

        CURRENT DEBUGGING CONTEXT:
        {json.dumps(chat.context, ensure_ascii=False)}

        USER QUESTION:
        {chat.message}

        Provide a clear, accurate and concise answer.
        """


        answer = generate_response(prompt)

        return {
            "answer": answer
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Assistant failed: {error!s}"
        )
