import assert from 'node:assert/strict';
import { test } from 'node:test';
import { issueBody, linksIn, referencesByUrl } from '../scripts/dead-links.mjs';

const report = {
  error_map: {
    'links-to-check.txt': [{ url: 'https://gone.example/a', status: { text: '404 Not Found' } }],
  },
  timeout_map: { 'links-to-check.txt': [{ url: 'https://slow.example/b' }] },
};

test('a timeout is slow, not dead', () => {
  assert.deepEqual(linksIn(report), {
    dead: [{ url: 'https://gone.example/a', status: '404 Not Found' }],
    slow: ['https://slow.example/b'],
  });
});

test('a report without the maps is an error, so a format change cannot pass every link', () => {
  assert.throws(() => linksIn({ total: 3 }), /format changed/);
});

const TEXT = `# Research
- id: gone-guide
  title: 'A guide: with a colon'
  url: https://gone.example/a
  archive: https://web.archive.org/web/20240101000000/https://gone.example/a
- id: other
  title: Other
  url: https://slow.example/b
`;

test('references are found by url, with their archive when they have one', () => {
  const byUrl = referencesByUrl(TEXT);
  assert.deepEqual(byUrl.get('https://gone.example/a'), {
    id: 'gone-guide',
    archive: 'https://web.archive.org/web/20240101000000/https://gone.example/a',
  });
  assert.deepEqual(byUrl.get('https://slow.example/b'), { id: 'other', archive: undefined });
});

test('the issue names each dead reference and where a copy can still be read', () => {
  const body = issueBody(
    [
      { url: 'https://gone.example/a', status: '404 Not Found' },
      { url: 'https://slow.example/b', status: '410 Gone' },
    ],
    referencesByUrl(TEXT),
  );
  assert.match(
    body,
    /- `gone-guide`: https:\/\/gone\.example\/a \(404 Not Found\); archived copy: https:\/\/web\.archive\.org\/web\/20240101000000\/https:\/\/gone\.example\/a/,
  );
  assert.match(body, /- `other`: https:\/\/slow\.example\/b \(410 Gone\); no archived copy/);
});
