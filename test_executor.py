
from app.rag.retriever import retrieve_technical_knowledge
from app.services.llm_service import generate_debug_report
from app.services.code_executor import verify_corrected_code

code = """
name = "Sandhya"
print(user_name)
"""

error_details = {
    "error_name": "NameError",
    "error_message": "name 'user_name' is not defined",
    "line_number": 2
}

evidence = retrieve_technical_knowledge(
    "Python NameError caused by using an undefined variable",
    max_results=5,
    top_k=5
)

report = generate_debug_report(
    code,
    error_details,
    evidence
)

verification = verify_corrected_code(
    report["corrected_code"]
)

report["verification"] = verification

print("\n========== FINAL DEBUGGING REPORT ==========\n")

for key, value in report.items():

    print(f"\n{key.replace('_', ' ').title()}:")

    if isinstance(value, (list, dict)):
        if isinstance(value, dict):
            for sub_key, sub_value in value.items():
                print(
                    f"  {sub_key.replace('_', ' ').title()}: "
                    f"{sub_value}"
                )
        else:
            for item in value:
                print(f"  - {item}")
    else:
        print(value)
