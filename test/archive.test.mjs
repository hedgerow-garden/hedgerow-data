import assert from 'node:assert/strict';
import { test } from 'node:test';
import { snapshotFrom, withArchive } from '../scripts/archive.mjs';

const closest = (fields) => ({ archived_snapshots: { closest: fields } });
const SNAPSHOT = 'http://web.archive.org/web/20240101000000/https://example.org/a';

const PAGE = 'https://example.org/a';
const loaded = (url) => closest({ available: true, status: '200', url });

test('a loaded snapshot is given as an https address', () => {
  assert.equal(snapshotFrom(loaded(SNAPSHOT), PAGE), SNAPSHOT.replace('http:', 'https:'));
});

test('the same page with or without www is still its snapshot', () => {
  const www = 'http://web.archive.org/web/20240101000000/https://www.example.org/A/';
  assert.equal(snapshotFrom(loaded(www), PAGE), www.replace('http:', 'https:'));
});

test('no snapshot, or one of an error page, gives none', () => {
  assert.equal(snapshotFrom({ archived_snapshots: {} }, PAGE), null);
  assert.equal(
    snapshotFrom(closest({ available: true, status: '404', url: SNAPSHOT }), PAGE),
    null,
  );
});

test('an answer that is not a snapshot of this site is never written', () => {
  const injected = `${SNAPSHOT}\n- id: planted\n  title: Not ours`;
  assert.equal(snapshotFrom(loaded(injected), PAGE), null);
  assert.equal(
    snapshotFrom(loaded('https://evil.example/web/20240101000000/https://example.org/a'), PAGE),
    null,
  );
  assert.equal(
    snapshotFrom(loaded('http://web.archive.org/web/20240101000000/https://other.org/a'), PAGE),
    null,
  );
  assert.equal(snapshotFrom(loaded(42), PAGE), null);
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
