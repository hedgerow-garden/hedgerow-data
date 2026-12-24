// Whether a pull request needs a line in CHANGELOG.md (CONTRIBUTING.md,
// "Changelog and releases"). The changelog is for people who use the dataset,
// so a change only contributors see needs no line: CI, the scripts and their
// tests, contributor docs, the icon library, and package.json scripts or
// development dependencies. Anything a release ships needs one: crops, the
// other data files, the schema, the released icons, the README, and the
// license.
//
// Decided from the changed files, so contributors from forks, who cannot add
// labels, are not asked for one. The skip-changelog label stays as a
// maintainer's override for what these rules cannot judge.
//
//   node scripts/changelog-needed.mjs <files> <base-package.json> <head-package.json>
//     prints "needed" and the files that need it, one per line, or "not-needed"
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const CONTRIBUTOR_EXACT = new Set([
  'AGENTS.md',
  'CLAUDE.md',
  'CONTRIBUTING.md',
  'CODE_OF_CONDUCT.md',
  'SECURITY.md',
  'REUSE.toml',
  'package-lock.json',
  '.prettierrc',
  '.prettierignore',
  '.gitignore',
  '.nvmrc',
  '.npmrc',
]);
const CONTRIBUTOR_PREFIXES = ['.github/', 'scripts/', 'test/', 'icons/library/'];

/** A file only contributors see. */
function contributorOnly(path) {
  return CONTRIBUTOR_EXACT.has(path) || CONTRIBUTOR_PREFIXES.some((p) => path.startsWith(p));
}

/** JSON with object keys sorted at every level, so key order never matters. */
function stable(value) {
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`;
  if (value && typeof value === 'object') {
    const keys = Object.keys(value).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${stable(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

/** package.json without the fields only contributors use. */
function userFacingPackage(json) {
  const { scripts: _scripts, devDependencies: _dev, ...rest } = JSON.parse(json);
  return stable(rest);
}

/** The changed files that people using the dataset could notice. */
export function filesNeedingLine(files, basePackageJson, headPackageJson) {
  const packageUnchanged =
    userFacingPackage(basePackageJson) === userFacingPackage(headPackageJson);
  return files.filter((file) => {
    if (file === 'CHANGELOG.md' || contributorOnly(file)) return false;
    if (file === 'package.json') return !packageUnchanged;
    return true;
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [filesPath, basePath, headPath] = process.argv.slice(2);
  if (!filesPath || !basePath || !headPath) {
    console.error('usage: changelog-needed.mjs <files> <base-package.json> <head-package.json>');
    process.exit(2);
  }
  const files = readFileSync(filesPath, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const read = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : '{}');
  const needing = filesNeedingLine(files, read(basePath), read(headPath));
  console.log(needing.length ? ['needed', ...needing].join('\n') : 'not-needed');
}
