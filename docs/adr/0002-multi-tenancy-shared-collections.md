# 0002 Multi-tenancy with shared collections

Status: Accepted

## Context
Many organizations use one deployment. The free Atlas tier limits databases and collections, and serverless functions pay a cost for every extra connection.

## Decision
One database. Every tenant record carries `organizationId`. Every compound index starts with `organizationId`. All reads and writes go through a tenant-scoped repository helper, so a query without a tenant is hard to write. Isolation is proven by tests that run against every repository.

## Consequences
A bug can leak data across tenants. This risk is reduced by the single helper and by isolation tests, not by trust. Large tenants can be moved out later because every record already has a tenant key.

## Alternatives considered
- Database per tenant: strongest isolation, but it hits free-tier limits, makes migrations N times harder, and opens one connection per tenant.
- Collection per tenant: the same limits, plus index sprawl.