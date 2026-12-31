// Validate the dataset and build the release file.
//
//   node scripts/catalog.mjs validate
//   node scripts/catalog.mjs report          # Markdown: optional fields each crop lacks
//   node scripts/catalog.mjs notes new.json old.json  # Markdown: what changed between releases
//   node scripts/catalog.mjs build 0.1.0     # writes dist/open-garden-catalog-0.1.0.json + .sha256
//   node scripts/catalog.mjs changelog 0.1.0 # Markdown: that version's release notes from CHANGELOG.md
//   node scripts/catalog.mjs changelog-check # CHANGELOG.md can make release notes
//   node scripts/catalog.mjs cut 0.3.0 2026-12-01  # Unreleased becomes v0.3.0
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import { parse } from 'yaml';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const COMPANION_KINDS = new Set(['helps', 'hinders']);
const HELPS = new Set([
  'deters-pests',
  'trap-crop',
  'attracts-beneficials',
  'attracts-pollinators',
  'fixes-nitrogen',
  'support',
  'shade',
  'ground-cover',
]);
const HINDERS = new Set(['competes', 'suppresses-growth', 'shares-pests']);
const EVIDENCE = new Set(['research', 'extension', 'traditional']);
const PEST_KINDS = new Set(['insect', 'mite', 'disease']);
/** Crop stages worth scouting at, so an app can time a reminder from a planting. */
const SCOUT_STAGES = new Set(['seedling', 'vegetative', 'flowering', 'fruiting']);
/**
 * Controls in IPM order, the least disruptive first: products allowed in
 * organic growing before conventional ones, which apps show only on request.
 */
const CONTROL_GROUPS = ['cultural', 'physical', 'biological', 'organic', 'conventional'];
/** A country as an ISO 3166-1 alpha-2 code, the form apps get from a place lookup. */
const COUNTRY = /^[A-Z]{2}$/;
/** A locale key for names, as crops use: en, pt-BR. */
const LOCALE = /^[a-z]{2}(-[A-Z]{2})?$/;
/** Companion benefits that act on pests, so a pair with one may name them. */
const PEST_BENEFITS = new Set([
  'deters-pests',
  'trap-crop',
  'attracts-beneficials',
  'shares-pests',
]);
const ROOTSTOCK_ORDER = ['dwarf', 'semiDwarf', 'standard'];
/**
 * In-row spacing a plant of each habit can plausibly have, in cm. Wide enough
 * for real crops (peas at 5 cm, thyme at 25), narrow enough to catch metres
 * or feet entered as centimetres, or a stray zero.
 */
const SPACING_CM_BY_HABIT = {
  herbaceous: [2, 150],
  vine: [2, 300],
  cane: [20, 200],
  shrub: [15, 400],
  // Pecans want 24 to 30 m apart (#92).
  tree: [150, 3100],
};

/** Read every data file under `dir`. */
export function load(dir = ROOT) {
  const read = (file) => parse(readFileSync(join(dir, file), 'utf8'));
  const cropDir = join(dir, 'crops');
  const crops = readdirSync(cropDir)
    .filter((f) => f.endsWith('.yaml'))
    .sort()
    .map((file) => ({ file, crop: parse(readFileSync(join(cropDir, file), 'utf8')) }));
  return {
    families: read('families.yaml') ?? [],
    companions: read('companions.yaml') ?? [],
    pests: read('pests.yaml') ?? [],
    references: read('references.yaml') ?? [],
    crops,
  };
}

