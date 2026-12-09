#!/usr/bin/env bash
set -eu

baseline=e758f84645844c001d8241901be539baba2f26f7
ref="${1:-HEAD}"

git merge-base --is-ancestor "$baseline" "$ref"
if git diff --quiet "$baseline" "$ref" -- worker; then
  exit 0
fi

# These are the exact reviewed mapping and test blobs from PR #51.
if git diff --quiet "$baseline" "$ref" -- worker \
    ':(exclude)worker/src/config.js' ':(exclude)worker/test/worker.test.js' &&
  test "$(git rev-parse "$ref:worker/src/config.js")" = c917a7aa867f129e6668fe72b3d9794ed3751b61 &&
  test "$(git rev-parse "$ref:worker/test/worker.test.js")" = c749a96c1150e5aa8b3e586489599f2cf71147ce; then
  exit 0
fi

# This is the exact combined mapping, verifier and preservation diagnostic
# source set reviewed in PR #58. Every changed Worker path is pinned by blob and mode.
approved_verifier_file() {
  test "$(git ls-tree "$ref" -- "$1")" = "$(printf '100644 blob %s\t%s' "$2" "$1")"
}
if git diff --quiet "$baseline" "$ref" -- worker \
    ':(exclude)worker/CONFIG_PRESENCE_DIAGNOSTIC.md' \
    ':(exclude)worker/src/config.js' \
    ':(exclude)worker/src/dedupe.js' \
    ':(exclude)worker/src/index.js' \
    ':(exclude)worker/src/payment.js' \
    ':(exclude)worker/src/stripe.js' \
    ':(exclude)worker/test/helpers.js' \
    ':(exclude)worker/test/stripe.test.js' \
    ':(exclude)worker/test/worker.test.js' &&
  approved_verifier_file worker/CONFIG_PRESENCE_DIAGNOSTIC.md efb24a0df53d96709c2a5b2ffb58c2d97352a965 &&
  approved_verifier_file worker/src/config.js b01b9e96b18ea5531349fa7a2ff2eaee710b3a04 &&
  approved_verifier_file worker/src/dedupe.js 17af0bab39e38bb0a6ba7cb0e65a586d658efe1e &&
  approved_verifier_file worker/src/index.js fdc8414e1383d1971b58aa676c56727b7c88ef23 &&
  approved_verifier_file worker/src/payment.js f59d7409fe51cff4d33670e9be752c89e2218e93 &&
  approved_verifier_file worker/src/stripe.js 5e065a37b90a0b2c937b55c48fecdbde31271f8e &&
  approved_verifier_file worker/test/helpers.js 4324ab6ad59f5d079138f33c60c847a8fef59734 &&
  approved_verifier_file worker/test/stripe.test.js 4a544c6db0cb8981e36d1331fd7af8fd39fede4a &&
  approved_verifier_file worker/test/worker.test.js b34e028158279b2c3951c937e663042aa7b491a3; then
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
