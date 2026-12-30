import assert from 'node:assert/strict';
import { allowedOrigin, handleRequest } from './core.mjs';
for (const origin of ['https://caledonunited2018girls.ca', 'https://caledon-u9-girls-2026.netlify.app', 'https://6ac424eb42169f10bcd6bd5a--caledon-u9-girls-2026.netlify.app']) {
  assert.equal(allowedOrigin(origin), true);
  const res = await handleRequest(new Request('https://example.test', {method:'OPTIONS',headers:{Origin:origin}}), {});
  assert.equal(res.status,204);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'),origin);
}
for (const origin of ['https://evil.example','https://caledonunited2018girls.ca.evil.example','http://caledonunited2018girls.ca','null']) assert.equal(allowedOrigin(origin),false);
const rejected = await handleRequest(new Request('https://example.test',{method:'OPTIONS',headers:{Origin:'https://evil.example'}}),{});
assert.equal(rejected.status,403);
assert.equal(rejected.headers.get('Access-Control-Allow-Origin'),null);
console.log('Exact-origin and preflight checks passed.');
