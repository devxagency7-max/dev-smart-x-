# DevSmartX Admin Console

Operations guide for the admin at `/admin`.

## How access works

Two layers, because a single client-side check was the old weak point:

1. **`src/proxy.ts`** — optimistic gate. If the `__session` cookie is absent, the
   request is redirected to `/admin/login` before the dashboard bundle is served.
   It never verifies the cookie; that would make every prefetch hit the network.
2. **`src/lib/admin-auth.ts`** — the real check. `requireAdminPage()` and
   `requireAdminApi()` verify the Firebase session cookie with the Admin SDK and
   require the `admin` custom claim.

Signing in with a valid Firebase account is **not** enough. The account must
carry `admin: true`, or appear in the `ADMIN_EMAILS` allowlist.

Login flow: Firebase email/password sign-in → force-refresh the ID token →
`POST /api/admin/session` exchanges it for an httpOnly session cookie (5 days).
Accounts without admin rights are rejected and signed back out.

## Managing admins

```bash
node scripts/manage-admin.mjs list
node scripts/manage-admin.mjs grant <email>                 # create if missing + set claim
node scripts/manage-admin.mjs grant <email> --password=...  # with a chosen password
node scripts/manage-admin.mjs revoke <email>                # drop the claim, kill sessions
node scripts/manage-admin.mjs reset-password <email>        # generate a new password
```

Granting or revoking revokes refresh tokens, so the change takes effect on the
next sign-in rather than whenever the old token happens to expire.

## Security rules

`firestore.rules` and `storage.rules` require `request.auth.token.admin == true`
for every write.

```bash
node scripts/deploy-rules.mjs            # compile + validate, nothing goes live
node scripts/deploy-rules.mjs --release  # publish
```

**Deploy the application before releasing the rules.** The new rules close
direct browser writes to `leads` and `testimonials` because submissions now go
through `/api/leads` and `/api/reviews`. Releasing them while the old front-end
is still live would break the public contact form.

## Seeding

```bash
node scripts/seed-cms.mjs
```

Idempotent. Migrates the previously hard-coded blog posts and products into
Firestore and backfills `status` / `notes` on existing leads. Existing documents
are left untouched.

## Public submission endpoints

| Route | Limit | Notes |
|---|---|---|
| `POST /api/leads` | 5 / IP / 10 min | zod-validated, honeypot, writes via Admin SDK, pushes to admin devices |
| `POST /api/reviews` | 3 / IP / hour | always lands `approved: false` |
| `POST /api/notify` | admin only | manual push trigger |
| `POST /api/admin/upload-signature` | admin only | mints a Cloudinary upload signature |
| `POST` / `DELETE /api/upload` | admin only | server-side upload, 10MB cap, type allowlist |

Rate limiting is per serverless instance (in-memory). Swap `src/lib/rate-limit.ts`
for Redis if you need a limit shared across instances.

## Media uploads

Uploads go browser → Cloudinary directly, signed by
`/api/admin/upload-signature`. The old unsigned upload preset was readable in the
client bundle, which let anyone upload into the account; it is no longer used.
Clearing a media field also deletes the asset from Cloudinary.

## Environment variables

Beyond the existing `NEXT_PUBLIC_FIREBASE_*`, `CLOUDINARY_*` and
`FIREBASE_ADMIN_*` values:

| Variable | Required | Purpose |
|---|---|---|
| `ADMIN_EMAILS` | no | Comma-separated bootstrap allowlist, used when an account has no claim yet |

> `FIREBASE_ADMIN_PRIVATE_KEY` is normalized by `src/lib/normalize-private-key.ts`,
> which repairs the escaped / flattened PEM newlines that `.env` files tend to
> produce. The key in `.env.local` was in exactly that broken state, which had
> been silently disabling push notifications.

## Maintenance mode

Appearance tab → "Maintenance mode". Visitors get a holding page; `/admin` keeps
working so the switch can always be turned back off.

## Local development without Firebase

With no `FIREBASE_ADMIN_*` credentials and `NODE_ENV !== "production"`, the
console falls back to a labelled local identity and reads data from
localStorage. This fallback is hard-disabled in production.
