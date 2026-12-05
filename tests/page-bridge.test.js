'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

const bridgeUrl = pathToFileURL(path.resolve(__dirname, '../src/page-bridge.js')).href;

test('isAllowedRequest enforces method, https bilivideo host and header allowlist', async () => {
  const { isAllowedRequest } = await import(bridgeUrl);
  assert.equal(isAllowedRequest({
    method: 'PUT',
    url: 'https://upos-sz-staticcos.bilivideo.com/chunk',
    headers: { 'X-Upos-Auth': 'token', 'Content-Type': 'application/octet-stream' },
  }), true);
  assert.equal(isAllowedRequest({ method: 'DELETE', url: 'https://a.bilivideo.com/x' }), false);
  assert.equal(isAllowedRequest({ method: 'GET', url: 'http://a.bilivideo.com/x' }), false);
  assert.equal(isAllowedRequest({ method: 'GET', url: 'https://evil.example.com/x' }), false);
  assert.equal(isAllowedRequest({ method: 'GET', url: 'not-a-url' }), false);
  assert.equal(isAllowedRequest({
    method: 'POST',
    url: 'https://a.bilivideo.com/x',
    headers: { Cookie: 'a=1' },
  }), false);
});

test('startPageBridge handles hello, request, abort, duplicate id and rejects prototype keys', async () => {
  const { BRIDGE_CHANNEL, BRIDGE_PROTOCOL, startPageBridge } = await import(bridgeUrl);
  const posted = [];
  let listener = null;
  const target = {
    location: { origin: 'https://studio.bk0717.com' },
    postMessage(message, origin) { posted.push({ message, origin }); },
    addEventListener(type, fn) { if (type === 'message') listener = fn; },
  };
  const requests = [];
  startPageBridge({
    name: 'gif-helper',
    version: '1.6.12',
    target,
    request(options) {
      const handle = { aborted: 0, options, abort() { this.aborted += 1; options.onabort?.(); } };
      requests.push(handle);
      return handle;
    },
  });

  assert.equal(posted.length, 1);
  assert.deepEqual(posted[0].message, {
    channel: BRIDGE_CHANNEL, type: 'ready', bridge: 'gif-helper', version: '1.6.12', protocol: BRIDGE_PROTOCOL, nonce: undefined,
  });

  const dispatch = (data, overrides = {}) => listener({
    source: target,
    origin: target.location.origin,
    data,
    ...overrides,
  });

  // Prototype property must not throw or execute.
  dispatch({ channel: BRIDGE_CHANNEL, type: 'toString' });

  // Disallowed URL gets rejected.
  dispatch({ channel: BRIDGE_CHANNEL, type: 'request', id: 'bad', method: 'GET', url: 'https://example.com' });
  assert.deepEqual(posted.at(-1).message, { channel: BRIDGE_CHANNEL, id: 'bad', type: 'error', message: '请求被拒绝' });

  // Duplicate id aborts prior active request before replacing it.
  dispatch({ channel: BRIDGE_CHANNEL, type: 'request', id: 'req-1', method: 'GET', url: 'https://a.bilivideo.com/1' });
  dispatch({ channel: BRIDGE_CHANNEL, type: 'request', id: 'req-1', method: 'GET', url: 'https://a.bilivideo.com/2' });
  assert.equal(requests.length, 2);
  assert.equal(requests[0].aborted, 1);

  requests[1].options.onload({ status: 200, responseText: 'ok' });
  assert.deepEqual(posted.at(-1).message, { channel: BRIDGE_CHANNEL, id: 'req-1', type: 'response', status: 200, text: 'ok' });

  // Timeout and hello round-trip.
  dispatch({ channel: BRIDGE_CHANNEL, type: 'request', id: 'req-2', method: 'POST', url: 'https://a.bilivideo.com/3' });
  requests[2].options.ontimeout();
  assert.deepEqual(posted.at(-1).message, { channel: BRIDGE_CHANNEL, id: 'req-2', type: 'error', message: '请求超时' });

  dispatch({ channel: BRIDGE_CHANNEL, type: 'hello', nonce: 'n1' });
  assert.equal(posted.at(-1).message.nonce, 'n1');
});
