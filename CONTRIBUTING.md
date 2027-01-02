# Contributing

Thank you for helping gardeners get better advice. You do not need to know
the Hedgerow app to contribute: everything here is YAML.

## Rules for data

- **Facts, in your own words.** Sowing windows, spacing, and temperatures are
  facts and can be shared freely; the wording of a book, website, or seed
  packet cannot. Never copy sentences or tables. `npm run check:wording`
  compares each value that cites a reference with the page it points to and
  flags 8 or more words in a row shared with it. In CI a pull request checks
  only the values it adds or changes (`npm run check:wording -- --base
origin/main` does the same locally); the weekly run checks them all.
- **Copy nothing but CC0 or public-domain data.** Facts from extension
  guides, papers, and seed packets are restated in your own words and cited.
  Data used as is must be CC0 or public domain, as Wikidata's taxonomy is.
  Do not import from share-alike (CC BY-SA) or non-commercial sources such as
  Growstuff, Permapeople, Practical Plants, or PFAF: they would force the
  whole dataset to change license.
- **Cite every value.** Every value a crop has, from its spacing and sowing
  windows to its soil pH and crop coefficients, cites the guide, paper, or
  database it comes from in `references` (see "Citing guides and papers").
- **Names are checked against Wikidata.** `npm run verify:wikidata` (and CI on
  every crop change) confirms each scientific name exists there and has the
  family we list.
- **Seed counts are seeds per gram.** Convert a count per pound (453.6 g)
  or per ounce (28.35 g) and round to two significant figures. Where a
  source splits a crop into types (head and leaf lettuce, for example), the
  range spans all of them. `minGerminationPercent` is the US legal minimum
  for seed sold (7 CFR 201.31), not what a packet tests at. For
  `seedViabilityYears`, take the low end of a range, and the lower figure
  where two sources differ, so a packet is never called good when a source
  says it may have failed.
- **Say where advice applies.** Windows assume a temperate climate with frost.
  Put regional caveats in `notes`.

## Names in other languages

Every crop needs an English name (`names.en`). Names in other languages are
welcome from people who speak them: add `names.<locale>` (`de`, `fr`, `es`,
`pt-BR`, ...) with the name a gardener there would use for the crop, not the
fruit, an oil, or the Latin name. Cite Wikidata (CC0) where the name comes
from there, or say in the pull request that you are a speaker. Hedgerow
shows English only until a translation of the app itself is contributed;
the names are ready for it.

## Ids never change

A crop's `id` and a variety's `id` are permanent once released: apps use them
as keys, and renaming one looks to an app like deleting a plant and adding a
new one, which orphans what people planted. Fix a name in `names`, not in the
id. Choose ids with care: lower-case, hyphenated, the common English name
(`pole-bean`, `tomato-cherry`).

## Retiring a crop or variety

Never delete a crop file or a variety: that orphans plantings. Mark it
instead. `deprecated` says why, in a sentence a gardener could read
("No source shows this variety is still sold"), and `replacedBy` may name
the crop, or a variety of the same crop, to offer instead:

```yaml
- id: carrot-merida
  name: Merida
  deprecated: No source shows it is still sold.
  replacedBy: carrot-napoli
```

