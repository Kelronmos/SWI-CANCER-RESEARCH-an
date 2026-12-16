# SWI Cancer Research

Structured Workflow Intelligence (SWI) research-support prototype for cancer literature discovery, public-data metadata exploration, evidence traceability, hypothesis management, contradiction tracking and research governance.

> **Scope boundary:** This is not a diagnostic, prescribing or treatment-authorization system. It does not establish clinical efficacy, validate a cure, or replace qualified researchers, treating clinicians, ethics committees or regulators. Software gate completion is not clinical authorization.

## Requirements

- Node.js 20 or later
- npm
- Python 3.10+ for the auxiliary SWI evidence-kernel scripts

## Run locally

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` and supply only the API credentials required for local development. Never commit `.env.local`.
3. Start development: `npm run dev`
4. Run checks: `npm test` and `npm run lint`
5. Build production artifacts: `npm run build`
6. Start the compiled server: `npm start`

`npm start` builds first and then runs the compiled `dist-server/server.mjs`; it does not ask Node 20 to execute raw TypeScript.

## Evidence and seed-data status

- Curated seed records are illustrative research examples. Their provenance, methodology, reproducibility, limitations and conflict-of-interest review flags remain false until supporting source documents and independent checks are attached.
- User-submitted records are unverified submissions; an `OPEN` access label alone does not prove a licence or data-use permission.
- API-returned metadata identifies a source response; it does not verify the underlying scientific claims or full-text methodology.
- `evidence-package.json` is a synthetic software demonstration. It is not scientific evidence, a clinical result, or proof of a cure.
- Hashes establish integrity relative to the bytes hashed; they do not establish scientific truth.

## Licensing scope

The repository Apache-2.0 licence does not establish
ownership or relicensing authority over every existing file.
Unreviewed legacy and third-party material must not be
assumed to be covered. See
[Repository Licensing Scope](docs/LICENSING_SCOPE.md)
and [NOTICE](NOTICE) for applicable limitations.

## Governance invariants

`DATA != EVIDENCE != ADMISSION != AUTHORIZATION != ACTION`

`UNKNOWN != FALSE`

`OBSERVATION != CAUSATION`

`COMPUTATIONAL RESULT != EXPERIMENTAL RESULT != CLINICAL BENEFIT`

No actor, including a human authority represented in this application, can use this software to authorize patient treatment. Clinical decisions remain with qualified treating professionals and applicable institutional and regulatory authorities.

## Documentation

See [`docs/PROGRAMME_BLUEPRINT.md`](docs/PROGRAMME_BLUEPRINT.md) for the programme blueprint.
