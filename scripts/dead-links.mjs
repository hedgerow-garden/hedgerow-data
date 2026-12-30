// Reads lychee's JSON report for the link check (.github/workflows/links.yml).
// A timeout is a slow host, not a move, so only other failures count as dead
// (#147). Prints a GitHub annotation for each, and writes to $GITHUB_OUTPUT
// the count as `dead` and, as `body`, the text of the "Dead reference links"
// issue, naming each reference and its archived copy. The workflow decides
// what a dead link does: it fails a pull request and updates the issue weekly.
//
//   node scripts/dead-links.mjs lychee.json
import { randomUUID } from 'node:crypto';
import { appendFileSync, readFileSync } from 'node:fs';

/** The dead and the slow links in a lychee JSON report. Throws if its format changed. */
export function linksIn(report) {
  if (!report?.error_map || !report?.timeout_map) {
    throw new Error('lychee.json has no error_map or timeout_map: its format changed');
  }
  const all = (map) => Object.values(map).flat();
  return {
    dead: all(report.error_map).map((link) => ({ url: link.url, status: link.status?.text ?? '' })),
    slow: all(report.timeout_map).map((link) => link.url),
  };
}

/**
 * The references in references.yaml text by url: id and archive. Read line by
 * line, so the check needs no packages installed.
 */
export function referencesByUrl(text) {
  const byUrl = new Map();
  for (const entry of text.split(/^- /m).slice(1)) {
    const field = (name) => entry.match(new RegExp(`^ *${name}: (\\S+)`, 'm'))?.[1];
    const url = field('url');
    if (url) byUrl.set(url, { id: field('id'), archive: field('archive') });
  }
  return byUrl;
}

/** The issue body for dead links: what each reference is and where a copy can still be read. */
export function issueBody(dead, byUrl) {
  const lines = dead.map(({ url, status }) => {
    const ref = byUrl.get(url);
    const copy = ref?.archive ? `archived copy: ${ref.archive}` : 'no archived copy';
    return `- \`${ref?.id ?? 'unknown reference'}\`: ${url} (${status}); ${copy}`;
  });
  return [
    'The weekly link check found reference addresses that no longer answer.',
    'For each, find where the publisher moved the page and update `url`; if it is gone,',
    'keep the reference, since the citation still stands, and readers can use the archived copy.',
    'This issue is updated each week and closed once every link answers.',
    '',
    ...lines,
    '',
  ].join('\n');
}

function main() {
  const { dead, slow } = linksIn(JSON.parse(readFileSync(process.argv[2], 'utf8')));
  for (const url of slow) console.log(`::warning::${url} timed out; not counted as dead`);
  for (const { url, status } of dead) console.log(`::error::${url}: ${status}`);
  console.log(`${dead.length} dead, ${slow.length} timed out`);
  const byUrl = referencesByUrl(readFileSync('references.yaml', 'utf8'));
  if (!process.env.GITHUB_OUTPUT) return;
  // A delimiter no address can contain, so a url cannot end the body early.
  const end = `END_${randomUUID()}`;
  const body = dead.length ? issueBody(dead, byUrl) : '';
  appendFileSync(process.env.GITHUB_OUTPUT, `dead=${dead.length}\nbody<<${end}\n${body}\n${end}\n`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
