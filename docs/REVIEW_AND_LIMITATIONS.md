# Review and limitations

## Corrective changes in this revision

1. GDC search no longer substitutes unrelated projects when the requested query has no matches.
2. Nine-gate completion and JOE sign-off cannot produce a patient-treatment authorization. The application reports that qualified treating clinicians, institutional governance and regulators retain authority.
3. Curated seed records no longer claim provenance, methodology review, independent reproduction, limitations review or conflict-of-interest review without attached verification.
4. User-submitted evidence no longer self-certifies provenance or treats an `OPEN` access class as proof of licence.
5. The test fixture attribution no longer implies a medical credential.
6. The checked-in evidence package is explicitly synthetic; input, output and receipt hashes are calculated from their declared canonical payloads.
7. The programme blueprint is preserved as documentation; `metadata.json` now contains concise machine-readable metadata.
8. The production start script builds and runs the compiled server instead of executing raw TypeScript directly under Node.

## Still not established

- No scientific finding or cancer treatment has been validated by this software.
- No institutional partnership, ethics approval, controlled-data access or regulatory authorization is implied.
- The full frontend, API, TypeScript and test suite must pass in a dependency-complete environment before a release claim.
- Seed scientific claims and source release/licence metadata still require item-by-item source verification.
- A successful hash check proves byte-level consistency only, not scientific validity.
