from .hash import generate_hash

class EvidenceChain:
    def __init__(self, genesis_hash="0"*64):
        self.chain = [genesis_hash]

    def add_node(self, payload: dict) -> str:
        parent_hash = self.chain[-1]
        node = {
            "parent_hash": parent_hash,
            "payload": payload
        }
        new_hash = generate_hash(node)
        self.chain.append(new_hash)
        return new_hash

    def get_latest(self) -> str:
        return self.chain[-1]
