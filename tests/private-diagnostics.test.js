const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { summary, percentile, audioStats, delivery } = require('../public/diagnostics-core');
test('HTTP summary excludes failures and does not bridge missing samples', () => {
 const s = summary([{ms:10},{ms:20},{ms:null},{ms:100},{ms:110}]);
 assert.deepEqual(s,{attempts:5,success:4,failures:1,median:20,p95:110,max:110,variation:10});
});
test('no successful probes means no latency result',()=>{
 assert.deepEqual(summary([{ms:null}]),{attempts:1,success:0,failures:1,median:null,p95:null,max:null,variation:null});
 assert.equal(percentile([],0.95),null);
});
test('audio statistics do not invent a decibel value for silence',()=>{
 assert.equal(audioStats(new Float32Array(4)).db,null);
 const s=audioStats([1,-1,0,0]);assert.equal(s.clipped,.5);assert.equal(s.peak,1);assert.ok(Math.abs(s.db+3.01029995664)<1e-8);
});
test('peer message missing count is bounded and never fabricated',()=>{
 assert.deepEqual(delivery(100,97),{sent:100,received:97,missing:3,percent:3});
 assert.equal(delivery(0,0),null);assert.equal(delivery(1,2),null);
});
test('private tool pages contain only first-party scripts, unique canonicals and no ad or analytics scripts',()=>{
 const slugs=['webcam-test','microphone-test','internet-stability-test','bufferbloat-test','packet-loss-test'];
 const sitemap=fs.readFileSync('public/sitemap.xml','utf8');
 for(const slug of slugs){
  const html=fs.readFileSync('public/'+slug+'.html','utf8');
  assert.ok(html.includes('rel="canonical" href="https://www.speedoodle.com/'+slug+'"'));
  assert.ok(sitemap.includes('<loc>https://www.speedoodle.com/'+slug+'</loc>'));
  assert.doesNotMatch(html,/adsbygoogle|googletagmanager|analytics\/script/);
  for(const m of html.matchAll(/<script[^>]+src="([^"]+)"/g))assert.match(m[1],/^\/diagnostics-/);
  assert.match(html,/Content-Security-Policy/);
  if(['webcam-test','microphone-test'].includes(slug))assert.match(html,/connect-src 'none'/);
 }
});
test('media script has no network or storage API and peer does not use STUN or TURN',()=>{
 const media=fs.readFileSync('public/diagnostics-media.js','utf8');
 assert.doesNotMatch(media,/\bfetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|indexedDB|WebSocket/);
 const peer=fs.readFileSync('public/diagnostics-peer.js','utf8');
 assert.match(peer,/iceServers:\[\]/);assert.match(peer,/maxRetransmits:0/);
 const net=fs.readFileSync('public/diagnostics-network.js','utf8');
 assert.match(net,/credentials:'omit'/);assert.match(net,/redirect:'error'/);
 assert.doesNotMatch(net,/https?:\/\//);
});
