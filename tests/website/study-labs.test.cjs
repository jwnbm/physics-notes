const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

for(const name of ['quadrature','rk']){
  test(name+' の終点誤差は分割数を倍にすると二次と四次で減少する',()=>{
    const coarse=plot(name,32,1).right.dots;
    const fine=plot(name,64,1).right.dots;
    for(const [j,order] of [2,4].entries()){
      const measured=(coarse[j][1]-fine[j][1])/Math.log10(2);
      assert.ok(Math.abs(measured-order)<.2,String(measured));
    }
  });
}

const context = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../site/assets/js/study-labs.js'),'utf8'),context);

function plot(name,k,t) {
  const left={},right={};
  const samples=(f,n=180)=>Array.from({length:n+1},(_,i)=>f(i/n));
  const panel=(target,x0,x1)=>Object.assign(target,{
    dots:[],lines:[],graphs:[],cursor(){},arrow(){},text(){},
    dot(x,y){this.dots.push([x,y]);},
    graph(f){this.graphs.push(f);},
    line(points){this.lines.push(points);}
  });
  const scenes=context.studyScenes({panel,samples,cached:(k,f)=>f(),fmt:x=>x.toFixed(2)});
  const values=scenes[name].render(left,right,k,t);
  return {left,right,values};
}

test('速度円の逆投影は離心率に応じた大円の平面上にある',()=>{
  for(const e of [0,.6,.8]){
    const {left,right}=plot('hodograph',e,.25);
    left.lines[0].forEach(([x,y],i)=>{
      const d=1+x*x+y*y,c=e/Math.sqrt(1-e*e);
      const [X,Y]=right.lines[2][i];
      assert.ok(Math.abs(X-2*x/d)<1e-12);
      assert.ok(Math.abs(Y-(Math.sqrt(3)-c)*y/d)<1e-12);
    });
  }
});

test('調和鎖では第1モードが保たれ、非線形鎖では一度減って再帰する',()=>{
  const harmonic=plot('fput',0,1).right.lines;
  assert.ok(harmonic[0].every(([,v])=>Math.abs(v-1)<3e-5));
  assert.ok(harmonic[1].every(([,v])=>v<1e-20));
  const {right,values}=plot('fput',1,1);
  const first=new Map(right.lines[0]);
  assert.equal(first.get(480).toFixed(2),'0.42');
  assert.equal(first.get(1000).toFixed(2),'0.96');
  assert.ok(Number(values.at(-1).split(' ').at(-1))<.001);
});

test('初期角を変えると振動域を出た後の回転方向が変わる',()=>{
  for(const angle of [0,90]){
    const {left,right}=plot('crossing',angle,1);
    const gap=right.lines[0];
    assert.ok(gap[0][1]>0 && gap[300][1]<0 && gap.at(-1)[1]>0);
    assert.equal(Math.sign(left.dots.at(-1)[1]),angle===0?-1:1);
  }
});

test('ニュートン法は離心率の両端を含む楕円でケプラー方程式を満たす',()=>{
  for(const e of [0,.1,.55,.85,.95]){
    const {left}=plot('newton',e,1);
    assert.ok(Math.abs(left.dots[0][1])<1e-12);
  }
});

test('陽的と陰的オイラー法で振動子のエネルギー倍率は逆数になる',()=>{
  const {right}=plot('eulerPair',100,1);
  const [a,b]=right.dots;
  assert.ok(Math.abs(a[1]-100*Math.log(1.01))<1e-12);
  assert.ok(Math.abs(a[1]+b[1])<1e-12);
});

test('正弦の三次近似が一次近似の誤差を減らす',()=>{
  const {right}=plot('series',1,1);
  assert.ok(right.dots[1][1]<right.dots[0][1]);
});

test('矩形波の有限和は奇数次だけで不連続点の値はゼロ',()=>{
  const {left,right}=plot('harmonics',10,.5);
  assert.equal(left.dots[0][1],0);
  right.lines.forEach((line,i)=>assert.equal(line[0][0],2*i+1));
});

test('静止摩擦の限界は斜面角26度と27度の間にある',()=>{
  assert.equal(plot('incline',26,1).values[0],'静止');
  assert.equal(plot('incline',27,1).values[0],'滑り');
});

test('二重振り子の初期差と全エネルギーのずれを検査する',()=>{
  for(const a of [10,130,170]){
    const {right,values}=plot('double',a,1);
    assert.ok(Math.abs(right.lines[0][0][1]+4)<1e-7);
    assert.ok(Number(values[1].split(' ').at(-1))<1e-5);
  }
});

test('中心の位相軌道は半径を保つ',()=>{
  for(const [x,y] of plot('stability',5,1).right.dots)
    assert.ok(Math.abs(Math.hypot(x,y)-1.1)<1e-12);
});

test('等質量の散乱角は半分になり正面衝突で入射粒子が止まる',()=>{
  assert.equal(plot('velocityTriangle',1,.5).right.dots[0][1],45);
  assert.match(plot('velocityTriangle',1,1).values[0],/未定義/);
});
