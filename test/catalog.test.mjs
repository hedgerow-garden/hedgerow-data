import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import {
  build,
  changelogSection,
  changelogNotes,
  changelogProblems,
  cutChangelog,
  checkIcons,
  completeness,
  load,
  releaseNotes,
  validate,
} from '../scripts/catalog.mjs';
import { buildQuery, compare } from '../scripts/verify-wikidata.mjs';

const clone = (value) => structuredClone(value);
/** The tomato entry: the tests change it, whatever order the crop files load in. */
const tomatoOf = (data) => data.crops.find((c) => c.crop.id === 'tomato');

test('the dataset in this repository is valid', () => {
  assert.deepEqual(validate(load()), []);
});

test('every crop has an icon, and every icon is a plain drawing', () => {
  assert.deepEqual(checkIcons(load().crops.map((c) => c.crop.id)), []);
});

test('icons: catches a missing icon, a stray file, and an unsafe or broken drawing', () => {
  const dir = mkdtempSync(join(tmpdir(), 'icons-'));
  mkdirSync(join(dir, 'library'));
  const drawing =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle r="4"/></svg>';
  writeFileSync(join(dir, 'tomato.svg'), drawing);
  writeFileSync(join(dir, 'library', 'f.svg'), `<?xml version="1.0"?>\n${drawing}`);
  writeFileSync(join(dir, 'generic-plant.svg'), drawing);
  writeFileSync(join(dir, 'fennel.svg'), drawing);
  writeFileSync(join(dir, 'library', 'a.svg'), '<svg viewBox="0 0 1 1"><script>x()</script></svg>');
  writeFileSync(join(dir, 'library', 'b.svg'), '<svg onload="x()" viewBox="0 0 1 1"/>');
  writeFileSync(
    join(dir, 'library', 'c.svg'),
    '<svg viewBox="0 0 1 1"><use href="https://x.example/a.svg#b"/></svg>',
  );
  writeFileSync(
    join(dir, 'library', 'g.svg'),
    '<svg viewBox="0 0 1 1"><style>@import "https://x.example/a.css";</style></svg>',
  );
  writeFileSync(
    join(dir, 'library', 'h.svg'),
    '<svg viewBox="0 0 1 1"><rect style="fill:url(https://x.example/p.svg#a)"/></svg>',
  );
  writeFileSync(
    join(dir, 'library', 'i.svg'),
    '<svg viewBox="0 0 1 1"><a><set attributeName="href" to="javascript:x()"/></a></svg>',
  );
  writeFileSync(
    join(dir, 'library', 'j.svg'),
    '<svg viewBox="0 0 1 1"><rect fill="url(#grad)"/></svg>',
  );
  // Unquoted, protocol-relative, and stylesheet links out (#122).
  writeFileSync(
    join(dir, 'library', 'k.svg'),
    '<svg viewBox="0 0 1 1"><use href=https://x.example/a.svg#b /></svg>',
  );
  writeFileSync(
    join(dir, 'library', 'l.svg'),
    '<svg viewBox="0 0 1 1"><rect style="fill:url(//x.example/p.svg#a)"/></svg>',
  );
  writeFileSync(
    join(dir, 'library', 'm.svg'),
    '<svg viewBox="0 0 1 1"><style>@font-face{src:url( //x.example/f)}</style></svg>',
  );
  writeFileSync(
    join(dir, 'library', 'n.svg'),
    `<svg viewBox="0 0 1 1"><use xlink:href='#a'/><rect fill="url( '#g')"/></svg>`,
  );
  writeFileSync(join(dir, 'library', 'd.svg'), '<svg width="1"/>');
  writeFileSync(join(dir, 'library', 'e.svg'), '<html></html>');
  const errors = checkIcons(['tomato', 'basil'], dir).join('\n');
  assert.match(errors, /crops\/basil.yaml: no icon at icons\/basil.svg/);
  assert.match(errors, /icons\/fennel.svg: not a crop id/);
  assert.match(errors, /icons\/library\/a.svg: only drawing elements/);
  assert.match(errors, /icons\/library\/b.svg: only drawing elements/);
  assert.match(errors, /icons\/library\/c.svg: only drawing elements/);
  for (const file of ['g', 'h', 'i']) {
    assert.match(errors, new RegExp(`icons/library/${file}.svg: only drawing elements`));
  }
  for (const file of ['k', 'l', 'm']) {
    assert.match(errors, new RegExp(`icons/library/${file}.svg: only drawing elements`));
  }
  // A fill or link that points inside the drawing is fine.
  assert.doesNotMatch(errors, /icons\/library\/[jn].svg/);
  assert.match(errors, /icons\/library\/d.svg: needs a viewBox/);
  assert.match(errors, /icons\/library\/e.svg: must start with <svg/);
  assert.match(errors, /icons\/library\/f.svg: must start with <svg/);
  assert.doesNotMatch(errors, /tomato|generic-plant/);
});

test('catches the mistakes a schema cannot', () => {
  const data = clone(load());
  const tomato = tomatoOf(data).crop;
  tomato.family = 'no-such-family';
  tomato.windows.transplant = { frost: 'last', weeksEarliest: 3, weeksLatest: 1 };
  tomato.varieties = [{ id: 'cherry', name: 'Cherry' }];
  data.crops.push({ file: 'wrong-name.yaml', crop: clone(tomatoOf(load()).crop) });
  data.companions = [{ crops: ['tomato', 'nothing'], kind: 'helps', reason: 'x' }];

  const errors = validate(data).join('\n');
  assert.match(errors, /unknown family "no-such-family"/);
  assert.match(errors, /windows.transplant starts after it ends/);
  assert.match(errors, /variety "cherry" must start with "tomato-"/);
  assert.match(errors, /id "tomato" must match the file name/);
  assert.match(errors, /English name "Tomato" is also used/);
  assert.match(errors, /unknown crop "nothing"/);
});

