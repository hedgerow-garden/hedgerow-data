import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filesNeedingLine } from '../scripts/changelog-needed.mjs';

const base = JSON.stringify({
  name: 'x',
  license: 'CC0-1.0',
  scripts: { validate: 'node scripts/catalog.mjs validate' },
  devDependencies: { prettier: '3.10.1' },
});
const scriptOnly = base.replace('catalog.mjs validate', 'catalog.mjs validate --strict');
const devOnly = base.replace('3.10.1', '3.11.0');
const licence = base.replace('CC0-1.0', 'MIT');
const needs = (files, left = base, right = base) => filesNeedingLine(files, left, right);

test('changes only contributors see need no line', () => {
  assert.deepEqual(needs(['.github/workflows/validate.yml', '.github/ISSUE_TEMPLATE/x.yml']), []);
  assert.deepEqual(needs(['scripts/catalog.mjs', 'test/catalog.test.mjs']), []);
  assert.deepEqual(needs(['CONTRIBUTING.md', 'AGENTS.md', 'REUSE.toml']), []);
  assert.deepEqual(needs(['.npmrc', '.nvmrc']), []);
  assert.deepEqual(needs(['icons/library/okra.svg']), []);
  assert.deepEqual(needs(['package.json'], base, scriptOnly), []);
  assert.deepEqual(needs(['package.json', 'package-lock.json'], base, devOnly), []);
  assert.deepEqual(needs(['CHANGELOG.md']), []);
  assert.deepEqual(needs([]), []);
});

test('anything a release ships needs a line', () => {
  assert.deepEqual(needs(['crops/okra.yaml', 'scripts/catalog.mjs']), ['crops/okra.yaml']);
  assert.deepEqual(needs(['pests.yaml', 'companions.yaml']), ['pests.yaml', 'companions.yaml']);
  assert.deepEqual(needs(['schema/crop.schema.json']), ['schema/crop.schema.json']);
  assert.deepEqual(needs(['icons/okra.svg', 'icons/CREDITS.md']), [
    'icons/okra.svg',
    'icons/CREDITS.md',
  ]);
  assert.deepEqual(needs(['README.md', 'LICENSE']), ['README.md', 'LICENSE']);
  assert.deepEqual(needs(['package.json'], base, licence), ['package.json']);
});

test('package.json key order alone is no change', () => {
  const reordered = JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(base)).reverse()));
  assert.deepEqual(needs(['package.json'], base, reordered), []);
});
