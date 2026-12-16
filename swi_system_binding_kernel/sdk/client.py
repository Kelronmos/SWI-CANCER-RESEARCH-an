from ..kernel.core import SystemBindingKernel
from ..contract.request import ExecutionContract

class Execution:
    def __init__(self, purpose, kernel):
        self.purpose = purpose
        self.kernel = kernel
        self.contract = None
        self.receipt_data = None
        
    def bind(self, input_data):
        self.contract = ExecutionContract(self.purpose, input_data)
        
    def run(self, task_func):
        self.receipt_data = self.kernel.execute(self.contract, task_func)
        return self
        
    def receipt(self):
        return self.receipt_data
        
    def export(self, filepath="evidence-package.json"):
        self.kernel.storage.export(filepath)
