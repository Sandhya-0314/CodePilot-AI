
import ast
import json
import subprocess
import sys


def analyze_code(code: str):
    try:
        ast.parse(code)

    except SyntaxError as error:
        return {
            "is_valid": False,
            "has_issues": True,
            "error_type": "SyntaxError",
            "error_message": error.msg,
            "line_number": error.lineno,
            "issues": []
        }

    result = subprocess.run(
        [
            sys.executable,
            "-m",
            "ruff",
            "check",
            "--output-format=json",
            "--stdin-filename=submitted_code.py",
            "-"
        ],
        input=code,
        capture_output=True,
        text=True
    )

    if result.returncode not in (0, 1):
        raise RuntimeError(result.stderr or "Ruff analysis failed")

    diagnostics = json.loads(result.stdout)

    issues = [
        {
            "code": item["code"],
            "message": item["message"],
            "line_number": item["location"]["row"],
            "column": item["location"]["column"]
        }
        for item in diagnostics
    ]

    undefined_names = [
        issue for issue in issues
        if issue["code"] in ("F821", "F822", "F823")
    ]

    return {
        "is_valid": len(undefined_names) == 0,
        "has_issues": len(issues) > 0,
        "error_type": (
            undefined_names[0]["code"] if undefined_names else None
        ),
        "error_message": (
            undefined_names[0]["message"] if undefined_names else None
        ),
        "line_number": (
            undefined_names[0]["line_number"] if undefined_names else None
        ),
        "issues": issues
    }
