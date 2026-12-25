function geometryScenes({panel, cached, samples, sea, navy, rust, fmt}) {
  const {PI, sin, cos, sqrt, abs, hypot, cosh, log, exp} = Math;
  const tau=2*PI;
  const colors=[sea,navy,rust];

  function project(yaw) {
    return ([x,y,z])=>[x*cos(yaw)-y*sin(yaw), .8*z+.6*(x*sin(yaw)+y*cos(yaw))];
  }

  function wrap(u,v,t) {
    const roll=Math.min(1,2*t), bend=Math.max(0,2*t-1);
    const x=tau*(u-.5), y=tau*(v-.5);
    const z=roll ? .38*sin(roll*y)/roll : .38*y;
    const d=roll ? .38*((cos(roll*y)-1)/roll+roll) : 0;
    if(!bend) return [.62*x,d,z];
    const a=bend*x, radius=.62/bend+.32;
    return [(radius+d)*sin(a),radius*(cos(a)-1+bend)+d*cos(a),z];
  }

  function top(h) {
    const rate=([x,y,z])=>[-y*z,2*z*x,-x*y];
    const step=(m,v,s)=>m.map((x,i)=>x+s*v[i]);
    const x=sqrt((h-1)/2), z=sqrt((3-h)/2);
    let m=[x,0,z];
    const rows=[];
    for(let i=0;i<=3000;i++) {
      if(i%10===0) rows.push([i/500,...m]);
      const a=rate(m), b=rate(step(m,a,.001)), c=rate(step(m,b,.001)), d=rate(step(m,c,.002));
      m=m.map((x,j)=>x+(a[j]+2*b[j]+2*c[j]+d[j])/3000);
    }
    return rows.slice(1).reverse().map(([t,x,y,z])=>[-t,x,-y,z]).concat(rows);
  }

  function wire(g,view,r,color) {
    const point=(u,v)=>view([r[0]*cos(u)*cos(v),r[1]*sin(u)*cos(v),r[2]*sin(v)]);
    for(let i=0;i<8;i++) {
      g.line(samples(t=>point(PI*i/8,tau*t),80),color,.8);
      g.line(samples(t=>point(tau*t,PI*(i-4)/8),80),color,.8);
    }
  }

  const scenes={
    glue: {
      titles:['周期格子と基本領域','辺を合わせた曲面'],
      control:['直線の傾き',0,1,1,0],labels:['3/2','√2'],view:true,
      sweep:'貼り合わせと直線流',start:.87,
      render(left,right,k,t,flat,solid,yaw) {
        const w=k?sqrt(2):1.5, s=Math.min(1,t*2), end=Math.max(0,(t-.5)*4);
        const a=panel(left,-2.1,3.1,-1.5,2.5,'φ₁ / 2π','φ₂ / 2π');
        for(let i=-2;i<=3;i++) a.line([[i,-1.5],[i,2.5]]);
        for(let j=-1;j<=2;j++) a.line([[-2.1,j],[3.1,j]]);
        const span=2.24-.77*Math.max(0,2*s-1);
        const g=panel(right,-1.3*span,1.3*span,-span,span);
        const view=project(yaw), point=(u,v)=>view(wrap(u,v,s));
        for(let i=0;i<=16;i++){
          const edge=i===0||i===16;
          g.line(samples(v=>point(i/16,v),48),edge?navy:'#bad1d8',edge?2.4:.85);
          g.line(samples(u=>point(u,i/16),80),edge?rust:'#bad1d8',edge?2.4:.85);
        }
        for(let i=0;i<=1;i++){
          a.line([[i,0],[i,1]],navy,2.4);
          a.line([[0,i],[1,i]],rust,2.4);
        }
        for(let i=-4;i<=4;i++)for(let j=-5;j<=4;j++){
          const u=Math.max(-2.1,i,(-1.5-j)/w+i), v=Math.min(3.1,i+end,(2.5-j)/w+i);
          if(v<=u) continue;
          const start=Math.max(u,0,i-j/w), stop=Math.min(v,1,i+(1-j)/w);
          a.line([[u,(u-i)*w+j],[v,(v-i)*w+j]],'#97c8c0',1);
          if(stop>start) a.line([[start,(start-i)*w+j],[stop,(stop-i)*w+j]],sea,2.3);
        }
        const u=end%1,v=(w*end)%1;
        if(end) g.line(samples(r=>point(end*r,end*r*w),240),sea,2.2);
        a.dot(u,v);g.dot(...point(u,v));
        return [t<.25?'上下を合わせる':t<.5?'左右を合わせる':'トーラス上を進む',
          '第1角 '+fmt(end)+' 周','第2角 '+fmt(w*end)+' 周'];
      }
    },
    nambu: {
      titles:['二つの保存面と軌道','物体座標での成分'],
      control:['2E',1.1,2.9,.05,1.8],sweep:'時間',position:t=>fmt(12*t-6),view:true,start:.58,
      render(left,right,h,t,flat,solid,yaw) {
        const rows=cached(h,()=>top(h)), i=Math.round(t*600);
        const g=panel(left,-2.34,2.34,-1.8,1.8), view=project(yaw);
        wire(g,view,[1,1,1],'#bcced9');
        wire(g,view,[sqrt(h/3),sqrt(h/2),sqrt(h)],'#efc8ac');
        const trace=rows.map(r=>view(r.slice(1)));
        g.line(trace,sea,2.6);g.dot(...trace[i],rust);
        const b=panel(right,-6,6,-1.1,1.1,'t','M');
        b.cursor(rows[i][0]);
        return colors.map((color,j)=>{
          const [x,y]=[rows[i][0],rows[i][j+1]];
          b.line(rows.map(r=>[r[0],r[j+1]]),color,1.8);b.dot(x,y,color,3);
          return 'M'+(j+1)+' = '+fmt(y);
        });
      }
    }
  };

  scenes.melnikov={
    titles:['基準のホモクリニック軌道','横断線での一次のずれ'],
    control:['外力 F',0,.6,.005,.32],sweep:'走査',start:.4,
    render(left,right,F,t){
      const a=panel(left,-1.7,1.7,-1,1,'q','p');
      const branch=u=>[Math.SQRT2/cosh(u),-Math.SQRT2*Math.tanh(u)/cosh(u)];
      for(const sign of [-1,1]) a.line(samples(s=>branch(12*s-6).map(x=>x*sign)),sign>0?sea:'#a4b1c3',2);
      a.dot(0,0,navy,4);a.dot(...branch(12*t-6));
      const b=panel(right,0,1,-1.5,1,'t₀ / 周期','M');
      const amp=Math.SQRT2*PI*F/cosh(PI/2), M=s=>amp*sin(tau*s)-.4;
      b.graph(M,navy);b.dot(t,M(t));
      return ['t = '+fmt(12*t-6),'M = '+M(t).toFixed(3),'最大値 '+(amp-.4).toFixed(3)];
    }
  };

  function cloud(cat){
    let seed=17;
    function uniform(){
      seed=16807*seed%2147483647;
      return seed/2147483647;
    }
    const pts=Array.from({length:1600},()=>[.18+.09*uniform(),.31+.09*uniform()]);
    let u=.2137,v=.3563,count=0;
    const move=([x,y])=>cat?[(2*x+y)%1,(x+y)%1]:[(x+sqrt(2))%1,(y+sqrt(3))%1];
    const frames=[];
    for(let n=0;n<=30;n++){
      const bins=Array(64).fill(0);
      for(const [x,y] of pts) bins[8*Math.floor(8*y)+Math.floor(8*x)]++;
      if(u<.5) count++;
      const d=bins.reduce((s,k)=>s+abs(k/pts.length-1/64),0)/2;
      frames.push({points:pts.slice(),u,v,mean:count/(n+1),d});
      [u,v]=move([u,v]);
      for(let j=0;j<pts.length;j++) pts[j]=move(pts[j]);
    }
    return frames;
  }

  scenes.mixing={
    titles:['単位正方形の点群','累積滞在率と分布の偏り'],
    control:['写像',0,1,1,1],labels:['平行移動','猫写像'],sweep:'反復',position:t=>Math.round(30*t),start:.34,
    render(left,right,k,t){
      const frames=cached(k,()=>cloud(k)),n=Math.round(t*30),f=frames[n];
      const a=panel(left,0,1,0,1,'x','y',true);
      for(let i=0;i<=8;i++){
        a.line([[i/8,0],[i/8,1]],i===4?navy:undefined);
        a.line([[0,i/8],[1,i/8]]);
      }
      for(const p of f.points)a.dot(...p,'#00786da6',1.1);
      a.dot(f.u,f.v);
      const b=panel(right,0,30,0,1,'反復','割合');
      b.line([[0,.5],[30,.5]],'#8994aa',1,[3,3]);
      for(const [key,color] of [['mean',navy],['d',sea]]){
        b.line(frames.slice(0,n+1).map((f,i)=>[i,f[key]]),color,1.9);
        b.dot(n,f[key],color,3);
      }
      return ['青　滞在率 '+fmt(f.mean),'緑　偏り '+fmt(f.d)];
    }
  };

  scenes.stretch={
    titles:['微小円の形と主軸','半軸の対数と時間'],
    control:['成長率 κ',0,1,.05,.45],sweep:'時刻',extent:4,start:.45,
    render(left,right,k,t){
      const a=panel(left,-1.43,1.43,-1.1,1.1,'x','y');
      const u=4*k*t,r=exp(-2*u);
      a.line(samples(s=>[cos(tau*s),sin(tau*s)]),'#8b9da8',1,[3,3]);
      a.line(samples(s=>[cos(tau*s),r*sin(tau*s)]),sea,2,[],'#00786d19');
      a.arrow(0,0,1,0,navy);a.arrow(0,0,0,r,rust);
      const b=panel(right,0,4,-4,4,'t','log σ');
      for(const [d,color] of [[1,navy],[-1,rust]]){
        b.line([[0,0],[4,d*4*k]],color,2);b.dot(4*t,d*u,color);
      }
      return ['σ₁ = '+fmt(exp(u)),'σ₂ = '+exp(-u).toFixed(3),'面積比 1'];
    }
  };

  scenes.boxes={
    titles:['格子と占有箱','縮尺と箱数の関係'],
    control:['集合',0,2,1,1],labels:['線分','四隅','正方形'],sweep:'分割回数',position:t=>Math.round(t*4),start:.75,
    render(left,right,k,t){
      const a=panel(left,0,1,0,1,'x','y',true);
      const n=Math.round(4*t),m=3**n,base=[3,4,9][k];
      function fill(x,y,s,l){
        if(!l||k===2){
          a.line([[x,y],[x+s,y],[x+s,y+s],[x,y+s],[x,y]],sea,.25,[],sea);
          return;
        }
        const children=k===1?[[0,0],[0,2],[2,0],[2,2]]:[[0,1],[1,1],[2,1]];
        for(const [i,j] of children)fill(x+i*s/3,y+j*s/3,s/3,l-1);
      }
      fill(0,0,1,n);
      for(let j=0;j<=m;j++){
        a.line([[0,j/m],[1,j/m]],'#bdced7',.45);
        a.line([[j/m,0],[j/m,1]],'#bdced7',.45);
      }
      const b=panel(right,0,5,0,9,'log(1 / ℓ)','log N');
      b.line([[0,0],[log(m),n*log(base)]],navy,2);
      for(let j=0;j<=n;j++)b.dot(j*log(3),j*log(base),rust,3);
      return ['ℓ = 1/'+m,'N = '+base**n,n?'傾き '+(log(base)/log(3)).toFixed(3):'分割前'];
    }
  };

  function diagnostics(k) {
    const N=256;
    let x=.213;
    const data=Array.from({length:N},(_,j)=>{
      x=4*x*(1-x);
      return k===2 ? x : cos(tau*j/16)+(k===1 ? .7*cos(tau*37*j/N) : 0);
    });
    const mean=data.reduce((a,b)=>a+b)/N, u=data.map(y=>y-mean);
    const norm=u.reduce((a,b)=>a+b*b,0);
    const corr=Array.from({length:65},(_,lag)=>u.slice(lag).reduce((s,y,i)=>s+y*u[i],0)/norm);
    const power=Array.from({length:129},(_,m)=>{
      let re=0,im=0;
      u.forEach((x,j)=>{re+=x*cos(tau*j*m/N);im-=x*sin(tau*j*m/N);});
      return (re*re+im*im)/(N*N);
    });
    return [corr,power.map(x=>x/Math.max(...power))];
  }

  scenes.frequency={
    titles:['自己相関','相対パワー'],
    control:['観測列',0,2,1,2],labels:['周期16','二周波','ロジスティック'],sweep:'走査',start:.25,
    render(left,right,k,t){
      const [C,P]=cached(k,()=>diagnostics(k));
      const a=panel(left,0,64,-1,1,'遅れ k','C'),b=panel(right,0,128,0,1,'周波数番号 m','P / 最大値');
      a.line(C.map((y,x)=>[x,y]),sea,1.8);
      P.forEach((y,x)=>b.line([[x,0],[x,y]],navy,1.8));
      const i=Math.round(64*t),j=Math.round(128*t);
      a.dot(i,C[i]);b.dot(j,P[j]);
      return ['C('+i+') = '+fmt(C[i]),'m = '+j,'相対パワー '+fmt(P[j])];
    }
  };

  function threeBodies(mode) {
    const w=mode===0?sqrt(1.25):1/sqrt(sqrt(3));
    const period=mode===2?6.32591398:tau/w;
    const pos=mode===0?[[-1,0],[1,0],[0,0]]:
      mode===1?[0,1,2].map(i=>[cos(i*tau/3),sin(i*tau/3)]):
      [[-.97000436,.24308753],[.97000436,-.24308753],[0,0]];
    const vel=mode===2?[-.5,-.5,1].map(k=>[k*.93240737,k*.86473146]):pos.map(([x,y])=>[-w*y,w*x]);
    const steps=24000, h=period/steps, frames=[];
    function kick(dt) {
      for(let i=0;i<3;i++){
        const j=(i+1)%3;
        const dx=pos[j][0]-pos[i][0], dy=pos[j][1]-pos[i][1], c=dt/(dx*dx+dy*dy)**1.5;
        vel[i][0]+=dx*c; vel[i][1]+=dy*c;
        vel[j][0]-=dx*c; vel[j][1]-=dy*c;
      }
    }
    for(let n=0;n<=steps;n++){
      if(n%(steps/600)===0){
        const d=pos.map(([x,y],i)=>hypot(x-pos[(i+1)%3][0],y-pos[(i+1)%3][1]));
        const E=vel.reduce((s,[u,v],i)=>s+(u*u+v*v)/2-1/d[i],0);
        frames.push({points:pos.map(r=>r.slice()),d,E});
      }
      if(n===steps) break;
      kick(h/2);
      for(let i=0;i<3;i++)for(let j=0;j<2;j++)pos[i][j]+=vel[i][j]*h;
      kick(h/2);
    }
    return {period,frames};
  }

  scenes.three={
    titles:['重心系の三体と軌跡','三辺の長さ'],
    control:['周期解',0,2,1,2],labels:['直線','正三角形','8の字'],sweep:'一周期の進み',start:.39,
    render(left,right,k,t){
      const {period,frames}=cached(k,()=>threeBodies(k)), n=Math.round(600*t);
      const a=panel(left,-1.56,1.56,-1.2,1.2,'x','y');
      const b=panel(right,0,1,0,2.2,'t / 周期','距離');
      b.cursor(n/600);
      const row=frames[n];
      a.line([...row.points,row.points[0]],'#99a8b6',1.3,[4,3]);
      colors.forEach((color,i)=>{
        a.line(frames.map(r=>r.points[i]),'#b4c9d0',1.2);
        a.line(frames.slice(Math.max(0,n-72),n+1).map(r=>r.points[i]),color,2.6);
        b.line(frames.map((r,j)=>[j/600,r.d[i]]),color,2);
        b.dot(n/600,row.d[i],color,4);
      });
      colors.forEach((color,i)=>a.dot(...row.points[i],color,6));
      const delta=Math.max(...row.points.map(([x,y],i)=>hypot(x-frames[0].points[i][0],y-frames[0].points[i][1])));
      return ['t = '+fmt(period*n/600),'初期位置との最大距離 '+delta.toExponential(2),
        'エネルギーの差 '+(row.E-frames[0].E).toExponential(2)];
    }
  };
  return scenes;
}
