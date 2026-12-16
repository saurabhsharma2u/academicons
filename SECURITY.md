# Security Policy

## Supported versions

Security fixes are applied to the latest published `scholaricons` release and
the `master` branch.

## Reporting a vulnerability

Please report security issues **privately** using GitHub's
[private vulnerability reporting](https://github.com/saurabhsharma2u/scholaricons/security/advisories/new)
(the repository's **Security → Report a vulnerability** form). Do not open a
public issue for an unfixed vulnerability.

Include:

- the affected version, commit, or URL;
- a description of the impact and how it could be exploited;
- minimal reproduction steps or a proof of concept;
- any suggested fix or mitigation.

You should receive an acknowledgement within 7 days. Please allow time for a
fix and coordinated disclosure before publishing details.

## Scope

In scope:

- the published `scholaricons` npm package (CSS, fonts, SVGs);
- the build and verification scripts in `scripts/`;
- GitHub Actions workflows (`.github/workflows/`) and release publishing;
- the GitHub Pages site in `docs/`.

Out of scope: vulnerabilities that require the attacker to already control a
maintainer account, a package registry, or the local machine running the build.

## Supply-chain hardening

- Dependencies are installed from a frozen lockfile with build scripts
  allowlisted in `pnpm-workspace.yaml`; vulnerable transitive packages are
  pinned to patched versions and checked with `pnpm audit`.
- Python verification dependencies in `requirements.txt` are pinned.
- GitHub Actions are pinned to full commit SHAs and jobs use least-privilege
  `GITHUB_TOKEN` permissions.
