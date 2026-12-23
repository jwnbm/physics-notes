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
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../site/study-labs.js'),'utf8'),context);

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
