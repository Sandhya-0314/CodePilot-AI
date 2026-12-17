
import subprocess
import sys


def execute_code(code: str):
    try:
        result = subprocess.run(
            [sys.executable, "-I", "-c", code],
            capture_output=True,
            text=True,
            timeout=5
        )

        return {
            "success": result.returncode == 0,
            "output": result.stdout,
            "error": result.stderr,
            "return_code": result.returncode
        }

    except subprocess.TimeoutExpired:
        return {
            "success": False,
            "output": "",
            "error": "Execution timed out",
            "return_code": None
        }



def verify_corrected_code(corrected_code):

    result = execute_code(corrected_code)

    return {
        "verified": result["success"],
        "status": (
            "Passed" if result["success"] else "Failed"
        ),
        "output": result["output"] or "None",
        "error": result["error"] or "None"
    }
