function studyScenes({panel, cached, samples, sea, navy, rust, fmt}) {
  const {PI,sin,cos,abs,sqrt,log,exp}=Math;
  const floorLog=x=>Math.log10(Math.max(abs(x),1e-15));
  function trace(g,data,color,i){
    g.line(data,color,1.8);
    g.dot(...data[i],color,4);
  }

  function roots(e) {
    const f=x=>x-e*sin(x)-.5, rows=[];
    let x=.5, a=.5-e, b=.5+e;
    for(let n=0;n<=12;n++){
      const mid=(a+b)/2, y=x-f(x)/(1-e*cos(x));
      rows.push({x,y,newton:[n,floorLog(f(x))],bisect:[n,floorLog(f(mid))]});
      x=y;
      if(f(mid)>0) b=mid;
      else if(f(mid)<0) a=mid;
      else a=b=mid;
    }
    return rows;
  }

  function euler(steps) {
    const h=10/steps;
    let x=1,y=0,u=1,v=0;
    const plus=[],minus=[];
    for(let i=0;i<=steps;i++) {
      plus.push([x,y]);minus.push([u,v]);
      [x,y]=[x+h*y,y-h*x];
      [u,v]=[(u+h*v)/(1+h*h),(v-h*u)/(1+h*h)];
    }
    return {plus,minus,h};
  }


  function pendulums(angle){
    function derivative([u,v,p,q]){
      const c=cos(u-v),s=sin(u-v);
      const a=-2*sin(u)-q*q*s,b=-sin(v)+p*p*s;
      return [p,q,(a-c*b)/(2-c*c),(2*b-c*a)/(2-c*c)];
    }
    function step(z){
      const h=.0025;
      const advance=(v,k)=>z.map((x,i)=>x+h*k*v[i]);
      const a=derivative(z),b=derivative(advance(a,.5)),c=derivative(advance(b,.5)),d=derivative(advance(c,1));
      return z.map((x,i)=>x+h*(a[i]+2*b[i]+2*c[i]+d[i])/6);
    }
    const energy=([u,v,p,q])=>p*p+q*q/2+p*q*cos(u-v)-2*cos(u)-cos(v);
    let states=[0,1e-4].map(delta=>[angle*PI/180,angle*PI/180+delta,0,0]);
    const initial=states.map(energy),rows=[];
    let error=0;
    for(let i=0;i<=8000;i++){
      states.forEach((z,j)=>{error=Math.max(error,abs(energy(z)-initial[j]));});
      if(i%16===0){
        const points=states.map(([u,v])=>[[sin(u),-cos(u)],[sin(u)+sin(v),-cos(u)-cos(v)]]);
        rows.push([...points,Math.hypot(...points[0][1].map((x,j)=>x-points[1][1][j])),error]);
      }
      states=states.map(step);
    }
    return rows;
  }

  function chain(beta,h=.05){
    const n=16, modes=[1,3,5].map(k=>({
      shape:samples(u=>sqrt(2/(n+1))*sin(k*PI*u),n+1),
      w:2*sin(k*PI/(2*(n+1)))
    }));
    const x=samples(u=>2*sin(PI*u),n+1),v=x.map(()=>0),a=v.slice(),rows=[];
    x[n+1]=0;
    function forces(){
      let last=0,potential=0;
      for(let j=0;j<=n;j++){
        const d=x[j+1]-x[j],force=d+beta*d**3;
        a[j]=force-last;
        last=force;
        potential+=d*d/2+beta*d**4/4;
      }
      return potential;
    }
    const initial=forces();
    const project=(z,shape)=>z.reduce((sum,y,j)=>sum+y*shape[j],0);
    for(let i=0;i<=600;i++){
      if(i)for(let r=0;r<Math.round(4/h);r++){
        for(let j=1;j<=n;j++){
          v[j]+=h*a[j]/2;
          x[j]+=h*v[j];
        }
        forces();
        for(let j=1;j<=n;j++)v[j]+=h*a[j]/2;
      }
      const total=forces()+project(v,v)/2;
      const energies=modes.map(({shape,w})=>(project(v,shape)**2+(w*project(x,shape))**2)/(2*initial));
      rows.push({x:x.slice(),energies,error:abs(total/initial-1)});
    }
    return rows;
  }
  function crossing(angle,h=.025){
    const rows=[],strength=t=>.1+1.9*sin(PI*t/120)**2;
    let q=angle*PI/180,p=1.45;
    for(let i=0;i<=600;i++){
      const t=i/5,k=strength(t);
      rows.push({q:Math.atan2(sin(q),cos(q)),p,k,gap:p*p/2-k*(1+cos(q))});
      for(let j=0;j<Math.round(.2/h);j++){
        p-=h*strength(t+j*h)*sin(q)/2;
        q+=h*p;
        p-=h*strength(t+(j+1)*h)*sin(q)/2;
      }
    }
    return rows;
  }
  return {
    fput:{
      titles:['質点の変位','基準振動のエネルギー比'],
      control:['非線形係数 β',0,2,.1,1],sweep:'時間',position:t=>String(4*Math.round(600*t)),start:.2,
      render(left,right,beta,t){
        const data=cached(beta,()=>chain(beta)),i=Math.round(t*600);
        const a=panel(left,0,17,-2.5,2.5,'j','変位'),b=panel(right,0,2400,0,1.05,'時間','Eₖ / H₀');
        const points=data[i].x.map((y,j)=>[j,y]);
        a.line(points,navy);
        points.forEach(([x,y])=>a.dot(x,y,x===0||x===17?navy:sea,3));
        b.cursor(4*i);
        [navy,rust,sea].forEach((color,k)=>trace(b,data.map((r,j)=>[4*j,r.energies[k]]),color,i));
        return ['青 第1','橙 第3','緑 第5'].map((s,k)=>s+' '+fmt(data[i].energies[k]))
          .concat('全エネルギーの相対誤差 '+data[i].error.toExponential(2));
      }
    },
    crossing:{
      titles:['動く境界と現在の状態','境界からのエネルギー差'],
      control:['初期角（度）',-180,180,5,0],sweep:'時間',position:t=>(Math.round(600*t)/5).toFixed(1),start:.5,
      render(left,right,angle,t){
        const data=cached(angle,()=>crossing(angle)),i=Math.round(600*t);
        const {q,p,k,gap}=data[i];
        const a=panel(left,-3.2,3.2,-3,3,'q','p'),b=panel(right,0,120,-1.5,1.8,'時間','Δ');
        for(const sign of [-1,1])a.graph(x=>sign*2*sqrt(k)*cos(x/2),navy,-PI,PI);
        for(let j=Math.max(0,i-26);j<=i;j++)a.dot(data[j].q,data[j].p,sea,1.6);
        a.dot(q,p,rust);
        b.cursor(i/5);
        trace(b,data.map((r,j)=>[j/5,r.gap]),rust,i);
        return ['λ = '+fmt(k),'p = '+fmt(p),'Δ = '+fmt(gap),gap<0?'振動域':gap>0?'回転域':'境界'];
      }
    },
    hodograph:{
      titles:['規格化した速度空間','球面上の大円を斜めから見る'],
      control:['離心率 e',0,.8,.05,.6],sweep:'真近点角',position:t=>Math.round(360*t)+'°',start:.15,
      render(left,right,e,t){
        const a=panel(left,-2.25,2.25,-1.25,3.25,'uₓ','uᵧ',true),b=panel(right,-1.1,1.1,-1.1,1.1,'X','投影',true);
        const r=1/sqrt(1-e*e),c=e*r;
        const orbit=u=>[-r*sin(2*PI*u),c+r*cos(2*PI*u)];
        const lift=([x,y])=>{
          const d=1+x*x+y*y;
          return [2*x/d,2*y/d,1-2/d];
        };
        const view=([x,y,z])=>[x,(sqrt(3)*y-z)/2];
        a.line(samples(orbit),sea,2);
        a.dot(0,c,navy,3);
        a.dot(...orbit(t),rust);
        b.line(samples(u=>[cos(2*PI*u),sin(2*PI*u)]),navy,1.3);
        b.line(samples(u=>view([cos(2*PI*u),sin(2*PI*u),0])),navy,1,[3,4]);
        b.line(samples(u=>view(lift(orbit(u)))),sea,2);
        const point=lift(orbit(t));
        b.dot(...view(point),rust);
        return ['c = '+fmt(c),'Y = '+fmt(point[1]),'Z = '+fmt(point[2]),'Z − cY = '+fmt(point[2]-c*point[1])];
      }
    },
    quadrature:{
      titles:['速度と台形の面積','累積距離の絶対誤差（常用対数）'],
      control:['分割数 N',4,64,2,8],sweep:'積分の進み具合',start:.75,
      render(left,right,n,t){
        const a=panel(left,0,1,0,1.2,'t','v'), b=panel(right,0,1,-11,0,'t','log₁₀ |誤差|');
        const h=1/n,v=x=>sin(PI*x),i=Math.round(t*n/2);
        const trap=[],simp=[];
        let u=0,w=0;
        for(let j=1;j<=n;j++){
          const x=j*h,y=x-h;
          if(j<=2*i)a.line([[y,0],[y,v(y)],[x,v(x)],[x,0]],rust,1,[],'#eeb57c55');
          u+=h*(v(x)+v(y))/2;
          if(j%2===0){
            w+=h*(v(x-2*h)+4*v(y)+v(x))/3;
            const exact=(1-cos(PI*x))/PI;
            trap.push([x,u-exact]);simp.push([x,w-exact]);
          }
        }
        a.graph(v,navy);
        a.cursor(2*i*h);
        b.cursor(2*i*h);
        for(const [rows,color] of [[trap,rust],[simp,sea]]){
          const data=rows.map(([x,y])=>[x,floorLog(y)]);
          b.line(data,color);
          if(i)b.dot(...data[i-1],color,4);
        }
        return ['t = '+fmt(2*i*h),'橙 台形 '+abs(trap[i-1]?.[1]??0).toExponential(3),'緑 シンプソン '+abs(simp[i-1]?.[1]??0).toExponential(3)];
      }
    },
    rk:{
      titles:['厳密解と数値解','絶対誤差（常用対数）'],
      control:['分割数 N',8,96,4,16],sweep:'計算の進み具合',start:.8,
      render(left,right,n,t){
        const a=panel(left,0,6,-1.3,1.3,'t','z'),b=panel(right,0,6,-15,0,'t','log₁₀ |誤差|');
        const h=6/n,i=Math.round(t*n),f=(x,z)=>cos(x)+sin(x)-z;
        const values=['t = '+fmt(i*h),'h = '+h.toFixed(4)];
        a.graph(sin,navy);
        a.cursor(i*h);b.cursor(i*h);
        for(const fourth of [false,true]){
          const color=fourth?sea:rust,data=[[0,0]],errors=[];
          let z=0;
          for(let j=0;j<n;j++){
            const x=j*h,y=(j+1)*h;
            const k1=f(x,z),k2=f(x+h/2,z+h*k1/2);
            if(fourth){
              const k3=f(x+h/2,z+h*k2/2),k4=f(y,z+h*k3);
              z+=h*(k1+2*k2+2*k3+k4)/6;
            }else z+=h*k2;
            data.push([y,z]);errors.push([y,floorLog(z-sin(y))]);
          }
          trace(a,data,color,i);
          b.line(errors,color);
          if(i)b.dot(...errors[i-1],color,4);
          values.push((fourth?'緑 RK4 ':'橙 中点法 ')+abs(data[i][1]-sin(i*h)).toExponential(3));
        }
        return values;
      }
    },
    incline:{
      titles:['斜面上の力','静止に必要な力と上限'],
      control:['斜面角（度）',0,45,1,27],sweep:'時間',extent:1,start:.3,
      render(left,right,angle,t){
        const r=angle*PI/180,s=sin(r),c=cos(r),N=9.8*c,force=9.8*s;
        const rest=force<=.5*N,fr=rest?force:.3*N,acc=force-fr,d=acc*t*t/2;
        const a=panel(left,-2.6,2.6,-2,2), b=panel(right,0,45,0,8,'斜面角（度）','力（N）');
        const x=(d-1.2)*c+.12*s,y=-(d-1.2)*s+.12*c;
        a.line([[-2.5*c,2.5*s],[2.5*c,-2.5*s]],navy,3);
        a.arrow(x,y,x,y-.98,rust);
        a.arrow(x,y,x+.1*N*s,y+.1*N*c,navy);
        a.arrow(x,y,x-.1*fr*c,y+.1*fr*s,sea);
        a.dot(x,y,navy);
        a.text(160,18,'橙 重力　青 垂直抗力　緑 摩擦力',navy);
        b.graph(x=>9.8*sin(x*PI/180),navy);
        b.graph(x=>4.9*cos(x*PI/180),rust);
        b.cursor(angle);b.dot(angle,force,navy,4);b.dot(angle,.5*N,rust,4);
        return [rest?'静止':'滑り','摩擦力 '+fmt(fr)+' N','加速度 '+fmt(acc)+' m/s²','移動 '+fmt(d)+' m'];
      }
    },
    stability:{
      titles:['跡と行列式','位相面の流れ'],
      control:['固定点',0,5,1,3],labels:['安定結節点','不安定結節点','鞍点','安定渦状点','不安定渦状点','中心'],
      sweep:'時間',extent:5,start:.7,
      render(left,right,k,t){
        const [tr,D]=[[-2.5,1],[2.5,1],[0,-1],[-.6,1],[.6,1],[0,1]][k];
        const a=panel(left,-3,3,-1.5,2.5,'τ','D');
        a.graph(x=>x*x/4,navy);a.dot(tr,D);
        const b=panel(right,-1.5,1.5,-1.5,1.5,'x','速度',true);
        const l=tr/2, w=sqrt(abs(l*l-D));
        const start=tr>0||D<0 ? .13 : 1.1;
        for(let i=0;i<8;i++){
          const x=start*cos(i*PI/4),y=start*sin(i*PI/4);
          const ps=samples(u=>{
            const z=u*t*5, f=exp(l*z);
            const c=l*l>D?Math.cosh(w*z):cos(w*z),s=(l*l>D?Math.sinh(w*z):sin(w*z))/w;
            return [f*(c*x+s*(y-l*x)),f*(c*y+s*(l*y-D*x))];
          },160);
          const end=ps.findIndex(([x,y])=>Math.max(abs(x),abs(y))>1.5);
          const visible=end<0?ps:ps.slice(0,end);
          b.line(visible,i%2?sea:navy,1.5);
          if(end<0)b.dot(...visible.at(-1),rust,3);
        }
        return ['τ = '+fmt(tr),'D = '+fmt(D),'判別式 '+fmt(tr*tr-4*D)];
      }
    },
    velocityTriangle:{
      titles:['速度ベクトルの和','散乱角の変換'],
      control:['質量比 m₁ / m₂',.25,3,.05,1.5],sweep:'重心系の角度',position:t=>Math.round(180*t)+'°',start:.65,
      render(left,right,m,t){
        const V=m/(1+m),w=1/(1+m), x=V+w*cos(PI*t),y=w*sin(PI*t);
        const a=panel(left,-1,1.08,-.8,.8,'vₓ','vᵧ');
        a.line(samples(u=>[V+w*cos(2*PI*u),w*sin(2*PI*u)]),'#afc2d0');
        a.arrow(0,0,V,0,navy);a.arrow(V,0,x,y,sea);a.arrow(0,0,x,y,rust);
        const b=panel(right,0,180,0,180,'χ（度）','θ（度）');
        const theta=u=>m===1?u/2:Math.atan2(sin(PI*u/180),m+cos(PI*u/180))*180/PI;
        b.graph(theta);b.cursor(180*t);
        const stopped=m===1&&t===1;
        if(!stopped)b.dot(180*t,theta(180*t));
        return [stopped?'停止　θ は未定義':'θ = '+fmt(theta(180*t))+'°','標的への移行率 '+fmt(100*4*V*w*sin(PI*t/2)**2)+'%'];
      }
    },
    double:{
      titles:['二つの二重振り子','下の質点の間隔'],
      control:['初期角（度）',10,170,5,130],sweep:'無次元時間',extent:20,start:.55,
      render(left,right,angle,t){
        const rows=cached(angle,()=>pendulums(angle)),i=Math.round(500*t);
        const a=panel(left,-2.86,2.86,-2.2,2.2,'x','y');
        for(const j of [0,1]){
          const color=j?rust:sea,[u,v]=rows[i][j];
          a.line(rows.slice(Math.max(i-70,0),i+1).map(r=>r[j][1]),color,1);
          a.line([[0,0],u,v],color,j?1.7:3,j?[4,3]:[]);
          a.dot(...u,color,4);a.dot(...v,color,5);
        }
        a.dot(0,0,navy,3);
        const b=panel(right,0,20,-9,1,'時間','log₁₀ 距離');
        trace(b,rows.map((r,i)=>[i/25,Math.max(-9,log(r[2])/Math.LN10)]),navy,i);
        return ['距離 '+rows[i][2].toExponential(2),'最大エネルギー誤差 '+rows[i][3].toExponential(1)];
      }
    },
    series:{
      titles:['正弦と二つの近似','絶対誤差の対数'],
      control:['角度の上限（rad）',.3,2,.1,1.5],sweep:'角度の割合',start:.7,
      render(left,right,r,t){
        const a=panel(left,0,r,0,2,'θ','sin θ と近似値');
        const b=panel(right,0,r,-15,1,'θ','log₁₀ 誤差');
        const u=t*r,c=x=>x-x**3/6;
        a.graph(sin,sea); a.cursor(u);b.cursor(u);
        for(const [f,color] of [[x=>x,rust],[c,navy]]){
          const error=x=>floorLog(f(x)-sin(x));
          a.graph(f,color);b.graph(error,color);
          a.dot(u,f(u),color,3);b.dot(u,error(u),color,3);
        }
        return ['θ = '+fmt(u),'一次の誤差 '+abs(u-sin(u)).toExponential(2),'三次の誤差 '+abs(c(u)-sin(u)).toExponential(2)];
      }
    },
    waveHeat:{
      titles:['弦の変位','棒の温度差'],
      control:['第3モードの初期振幅 a',-.5,.5,.05,.5],sweep:'時刻 t',extent:2,start:0,
      render(left,right,a,phase){
        const t=2*phase;
        const profile=(first,third)=>x=>first*sin(PI*x)+third*sin(3*PI*x);
        const initial=profile(1,a);
        const wave=profile(cos(PI*t),a*cos(3*PI*t));
        const heat=profile(exp(-t),a*exp(-9*t));
        for(const [canvas,f,color] of [[left,wave,sea],[right,heat,rust]]){
          const g=panel(canvas,0,1,-1.6,1.6,'位置 x','無次元値');
          g.line(samples(x=>[x,initial(x)]),navy,1.5,[4,3]);
          g.graph(f,color);
          g.dot(.5,f(.5),color,4);
        }
        return ['時刻 '+fmt(t),'弦の中央 '+fmt(wave(.5)),'棒の中央 '+fmt(heat(.5))];
      }
    },
    harmonics:{
      titles:['矩形波と部分和','正弦係数'],
      control:['奇数次の項数',1,25,1,6],sweep:'位相',start:.54,
      render(left,right,n,t){
        const a=panel(left,-1,1,-1.5,1.5,'t / π','変位');
        const b=panel(right,0,50,0,1.4,'次数','振幅');
        const f=x=>{
          let value=0;
          for(let j=1;j<2*n;j+=2) value+=4*sin(PI*j*x)/(j*PI);
          return value;
        };
        a.line([[-1,-1],[0,-1],[0,1],[1,1]],navy,1.6,[4,3]);
        a.line(samples(s=>[2*s-1,f(2*s-1)],1000),sea,2);
        for(let j=1;j<2*n;j+=2)b.line([[j,0],[j,4/(j*PI)]],j===2*n-1?rust:sea,3);
        const x=2*t-1;
        a.dot(x,f(x));
        return ['t / π = '+fmt(x),'部分和 '+fmt(f(x)),'最高次数 '+(2*n-1)];
      }
    },
    newton:{
      titles:['接線と次の近似','残差の減り方'],
      control:['離心率 e',0,.95,.05,.85],sweep:'反復',position:t=>Math.round(t*12),start:0,
      render(left,right,e,t){
        const rows=cached(e,()=>roots(e)), i=Math.round(t*12), {x,y}=rows[i],f=u=>u-e*sin(u)-.5;
        const a=panel(left,0,3,-.6,2.6,'u','f(u)');
        const b=panel(right,0,12,-15,0,'反復','log₁₀ 残差');
        a.graph(f);a.line([[x,0],[x,f(x)],[y,0]],navy,2);
        a.dot(x,f(x),sea,4);a.dot(y,0,rust);
        trace(b,rows.map(r=>r.bisect),navy,i);
        trace(b,rows.map(r=>r.newton),rust,i);
        return ['橙　ニュートン法 u = '+x.toFixed(7),'残差 '+abs(f(x)).toExponential(1),'青　二分法'];
      }
    },
    eulerPair:{
      titles:['単位振動子の位相軌道','エネルギー比の対数'],
      control:['時間10までの歩数',40,200,10,80],sweep:'時間の割合',start:.8,
      render(left,right,n,t){
        const {plus,minus,h}=cached(n,()=>euler(n)),i=Math.round(t*n);
        const r=Math.ceil(1.05*(1+h*h)**(n/2));
        const a=panel(left,-r,r,-r,r,'q','p',true);
        const b=panel(right,0,10,-2.6,2.6,'時間','ln(E / E₀)');
        a.line(samples(s=>[cos(2*PI*s),sin(2*PI*s)]),sea,2);
        a.dot(cos(i*h),-sin(i*h),sea,3);
        b.line([[0,0],[10,0]],sea,2);
        for(const [data,color] of [[plus,rust],[minus,navy]]){
          trace(a,data.slice(0,i+1),color,i);
          trace(b,data.map(([x,y],j)=>[j*h,log(x*x+y*y)]),color,i);
        }
        return ['h = '+h.toFixed(3),'t = '+fmt(i*h),'陽的 '+fmt((1+h*h)**i)+' 倍','陰的 '+fmt((1+h*h)**(-i))+' 倍'];
      }
    }
  };
}
