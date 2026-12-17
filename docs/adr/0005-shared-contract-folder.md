# 0005 Shared contract folder

Status: Accepted

## Context
The UI must mirror server permissions. Duplicated definitions drift apart.

## Decision
A root `shared/` folder holds the role and permission map (and later, shared schemas and enums). Server and client import it by relative path through one thin re-export file each (`server/src/permissions.ts`, `src/lib/permissions.ts`). The server bundle inlines it. The server stays the authority; the UI copy only hides or shows controls.

## Consequences
One source of truth, and no alias configuration to break the Vite, esbuild, or Vercel builds. Shared code must stay free of Node and browser APIs.

## Alternatives considered
- Path aliases in Vite, tsconfig, and esbuild: three places to keep in sync.
- npm workspaces or a published package: more tooling than a solo project needs.
- Duplicated types: drift is certain.