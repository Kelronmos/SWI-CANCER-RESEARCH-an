import json

class MemoryStorage:
    def __init__(self):
        self.records = []
        
    def append(self, record):
        self.records.append(record)
        
    def export(self, filepath):
        with open(filepath, "w") as f:
            json.dump(self.records, f, indent=2)
            
    def load(self, filepath):
        with open(filepath, "r") as f:
            self.records = json.load(f)
        return self.records
