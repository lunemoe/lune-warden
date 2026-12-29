import assert from 'node:assert/strict';
import test from 'node:test';
import type { Env } from '../src/types';
import { requireHttps } from '../src/utils/transport';
import { applyCors } from '../src/utils/response';

test('HTTP redirects reads on the same host and refuses cleartext writes', () => {
  const url = 'http://vault.example.test//example.org/?x=1';
  const response = requireHttps(new Request(url));
  assert.equal(response?.status, 308);
  assert.equal(response?.headers.get('location'), url.replace('http:', 'https:'));
  assert.equal(requireHttps(new Request(url, { method: 'POST' }))?.status, 403);
  assert.equal(requireHttps(new Request('http://127.0.0.1:8787/')), null);
  assert.equal(requireHttps(new Request('https://vault.example.test/')), null);
});
test('HTTPS applies host-only HSTS and isolates sync, leaving static caching alone', () => {
  const original = new Response('ok', { headers: { 'Cache-Control': 'private, max-age=30' } });
  const response = applyCors(new Request('https://vault.example.test/api/sync'), original, {} as Env);
  assert.match(response.headers.get('Strict-Transport-Security') ?? '', /^max-age=[1-9]\d*$/);
  assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
  assert.equal(original.headers.get('Cache-Control'), 'private, max-age=30');
  assert.equal(applyCors(new Request('https://vault.example.test/assets/file.js'), new Response(), {} as Env).headers.has('Cache-Control'), false);
});
