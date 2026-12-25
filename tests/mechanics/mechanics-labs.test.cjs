const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const context = {};
vm.runInNewContext(fs.readFileSync(require.resolve('../../site/mechanics/labs/mechanics-labs.js'),'utf8'),context);
const scenes = context.mechanicsScenes({
  samples:(fn,n=180) => Array.from({length:n+1},(_,i)=>fn(i/n)),
  fmt:n=>n.toFixed(3),
  panel:(g,x0,x1,y0,y1)=>Object.assign(g,{
    dots:[],lines:[],arrows:[],
    check(x,y) {
      assert.ok(x>=x0-1e-10 && x<=x1+1e-10 && y>=y0-1e-10 && y<=y1+1e-10);
    },
    cursor(x){this.cursorX=x;},
    dot(x,y){this.check(x,y);this.dots.push([x,y]);},
    line(points){points.forEach(([x,y])=>this.check(x,y));this.lines.push(points);},
    arrow(x,y,u,v){this.check(u,v);this.arrows.push([u,v]);}
  })
});
function draw(key,value,s) {
  const left={},right={};
  const values=scenes[key].render(left,right,value,s);
  return {left,right,values};
}
function close(a,b) {
  assert.ok(Math.abs(a-b)<1e-10,a+' ≠ '+b);
}
test('初期値と操作範囲の端で全グラフが軸内に収まる',()=>{
  for (const [name,{control:[,min,max,,initial]}] of Object.entries(scenes)) {
    for (const a of [min,initial,max]) for (const phase of [0,.5,1]) {
      const {values}=draw(name,a,phase);
      assert.doesNotMatch(values.join(' '),/Infinity|NaN/);
    }
  }
});
test('変位のピークだけが減衰で移り、共振時の平均入力は平均損失に等しい',()=>{
  const {left,right}=draw('peaks',.4,.5);
  close(left.cursorX,Math.sqrt(.68));
  close(right.cursorX,1);
  close(right.dots[0][1],.4*(1/.8)**2);
  close(draw('peaks',.8,.5).left.cursorX,0);
});
test('極限周期軌道へは内外から近づき、初めから単位円なら半径を保つ',()=>{
  for (const r of [.4,1,1.4]) {
    const {left,right}=draw('cycle',r,1);
    close(left.dots[1][0],r);
    const end=right.dots[1][0];
    if (r===1) close(end,1);
    else assert.ok(Math.abs(end-1)<.0001 && (end-1)*(r-1)>0);
  }
});
test('弧長を測る単位を変えても速度と共役運動量の積が等しい',()=>{
  for(const a of [.5,1.5,2]) {
    const {left,right}=draw('dual',a,.125);
    close(left.dots[0][1]*right.dots[0][1],.5);
  }
});
test('反発係数が半分なら初跳躍の頂点は高さ1/8、総時間の半分で着地する',()=>{
  close(draw('zeno',.5,.25).left.dots[0][1],1/8);
  const {left,right}=draw('zeno',.5,.5);
  close(left.dots[0][1],0);
  close(right.dots[0][1],.5);
  close(right.dots[1][1],.75);
});
test('速度相関と平均二乗変位は初期条件と拡散極限を満たす',()=>{
  close(draw('msd',2,0).left.dots[0][1],.5);
  close(draw('msd',2,0).right.dots[0][1],0);
  close(draw('msd',.25,1).right.dots[0][1],11.5);
});
test('重複した観測はどの候補でも残差ゼロ、独立な観測は真値を区別する',()=>{
  close(draw('fit',0,1).right.dots[0][1],0);
  close(draw('fit',45,.25).right.dots[0][1],0);
  close(draw('fit',90,1).right.dots[0][1],1.5);
});
