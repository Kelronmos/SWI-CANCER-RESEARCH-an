import os
import json

skil_base = "swi_knowledge_integrity_layer"
skil_dirs = [
    "knowledge", "provenance", "verification", "memory", 
    "evidence", "versioning", "api", "tests", "docs"
]
for d in skil_dirs:
    os.makedirs(os.path.join(skil_base, d), exist_ok=True)
    if not d.startswith("docs"):
        with open(os.path.join(skil_base, d, "__init__.py"), "w") as f:
            pass

print("SWI Knowledge Integrity Layer repository generated.")
