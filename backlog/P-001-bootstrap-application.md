# P-001 — Bootstrap the Expo application and quality foundation

**Status:** Done  
**Depends on:** None  
**Enables:** P-002, P-003, P-004, P-005, P-006

## Outcome

Establish a maintainable React Native, Expo, and strict TypeScript application that can be developed on Windows, exercised on a physical iPhone, and extended without weakening the project quality gates.

## Scope

- Initialize the application with the current stable Expo SDK and Expo Router.
- Establish the proposed source layout and platform-independent domain boundary.
- Configure strict TypeScript, linting, formatting, Jest, and React Native Testing Library.
- Define repeatable development, test, and build commands and safe environment/config handling.
- Add the minimum app shell and navigation destinations needed by later parent tickets.

## Acceptance criteria

- The app starts successfully through the documented Windows development workflow.
- Type checking, linting, formatting checks, and a baseline automated test run successfully.
- Navigation has stable routes for timer/home, configuration, and presets (history removed by P-011-02).
- No credentials, certificates, provisioning profiles, or machine-specific secrets are committed.
- Setup and verification instructions are documented for future contributors.

## Verification

- Run all configured quality commands from a clean dependency install.
- Start Metro and confirm that the app shell loads on a supported development target.
- Review the repository for accidentally tracked secrets or generated credentials.

Completed 2026-10-26 with Expo SDK 58. Automated tests, strict TypeScript, ESLint, Prettier, Expo Doctor, Metro startup, and a production-style web export all pass. Physical iPhone validation remains part of P-009, when device-specific behavior exists to exercise.

## Child-ticket themes for the next iteration

- Expo project initialization and dependency policy.
- TypeScript and directory boundaries.
- Linting, formatting, and test harness.
- Router shell and placeholder routes.
- Contributor setup documentation.

## Risks and decisions

- Use `npx expo install` for Expo-managed packages to preserve SDK compatibility.
- Native dependencies should be batched deliberately because they require cloud builds and physical-device validation.
- Workspace initialization must be confirmed before running `create-expo-app` at the repository root.
