class GovernanceEngine:
    def evaluate(self, identity, contract):
        if identity and contract.purpose:
            return True
        return False
