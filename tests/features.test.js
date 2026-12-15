const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function calculator() {
  const elements = {
    bandwidthForm: { addEventListener(type, fn) { this.submit = fn; } },
    calls: { value: '1', reportValidity() { return this.valid !== false; } },
    quality: { value: 'hd' },
    estimate: {},
    result: { hidden: true },
  };
  vm.runInNewContext(fs.readFileSync('public/bandwidth-calculator.js', 'utf8'), {
    document: { getElementById: id => elements[id] },
  });
  return elements;
}

test('calculator accounts for concurrent calls, quality, and headroom', () => {
  const el = calculator();
  el.bandwidthForm.submit({ preventDefault() {} });
  assert.match(el.estimate.textContent, /1\.5 Mbps download and 1\.5 Mbps upload/);
  el.calls.value = '3';
  el.quality.value = 'fullhd';
  el.bandwidthForm.submit({ preventDefault() {} });
  assert.match(el.estimate.textContent, /11\.3 Mbps download and 14\.3 Mbps upload/);
  assert.equal(el.result.hidden, false);
});

test('calculator does not produce a result for invalid input', () => {
  const el = calculator();
  el.calls.valid = false;
  el.bandwidthForm.submit({ preventDefault() {} });
  assert.equal(el.result.hidden, true);
});

function speedTest(uploadStatus, { pingDelay = 0, downloadStatus = 200, coldDelay = 0, failedProbes = [], truncated = false, preview = false, badAck = false, maxUpload = Infinity } = {}) {
  let time = 0;
  const elements = {};
  const context2d = new Proxy({}, { get: (target, key) => {
    if (key === 'createLinearGradient') return () => ({ addColorStop() {} });
    return () => {};
  } });
  for (const id of ['startBtn', 'busy', 'speedCanvas', 'scoreCanvas', 'scoreCenter',
    'scoreBadge', 'verdict', 'measurementDetails', 'resultRecommendation', 'dlVal', 'ulVal', 'pingVal', 'jitterVal']) {
    elements[id] = {
      style: {}, dataset: {}, classList: { add() {}, remove() {} },
      clientWidth: 200, clientHeight: 100, textContent: '',
      addEventListener(type, fn) { this[type] = fn; },
      getContext() { return context2d; },
    };
  }
  const clock = { now: () => (time += 20) };
  const requests = []; let probes = 0;
  const fetch = async (url, opts = {}) => {
    const size = opts.method === 'POST' ? opts.body.byteLength : Number(url.split('bytes=')[1]);
    requests.push({ method: opts.method || 'GET', size, credentials: opts.credentials });
    if (opts.method === 'POST') { const status=preview&&opts.credentials!=='same-origin'?401:size>maxUpload?413:uploadStatus; return { ok: status === 200, status, headers: { get: () => badAck ? null : String(size) }, arrayBuffer: async () => new ArrayBuffer(0) }; }
    if (size === 1) { probes++; time += probes <= 3 ? coldDelay : pingDelay; const ok = !failedProbes.includes(probes); return { ok, status: ok ? 200 : 503, arrayBuffer: async () => new ArrayBuffer(1) }; }
    return { ok: downloadStatus === 200, status: downloadStatus, arrayBuffer: async () => ({ byteLength: truncated ? size - 1 : size }) };
  };
  const sandbox = {
    document: { getElementById: id => elements[id] || null },
    window: { devicePixelRatio: 1, location: { hostname: preview?'speedoodle-preview.vercel.app':'www.speedoodle.com' }, addEventListener() {} },
    navigator: { userAgent: '' }, performance: clock, fetch,
    AbortController, Uint8Array, crypto: { getRandomValues() {} },
    setTimeout() { return 1; }, clearTimeout() {}, setInterval() {},
    requestAnimationFrame() {}, console: { assert: console.assert, error() {} },
  };
  vm.runInNewContext(fs.readFileSync('public/speedtest.js', 'utf8'), sandbox);
  elements.requests = requests; elements.measurement = sandbox.window.__speedoodle.measurement;
  return elements;
}

