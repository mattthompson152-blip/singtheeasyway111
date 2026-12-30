#!/usr/bin/env bash
set -eu

baseline=e758f84645844c001d8241901be539baba2f26f7
ref="${1:-HEAD}"

git merge-base --is-ancestor "$baseline" "$ref"
if git diff --quiet "$baseline" "$ref" -- worker; then
  exit 0
fi

approved_verifier_file() {
  test "$(git ls-tree "$ref" -- "$1")" = "$(printf '100644 blob %s\t%s' "$2" "$1")"
}

# These are the exact reviewed mapping and test blobs from PR #51.
if git diff --quiet "$baseline" "$ref" -- worker \
    ':(exclude)worker/src/config.js' ':(exclude)worker/test/worker.test.js' &&
  approved_verifier_file worker/src/config.js c917a7aa867f129e6668fe72b3d9794ed3751b61 &&
  approved_verifier_file worker/test/worker.test.js c749a96c1150e5aa8b3e586489599f2cf71147ce; then
  exit 0
fi

# This is the exact combined mapping, verifier, preservation diagnostic, and
# runtime configuration source set reviewed in PR #58 and its follow-up.
# Every changed Worker path is pinned by blob and mode.
# This is the Consultation-only GA4 event addition to the approved verifier.
# The event uses the existing Stripe verification and Durable Object fencing.
if git diff --quiet "$baseline" "$ref" -- worker \
    ':(exclude)worker/CONFIG_PRESENCE_DIAGNOSTIC.md' \
    ':(exclude)worker/src/config.js' \
    ':(exclude)worker/src/dedupe.js' \
    ':(exclude)worker/src/index.js' \
    ':(exclude)worker/src/payment.js' \
    ':(exclude)worker/src/stripe.js' \
    ':(exclude)worker/wrangler.toml' \
    ':(exclude)worker/test/helpers.js' \
    ':(exclude)worker/test/stripe.test.js' \
    ':(exclude)worker/test/worker.test.js' &&
  approved_verifier_file worker/CONFIG_PRESENCE_DIAGNOSTIC.md efb24a0df53d96709c2a5b2ffb58c2d97352a965 &&
  approved_verifier_file worker/src/config.js b01b9e96b18ea5531349fa7a2ff2eaee710b3a04 &&
  approved_verifier_file worker/src/dedupe.js 482ad3629dbcc7784aeb178553f1b0fb6357db70 &&
  approved_verifier_file worker/src/index.js d52c018f13ff3856deba16d938d0a90c6906f8c2 &&
  approved_verifier_file worker/src/payment.js f59d7409fe51cff4d33670e9be752c89e2218e93 &&
  approved_verifier_file worker/src/stripe.js 00f763e9c720513e683faeb03e45a67b349454ad &&
  approved_verifier_file worker/wrangler.toml 9c8436ca850e681cbe8661b41da4251c36920368 &&
  approved_verifier_file worker/test/helpers.js 4324ab6ad59f5d079138f33c60c847a8fef59734 &&
  approved_verifier_file worker/test/stripe.test.js bf5fa6de2e80ad5f596e7979f2985062781fbcab &&
  approved_verifier_file worker/test/worker.test.js 3773562317eb655e99fd2b36c4bbc476c6dd9d03; then
  exit 0
fi
if git diff --quiet "$baseline" "$ref" -- worker \
    ':(exclude)worker/CONFIG_PRESENCE_DIAGNOSTIC.md' \
    ':(exclude)worker/src/config.js' \
    ':(exclude)worker/src/dedupe.js' \
    ':(exclude)worker/src/index.js' \
    ':(exclude)worker/src/payment.js' \
    ':(exclude)worker/src/stripe.js' \
    ':(exclude)worker/wrangler.toml' \
    ':(exclude)worker/test/helpers.js' \
    ':(exclude)worker/test/stripe.test.js' \
    ':(exclude)worker/test/worker.test.js' &&
  approved_verifier_file worker/CONFIG_PRESENCE_DIAGNOSTIC.md efb24a0df53d96709c2a5b2ffb58c2d97352a965 &&
  approved_verifier_file worker/src/config.js b01b9e96b18ea5531349fa7a2ff2eaee710b3a04 &&
  approved_verifier_file worker/src/dedupe.js 17af0bab39e38bb0a6ba7cb0e65a586d658efe1e &&
  approved_verifier_file worker/src/index.js fdc8414e1383d1971b58aa676c56727b7c88ef23 &&
  approved_verifier_file worker/src/payment.js f59d7409fe51cff4d33670e9be752c89e2218e93 &&
  approved_verifier_file worker/src/stripe.js 00f763e9c720513e683faeb03e45a67b349454ad &&
  approved_verifier_file worker/wrangler.toml 9c8436ca850e681cbe8661b41da4251c36920368 &&
  approved_verifier_file worker/test/helpers.js 4324ab6ad59f5d079138f33c60c847a8fef59734 &&
  approved_verifier_file worker/test/stripe.test.js bf5fa6de2e80ad5f596e7979f2985062781fbcab &&
  approved_verifier_file worker/test/worker.test.js 7e86ffcb6fbbd070bb3ec48a6ed3d69724f0544a; then
  exit 0
fi

