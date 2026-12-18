# 0009 Leads and customers are separate entities

Status: Accepted

## Context
A lead is a possible sale. A customer is an ongoing relationship with contacts, tags, deals, and tasks. Their fields and lifecycles differ.

## Decision
- Separate collections. Conversion creates a Customer and keeps the Lead, marked `converted`, with a link in both directions. Nothing is deleted.
- Conversion is idempotent and race-safe: a unique partial index on `(organizationId, leadId)` guarantees one customer per lead, even if two requests collide.
- The lead's activities are relinked to the customer, so its timeline shows the whole story, including before it was a customer. Deleting a converted lead keeps those activities.
- `converted` is terminal for a lead and reachable only through conversion. Direct status edits to `converted` call the conversion service, so there is one code path.
- Customers use soft delete (`deletedAt`). Every customer query goes through one `visible()` filter.
- `owner` means the assigned user. Rep scoping is applied last in every filter, so a query parameter can never widen it.
- A migration creates customers for leads that were already converted.

## Consequences
Two lists to maintain, but each has the right fields. History survives deletes and conversions.

## Alternatives considered
- One collection with a type flag: mixes two lifecycles and makes conversion a mutation that loses history.
- Delete the lead on conversion: loses the sales history.