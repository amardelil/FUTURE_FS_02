# 0006 Tenant bootstrap and expand-style migration

Status: Accepted

## Context
Existing users and records have no organization. Production must keep working during the change. Free Atlas and the in-memory test database do not give us reliable multi-document transactions.

## Decision
- Registration creates an Organization and its Owner. Without transactions, the service deletes the organization if saving the user fails (compensation).
- Migration 001 is additive and idempotent: it creates one organization per existing user (keyed by `createdBy`, so a crash and rerun cannot create duplicates) and stamps `organizationId` on their records. It never deletes anything.
- Rollout order: migrate, deploy, migrate again. The old code keeps working after the first run because nothing was removed. The second run stamps records created between the two steps.

## Consequences
Safe to rerun at any time. The old `owner` field stays until a later cleanup.

## Alternatives considered
- Transactions: unavailable in tests and unreliable on the free tier.
- Lazy per-request migration: hides the cost inside user requests and spreads the logic across the app.