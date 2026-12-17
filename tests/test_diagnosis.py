import json
import unittest
from unittest.mock import patch

from app.api.debug import extract_error_details
from app.services.code_executor import execute_code
from app.services.llm_service import generate_debug_report


class DiagnosisTests(unittest.TestCase):
    def test_traceback_line_overrides_model_and_supplied_line(self):
        code = 'name = "Sandhya"\nprint(user_name)'
        execution = execute_code(code)
        details = extract_error_details(
            {"error_type": "F821", "line_number": 1},
            execution,
            "NameError on line 1"
        )
        incorrect_model_report = {
            "error_name": "NameError",
            "line_number": 1,
            "error_location": "Line 1",
            "root_cause": "The variable is not defined.",
            "possible_fixes": [],
            "recommended_fix": "",
            "corrected_code": code,
            "verification_notes": ""
        }

        with patch(
            "app.services.llm_service.ollama.chat",
            return_value={
                "message": {
                    "content": json.dumps(incorrect_model_report)
                }
            }
        ):
            report = generate_debug_report(code, details, [])

        self.assertEqual(details["line_number"], 2)
        self.assertEqual(report["line_number"], 2)
        self.assertIn("user_name", report["root_cause"])
        self.assertEqual(
            report["corrected_code"],
            'name = "Sandhya"\nprint(name)'
        )
        verification = execute_code(report["corrected_code"])
        self.assertTrue(verification["success"], verification["error"])
        self.assertEqual(verification["output"], "Sandhya\n")


if __name__ == "__main__":
    unittest.main()
