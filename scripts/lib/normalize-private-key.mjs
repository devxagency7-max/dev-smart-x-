/**
 * Mirrors src/lib/normalize-private-key.ts for the plain-Node scripts.
 *
 * .env files mangle PEM newlines (escaped, space-separated, or stripped), which
 * makes firebase-admin's cert() fail with "DECODER routines::unsupported".
 * This rebuilds a canonical PEM from any of those shapes.
 */

/** The two-character sequence backslash + "n", built explicitly so no
 *  escaping layer between here and the file on disk can collapse it. */
const ESCAPED_NEWLINE = String.fromCharCode(92) + "n";
const ESCAPED_CRLF = String.fromCharCode(92) + "r" + ESCAPED_NEWLINE;

export function normalizePrivateKey(raw) {
  if (!raw) return undefined;

  let key = raw.trim();
  if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) {
    key = key.slice(1, -1);
  }

  // Literal escapes must become real newlines before the base64 clean-up,
  // otherwise the stray "n" characters survive and corrupt the key.
  key = key.split(ESCAPED_CRLF).join("\n").split(ESCAPED_NEWLINE).join("\n");

  const header = key.match(/-----BEGIN ([A-Z ]+)-----/);
  const footer = key.match(/-----END ([A-Z ]+)-----/);
  if (!header || !footer) return key;

  const body = key
    .slice(key.indexOf(header[0]) + header[0].length, key.indexOf(footer[0]))
    .replace(/[^A-Za-z0-9+/=]/g, "");
  const wrapped = body.match(/.{1,64}/g)?.join("\n") ?? "";
  return `-----BEGIN ${header[1]}-----\n${wrapped}\n-----END ${footer[1]}-----\n`;
}
