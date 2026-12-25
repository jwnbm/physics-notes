const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const context = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../site/mechanics/labs/geometry-labs.js'), 'utf8'), context);

function render(name, parameter, t, yaw = 0) {
  const left = {}, right = {};
  const samples = (fn,n=180) => Array.from({length:n+1}, (_,i)=>fn(i/n));
  function panel(target,x0,x1,y0,y1) {
    const dots=[], lines=[];
    return Object.assign(target, {
      dots, lines,
      line:points=>lines.push(points),
      dot:(x,y)=>dots.push([x,y]),
      graph:fn=>lines.push(samples(t=>[t,fn(t)])),
      arrow(){}, cursor(){}
    });
  }
  const scenes = context.geometryScenes({
    panel, samples, cached:(_,fn)=>fn(), fmt:x=>x.toFixed(2)
  });
  const values = scenes[name].render(left,right,parameter,t,null,null,yaw);
  return {left,right,values};
}

function close(a,b,tolerance=1e-9) {
  assert.ok(Math.abs(a-b)<tolerance, a+' ≠ '+b);
}

test('3対2の直線流は二周で戻り、無理数比では戻らない',()=>{
  for (const k of [0,1]) {
    const {left,right}=render('glue',k,1,.7);
    const trajectory=right.lines.at(-1);
    const distance=Math.hypot(...trajectory[0].map((x,i)=>x-trajectory.at(-1)[i]));
    if(k===0) close(distance,0);
    else assert.ok(distance>.1);
    close(left.dots[0][1],k?2*Math.SQRT2-2:0);
  }
});

test('自由剛体は二つの保存面に乗り、臨界値で双曲線関数の解に一致する',()=>{
  for (const h of [1.1,1.8,2,2.2,2.9]) {
    const {right}=render('nambu',h,.5);
    right.lines[0].forEach(([t,x],i)=>{
      const y=right.lines[1][i][1], z=right.lines[2][i][1];
      close(x*x+y*y+z*z,1);
      close(3*x*x+2*y*y+z*z,h);
      if(h===2) close(y,Math.tanh(t));
    });
  }
});

test('ダフィング系のメルニコフ関数の最大値は閾値を境に符号が変わる',()=>{
  for(const F of [.2,.3]) {
    const {right}=render('melnikov',F,.25);
    const peak=right.dots[0][1];
    close(peak,-.4+Math.SQRT2*Math.PI*F/Math.cosh(Math.PI/2));
    assert.equal(peak>0,F===.3);
  }
});

test('同じ数の点で猫写像の分布が平行移動より均一になる',()=>{
  const shift=render('mixing',0,1), cat=render('mixing',1,1);
  assert.equal(shift.left.dots.length,cat.left.dots.length);
  assert.ok(shift.right.dots[1][1]>.9);
  assert.ok(cat.right.dots[1][1]<.2);
});

test('面積保存の伸縮では対数半軸の和がゼロになる',()=>{
  const {right}=render('stretch',.6,.75);
  close(right.dots[0][1],1.8);
  close(right.dots[0][1]+right.dots[1][1],0);
});

test('ボックス次元の傾きは線分、四隅、面積で異なる',()=>{
  for(const [index,expected] of [1,Math.log(4)/Math.log(3),2].entries()){
    const [x,y]=render('boxes',index,1).right.dots.at(-1);
    close(y/x,expected);
  }
});

test('周期16の波のスペクトルは16番で最大となり、半周期で負の相関を示す',()=>{
  const {left,right}=render('frequency',0,1/8);
  close(left.dots[0][1],-248/256);
  close(right.dots[0][1],1);
  close(render('frequency',0,1/4).left.dots[0][1],240/256);
});

test('三つの等質量周期解の重心と一周期後の位置が数値誤差の範囲で一致する',()=>{
  for(const k of [0,1,2]) {
    const {left,right}=render('three',k,1);
    const orbits=[1,3,5].map(i=>left.lines[i]);
    for(let i=0;i<=600;i++){
      for(let j=0;j<2;j++) close(orbits.reduce((s,r)=>s+r[i][j],0),0);
    }
    for(const orbit of orbits) for(let j=0;j<2;j++) close(orbit[0][j],orbit.at(-1)[j],1e-6);
    const d=right.lines[0].map(p=>p[1]);
    if(k===2) {
      assert.ok(Math.max(...d)-Math.min(...d)>1);
      for(const i of [0,200,400]) close(Math.min(...orbits.map(r=>Math.hypot(...r[i]))),0,1e-6);
    } else close(Math.max(...d)-Math.min(...d),0,1e-6);
  }
});
