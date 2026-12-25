const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('初めに戻して再生した直後に古いフレームが届いても負の時刻を描画しない', () => {
  const phases = [];
  const play = {}, reset = {};
  const input = {setAttribute() {}, nextElementSibling: {}};
  const root = {
    dataset: {analytical: 'sample'},
    querySelectorAll: selector => ({input: [input, input], button: [play, reset], canvas: []})[selector],
    querySelector: selector => selector === '.motion-track circle' ? null : {replaceChildren() {}}
  };
  const scene = {
    control: ['値', 0, 1, .1, 0], titles: [], sweep: '時刻',
    render(left, right, value, time) {
      phases.push(time);
      return [];
    }
  };
  let tick;
  const context = {
    window: {studyScenes: () => ({sample: scene})},
    document: {querySelectorAll: () => [root]},
    performance: {now: () => 100},
    requestAnimationFrame(callback) { tick = callback; return 1; },
    cancelAnimationFrame() {}
  };
  for (const script of ['plot', 'analytical-labs']) {
    const file = require.resolve('../../site/assets/js/' + script + '.js');
    vm.runInNewContext(fs.readFileSync(file, 'utf8'), context);
  }
  reset.onclick();
  play.onclick();
  tick(95);
  assert.equal(phases.at(-1), 0);
  tick(116);
  assert.equal(phases.at(-1), 16 / 10500);
});
