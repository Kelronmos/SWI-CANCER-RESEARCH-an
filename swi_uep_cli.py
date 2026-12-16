import sys
import os

sys.path.append(os.path.dirname(__file__))
from swi_universal_evidence_protocol.validation.integrity import verify_evidence

def main():
    if len(sys.argv) < 2:
        print("Usage: python swi_uep_cli.py <command>")
        return
        
    command = sys.argv[1]
    if command == "verify":
        target = sys.argv[2] if len(sys.argv) > 2 else "evidence.json"
        verify_evidence(target)
    else:
        print(f"Unknown command: {command}")

if __name__ == "__main__":
    main()