A replacement must exist and must not be deprecated itself. Apps keep
showing existing plantings of a deprecated record but stop offering it for
new ones; release notes list what each release deprecates. A record is
deprecated when it is wrong or cannot be backed by a reference (#78), not
merely because it is less popular.

## What counts as a breaking change

Releases follow semver, and apps importing the catalog rely on it:

- **Minor (0.x → 0.x+1, or 1.2 → 1.3):** adding crops, varieties, families,
  references, companion pairs, optional fields, or new values in a list such as
  `use` or `habit`. Apps must ignore fields they do not know and skip a crop
  they cannot read, rather than refuse the whole file.
- **Major:** removing or renaming a field, an id, or a list value; making an
  optional field required; changing a unit or what a field means.

## Companion pairs

A pair in `companions.yaml` names two crops, what the pairing does
(`benefits`), how well it is known (`evidence`: research, extension, or
traditional), where it was shown (`shownIn`, with USDA hardiness zones), and
for research or extension evidence a `reference` to the study or extension
guide. Write the reason in your own words; extension pages and papers are
references whose facts we restate, because their wording is not CC0. Advice that only appears
in gardening charts is `traditional`. A pair that deters, traps, or draws
the enemies of a pest in `pests.yaml` names it in `pests`.

## Citing guides and papers

Every guide, paper, database, or regulation behind a value is listed once in
`references.yaml`, and `schema/reference.schema.json` says what an entry
needs: an `id`, its `title`, `publisher`, `authors` and `year` where known,
its `kind` (extension, journal, report, database, regulation, or catalog),
and its `url`. A `catalog` is a seed company's page: cite one for a
variety's own facts, or for a crop value that no extension guide or paper
gives (say which in the pull request). The
validator checks the file against that schema. Prefer a DOI (`https://doi.org/...`) for a paper.
Leave the url out only when no checkable address exists, and say why in
`note`; record a publisher's reuse terms in `terms` when it states them, or
that it states none.

Entries cite references by id in `references`, beside the free-text
`reference` readers see: a companion pair with research or extension
evidence, every pest region, and every `occursIn`. The validator rejects an
unknown id, a missing citation, and a reference nothing cites.

A crop cites references for each of its values. Each entry names a reference
and the fields it supports:

```yaml
references:
  - id: wikidata
    fields: [scientificName, family]
  - id: usu-almonds
    fields: [spacingCm, hardinessZones, windows, notes]
  - id: lopez-urrea-2024
    fields: [cropCoefficients]
```

Every crop cites Wikidata for `scientificName` and `family`. Every other
value field the crop has must be cited too, `notes` included: the facts in
them come from somewhere. The validator rejects a field with no citation and
a citation of a field the crop does not have.

A citation stands without its link, so links are kept, not required to
live. After adding a reference, run `node scripts/archive.mjs`: it gives each
url an `archive`, the Wayback Machine's snapshot of it, and lists any page it
has no copy of, which you save by hand at <https://web.archive.org/save> and
run it again. A pull request fails if it adds a url that does not answer. A
weekly workflow checks every url and keeps one "Dead reference links" issue
up to date, naming each reference and its archived copy; fix the url where
the publisher moved the page, and keep the reference where it is gone.

A reference is not a data source. Read it, then write the facts in your own
words; never copy its sentences.

Guides give tree spacing for standard trees, and each rootstock's size as a
percentage of a standard tree, but rarely spacing for dwarf or semi-dwarf
trees. When no reference gives a smaller class its spacing, derive it: the
standard class's cited spacing times the largest cited `sizePercent` among
the class's named rootstocks, rounded to 10 cm. Cite the references for both
numbers under `rootstocks`, and say in the crop's `notes` that the spacing is
scaled. (ponytail: this treats spacing as linear in tree size; a guide that
gives class spacing directly replaces it.)

A named rootstock's `minZone` is the coldest USDA zone a tree on it survives.
Set it only where a reference gives a zone, never from wording such as "very
hardy". Where the reference gives two ("zone 4/5", "zone 4, sometimes 3"),
use the warmer one: the app warns from it, and a false warning costs less than
a dead tree. Cite the reference under `rootstocks`.

## Pests and diseases

An entry in `pests.yaml` follows integrated pest management (IPM), as
extension services teach it:

- `names` gives its common names by locale, as for crops (`en` required),
  and `aliases` other names it goes by, for search, where a source uses them
  (the adult's name, a regional name).
- `crops` lists the crops the guidance names as hosts. The pest lists its
  crops, the way a companion pair lists its two, so a crop file never needs to
  change for a new pest. It is not a complete host list: apps must not read a
  crop's absence as safety.
- `signs` says how to recognize it and its damage, and `scout.stages` the
  crop stages to look at (`seedling`, `vegetative`, `flowering`,
  `fruiting`), which an app can turn into a reminder from a planting's date.
- `controls` holds what works wherever the pest lives, in IPM order:
  `cultural`, `physical`, then `biological`. Every entry has at least one.
- `regions` holds what changes with place, one entry per place the guidance
  was written for: `where`, its `country` (an ISO 3166 code such as `US`),
  its USDA `zones`, `when` to look there, the `threshold` for acting where the
  guidance gives one, `controls` that depend on the place (a sowing date that
  dodges the local flight, and every product, since each country allows its
  own), and the `reference` behind it, in your own words. Add a region rather
  than changing another's: guidance from Minnesota stays Minnesota's.
- Products go in two groups, after the cultural, physical, and biological
  steps. `organic` holds active ingredients the region's country allows in
  organic growing; in the US, the National Organic Program (7 CFR 205):
  biological and botanical substances such as Bt, spinosad, neem,
  pyrethrins, and insect viruses (205.206(e)), minerals such as kaolin clay
  that 205.602 does not prohibit, and the synthetics 205.601 lists for the
  use (insecticidal soap, horticultural oils, sulfur, lime sulfur, fixed
  copper, potassium bicarbonate). `conventional` holds everything else.
  Apps show organic options by default and conventional ones only on
  request. Steps name active ingredients, least toxic first, never product
  names; apps add that the label is the law and to choose products labelled
  for organic use, since a formulation can add what the rules do not allow
  (pyrethrins with the synergist PBO are not organic). Advice that names no
  product, such as "no spray cures it", goes in `threshold`.
- `occursIn`, when a distribution reference gives it, lists the `countries`
  the pest lives in, with its `reference`. Leave it out rather than guess;
  without it, apps treat where it occurs as not known, not as absent.

## Changelog and releases

Say what your pull request changes in a line under **Unreleased** in
[CHANGELOG.md](CHANGELOG.md), under the section it belongs to (New features,
Improvements, Bug fixes, Documentation, Known issues, Deprecated features),
in plain words: "Adds okra", "Fixes the pea spacing", or "Explains how to draw
an icon". The `changelog` CI check works out from the changed files whether
your pull request needs a line (`scripts/changelog-needed.mjs`), so you never
need a label:

- **A line needed** for anything a release ships: crops, the other data
  files, the schema, the icons and their credits, the README, and the
  license.
- **No line needed** when every change is to CI (`.github/`), the scripts
  and their tests, contributor docs, the icon library (`icons/library/`), or
  only the `scripts` and `devDependencies` of `package.json`.
- If the check asks for a line you think nobody using the dataset would
  notice, say so in the pull request; a maintainer adds the `skip-changelog`
  label, which overrides it.

**When:** a release whenever the data has changed in a way apps should pick
up; the [Hedgerow roadmap](https://github.com/orgs/hedgerow-garden/projects/1) shows which app features wait on which
data.

**To release** (a maintainer):

1. Run **Actions → Prepare release → Run workflow** on `main` with the
   version (`0.3.0`). It renames **Unreleased** to `## v0.3.0 (date)`, starts
   a new empty **Unreleased**, and opens a pull request for it. Write the
   Summary there, check that the [website](https://hedgerow-garden.github.io)
   still describes the data, and merge it. The workflow opens the pull request with its
   own token, so CI starts only when you push the Summary, and the
   `changelog` check fails while the Summary is empty. It refuses a version
   whose tag, release, or entry exists, and prepares one version at a time.
   It needs **Settings → Actions → General → Allow GitHub Actions to create
   and approve pull requests**. To cut an entry by hand instead:

   ```bash
   node scripts/catalog.mjs cut 0.3.0 "$(date +%F)"
   ```

2. Run **Actions → Release → Run workflow** on `main` with the version
   (`0.3.0`). The release workflow builds the catalog and packs the icons
   (`open-garden-icons-<version>.zip`), signs both, writes the
   notes (the Summary, then each section, "None" when empty,
   then a generated list of the crops, fields, pests, and companion pairs that
   changed), and
   publishes the GitHub Release, which creates the `v0.3.0` tag. It fails if
   the changelog has no entry for the version or the release already exists.

To correct notes after a release, edit the entry and paste the output of
`node scripts/catalog.mjs changelog 0.3.0` into the GitHub Release.

## Your contribution is CC0

By opening a pull request you agree to release your contribution under
[CC0 1.0](LICENSE), the same as the rest of the dataset.

## Making a change

**Claim it first.** Comment on the issue you're taking (or open one: a
[plant data issue](https://github.com/hedgerow-garden/hedgerow-data/issues/new/choose)),
so two people don't research the same crop. Issues labelled
[`good first issue`](https://github.com/hedgerow-garden/hedgerow-data/labels/good%20first%20issue)
are good places to start.

**A small fix needs no setup.** To correct a value in one crop, open its file
under `crops/` on GitHub, click the pencil, edit, and choose "Propose
changes". GitHub forks the repository for you and opens the pull request; CI
checks it.

**For anything bigger, work locally** with Node.js **24.15** (see `.nvmrc`):
fork the repository, branch from `main`, then:

1. Edit or add a file under `crops/`. The file name is the crop id
   (`crops/pole-bean.yaml` has `id: pole-bean`); variety ids start with the
   crop id (`pole-bean-kentucky-wonder`).
2. A new crop needs an icon at `icons/<crop id>.svg`: look in
   `icons/library/` first, or draw one to the
   [icon style guide](icons/README.md). Credit it in
   [icons/CREDITS.md](icons/CREDITS.md): an icon taken from open-crop-icons
   also goes in the OpenFarm list in `REUSE.toml`, which `npm test` checks.
3. Cite every value you add or change (see "Citing guides and papers"):
   - read the guide or paper itself, not a summary of it, and take its value
     when ours differs;
   - add the reference to `references.yaml` if it is not there yet, then list
     it under the crop's `references` with the fields it supports;
   - prefer extension guides and papers; a seed catalog backs a variety's
     own facts, or a crop value only when no guide or paper gives it;
   - if no source you can read gives a value, leave it out rather than guess.
4. Run `npm ci`, then `npm run validate`, `npm test`, and
   `npm run check:wording` (it flags wording copied from a cited page).
   `npm run report` lists what each crop still lacks.
5. Add a line under **Unreleased** in `CHANGELOG.md` saying what changed
   for gardeners, such as a corrected value (see "Changelog and releases").
6. Open a pull request against `main` and fill in the template, sources
   included.

**After you open it.** On a first contribution, GitHub holds CI until a
maintainer approves it to run; after that it runs on its own. You never need
to add labels: the `changelog` check says whether your change needs a
CHANGELOG line. If a check fails for a reason that isn't yours, say so in a
comment. A maintainer reviews, usually within a few days, and may make small
fixes on your branch (leave "Allow edits by maintainers" ticked).

While working, watch for data gaps, performance gains, and pipeline or CI
improvements outside the change at hand. Do not make them in the same pull
request. Open an issue for each (type Feature or Task, the `needs triage`
label and its `area:` labels, with what, why, and rough size), and list them
in the pull request under **Noticed**. Bugs go in a
[GitHub issue](https://github.com/hedgerow-garden/hedgerow-data/issues/new/choose)
of type Bug.

To report a problem without editing YAML, open a
[plant data issue](https://github.com/hedgerow-garden/hedgerow-data/issues/new/choose).

## Reviewing a contribution

For maintainers, before approving a first contribution's CI and before
merging:

- **Read every file changed, not only the YAML.** Look hard at anything
  under `.github/`, `scripts/`, `package.json`, or `package-lock.json`: those
  run in CI or decide what is installed. The `dependencies` check lists every
  package a pull request adds and fails on a known-bad one; the lockfile check
  keeps every package on the npm registry.
- **Check the values, not only the format.** CI checks the schema and the
  citations, not whether advice is safe. Be wary of pest controls,
  products, and rates that are unusual, conventional where an organic option
  exists, or not in the cited source.
- **Icons are checked for scripts and links out,** but open a new icon to see
  that it is the drawing it claims to be.
- **Don't run a contribution on your own machine before reading it.**
  `npm ci` runs install scripts; CI has no secrets, your machine does.

## Conduct

This project follows the [Contributor Covenant 3.0](CODE_OF_CONDUCT.md).
