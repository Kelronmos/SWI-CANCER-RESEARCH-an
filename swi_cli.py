import sys
import os

sys.path.append(os.path.dirname(__file__))

from swi_system_binding_kernel.sdk.client import Execution
from swi_system_binding_kernel.kernel.core import SystemBindingKernel
from swi_system_binding_kernel.replay.reconstruct import ReplayEngine

def math_task(input_data):
    if "multiply" in input_data:
        a, b = input_data["multiply"]
        return a * b
    return None

def main():
    if len(sys.argv) < 2:
        print("Usage: python swi_cli.py <command>")
        return
        
    command = sys.argv[1]
    
    if command == "start":
        print("Starting SWI System Binding Kernel...")
        print("Kernel ready.")
    elif command == "execute":
        kernel = SystemBindingKernel()
        job = Execution("calculate_multiplication", kernel)
        job.bind({"multiply": [12345, 67890]})
        result = job.run(math_task)
        print("Execution complete. Receipt:")
        print(result.receipt().to_dict())
        result.export("evidence-package.json")
        print("Exported to evidence-package.json")
    elif command == "replay":
        if len(sys.argv) < 3:
            package = "evidence-package.json"
        else:
            package = sys.argv[2]
            
        engine = ReplayEngine()
        engine.replay(package, math_task)
    elif command == "verify":
        print("Verifying evidence package...")
    elif command == "export":
        print("Exporting evidence...")
    else:
        print(f"Unknown command: {command}")

if __name__ == "__main__":
    main()