test('completed upload provides a result and relevant recommendation', async () => {
  const el = speedTest(200);
  await el.startBtn.click();
  assert.notEqual(el.verdict.textContent, 'Test failed. Try again.');
  assert.equal(el.resultRecommendation.hidden, false);
  assert.equal(el.resultRecommendation.href, '/bandwidth-calculator.html');
});

test('failed upload does not display a success recommendation', async () => {
  const el = speedTest(503);
  await el.startBtn.click();
  assert.equal(el.verdict.textContent, 'Test failed. Try again.');
  assert.equal(el.resultRecommendation.hidden, true);
});

test('high latency links to the latency guide', async () => {
  const el = speedTest(200, { pingDelay: 100 });
  await el.startBtn.click();
  assert.equal(el.resultRecommendation.href, '/blog/lowering-latency-hybrid-teams.html');
});

test('HTTP error responses are not counted as downloaded data', async () => {
  const el = speedTest(200, { downloadStatus: 503 });
  await el.startBtn.click();
  assert.equal(el.verdict.textContent, 'Test failed. Try again.');
  assert.equal(el.resultRecommendation.hidden, true);
});

test('warm-up samples excluded and 20 idle probes requested', async () => {
  const el = speedTest(200, { coldDelay: 900 });
  await el.startBtn.click();
  assert.equal(el.requests.filter(r => r.method === 'GET' && r.size === 1).length, 23);
  assert.equal(el.resultRecommendation.href, '/bandwidth-calculator.html');
  const stats = el.measurement.latencyStats(Array.from({length:20}, (_,i)=>i===19?100:20));
  assert.equal(stats.pingMs,20); assert.ok(Math.abs(stats.jitterMs-80/19)<1e-9);
});
test('adaptive batches stay within hard data and per-request budgets', async () => {
  const el = speedTest(200);
  await el.startBtn.click();
  const down = el.requests.filter(r=>r.method==='GET'&&r.size>1);
  const up = el.requests.filter(r=>r.method==='POST');
  assert.ok(down.some(r=>r.size>1024*1024)); assert.ok(up.some(r=>r.size>256*1024));
  assert.ok(down.reduce((a,r)=>a+r.size,0)<=128*1024*1024);
  assert.ok(up.reduce((a,r)=>a+r.size,0)<=32*1024*1024);
  assert.ok(up.every(r=>r.size<=4*1024*1024));
  assert.ok(el.requests.every(r=>r.credentials==='omit'));
});
test('truncated transfer cannot generate a success score', async () => {
  const el = speedTest(200, { truncated: true });
  await el.startBtn.click();
  assert.equal(el.verdict.textContent,'Test failed. Try again.');
  assert.equal(el.resultRecommendation.hidden,true);
});
test('excess failed latency probes terminate the test', async () => {
  const el = speedTest(200, {failedProbes:[4,5,6,7,8]});
  await el.startBtn.click();
  assert.equal(el.resultRecommendation.hidden,true);
  assert.equal(el.requests.some(r=>r.method==='POST'),false);
});

test('protected preview uses same-origin upload authorization only', async () => {
 const el=speedTest(200,{preview:true});await el.startBtn.click();
 assert.equal(el.resultRecommendation.hidden,false);
 assert.ok(el.requests.filter(r=>r.method==='POST').every(r=>r.credentials==='same-origin'));
 assert.ok(el.requests.filter(r=>r.method==='GET').every(r=>r.credentials==='omit'));
});
test('upload rejects a successful-looking response without receipt',async()=>{
 const el=speedTest(200,{badAck:true});await el.startBtn.click();
 assert.equal(el.resultRecommendation.hidden,true);
 assert.match(el.measurementDetails.textContent,/Upload failed: Upload acknowledgement missing/);
});
test('oversize response triggers one bounded smaller upload retry',async()=>{
 const el=speedTest(200,{maxUpload:512*1024});await el.startBtn.click();
 assert.equal(el.resultRecommendation.hidden,false);
 assert.match(el.measurementDetails.textContent,/retried once/);
 assert.ok(el.requests.filter(r=>r.method==='POST').reduce((sum,r)=>sum+r.size,0)<=32*1024*1024);
});