/** Every problem found, as "file: message". Empty means valid. */
export function validate(data, schema = readSchema()) {
  const errors = [];
  const check = new Ajv2020({ allErrors: true, strict: true }).compile(schema);
  const familyIds = idSet(data.families, 'families.yaml', errors);
  const cite = citations(data.references ?? [], errors);
  const cropIds = new Set();
  const varietyIds = new Set();
  const englishNames = new Map();

  for (const { file, crop } of data.crops) {
    const at = `crops/${file}`;
    if (!check(crop)) {
      for (const e of check.errors ?? [])
        errors.push(`${at}: ${e.instancePath || '/'} ${e.message}`);
      continue;
    }
    if (basename(file, '.yaml') !== crop.id)
      errors.push(`${at}: id "${crop.id}" must match the file name`);
    if (cropIds.has(crop.id)) errors.push(`${at}: duplicate crop id "${crop.id}"`);
    cropIds.add(crop.id);

    const name = crop.names.en.toLowerCase();
    if (englishNames.has(name))
      errors.push(
        `${at}: English name "${crop.names.en}" is also used by ${englishNames.get(name)}`,
      );
    englishNames.set(name, at);

    if (!familyIds.has(crop.family)) errors.push(`${at}: unknown family "${crop.family}"`);
    cite(
      `${at} references`,
      crop.references.map((r) => r.id),
      true,
    );
    errors.push(...checkCited(at, crop, citableFields(schema)));
    errors.push(...checkPlausible(at, crop));
    for (const [method, w] of Object.entries(crop.windows)) {
      if (w.weeksEarliest > w.weeksLatest)
        errors.push(`${at}: windows.${method} starts after it ends`);
    }
    for (const [method, w] of Object.entries(crop.windows)) {
      if (method !== 'fallSow' && w.minZone !== undefined)
        errors.push(`${at}: windows.${method}.minZone is only for a fall sowing that overwinters`);
    }
    if (crop.windows.fallSow && crop.windows.fallSow.frost !== 'first') {
      errors.push(
        `${at}: windows.fallSow is a fall sowing, counted from the first fall frost (frost: first)`,
      );
    }
    const kcSets = [['cropCoefficients', crop.cropCoefficients]];
    for (const [size, r] of Object.entries(crop.rootstocks ?? {}))
      kcSets.push([`rootstocks.${size}.cropCoefficients`, r.cropCoefficients]);
    for (const [path, kc] of kcSets) {
      if (kc && (kc.mid < kc.initial || kc.mid < kc.end))
        errors.push(`${at}: ${path}.mid is the peak; it cannot be below initial or end`);
    }
    const semiKc = crop.rootstocks?.semiDwarf?.cropCoefficients;
    const cropKc = crop.cropCoefficients;
    if (semiKc && !['initial', 'mid', 'end'].every((k) => cropKc?.[k] === semiKc[k])) {
      errors.push(
        `${at}: cropCoefficients is the default for an unknown rootstock and must match rootstocks.semiDwarf`,
      );
    }
    if (crop.soilPh && crop.soilPh.min > crop.soilPh.max) {
      errors.push(`${at}: soilPh.min is above max`);
    }
    for (const [field, range] of [
      ['germinationDays', crop.germinationDays],
      ['seedsPerGram', crop.seedsPerGram],
      ['daysToMaturity', crop.daysToMaturity],
    ]) {
      if (range && range.min > range.max) errors.push(`${at}: ${field}.min is above max`);
    }
    if (crop.lifeCycle === 'perennial' && !crop.hardinessZones) {
      errors.push(`${at}: a perennial needs hardinessZones (the zones where it survives winter)`);
    }
    if (crop.hardinessZones && crop.hardinessZones.min > crop.hardinessZones.max) {
      errors.push(`${at}: hardinessZones.min is above max`);
    }
    if (crop.habit === 'tree' && !crop.rootstocks) {
      errors.push(`${at}: a tree needs rootstocks (spacing for dwarf, semi-dwarf, or standard)`);
    }
    if (crop.rootstocks && crop.habit !== 'tree') {
      errors.push(`${at}: rootstocks apply only to trees`);
    }
    const namedIds = new Set();
    for (const [size, r] of Object.entries(crop.rootstocks ?? {})) {
      for (const field of ['heightM', 'yearsToFruit']) {
        if (r[field] && r[field].min > r[field].max)
          errors.push(`${at}: rootstocks.${size}.${field}.min is above max`);
      }
      for (const named of r.named ?? []) {
        if (namedIds.has(named.id)) errors.push(`${at}: rootstock id "${named.id}" is used twice`);
        namedIds.add(named.id);
        if (named.sizePercent && named.sizePercent.min > named.sizePercent.max)
          errors.push(`${at}: rootstock "${named.id}" sizePercent.min is above max`);
        if (crop.hardinessZones && named.minZone > crop.hardinessZones.max)
          errors.push(
            `${at}: rootstock "${named.id}" minZone is above the crop's warmest zone (${crop.hardinessZones.max})`,
          );
      }
    }
    const t = crop.temperatureC;
    if (
      t &&
      (t.min > t.max || (t.optimal !== undefined && (t.optimal < t.min || t.optimal > t.max)))
    ) {
      errors.push(`${at}: temperatureC must run min ≤ optimal ≤ max`);
    }
    for (const v of crop.varieties ?? []) {
      if (!v.id.startsWith(`${crop.id}-`))
        errors.push(`${at}: variety "${v.id}" must start with "${crop.id}-"`);
      if (varietyIds.has(v.id)) errors.push(`${at}: duplicate variety id "${v.id}"`);
      varietyIds.add(v.id);
      if (v.daysToMaturity && v.daysToMaturity.min > v.daysToMaturity.max) {
        errors.push(`${at}: variety "${v.id}" daysToMaturity.min is above max`);
      }
    }
    errors.push(
      ...checkReplacements(
        `${at} variety`,
        crop.varieties ?? [],
        new Map((crop.varieties ?? []).map((v) => [v.id, v])),
      ),
    );
  }
  const validCrops = data.crops.map((c) => c.crop).filter((c) => cropIds.has(c?.id));
  errors.push(...checkReplacements('crops', validCrops, new Map(validCrops.map((c) => [c.id, c]))));

  const pests = data.pests ?? [];
  const pestIds = idSet(pests, 'pests.yaml', errors);
  (Array.isArray(pests) ? pests : []).forEach((pest, i) =>
    errors.push(...checkPest(`pests.yaml[${i}] ${pest?.id ?? ''}`.trim(), pest, cropIds, cite)),
  );

  if (!Array.isArray(data.companions)) {
    errors.push('companions.yaml: must be a list');
  } else {
    data.companions.forEach((pair, i) => {
      const at = `companions.yaml[${i}]`;
      const [a, b] = Array.isArray(pair?.crops) ? pair.crops : [];
      if (!a || !b || pair.crops.length !== 2)
        return errors.push(`${at}: crops must name exactly two crops`);
      if (a === b) errors.push(`${at}: a crop cannot pair with itself`);
      for (const id of [a, b]) if (!cropIds.has(id)) errors.push(`${at}: unknown crop "${id}"`);
      if (!COMPANION_KINDS.has(pair.kind))
        errors.push(`${at}: kind must be one of ${[...COMPANION_KINDS].join(', ')}`);
      if (typeof pair.reason !== 'string' || !pair.reason.trim())
        errors.push(`${at}: reason is required`);
      const allowed = pair.kind === 'hinders' ? HINDERS : HELPS;
      if (!Array.isArray(pair.benefits) || pair.benefits.length === 0) {
        errors.push(`${at}: benefits must list what the pairing does`);
      } else {
        for (const b of pair.benefits)
          if (!allowed.has(b))
            errors.push(`${at}: "${b}" is not a benefit of a pair that ${pair.kind}`);
      }
      if (!EVIDENCE.has(pair.evidence))
        errors.push(`${at}: evidence must be one of ${[...EVIDENCE].join(', ')}`);
      if (pair.evidence !== 'traditional' && !pair.reference?.trim())
        errors.push(`${at}: ${pair.evidence} evidence needs a reference`);
      cite(at, pair.references, pair.evidence !== 'traditional');
      errors.push(...checkShownIn(at, pair.shownIn));
      if (pair.pests !== undefined) {
        if (!pair.benefits?.some((b) => PEST_BENEFITS.has(b)))
          errors.push(`${at}: only a pair that acts on pests may name pests`);
        for (const id of Array.isArray(pair.pests) ? pair.pests : [pair.pests])
          if (!pestIds.has(id)) errors.push(`${at}: unknown pest "${id}"`);
      }
    });
  }
  cite.unused();
  return errors;
}

