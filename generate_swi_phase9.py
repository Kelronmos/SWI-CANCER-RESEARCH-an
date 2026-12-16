import os

repos = {
    "swi_autonomous_testing_validation_layer": [
        "testing", "validation", "injection", "red_team", "recovery",
        "evidence", "api", "tests", "docs"
    ]
}

for base, dirs in repos.items():
    for d in dirs:
        os.makedirs(os.path.join(base, d), exist_ok=True)
        if not d.startswith("docs"):
            with open(os.path.join(base, d, "__init__.py"), "w") as f:
                pass

print("SWI Phase 9 repositories generated: SATVL.")
