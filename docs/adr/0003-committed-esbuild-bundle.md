# 0003 Committed esbuild bundle for Vercel

Status: Accepted

## Context
Vercel Services runs the server entrypoint without `node_modules`. Compiled output failed with `Cannot find module 'cors'`, and Vercel checks that the entrypoint file exists before it builds.

## Decision
Bundle the server and all its packages into one CommonJS file (`server/dist/app.js`) with esbuild, and commit it with `git add -f`. CI rebuilds the bundle and fails if the committed file differs from the source.

## Consequences
A generated file lives in git, so diffs are noisy. The risk of deploying a stale bundle is removed by the CI drift check. Cold starts are fast because it is a single file.

## Alternatives considered
- `packages: external` plus `node_modules`: crashed at runtime.
- Letting Vercel compile TypeScript: rejected by the entrypoint check.