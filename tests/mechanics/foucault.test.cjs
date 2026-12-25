const test = require("node:test");
const assert = require("node:assert/strict");
const motion = require("../../site/mechanics/labs/foucault.js");

test("北極で自転が四分の一周すると床から見た振動面は時計回りに90度回る", () => {
  const { swing, outside, rotating } = motion(90);
  assert.deepEqual(outside, { floor: 90, plane: 0 });
  assert.deepEqual(rotating, { floor: 0, plane: -90 });
  assert.equal(swing, 1);
});

test("どちらの系でも床と振動面の相対角は等しい", () => {
  for (const angle of [0, 12.5, 45, 135, 270, 360]) {
    const { outside, rotating } = motion(angle);
    assert.ok(outside.plane - outside.floor === rotating.plane - rotating.floor);
  }
});

test("模式図では自転15度ごとにおもりが一往復する", () => {
  assert.equal(motion(0).swing, 1);
  assert.ok(Math.abs(motion(3.75).swing) < 1e-12);
  assert.equal(motion(7.5).swing, -1);
  assert.equal(motion(15).swing, 1);
});
