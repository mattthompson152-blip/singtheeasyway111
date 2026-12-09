# Temporary configuration-presence diagnostic

Preparation only. No merge, upload, deployment, diagnostic request, secret
change or production configuration change is authorised by this document.
This diagnostic does not fix conversions or establish their live correctness.

The temporary `POST /_diagnostics/config-presence` route requires the existing
`WEBHOOK_SECRET` in the `Authorization: Bearer` header. It returns only
`jotform_api_key_present`, `ga4_api_secret_present` and
`product_field_name_present`, with the same truthiness and trimmed field-name
checks as the existing `not_configured` guard. Unauthorised, wrong-method and
query-bearing requests return an empty 404. Responses are `no-store`; the
handler does not read a body, log the result, access a Durable Object or make
external calls. A missing `WEBHOOK_SECRET` prevents authentication; presence
does not establish that a credential is valid. Existing webhook handling is
unchanged. Remove this temporary route in a separately authorised follow-up.

## Prerequisites before any production change

- Obtain separate explicit approval for the exact source, upload, deployment,
  diagnostic request and eventual removal or rollback. Merge is separate.
- Review PR #50's preservation and rollback plan; it includes PR #49's work.
  Its current approved-source guard rejects this Worker change. Do not bypass
  it: review and separately authorise an exact source-guard update or another
  equivalently strict approved-source mechanism before proceeding. PR #51 is
  separate; do not combine payment repair with this diagnostic.
- Privately recheck the active production version and its full configuration,
  bindings, routes, custom domains, secret inheritance, Durable Object
  namespace identity and migration. Resolve the prior zone-route HTTP 403;
  absence of evidence is not evidence that no routes exist. Stop on drift or
  uncertainty. Record a retained, deployable rollback version and verify
  permissions for each separately authorised step.
- Using the pinned dependencies and reviewed source, repeat offline tests and
  the documented dry-run bundle comparison. A local match does not prove
  preservation. If an inactive version is separately authorised, compare its
  code, configuration and inheritance privately; do not invoke its version
  URL, which may have access to production resources.
- Confirm HTTPS and that proxies, request tracing, access logs and any client
  tool will not record the Authorization header, request body or response.
  Restrict the operator and response visibility. Do not put credentials in
  URLs, shell history, command arguments, Actions logs or tickets. If these
  controls cannot be confirmed, do not send the request.

## One-request procedure, only after separate approval

After the reviewed diagnostic version is authorised, deployed and confirmed
active with the correct production bindings, an authorised operator should
send **one** HTTPS POST to the exact route on the verified Worker origin, with
no query string and no body. Supply `Authorization: Bearer <WEBHOOK_SECRET>`
through a private client that does not persist or log the header; do not copy
the secret into chat. Do not send a booking webhook or reuse a submission.
Inspect the three booleans privately and share only those booleans. A 404 gives
no diagnostic information; do not guess that a particular value is missing.

The three flags describe that request's deployed version and environment at
that time, not necessarily the historical failed request. A true value only
means nonempty, not valid or usable. If all are true, the historical cause
remains unproven. Do not treat this route as proof of payment, GA4 delivery,
consent, attribution or exactly-once processing.

## Removal and rollback

After the one request, separately authorise removal of the route and tests and
the corresponding reviewed deployment, or a rollback if appropriate. Before
rollback recheck the recorded version and all routes, secret bindings,
settings and namespace; verify them again afterward. The previously observed
version `79ba520c-7c3a-4180-9f04-f9447f2c2830` is historical, not an
automatically approved rollback target. Rollback does not undo external
effects or Durable Object data changes and may restore older secret bindings.
Do not delete the Worker, remove its webhook or replay any submissions.
