#!/usr/bin/env bash
set -eu

baseline=e758f84645844c001d8241901be539baba2f26f7
ref="${1:-HEAD}"

git merge-base --is-ancestor "$baseline" "$ref"
if git diff --quiet "$baseline" "$ref" -- worker; then
  exit 0
fi

# These are the exact reviewed mapping and test blobs from PR #51.
git diff --quiet "$baseline" "$ref" -- worker \
  ':(exclude)worker/src/config.js' ':(exclude)worker/test/worker.test.js'
test "$(git rev-parse "$ref:worker/src/config.js")" = c917a7aa867f129e6668fe72b3d9794ed3751b61
test "$(git rev-parse "$ref:worker/test/worker.test.js")" = c749a96c1150e5aa8b3e586489599f2cf71147ce
