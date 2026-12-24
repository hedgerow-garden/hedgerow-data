// Copied-text check: values must be in our own words (CONTRIBUTING.md). For
// each text value that cites a reference with an address, fetch the page and
// flag any run of RUN or more words the value shares with it. Short shared
// phrases ("insecticidal soap", "the label is the law") are fine; a shared
// sentence is not. A required check on every pull request, and weekly. A
// page that cannot be read is listed, not failed, so an outage cannot fail it.
//
//   node scripts/wording.mjs               report, exit 1 when a run is found
//   node scripts/wording.mjs --json        the same, as JSON
//   node scripts/wording.mjs --base REF    only values added or changed since
//                                          the git commit REF (a pull request)
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';

/** Words shared in a row that count as copied. */
export const RUN = 8;

/**
 * Shared runs that are not wording: lists of names, which are facts, in the
 * only order that makes sense. Each says why. Keep this short; reword first.
 */
export const ALLOWED = [
  {
    where: 'pests/apple-scab (Minnesota, USA)',
    run: 'dayton freedom liberty mcshay pixie crunch pristine redfree',
    why: 'Apple varieties immune to scab, listed A to Z.',
  },
];

/** Lower-case words, letters and digits only, so punctuation and case never hide a copy. */
export function words(text) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

/** The text of an HTML page, without scripts, styles, and tags. */
export function pageText(html) {
  return (
    html
      .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;|&#160;/g, ' ')
      .replace(/&#8217;|&rsquo;/g, "'")
      .replace(/&(?!amp;)[a-z]+;|&#\d+;/g, ' ')
      // Last, so an escaped entity ("&amp;nbsp;") is decoded only once.
      .replace(/&amp;/g, '&')
  );
}

/** Every run of `n` words in `list`, joined, for fast lookup. */
export function shingles(list, n = RUN) {
  const out = new Set();
  for (let i = 0; i + n <= list.length; i++) out.add(list.slice(i, i + n).join(' '));
  return out;
}

/**
 * The longest stretches of `value` (at least `n` words) that also appear in
 * the page, as text. Overlapping matches merge into one stretch.
 */
export function copiedRuns(value, page, n = RUN) {
  const list = words(value);
  const hits = [];
  for (let i = 0; i + n <= list.length; i++) {
    if (page.has(list.slice(i, i + n).join(' '))) hits.push(i);
  }
  const runs = [];
  for (const start of hits) {
    const last = runs.at(-1);
    if (last && start <= last.end) last.end = start + n;
    else runs.push({ start, end: start + n });
  }
  return runs.map((r) => list.slice(r.start, r.end).join(' '));
}

/** Text values and the reference ids they rest on, with where each is. */
export function citedValues(pests, companions, crops = []) {
  const out = [];
  const steps = (controls) => Object.values(controls ?? {}).flatMap((list) => list ?? []);
  for (const pest of pests) {
    const all = new Set([
      ...pest.regions.flatMap((r) => r.references ?? []),
      ...(pest.occursIn?.references ?? []),
    ]);
    // The shared part rests on the pest's regional guides.
    const shared = [pest.signs, ...steps(pest.controls)];
    for (const text of shared) out.push({ where: `pests/${pest.id}`, text, refs: [...all] });
    for (const region of pest.regions) {
      const texts = [region.when, region.threshold, ...steps(region.controls)].filter(Boolean);
      for (const text of texts) {
        out.push({
          where: `pests/${pest.id} (${region.where})`,
          text,
          refs: region.references ?? [],
        });
      }
    }
  }
  for (const pair of companions) {
    out.push({
      where: `companions/${pair.crops.join('+')} (${pair.kind})`,
      text: pair.reason,
      refs: pair.references ?? [],
    });
  }
  // A crop's notes rest on the references citing notes; variety notes on those citing varieties.
  for (const crop of crops) {
    const citing = (field) =>
      (crop.references ?? []).filter((r) => r.fields.includes(field)).map((r) => r.id);
    if (crop.notes)
      out.push({ where: `crops/${crop.id}`, text: crop.notes, refs: citing('notes') });
    for (const variety of crop.varieties ?? []) {
      if (!variety.notes) continue;
      out.push({
        where: `crops/${crop.id} (${variety.name})`,
        text: variety.notes,
        refs: citing('varieties'),
      });
    }
  }
  return out;
}

/**
 * The values that are new since the base: their text, place, or references
 * changed, or a reference they cite has a new address. A value that only
 * moved within its file is unchanged.
 */
export function changedValues(values, baseValues, references, baseReferences) {
  const key = (v) => JSON.stringify([v.where, v.text, [...v.refs].sort()]);
  const before = new Set(baseValues.map(key));
  const moved = (id) => references.get(id)?.url !== baseReferences.get(id)?.url;
  return values.filter((v) => !before.has(key(v)) || v.refs.some(moved));
}

/** The dataset's references and cited values, read with `read(file)`. */
function load(read, cropFiles) {
  const references = new Map((read('references.yaml') ?? []).map((r) => [r.id, r]));
  const crops = cropFiles.map((f) => read(`crops/${f}`));
  const values = citedValues(read('pests.yaml') ?? [], read('companions.yaml') ?? [], crops);
  return { references, values };
}

/** The dataset as it was at a git commit; a file it did not have reads as missing. */
function loadAt(ref) {
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: 'pipe' });
  const read = (file) => {
    try {
      return parse(git('show', `${ref}:${file}`));
    } catch {
      // The file is new since the base, so everything in it counts as changed.
      return undefined;
    }
  };
  const cropFiles = git('ls-tree', '--name-only', `${ref}`, 'crops/')
    .split('\n')
    .filter((f) => f.endsWith('.yaml'))
    .map((f) => f.slice('crops/'.length));
  return load(read, cropFiles);
}

