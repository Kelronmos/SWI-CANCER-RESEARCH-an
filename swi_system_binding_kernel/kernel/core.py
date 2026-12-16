from ..identity.identity import create_identity
from ..evidence.chain import EvidenceChain
from ..evidence.receipt import Receipt
from ..governance.enforcement import GovernanceEngine
from ..storage.memory import MemoryStorage
import time
import hashlib
import json

class SystemBindingKernel:
    def __init__(self):
        self.chain = EvidenceChain()
        self.governance = GovernanceEngine()
        self.storage = MemoryStorage()
        self.status = "READY"
        
    def execute(self, contract, task_func):
        identity = create_identity()
        
        if not self.governance.evaluate(identity, contract):
            raise Exception("Execution denied by Governance")
            
        start_time = time.time()
        result = task_func(contract.input_data)
        end_time = time.time()
        
        parent_hash = self.chain.get_latest()
        state_data = {
            "identity": identity,
            "contract": {
                "purpose": contract.purpose,
                "input_data": contract.input_data
            },
            "result": result
        }
        node_hash = self.chain.add_node(state_data)
        
        receipt = Receipt(identity["execution_id"], result, parent_hash)
        
        record = {
          "execution_id": identity["execution_id"],
          "parent_execution": parent_hash,
          "policy_version": "1.0",
          "kernel_version": "1.0",
          "input_hash": hashlib.sha256(json.dumps(contract.input_data, sort_keys=True).encode("utf-8")).hexdigest(),
          "output_hash": node_hash,
          "proof_hash": node_hash,
          "receipt_hash": receipt.receipt_hash,
          "start_time": start_time,
          "end_time": end_time,
          "status": "completed",
          "receipt": receipt.to_dict(),
          "task_input": contract.input_data
        }
        
        self.storage.append(record)
        return receipt
