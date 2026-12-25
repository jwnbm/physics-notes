const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const context = {};
vm.runInNewContext(fs.readFileSync(require.resolve('../../site/mechanics/labs/phase-labs.js'),'utf8'), context);

function panel(canvas) {
  return Object.assign(canvas, {
    dots:[], lines:[], text(){}, arrow(){},
    dot(x,y) { this.dots.push([x,y]); },
    line(points) { this.lines.push(points); }
  });
}

const scenes = context.phaseScenes({
  panel, fmt:x => x.toFixed(2), cached:(_,calculate) => calculate(),
  samples:(f,n=180) => Array.from({length:n+1},(_,i) => f(i/n))
});

function draw(key,a,t) {
  const left = {}, right = {}, scene = scenes[key];
  const values = scene.render(left,right,a,t);
  return {left,right,values,x:scene.track?.(t)};
}

function close(actual,expected,tolerance=1e-10) {
  assert.ok(Math.abs(actual-expected)<tolerance, actual+' ≠ '+expected);
}

test('四次項は自由粒子の位置と速度を変えず共役運動量を変える', () => {
  for (const a of [0,1,2]) {
    const {left,right,x} = draw('free-momentum',a,.75);
    assert.equal(x,.5);
    assert.deepEqual(left.dots[0],[x,1]);
    assert.deepEqual(right.dots[0],[x,1+a]);
  }
});

test('全微分と正準変換では面積を保ち、左端で運動量のずれる向きが異なる', () => {
  for (const [name,expected] of [['shift-momentum',-1],['bend-orbit',1]]) {
    const {left,right,x,values} = draw(name,1,.5);
    close(x,-1);
    close(left.dots[0][1],0);
    close(right.dots[0][1],expected);
    assert.ok(values.includes('面積比 = 1.00'));
  }
});

test('乗式を変えても位置と速度は同期し、面積比は円板上の乗式の平均に一致する', () => {
  for (const a of [0,.5,1,2]) {
    for (const t of [0,.125,.25,.75,1]) {
      const {left,right,x,values} = draw('weighted-orbit',a,t);
      const v = -Math.sin(2*Math.PI*t);
      close(x,Math.cos(2*Math.PI*t));
      close(left.dots[0][1],v);
      close(right.dots[0][0],x);
      close(right.dots[0][1],v+a*(v**3/3+x*x*v));
      assert.ok(values.includes('面積比 = '+(1+a/2).toFixed(2)));
    }
  }
});

test('振り子の実空間の姿勢と位相点から復元したエネルギーが一致する', () => {
  for (const e of [.2,1.5,1.9,2,2.1,3]) {
    for (const t of [0,.2,.4,.73,1]) {
      const {left,right} = draw('pendulum-level',e,t);
      const [angle,p] = right.dots[0], q = Math.PI*angle;
      close(left.dots[1][0],Math.sin(q));
      close(left.dots[1][1],-Math.cos(q));
      close(p*p/2+1-Math.cos(q),e,1e-8);
      if (e>=2) assert.ok(p>0);
    }
  }
  assert.ok(draw('pendulum-level',1.5,.4).right.dots[0][1]<0);
  close(draw('pendulum-level',2,1).right.dots[0][1],2/Math.cosh(10));
});

test('巻き付く273点の半径と境界が囲む面積は保たれる', () => {
  for (const t of [0,.45,1]) {
    const {left,right,values} = draw('twist-cloud',2,t);
    assert.equal(right.dots.length,273);
    right.dots.forEach((point,i) => close(Math.hypot(...point),Math.hypot(...left.dots[i])));
    assert.ok(values.every(s=>s.endsWith('0.240')));
  }
});
