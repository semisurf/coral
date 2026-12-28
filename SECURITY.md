# Security Policy

## Supported Versions

Coral is in early development. Only the latest commit on `main` receives security fixes.

## Reporting a Vulnerability

Do not open a public issue for a security problem.

Report it privately in one of two ways:

- GitHub: open the repository's **Security** tab and choose **Report a vulnerability** (https://github.com/semisurf/coral/security/advisories/new).
- Email: hrudu.shibu@semisurf.com

Include:

- A description of the issue and its impact.
- Steps to reproduce, or a proof of concept.
- The affected commit, version or file.

You can expect an acknowledgement within 7 days. We will keep you updated on the fix and credit you in the changelog if you want.

## Scope

In scope:

- The web application and game code in this repository.
- Validation of human and agent actions.
- Handling of credentials, API keys and agent permissions.

Out of scope:

- Vulnerabilities in third-party dependencies with no effect on Coral. Report those upstream.
- Issues that require a modified or compromised local environment.

## Secrets

Never commit credentials. Keep them in `.env.local`, which git ignores. If you find a leaked secret in the history, report it using the process above.
