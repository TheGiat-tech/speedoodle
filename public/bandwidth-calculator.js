'use strict';

// Rates are Mbps per simultaneous active activity, not a provider guarantee.
const RATES = Object.freeze({
  hd: [1.2, 1.2], group: [1.8, 2.6], fullhd: [3, 3.8],
  streams: [15, 0.5], gamers: [5, 2], phones: [2, 1]
});
function estimateBandwidth({ calls, quality, streams = 0, gamers = 0, phones = 0, extraDown = 0, extraUp = 0, headroom = 25 }) {
  const counts = [calls, streams, gamers, phones];
  if (!counts.every(n => Number.isInteger(n) && n >= 0 && n <= 100) ||
      !['hd', 'group', 'fullhd'].includes(quality) ||
      ![extraDown, extraUp].every(n => Number.isFinite(n) && n >= 0 && n <= 10000) ||
      ![0, 25, 30, 50].includes(headroom)) throw new RangeError('Invalid calculator inputs');
  const factor = 1 + headroom / 100;
  const activities = [[calls, quality], [streams, 'streams'], [gamers, 'gamers'], [phones, 'phones']];
  return {
    download: (activities.reduce((sum, [n, k]) => sum + n * RATES[k][0], extraDown)) * factor,
    upload: (activities.reduce((sum, [n, k]) => sum + n * RATES[k][1], extraUp)) * factor
  };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { estimateBandwidth, RATES };
if (typeof document !== 'undefined') {
  const get = id => document.getElementById(id);
  const number = (id, fallback) => get(id) ? Number(get(id).value) : fallback;
  get('bandwidthForm').addEventListener('submit', function (event) {
    event.preventDefault();
    for (const id of ['calls', 'streams', 'gamers', 'phones', 'extraDown', 'extraUp']) {
      const field = get(id);
      if (field && !field.reportValidity()) return;
    }
    const values = { calls: number('calls', 0), quality: get('quality').value,
      streams: number('streams', 0), gamers: number('gamers', 0), phones: number('phones', 0),
      extraDown: number('extraDown', 0), extraUp: number('extraUp', 0), headroom: number('headroom', 25) };
    let result;
    try { result = estimateBandwidth(values); } catch (_) { get('result').hidden = true; return; }
    const display = value => (Math.round((value + Number.EPSILON * Math.max(1, value)) * 10) / 10).toFixed(1);
    get('estimate').textContent = `At least ${display(result.download)} Mbps download and ${display(result.upload)} Mbps upload, including ${values.headroom}% headroom.`;
    const detail = get('estimateDetail');
    if (detail) detail.textContent = 'Compare both numbers with measured speeds and the typical upload/download speeds on your broadband label. A faster plan cannot guarantee low latency or prevent Wi-Fi interference.';
    get('result').hidden = false;
  });
}
