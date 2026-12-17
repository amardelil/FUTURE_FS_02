# 0008 Invite tokens and email delivery

Status: Accepted

## Context
Teammates join by link. The link is a credential, and a free-tier project may have no email provider.

## Decision
- The token is 32 random bytes. Only its SHA-256 hash is stored, so a database leak cannot be turned into working links. A fast hash is correct here because the token is high-entropy, unlike a password.
- Acceptance is one atomic update (`findOneAndUpdate` on pending, unexpired, unused). Two clicks cannot both succeed.
- Invalid, expired, revoked, and used links return the same 404, so the response reveals nothing.
- Resending rotates the token. The old link dies immediately. The raw token is shown only once, in the API response that creates it.
- The link uses the URL fragment (`/#/invite/<token>`), which browsers never send to the server, so it stays out of request logs.
- Email goes through one `sendEmail` function with `EMAIL_PROVIDER` (`none` or `brevo`). With `none`, the inviter copies the link. Adding another provider means one more branch.
- One email is one account, in one organization.

## Consequences
Works with zero setup. If email fails, the invite still exists and the link can be shared.

## Alternatives considered
- Store the raw token: simpler, but a leak exposes every pending invite.
- Require an email provider: breaks the zero-budget goal.