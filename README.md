# Campus ClaimGuard (Secure Campus Lost-and-Found)

Full-stack campus lost-and-found tracking system with claim verification, built with Node.js, Express, HTML, CSS, and JavaScript.

## Features
- Browse and search reported lost/found items
- Submit item reports and claim requests
- Admin review/verification workflow for pending claims
- Automated unit and integration tests with coverage reporting

## Project Structure
- `src/` — Backend application and REST API routes
- `public/` — Frontend UI and client-side API integration
- `tests/` — Jest unit and integration test suites
- `.github/workflows/` — DevSecOps CI/CD pipeline (dependency audit, tests, coverage)

## Local Setup
1. Install dependencies:
   ```bash
   npm ci
2. Run tests and coverage:
   npm test
3. Run dependency security audit:
   npm audit --audit-level=high
4. Start the server:
   npm start