/**
 * Runs `work` on every item, up to `limit` at a time, but only one at a time
 * for items in the same `group` (a publisher's host), so no site is asked for
 * two pages at once. A slow publisher holds up only its own pages. Within a
 * group each item starts at least `gapMs` after the one before, by `wait(ms)`.
 */
export async function inTurns(items, group, work, options = {}) {
  const { limit = 8, gapMs = 0, wait = sleep } = options;
  const queues = new Map();
  for (const item of items) {
    const key = group(item);
    if (!queues.has(key)) queues.set(key, []);
    queues.get(key).push(item);
  }
  const waiting = [...queues.values()];
  // Each worker takes a whole publisher's queue and works through it in turn.
  const worker = async () => {
    for (let queue = waiting.shift(); queue; queue = waiting.shift()) {
      let last = -Infinity;
      for (const item of queue) {
        const due = last + gapMs - Date.now();
        if (due > 0) await wait(due);
        last = Date.now();
        await work(item);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, waiting.length) }, worker));
}

/**
 * The text of a PDF, every page. Extension guides are often PDFs (#120). The
 * file comes from a cited site, so PDF.js runs with eval off (CVE-2024-4367)
 * and loads no fonts: only the text is needed. On loading it warns that it
 * cannot draw pages without @napi-rs/canvas, which .npmrc leaves out; nothing
 * here draws.
 */
export async function pdfText(bytes) {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const task = getDocument({
    data: new Uint8Array(bytes),
    isEvalSupported: false,
    disableFontFace: true,
    useSystemFonts: false,
    verbosity: 0,
  });
  try {
    const doc = await task.promise;
    const pages = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const { items } = await (await doc.getPage(n)).getTextContent();
      pages.push(items.map((item) => item.str ?? '').join(' '));
    }
    return pages.join(' ');
  } finally {
    await task.destroy();
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The least time between two requests to one publisher. Minnesota Extension
 * (behind Cloudflare) answers 429 after about 20 requests a minute and stays
 * blocked for about 90 s; 3 s apart, 40 in a row were all read (#171).
 */
export const PUBLISHER_GAP_MS = 3_000;

async function fetchPage(url) {
  const res = await fetch(url, {
    headers: { 'user-agent': 'hedgerow-data wording check' },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const type = res.headers.get('content-type') ?? '';
  if (type.includes('pdf')) return shingles(words(await pdfText(await res.arrayBuffer())));
  if (!type.includes('html') && !type.includes('text')) throw new Error(`not a page (${type})`);
  return shingles(words(pageText(await res.text())));
}

async function main() {
  const read = (file) => parse(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'));
  const cropFiles = readdirSync(new URL('../crops/', import.meta.url)).filter((f) =>
    f.endsWith('.yaml'),
  );
  const { references, values: all } = load(read, cropFiles);
  const at = process.argv.indexOf('--base');
  let values = all;
  if (at !== -1) {
    const ref = process.argv[at + 1];
    if (!ref) throw new Error('--base needs a git commit, such as HEAD^1');
    const base = loadAt(ref);
    values = changedValues(all, base.values, references, base.references);
  }

  const pages = new Map();
  const unread = [];
  const cited = [...new Set(values.flatMap((v) => v.refs))]
    .map((id) => ({ id, url: references.get(id)?.url }))
    .filter((r) => r.url);
  await inTurns(
    cited,
    (r) => new URL(r.url).host,
    async ({ id, url }) => {
      try {
        pages.set(id, await fetchPage(url));
      } catch (err) {
        unread.push({ id, url, error: String(err.message ?? err) });
      }
    },
    { gapMs: PUBLISHER_GAP_MS },
  );
  // Pages finish in any order; the report lists them the same way every time.
  unread.sort((a, b) => a.id.localeCompare(b.id));

  const found = [];
  for (const value of values) {
    for (const ref of value.refs) {
      const page = pages.get(ref);
      if (!page) continue;
      for (const run of copiedRuns(value.text, page)) {
        if (ALLOWED.some((a) => a.where === value.where && run.includes(a.run))) continue;
        found.push({ where: value.where, ref, run });
      }
    }
  }

  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ checked: pages.size, unread, found }, null, 2));
  } else {
    console.log(`Checked ${values.length} values against ${pages.size} pages.`);
    for (const u of unread) console.log(`Could not read ${u.id} (${u.url}): ${u.error}`);
    for (const f of found)
      console.log(`${f.where}: ${RUN}+ words shared with ${f.ref}: "${f.run}"`);
    if (!found.length) console.log('No copied wording found.');
  }
  process.exitCode = found.length ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
