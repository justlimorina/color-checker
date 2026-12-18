import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync('sw.js', 'utf8');

function makeResponse(body, status = 200) {
  return {
    body,
    status,
    type: 'basic',
    clone() { return makeResponse(body, status); }
  };
}

function makeRequest(url, { destination = '', mode = 'cors' } = {}) {
  return {
    url,
    method: 'GET',
    destination,
    mode,
    headers: new Headers()
  };
}

function loadServiceWorker({ cached = {}, network } = {}) {
  const store = new Map(Object.entries(cached));
  const listeners = new Map();
  let fetchImpl = network;

  const cache = {
    async match(request) {
      const key = typeof request === 'string' ? request : request.url;
      const hit = store.get(key);
      return hit ? hit.clone() : undefined;
    },
    async put(request, response) {
      const key = typeof request === 'string' ? request : request.url;
      store.set(key, response.clone());
    },
    async addAll() {}
  };

  const caches = {
    async open() { return cache; },
    async keys() { return []; },
    async delete() { return true; }
  };

  const self = {
    location: { origin: 'http://localhost' },
    addEventListener(type, handler) { listeners.set(type, handler); },
    skipWaiting() {}
  };

  const fetchWrapper = (...args) => fetchImpl(...args);

  new Function('self', 'caches', 'fetch', 'URL', source)(self, caches, fetchWrapper, URL);

  return { listeners, store, setNetwork(fn) { fetchImpl = fn; } };
}

async function dispatchFetch(sw, request) {
  let responsePromise;
  sw.listeners.get('fetch')({
    request,
    respondWith(promise) { responsePromise = promise; }
  });
  return responsePromise;
}

assert.ok(source.includes("'color-checker-v17'"), 'cache bumped to v17');
assert.ok(!source.includes("'color-checker-v16'"));

{
  const cssUrl = 'http://localhost/assets/styles.css';
  const sw = loadServiceWorker({
    cached: { [cssUrl]: makeResponse('old css') },
    network: async () => makeResponse('new css')
  });
  const response = await dispatchFetch(sw, makeRequest(cssUrl, { destination: 'style' }));
  assert.equal(response.body, 'new css', 'network CSS must win over stale cache');
  assert.equal(sw.store.get(cssUrl).body, 'new css', 'cache updated with fresh CSS');
}

{
  const cssUrl = 'http://localhost/assets/styles.css';
  const sw = loadServiceWorker({
    cached: { [cssUrl]: makeResponse('cached css') },
    network: async () => { throw new Error('offline'); }
  });
  const response = await dispatchFetch(sw, makeRequest(cssUrl, { destination: 'style' }));
  assert.equal(response.body, 'cached css', 'offline CSS falls back to cache');
}

{
  const htmlUrl = 'http://localhost/index.html';
  const sw = loadServiceWorker({
    cached: { [htmlUrl]: makeResponse('old html') },
    network: async () => makeResponse('new html')
  });
  const response = await dispatchFetch(sw, makeRequest(htmlUrl, { destination: 'document', mode: 'navigate' }));
  assert.equal(response.body, 'new html', 'navigation must prefer network HTML');
}

{
  const sw = loadServiceWorker({
    cached: { 'index.html': makeResponse('shell') },
    network: async () => { throw new Error('offline'); }
  });
  const response = await dispatchFetch(sw, makeRequest('http://localhost/generator/', { destination: 'document', mode: 'navigate' }));
  assert.equal(response.body, 'shell', 'offline navigation falls back to cached shell');
}

console.log('PWA cache strategy assertions passed!');