test('a perennial needs hardiness zones, in order', () => {
  const data = clone(load());
  const tomato = tomatoOf(data).crop;
  tomato.lifeCycle = 'perennial';
  assert.match(validate(data).join('\n'), /a perennial needs hardinessZones/);
  tomato.hardinessZones = { min: 9, max: 4 };
  assert.match(validate(data).join('\n'), /hardinessZones.min is above max/);
  // Tomato is frost-tender, so as a perennial it survives only from zone 9.
  tomato.hardinessZones = { min: 9, max: 11 };
  tomato.references.find((r) => r.id !== 'wikidata')?.fields.push('hardinessZones');
  assert.deepEqual(validate(data), []);
});

test('only a fall sowing may name the coldest zone it works in', () => {
  const data = clone(load());
  const tomato = tomatoOf(data).crop;
  tomato.windows.transplant.minZone = 8;
  assert.match(validate(data).join('\n'), /windows.transplant.minZone is only for a fall sowing/);
  delete tomato.windows.transplant.minZone;
  tomato.windows.fallSow = { frost: 'first', weeksEarliest: -8, weeksLatest: -6, minZone: 14 };
  assert.match(validate(data).join('\n'), /minZone/);
  tomato.windows.fallSow.minZone = 8;
  assert.deepEqual(validate(data), []);
});

test('trees need rootstocks, and only trees may have them', () => {
  const data = clone(load());
  const apple = data.crops.find((c) => c.crop.id === 'apple').crop;
  const tomato = tomatoOf(data).crop;
  const { rootstocks } = apple;
  delete apple.rootstocks;
  tomato.rootstocks = rootstocks;
  const errors = validate(data).join('\n');
  assert.match(errors, /apple.yaml: a tree needs rootstocks/);
  assert.match(errors, /tomato.yaml: rootstocks apply only to trees/);
});

test('every crop cites every value, taxonomy included (#78)', () => {
  const data = clone(load());
  const tomato = tomatoOf(data).crop;
  tomato.references = [{ id: 'wikidata', fields: ['family'] }];
  const missing = validate(data).find((e) => e.includes('tomato.yaml: no reference cites')) ?? '';
  assert.match(missing, /scientificName/);
  assert.match(missing, /soilPh/, 'a crop citing only taxonomy is no longer exempt');
  assert.doesNotMatch(missing, /\bfamily/);
  delete tomato.references;
  assert.match(
    validate(data).join('\n'),
    /tomato.yaml: \/ must have required property 'references'/,
  );
});

test('a crop lists each reference once', () => {
  const data = clone(load());
  const tomato = tomatoOf(data).crop;
  tomato.references = [...tomato.references, tomato.references[0]];
  assert.match(validate(data).join('\n'), /tomato.yaml: references list wikidata more than once/);
});

test('a crop that cites references must cite every value field it has (#78)', () => {
  const data = clone(load());
  const tomato = tomatoOf(data).crop;
  const valueFields = Object.keys(tomato).filter(
    (f) => !['id', 'wikidataId', 'references', 'scientificName', 'family'].includes(f),
  );
  const taxonomy = { id: 'wikidata', fields: ['scientificName', 'family'] };
  tomato.references = [taxonomy, { id: 'umn-companion-planting', fields: valueFields }];
  assert.deepEqual(
    validate(data).filter((e) => e.includes('tomato.yaml')),
    [],
    'Wikidata covers taxonomy; the reference covers the rest',
  );

  tomato.references = [
    { id: 'umn-companion-planting', fields: valueFields.filter((f) => f !== 'soilPh') },
    { id: 'no-such-guide', fields: ['soilPh', 'rootstocks'] },
  ];
  const errors = validate(data).join('\n');
  assert.match(errors, /tomato.yaml references: unknown reference "no-such-guide"/);
  assert.match(errors, /tomato.yaml: references cite rootstocks, which it does not have/);

  tomato.references = [taxonomy, { id: 'umn-companion-planting', fields: ['spacingCm'] }];
  const missing = validate(data).find((e) => e.includes('no reference cites')) ?? '';
  assert.match(missing, /soilPh/);
  assert.match(missing, /cropCoefficients/);
  assert.doesNotMatch(missing, /spacingCm|scientificName/);
});

test('a deprecated crop or variety may name a replacement that is still current (#57)', () => {
  const data = clone(load());
  const carrot = data.crops.find((c) => c.crop.id === 'carrot').crop;
  const [first, second] = carrot.varieties;
  first.deprecated = 'No longer sold.';
  first.replacedBy = second.id;
  carrot.deprecated = 'Split into two crops.';
  carrot.replacedBy = 'okra';
  assert.deepEqual(validate(data), [], 'a replacement that exists and is current is fine');

  delete first.deprecated;
  second.replacedBy = 'carrot-nowhere';
  second.deprecated = 'Gone.';
  carrot.replacedBy = 'carrot';
  const errors = validate(data).join('\n');
  assert.match(errors, /variety "carrot-[a-z-]+": replacedBy is only for a deprecated record/);
  assert.match(errors, /replacedBy "carrot-nowhere" is not another record here/);
  assert.match(errors, /crops "carrot": replacedBy "carrot" is not another record here/);

  delete first.replacedBy;
  first.deprecated = 'Gone too.';
  second.replacedBy = first.id;
  assert.match(validate(data).join('\n'), /is deprecated too/);
});

