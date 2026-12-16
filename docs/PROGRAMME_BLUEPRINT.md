# SWI Cancer Research — Programme Blueprint

Worked for 29s

16 December 2026 | 01:21 (UTC+2)

### SWI CANCER RESEARCH

### Global Cancer Intelligence & Discovery Programme

Founding organization: Trusts Motion Research architecture: Structured Workflow Intelligence (SWI) Scope: All cancers Scientific priority: Integrated discovery — prevention, detection, treatment, resistance and recurrence Implementation: Scientific research programme + operational software module

I would establish this as a new SWI research programme, with a strict separation between what has been discovered, what has been experimentally demonstrated and what is clinically established.

The ambition is significant:

> Build an independently auditable global cancer research infrastructure that connects existing scientific knowledge, identifies unanswered questions, develops testable hypotheses and helps qualified researchers discover better ways to prevent, detect and treat cancer.

This is not a claim that SWI has discovered a cure. It is the infrastructure through which discoveries could be investigated responsibly.

### 1\. Programme structure

### SWI CANCER RESEARCH

GLOBAL SCIENTIFIC EVIDENCE & DISCOVERY INFRASTRUCTURE

TRUSTS MOTION RESEARCH INITIATIVE

GLOBAL CANCER KNOWLEDGE

Research publications · Genomics · Proteomics · Pathology · Clinical trials · Population data

JOE

Human authority, permissions, research consent and governance.

ALITA

Computational safety, data integrity and technical boundaries.

SIX RESEARCH SYSTEMS

Evidence Registry

Cancer Atlas

Discovery Engine

Contradiction Engine

Trial Intelligence

Outcome Intelligence

CEK — EVIDENCE RECONCILIATION

Provenance · Contradictions · Reproducibility · Uncertainty

HUMAN-LED SCIENTIFIC VALIDATION

Independent review → Laboratory research → Ethical approval → Clinical investigation → Regulatory authorization

Firefly will provide communications and research visualization, not scientific approval or experimental authorization.

### Programme workstreams

| Workstream | Responsibility                  |
| ---------- | ------------------------------- |
| CR-01      | Cancer evidence and literature  |
| CR-02      | Genomics and molecular biology  |
| CR-03      | Proteomics and cellular systems |
| CR-04      | Prevention and early detection  |
| CR-05      | Treatment and drug discovery    |
| CR-06      | Resistance and recurrence       |
| CR-07      | Clinical outcomes and trials    |
| CR-08      | African cancer research         |
| CR-09      | Safety, ethics and governance   |

These workstreams are interconnected. For example, a discovery in genomics should be traceable to relevant protein expression, treatment response and clinical evidence where available.

### 2\. Trusted data-source register

This is the initial source register. It distinguishes public information, controlled research data and sources requiring institutional collaboration.

SOURCE REGISTER · CANDIDATE VERSION 0.1 · RELEASES AND LICENCES NOT VERIFIED IN THIS BUILD

| ID     | Institution / resource            | Research contribution                            | Access classification    |
| ------ | --------------------------------- | ------------------------------------------------ | ------------------------ |
| DS-001 | NCI Cancer Research Data Commons  | Integrated cancer datasets                       | Mixed                    |
| DS-002 | NCI Genomic Data Commons          | Genomics, mutations and clinical metadata        | Mixed                    |
| DS-003 | NCI Proteomic Data Commons        | Protein expression and proteomics                | Public                   |
| DS-004 | NCI Imaging Data Commons          | Radiology and pathology imaging                  | Public                   |
| DS-005 | TCGA                              | Molecular characterization of tumours            | Mixed                    |
| DS-006 | IARC Global Cancer Observatory    | Global incidence and mortality                   | Public                   |
| DS-007 | WHO                               | Classification, prevention and guidelines        | Public                   |
| DS-008 | NCBI PubMed / PMC                 | Scientific literature                            | Mixed                    |
| DS-009 | ClinicalTrials.gov                | Registered trials and results                    | Public                   |
| DS-010 | WHO ICTRP                         | International trial registry discovery           | Public search            |
| DS-011 | AFCRN                             | African cancer registry collaboration            | Partnership              |
| DS-012 | FDA Oncology Center of Excellence | Regulatory science and drug-development guidance | Public                   |
| DS-013 | EMA                               | European medicine evaluation                     | Public                   |
| DS-014 | NCBI GEO                          | Gene-expression research datasets                | Public / study-dependent |

