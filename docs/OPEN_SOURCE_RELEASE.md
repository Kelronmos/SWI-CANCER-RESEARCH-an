# Open-Source Release Readiness

## Proposed licence structure
- Software: Apache-2.0, only for material whose rights holders
  have authority to license it.
- Original research documentation: consider CC BY 4.0 only after
  confirming rights and marking the covered material.
- Third-party datasets and publications: retain their own terms.
- SWI and Trusts Motion branding: not granted by the software licence.

## Mandatory checks
- Confirm copyright ownership or licensing authority.
- Review third-party assets and dependency licences.
- Preserve required copyright and attribution notices.
- Check for credentials, patient data and restricted datasets.
- Label synthetic examples.
- Validate citation metadata.
- Run npm ci, npm test, npm run lint and npm run build.
- Review CI permissions and third-party actions.
- Obtain maintainer approval.

## Status
This is a proposed open-source governance overlay.
It does not establish that the existing repository has passed
all tests or that every existing file is eligible for Apache-2.0.

## Licensing scope clarification

See [LICENSING_SCOPE.md](LICENSING_SCOPE.md).

The root LICENSE file does not independently establish
copyright ownership or licensing authority over every
existing repository file. Unreviewed legacy and third-party
material must not be assumed to be covered by Apache-2.0.

A completed file-level rights review is still required
before claiming that the entire repository is uniformly
licensed.