test('catches values that pass the schema but cannot be right', () => {
  const data = clone(load());
  const tomato = tomatoOf(data).crop;
  tomato.windows.transplant = { frost: 'last', weeksEarliest: -2, weeksLatest: 1 };
  tomato.windows.indoorStart = { frost: 'last', weeksEarliest: -6, weeksLatest: -1 };
  tomato.germinationDays = { min: 5, max: tomato.daysToMaturity.min };
  tomato.spacingCm = { inRow: 90, betweenRows: 50 };
  const carrot = data.crops.find((c) => c.crop.id === 'carrot').crop;
  carrot.windows.indoorStart = { frost: 'last', weeksEarliest: -6, weeksLatest: -4 };
  const apple = data.crops.find((c) => c.crop.id === 'apple').crop;
  apple.rootstocks.dwarf.spacingCm.inRow = 900;
  apple.spacingCm.inRow = 400;
  const errors = validate(data).join('\n');
  assert.match(
    errors,
    /tomato.yaml: a frost-tender crop cannot go outside before the last frost \(windows.transplant\)/,
  );
  assert.match(errors, /tomato.yaml: indoor start must end before transplanting begins/);
  assert.match(errors, /tomato.yaml: germination must finish before the crop matures/);
  assert.match(errors, /tomato.yaml: spacingCm rows cannot be closer than plants in a row/);
  assert.match(errors, /carrot.yaml: an indoor start needs a transplant window/);
  assert.match(errors, /apple.yaml: rootstocks.dwarf must be no larger than rootstocks.semiDwarf/);
  assert.match(errors, /apple.yaml: spacingCm is the default .* must match rootstocks.semiDwarf/);
});

test('rejects values outside the schema', () => {
  const data = clone(load());
  const tomato = tomatoOf(data).crop;
  tomato.habit = 'bush';
  tomato.spacingCm.inRow = -5;
  delete tomato.feeding;
  const errors = validate(data).join('\n');
  assert.match(errors, /must have required property 'feeding'/);
  assert.match(errors, /\/habit must be equal to one of the allowed values/);
  assert.match(errors, /\/spacingCm\/inRow must be > 0/);
});

test('builds a release with a fixed version and metric units', () => {
  const release = build(load(), '0.1.0');
  assert.equal(release.version, '0.1.0');
  assert.deepEqual(release.units, { length: 'cm', temperature: 'C' });
  assert.ok(release.crops.some((c) => c.id === 'tomato'));
  assert.throws(() => build(load(), 'v1'), /MAJOR.MINOR.PATCH/);
});

test('the Wikidata check reports unknown names and family differences', () => {
  const crops = [
    { id: 'a', scientificName: 'Known one', family: 'solanaceae' },
    { id: 'b', scientificName: 'Other family', family: 'solanaceae' },
    { id: 'c', scientificName: 'Not there', family: 'rosaceae' },
  ];
  const row = (name, family) => ({
    name: { value: name },
    ...(family && { familyName: { value: family } }),
  });
  const problems = compare(crops, [
    row('Known one', 'Solanaceae'),
    row('Other family', 'Rosaceae'),
  ]);
  assert.deepEqual(problems, [
    'b: family is solanaceae, Wikidata says rosaceae',
    'c: Wikidata has no taxon named "Not there"',
  ]);
  assert.match(buildQuery(['A b']), /VALUES \(\?name \?genusName\) \{ \("A b" "A"\) \}/);
});

test('the Wikidata check falls back to the genus when the taxon reaches no family', () => {
  const crop = { id: 'a', scientificName: 'Brassica rapa', family: 'brassicaceae' };
  const row = (genusFamily) => ({
    name: { value: 'Brassica rapa' },
    genusFamilyName: { value: genusFamily },
  });
  const notes = [];
  assert.deepEqual(compare([crop], [row('Brassicaceae')], notes), []);
  assert.deepEqual(notes, [
    'a: "Brassica rapa" reaches no family on Wikidata; checked by its genus',
  ]);
  assert.deepEqual(compare([crop], [row('Rosaceae')]), [
    'a: family is brassicaceae, Wikidata says rosaceae',
  ]);
  // The taxon's own family wins: its genus cannot hide a difference.
  assert.deepEqual(
    compare([crop], [{ ...row('Brassicaceae'), familyName: { value: 'Rosaceae' } }]),
    ['a: family is brassicaceae, Wikidata says rosaceae'],
  );
});

test('the Wikidata check reports an item that is not the named taxon', () => {
  const item = (name, q) => ({
    name: { value: name },
    item: { value: `http://www.wikidata.org/entity/${q}` },
    familyName: { value: 'Solanaceae' },
  });
  const crop = { id: 'a', scientificName: 'Known one', family: 'solanaceae' };
  assert.deepEqual(compare([{ ...crop, wikidataId: 'Q1' }], [item('Known one', 'Q1')]), []);
  assert.deepEqual(compare([{ ...crop, wikidataId: 'Q2' }], [item('Known one', 'Q1')]), [
    'a: Q2 is not the Wikidata item named "Known one"',
  ]);
});

test('spacing must fit the habit, so a value in the wrong unit fails', () => {
  const data = clone(load());
  const tomato = tomatoOf(data).crop;
  tomato.spacingCm = { inRow: 450 };
  assert.match(
    validate(data).join('\n'),
    /spacingCm.inRow is 450 cm; a herbaceous is spaced 2–150 cm/,
  );
  tomato.spacingCm = { inRow: 1 };
  assert.match(validate(data).join('\n'), /Is it in another unit\?/);
});

