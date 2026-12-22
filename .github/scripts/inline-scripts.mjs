// Checks a page's inline scripts against the policy it was served with, and
// exits 1 naming each one an enforced policy would block.
//
//   node .github/scripts/inline-scripts.mjs <headers file> <html file>
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const [headersFile, pageFile] = process.argv.slice(2);
const headers = readFileSync(headersFile, 'utf8');
const html = readFileSync(pageFile, 'utf8');

const policy =
  /^content-security-policy(?:-report-only)?:(.*)$/im.exec(headers)?.[1] ?? '';
const directive = policy
  .split(';')
  .map((part) => part.trim().split(/\s+/))
  .find(([name]) => name === 'script-src');
if (!directive) {
  console.error('The page has no script-src policy');
  process.exit(1);
}
const sources = new Set(directive);

/** Types a browser runs; any other, JSON above all, is data to it. */
const EXECUTABLE = new Set(['', 'text/javascript', 'module']);

const attribute = (tag, name) =>
  new RegExp(`\\s${name}="([^"]*)"`, 'i').exec(tag)?.[1];

const blocked = [];
for (const [, tag, text] of html.matchAll(
  /<script([^>]*)>([\s\S]*?)<\/script[^>]*>/gi
)) {
  if (attribute(tag, 'src') !== undefined) continue;
  if (!EXECUTABLE.has(attribute(tag, 'type') ?? '')) continue;
  const hash = createHash('sha256').update(text).digest('base64');
  if (
    !sources.has(`'nonce-${attribute(tag, 'nonce')}'`) &&
    !sources.has(`'sha256-${hash}'`)
  ) {
    blocked.push(`'sha256-${hash}' ${text.slice(0, 100)}`);
  }
}
// A handler attribute takes no nonce, and neither policy admits one.
for (const markup of html.split(/<script[\s\S]*?<\/script[^>]*>/i)) {
  for (const [handler] of markup.matchAll(/<[^>]*\son[a-z]+="[^"]*"/gi)) {
    blocked.push(handler);
  }
}

for (const script of blocked) console.error(`Blocked: ${script}`);
process.exit(blocked.length > 0 ? 1 : 0);
