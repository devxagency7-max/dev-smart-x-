/**
 * Validates and (optionally) releases firestore.rules / storage.rules.
 *
 *   node scripts/deploy-rules.mjs            # compile + validate only
 *   node scripts/deploy-rules.mjs --release  # make the rules live
 *
 * ORDER MATTERS. The new rules close direct browser writes to `leads` and
 * `testimonials`, because submissions now go through /api/leads and
 * /api/reviews. Releasing them while the OLD front-end is still deployed would
 * break the live contact form. Deploy the application first, then release.
 */
import { readFileSync } from "node:fs";
import { initializeApp, cert, applicationDefault } from "firebase-admin/app";
import { normalizePrivateKey } from "./lib/normalize-private-key.mjs";

function loadEnvLocal() {
  let raw;
  try {
    raw = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
  } catch {
    return;
  }
  for (const line of raw.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!match) continue;
    const [, key, value] = match;
    if (process.env[key] === undefined) process.env[key] = value.replace(/^["']|["']$/g, "");
  }
}
loadEnvLocal();

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = normalizePrivateKey(process.env.FIREBASE_ADMIN_PRIVATE_KEY);

if (!projectId || !clientEmail || !privateKey) {
  console.error("✗ Missing FIREBASE_ADMIN_* credentials in .env.local");
  process.exit(1);
}

const app = initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
const shouldRelease = process.argv.includes("--release");

const TARGETS = [
  { file: "firestore.rules", release: "cloud.firestore", label: "Firestore" },
  { file: "storage.rules", release: "cloud.storage", label: "Storage" },
];

async function accessToken() {
  const token = await app.options.credential.getAccessToken();
  return token.access_token;
}

async function api(token, path, method, body) {
  const res = await fetch(`https://firebaserules.googleapis.com/v1/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = payload?.error?.message || `${res.status} ${res.statusText}`;
    throw new Error(message);
  }
  return payload;
}

/** Storage releases are keyed by bucket, e.g. cloud.storage/<bucket>. */
function releaseName(target) {
  if (target.release === "cloud.storage") {
    const bucket =
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || `${projectId}.firebasestorage.app`;
    return `cloud.storage/${bucket}`;
  }
  return target.release;
}

async function main() {
  const token = await accessToken();
  console.log(`\nProject: ${projectId}\n`);

  for (const target of TARGETS) {
    const content = readFileSync(new URL(`../${target.file}`, import.meta.url), "utf8");

    // Creating a ruleset compiles it; a syntax error fails here, before any
    // release, so this doubles as validation.
    const ruleset = await api(token, `projects/${projectId}/rulesets`, "POST", {
      source: { files: [{ name: target.file, content }] },
    });

    console.log(`✓ ${target.label} rules compiled (${ruleset.name.split("/").pop()})`);

    if (!shouldRelease) continue;

    const name = `projects/${projectId}/releases/${releaseName(target)}`;
    await api(token, name, "PATCH", {
      release: { name, rulesetName: ruleset.name },
    });
    console.log(`  → released live`);
  }

  if (!shouldRelease) {
    console.log("\nValidation only — nothing was released.");
    console.log("Deploy the app first, then re-run with --release.\n");
  } else {
    console.log("\n✓ Rules are live.\n");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n✗ Failed:", error.message || error);
    console.error("\nIf this is a permissions error, grant the service account the");
    console.error("'Firebase Rules Admin' role, or deploy with: firebase deploy --only firestore:rules,storage\n");
    process.exit(1);
  });