/** Problems with one pest or disease in pests.yaml. */
function checkPest(at, pest, cropIds, cite) {
  const errors = [];
  if (!/^[a-z][a-z0-9-]*$/.test(pest.id ?? ''))
    errors.push(`${at}: id must be lower case with hyphens`);
  if (typeof pest.names?.en !== 'string' || !pest.names.en.trim())
    errors.push(`${at}: names.en is required`);
  for (const [locale, name] of Object.entries(pest.names ?? {}))
    if (!LOCALE.test(locale) || typeof name !== 'string' || !name.trim())
      errors.push(`${at}: names.${locale} must be a name under a locale such as en or pt-BR`);
  if (
    pest.aliases !== undefined &&
    (!Array.isArray(pest.aliases) || pest.aliases.some((a) => typeof a !== 'string' || !a.trim()))
  )
    errors.push(`${at}: aliases must be a list of other names`);
  if (typeof pest.signs !== 'string' || !pest.signs.trim()) errors.push(`${at}: signs is required`);
  if (!PEST_KINDS.has(pest.kind))
    errors.push(`${at}: kind must be one of ${[...PEST_KINDS].join(', ')}`);
  if (!Array.isArray(pest.crops) || pest.crops.length === 0) {
    errors.push(`${at}: crops must list the crops it attacks`);
  } else {
    for (const id of pest.crops) if (!cropIds.has(id)) errors.push(`${at}: unknown crop "${id}"`);
    if (new Set(pest.crops).size !== pest.crops.length)
      errors.push(`${at}: a crop is listed twice`);
  }
  const stages = pest.scout?.stages;
  if (!Array.isArray(stages) || stages.length === 0)
    errors.push(`${at}: scout.stages must say when in a crop's life to look`);
  else
    for (const s of stages)
      if (!SCOUT_STAGES.has(s))
        errors.push(`${at}: scout stage "${s}" is not one of ${[...SCOUT_STAGES].join(', ')}`);
  errors.push(...checkControls(at, 'controls', pest.controls ?? {}));
  for (const group of ['organic', 'conventional'])
    if (pest.controls?.[group])
      errors.push(
        `${at}: ${group} products depend on what a country allows; put them under regions`,
      );
  if (!CONTROL_GROUPS.slice(0, 3).some((g) => pest.controls?.[g]?.length))
    errors.push(`${at}: IPM reaches for a cultural, physical, or biological control first`);

  const occurs = pest.occursIn;
  if (occurs !== undefined) {
    const countries = occurs?.countries;
    if (!Array.isArray(countries) || countries.length === 0)
      errors.push(`${at}: occursIn.countries must list where it lives`);
    else
      for (const c of countries)
        if (!COUNTRY.test(c ?? ''))
          errors.push(`${at}: occursIn country "${c}" is not an ISO 3166 code`);
    if (!occurs?.reference?.trim()) errors.push(`${at}: occursIn needs a reference`);
    cite(`${at} occursIn`, occurs?.references, true);
  }
  if (!Array.isArray(pest.regions) || pest.regions.length === 0) {
    errors.push(`${at}: regions must give the guidance for at least one place`);
    return errors;
  }
  pest.regions.forEach((region, i) => {
    const where = `${at} regions[${i}]`;
    if (!region?.where?.trim()) errors.push(`${where}: where is required`);
    if (!COUNTRY.test(region?.country ?? ''))
      errors.push(`${where}: country must be an ISO 3166 code, such as US`);
    else if (Array.isArray(occurs?.countries) && !occurs.countries.includes(region.country))
      errors.push(`${where}: ${region.country} is not in occursIn`);
    if (region?.zones && region.zones.min > region.zones.max)
      errors.push(`${where}: zones.min is above max`);
    if (typeof region?.when !== 'string' || !region.when.trim())
      errors.push(`${where}: when is required`);
    if (!region?.reference?.trim()) errors.push(`${where}: reference is required`);
    cite(where, region?.references, true);
    errors.push(...checkControls(where, 'controls', region?.controls ?? {}));
  });
  return errors;
}

