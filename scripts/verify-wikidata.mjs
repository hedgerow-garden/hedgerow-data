// Check every crop's Wikidata item, scientific name, and family against Wikidata.
//
//   node scripts/verify-wikidata.mjs
//
// Exits 1 when a name is unknown to Wikidata or its family differs, and 2
// when Wikidata cannot be reached. Needs the network, so CI runs it as an
// extra check rather than a required one.
import { load } from './catalog.mjs';

const ENDPOINT = 'https://query.wikidata.org/sparql';
const USER_AGENT = 'hedgerow-data-verify/0.1 (https://github.com/hedgerow-garden/hedgerow-data)';

/**
 * Each name's item and family, by its parent-taxon chain and, in case an edit
 * has broken that chain, by its genus (the name's first word) too.
 */
export function buildQuery(names) {
  const values = names
    .map((n) => `(${JSON.stringify(n)} ${JSON.stringify(n.split(' ')[0])})`)
    .join(' ');
  return `SELECT ?name ?item ?familyName ?genusFamilyName WHERE {
  VALUES (?name ?genusName) { ${values} }
  ?item wdt:P225 ?name .
  OPTIONAL { ?item wdt:P171* ?fam . ?fam wdt:P105 wd:Q35409 . ?fam wdt:P225 ?familyName }
  OPTIONAL {
    ?genus wdt:P225 ?genusName ; wdt:P105 wd:Q34740 ; wdt:P171* ?gfam .
    ?gfam wdt:P105 wd:Q35409 ; wdt:P225 ?genusFamilyName
  }
}`;
}

/**
 * Problems found, given Wikidata's rows for the crops' names.
 *
 * @param notes - Receives the crops checked by their genus's family, because
 *   Wikidata's chain from the taxon itself reaches no family.
 */
export function compare(crops, bindings, notes = []) {
  const families = new Map();
  const genusFamilies = new Map();
  const items = new Map();
  for (const row of bindings) {
    const name = row.name.value;
    if (!families.has(name)) families.set(name, new Set());
    if (!genusFamilies.has(name)) genusFamilies.set(name, new Set());
    if (!items.has(name)) items.set(name, new Set());
    if (row.familyName) families.get(name).add(row.familyName.value.toLowerCase());
    if (row.genusFamilyName) genusFamilies.get(name).add(row.genusFamilyName.value.toLowerCase());
    if (row.item) items.get(name).add(row.item.value.split('/').pop());
  }
  const problems = [];
  for (const crop of crops) {
    let found = families.get(crop.scientificName);
    if (found?.size === 0 && genusFamilies.get(crop.scientificName).size > 0) {
      found = genusFamilies.get(crop.scientificName);
      notes.push(
        `${crop.id}: "${crop.scientificName}" reaches no family on Wikidata; checked by its genus`,
      );
    }
    if (!found) problems.push(`${crop.id}: Wikidata has no taxon named "${crop.scientificName}"`);
    else if (!found.has(crop.family)) {
      problems.push(
        `${crop.id}: family is ${crop.family}, Wikidata says ${[...found].join(', ') || 'none'}`,
      );
    }
    if (found && crop.wikidataId && !items.get(crop.scientificName)?.has(crop.wikidataId)) {
      problems.push(
        `${crop.id}: ${crop.wikidataId} is not the Wikidata item named "${crop.scientificName}"`,
      );
    }
  }
  return problems;
}

if (process.argv[1]?.endsWith('verify-wikidata.mjs')) {
  const crops = load().crops.map((c) => c.crop);
  const names = [...new Set(crops.map((c) => c.scientificName))];
  let bindings;
  // A required check: retry with backoff so a brief outage does not fail a
  // pull request. A 4xx is our query's fault, so it is not retried.
  for (const wait of [5_000, 20_000, 60_000, null]) {
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: {
          Accept: 'application/sparql-results+json',
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': USER_AGENT,
        },
        body: new URLSearchParams({ query: buildQuery(names) }),
        signal: AbortSignal.timeout(60_000),
      });
      if (res.status >= 400 && res.status < 500 && res.status !== 429) {
        console.error(`Wikidata refused the query: HTTP ${res.status}`);
        process.exit(2);
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      bindings = (await res.json()).results.bindings;
      break;
    } catch (err) {
      if (wait === null) {
        console.error(`Could not reach Wikidata: ${err.message}`);
        process.exit(2);
      }
      console.error(`Could not reach Wikidata (${err.message}); retrying in ${wait / 1000} s.`);
      await new Promise((resolve) => setTimeout(resolve, wait));
    }
  }
  const notes = [];
  const problems = compare(crops, bindings, notes);
  if (notes.length) console.log(notes.join('\n'));
  if (problems.length) {
    console.error(problems.join('\n'));
    console.error(`\n${problems.length} of ${crops.length} crop(s) do not match Wikidata.`);
    process.exit(1);
  }
  console.log(`All ${crops.length} crops match Wikidata (item, scientific name, and family).`);
}
