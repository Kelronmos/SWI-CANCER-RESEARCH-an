from .hash import generate_hash

class Receipt:
    def __init__(self, execution_id, result, parent_hash):
        self.execution_id = execution_id
        self.result = result
        self.parent_hash = parent_hash
        self.receipt_hash = generate_hash({
            "execution_id": execution_id,
            "result": result,
            "parent_hash": parent_hash
        })
        
    def to_dict(self):
        return {
            "execution_id": self.execution_id,
            "result": self.result,
            "parent_hash": self.parent_hash,
            "receipt_hash": self.receipt_hash
        }
