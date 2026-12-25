import { test } from 'node:test';
import assert from 'node:assert/strict';

const stored = new Map();
globalThis.chrome = {
  runtime: {},
  storage: {
    local: {
      async get(key) { return stored.has(key) ? { [key]: structuredClone(stored.get(key)) } : {}; },
      async set(items) { for (const [k, v] of Object.entries(items)) stored.set(k, structuredClone(v)); }
    }
  }
};
const { getHadith } = await import('../shared/hadith.js');

test('closing the popup keeps the hadith cached so far, and the next one needs no request', async (t) => {
  let requests = 0;
  const fetches = t.mock.method(globalThis, 'fetch', async () => {
    requests++;
    // The popup closes during the fourth request, so it never answers.
    if (requests > 3) return new Promise(() => {});
    return { ok: true, json: async () => ({ hadiths: [{ hadithnumber: requests, arabicnumber: requests, text: `synthetic line ${requests}` }] }) };
  });

  assert.equal((await getHadith('en')).text, 'synthetic line 1');
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.deepEqual(stored.get('hadithCacheEn').map((h) => h.text), ['synthetic line 2', 'synthetic line 3']);

  fetches.mock.mockImplementation(() => new Promise(() => {}));
  assert.equal((await getHadith('en')).text, 'synthetic line 2');
});
