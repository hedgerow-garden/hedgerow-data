// Archived copies: give each reference with a url an `archive`, a Wayback
// Machine snapshot of that page, so the source can still be read when the
// publisher moves or removes it. The weekly link check names the archive for
// any url that has died. Run it after adding a reference:
//
//   node scripts/archive.mjs
//
// It only looks snapshots up. It lists the pages the Wayback Machine has no
// copy of; save those by hand at https://web.archive.org/save and run it
// again. (The Wayback Machine blocks scripted saves without an account.)
import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';

const FILE = new URL('../references.yaml', import.meta.url);

const SNAPSHOT = /^https:\/\/web\.archive\.org\/web\/\d{14}\/(https?:\/\/[^\s/]+\/?\S*)$/;
const site = (address) => new URL(address).hostname.replace(/^www\./, '');

/**
 * The https address of the snapshot of `url` in a Wayback availability
 * answer, or null when it has none that loaded (status 200). The answer comes
 * from the network and is written into references.yaml, so anything but a
 * snapshot address of the same site, with no whitespace, is refused. The
 * Wayback Machine may give the page with or without `www.`, in other letter
 * case, or with a trailing slash; that is the same page.
 */
export function snapshotFrom(answer, url) {
  const closest = answer?.archived_snapshots?.closest;
  if (!closest?.available || closest.status !== '200' || typeof closest.url !== 'string')
    return null;
  const address = closest.url.replace(/^http:/, 'https:');
  const archived = SNAPSHOT.exec(address)?.[1];
  return archived && site(archived) === site(url) ? address : null;
}

/**
 * references.yaml text with `archive: <address>` added under the url of the
 * entry `id`, so comments and layout stay as they are. Throws if the entry or
 * its url line is missing, rather than writing the archive somewhere else.
 */
export function withArchive(text, id, address) {
  const lines = text.split('\n');
  const start = lines.indexOf(`- id: ${id}`);
  if (start === -1) throw new Error(`references.yaml has no entry ${id}`);
  for (let i = start + 1; i < lines.length && !lines[i].startsWith('- '); i++) {
    if (lines[i].startsWith('  url: ')) {
      lines.splice(i + 1, 0, `  archive: ${address}`);
      return lines.join('\n');
    }
  }
  throw new Error(`references.yaml ${id} has no url line`);
}

async function lookUp(url) {
  const res = await fetch(`https://archive.org/wayback/available?url=${encodeURIComponent(url)}`, {
    headers: { 'user-agent': 'hedgerow-data archive script' },
    signal: AbortSignal.timeout(30_000),
  });
  if (res.status === 429)
    throw new Error('The Wayback Machine asked us to slow down (429); run again later');
  if (!res.ok) throw new Error(`Wayback availability answered ${res.status} for ${url}`);
  return snapshotFrom(await res.json(), url);
}

async function main() {
  let text = readFileSync(FILE, 'utf8');
  const missing = parse(text).filter((ref) => ref.url && !ref.archive);
  const none = [];
  for (const [n, ref] of missing.entries()) {
    // Written after each find, so a stop part way keeps what was found.
    const address = await lookUp(ref.url);
    if (address) {
      text = withArchive(text, ref.id, address);
      writeFileSync(FILE, text);
    } else {
      none.push(ref.id);
    }
    // ponytail: a fixed pause between lookups keeps under the Wayback
    // Machine's unpublished rate limit; read Retry-After if it ever blocks us.
    if (n < missing.length - 1) await new Promise((done) => setTimeout(done, 1_500));
  }
  console.log(`${missing.length - none.length} of ${missing.length} archived.`);
  if (none.length) console.log(`No snapshot; save these by hand:\n${none.join('\n')}`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
