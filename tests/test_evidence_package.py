import hashlib
import json
import unittest
from pathlib import Path

class EvidencePackageTests(unittest.TestCase):
    def test_synthetic_package_hashes_match_declared_payloads(self):
        records = json.loads((Path(__file__).parents[1] / "evidence-package.json").read_text())
        record = records[0]
        digest = lambda value: hashlib.sha256(json.dumps(value, sort_keys=True).encode("utf-8")).hexdigest()
        self.assertEqual(record["evidence_class"], "SYNTHETIC_DEMONSTRATION")
        self.assertTrue(record["not_scientific_evidence"])
        self.assertEqual(record["input_hash"], digest(record["task_input"]))
        self.assertEqual(record["receipt_hash"], digest({"execution_id": record["execution_id"], "result": record["receipt"]["result"], "parent_hash": record["receipt"]["parent_hash"]}))
        self.assertEqual(record["output_hash"], record["proof_hash"])
        self.assertNotEqual(record["input_hash"], record["output_hash"])

if __name__ == "__main__":
    unittest.main()
