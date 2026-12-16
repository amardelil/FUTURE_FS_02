# 0001 Layered backend architecture

Status: Accepted

## Context
Controllers query Mongoose directly, so HTTP handling, business rules, and data access are mixed. That is hard to unit test, and it makes it easy to forget a tenant filter.

## Decision
Every request flows one way:

    routes -> controllers -> services -> repositories -> models

- Routes: URL, middleware (auth, permission, validation). No logic.
- Controllers: read the request, call one service, shape the response. Never touch a model.
- Services: business rules (conversion, plan limits, audit). No `req`/`res`, so they are unit-testable.
- Repositories: the only layer that imports Mongoose models. Every tenant query goes through one shared scoped helper (Part 2).
- Models: schemas and indexes only.

Existing modules migrate when a part touches them. Until then they keep working unchanged.

## Consequences
More files. In return, rules are testable without HTTP, and tenant scoping lives in one place that tests can attack.

## Alternatives considered
- Keep fat controllers: fastest now, but the tenant filter would be repeated in every handler.
- NestJS: a framework rewrite, which is out of scope and unnecessary.