test('consistency: variety maturity, tender perennials, and soil temperature', () => {
  const data = clone(load());
  const tomato = tomatoOf(data).crop;
  tomato.varieties[0].daysToMaturity = {
    min: tomato.daysToMaturity.min - 10,
    max: tomato.daysToMaturity.max,
  };
  tomato.lifeCycle = 'perennial';
  tomato.hardinessZones = { min: 5, max: 11 };
  tomato.minSoilTemperatureC = tomato.temperatureC.optimal + 1;
  const errors = validate(data).join('\n');
  assert.match(errors, /daysToMaturity must sit within the crop's/);
  assert.match(errors, /frost-tender perennial cannot survive winter below zone 9/);
  assert.match(errors, /minSoilTemperatureC .* is above the optimal air temperature/);
});

test('the completeness report lists optional fields each crop leaves out', () => {
  const report = completeness(load());
  assert.match(report, /^## Completeness/);
  const withTemperature = load().crops.filter((c) => c.crop.temperatureC).length;
  assert.match(report, new RegExp(`\\| \`temperatureC\` \\| ${withTemperature} \\|`));
  assert.match(report, /\| apple \| [^|]*temperatureC/);
});

test('a built release matches the release-file schema', () => {
  const schema = (name) =>
    JSON.parse(readFileSync(new URL(`../schema/${name}`, import.meta.url), 'utf8'));
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  for (const name of ['crop.schema.json', 'reference.schema.json']) ajv.addSchema(schema(name));
  const check = ajv.compile(schema('catalog.schema.json'));
  assert.ok(check(build(load(), '1.2.3')), JSON.stringify(check.errors));
  assert.equal(check({ ...build(load(), '1.2.3'), license: 'CC-BY-4.0' }), false);
});

test('release notes list what was added, removed, and changed', () => {
  const before = build(load(), '0.1.0');
  const after = structuredClone(before);
  after.version = '0.2.0';
  after.crops = after.crops.filter((c) => c.id !== 'okra');
  const tomato = after.crops.find((c) => c.id === 'tomato');
  tomato.spacingCm = { inRow: 50 };
  tomato.varieties[0].name = 'Renamed';
  tomato.varieties.push({ id: 'tomato-roma', name: 'Roma' });
  after.crops.push({ ...structuredClone(tomato), id: 'not-a-crop', varieties: [] });
  const notes = releaseNotes(before, after);
  assert.match(notes, /since v0\.1\.0/);
  assert.match(notes, /\*\*Crops added \(1\):\*\* not-a-crop/);
  assert.match(notes, /\*\*Crops removed \(1\):\*\* okra/);
  assert.match(notes, /- `spacingCm` \(1\): tomato/);
  assert.match(notes, /- `varieties` \(1\): tomato/);
  assert.match(notes, /\*\*Varieties added \(1\):\*\* tomato-roma/);
  assert.doesNotMatch(notes, /Deprecated/);
  const okra = structuredClone(before.crops.find((c) => c.id === 'okra'));
  after.crops.push({ ...okra, deprecated: 'Grown as another crop.' });
  tomato.varieties[0].deprecated = 'No longer sold.';
  const retiredNotes = releaseNotes(before, after);
  const line = retiredNotes.match(/\*\*Deprecated \(2\):\*\* (.*)/)?.[1] ?? '';
  assert.deepEqual(line.split(', ').sort(), ['okra', tomato.varieties[0].id].sort());
  assert.doesNotMatch(retiredNotes, /Crops removed/);
  assert.match(releaseNotes(after, after), /Nothing changed\./);
  assert.match(releaseNotes(null, after), /since nothing \(first release\)/);
});

test('release notes list pests and companion pairs added, removed, and changed', () => {
  const before = build(load(), '0.1.0');
  const after = structuredClone(before);
  const [gone, edited] = after.pests;
  after.pests = after.pests.filter((p) => p !== gone);
  edited.names.en = 'Renamed';
  after.pests.push({ ...structuredClone(edited), id: 'new-pest' });
  const [pair] = after.companions;
  after.companions.push({ ...structuredClone(pair), crops: ['zz-b', 'zz-a'], kind: 'hinders' });
  pair.reason = 'Changed.';
  const notes = releaseNotes(before, after);
  assert.match(notes, /\*\*Pests added \(1\):\*\* new-pest/);
  assert.match(notes, new RegExp(`\\*\\*Pests removed \\(1\\):\\*\\* ${gone.id}\\n`));
  assert.match(notes, new RegExp(`\\*\\*Pests changed \\(1\\):\\*\\* ${edited.id}\\n`));
  assert.match(notes, /\*\*Companion pairs added \(1\):\*\* zz-a \+ zz-b \(hinders\)/);
  const key = `${[...pair.crops].sort().join(' + ')} (${pair.kind})`;
  assert.ok(notes.includes(`**Companion pairs changed (1):** ${key}\n`), notes);
  assert.doesNotMatch(notes, /No crop|Nothing changed/);
});

test('release notes group a field changed in every crop', () => {
  const before = build(load(), '0.1.0');
  const after = structuredClone(before);
  for (const crop of after.crops) crop.soilPh = { min: 3, max: 10 };
  assert.match(
    releaseNotes(before, after),
    new RegExp(`- \`soilPh\`: every crop \\(${after.crops.length}\\)`),
  );
});

test('the changelog gives a version its notes', () => {
  const text = '# Changelog\n\n## Unreleased\n\n## v0.2.0\n\nAdded pH.\n\n## v0.1.0\n\nFirst.\n';
  assert.equal(changelogSection(text, '0.2.0'), 'Added pH.');
  assert.equal(changelogSection(text, '0.1.0'), 'First.');
  assert.equal(changelogSection(text, '0.3.0'), null);
  assert.equal(changelogSection('## v0.2.0\n\n## v0.1.0\n', '0.2.0'), null);
  // The real changelog has notes for every version released so far.
  const real = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8');
  assert.ok(changelogSection(real, '0.2.0'));
  assert.ok(changelogSection(real, '0.1.0'));
});

test('a fall sowing counts from the first frost, and soil pH runs low to high', () => {
  const data = clone(load());
  const lettuce = data.crops.find((c) => c.crop.id === 'lettuce').crop;
  lettuce.windows.fallSow.frost = 'last';
  lettuce.soilPh = { min: 7, max: 6 };
  const errors = validate(data).join('\n');
  assert.match(errors, /windows.fallSow is a fall sowing, counted from the first fall frost/);
  assert.match(errors, /soilPh.min is above max/);
});

test('seeds per gram runs low to high', () => {
  const data = clone(load());
  const lettuce = data.crops.find((c) => c.crop.id === 'lettuce').crop;
  lettuce.seedsPerGram = { min: 900, max: 700 };
  assert.match(validate(data).join('\n'), /seedsPerGram.min is above max/);
});

test('a crop coefficient peaks mid-season', () => {
  const data = clone(load());
  const tomato = data.crops.find((c) => c.crop.id === 'tomato').crop;
  tomato.cropCoefficients.initial = 1.2;
  assert.match(validate(data).join('\n'), /cropCoefficients.mid is the peak/);
});

test("a rootstock's crop coefficients peak mid-season, and the semi-dwarf's are the crop's", () => {
  const data = clone(load());
  const cherry = data.crops.find((c) => c.crop.id === 'sweet-cherry').crop;
  cherry.rootstocks.dwarf.cropCoefficients.end = 1.1;
  cherry.rootstocks.semiDwarf.cropCoefficients.mid = 1;
  const errors = validate(data).join('\n');
  assert.match(errors, /rootstocks.dwarf.cropCoefficients.mid is the peak/);
  assert.match(errors, /cropCoefficients is the default for an unknown rootstock/);
});

test('a companion pair says what it does, how well it is known, and where', () => {
  const data = clone(load());
  data.companions = [
    {
      crops: ['tomato', 'basil'],
      kind: 'helps',
      benefits: ['shares-pests'],
      evidence: 'research',
      reason: 'x',
      shownIn: [{ where: 'Iowa', zones: { min: 6, max: 5 } }],
    },
    {
      crops: ['tomato', 'potato'],
      kind: 'hinders',
      benefits: [],
      evidence: 'hearsay',
      reason: 'x',
      shownIn: [],
    },
    {
      crops: ['tomato', 'potato'],
      kind: 'hinders',
      benefits: ['shares-pests'],
      evidence: 'traditional',
      reason: 'x',
      shownIn: [{ where: 'Anywhere' }],
    },
  ];
  const errors = validate(data).join('\n');
  assert.match(errors, /"shares-pests" is not a benefit of a pair that helps/);
  assert.match(errors, /research evidence needs a reference/);
  assert.match(errors, /zones.min is above max/);
  assert.match(errors, /benefits must list what the pairing does/);
  assert.match(errors, /evidence must be one of research, extension, traditional/);
  assert.match(errors, /shownIn must say where the evidence comes from/);
  // Lore needs no reference.
  assert.doesNotMatch(errors, /companions.yaml\[2\]/);
});

test('the changelog makes release notes in the template layout', () => {
  const text = [
    '# Changelog',
    '',
    '## Unreleased',
    '',
    '### Summary',
    '',
    'Okra and better pea spacing.',
    '',
    '### New features',
    '',
    '- Adds okra.',
    '',
    '### Bug fixes',
    '',
    '- Fixes the pea spacing.',
    '',
    '## v0.2.2',
    '',
    'Companion plants.',
    '',
  ].join('\n');
  assert.deepEqual(changelogProblems(text), []);
  assert.match(changelogProblems(text.replace('### Bug fixes', '### Fixes'))[0], /### Fixes/);
  assert.match(changelogProblems('## v0.1.0\n')[0], /Unreleased/);

  const cut = cutChangelog(text, '0.3.0', '2026-12-01');
  assert.match(cut, /^## Unreleased\n\n### Summary\n/m);
  assert.match(cut, /^## v0\.3\.0 \(2026-12-01\)$/m);
  assert.throws(() => cutChangelog(cut, '0.3.0', '2026-12-02'), /already has v0\.3\.0/);
  assert.throws(() => cutChangelog(text, 'soon', '2026-12-02'), /1\.2\.3/);
  assert.throws(() => cutChangelog(text, '0.3.0', '2026-02-30'), /real day/);
  assert.throws(() => cutChangelog(text, '0.3.0', undefined), /real day/);
  // A released version needs a Summary; an empty one is cut, then caught.
  const bare = cutChangelog(
    text.replace('Okra and better pea spacing.\n', ''),
    '0.3.0',
    '2026-12-01',
  );
  assert.match(
    changelogProblems(bare).join('\n'),
    /v0\.3\.0 \(2026-12-01\)" needs a "### Summary"/,
  );
  assert.deepEqual(changelogProblems(cut), []);

  const notes = changelogNotes(cut, '0.3.0');
  // The release is titled with the version; the notes start with the Summary.
  assert.match(notes, /^## Summary\n\nOkra and better pea spacing\./);
  assert.match(notes, /## New features\n\n- Adds okra\./);
  assert.match(notes, /## Improvements\n\nNone in this release\./);
  assert.match(notes, /## Security\n\nNot applicable/);
  // An entry written before the template becomes its Summary.
  assert.match(changelogNotes(cut, '0.2.2'), /## Summary\n\nCompanion plants\./);
  assert.equal(changelogNotes(cut, '9.9.9'), null);
  // The real changelog can make notes.
  const real = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8');
  assert.deepEqual(changelogProblems(real), []);
});

test('named rootstocks: ids unique per crop, size in order, spacing checked', () => {
  const data = clone(load());
  const apple = data.crops.find((c) => c.crop.id === 'apple').crop;
  apple.rootstocks.dwarf.named = [
    { id: 'm9', name: 'M.9', sizePercent: { min: 50, max: 35 } },
    { id: 'm9', name: 'M.9 again', spacingCm: { inRow: 300, betweenRows: 100 } },
  ];
  const errors = validate(data).join('\n');
  assert.match(errors, /rootstock id "m9" is used twice/);
  assert.match(errors, /rootstock "m9" sizePercent.min is above max/);
  assert.match(errors, /rootstock "m9" spacingCm rows cannot be closer than plants in a row/);
});

test("a named rootstock's minZone is a USDA zone the crop grows in (#112)", () => {
  const data = clone(load());
  const apple = data.crops.find((c) => c.crop.id === 'apple').crop;
  apple.rootstocks.dwarf.named = [
    { id: 'too-warm', name: 'Too warm', minZone: apple.hardinessZones.max + 1 },
    { id: 'fine', name: 'Fine', minZone: apple.hardinessZones.min },
  ];
  const errors = validate(data).join('\n');
  assert.match(errors, /rootstock "too-warm" minZone is above the crop's warmest zone \(9\)/);
  assert.doesNotMatch(errors, /"fine"/);
  apple.rootstocks.dwarf.named = [{ id: 'no-zone', name: 'No zone', minZone: 0 }];
  assert.match(validate(data).join('\n'), /named\/0\/minZone must be >= 1/);
});

test('a pest says what it attacks, when to look, and controls in IPM order', () => {
  const data = clone(load());
  const good = clone(data.pests.find((p) => p.id === 'aphids'));
  data.pests = [
    { ...clone(good), id: 'Bad Id', kind: 'fungus', crops: ['tomato', 'tomato', 'kudzu'] },
    {
      ...clone(good),
      id: 'chemical-only',
      scout: { stages: ['harvest'] },
      controls: { conventional: ['malathion'], magic: ['wishing'] },
    },
    { ...clone(good), id: 'no-regions', regions: [] },
    { ...clone(good), id: 'unnamed', names: { fr: 'Puceron', 'en-us': 'x' }, aliases: ['', 3] },
    clone(good),
    clone(good),
  ];
  const errors = validate(data).join('\n');
  assert.match(errors, /id must be lower case with hyphens/);
  assert.match(errors, /kind must be one of insect, mite, disease/);
  assert.match(errors, /unknown crop "kudzu"/);
  assert.match(errors, /a crop is listed twice/);
  assert.match(errors, /scout stage "harvest" is not one of/);
  assert.match(errors, /controls.magic is not one of/);
  assert.match(
    errors,
    /conventional products depend on what a country allows; put them under regions/,
  );
  assert.match(errors, /IPM reaches for a cultural, physical, or biological control first/);
  assert.match(errors, /no-regions: regions must give the guidance for at least one place/);
  assert.match(errors, /unnamed: names.en is required/);
  assert.match(errors, /unnamed: names.en-us must be a name under a locale such as en or pt-BR/);
  assert.match(errors, /unnamed: aliases must be a list of other names/);
  assert.match(errors, /pests.yaml: duplicate id "aphids"/);
  // The companion pairs that name aphids still find them.
  assert.doesNotMatch(errors, /unknown pest "aphids"/);
});

test('regional guidance names its country, and fits where the pest occurs', () => {
  const data = clone(load());
  const good = clone(data.pests.find((p) => p.id === 'aphids'));
  const region = good.regions[0];
  data.pests = [
    {
      ...good,
      regions: [
        { ...region, country: 'usa', when: ' ', reference: '', zones: { min: 6, max: 5 } },
        { ...region, controls: { organic: [''] } },
      ],
    },
    {
      ...good,
      id: 'abroad',
      occursIn: { countries: ['AU', 'nz'], reference: '', references: ['eppo-gd'] },
    },
    {
      ...good,
      id: 'listed',
      occursIn: { countries: ['US', 'CA'], reference: 'EPPO', references: ['eppo-gd'] },
    },
  ];
  const errors = validate(data).filter((e) => e.startsWith('pests.yaml'));
  assert.deepEqual(errors, [
    'pests.yaml[0] aphids regions[0]: country must be an ISO 3166 code, such as US',
    'pests.yaml[0] aphids regions[0]: zones.min is above max',
    'pests.yaml[0] aphids regions[0]: when is required',
    'pests.yaml[0] aphids regions[0]: reference is required',
    'pests.yaml[0] aphids regions[1]: controls.organic must be a list of steps',
    'pests.yaml[1] abroad: occursIn country "nz" is not an ISO 3166 code',
    'pests.yaml[1] abroad: occursIn needs a reference',
    'pests.yaml[1] abroad regions[0]: US is not in occursIn',
  ]);
});

test('a companion pair names only real pests, and only when it acts on pests', () => {
  const data = clone(load());
  const pair = {
    crops: ['tomato', 'basil'],
    kind: 'helps',
    evidence: 'traditional',
    reason: 'x',
    shownIn: [{ where: 'Anywhere' }],
  };
  data.companions = [
    { ...pair, benefits: ['deters-pests'], pests: ['aphids', 'gremlins'] },
    { ...pair, benefits: ['support'], pests: ['aphids'] },
  ];
  const errors = validate(data).filter((e) => e.startsWith('companions.yaml'));
  assert.deepEqual(errors, [
    'companions.yaml[0]: unknown pest "gremlins"',
    'companions.yaml[1]: only a pair that acts on pests may name pests',
  ]);
});

test('citations name ids from references.yaml, and every reference is cited', () => {
  const data = clone(load());
  const pair = data.companions.find((c) => c.evidence !== 'traditional');
  delete pair.references;
  data.pests[0].regions[0].references = ['umn-aphids', 'no-such-guide'];
  data.references.push(
    { id: 'Bad_Id', title: 'x', publisher: 'y', kind: 'blog', url: 'http://example.org' },
    { id: 'unused-guide', title: 'x', publisher: 'y', kind: 'extension' },
  );
  const errors = validate(data).join('\n');
  assert.match(errors, /references must cite ids from references.yaml/);
  assert.match(errors, /unknown reference "no-such-guide"/);
  assert.match(errors, /Bad_Id: \/id must match pattern/);
  assert.match(errors, /Bad_Id: \/kind must be equal to one of the allowed values/);
  assert.match(errors, /Bad_Id: \/url must match pattern/);
  assert.match(errors, /unused-guide: \/ must have required property 'note'/);
  assert.match(errors, /unused-guide: nothing cites it; remove it/);
});

test('REUSE.toml credits OpenFarm for exactly the icons CREDITS.md says came from it', () => {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  const credits = read('icons/CREDITS.md');
  const list = (heading) =>
    credits
      .match(new RegExp(`${heading}([\\s\\S]*?)\\.\\n`))[1]
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean);
  const same = list('under the same name:');
  const renamed = [...credits.matchAll(/^\| `([a-z0-9-]+)\.svg`/gm)].map((m) => m[1]);
  const drawn = list('with the rest of it:\n');
  const fromOpenFarm = [...same, ...renamed];

  const toml = read('REUSE.toml');
  const block = toml.slice(toml.indexOf('open-crop-icons'));
  const credited = [...block.matchAll(/"icons\/([a-z0-9-]+)\.svg"/g)]
    .map((m) => m[1])
    .filter((name) => !name.startsWith('generic-'));
  assert.deepEqual(credited.sort(), fromOpenFarm.sort());

  // Every crop icon is credited one way or the other.
  const icons = readdirSync(new URL('../icons', import.meta.url))
    .filter((f) => f.endsWith('.svg') && !f.startsWith('generic-'))
    .map((f) => f.slice(0, -4));
  const known = new Set([...fromOpenFarm, ...drawn]);
  assert.deepEqual(
    icons.filter((name) => !known.has(name)),
    [],
    'icons missing from icons/CREDITS.md',
  );
  assert.deepEqual(
    fromOpenFarm.filter((name) => drawn.includes(name)),
    [],
    'an icon both taken and drawn',
  );
});

test('the wording check flags 8 words in a row shared with a source, and nothing shorter', async () => {
  const { words, pageText, shingles, copiedRuns, citedValues, RUN } =
    await import('../scripts/wording.mjs');
  assert.equal(RUN, 8);
  assert.deepEqual(words('Hand-pick, then CRUSH—the eggs!'), [
    'hand',
    'pick',
    'then',
    'crush',
    'the',
    'eggs',
  ]);
  const page = shingles(
    words(
      pageText(
        '<html><script>var x = 1;</script><p>Remove or bury plants at the end of the season.</p>' +
          '<p>Use insecticidal soap.</p></html>',
      ),
    ),
  );
  // A sentence copied with other punctuation and case is still found, merged into one run.
  assert.deepEqual(
    copiedRuns('Use clean seed; remove or bury plants at the END of the season.', page),
    ['remove or bury plants at the end of the season'],
  );
  // A short shared phrase is fine, and so is the same fact in other words.
  assert.deepEqual(copiedRuns('Spray insecticidal soap on both sides of the leaves.', page), []);
  assert.deepEqual(copiedRuns('Once the season ends, clear away or bury the plants.', page), []);
  // Entities are decoded once: an escaped one stays as text.
  assert.equal(pageText('Salt &amp;nbsp; pepper&nbsp;&rsquo;s').trim(), "Salt &nbsp; pepper 's");
  // Scripts are not page text.
  assert.equal(
    [...page].some((s) => s.includes('var')),
    false,
  );

  const values = citedValues(
    [
      {
        id: 'aphids',
        signs: 'Small insects.',
        controls: { physical: ['Hose them off.'] },
        occursIn: { references: ['eppo-gd'] },
        regions: [
          {
            where: 'Minnesota, USA',
            when: 'All season.',
            threshold: null,
            controls: { organic: ['Soap.'] },
            references: ['umn-aphids'],
          },
        ],
      },
    ],
    [{ crops: ['basil', 'tomato'], kind: 'helps', reason: 'Fewer thrips.', references: ['x'] }],
    [
      {
        id: 'basil',
        notes: 'Pinch the tips.',
        varieties: [{ name: 'Genovese', notes: 'Large leaves.' }, { name: 'Thai' }],
        references: [
          { id: 'guide', fields: ['notes', 'spacingCm'] },
          { id: 'catalog', fields: ['varieties'] },
        ],
      },
      { id: 'dill', notes: 'Self-sows.' },
    ],
  );
  assert.deepEqual(
    values.map((v) => [v.where, v.text, v.refs]),
    [
      ['pests/aphids', 'Small insects.', ['umn-aphids', 'eppo-gd']],
      ['pests/aphids', 'Hose them off.', ['umn-aphids', 'eppo-gd']],
      ['pests/aphids (Minnesota, USA)', 'All season.', ['umn-aphids']],
      ['pests/aphids (Minnesota, USA)', 'Soap.', ['umn-aphids']],
      ['companions/basil+tomato (helps)', 'Fewer thrips.', ['x']],
      ['crops/basil', 'Pinch the tips.', ['guide']],
      ['crops/basil (Genovese)', 'Large leaves.', ['catalog']],
      ['crops/dill', 'Self-sows.', []],
    ],
  );
});

test('on a pull request the wording check takes only values added or changed, or whose source moved', async () => {
  const { changedValues } = await import('../scripts/wording.mjs');
  const refs = (entries) => new Map(entries.map(([id, url]) => [id, { id, url }]));
  const base = [
    { where: 'crops/a', text: 'Same.', refs: ['g', 'h'] },
    { where: 'crops/b', text: 'Old words.', refs: ['g'] },
    { where: 'crops/c', text: 'Same source, new address.', refs: ['m'] },
  ];
  const head = [
    { where: 'crops/a', text: 'Same.', refs: ['h', 'g'] },
    { where: 'crops/b', text: 'New words.', refs: ['g'] },
    { where: 'crops/c', text: 'Same source, new address.', refs: ['m'] },
    { where: 'crops/d', text: 'A new crop.', refs: ['n'] },
  ];
  const changed = changedValues(
    head,
    base,
    refs([
      ['g', 'https://g'],
      ['h', 'https://h'],
      ['m', 'https://m/new'],
      ['n', 'https://n'],
    ]),
    refs([
      ['g', 'https://g'],
      ['h', 'https://h'],
      ['m', 'https://m/old'],
    ]),
  );
  assert.deepEqual(
    changed.map((v) => v.where),
    ['crops/b', 'crops/c', 'crops/d'],
  );
});

test('the wording check reads a few pages at once, but one at a time per publisher', async () => {
  const { inTurns } = await import('../scripts/wording.mjs');
  // 12 pages from 6 publishers: a.org has four, the others two or one.
  const pages = ['a', 'a', 'a', 'a', 'b', 'b', 'c', 'c', 'd', 'e', 'f', 'f'].map((host, i) => ({
    host,
    i,
  }));
  const open = new Map();
  let most = 0;
  const done = [];
  await inTurns(
    pages,
    (p) => p.host,
    async (p) => {
      assert.equal(open.get(p.host) ?? 0, 0, `two pages from ${p.host} at once`);
      open.set(p.host, 1);
      most = Math.max(
        most,
        [...open.values()].reduce((sum, n) => sum + n, 0),
      );
      await new Promise((resolve) => setImmediate(resolve));
      open.set(p.host, 0);
      done.push(p.i);
    },
    { limit: 3 },
  );
  assert.equal(most, 3);
  assert.deepEqual(
    done.sort((x, y) => x - y),
    pages.map((p) => p.i),
  );
});

/** A one-page PDF showing each of `lines`, built by hand so the test needs no file. */
function pdfWith(lines) {
  const text = lines
    .map((line, i) => `BT /F1 12 Tf 72 ${720 - i * 16} Td (${line}) Tj ET`)
    .join('\n');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((body, i) => {
    const at = pdf.length;
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return at;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const at of offsets) pdf += `${String(at).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(pdf);
}

test('the wording check reads the text of a PDF source, every line of it', async () => {
  const { pdfText, words, shingles, copiedRuns } = await import('../scripts/wording.mjs');
  const pdf = pdfWith([
    'Sow seed half an inch deep in rows',
    'eighteen inches apart once the soil is warm.',
  ]);
  const page = shingles(words(await pdfText(pdf)));
  // A run that crosses the PDF's line break still counts as copied.
  assert.deepEqual(copiedRuns('Sow seed half an inch deep in rows eighteen inches apart.', page), [
    'sow seed half an inch deep in rows eighteen inches apart',
  ]);
  assert.deepEqual(copiedRuns('Plant seeds shallowly, about 18 inches between rows.', page), []);
});

test('the wording check waits between two pages from one publisher, not between publishers', async () => {
  const { inTurns } = await import('../scripts/wording.mjs');
  const waits = [];
  const started = [];
  await inTurns(
    ['a1', 'a2', 'a3', 'b1'],
    (page) => page[0],
    async (page) => {
      started.push(page);
    },
    { limit: 1, gapMs: 3_000, wait: async (ms) => waits.push(ms) },
  );
  assert.deepEqual(started, ['a1', 'a2', 'a3', 'b1']);
  // a2 and a3 each wait for nearly the whole gap after the page before; b1 does not wait.
  assert.equal(waits.length, 2);
  for (const ms of waits) assert.ok(ms > 2_900 && ms <= 3_000, `waited ${ms} ms`);
});
