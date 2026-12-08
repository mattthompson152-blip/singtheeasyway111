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

Even a match does not clear deployment. Privately verify the live settings,
routes, Durable Object namespace and migration, secret binding preservation,
and rollback plan immediately before any separately authorised deployment.
The pinned Wrangler configuration defaults to replacing dashboard-managed
plain-text variables with those in `wrangler.toml`; a variable sharing a
secret's name can replace that secret. A matching binding name does not prove
the secret value, namespace identity, or preservation of other settings.
