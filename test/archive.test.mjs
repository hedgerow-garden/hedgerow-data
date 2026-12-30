import assert from 'node:assert/strict';
import { test } from 'node:test';
import { snapshotFrom, withArchive } from '../scripts/archive.mjs';

const closest = (fields) => ({ archived_snapshots: { closest: fields } });
const SNAPSHOT = 'http://web.archive.org/web/20240101000000/https://example.org/a';

test('a loaded snapshot is given as an https address', () => {
  const answer = closest({ available: true, status: '200', url: SNAPSHOT });
  assert.equal(snapshotFrom(answer), SNAPSHOT.replace('http:', 'https:'));
});

test('no snapshot, or one of an error page, gives none', () => {
  assert.equal(snapshotFrom({ archived_snapshots: {} }), null);
  assert.equal(snapshotFrom(closest({ available: true, status: '404', url: SNAPSHOT })), null);
});

const TEXT = [
  '# Research',
  '- id: a',
  '  title: A',
  '  url: https://example.org/a',
  '- id: b',
  '  title: B',
  '  url: https://example.org/b',
  '  terms: Facts only.',
  '',
].join('\n');

test('the archive goes under the url of the named entry only', () => {
  const out = withArchive(TEXT, 'b', 'https://web.archive.org/web/20240101000000/x');
  assert.equal(
    out,
    TEXT.replace(
      '  url: https://example.org/b\n',
      '  url: https://example.org/b\n  archive: https://web.archive.org/web/20240101000000/x\n',
    ),
  );
});

test('an entry that is missing, or has no url, is an error, not a guess', () => {
  assert.throws(() => withArchive(TEXT, 'c', 'x'), /no entry c/);
  assert.throws(() => withArchive('- id: a\n  title: A\n- id: b\n  url: u\n', 'a', 'x'), /no url/);
});
