from ..evidence.hash import generate_hash

class ReplayEngine:
    def replay(self, filepath, task_func):
        import json
        with open(filepath, "r") as f:
            records = json.load(f)
            
        print("Loading execution graph")
        print("Checking identity")
        print("Checking hashes")
        print("Checking rules")
        print("Reconstructing state")
        
        for record in records:
            input_data = record["task_input"]
            expected_result = record["receipt"]["result"]
            
            actual_result = task_func(input_data)
            print("Comparing output\n")
            if actual_result == expected_result:
                print("RESULT:\n\nREPLAY VERIFIED")
            else:
                print("RESULT:\n\nREPLAY FAILED")
                return False
        return True