/** Control groups are known names, each a list of steps. */
function checkControls(at, name, controls) {
  const errors = [];
  for (const group of Object.keys(controls))
    if (!CONTROL_GROUPS.includes(group))
      errors.push(`${at}: ${name}.${group} is not one of ${CONTROL_GROUPS.join(', ')}`);
  for (const group of CONTROL_GROUPS) {
    const list = controls[group];
    if (
      list !== undefined &&
      (!Array.isArray(list) || list.some((c) => typeof c !== 'string' || !c.trim()))
    )
      errors.push(`${at}: ${name}.${group} must be a list of steps`);
  }
  return errors;
}

/**
 * Checks references.yaml, and returns cite(at, ids, required): the ids an
 * entry cites must be in it, and an entry that needs a citation must cite one.
 * cite.unused() reports references nothing cites.
 */
function citations(references, errors) {
  const ids = idSet(references, 'references.yaml', errors);
  checkEntries(references, 'references.yaml', 'reference.schema.json', errors);
  const used = new Set();
  const cite = (at, cited, required) => {
    if (cited === undefined) {
      if (required) errors.push(`${at}: references must cite ids from references.yaml`);
      return;
    }
    if (!Array.isArray(cited) || cited.length === 0)
      return errors.push(`${at}: references must be a list of ids from references.yaml`);
    for (const id of cited) {
      if (!ids.has(id)) errors.push(`${at}: unknown reference "${id}"`);
      used.add(id);
    }
  };
  cite.unused = () => {
    for (const id of ids)
      if (!used.has(id)) errors.push(`references.yaml ${id}: nothing cites it; remove it`);
  };
  return cite;
}

function checkShownIn(at, shownIn) {
  if (!Array.isArray(shownIn) || shownIn.length === 0)
    return [`${at}: shownIn must say where the evidence comes from`];
  const errors = [];
  for (const place of shownIn) {
    if (!place?.where?.trim()) errors.push(`${at}: each shownIn entry needs where`);
    if (place?.zones && place.zones.min > place.zones.max)
      errors.push(`${at}: shownIn "${place.where}" zones.min is above max`);
  }
  return errors;
}

/** The release file's content: every crop, family, and pair, in a stable order. */
export function build(data, version) {
  if (!/^\d+\.\d+\.\d+$/.test(version))
    throw new Error(`version must be MAJOR.MINOR.PATCH, got "${version}"`);
  return {
    version,
    license: 'CC0-1.0',
    units: { length: 'cm', temperature: 'C' },
    families: data.families,
    crops: data.crops.map((c) => c.crop),
    companions: data.companions,
    pests: data.pests ?? [],
    references: data.references ?? [],
  };
}

/**
 * Release notes in Markdown: crops and varieties added and removed between
 * two release files, each changed field with the crops it changed in, and
 * the pests and companion pairs added, removed, and changed.
 */
export function releaseNotes(previous, current) {
  const byId = (list) => new Map((list ?? []).map((item) => [item.id, item]));
  const before = byId(previous?.crops);
  const after = byId(current.crops);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const added = [...after.keys()].filter((id) => !before.has(id));
  const removed = [...before.keys()].filter((id) => !after.has(id));
  const kept = [...after.keys()].filter((id) => before.has(id));
  const byField = new Map();
  const varietiesAdded = [];
  const varietiesRemoved = [];
  // Newly retired crops and varieties: an app stops offering them (#57).
  const deprecated = [];
  const retired = (old, item) => item.deprecated !== undefined && old?.deprecated === undefined;
  for (const id of added) if (retired(null, after.get(id))) deprecated.push(id);
  for (const id of kept) {
    const old = before.get(id);
    const crop = after.get(id);
    const fields = [...new Set([...Object.keys(old), ...Object.keys(crop)])].filter(
      (f) => f !== 'varieties' && !same(old[f], crop[f]),
    );
    const oldVarieties = byId(old.varieties);
    const newVarieties = byId(crop.varieties);
    for (const v of newVarieties.keys()) if (!oldVarieties.has(v)) varietiesAdded.push(v);
    for (const v of oldVarieties.keys()) if (!newVarieties.has(v)) varietiesRemoved.push(v);
    if (retired(old, crop)) deprecated.push(id);
    for (const [v, item] of newVarieties)
      if (retired(oldVarieties.get(v), item)) deprecated.push(v);
    if (
      [...newVarieties].some(([v, item]) => oldVarieties.has(v) && !same(oldVarieties.get(v), item))
    )
      fields.push('varieties');
    for (const f of fields) byField.set(f, [...(byField.get(f) ?? []), id]);
  }
  const list = (title, items) => (items.length ? [`**${title}:** ${items.join(', ')}`, ''] : []);
  // "every crop" when a field changed in all crops both releases have.
  const fieldLines = [...byField]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([f, ids]) =>
      ids.length === kept.length && ids.length > 1
        ? `- \`${f}\`: every crop (${ids.length})`
        : `- \`${f}\` (${ids.length}): ${ids.join(', ')}`,
    );
  // Pairs have no id: two crops and what they do name one.
  const pairKey = (pair) => `${[...pair.crops].sort().join(' + ')} (${pair.kind})`;
  const from = previous ? `v${previous.version}` : 'nothing (first release)';
  const lines = [
    `## Changes in the data since ${from}`,
    '',
    ...list(`Crops added (${added.length})`, added),
    ...list(`Crops removed (${removed.length})`, removed),
    ...(fieldLines.length ? ['**Fields changed:**', '', ...fieldLines, ''] : []),
    ...list(`Varieties added (${varietiesAdded.length})`, varietiesAdded),
    ...list(`Varieties removed (${varietiesRemoved.length})`, varietiesRemoved),
    ...list(`Deprecated (${deprecated.length})`, deprecated),
    ...listChanges('Pests', previous?.pests, current.pests, (pest) => pest.id),
    ...listChanges('Companion pairs', previous?.companions, current.companions, pairKey),
  ];
  if (lines.length === 2) lines.push('Nothing changed.', '');
  return lines.join('\n');
}

