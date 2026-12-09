# Private Worker preflight report

The manual preflight uses only Cloudflare GET requests and local dry-run builds.
It never deploys. Its normal output retains all existing blockers; it cannot
verify secret values, complete deployment settings or preservation.

Actions logs are public for this repository. To obtain the optional private
report, generate an RSA key pair in a private location outside the repository,
keep the private key confidential, and provide the base64-encoded public PEM
as `report_public_key` when dispatching the workflow:

```sh
umask 077
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out private.pem
openssl pkey -in private.pem -pubout -out public.pem
base64 -w 0 public.pem
```

In a private terminal, extract the `ENCRYPTED_PRIVATE_REPORT` value from the
run log, base64-decode it and decrypt with the matching private key using RSA
OAEP with SHA-256 for both OAEP and MGF1. Do not post the decrypted report,
live code, settings or credentials to public logs or a pull request.

The report contains the active version, a known `usage_model` value or an
absent/null/other classification, and a code comparison classification. Exact
matches are byte comparisons. A `normalized_*` result compares the outputs of
the same esbuild syntax transform after removing comments; it is not proof of
identical original source or a complete semantic equivalence check. In
particular, `normalized_different` does not distinguish source changes from
other bundling differences. `unavailable` is a blocker.

The preflight expects the established Jotform, GA4 and Durable Object
bindings plus the Stripe verifier's `STRIPE_RESTRICTED_API_KEY` secret and four
plain-text runtime variables. It checks binding presence/type and requires
the production booleans and account-ID format, but it never prints runtime
values or reads secret values. This does not prove the restricted key belongs
to the configured Stripe account, has the required least-privilege scopes,
or is the correct live-mode key; those require private owner verification.
Missing Stripe bindings block release. Do not use a temporary diagnostic
route to replace this preservation procedure.

Even a match does not clear deployment. Privately verify the live settings,
routes, Durable Object namespace and migration, secret binding preservation,
and rollback plan immediately before any separately authorised deployment.
The pinned Wrangler configuration defaults to replacing dashboard-managed
plain-text variables with those in `wrangler.toml`; a variable sharing a
secret's name can replace that secret. A matching binding name does not prove
the secret value, namespace identity, or preservation of other settings.

The additional `ENCRYPTED_PRESERVATION_REPORT` is an authenticated
AES-256-GCM envelope whose random key is encrypted with the same RSA public key
using OAEP SHA-256. It contains the private byte diff and configuration
evidence. Never print its plaintext in Actions logs or commit it. The probe
reads only one page of its listed collections and records failed requests;
neither missing responses nor a truncated collection establish absence. It
does not request zone routes: a prior route-list request returned HTTP 403, so
use the existing owner-supplied dashboard screenshots for visible routes and
do not infer that unseen route entries are absent. The preservation report is
evidence for manual review, not a deployment gate.
See `cloudflare-worker-deployment-preparation.md` for the deployment and
rollback review.

To decrypt it locally, put only the base64 value after
`ENCRYPTED_PRESERVATION_REPORT:` in `report.b64` in the same private directory
as `private.pem`, then run this there:

```sh
umask 077
node <<'NODE'
const fs = require('node:fs'), crypto = require('node:crypto');
const e = JSON.parse(Buffer.from(fs.readFileSync('report.b64', 'utf8').trim(), 'base64'));
const key = crypto.privateDecrypt({
  key: fs.readFileSync('private.pem'), oaepHash: 'sha256',
  padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
}, Buffer.from(e.key, 'base64'));
const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(e.iv, 'base64'));
decipher.setAuthTag(Buffer.from(e.tag, 'base64'));
fs.writeFileSync('report.json',
  Buffer.concat([decipher.update(Buffer.from(e.ciphertext, 'base64')), decipher.final()]),
  { mode: 0o600 });
NODE
```

Treat the decrypted report as sensitive: it contains source differences and
configuration, and may contain private metadata. Review it only in a private
environment; securely dispose of the key and plaintext when no longer needed.
