# 0005 Shared contract folder

Status: Accepted (wired in Part 3)

## Context
The UI must mirror server permissions and validation. Duplicated types drift apart.

## Decision
A root `shared/` folder holds Zod schemas, role and permission maps, and enums. The frontend imports it through a Vite alias, and the server imports it through an esbuild alias, which inlines it into the bundle. The server remains the authority. The UI copy only hides or shows controls.

## Consequences
One source of truth. Shared code must stay free of Node and browser APIs.

## Alternatives considered
- npm workspaces or a published package: more tooling than a solo project needs.
- Duplicated types: drift is certain.
- Code generation from OpenAPI: used for documentation in Part 13, not for types.