/** Release notes lines for the items of one list added, removed, and changed, by key. */
function listChanges(title, previous, current, key) {
  const before = new Map((previous ?? []).map((item) => [key(item), item]));
  const after = new Map((current ?? []).map((item) => [key(item), item]));
  const groups = { added: [], removed: [], changed: [] };
  for (const [k, item] of after)
    if (!before.has(k)) groups.added.push(k);
    else if (JSON.stringify(before.get(k)) !== JSON.stringify(item)) groups.changed.push(k);
  for (const k of before.keys()) if (!after.has(k)) groups.removed.push(k);
  return Object.entries(groups).flatMap(([what, keys]) =>
    keys.length ? [`**${title} ${what} (${keys.length}):** ${keys.join(', ')}`, ''] : [],
  );
}

/** Release notes sections, in order (The Good Docs Project's template). */
export const NOTES_SECTIONS = [
  'Summary',
  'New features',
  'Improvements',
  'Bug fixes',
  'Documentation',
  'Security',
  'Known issues',
  'Deprecated features',
];

const NOTES_EMPTY = {
  'New features': 'None in this release.',
  Improvements: 'None in this release.',
  'Bug fixes': 'None in this release.',
  Documentation: 'None in this release.',
  // A dataset release holds data that apps read, not code that runs.
  Security:
    'Not applicable: a dataset release is data that apps read, with no code that runs, so ' +
    'it has no run-time vulnerabilities to fix.',
  'Known issues': 'None known.',
  'Deprecated features': 'None.',
};

