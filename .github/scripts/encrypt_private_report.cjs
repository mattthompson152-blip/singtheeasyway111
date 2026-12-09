const crypto = require("node:crypto");
const fs = require("node:fs");

try {
  const { publicKey, report } = JSON.parse(fs.readFileSync(0, "utf8"));
  const key = crypto.randomBytes(32);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(report), "utf8"), cipher.final()]);
  const wrapped = crypto.publicEncrypt({
    key: Buffer.from(publicKey, "base64"),
    oaepHash: "sha256",
    padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
  }, key);
  process.stdout.write(JSON.stringify({
    key: wrapped.toString("base64"),
    iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
    ciphertext: ciphertext.toString("base64"),
  }));
} catch {
  process.exitCode = 1;
}
