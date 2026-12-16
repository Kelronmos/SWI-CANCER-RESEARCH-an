class ExecutionContract:
    def __init__(self, purpose, input_data, expected_output=None):
        self.purpose = purpose
        self.input_data = input_data
        self.expected_output = expected_output
        self.verification_rule = "match"
