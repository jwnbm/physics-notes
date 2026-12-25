const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const context={};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../site/assets/js/study-labs.js'),'utf8'),context);
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../site/math/labs/special-labs.js'),'utf8'),context);

function profiles(a,t){
  const wave={},heat={};
  const panel=canvas=>({
    line(points){canvas.initial=points},
    graph(f){canvas.f=f},
    dot(x,y){canvas.center=y}
  });
  const samples=f=>Array.from({length:21},(_,j)=>f(j/20));
  const scenes=context.studyScenes({panel,samples,fmt:String});
  scenes.waveHeat.render(wave,heat,a,t/2);
  return {wave,heat};
}

function close(x,y){
  assert.ok(Math.abs(x-y)<1e-10, x+' != '+y);
}

test('弦と棒は同じ初期分布をもち両端は常にゼロ',()=>{
  for(const a of [-.5,0,.5]){
    for(const t of [0,.5,1,2]){
      for(const curve of Object.values(profiles(a,t))){
        close(curve.f(0),0);
        close(curve.f(1),0);
        close(curve.f(.5),curve.center);
        if(t===0)for(const [x,y] of curve.initial)close(curve.f(x),y);
      }
    }
  }
});

test('弦は半周期で反転して一周期で戻り、熱の第3モードは9倍速く減衰する',()=>{
  for(const t of [.5,1,2]){
    const {wave,heat}=profiles(.5,t);
    const sign=t===.5?0:t===1?-1:1;
    for(const [x,y] of wave.initial)close(wave.f(x),sign*y);
    close(heat.center,Math.exp(-t)-.5*Math.exp(-9*t));
  }
});

function specialCurves(){
  const panel=(canvas,xmin,xmax,ymin,ymax)=>({
    line(points){canvas.points=points;canvas.bounds=[ymin,ymax]},
    cursor(){},
    dot(x,y){canvas.y=y}
  });
  const samples=(f,n)=>Array.from({length:n+1},(_,i)=>f(i/n));
  return context.specialScenes({panel,samples,cached:(key,create)=>create(),fmt:String});
}

test('特殊関数は全設定で有限な表示範囲に収まり、カーソルが曲線と一致する',()=>{
  for(const [key,scene] of Object.entries(specialCurves())){
    const [,min,max,step]=scene.control;
    for(let i=0;i<=Math.round((max-min)/step);i++){
      const a={},b={};
      scene.render(a,b,min+step*i,.4);
      for(const c of [a,b]){
        const [low,high]=c.bounds;
        assert.ok(c.points.every(([,v])=>v>=low && v<=high),key+' '+i);
        close(c.y,c.points[160][1]);
      }
    }
  }
});

test('特殊関数の規格化、既知の値、独立な計算法による一致',()=>{
  const scenes=specialCurves();
  function value(key,n,t){
    const curve={};
    scenes[key].render(curve,{},n,t);
    return curve.y;
  }
  close(value('gammaLaw',2,1/14),1/Math.E);
  close(value('betaLaw',3,.5),1.5);
  close(value('errorCurve',1,0),1);
  close(value('associated',1,.5),-15/(8*Math.sqrt(30)));
  close(value('spherical',0,0),9/(4*Math.PI));
  close(value('bessel',0,2.404825557695773/16),0);
  close(value('modifiedBessel',0,1/8),1.2660658777520084/Math.E);
  close(value('hermite',0,.5),Math.PI**(-.25));
  close(value('laguerre',1,1/24),0);
  close(value('elliptic',0,1),Math.PI/2);
  for(let n=0;n<=8;n++)close(value('hypergeometric',n,.25),value('legendre',n,.75));
});