### Institutional entry points (official URLs supplied; current terms and releases require verification)

NCI infrastructure

The source blueprint records the NCI Cancer Research Data Commons as an integrated infrastructure for genomic, proteomic, imaging, clinical and population-science resources. Any quantitative capacity statement and current service inventory must be rechecked against the official source before publication. CRDC +1

* [Cancer Research Data Commons](https://datacommons.cancer.gov/?utm_source=chatgpt.com)

* [Genomic Data Commons](https://portal.gdc.cancer.gov/?utm_source=chatgpt.com)

* [Proteomic Data Commons](https://proteomic.datacommons.cancer.gov/?utm_source=chatgpt.com)

* [Imaging Data Commons](https://imaging.datacommons.cancer.gov/?utm_source=chatgpt.com)

* [GDC API documentation](https://gdc.cancer.gov/developers/gdc-application-programming-interface-api?utm_source=chatgpt.com)

    Global cancer statistics

* [IARC Global Cancer Observatory](https://gco.iarc.who.int/?utm_source=chatgpt.com)

* [WHO cancer programme](https://www.who.int/health-topics/cancer?utm_source=chatgpt.com)

* [WHO ICD-11](https://icd.who.int/?utm_source=chatgpt.com)

    Scientific literature and trials

* [PubMed](https://pubmed.ncbi.nlm.nih.gov/?utm_source=chatgpt.com)

* [ClinicalTrials.gov](https://clinicaltrials.gov/?utm_source=chatgpt.com)

* [WHO ICTRP](https://trialsearch.who.int/?utm_source=chatgpt.com)

* [NCBI Gene Expression Omnibus](https://www.ncbi.nlm.nih.gov/geo/?utm_source=chatgpt.com)

    African and regulatory research

* [African Cancer Registry Network](https://afcrn.org/?utm_source=chatgpt.com)

* [FDA Oncology Center of Excellence](https://www.fda.gov/about-fda/oncology-center-excellence?utm_source=chatgpt.com)

* [European Medicines Agency](https://www.ema.europa.eu/?utm_source=chatgpt.com)

The GDC offers a documented REST API, including searching and retrieving research metadata. Some datasets require controlled access through dbGaP and institutional authorization. SWI must never treat the existence of an API as permission to retrieve restricted information. NCI Genomic Data Commons +2

WHO ICTRP also provides access to international trial registration information, but it is not itself a clinical trial registry. who.int +1

### Source admission rules

Every source must have:

* An identifiable institutional owner.

* An official URL or documented interface.

* A documented licence or data-use policy.

* An access classification.

* A last-verified date.

* A version or release identifier.

* A record of provenance and integrity checks.

* Known limitations and conflicts of interest.

A source can be institutionally trusted while a particular dataset remains unsuitable for a specific scientific question.

### 3\. SWI Cancer Evidence Schema

This is one of the most important parts of the programme.

We need a common evidence language that can connect different cancer datasets without confusing observations, interpretations and conclusions.

I propose the following primary record types.

| Record      | Purpose                                     |
| ----------- | ------------------------------------------- |
| SOURCE      | Identifies the originating institution      |
| DATASET     | Identifies a research dataset               |
| STUDY       | Records the study design and methodology    |
| COHORT      | Describes the studied population            |
| OBSERVATION | Records a measured or reported finding      |
| MECHANISM   | Records a proposed biological explanation   |
| HYPOTHESIS  | Records a testable scientific proposition   |
| EXPERIMENT  | Records validation methodology              |
| RESULT      | Records experimental outcomes               |
| TRIAL       | Records human clinical investigation        |
| SAFETY      | Records adverse effects and safety findings |
| REVIEW      | Records independent scientific assessment   |
| DECISION    | Records authorized research decisions       |

### Proposed machine-readable evidence object

```json

{
  "schema": "SWI-CANCER-EVIDENCE-0.1",
  "record_id": "SCR-EV-000001",
  "record_type": "OBSERVATION",
  "programme": "SWI-CANCER-RESEARCH",

  "source": {
    "institution": "NCI",
    "repository": "Genomic Data Commons",
    "source_identifier": "REQUIRED",
    "source_url": "REQUIRED",
    "release_version": "REQUIRED",
    "access_class": "OPEN",
    "licence_status": "UNVERIFIED"
  },

  "study": {
    "study_id": "REQUIRED",
    "design": "OBSERVATIONAL",
    "publication_id": null,
    "cohort_id": "REQUIRED",
    "cancer_type": "REQUIRED",
    "subtype": null,
    "population": null,
    "sample_size": null
  },

  "observation": {
    "biological_domain": "GENOMICS",
    "target": "UNSPECIFIED",
    "measurement": null,
    "measurement_unit": null,
    "effect_size": null,
    "confidence_interval": null,
    "comparator": null,
    "outcome": null
  },

  "evidence_quality": {
    "provenance_verified": false,
    "methodology_reviewed": false,
    "independently_reproduced": false,
    "limitations_documented": false,
    "conflicts_of_interest_reviewed": false
  },

  "governance": {
    "human_authority_required": true,
    "data_use_authorized": false,
    "patient_identifiable_data": false,
    "ethics_approval_required": false
  },

  "epistemic_status": "UNKNOWN",
  "clinical_efficacy_claim": false,

  "integrity": {
    "content_hash_algorithm": "SHA-256",
    "content_hash": null,
    "record_version": 1,
    "created_at": null,
    "updated_at": null
  }
}
```

This is a proposed schema, not a populated scientific result.

### Important schema rules

I would enforce these invariants:

```text
DATA != EVIDENCE
EVIDENCE != ADMISSION
ADMISSION != AUTHORIZATION
OBSERVATION != CAUSATION
CORRELATION != MECHANISM
MECHANISM != THERAPEUTIC EFFECT
COMPUTATIONAL RESULT != EXPERIMENTAL RESULT
EXPERIMENTAL RESULT != CLINICAL BENEFIT
CLINICAL BENEFIT != UNIVERSAL CURE

UNKNOWN != FALSE
MATCH != PERMIT != EXECUTE
TESTED != PROVEN
PROVEN != SEALED
SEALED != PRODUCTION_AUTHORIZED
```

For scientific interpretation, every claim must link to the exact evidence supporting it, including contradictory evidence.

A SHA-256 hash can establish that a stored record has not changed relative to a previously recorded hash. It cannot establish that the original research finding is true.

### Evidence confidence

I would not assign a single AI-generated score and call it scientific truth.

Instead, evidence assessment should preserve separate dimensions:

* Study design and internal validity.

* Sample representativeness.

* Measurement quality.

* Statistical uncertainty.

* Independent reproducibility.

* Biological plausibility.

* Clinical relevance.

* Bias and conflicts of interest.

For clinical evidence synthesis, we should use established methods such as GRADE where appropriate, and systematic review standards rather than inventing a competing universal scientific grading system.

### 4\. The nine SWI Cancer research gates

These gates govern the movement of scientific claims through the research process.

### Scientific admissibility and validation

Every gate produces PASS / PENDING / UNKNOWN / FAIL.

S1

SOURCE_AUTHENTICITY

Can we identify and verify the original source?

S2

DATA_INTEGRITY

Is the dataset complete, traceable and lawfully usable?

S3

BIOLOGICAL_PLAUSIBILITY

Is the proposed mechanism scientifically coherent?

S4

REPRODUCIBILITY

Can the finding be independently reproduced?

S5

EXPERIMENTAL_VALIDATION

Has the hypothesis been appropriately tested?

S6

SAFETY_AND_ETHICS

Are risks, consent and research approvals addressed?

S7

CLINICAL_EVIDENCE

Is patient benefit demonstrated by appropriate clinical evidence?

S8

INDEPENDENT_REVIEW

Have independent experts examined limitations and contradictions?

S9

REGULATORY_AUTHORIZATION

Have the appropriate regulators authorized the intended use?

### Gate precedence

I would retain the SWI precedence model:

* FAIL overrides other outcomes.

* UNKNOWN overrides PENDING and PASS.

* PENDING means a known outstanding requirement.

* PASS requires documented evidence.

However, there must be different gate profiles for different research activities.

For example:

* A literature review does not require clinical trial authorization.

* A public-data analysis does not automatically require patient-level consent, but must follow applicable data-use conditions.

* Human-subject research requires the appropriate ethical and legal approvals.

* Clinical treatment requires the applicable clinical and regulatory authorization.

This prevents the governance engine from confusing a scientific research permission with authorization to treat a person.

No AI system may autonomously move a research hypothesis into patient treatment.

### 5\. First scientific investigation: the integrated cancer map

The first scientific objective should be to build a global map of what is known, what is disputed and what remains unanswered.

I propose six interconnected research questions.

| Research ID | Question                                  | Main evidence                            |
| ----------- | ----------------------------------------- | ---------------------------------------- |
| RQ-001      | What initiates different cancers?         | Genomics, epidemiology                   |
| RQ-002      | What enables cancer cells to survive?     | Proteomics, metabolism                   |
| RQ-003      | How does cancer evade immune recognition? | Immunology, tumour microenvironment      |
| RQ-004      | What enables cancer to spread?            | Metastasis and pathology                 |
| RQ-005      | Why do treatments fail?                   | Treatment response and longitudinal data |
| RQ-006      | Why does cancer return?                   | Residual disease and recurrence          |

These are not six separate projects. They are six views of the same biological system.

### The discovery process

Example: investigating treatment resistance

Observation

A research cohort reports that a molecular feature is associated with treatment resistance.

Evidence reconciliation

SWI compares the finding with independent cohorts, other studies and contradictory results.

Hypothesis

Researchers formulate a testable explanation of how the molecular feature might contribute to resistance.

Validation

Qualified scientists test the proposed mechanism using appropriate research models.

Research outcome

The hypothesis is supported, rejected, modified or remains unresolved.

An important feature: SWI must preserve rejected hypotheses. Negative results are valuable because they prevent researchers from repeatedly investigating failed assumptions.

### 6\. Software implementation blueprint

I would build the software as a modular application, rather than one enormous AI model.

### Proposed repository structure

```text
SWI-CANCER-RESEARCH/
│
├── README.md
├── LICENSE
├── SECURITY.md
├── GOVERNANCE.md
│
├── docs/
│   ├── research-charter.md
│   ├── scientific-methodology.md
│   ├── data-governance.md
│   ├── evidence-policy.md
│   ├── ethics-policy.md
│   └── validation-gates.md
│
├── schemas/
│   ├── evidence.schema.json
│   ├── source.schema.json
│   ├── hypothesis.schema.json
│   ├── experiment.schema.json
│   ├── result.schema.json
│   └── trial.schema.json
│
├── source_registry/
│   ├── institutions.json
│   ├── datasets.json
│   └── access_policies.json
│
├── modules/
│   ├── evidence_registry/
│   ├── cancer_atlas/
│   ├── discovery_engine/
│   ├── contradiction_engine/
│   ├── trial_intelligence/
│   └── outcome_intelligence/
│
├── governance/
│   ├── joe/
│   ├── alita/
│   ├── cek/
│   └── firefly/
│
├── research/
│   ├── RQ-001/
│   ├── RQ-002/
│   ├── RQ-003/
│   ├── RQ-004/
│   ├── RQ-005/
│   └── RQ-006/
│
├── tests/
│   ├── schema/
│   ├── security/
│   ├── provenance/
│   ├── reproducibility/
│   └── governance/
│
└── reports/
    ├── source_audit/
    ├── evidence_reviews/
    └── research_findings/
```

### Technical architecture

| Layer                    | Proposed technology                 |
| ------------------------ | ----------------------------------- |
| User interface           | React + TypeScript                  |
| Backend                  | Python + FastAPI                    |
| Research database        | PostgreSQL                          |
| Scientific search        | OpenSearch                          |
| Biological relationships | Graph database                      |
| Data validation          | JSON Schema + Pydantic              |
| Scientific analysis      | Python, R, Bioconductor             |
| Reproducibility          | Versioned workflows and containers  |
| Evidence integrity       | SHA-256 + append-only audit records |
| Identity and permissions | Role-based access control           |
| Visualization            | Interactive research dashboards     |

These are proposed technologies, not a declaration that the software already exists.

### Six software interfaces

![DataHealth - Preserving Clinical Research Data | DataHealth](https://images.openai.com/static-rsc-4/s_zWlStD8qeHBFIDCVnYsQxFZiA2G2dbw0Htu_pX_d9amR3_XwPGbPhDMNZmSPMRR4_5OfK0DZwQG7m_hzLzzbFmm66iAveZVUMGya7m2x6XTD1D80_7_Q_XsFLEGn-7ubKQArHd5rT-EU0JNmyBRffkJf8NCsS8vygEth0NXjiJS20ZjjA6w-GiEAvhA9HE?purpose=fullsize)

01\. Evidence Registry

Search institutions, datasets, publications, evidence records and provenance.

![\[GSOC 2023\] Work Submission - cBioPortal - Mutation Plot Diagram on Study View · GitHub](https://images.openai.com/static-rsc-4/J-_H6OYynQxkzq9aL1jFoMy3pHW2hJraoGPHUjTl21tAPOvhGjCdbEgeZZ0ez31KrxvQdNc6nLrV-JwHdi-T2oQbG7sy46KzwTu1B-4usZH7Wi1TQMZ8kKTPEFZjci-th8uDfc6Hf1R75oGE4vkS6vpKLFwZg8qLnObA9NY4lwjJZitI_om0wBkLnxJeyTs9?purpose=fullsize)

02\. Cancer Atlas

Explore cancer types, molecular characteristics, pathways and biological relationships.

![Platform – The Engine of Discovery | Nexyra](https://images.openai.com/static-rsc-4/21myP7N81Rc6rv9pH1QCL5nb_r3oj-fEQQYyUtKNECyBILS1OlqzkbJJRauU46mzbBMmmVWKHBwov2lBmLiiaNo-Sq8EjbSX-HTXIiq4WZOJ9dlDGgzgJ9nigoWGIQ8tKCPcuhMa1P2eQd7PoyHvk5lfAlguahlJ_Z8s7AVKZ-GSHg_Xu_J955qPcNcfh8C3?purpose=fullsize)

03\. Discovery Engine

Develop testable hypotheses from integrated research evidence.

![Using AI To Make Scientific Research More Reliable | Paperspace Blog](https://images.openai.com/static-rsc-4/GpsxH9Sg4KpPi3vYAN8MsEaN8H03B2tNIwN0D-1JySQ8vUJz8rm_cv5QBdXVAu7fI_4Wyj8y-gsptDTzzUyh6wgQeDzaIkwUFy7dKjSWGnQmgbX-8Qafkx4lhy7IG7RB5ZeV6lHlz8uu_iayw2yKCtYV0o1kN_tYrmKwfot3CTMdsLg_F3aWtUx0xn85g5HV?purpose=fullsize)

04\. Contradiction Engine

Identify conflicting findings, methodological differences and missing evidence.

![Alex Bychkouski - Portfolio - Centralized Monitoring Dashboards](https://images.openai.com/static-rsc-4/zeiUnhO2WnIeynBo-Jl3986OAorEmBoSeBaxv7C5a_B-HhUHCS6gAIfmncj8njdnLjywtdOEdWIxjGfX09O-AEUhnnX0onNyNFIp-hp5DDr0mKyrwFI2uEfIBP7y1xZ5eDVPK6yKH0rz-jT50HSqtnNBV9EJ1KboRO0HOzm4UY36x96nbTRD3E0jdy9wsNqd?purpose=fullsize)

05\. Trial Intelligence

Track registered trials, recruitment information, interventions and published results.

![Oncology Browser Dashboard - Desktop UI by Will Taylor on Dribbble](https://images.openai.com/static-rsc-4/Og9hey9suPYnrfeh09H1EJpYVwOqhFJRKxCy7HBlKsHRdx5xpr0R1orxEcCxyN5Zzhrz0Y5wjynXXOOyZtRHR2sO5n-RkKv48Uml7IVGQqc7YhO_g42Jddyv1yvf9JAKpa-gcM_oEG1qqoACaRUvevSF2BcWPbzTH-ykDxRaqs1beS5ZxGNkN_MRytj0FoUT?purpose=fullsize)

06\. Outcome Intelligence

Analyze recurrence, survival, safety, treatment response and population differences.

### 7\. Initial API integration plan

The first software version should connect to existing research infrastructure, rather than attempt to copy enormous datasets.

| Integration        | First implementation                                         |
| ------------------ | ------------------------------------------------------------ |
| NCI GDC            | API search and metadata retrieval                            |
| NCI CRDC           | Dataset catalogue                                            |
| PubMed             | E-utilities literature search                                |
| ClinicalTrials.gov | Trial metadata API                                           |
| WHO ICTRP          | Registry discovery, subject to access terms                  |
| IARC               | Global cancer statistics import                              |
| AFCRN              | Institutional partnership and available registry information |
| FDA                | Regulatory guidance register                                 |

NCBI offers E-utilities for programmatic access to PubMed and other Entrez databases. NCBI The FDA's oncology research priorities also specifically include multiomic biomarkers, treatment resistance, imaging and AI-supported analysis, making these relevant research areas for SWI. FDA +1

Integration rule: metadata-first, minimum necessary data, source-preserving, permission-aware.

The first version must work even if one external institution is unavailable. An API outage must not silently convert missing information into a negative scientific finding.

### 8\. First 90-day delivery programme

These are proposed targets, dependent on available research capacity, institutional access and funding.

### SWI Cancer Research — delivery roadmap

* Days 1–30: Establish the foundation

    * Research charter and governance documentation.

    * Trusted source registry.

    * Evidence schema v0.1.

    * Nine-gate validation framework.

    * Literature and public-data discovery prototype.

    * Repository and automated tests.

    Deliverable: Foundation package

* Days 31–60: Build the intelligence system

    * Evidence Registry.

    * Cancer Atlas.

    * Initial API integrations.

    * Hypothesis record system.

    * Contradiction tracking.

    * Research dashboards.

    * Provenance and integrity audit.

    Deliverable: Research platform alpha

* Days 61–90: Conduct the first research cycle

    * Six research-question literature maps.

    * Cross-dataset analysis where data permits.

    * Independent validation design.

    * African cancer research opportunity assessment.

    * Initial research gap report.

    * External scientific review invitations.

    Deliverable: First research report

### Proposed initial acceptance criteria

| Test                   | Acceptance requirement                        |
| ---------------------- | --------------------------------------------- |
| Source provenance      | Every admitted record has traceable origin    |
| Schema validation      | All admitted records validate                 |
| Data permissions       | No unauthorized restricted-data retrieval     |
| Reproducibility        | Analysis configuration and versions preserved |
| Contradiction handling | Conflicting results remain visible            |
| Security               | Access controls and audit tests pass          |
| Governance             | No autonomous clinical authorization          |
| Reporting              | All claims trace to supporting evidence       |
| Failure handling       | UNKNOWN never silently becomes FALSE          |

No target for the number of discoveries or cures should be used as a performance measure. That would create pressure to manufacture positive findings.

### 9\. First deliverables to produce

I would formally track these as the initial programme outputs.

Programme delivery register

0/12 acknowledged

CR-D01

Research charter and founding mandate

CR-D02

Trusted institutional source register

CR-D03

SWI Cancer Evidence Schema v0.1

CR-D04

Nine-gate research governance specification

CR-D05

Public research API integration specification

CR-D06

Cancer Atlas data model

CR-D07

Six-question scientific research framework

CR-D08

Contradiction and reproducibility methodology

CR-D09

African cancer research collaboration proposal

CR-D10

Software architecture and implementation test plan

CR-D11

First 90-day research execution plan

CR-D12

Independent scientific review framework

 Copy delivery register

These checkboxes are a planning tracker, not evidence that the deliverables have been completed.

### 10\. Scientific and institutional collaboration

Trusts Motion should not present itself as a cancer-treatment institution or claim the authority of a medical research university.

I would position it as the founder of an independently governed research infrastructure initiative, seeking scientific, institutional and financial partners.

Potential collaboration targets:

* National Cancer Institute — data infrastructure and scientific collaboration.

* IARC — cancer surveillance and methodology.

* African Cancer Registry Network — African research capacity.

* University of Botswana — academic and research collaboration.

* Botswana health institutions — appropriate local research partnerships.

* International oncology laboratories — experimental validation.

* Independent biostatisticians and computational biologists — methodology and reproducibility.

The WHO and FDA resources provide useful starting points for designing clinical research governance, while actual human research must follow the relevant national ethics and regulatory requirements. who.int +2

### 11\. Founding principle

I would put this statement in the programme's research charter:

### THE SWI CANCER RESEARCH MANDATE

Cancer research should be governed by evidence, not institutional prestige, commercial pressure, assumptions or artificial intelligence.

We commit to:

* Making scientific evidence traceable.

* Preserving uncertainty and contradictory findings.

* Making research reproducible.

* Prioritizing human safety and dignity.

* Expanding African participation in global cancer research.

* Separating scientific discovery from clinical authorization.

* Making knowledge more accessible without compromising research participants.

Our objective is not to claim that we have cured cancer. It is to build the infrastructure, partnerships and scientific processes that can help humanity discover better ways to prevent and defeat it.

TRUSTS MOTION — SWI CANCER RESEARCH

Proof Before Power. Human Life Before Technology.

### My recommendation for the next execution step

Start with CR-D01 through CR-D05 before developing the AI discovery engine.

That gives us a governed, testable foundation. We should then build the first working software release around public research data and documented APIs.

I would also make the first scientific output a global cancer evidence-gap report, not an AI-generated cure proposal.

One final distinction: this programme is now defined as a blueprint in our work here. Its repository, integrations, partnerships, experiments and scientific findings remain to be built and independently verified.

The ambition is to contribute something valuable to cancer research, including research that may eventually save lives.


## Governance clarification (implementation amendment)

The nine software gates are evidence and workflow controls only. A PASS result, including a recorded JOE human-governance review, does not authorize patient treatment, prescribe care, or replace qualified treating clinicians, institutional ethics/governance bodies or applicable regulators. The software must always return treatment authorization as blocked/not authorizable by this system.


**Register status:** Institutional names and entry-point URLs are candidate discovery references. The current build has not independently verified the listed release identifiers, licence terms, access conditions or last-checked dates. The software source register marks these values as `UNVERIFIED` / `NOT_VERIFIED_IN_THIS_BUILD` until a source-specific verification receipt is attached.
