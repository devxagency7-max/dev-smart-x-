/**
 * Normalizes a service-account private key pulled from an environment variable.
 *
 * PEM keys carry real newlines, which survive `.env` files badly: depending on
 * who pasted the value they arrive escaped (`\n`), space-separated, or stripped
 * entirely. `cert()` then fails with an opaque
 * "DECODER routines::unsupported" error. This restores a valid PEM from any of
 * those shapes.
 */

/** The two-character sequence backslash + "n", built explicitly so no
 *  escaping layer between here and the file on disk can collapse it. */
const ESCAPED_NEWLINE = String.fromCharCode(92) + "n";
const ESCAPED_CRLF = String.fromCharCode(92) + "r" + ESCAPED_NEWLINE;

export function normalizePrivateKey(raw: string | undefined): string | undefined {
  if (!raw) return undefined;

  let key = raw.trim();

  // Strip a matching pair of surrounding quotes.
  if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) {
    key = key.slice(1, -1);
  }

  // Turn literal "\n" / "\r\n" escapes into real newlines. This must happen
  // before the base64 clean-up below, otherwise the stray "n" characters would
  // be mistaken for key material.
  key = key.split(ESCAPED_CRLF).join("\n").split(ESCAPED_NEWLINE).join("\n");

  const header = key.match(/-----BEGIN ([A-Z ]+)-----/);
  const footer = key.match(/-----END ([A-Z ]+)-----/);
  if (!header || !footer) return key;

  // Rebuild the body as canonical 64-character base64 lines, dropping anything
  // outside the base64 alphabet. This repairs keys whose newlines were
  // flattened into spaces or removed outright.
  const body = key
    .slice(key.indexOf(header[0]) + header[0].length, key.indexOf(footer[0]))
    .replace(/[^A-Za-z0-9+/=]/g, "");

  const wrapped = body.match(/.{1,64}/g)?.join("\n") ?? "";
  return `-----BEGIN ${header[1]}-----\n${wrapped}\n-----END ${footer[1]}-----\n`;
}
