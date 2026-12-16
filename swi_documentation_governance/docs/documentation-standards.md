# SWI Documentation Standards

As Structured Workflow Intelligence (SWI) scales to its full 46-stage architecture, maintaining rigorous, standardized documentation is critical. Every SWI repository must adhere to the following documentation requirements to ensure consistency, verifiability, and clarity.

## Required Documentation for Every Repository

Every SWI repository must contain, at a minimum, the following documentation components:

### 1. `README.md`
The root `README.md` must provide a high-level overview of the module.
- **Module Purpose**: What does this layer do?
- **Problem Solved**: Why is it necessary in the SWI stack?
- **Architecture Position**: Where does it sit in the stack?
- **Getting Started**: Basic setup and installation instructions.

### 2. Architecture Diagram (`docs/architecture.md` or embedded in README)
A clear visual or text-based representation of the module's internal architecture and its interactions with adjacent SWI layers. It must explicitly define:
- Input dependencies (What it consumes).
- Output artifacts (What it produces, e.g., evidence receipts).
- Core components (e.g., parsers, validators, engines).

### 3. API Documentation (`docs/api.md`)
Detailed specifications for all interfaces the module exposes to other SWI layers or external systems.
- Supported protocols and message formats.
- Expected inputs and data models.
- Returned outputs and evidence hashes.
- Error codes and failure states.

### 4. Security Model (`docs/security-model.md`)
A definition of the security and trust boundaries for the module.
- **Identity & Capability Requirements**: Who can interact with this module?
- **Data Integrity**: How is data verified?
- **Threat Model**: What attacks does this module defend against (e.g., replay attacks, compromised hardware)?
- **Failure Handling**: How does it fail safely?

### 5. Testing Guide (`docs/testing.md`)
Instructions on how to validate the module's correctness and integrity.
- **Simulation Tests**: Integration with the SWI Universal Simulation Environment (SUSE).
- **Security Tests**: Fault injection and red-team scenarios.
- **Mathematical Verification**: Validation of invariants and logic constraints.
- **Recovery Tests**: State reconstruction and rollback testing.

## Documentation Workflow
- Documentation must be updated in lockstep with code changes.
- Any change to the security model or API requires a formal proposal and approval in the `swi_documentation_governance` repository.
- Evidence structures must be thoroughly documented as they are immutable once deployed.