/** CHANGELOG.md's entries (Unreleased, then versions), each with its sections. */
export function changelogEntries(text) {
  return text
    .split(/^## /m)
    .slice(1)
    .map((part) => {
      const [headingLine, ...rest] = part.split('\n');
      const heading = headingLine.trim();
      const body = rest.join('\n');
      const match = /^v(\S+?)(?: \((\d{4}-\d{2}-\d{2})\))?$/.exec(heading);
      const blocks = body.split(/^### /m);
      const sections = {};
      for (const block of blocks.slice(1)) {
        const [name, ...lines] = block.split('\n');
        sections[name.trim()] = lines.join('\n').trim();
      }
      return {
        heading,
        version: match ? match[1] : null,
        date: match?.[2] ?? null,
        intro: blocks[0].trim(),
        sections,
      };
    });
}

/**
 * The CHANGELOG.md section for a version (`## v0.2.0`), without its heading,
 * or null when there is none or it is empty.
 */
export function changelogSection(text, version) {
  const entry = changelogEntries(text).find((e) => e.version === version);
  if (!entry) return null;
  const lines = text.split('\n');
  const at = lines.findIndex((line) => line.trim() === `## ${entry.heading}`);
  const next = lines.findIndex((line, i) => i > at && line.startsWith('## '));
  const body = lines
    .slice(at + 1, next === -1 ? undefined : next)
    .join('\n')
    .trim();
  return body || null;
}

/** Problems that keep CHANGELOG.md from making release notes. */
export function changelogProblems(text) {
  const entries = changelogEntries(text);
  const problems = [];
  if (!entries.some((e) => e.heading === 'Unreleased')) problems.push('No "## Unreleased" entry.');
  for (const e of entries) {
    if (e.heading !== 'Unreleased' && !e.version) {
      problems.push(`"## ${e.heading}": use "## Unreleased" or "## v1.2.3 (YYYY-MM-DD)".`);
    }
    for (const name of Object.keys(e.sections)) {
      if (!NOTES_SECTIONS.includes(name)) {
        problems.push(
          `"## ${e.heading}" has "### ${name}"; use one of: ${NOTES_SECTIONS.join(', ')}.`,
        );
      }
    }
    // A release's notes open with its Summary: write it in the preparation PR.
    if (e.version && !changelogNotes(text, e.version)) {
      problems.push(`"## ${e.heading}" needs a "### Summary" of what matters most.`);
    }
  }
  return problems;
}

/** Unreleased renamed to a version and date, with a new empty Unreleased above. */
export function cutChangelog(text, version, date) {
  if (!/^\d+\.\d+\.\d+$/.test(version))
    throw new Error(`Version must look like 1.2.3, got ${version}`);
  const [year, month, day] = /^\d{4}-\d{2}-\d{2}$/.test(date ?? '')
    ? date.split('-').map(Number)
    : [];
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    throw new Error(`Release date must be a real day as YYYY-MM-DD, got ${date}`);
  }
  if (changelogEntries(text).some((e) => e.version === version)) {
    throw new Error(`CHANGELOG.md already has v${version}`);
  }
  if (!/^## Unreleased$/m.test(text)) throw new Error('No "## Unreleased" entry to cut.');
  const empty = ['## Unreleased', '', ...NOTES_SECTIONS.flatMap((n) => [`### ${n}`, ''])].join(
    '\n',
  );
  return text.replace(/^## Unreleased$/m, `${empty}\n## v${version} (${date})`);
}

/**
 * A version's release notes in the template layout: the Summary, then each
 * section ("None" when empty); the release's title is the version. An entry written
 * before the template (no sections) is kept as its Summary.
 */
export function changelogNotes(text, version) {
  const entry = changelogEntries(text).find((e) => e.version === version);
  if (!entry) return null;
  const sections = Object.keys(entry.sections).length
    ? entry.sections
    : { Summary: changelogSection(text, version) ?? '' };
  const summary = [entry.intro, sections.Summary].filter(Boolean).join('\n\n');
  if (!summary) return null;
  const out = ['## Summary', '', summary];
  for (const name of NOTES_SECTIONS.slice(1)) {
    out.push('', `## ${name}`, '', sections[name] || NOTES_EMPTY[name]);
  }
  return `${out.join('\n')}\n`;
}

/**
 * A Markdown report of the optional fields each crop leaves out, for the CI
 * summary. Trees and perennials leave some out on purpose; the report shows
 * where data could be added, it does not fail.
 */
export function completeness(data, schema = readSchema()) {
  // deprecated and replacedBy retire a crop; they are not data it lacks.
  const optional = Object.keys(schema.properties).filter(
    (f) => !schema.required.includes(f) && !['deprecated', 'replacedBy'].includes(f),
  );
  // Rootstocks apply only to trees and hardiness zones only to perennials, so
  // other crops are not missing them.
  const applies = (field, crop) =>
    (field !== 'rootstocks' || crop.habit === 'tree') &&
    (field !== 'hardinessZones' || crop.lifeCycle === 'perennial');
  const rows = data.crops.map(({ crop }) => [
    crop.id,
    optional.filter((f) => applies(f, crop) && crop[f] === undefined),
  ]);
  const lines = [
    '## Completeness',
    '',
    `${data.crops.length} crops; optional fields: ${optional.map((f) => `\`${f}\``).join(', ')}.`,
    '',
    '| Field | Crops with it |',
    '|---|---|',
    ...optional.map(
      (f) => `| \`${f}\` | ${rows.filter(([, missing]) => !missing.includes(f)).length} |`,
    ),
    '',
    '| Crop | Missing |',
    '|---|---|',
    ...rows
      .filter(([, missing]) => missing.length)
      .map(([id, missing]) => `| ${id} | ${missing.join(', ')} |`),
  ];
  return `${lines.join('\n')}\n`;
}

/** The crop fields that hold values and so must be cited (crop.schema.json). */
function citableFields(schema) {
  return schema.properties.references.items.properties.fields.items.enum;
}

/**
 * Every crop cites every value field it has, cites no field it lacks, and
 * lists each reference once (#78).
 */
function checkCited(at, crop, citable) {
  const cited = crop.references.flatMap((r) => r.fields);
  const errors = [];
  const ids = crop.references.map((r) => r.id);
  const twice = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
  if (twice.length) errors.push(`${at}: references list ${twice.join(', ')} more than once`);
  const missing = citable.filter((f) => crop[f] !== undefined && !cited.includes(f));
  if (missing.length) errors.push(`${at}: no reference cites ${missing.join(', ')}`);
  const absent = [...new Set(cited.filter((f) => crop[f] === undefined))];
  if (absent.length)
    errors.push(`${at}: references cite ${absent.join(', ')}, which it does not have`);
  return errors;
}

/**
 * A deprecated record may name its replacement (#57): replacedBy needs
 * deprecated, and must name another record of the same kind (a variety of the
 * same crop) that is not deprecated itself, so plantings can move to it.
 */
function checkReplacements(at, records, byId) {
  const errors = [];
  for (const r of records) {
    if (r.replacedBy === undefined) continue;
    if (r.deprecated === undefined)
      errors.push(`${at} "${r.id}": replacedBy is only for a deprecated record`);
    const target = byId.get(r.replacedBy);
    if (!target || target === r)
      errors.push(`${at} "${r.id}": replacedBy "${r.replacedBy}" is not another record here`);
    else if (target.deprecated !== undefined)
      errors.push(`${at} "${r.id}": replacedBy "${r.replacedBy}" is deprecated too`);
  }
  return errors;
}

