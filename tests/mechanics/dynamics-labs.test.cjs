const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const context={};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../site/mechanics/labs/dynamics-labs.js'),'utf8'),context);

function render(name,value,phase=1){
  const left={},right={};
  const panel=g=>Object.assign(g,{
    lines:[],dots:[],graphs:[],cursor(){},
    line(points){this.lines.push(points)},
    dot(x,y){this.dots.push([x,y])},
    graph(f){this.graphs.push(f)}
  });
  const samples=(f,n=180)=>Array.from({length:n+1},(_,i)=>f(i/n));
  const scenes=context.dynamicsScenes({panel,samples,fmt:x=>x.toFixed(3),cached:(k,f)=>f()});
  const values=scenes[name].render(left,right,value,phase,{},{});
  return {left,right,values};
}

test('速い変調で作用の近似が崩れてもルイス不変量が保たれる',()=>{
  const {right}=render('ermakov',1.6);
  assert.ok(right.lines[1].some(([,v])=>v>1));
  assert.ok(right.lines[2].every(([,v])=>Math.abs(v-.5)<1e-8));
});

test('二ソリトン解の空間積分は衝突前後と衝突中で同じ',()=>{
  for(const phase of [0,.5,1]){
    const f=render('soliton',32,phase).left.graphs[0];
    let area=0;
    for(let x=-32;x<32;x+=.01)area+=f(x)*.01;
    assert.ok(Math.abs(area-6)<1e-8);
  }
});

test('高周波の駆動強度を上げると倒立点付近にとどまる',()=>{
  const heights=b=>Array.from({length:13},(_,i)=>{
    const [pivot,bob]=render('kapitza',b,i/12).left.dots;
    return bob[1]-pivot[1];
  });
  assert.ok(heights(2).every(y=>y>.98));
  assert.ok(heights(0).some(y=>y<0));
});

test('古在・リドフ機構で射影と規格化角運動量が整合する',()=>{
  for(const angle of [20,60,75]){
    const {left,right}=render('kozai',angle);
    const eccentricity=left.lines[0].map(p=>p[1]);
    assert.equal(Math.max(...eccentricity)>.5,angle>20);
    for(const [index,e] of eccentricity.entries()){
      const inc=right.lines[0][index][1]*Math.PI/180;
      const h=Math.sqrt(1-e*e)*Math.cos(inc);
      assert.ok(Math.abs(h-Math.sqrt(.99)*Math.cos(angle*Math.PI/180))<1e-10);
    }
  }
});

test('位相固定後の秩序変数は安定な位相差と一致する',()=>{
  const {right}=render('sync',1.3);
  assert.ok(Math.abs(right.dots[0][1]-Math.cos(Math.asin(1/1.3)/2))<1e-6);
});

test('伸びる棒の中央の印の速度は一定',()=>{
  const at=t=>render('stretch',.7,t).right.dots[5];
  assert.equal(at(1)[1],at(0)[1]);
  assert.ok(at(1)[0]>at(0)[0]);
});

test('体積弾性率がせん断弾性率の8/3なら縦波の速さは横波の2倍',()=>{
  const {left,right}=render('elastic',8/3);
  assert.equal(left.dots[0][0],2*right.dots[0][0]);
});

test('平板の壁では流速ゼロで、粘度を倍にすると中心速度は半分',()=>{
  const {right}=render('channel',1);
  assert.equal(right.dots[0][0],0);
  assert.equal(right.dots[16][0],0);
  assert.equal(right.dots[8][0],2*render('channel',2).right.dots[8][0]);
});

test('共鳴網は正方形内の線分で構成される',()=>{
  const {left}=render('web',6);
  assert.ok(left.lines.length>20);
  for(const points of left.lines)assert.ok(points.flat().every(x=>x>=0&&x<=2));
});
