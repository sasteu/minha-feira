import test from 'node:test';
import assert from 'node:assert/strict';
import {authorizeMaxWrite} from '../lib/max-auth.mjs';
const secret = 'test-only-'.repeat(5);
const request = (headers={}) => new Request('http://127.0.0.1:5180/api/max-feed',{method:'POST',headers});
test('imports fail closed without configuration or authentication',()=>{
 assert.equal(authorizeMaxWrite(request(), undefined), false);
 assert.equal(authorizeMaxWrite(request(), secret), false);
 assert.equal(authorizeMaxWrite(request({authorization:'Bearer wrong'}),secret),false);
 assert.equal(authorizeMaxWrite(request({authorization:`Bearer ${secret}`}),secret),true);
});
test('cross-site imports fail even with credentials',()=>{
 assert.equal(authorizeMaxWrite(request({authorization:`Bearer ${secret}`,origin:'https://external.test'}),secret),false);
 assert.equal(authorizeMaxWrite(request({authorization:`Bearer ${secret}`,'sec-fetch-site':'cross-site'}),secret),false);
});
