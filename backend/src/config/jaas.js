
const fs = require("fs");
const path = require("path");

function getJaasConfig() {
  const appId = process.env.JAAS_APP_ID;
  const apiKeyId = process.env.JAAS_API_KEY_ID;
  const privateKeyPath = process.env.JAAS_PRIVATE_KEY_PATH;

  if (!appId || !apiKeyId || !privateKeyPath) {
    throw new Error("Missing JaaS environment configuration");
  }

  const resolvedPath = path.resolve(
    __dirname,
    "../../",
    privateKeyPath
  );

  if (!fs.existsSync(resolvedPath)) {
    throw new Error(`JaaS private key file not found: ${resolvedPath}`);
  }

  const privateKey = fs.readFileSync(resolvedPath, "utf8").trim();

  if (!privateKey.includes("-----BEGIN PRIVATE KEY-----")) {
    throw new Error("JaaS private key is not in valid PEM format");
  }

  return {
    appId,
    apiKeyId,
    privateKey,
    domain: "8x8.vc",
  };
}

module.exports = { getJaasConfig };
