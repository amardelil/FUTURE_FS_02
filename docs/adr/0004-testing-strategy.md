# 0004 Testing strategy

Status: Accepted

## Context
A multi-tenant app with roles fails in the worst way when authorization or tenant scoping breaks silently.

## Decision
- Unit tests: pure logic and services.
- Integration tests: Supertest against the real Express app and a real in-memory MongoDB, so queries and indexes are exercised.
- Mandatory suites: RBAC matrix and tenant isolation (a user of org A can never read or change org B's records), for every resource.
- E2E: a few Playwright tests for critical flows (Part 13).
- Coverage is reported on every run. The threshold only ratchets upward.

## Consequences
Slower than mocks, but the tests catch real query bugs. The first run downloads a MongoDB binary, which CI caches.

## Alternatives considered
- Mocking Mongoose: tests the mock, not the query.
- Jest: works, but needs extra TypeScript setup. Vitest is zero-config here.