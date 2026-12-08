const fs = require("node:fs");
const esbuild = require("../../worker/node_modules/esbuild");

try {
  const input = JSON.parse(fs.readFileSync(0, "utf8"));
  const normalize = (code) => esbuild.transformSync(code, {
    loader: "js",
    format: "esm",
    target: "esnext",
    legalComments: "none",
    charset: "utf8",
    logLevel: "silent",
  }).code;
  const live = normalize(input.live);
  const baseline = live === normalize(input.baseline);
  const diagnostic = live === normalize(input.diagnostic);
  process.stdout.write(baseline && diagnostic ? "both" : baseline ? "baseline" : diagnostic ? "diagnostic" : "different");
} catch {
  process.exitCode = 1;
}
