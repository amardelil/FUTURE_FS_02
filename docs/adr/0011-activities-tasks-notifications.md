# 0011 Activities, tasks, and notifications

Status: Accepted

## Context
The product needs customer history (calls, notes, deal changes), assignable tasks with deadlines, and in-app alerts on serverless with no background process.

## Decision
- One `activities` collection is the timeline: manual entries (call, meeting, email, note) plus system events (deal created/moved/won/lost/reopened, task done). System events carry structured `meta` and render through translations.
- The old `/api/activities` list keeps returning only legacy lead event types.
- Tasks are separate from follow-ups. Tasks link to customer and/or deal, have due date, priority, and assignee (`owner`). Overdue is derived (`completedAt` null and `dueAt` past).
- Notifications are per-recipient rows with `kind`, `subject`, `actorName`. Assignment notifications are created when assignment happens. Overdue notifications are created lazily when the bell checks in, deduped by `dedupeKey` including due time. Rows expire after 90 days (TTL).
- Bell polls every 60 seconds while tab visible. Nobody is notified about their own actions.

## Consequences
No cron or websocket needed. Overdue alerts appear when someone opens the app.
