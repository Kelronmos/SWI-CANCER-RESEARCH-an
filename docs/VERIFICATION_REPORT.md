# Build and review verification report

Date: 2026-12-16 (UTC+2)
Source: uploaded `swi-cancer-research-software (1).zip`

## Corrective changes

- GDC search now returns an empty result set on a no-match query instead of substituting unrelated projects; the API response and UI explain the no-match state.
- Clinical-treatment authorization is permanently non-authorizable by this software, including when all nine gates pass and JOE human review is recorded. The UI and gate profile now state this boundary.
- All six curated seed records have provenance, methodology, independent reproduction, limitations and conflict-of-interest review flags set to unverified. Their source licence and release identifiers are also marked unverified.
- User-submitted records no longer self-certify provenance or infer licence verification from an `OPEN` access class.
- Test fixture attribution no longer implies a medical credential.
- The SWI evidence-kernel input hash now hashes the task input; the generator template has the matching hash helper import.
- The checked-in evidence package was regenerated as a synthetic arithmetic demonstration with distinct input/output/receipt hashes and explicit non-scientific limitations.
- The original programme blueprint was moved from an oversized metadata string into `docs/PROGRAMME_BLUEPRINT.md`; `metadata.json` is concise and machine-readable.
- Production startup now builds and runs the compiled server rather than asking Node 20 to execute raw TypeScript. Launchers were updated to identify SWI Cancer Research.

## Checks completed

| Check | Result |
|---|---|
| Python unit test for evidence-package hashes | PASS (1 test) |
| Python syntax compilation | PASS |
| JSON parsing (`metadata.json`, `evidence-package.json`, `package.json`) | PASS |
| Evidence input, output and receipt hash consistency | PASS |
| TypeScript syntax transpilation | PASS (19 `.ts` / `.tsx` files, 0 syntax diagnostics) |
| Node syntax checks for build scripts | PASS |
| Credential-attribution scan for prior test attribution | No match |

## Checks not completed

- `npm install` did not complete in this environment (timed out). Dependencies are absent.
- `npm test` could not run because `tsx` is not installed.
- `tsc --noEmit` could not complete type checking because project dependencies and Node type declarations are absent. Reported errors are missing dependency/type declarations; this is not a successful type check.
- Frontend/server production build and live API integration tests were not run.
- Secret-pattern scan found no matching obvious private-key/token patterns; this is a lightweight pattern check, not a full secret-scanning audit.
- `git diff --cached --check` flagged pre-existing trailing whitespace and extra blank lines in imported source files. These were not mass-normalized to avoid broad unrelated formatting changes.

## Release status

`PROVEN=NOT_ESTABLISHED` · `SEALED=NO` · `PRODUCTION_AUTHORIZED=NO`

This revision is a corrected research-software prototype. It is not clinically validated, does not authorize treatment, and does not establish any cancer therapy or cure.
