import os

repos = {
    "swi_hardware_resource_intelligence_layer": [
        "discovery", "identity", "resources", "monitoring", "optimization", 
        "evidence", "api", "tests", "docs"
    ],
    "swi_energy_sustainability_intelligence_layer": [
        "measurement", "analysis", "optimization", "policies", "evidence", 
        "api", "tests", "docs"
    ],
    "swi_human_interaction_intent_layer": [
        "intent", "human", "reasoning", "hardware_trust", "decision", 
        "evidence", "api", "tests", "docs"
    ]
}

for base, dirs in repos.items():
    for d in dirs:
        os.makedirs(os.path.join(base, d), exist_ok=True)
        if not d.startswith("docs"):
            with open(os.path.join(base, d, "__init__.py"), "w") as f:
                pass

print("SWI Phase 7 repositories generated: SHARIL, SESIL, SHIUL.")
