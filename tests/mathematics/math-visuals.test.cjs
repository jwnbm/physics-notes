const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const site=path.join(__dirname,'../../site');
const context={};
vm.runInNewContext(fs.readFileSync(path.join(site,'math/labs/math-labs.js'),'utf8'),context);

function samples(f,n=180){
  return Array.from({length:n+1},(_,i)=>f(i/n));
}
function panel(c,x0,x1,y0,y1){
  function point(x,y){
    const tolerance=1e-10;
    if(!(x>=x0-tolerance && x<=x1+tolerance && y>=y0-tolerance && y<=y1+tolerance))
      assert.fail(c.key+' outside plot '+[x,y]+' bounds '+[x0,x1,y0,y1]);
  }
  return {
    line(points){for(const p of points)point(...p); c.lines.push(points)},
    arrow(x,y,u,v){point(x,y);point(u,v)},
    dot(x,y){point(x,y); c.dots.push([x,y])},
    graph(f){c.graphs.push(f);for(let i=0;i<=100;i++){
      const x=x0+(x1-x0)*i/100;
      point(x,f(x));
    }},
    cursor(x){point(x,y0)}
  };
}
const scenes=context.mathScenes({panel,samples,fmt:x=>x.toFixed(2)});
function draw(key,a,t){
  const canvas=()=>({key,dots:[],graphs:[],lines:[]});
  const left=canvas(),right=canvas();
  const values=scenes[key].render(left,right,a,t);
  assert.doesNotMatch(values.join(' '),/NaN|Infinity|undefined/);
  return {left,right,values};
}
function near(a,b){
  assert.ok(Math.abs(a-b)<1e-10,[a,b].join(' != '));
}

test('操作実験は本文に一度ずつ現れ、全設定で有限な範囲に収まる',()=>{
  const dir=path.join(site,'math');
  const keys=[];
  for(const file of fs.readdirSync(dir,{recursive:true}).filter(x=>x.endsWith('.qmd'))){
    const src=fs.readFileSync(path.join(dir,file),'utf8');
    if(src.includes('../labs/math-labs.js'))keys.push(src.match(/data-analytical="([^"]+)"/)[1]);
  }
  assert.deepEqual(keys.sort(),Object.keys(scenes).sort());
  for(const [key,scene] of Object.entries(scenes)){
    const [,min,max,step]=scene.control;
    for(let i=0;i<=Math.round((max-min)/step);i++){
      for(const t of [0,scene.start,.5,1])draw(key,min+step*i,t);
    }
  }
});

test('減衰比の境界を含め、位相軌道の半径とエネルギーが対応する',()=>{
  for(const z of [0,.3,1,2]){
    let previous=1;
    for(const t of [0,.1,.25,.5,1]){
      const {left,right}=draw('dampedOrbit',z,t);
      const [x,v]=right.dots[0];
      near(x,left.dots[0][1]);
      const radius=Math.hypot(x,v);
      assert.ok(radius<=previous+1e-10);
      if(z===0)near(radius,1);
      if(z===1)near(x,(1+12*t)*Math.exp(-12*t));
      previous=radius;
    }
  }
});

test('熱核の分散と半値、進行波の初期条件、拡大した境界層が解析解に合う',()=>{
  const {left,right}=draw('heatSpread',.5,0);
  near(right.dots[0][1],.1);
  near(left.graphs[0](Math.sqrt(.2*Math.log(2))),left.graphs[0](0)/2);
  near(draw('travelWaves',1,0).right.graphs[0](1),1/Math.E);
  const layer=draw('boundaryZoom',.2,1);
  near(layer.left.dots[0][1],1);
  near(layer.right.dots[0][1],1);
});

test('球面の赤道は測地線となり、直交する二軸の回転は順序で結果が変わる',()=>{
  const {right}=draw('greatCircle',0,.5);
  near(right.graphs[0](.5),right.graphs[1](.5));
  const {left,right:other}=draw('order3d',90,.5);
  near(left.dots[0][0],0);
  near(other.dots[0][0],-1);
});

test('ランダムウォークの全確率と平均が歩数に応じて保たれる',()=>{
  for(const p of [.2,.5,.8]){
    const {left}=draw('walkLaw',p,1);
    near(left.dots.reduce((sum,[,v])=>sum+v,0),1);
    near(left.dots.reduce((sum,[x,v])=>sum+x*v,0),30*(2*p-1));
  }
});
