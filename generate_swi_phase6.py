import os

repos = {
    "swi_universal_simulation_environment": [
        "simulation", "scenarios", "digital_twin", "injection",
        "analysis", "evidence", "visualization", "api", "tests", "docs"
    ],
    "swi_autonomous_governance_layer": [
        "policies", "rules", "permissions", "compliance", "decisions",
        "exceptions", "api", "tests", "docs"
    ],
    "swi_global_identity_capability_layer": [
        "identity", "credentials", "capability", "authentication", "trust",
        "evidence", "api", "tests", "docs"
    ],
    "swi_secure_communication_fabric": [
        "transport", "security", "messaging", "verification", "policy",
        "evidence", "api", "tests", "docs"
    ]
}

for base, dirs in repos.items():
    for d in dirs:
        os.makedirs(os.path.join(base, d), exist_ok=True)
        if not d.startswith("docs") and not d.startswith("visualization"):
            with open(os.path.join(base, d, "__init__.py"), "w") as f:
                pass

print("SWI Phase 6 repositories generated: SUSE, SAGL, SGICL, SSCF.")