/** Values that pass the schema but cannot be right. */
function checkPlausible(at, crop) {
  const errors = [];
  const { indoorStart, directSow, transplant } = crop.windows;
  if (crop.frostTolerance === 'tender') {
    for (const [method, w] of [
      ['directSow', directSow],
      ['transplant', transplant],
    ]) {
      if (w?.frost === 'last' && w.weeksEarliest < 0) {
        errors.push(
          `${at}: a frost-tender crop cannot go outside before the last frost (windows.${method})`,
        );
      }
    }
  }
  if (indoorStart && !transplant) {
    errors.push(`${at}: an indoor start needs a transplant window for the seedlings`);
  }
  if (
    indoorStart &&
    transplant &&
    indoorStart.frost === transplant.frost &&
    indoorStart.weeksLatest >= transplant.weeksEarliest
  ) {
    errors.push(`${at}: indoor start must end before transplanting begins`);
  }
  if (
    crop.germinationDays &&
    crop.daysToMaturity &&
    crop.germinationDays.max >= crop.daysToMaturity.min
  ) {
    errors.push(`${at}: germination must finish before the crop matures`);
  }
  const rows = [
    ['spacingCm', crop.spacingCm],
    ...(crop.varieties ?? []).map((v) => [`variety "${v.id}" spacingCm`, v.spacingCm]),
  ];
  for (const [size, r] of Object.entries(crop.rootstocks ?? {})) {
    rows.push([`rootstocks.${size}.spacingCm`, r.spacingCm]);
    for (const named of r.named ?? [])
      if (named.spacingCm) rows.push([`rootstock "${named.id}" spacingCm`, named.spacingCm]);
  }
  for (const [where, sp] of rows) {
    if (sp?.betweenRows !== undefined && sp.betweenRows < sp.inRow)
      errors.push(`${at}: ${where} rows cannot be closer than plants in a row`);
  }
  const [low, high] = SPACING_CM_BY_HABIT[crop.habit] ?? [0, Infinity];
  for (const [where, sp] of rows) {
    if (sp && (sp.inRow < low || sp.inRow > high)) {
      errors.push(
        `${at}: ${where}.inRow is ${sp.inRow} cm; a ${crop.habit} is spaced ${low}–${high} cm. Is it in another unit?`,
      );
    }
  }
  for (const v of crop.varieties ?? []) {
    const own = v.daysToMaturity;
    const all = crop.daysToMaturity;
    if (own && all && (own.min < all.min || own.max > all.max)) {
      errors.push(
        `${at}: variety "${v.id}" daysToMaturity must sit within the crop's (${all.min}–${all.max})`,
      );
    }
  }
  if (
    crop.frostTolerance === 'tender' &&
    crop.lifeCycle === 'perennial' &&
    crop.hardinessZones?.min < 9
  ) {
    errors.push(
      `${at}: a frost-tender perennial cannot survive winter below zone 9 (hardinessZones.min is ${crop.hardinessZones.min})`,
    );
  }
  const optimal = crop.temperatureC?.optimal;
  if (
    crop.minSoilTemperatureC !== undefined &&
    optimal !== undefined &&
    crop.minSoilTemperatureC > optimal
  ) {
    errors.push(
      `${at}: minSoilTemperatureC (${crop.minSoilTemperatureC}) is above the optimal air temperature (${optimal})`,
    );
  }
  if (crop.rootstocks) {
    const present = ROOTSTOCK_ORDER.filter((k) => crop.rootstocks[k]).map((k) => [
      k,
      crop.rootstocks[k],
    ]);
    for (let i = 1; i < present.length; i++) {
      const [smallName, small] = present[i - 1];
      const [bigName, big] = present[i];
      if (
        small.spacingCm.inRow > big.spacingCm.inRow ||
        (small.heightM && big.heightM && small.heightM.max > big.heightM.max)
      ) {
        errors.push(`${at}: rootstocks.${smallName} must be no larger than rootstocks.${bigName}`);
      }
    }
    const semi = crop.rootstocks.semiDwarf;
    if (
      semi &&
      (semi.spacingCm.inRow !== crop.spacingCm.inRow ||
        semi.spacingCm.betweenRows !== crop.spacingCm.betweenRows)
    ) {
      errors.push(
        `${at}: spacingCm is the default for an unknown rootstock and must match rootstocks.semiDwarf`,
      );
    }
  }
  return errors;
}

function idSet(list, file, errors) {
  const ids = new Set();
  if (!Array.isArray(list)) {
    errors.push(`${file}: must be a list`);
    return ids;
  }
  for (const item of list) {
    if (typeof item?.id !== 'string') errors.push(`${file}: every entry needs an id`);
    else if (ids.has(item.id)) errors.push(`${file}: duplicate id "${item.id}"`);
    else ids.add(item.id);
  }
  return ids;
}

/**
 * Icon files are drawings only, so a page can show them without risk: no
 * scripts, event handlers, embedded documents or images, `@import`, or
 * animation that rewrites a link (`<set>` or `<animate>` on `href`). Links
 * and `url(…)` may only point inside the drawing (`#id`), quoted or not, so
 * nothing loads from elsewhere.
 */
