const test = require('node:test');
const assert = require('node:assert/strict');
const { estimateBandwidth } = require('../public/bandwidth-calculator.js');
test('mixed home activities are summed separately with headroom', () => {
 const r = estimateBandwidth({calls:2,quality:'fullhd',streams:1,gamers:1,phones:3,headroom:30});
 assert.equal(r.download, 41.6);
 assert.ok(Math.abs(r.upload - 17.03) < 1e-9);
});
test('zero activity and zero buffer are valid', () => {
 assert.deepEqual(estimateBandwidth({calls:0,quality:'hd',headroom:0}),{download:0,upload:0});
});
test('group call and custom traffic', () => {
 const r = estimateBandwidth({calls:2,quality:'group',extraDown:10,extraUp:4,headroom:25});
 assert.equal(r.download,17); assert.equal(r.upload,11.5);
});
test('reject invalid counts, quality and headroom', () => {
 for (const v of [{calls:-1},{calls:1.5},{streams:101},{quality:'unknown'},{headroom:100},{extraUp:NaN}])
   assert.throws(()=>estimateBandwidth({calls:1,quality:'hd',...v}),RangeError);
});
