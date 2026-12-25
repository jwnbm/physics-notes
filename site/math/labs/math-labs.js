function mathScenes({panel, samples, sea, navy, rust, fmt}) {
  const {sin, cos, exp, sqrt, PI, tanh, hypot} = Math;
  const tau = 2 * PI, pale = '#daeef0', gray = '#77929f';
  const pair = (x,y) => '(' + fmt(x) + ', ' + fmt(y) + ')';
  const circle = (a,r=1) => [r*cos(a),r*sin(a)];
  const square = (c,r=1.4,x='x',y='y') => panel(c,-r,r,-r,r,x,y,true);
  const path = (p,f,end=1,color=sea,width=2.3,dash=[]) =>
    p.line(samples(s=>f(end*s)),color,width,dash);
  function track(p,f,t,color=sea) {
    path(p,f,1,gray,1.4,[4,4]);
    path(p,f,t,color);
    p.dot(...f(t),rust,4.5);
  }
  function plot(p,f,x) {
    p.graph(f);
    p.cursor(x);
    p.dot(x,f(x));
  }
  function mesh(p,f,n=6) {
    for(let i=0;i<=n;i++) {
      const u=i/n;
      path(p,v=>f(u,v),1,navy,1.1);
      path(p,v=>f(v,u),1,sea,1.1);
    }
  }
  function scene(control,titles,sweep,scale,render,start=.32) {
    return {control,titles,sweep,position:t=>fmt(scale(t)),start,
      render:(left,right,a,t)=>render(left,right,a,scale(t))};
  }
  const angle=t=>tau*t, unit=t=>t;
  const scenes={};
  scenes.mapGrid=scene(['縦倍率 b',-1,1,.1,.6],['単位正方形','せん断と伸縮'], '横座標 u',unit,
    (l,r,b,u)=>{
      for(const [canvas,f] of [[l,(x,y)=>[x,y]],[r,(x,y)=>[x+.5*y,b*y]]]) {
        const p=square(canvas,1.65);
        p.line([f(0,0),f(1,0),f(1,1),f(0,1),f(0,0)],sea,2,[],pale);
        mesh(p,f,5);
        p.arrow(...f(u,0),...f(u,1),rust);
        p.dot(...f(u,1));
      }
      return ['行列式 '+fmt(b),'面積 '+fmt(Math.abs(b)),'像 '+pair(u+.5,b)];
    });
  scenes.eigenAxes=scene(['第2固有値 λ',-1,1,.1,.5],['単位円上の方向','対角行列による像'],'角度 θ',angle,
    (l,r,a,t)=>{
      const f=s=>circle(s), g=s=>[cos(s),a*sin(s)];
      for(const [p,h] of [[square(l),f],[square(r),g]]) {
        path(p,x=>h(angle(x)));
        p.arrow(0,0,...f(t),gray);
        p.arrow(0,0,...h(t),rust);
        p.dot(...h(t),rust,3);
      }
      return ['元の点 '+pair(...f(t)),'像 '+pair(...g(t)),'長さ '+fmt(hypot(...g(t)))];
    });
  scenes.tanhSlope=scene(['倍率 a',.5,2,.1,1],['速度 tanh(ax) と接線','傾き a / cosh²(ax)'],'位置 x',t=>6*t-3,
    (l,r,a,x)=>{
      const f=u=>tanh(a*u), d=u=>a*(1-f(u)**2);
      const p=panel(l,-3,3,-1.6,1.6,'x','速度比');
      plot(p,f,x);
      const h=.55/Math.max(1,d(x));
      p.line([Math.max(-h,-3-x),Math.min(h,3-x)].map(s=>[x+s,f(x)+s*d(x)]),rust,2);
      plot(panel(r,-3,3,0,2.2,'x','傾き'),d,x);
      return ['速度比 '+fmt(f(x)),'傾き '+fmt(d(x))];
    });
  scenes.areaSum=scene(['分割数 n',1,40,1,5],['左端の値で作る長方形','面積の累積と厳密値'],'上端 x',unit,
    (l,r,n,x)=>{
      const p=panel(l,0,1,0,1.1,'u','u²'), q=panel(r,0,1,0,.4,'x','面積');
      const h=x/n, sum=u=>u**3*(n-1)*(2*n-1)/(6*n*n);
      for(let i=0;i<n;i++) {
        const a=i*h,b=a+h;
        p.line([[a,0],[a,a*a],[b,a*a],[b,0]],navy,1,[],pale);
      }
      plot(p,u=>u*u,x);
      q.graph(u=>u**3/3);
      q.graph(sum,rust);
      q.dot(x,sum(x));
      q.dot(x,x**3/3,sea,4);
      return ['左端和 '+sum(x).toFixed(4),'積分 '+(x**3/3).toFixed(4),'差 '+(x**3/3-sum(x)).toFixed(4)];
    });
  scenes.polarGrid=scene(['内半径 r',.1,1.5,.1,.8],['長方形の格子','同じ格子を極座標で写す'],'角度 θ',t=>1.3*t,
    (l,r,a,t)=>{
      const p=panel(l,0,2,0,1.5,'半径','角度'), q=panel(r,0,2,0,2,'x','y',true);
      const map=(u,v)=>circle(1.5*v,2*u);
      mesh(p,(u,v)=>[2*u,1.5*v]);mesh(q,map);
      p.line([[a,t],[a+.3,t],[a+.3,t+.2],[a,t+.2],[a,t]],rust,2,[],'#ffd4ae');
      q.line([...samples(s=>circle(t+.2*s,a)),...samples(s=>circle(t+.2-.2*s,a+.3)),circle(t,a)],rust,2,[],'#ffd4ae');
      return ['元の面積 0.06','扇形の帯 '+(.06*(a+.15)).toFixed(3),'面積比 '+fmt(a+.15)];
    });
  scenes.fieldFlow=scene(['膨張率 a',-.3,.3,.05,.1],['速度場と粒子の軌道','原点からの距離'],'時刻 t',t=>4*t,
    (l,r,a,t)=>{
      const p=square(l,2.2),rad=u=>.55*exp(a*u);
      for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
        const x=i*.55,y=j*.55;
        p.arrow(x,y,x+.15*(a*x-y),y+.15*(x+a*y),gray);
      }
      track(p,s=>circle(4*s,rad(4*s)),t/4);
      plot(panel(r,0,4,0,2,'t','距離'),rad,t);
      return ['位置 '+pair(...circle(t,rad(t))),'距離 '+fmt(rad(t)),'発散 '+fmt(2*a)];
    });
  scenes.fluxLoop=scene(['半径 R',.3,1.5,.1,1],['外向きの場 (x, y)','回転する場 (−y, x)'],'角度 θ',angle,
    (l,r,a,t)=>{
      for(const [c,d] of [[l,0],[r,PI/2]]) {
        const p=square(c,2.3);
        path(p,s=>circle(angle(s),a));
        for(let i=0;i<=16;i++){
          const b=i===16?t:i*tau/16,[x,y]=circle(b,a),[u,v]=circle(b+d,.4*a);
          p.arrow(x,y,x+u,y+v,i===16?rust:navy);
        }
        p.dot(...circle(t,a),rust,3);
      }
      return ['左の流束 '+fmt(tau*a*a),'右の循環 '+fmt(tau*a*a),'左の循環・右の流束 0'];
    });
  scenes.uniformLimit=scene(['次数 n',1,60,1,8],['区間全体の xⁿ','端点までの距離を n 倍'],'位置 x',unit,
    (l,r,n,x)=>{
      const p=panel(l,0,1,0,1.1,'x','xⁿ'),q=panel(r,0,1,0,1.1,'n(1−x)','xⁿ');
      const bad=2**(-1/n);
      plot(p,u=>u**n,x);
      q.graph(u=>(1-u/n)**n);
      p.dot(bad,.5,navy,4);
      q.dot(n*(1-bad),.5,navy,4);
      if(n*(1-x)<=1) q.dot(n*(1-x),x**n);
      return ['xⁿ '+fmt(x**n),'半値の位置 '+bad.toFixed(4),'誤差の上限 1'];
    },.94);
  scenes.squareMap=scene(['高さ y',.1,1,.1,.5],['第一象限の格子','二乗で写した格子'],'実部 x',unit,
    (l,r,y,x)=>{
      const z=(a,b)=>[a,b], w=(a,b)=>[a*a-b*b,2*a*b];
      for(const [c,f] of [[l,z],[r,w]]) {
        const p=panel(c,-1.2,1.2,-.2,2.2,'実部','虚部',true);
        mesh(p,f,8);
        path(p,s=>f(s,y),1,rust);
        path(p,s=>f(x,s),1,navy,2.6);
        p.dot(...f(x,y));
      }
      return ['像 '+pair(...w(x,y)),'局所倍率 '+fmt(2*hypot(x,y))];
    });
  scenes.gibbsZoom=scene(['項数 M',2,32,1,8],['矩形波と部分和','横軸を 2M 倍に拡大'],'拡大座標 v',t=>2*PI*t,
    (l,r,m,v)=>{
      function sum(x) {
        let y=0;
        for(let i=1;i<2*m;i+=2)y+=sin(i*x)/i;
        return 4*y/PI;
      }
      const p=panel(l,-1.6,1.6,-1.4,1.4,'x','部分和'),q=panel(r,0,6.3,0,1.4,'v','部分和');
      p.line([[-1.6,-1],[0,-1],[0,1],[1.6,1]],navy,1.5,[4,4]);
      q.line([[0,1],[6.3,1]],navy,1.5,[4,4]);
      plot(p,sum,v/(2*m));plot(q,u=>sum(u/(2*m)),v);
      return ['最初の山 x = '+(PI/(2*m)).toFixed(3),'高さ '+sum(PI/(2*m)).toFixed(4)];
    },.5);
  scenes.pathLength=scene(['半波の数 n',1,4,1,2],['端を固定した曲線','長さの増分と二次近似'],'振幅 ε',t=>.4*t-.2,
    (l,r,n,e)=>{
      const k=n*PI;
      function length(a) {
        let s=0;
        for(let j=0;j<80;j++)s+=hypot(1,k*a*cos(PI*(j+.5)/80));
        return s/80-1;
      }
      const approx=a=>(k*a)**2/4;
      const p=panel(l,0,1,-.3,.3,'x','y'),q=panel(r,-.2,.2,0,Math.ceil(100*approx(.2))/100,'ε','長さ − 1');
      p.graph(x=>e*sin(k*x));
      q.graph(approx,navy);
      plot(q,length,e);
      return ['長さ '+(1+length(e)).toFixed(4),'二次近似 '+(1+approx(e)).toFixed(4)];
    });
  scenes.dampedOrbit=scene(['減衰比 ζ',0,2,.1,.3],['変位の時間変化','位相軌道と等エネルギー円'],'時刻 t',t=>12*t,
    (l,r,z,t)=>{
      function state(u) {
        const k=sqrt(Math.abs(1-z*z)), a=exp(-z*u);
        const c=z<1?cos(k*u):Math.cosh(k*u);
        const s=z===1?u:(z<1?sin(k*u):Math.sinh(k*u))/k;
        return [a*(c+z*s),-a*s];
      }
      plot(panel(l,0,12,-1.2,1.2,'t','x'),u=>state(u)[0],t);
      const p=square(r,1.2,'x','速度'),[x,v]=state(t);
      path(p,s=>circle(angle(s),hypot(x,v)),1,navy,1.2);
      track(p,s=>state(12*s),t/12);
      return ['変位 '+fmt(x),'速度 '+fmt(v),'エネルギー '+((x*x+v*v)/2).toFixed(4)];
    });
  scenes.initialGap=scene(['成長率 a',-.5,.5,.05,.25],['近い初期値から出る解','初期差に対する倍率'],'時刻 t',t=>4*t,
    (l,r,a,t)=>{
      const f=u=>exp(a*u), max=Math.max(1,Math.ceil(f(4)*1.1));
      const p=panel(l,0,4,0,max,'t','x'),q=panel(r,0,4,0,max,'t','倍率');
      plot(p,f,t);
      p.graph(u=>.9*f(u),navy);
      p.dot(t,.9*f(t),navy,4);
      plot(q,f,t);
      return ['初期差 0.10','現在の差 '+(.1*f(t)).toFixed(3),'倍率 '+fmt(f(t))];
    });
  scenes.heatSpread=scene(['拡散係数 κ',.1,1,.1,.5],['無限直線上の熱核','分散の時間変化'],'時刻 t',t=>.1+1.9*t,
    (l,r,k,t)=>{
      const f=(x,s)=>exp(-x*x/(4*k*s))/sqrt(4*PI*k*s);
      const p=panel(l,-6,6,0,3,'x','密度'),v=2*k*t;
      path(p,u=>[12*u-6,f(12*u-6,.1)],1,gray,1.6,[4,4]);
      p.graph(x=>f(x,t));
      for(const s of [-1,1])p.dot(s*sqrt(v),f(s*sqrt(v),t),rust,4);
      plot(panel(r,0,2,0,4.2,'t','分散'),s=>2*k*s,t);
      return ['中心の高さ '+fmt(f(0,t)),'標準偏差 '+fmt(sqrt(v)),'全積分 1'];
    });
  scenes.travelWaves=scene(['波の速さ c',.5,1.5,.1,1],['左向きと右向きの波','二つを足した解'],'時刻 t',t=>3*t,
    (l,r,c,t)=>{
      const f=x=>exp(-x*x),p=panel(l,-6,6,0,1.1,'x','変位'),q=panel(r,-6,6,0,1.1,'x','変位');
      p.graph(x=>f(x+c*t)/2,navy);
      p.graph(x=>f(x-c*t)/2,rust);
      path(q,u=>[12*u-6,f(12*u-6)],1,gray,1.5,[4,4]);
      q.graph(x=>(f(x+c*t)+f(x-c*t))/2);
      q.dot(0,f(c*t));
      return ['移動距離 '+fmt(c*t),'原点の変位 '+f(c*t).toFixed(4)];
    });
  scenes.turnAxes=scene(['固定点の偏角 φ',0,6,.1,1],['点を反時計回りに回す','座標軸だけを回す'],'回転角 θ',angle,
    (l,r,a,t)=>{
      const p=square(l), q=square(r,1.4,'x′','y′');
      for(const [g,d] of [[p,1],[q,-1]]) {
        g.arrow(0,0,...circle(a),gray);
        path(g,s=>circle(a+d*s,.85),t);
        g.arrow(0,0,...circle(a+d*t),rust);
      }
      return ['点の回転 '+pair(...circle(a+t)),'新しい成分 '+pair(...circle(a-t))];
    });
  const latitude=(h,b)=>[cos(h)*cos(b),cos(h)*sin(b),sin(h)];
  function sphere(c) {
    const p=panel(c,-1.2,1.2,-1.2,1.2,'','',true);
    const tilt=PI/6;
    const project=([x,y,z])=>[x,cos(tilt)*z-sin(tilt)*y];
    const depth=([,y,z])=>cos(tilt)*y+sin(tilt)*z;
    const draw=(f,color,width=1)=>{
      let a=f(0), front=depth(a)>=0, segment=[project(a)];
      function stroke() {
        p.line(segment,color,front?width:.65*width,front?[]:[3,4]);
      }
      for(let i=1;i<=100;i++){
        const v=f(i/100);
        segment.push(project(v));
        if(front!==(depth(v)>=0)) {
          stroke(); front=!front; segment=[project(v)];
        }
      }
      stroke();
    };
    path(p,s=>[cos(angle(s)),sin(angle(s))],1,gray,1.5);
    for(let j=-2;j<=2;j++)draw(s=>latitude(j*PI/6,angle(s)),'#b4c9cf');
    for(let j=0;j<6;j++)draw(s=>latitude(angle(s),j*PI/6),'#b4c9cf');
    return {draw,mark(v){
      p.dot(...project(v),rust,5);
      if(depth(v)<0)p.dot(...project(v),'white',2.5);
    }};
  }
  scenes.sphereChart=scene(['緯度 h',.1,1.5,.1,.6],['単位球面の緯線','上半球の局所座標'],'経度 φ',angle,
    (l,r,h,t)=>{
      const s=sphere(l),p=square(r,1.2), v=latitude(h,t);
      s.draw(u=>latitude(h,angle(u)),sea,2.5);s.mark(v);
      path(p,u=>circle(angle(u)),1,gray,1.3);
      track(p,u=>circle(angle(u),cos(h)),t/tau);
      return ['座標 '+pair(v[0],v[1]),'高さ z = '+fmt(v[2]),'投影半径 '+fmt(cos(h))];
    });
  scenes.greatCircle=scene(['両端の緯度 h',0,1.3,.1,.6],['緯線と大円弧','道に沿った高さ z'],'道の割合',unit,
    (l,r,h,t)=>{
      const s=sphere(l),p=panel(r,0,1,0,1.1,'割合','高さ');
      const a=latitude(h,PI/4),b=latitude(h,3*PI/4),w=Math.acos(sin(h)**2);
      const great=u=>a.map((x,j)=>(x*sin(w*(1-u))+b[j]*sin(w*u))/sin(w));
      s.draw(u=>latitude(h,PI/4+u*PI/2),navy,3);
      s.draw(great,sea,3);s.mark(great(t));
      p.graph(()=>sin(h),navy);plot(p,u=>great(u)[2],t);
      return ['大円弧 '+w.toFixed(4),'緯線 '+(PI/2*cos(h)).toFixed(4),'高さ '+fmt(great(t)[2])];
    },.5);
  scenes.order3d=scene(['x 軸回りの角 α',0,180,5,90],['x 軸 → z 軸','z 軸 → x 軸'],'z 軸回りの角 β（度）',t=>180*t,
    (l,r,a,t)=>{
      const h=a*PI/180;
      const first=b=>[-cos(h)*sin(b),cos(h)*cos(b),sin(h)];
      const last=b=>[-sin(b),cos(b)*cos(h),cos(b)*sin(h)];
      const b=t*PI/180;
      for(const [c,f] of [[l,first],[r,last]]) {
        const s=sphere(c);
        s.draw(u=>f(u*b),sea,3);s.mark(f(b));
      }
      return ['左の高さ '+fmt(first(b)[2]),'右の高さ '+fmt(last(b)[2]),'点の距離 '+fmt(hypot(...first(b).map((x,i)=>x-last(b)[i])))];
    },.5);
  scenes.walkLaw=scene(['右へ進む確率 p',.2,.8,.05,.5],['到達位置の確率','平均と標準偏差の範囲'],'歩数',t=>Math.round(30*t),
    (l,r,a,n)=>{
      const p=panel(l,-30,30,0,1,'位置','確率'),q=panel(r,0,30,-24,24,'歩数','位置');
      let law=[1];
      for(let j=1;j<=n;j++)law=Array.from({length:j+1},(_,i)=>(law[i]||0)*(1-a)+(law[i-1]||0)*a);
      law.forEach((v,i)=>{
        const x=2*i-n;
        p.line([[x,0],[x,v]],sea,4);p.dot(x,v,sea,2);
      });
      const mean=u=>u*(2*a-1),sd=u=>2*sqrt(u*a*(1-a));
      q.line([...samples(x=>[30*x,mean(30*x)+sd(30*x)]),...samples(x=>[30*x,mean(30*x)-sd(30*x)]).reverse()],gray,1,[],pale);
      plot(q,mean,n);
      return ['平均 '+fmt(mean(n)),'標準偏差 '+fmt(sd(n)),'確率の和 '+fmt(law.reduce((x,y)=>x+y))];
    });
  scenes.missingMode=scene(['正弦成分 a',-1,1,.1,.6],['元の関数と余弦への射影','取り出せない成分'],'位置 x',t=>tau*t-PI,
    (l,r,a,t)=>{
      const p=panel(l,-3.2,3.2,-1.6,1.6,'x','関数値'),q=panel(r,-3.2,3.2,-1.2,1.2,'x','残差');
      p.graph(cos,navy);plot(p,x=>cos(x)+a*sin(x),t);plot(q,x=>a*sin(x),t);
      return ['残差 '+fmt(a*sin(t)),'残差の二乗積分 '+fmt(PI*a*a)];
    });
  scenes.boundaryZoom=scene(['小係数 ε',.01,.2,.01,.08],['元の区間と外側の解','左端を拡大した座標'],'拡大座標 X',t=>5*t,
    (l,r,a,t)=>{
      const f=x=>-Math.expm1(-x/a)/-Math.expm1(-1/a);
      const p=panel(l,0,1,0,1.1,'x','解'),q=panel(r,0,5,0,1.1,'X','解');
      p.graph(()=>1,navy);plot(p,f,a*t);
      plot(q,x=>f(a*x),t);
      path(q,s=>[5*s,1-exp(-5*s)],1,navy,1.5,[4,4]);
      return ['位置 x = '+fmt(a*t),'厳密解 '+f(a*t).toFixed(4),'最大誤差 '+exp(-1/a).toExponential(2)];
    });
  scenes.timeScale=scene(['質量比 m',1,4,.1,2],['同じ時刻で比較','同じ無次元時刻で比較'],'時刻 t',t=>12*t,
    (l,r,m,t)=>{
      const p=panel(l,0,12,-1.2,1.2,'t','変位'),q=panel(r,0,12,-1.2,1.2,'τ','変位');
      const f=x=>cos(x/sqrt(m));
      p.graph(cos,navy);plot(p,f,t);
      q.graph(u=>f(u*sqrt(m)));path(q,s=>[12*s,cos(12*s)],1,navy,1.5,[5,5]);
      q.dot(t/sqrt(m),f(t));
      return ['周期比 '+fmt(sqrt(m)),'τ = '+fmt(t/sqrt(m)),'変位 '+fmt(f(t))];
    });
  return scenes;
}