const UNSAFE_SVG =
  /<script|<foreignObject|<image|<iframe|\son[a-z]+\s*=|href\s*=(?![\s"']*#)|@import|url\((?![\s"']*#)|<(?:set|animate)\b[^>]*attributeName\s*=\s*["'](?:xlink:)?href/i;
/** No icon may be larger than this; the style guide asks for far less. */
const ICON_MAX_BYTES = 150_000;

/**
 * Problems with `icons/`: every crop needs `icons/<crop id>.svg`; the top
 * level holds only crop icons and the generic ones; and every icon there and
 * in `icons/library/` is a plain SVG drawing (see icons/README.md).
 */
export function checkIcons(cropIds, dir = join(ROOT, 'icons')) {
  const errors = [];
  const svgs = (sub) =>
    readdirSync(join(dir, sub))
      .filter((f) => f.endsWith('.svg'))
      .map((f) => join(sub, f));
  const top = svgs('.');
  const crops = new Set(cropIds);
  for (const id of cropIds) {
    if (!top.includes(`${id}.svg`)) errors.push(`crops/${id}.yaml: no icon at icons/${id}.svg`);
  }
  for (const file of top) {
    const name = basename(file, '.svg');
    if (!crops.has(name) && !name.startsWith('generic-')) {
      errors.push(
        `icons/${file}: not a crop id; put icons for crops not in the catalog in icons/library/`,
      );
    }
  }
  for (const file of [...top, ...svgs('library')]) {
    const svg = readFileSync(join(dir, file), 'utf8');
    const where = `icons/${file.replace(/^\.\//, '')}`;
    // Starting with <svg (no XML declaration) lets apps inline the file as is.
    if (!/^<svg[\s>]/.test(svg)) errors.push(`${where}: must start with <svg`);
    else if (!/viewBox=/.test(svg)) errors.push(`${where}: needs a viewBox`);
    if (UNSAFE_SVG.test(svg)) {
      errors.push(
        `${where}: only drawing elements; no scripts, event handlers, embedded images, or links out`,
      );
    }
    if (Buffer.byteLength(svg) > ICON_MAX_BYTES)
      errors.push(`${where}: larger than ${ICON_MAX_BYTES} bytes`);
  }
  return errors;
}

function readSchema(name = 'crop.schema.json') {
  return JSON.parse(readFileSync(join(ROOT, 'schema', name), 'utf8'));
}

/** Checks each entry of a registry file against its schema, as "file id: /field message". */
function checkEntries(list, file, schemaName, errors) {
  const check = new Ajv2020({ allErrors: true, strict: true }).compile(readSchema(schemaName));
  for (const entry of Array.isArray(list) ? list : []) {
    if (check(entry)) continue;
    const at = `${file} ${entry?.id ?? ''}`.trim();
    for (const e of check.errors ?? []) {
      if (e.keyword === 'if') continue; // its "then" error says what is missing
      errors.push(`${at}: ${e.instancePath || '/'} ${e.message}`);
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command, version] = process.argv.slice(2);
  const data = load();
  const errors = [...validate(data), ...checkIcons(data.crops.map((c) => c.crop.id))];
  if (errors.length) {
    console.error(errors.join('\n'));
    console.error(`\n${errors.length} problem(s) found.`);
    process.exit(1);
  }
  if (command === 'validate') {
    console.log(
      `Valid: ${data.crops.length} crop(s) with icons, ${data.families.length} families, ${data.companions.length} companion pair(s), ${data.pests.length} pest(s) and disease(s), ${data.references.length} reference(s).`,
    );
  } else if (command === 'notes') {
    // node scripts/catalog.mjs notes <current.json> [previous.json]
    const [currentFile, previousFile] = process.argv.slice(3);
    const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
    process.stdout.write(releaseNotes(previousFile ? read(previousFile) : null, read(currentFile)));
  } else if (command === 'changelog') {
    // node scripts/catalog.mjs changelog <version>: that version's release notes
    const notes = changelogNotes(readFileSync(join(ROOT, 'CHANGELOG.md'), 'utf8'), version);
    if (!notes) {
      console.error(
        `CHANGELOG.md has no notes for v${version}; cut it first (see CONTRIBUTING.md).`,
      );
      process.exitCode = 1;
    } else {
      process.stdout.write(notes);
    }
  } else if (command === 'changelog-check') {
    const problems = changelogProblems(readFileSync(join(ROOT, 'CHANGELOG.md'), 'utf8'));
    for (const p of problems) console.error(p);
    if (problems.length) process.exitCode = 1;
    else console.log('CHANGELOG.md is well formed.');
  } else if (command === 'cut') {
    // node scripts/catalog.mjs cut <version> <date>: Unreleased becomes that version
    const file = join(ROOT, 'CHANGELOG.md');
    writeFileSync(file, cutChangelog(readFileSync(file, 'utf8'), version, process.argv[4]));
    console.log(`CHANGELOG.md: Unreleased is now v${version}.`);
  } else if (command === 'report') {
    process.stdout.write(completeness(data));
  } else if (command === 'build') {
    const name = `open-garden-catalog-${version}.json`;
    const json = `${JSON.stringify(build(data, version), null, 2)}\n`;
    mkdirSync(join(ROOT, 'dist'), { recursive: true });
    writeFileSync(join(ROOT, 'dist', name), json);
    const sha = createHash('sha256').update(json).digest('hex');
    writeFileSync(join(ROOT, 'dist', `${name}.sha256`), `${sha}  ${name}\n`);
    console.log(`Wrote dist/${name} (sha256 ${sha})`);
  } else {
    console.error(
      'Usage: node scripts/catalog.mjs validate | report | build <version> | changelog <version> | changelog-check | cut <version> <date> | notes <current.json> [previous.json]',
    );
    process.exit(2);
  }
}