# This is the application-allowlist source set plus the Jotform optional-
# payment-status correction (payment.js, index.js, worker.test.js), with the unsafe npm deploy script removed. Every changed
# Worker path is pinned by blob and mode; any other change is rejected.
if git diff --quiet "$baseline" "$ref" -- worker \
    ':(exclude)worker/CONFIG_PRESENCE_DIAGNOSTIC.md' \
    ':(exclude)worker/package.json' \
    ':(exclude)worker/src/config.js' \
    ':(exclude)worker/src/dedupe.js' \
    ':(exclude)worker/src/index.js' \
    ':(exclude)worker/src/payment.js' \
    ':(exclude)worker/src/stripe.js' \
    ':(exclude)worker/test/client.test.js' \
    ':(exclude)worker/test/helpers.js' \
    ':(exclude)worker/test/stripe.test.js' \
    ':(exclude)worker/test/worker.test.js' \
    ':(exclude)worker/wrangler.toml' &&
  approved_verifier_file worker/CONFIG_PRESENCE_DIAGNOSTIC.md efb24a0df53d96709c2a5b2ffb58c2d97352a965 &&
  approved_verifier_file worker/package.json 81347979d764ad2fdc3a3690c2727adbc41cc1eb &&
  approved_verifier_file worker/src/config.js b01b9e96b18ea5531349fa7a2ff2eaee710b3a04 &&
  approved_verifier_file worker/src/dedupe.js 482ad3629dbcc7784aeb178553f1b0fb6357db70 &&
  approved_verifier_file worker/src/index.js 17d1df93cd5ea5af56e9a862786bd2dfe19d495b &&
  approved_verifier_file worker/src/payment.js 0042a611c5e66fea0645574627fa87cf842adbf2 &&
  approved_verifier_file worker/src/stripe.js b6d7afbc5fb6d76e1be6c2392d49105474ab2e7d &&
  approved_verifier_file worker/test/client.test.js 97569555804a2dfb7785090dcef8ce7de1a7851c &&
  approved_verifier_file worker/test/helpers.js 4324ab6ad59f5d079138f33c60c847a8fef59734 &&
  approved_verifier_file worker/test/stripe.test.js 885f2cd289775d450fa0884b95fecc53dd1159fb &&
  approved_verifier_file worker/test/worker.test.js a2520b5100536c351974e9b6880d52a1fda9c1ce &&
  approved_verifier_file worker/wrangler.toml af5ef7d533209641190faf5f76c527f891018381; then
  exit 0
fi

# This is the exact PR #73 diagnostic plus PR #77 Stripe application
# allowlist source set, with the unsafe npm deploy script removed. Every changed
# Worker path is pinned by blob and mode; any other change is rejected.
if git diff --quiet "$baseline" "$ref" -- worker \
    ':(exclude)worker/CONFIG_PRESENCE_DIAGNOSTIC.md' \
    ':(exclude)worker/package.json' \
    ':(exclude)worker/src/config.js' \
    ':(exclude)worker/src/dedupe.js' \
    ':(exclude)worker/src/index.js' \
    ':(exclude)worker/src/payment.js' \
    ':(exclude)worker/src/stripe.js' \
    ':(exclude)worker/test/client.test.js' \
    ':(exclude)worker/test/helpers.js' \
    ':(exclude)worker/test/stripe.test.js' \
    ':(exclude)worker/test/worker.test.js' \
    ':(exclude)worker/wrangler.toml' &&
  approved_verifier_file worker/CONFIG_PRESENCE_DIAGNOSTIC.md efb24a0df53d96709c2a5b2ffb58c2d97352a965 &&
  approved_verifier_file worker/package.json 81347979d764ad2fdc3a3690c2727adbc41cc1eb &&
  approved_verifier_file worker/src/config.js b01b9e96b18ea5531349fa7a2ff2eaee710b3a04 &&
  approved_verifier_file worker/src/dedupe.js 482ad3629dbcc7784aeb178553f1b0fb6357db70 &&
  approved_verifier_file worker/src/index.js d52c018f13ff3856deba16d938d0a90c6906f8c2 &&
  approved_verifier_file worker/src/payment.js f59d7409fe51cff4d33670e9be752c89e2218e93 &&
  approved_verifier_file worker/src/stripe.js b6d7afbc5fb6d76e1be6c2392d49105474ab2e7d &&
  approved_verifier_file worker/test/client.test.js 97569555804a2dfb7785090dcef8ce7de1a7851c &&
  approved_verifier_file worker/test/helpers.js 4324ab6ad59f5d079138f33c60c847a8fef59734 &&
  approved_verifier_file worker/test/stripe.test.js 885f2cd289775d450fa0884b95fecc53dd1159fb &&
  approved_verifier_file worker/test/worker.test.js 3773562317eb655e99fd2b36c4bbc476c6dd9d03 &&
  approved_verifier_file worker/wrangler.toml af5ef7d533209641190faf5f76c527f891018381; then
  exit 0
fi

# These are the exact reviewed configuration-presence diagnostic blobs.
git diff --quiet "$baseline" "$ref" -- worker \
  ':(exclude)worker/src/index.js' ':(exclude)worker/test/worker.test.js' \
  ':(exclude)worker/CONFIG_PRESENCE_DIAGNOSTIC.md'
approved_diagnostic_file() {
  test "$(git ls-tree "$ref" -- "$1")" = "$(printf '100644 blob %s\t%s' "$2" "$1")"
}
approved_diagnostic_file worker/src/index.js 77cb3e8bb142f915a2dde094283e95dbbf1213e4
approved_diagnostic_file worker/test/worker.test.js b3efd752fe042b20cac109b8ac151e3b54369d18
approved_diagnostic_file worker/CONFIG_PRESENCE_DIAGNOSTIC.md efb24a0df53d96709c2a5b2ffb58c2d97352a965
