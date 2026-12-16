import os

repos = {
    "swi_reality_integrity_layer": [
        "input", "reality", "detection", "correlation", "evidence",
        "simulation", "api", "tests", "docs"
    ],
    "swi_continuity_preservation_layer": [
        "archive", "migration", "identity", "reconstruction", "timeline",
        "evidence", "api", "tests", "docs"
    ],
    "swi_documentation_governance": [
        "docs/architecture", "docs/stages", "docs/engineering", "docs/research", "docs/governance",
        "proposals", "whitepapers", "demos/screenshots"
    ],
    "swi_ecosystem_federation_layer": [
        "federation", "trust", "exchange", "boundaries", "governance",
        "audit", "api", "tests", "docs"
    ]
}

for base, dirs in repos.items():
    for d in dirs:
        os.makedirs(os.path.join(base, d), exist_ok=True)
        if base != "swi_documentation_governance" and not d.startswith("docs") and not d.startswith("simulation"):
            with open(os.path.join(base, d, "__init__.py"), "w") as f:
                pass

with open(os.path.join("swi_documentation_governance", "README.md"), "w") as f:
    f.write("# Structured Workflow Intelligence (SWI)\n\n## Verified Autonomous Computing Architecture\n")

print("SWI Phase 8 repositories generated: SRIL, SCPL, Docs, SEFL.")
