/**
 * DevSmartX — admin account management
 *
 *   node scripts/manage-admin.mjs list
 *   node scripts/manage-admin.mjs grant <email> [--password=...]
 *   node scripts/manage-admin.mjs revoke <email>
 *   node scripts/manage-admin.mjs reset-password <email>
 *
 * "grant" creates the account when it does not exist, generates a strong
 * password, and attaches the `admin: true` custom claim that firestore.rules
 * and the server-side session check both require.
 *
 * Needs FIREBASE_ADMIN_PROJECT_ID / _CLIENT_EMAIL / _PRIVATE_KEY (read from
 * .env.local automatically).
 */
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { normalizePrivateKey } from "./lib/normalize-private-key.mjs";

// ── Load .env.local without adding a dotenv dependency ──────────────────────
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
    if (process.env[key] !== undefined) continue;
    process.env[key] = value.replace(/^["']|["']$/g, "");
  }
}
loadEnvLocal();

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = normalizePrivateKey(process.env.FIREBASE_ADMIN_PRIVATE_KEY);

if (!projectId || !clientEmail || !privateKey) {
  console.error("✗ Missing FIREBASE_ADMIN_* service-account credentials in .env.local");
  process.exit(1);
}

initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
const auth = getAuth();

/** Readable but high-entropy password (~124 bits), no look-alike characters. */
function generatePassword(length = 20) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*";
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}

const [command, emailArg, ...rest] = process.argv.slice(2);
const passwordFlag = rest.find((a) => a.startsWith("--password="))?.split("=").slice(1).join("=");

async function findUser(email) {
  try {
    return await auth.getUserByEmail(email);
  } catch (error) {
    if (error.code === "auth/user-not-found") return null;
    throw error;
  }
}

async function list() {
  const { users } = await auth.listUsers(1000);
  if (users.length === 0) return console.log("No accounts exist in this Firebase project.");
  console.log("\nAccounts in this project:\n");
  for (const user of users) {
    const isAdmin = user.customClaims?.admin === true;
    console.log(
      `  ${isAdmin ? "[ADMIN]" : "[ user]"}  ${user.email || user.uid}` +
        `${user.disabled ? "  (disabled)" : ""}` +
        `${user.metadata.lastSignInTime ? `  last sign-in: ${user.metadata.lastSignInTime}` : "  never signed in"}`
    );
  }
  console.log("");
}

async function grant(email) {
  const password = passwordFlag || generatePassword();
  let user = await findUser(email);
  let created = false;

  if (user) {
    // Only reset the password when one was explicitly supplied.
    if (passwordFlag) await auth.updateUser(user.uid, { password });
  } else {
    user = await auth.createUser({ email, password, emailVerified: true });
    created = true;
  }

  await auth.setCustomUserClaims(user.uid, { ...(user.customClaims || {}), admin: true });
  // Force a fresh token so the new claim takes effect on the next sign-in.
  await auth.revokeRefreshTokens(user.uid);

  console.log("\n✓ Admin access granted\n");
  console.log(`  Email : ${email}`);
  if (created || passwordFlag) {
    console.log(`  Pass  : ${password}`);
    console.log("\n  Store this password in a manager now — it is not recoverable.");
  } else {
    console.log("  Pass  : (unchanged — the existing password still works)");
  }
  console.log(`  UID   : ${user.uid}\n`);
}

async function revoke(email) {
  const user = await findUser(email);
  if (!user) {
    console.error(`✗ No account found for ${email}`);
    process.exit(1);
  }
  const { admin: _dropped, ...keep } = user.customClaims || {};
  await auth.setCustomUserClaims(user.uid, keep);
  await auth.revokeRefreshTokens(user.uid);
  console.log(`✓ Admin access revoked for ${email} (sessions invalidated)`);
}

async function resetPassword(email) {
  const user = await findUser(email);
  if (!user) {
    console.error(`✗ No account found for ${email}`);
    process.exit(1);
  }
  const password = passwordFlag || generatePassword();
  await auth.updateUser(user.uid, { password });
  await auth.revokeRefreshTokens(user.uid);
  console.log("\n✓ Password reset\n");
  console.log(`  Email : ${email}`);
  console.log(`  Pass  : ${password}\n`);
}

const commands = {
  list: () => list(),
  grant: () => grant(emailArg),
  revoke: () => revoke(emailArg),
  "reset-password": () => resetPassword(emailArg),
};

if (!commands[command] || (command !== "list" && !emailArg)) {
  console.log(`
DevSmartX admin management

  node scripts/manage-admin.mjs list
  node scripts/manage-admin.mjs grant <email> [--password=...]
  node scripts/manage-admin.mjs revoke <email>
  node scripts/manage-admin.mjs reset-password <email> [--password=...]
`);
  process.exit(command ? 1 : 0);
}

commands[command]()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("✗ Failed:", error.message || error);
    process.exit(1);
  });
