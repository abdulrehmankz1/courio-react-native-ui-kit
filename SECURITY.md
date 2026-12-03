# Security Policy

## Supported versions

| Version | Supported |
| --- | --- |
| 1.x | Yes |
| < 1.0 | No |

## Reporting a vulnerability

Do not open a public issue. Report privately through GitHub:

- GitHub [private vulnerability reporting](https://github.com/abdulrehmankz1/courio-react-native-ui-kit/security/advisories/new)

Include the affected version, steps to reproduce and the impact.

## Response times

- Acknowledgement within 3 business days.
- Initial assessment within 7 days.
- Fix or mitigation plan within 30 days for confirmed issues, with credit if you want it.

## Scope

Courio is a UI kit and demo app. It has no backend, and all data is fixture data.

- The PIN lock and biometric unlock are demo placeholders, not real security controls. Biometric unlock is simulated because `expo-local-authentication` is not installed, so it is offered only in demo mode.
- The demo OTP and PIN are public by design (see [docs/DEMO-NOTES.md](docs/DEMO-NOTES.md)). They work only in demo mode (development builds or `EXPO_PUBLIC_DEMO_MODE=1`), and the demo PIN never unlocks a PIN the user has set.
- On the web the PIN is kept in browser storage, which is not a secure enclave.
- In scope: vulnerabilities in the kit's own code, build scripts and workflows, and unsafe patterns that apps built on it would inherit.
- Out of scope: issues in third-party dependencies (report upstream; Dependabot tracks them), and findings that depend on the demo placeholders above.

Apps built on this kit are responsible for their own authentication, storage and backend security. See [docs/STORE-COMPLIANCE.md](docs/STORE-COMPLIANCE.md).
