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
  assert.match(el.estimate.textContent, /11\.3 Mbps download and 14\.2 Mbps upload/);
  assert.equal(el.result.hidden, false);
});

test('calculator does not produce a result for invalid input', () => {
  const el = calculator();
  el.calls.valid = false;
  el.bandwidthForm.submit({ preventDefault() {} });
  assert.equal(el.result.hidden, true);
});

function speedTest(uploadStatus, { pingDelay = 0, downloadStatus = 200 } = {}) {
  let time = 0;
  const elements = {};
  const context2d = new Proxy({}, { get: (target, key) => {
    if (key === 'createLinearGradient') return () => ({ addColorStop() {} });
    return () => {};
  } });
  for (const id of ['startBtn', 'busy', 'speedCanvas', 'scoreCanvas', 'scoreCenter',
    'scoreBadge', 'verdict', 'resultRecommendation', 'dlVal', 'ulVal', 'pingVal', 'jitterVal']) {
    elements[id] = {
      style: {}, dataset: {}, classList: { add() {}, remove() {} },
      clientWidth: 200, clientHeight: 100, textContent: '',
      addEventListener(type, fn) { this[type] = fn; },
      getContext() { return context2d; },
    };
  }
  const clock = { now: () => (time += 20) };
  const fetch = async (url, opts = {}) => {
    if (opts.method === 'POST') return { ok: uploadStatus === 200, status: uploadStatus };
    if (url.endsWith('1')) { time += pingDelay; return { ok: true }; }
    return { ok: downloadStatus === 200, status: downloadStatus, arrayBuffer: async () => new ArrayBuffer(1024 * 1024) };
  };
  const sandbox = {
    document: { getElementById: id => elements[id] || null },
    window: { devicePixelRatio: 1, addEventListener() {} },
    navigator: { userAgent: '' }, performance: clock, fetch,
    AbortController, Uint8Array, crypto: { getRandomValues() {} },
    setTimeout() { return 1; }, clearTimeout() {}, setInterval() {},
    requestAnimationFrame() {}, console: { assert: console.assert, error() {} },
  };
  vm.runInNewContext(fs.readFileSync('public/speedtest.js', 'utf8'), sandbox);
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
