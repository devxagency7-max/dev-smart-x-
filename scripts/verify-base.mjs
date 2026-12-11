/**
 * Checks whether this working copy was in sync with the GitHub repository
 * BEFORE the admin rebuild, by separating two kinds of difference:
 *
 *   EXPECTED  — files the rebuild touched
 *   UNEXPECTED — anything else that differs, i.e. local work that was never
 *                pushed, or files added/removed outside the rebuild
 *
 *   node scripts/verify-base.mjs <path-to-a-fresh-clone>
 *
 * Example:
 *   git clone https://github.com/devxagency7-max/dev-smart-x.git /c/repo-check
 *   node scripts/verify-base.mjs /c/repo-check
 *
 * Read-only: it never writes to either tree.
 */
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, relative, sep } from "node:path";

/** Files created or modified by the admin rebuild — differences here are expected. */
const TOUCHED = new Set(
  [
    "docs/ADMIN.md",
    "firestore.rules",
    "storage.rules",
    "scripts/deploy-rules.mjs",
    "scripts/lib/normalize-private-key.mjs",
    "scripts/manage-admin.mjs",
    "scripts/seed-cms.mjs",
    "scripts/verify-base.mjs",
    "src/app/[locale]/blog/[slug]/page.tsx",
    "src/app/[locale]/blog/page.tsx",
    "src/app/[locale]/contact/ContactClientPage.tsx",
    "src/app/[locale]/layout.tsx",
    "src/app/[locale]/products/page.tsx",
    "src/app/admin-theme.css",
    "src/app/admin/_components/AdminDashboard.tsx",
    "src/app/admin/_components/EntityTable.tsx",
    "src/app/admin/_components/ThemeToggle.tsx",
    "src/app/admin/_components/tabs/BlogTab.tsx",
    "src/app/admin/_components/tabs/ClientsTab.tsx",
    "src/app/admin/_components/tabs/ConfigTab.tsx",
    "src/app/admin/_components/tabs/LeadsTab.tsx",
    "src/app/admin/_components/tabs/OverviewTab.tsx",
    "src/app/admin/_components/tabs/ProductsTab.tsx",
    "src/app/admin/_components/tabs/ProjectsTab.tsx",
    "src/app/admin/_components/tabs/ServicesTab.tsx",
    "src/app/admin/_components/tabs/SettingsTab.tsx",
    "src/app/admin/_components/tabs/TeamTab.tsx",
    "src/app/admin/_components/tabs/TestimonialsTab.tsx",
    "src/app/admin/_components/types.ts",
    "src/app/admin/_components/ui.tsx",
    "src/app/admin/_components/upload.ts",
    "src/app/admin/layout.tsx",
    "src/app/admin/login/page.tsx",
    "src/app/admin/page.tsx",
    "src/app/api/admin/session/route.ts",
    "src/app/api/admin/upload-signature/route.ts",
    "src/app/api/leads/route.ts",
    "src/app/api/notify/route.ts",
    "src/app/api/reviews/route.ts",
    "src/app/api/upload/route.ts",
    "src/components/HomeLive.tsx",
    "src/components/MaintenanceScreen.tsx",
    "src/components/sections/ContactSection.tsx",
    "src/components/sections/TestimonialsSection.tsx",
    "src/lib/admin-auth.ts",
    "src/lib/admin-push.ts",
    "src/lib/admin-session-cookie.ts",
    "src/lib/audit-log.ts",
    "src/lib/blog-service.ts",
    "src/lib/cloudinary.ts",
    "src/lib/data-service.ts",
    "src/lib/firebase-admin.ts",
    "src/lib/normalize-private-key.ts",
    "src/lib/products-service.ts",
    "src/lib/rate-limit.ts",
    "src/lib/request-ip.ts",
    "src/lib/validation.ts",
    "src/proxy.ts",
  ].map((p) => p.split("/").join(sep))
);

const SKIP_DIRS = new Set(["node_modules", ".next", ".git", ".vercel", "out", "coverage"]);
const COMPARE_ROOTS = ["src", "scripts", "messages", "public"];
const COMPARE_FILES = [
  "package.json",
  "next.config.ts",
  "tsconfig.json",
  "postcss.config.mjs",
  "eslint.config.mjs",
  "firestore.rules",
  "storage.rules",
  "cors.json",
  "AGENTS.md",
  "CLAUDE.md",
  "README.md",
];

function walk(root, base = root, out = []) {
  if (!existsSync(root)) return out;
  for (const entry of readdirSync(root)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = join(root, entry);
    const stats = statSync(full);
    if (stats.isDirectory()) walk(full, base, out);
    else out.push(relative(base, full));
  }
  return out;
}

/** Hash with line endings normalized, so CRLF/LF churn is not reported as a change. */
function hash(path) {
  const text = readFileSync(path);
  const normalized = text.toString("utf8").replace(/\r\n/g, "\n");
  return createHash("sha1").update(normalized).digest("hex");
}

const clonePath = process.argv[2];
if (!clonePath || !existsSync(clonePath)) {
  console.error("\nUsage: node scripts/verify-base.mjs <path-to-a-fresh-clone>\n");
  console.error("  git clone <repo-url> /c/repo-check");
  console.error("  node scripts/verify-base.mjs /c/repo-check\n");
  process.exit(1);
}

const here = process.cwd();

function collect(base) {
  const files = new Set();
  for (const root of COMPARE_ROOTS) walk(join(base, root), base).forEach((f) => files.add(f));
  for (const file of COMPARE_FILES) if (existsSync(join(base, file))) files.add(file);
  return files;
}

const localFiles = collect(here);
const repoFiles = collect(clonePath);
const allFiles = new Set([...localFiles, ...repoFiles]);

const expected = [];
const unexpectedChanged = [];
const unexpectedOnlyLocal = [];
const unexpectedOnlyRepo = [];

for (const file of [...allFiles].sort()) {
  const inLocal = localFiles.has(file);
  const inRepo = repoFiles.has(file);
  const isTouched = TOUCHED.has(file);

  if (inLocal && inRepo) {
    if (hash(join(here, file)) === hash(join(clonePath, file))) continue;
    (isTouched ? expected : unexpectedChanged).push(file);
  } else if (inLocal) {
    (isTouched ? expected : unexpectedOnlyLocal).push(file);
  } else {
    unexpectedOnlyRepo.push(file);
  }
}

const show = (title, list) => {
  if (list.length === 0) return;
  console.log(`\n${title} (${list.length})`);
  for (const f of list) console.log(`  ${f.split(sep).join("/")}`);
};

console.log("\n" + "=".repeat(70));
console.log("  Comparing this working copy against the repository clone");
console.log("=".repeat(70));

console.log(`\nEXPECTED — changed by the admin rebuild: ${expected.length} file(s)`);

const problems =
  unexpectedChanged.length + unexpectedOnlyLocal.length + unexpectedOnlyRepo.length;

if (problems === 0) {
  console.log("\n✓ Nothing unexpected.");
  console.log("  Every other file is identical to the repository, so this working");
  console.log("  copy was in sync with the repo before the rebuild started.\n");
} else {
  console.log(`\n⚠ ${problems} file(s) differ OUTSIDE the rebuild — review these before pushing:`);
  show("  Modified locally but never pushed", unexpectedChanged);
  show("  Exist here but not in the repo", unexpectedOnlyLocal);
  show("  Exist in the repo but missing here", unexpectedOnlyRepo);
  console.log("");
}

process.exit(problems === 0 ? 0 : 2);
