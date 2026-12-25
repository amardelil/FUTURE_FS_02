# 0010 Deals and pipeline

Status: Accepted

## Context
Deals carry money, move between configurable stages, and are reordered by drag-and-drop. Floating-point money, fragile ordering, and broken stage changes are classic CRM bugs.

## Decision
- Money is stored as integer minor units (`valueMinor`). The API accepts and returns decimals with at most 2 places. Sums are exact, and totals are never mixed across currencies.
- Stages live on the Organization with stable keys (`stageKey`). Renaming never breaks deals. A stage with open deals cannot be removed (409). The stage list is replaced declaratively in one request.
- Won and Lost are a `status`, so history and reports don't depend on stage names. A Lost deal requires a reason. Reopening returns the deal to a stage.
- Order within a column uses a float `position`. A drop computes the midpoint between its neighbours, and if precision runs out the column is renumbered (rebalanced).
- The board loads a page of deals per column and shows the true count and totals from one aggregation, so it never loads every record.
- Reps see only deals assigned to them. Neighbour ids are looked up through that same scope.
- Deals use soft delete. A customer with open deals cannot be deleted.

## Consequences
Slightly more code than storing decimals, but no rounding errors and no order corruption.

## Alternatives considered
- Decimals or floats for money: rounding drift.
- Stage name as the key: renames break deals.
- Integer positions only: every drop would renumber a column.
- A drag-and-drop library: a dependency that we can avoid, and the native API is enough here.
