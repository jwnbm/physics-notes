function advancedScenes({panel, cached, samples, sea, navy, rust, fmt}) {
  const {sin, cos, sqrt, PI, abs, exp, log, hypot, atan2} = Math;
  const tau = 2 * PI;

  function rootOf(f, a, b) {
    const sign = Math.sign(f(a));
    for (let i = 0; i < 55; i++) {
      const mid = (a + b) / 2;
      if (Math.sign(f(mid)) === sign) a = mid;
      else b = mid;
    }
    return (a + b) / 2;
  }

  function rotation(E, l) {
    if (abs(l) < 1e-10) return E > 2 ? 1 : .5;
    const P = z => 2*(E-1+z)*(1-z*z)-l*l;
    const lo = rootOf(P, -1, .7), hi = rootOf(P, .7, 1);
    const third = 1-E-lo-hi;
    let sum = 0;
    const N = 2048;
    for (let i=0; i<N; i++) {
      const z = (lo+hi+(hi-lo)*cos(PI*(i+.5)/N))/2;
      sum += l/((1-z*z)*sqrt(2*(z-third)));
    }
    return sum/N;
  }

  function loopData(center) {
    let previous;
    return samples(t => {
      const l = .35*cos(tau*t), E = center+.35*sin(tau*t);
      const raw = rotation(E,l);
      const lifted = raw + (previous == null ? 0 : Math.round(previous-raw));
      previous = lifted;
      return [l,E,t,lifted];
    },160);
  }

  function jacobiPotential(mu,x,y) {
    return x*x+y*y+2*(1-mu)/hypot(x+mu,y)+2*mu/hypot(x+mu-1,y);
  }

  function collinear(mu) {
    const d = x => x-(1-mu)*Math.sign(x+mu)/(x+mu)**2-mu*Math.sign(x+mu-1)/(x+mu-1)**2;
    return [[-mu,1-mu],[1-mu,2],[-2,-mu]].map(([a,b])=>rootOf(d,a+1e-8,b-1e-8));
  }

  function ellipse(u,e) {
    const b=sqrt(1-e*e);
    return [cos(u)-e,b*sin(u)];
  }

  function eccentricAnomaly(M,e) {
    let u=M;
    for(let i=0;i<10;i++) u-=(u-e*sin(u)-M)/(1-e*cos(u));
    return u;
  }

  function oscillatorRamp(T) {
    const N=12000, h=T/N;
    let q=1,p=0;
    const data=[];
    const omega=s=>1.5-.5*cos(PI*s);
    for(let i=0;i<=N;i++) {
      const s=i/N, w=omega(s);
      if(i%20===0) data.push([s,q,p*p+w*w*q*q,(p*p+w*w*q*q)/w]);
      p-=h*w*w*q/2;
      q+=h*p;
      p-=h*omega(s+1/N)**2*q/2;
    }
    return data;
  }

  function drawTime(g,data,col,i,color) {
    g.line(data.map(r=>[r[0],r[col]]),color,1.9);
    g.dot(data[i][0],data[i][col],color,4);
  }

  function todaData(kick) {
    const q=[-1,0,1], p=[kick,0,0], h=.002, data=[];
    function push(dt) {
      const a=exp(q[0]-q[1]), b=exp(q[1]-q[2]);
      p[0]-=dt*a;
      p[1]+=dt*(a-b);
      p[2]+=dt*b;
    }
    for(let i=0;i<=4000;i++) {
      if(i%8===0) {
        const H=(p[0]**2+p[1]**2+p[2]**2)/2+exp(q[0]-q[1])+exp(q[1]-q[2]);
        data.push([i*h,...q,...p,H]);
      }
      push(h/2);
      for(let j=0;j<3;j++) q[j]+=h*p[j];
      push(h/2);
    }
    return data;
  }

  function iterate(r,x,n) {
    const points=[];
    for(let i=0;i<n;i++) {
      points.push([i,x]);
      x=r*x*(1-x);
    }
    return points;
  }

  return {
    adiabatic: {
      titles:['変位と振幅の予測','エネルギーと作用の比'],
      control:['変更時間 T',1,60,1,24],sweep:'t / T',start:.65,
      render(left,right,T,t) {
        const data=cached(T,()=>oscillatorRamp(T)), i=Math.round(t*600);
        const a=panel(left,0,1,-1.2,1.2,'t / T','q');
        const b=panel(right,0,1,0,4,'t / T','初期値との比');
        for(const sign of [-1,1]) a.graph(s=>sign/sqrt(1.5-.5*cos(PI*s)),'#a3accc');
        a.cursor(t); b.cursor(t);
        drawTime(a,data,1,i,sea);
        drawTime(b,data,2,i,navy);
        drawTime(b,data,3,i,rust);
        return ['青　E/E₀ = '+fmt(data[i][2]),'橙　J/J₀ = '+data[i][3].toFixed(4),
          '終了時の J/J₀ = '+data.at(-1)[3].toFixed(5)];
      }
    },
    monodromy: {
      titles:['保存量の平面と特異値','連続に追った回転数'],
      control:['閉路の中心の高さ',0,1,1,1],labels:['囲まない','囲む'],sweep:'一周の進み',start:1,
      render(left,right,k,t) {
        const rows=cached(k,()=>loopData(k+1));
        const i=Math.round(160*t), [l,E,s,w]=rows[i];
        const a=panel(left,-1,1,0,2.6,'Lz','H');
        for(const sign of [-1,1]) {
          a.line(samples(v=>{
            const q=.976*v;
            return [sign*sin(q)**2/sqrt(cos(q)),1-cos(q)+sin(q)**2/(2*cos(q))];
          }),navy,1.7);
        }
        a.line(rows,'#a7c0c8',1.5);
        a.line(rows.slice(0,i+1),sea,2.8);
        a.dot(0,2,rust,5);
        a.dot(l,E,sea);
        const b=panel(right,0,1,-.5,2,'一周の進み','回転数（周）');
        b.line(rows.slice(0,i+1).map(r=>[r[2],r[3]]),sea,2.3);
        b.dot(0,rows[0][3],navy);b.dot(s,w,rust);
        return ['Lz = '+fmt(l),'H = '+fmt(E),'回転数 '+w.toFixed(3),'出発時との差 '+fmt(w-rows[0][3])];
      }
    },
    toda: {
      titles:['三粒子の位置','三粒子の運動量'],
      control:['左端の初期運動量',.3,1.5,.1,1],sweep:'時間',start:.3,extent:8,
      render(left,right,k,t) {
        const rows=cached(k,()=>todaData(k)),i=Math.round(t*500);
        const a=panel(left,0,8,-10,16,'t','q'), b=panel(right,0,8,-2,2,'t','p');
        a.cursor(t*8);b.cursor(t*8);
        [sea,navy,rust].forEach((color,j)=>{
          drawTime(a,rows,j+1,i,color); drawTime(b,rows,j+4,i,color);
        });
        const r=rows[i];
        return ['全運動量 '+fmt(r[4]+r[5]+r[6]),'H = '+r[7].toFixed(5),
          'H − H₀ = '+(r[7]-rows[0][7]).toExponential(1)];
      }
    },
    detuning: {
      titles:['位相のずれと変化率','作用の一次補正'],
      control:['離調 ν',-.4,.4,.01,.15],sweep:'時間',extent:40,start:.6,
      render(left,right,v,t) {
        const a=panel(left,0,40,-1.2,1.2,'t','cos(νt)');
        const b=panel(right,0,40,-12,42,'t','ΔJ / (εAk)');
        const u=t*40, f=s=>cos(v*s), g=s=>v===0?s:sin(v*s)/v;
        for(const [p,h,color] of [[a,f,sea],[b,g,rust]]){
          p.graph(h,color);p.cursor(u);p.dot(u,h(u),color);
        }
        return ['νt = '+fmt(v*u),'変化率 '+fmt(f(u)),'積分値 '+fmt(g(u))];
      }
    },
    divisors: {
      titles:['直線の近くの格子点','分母の大きさ'],
      control:['振動数比 α',0,3,1,2],labels:['3/2','1.501','√2','黄金比'],
      sweep:'分母の上限',extent:36,start:1,
      render(left,right,index,t){
        const w=[1.5,1.501,Math.SQRT2,(1+sqrt(5))/2][index];
        const a=panel(left,0,7,0,12,'q','p');
        const b=panel(right,0,36,-4,0,'q','log₁₀ |qα − p|');
        for(let x=1;x<=7;x++)for(let y=0;y<=12;y++)a.dot(x,y,'#bac8d2',1.7);
        a.graph(x=>x*w,sea);
        let best=Infinity, pair='';
        for(let q=1;q<=Math.round(36*t);q++){
          const p=Math.round(q*w),d=abs(q*w-p);
          if(d<best){best=d;pair=p+'/'+q;}
          if(q<=7)a.dot(q,p,d<.05?rust:navy,3);
          b.dot(q,Math.log10(Math.max(1e-4,d)),d<.05?rust:navy,3);
        }
        return [pair?'最小を与える p/q = '+pair:'q を増やそう',
          pair?'最小値 '+best.toFixed(5):'','橙　0.05 未満'];
      }
    },
    bifurcation: {
      titles:['長時間後の分岐図','近い初期値からの反復'],
      control:['係数 r',2.5,4,.001,3.88],sweep:'反復回数',extent:60,start:.8,
      render(left,right,r,t) {
        const bitmap=cached(0,()=>{
          const image=document.createElement('canvas');
          image.width=left.width; image.height=left.height;
          const g=panel(image,2.5,4,0,1,'r','x');
          for(let j=0;j<=360;j++){
            const k=2.5+j/240;
            for(const [,x] of iterate(k,.213,620).slice(560))g.dot(k,x,'#097a7577',.7);
          }
          return image;
        });
        const a=panel(left,2.5,4,0,1);
        left.getContext('2d').drawImage(bitmap,0,0,320,260);
        a.cursor(r);
        const b=panel(right,0,60,0,1,'反復回数','x');
        const n=Math.round(60*t), x=iterate(r,.213,n+1), y=iterate(r,.213001,n+1);
        b.line(x,navy,1.6); b.line(y,rust,1.3);
        b.dot(n,x[n][1],navy); b.dot(n,y[n][1]);
        a.dot(r,x[n][1]);
        return ['初期差 0.000001','現在の差 '+abs(x[n][1]-y[n][1]).toExponential(2)];
      }
    },
    virial: {
      titles:['楕円軌道と動径','近点からの時間平均'],
      control:['離心率 e',0,.8,.01,.6],sweep:'公転の進み',start:.35,
      render(left,right,e,t) {
        const a=panel(left,-2,1.25,-1.25,1.25,'x','y');
        const point=s=>ellipse(eccentricAnomaly(tau*s,e),e);
        a.line(samples(point,360),sea,2);
        a.line([[0,0],point(t)],navy);
        a.dot(0,0,navy); a.dot(...point(t));
        const mean=s=>s===0?1/(1-e):eccentricAnomaly(tau*s,e)/(tau*s);
        const v=mean(t), b=panel(right,0,1,0,Math.ceil(2/(1-e)-.0001),'t / 周期','時間平均');
        for(const [f,color] of [[mean,navy],[s=>2*mean(s)-1,rust]]) {
          b.graph(f,color); b.dot(t,f(t),color);
        }
        b.cursor(t);
        return ['青　−⟨U⟩ = '+fmt(v),'橙　2⟨T⟩ = '+fmt(2*v-1),'差 '+fmt(v-1)];
      }
    },
    hill: {
      titles:['進入できる領域と三つの通路','二天体を結ぶ直線上の断面'],
      control:['小天体の質量比 μ',.01,.2,.005,.05],sweep:'C を下げる',start:.5,
      render(left,right,mu,t) {
        const C=4-1.15*t, W=x=>jacobiPotential(mu,x,0);
        const [field,map,roots]=cached(mu,()=>{
          const map=document.createElement('canvas');
          map.width=520;map.height=400;
          const field=Float64Array.from({length:520*400},(_,i)=>
            jacobiPotential(mu,(i%520-259.5)*.006,(199.5-Math.floor(i/520))*.006));
          return [field,map,collinear(mu)];
        });
        const a=panel(left,-1.56,1.56,-1.2,1.2,'x','y');
        const ctx=map.getContext('2d'), pixels=ctx.createImageData(520,400);
        for(let i=0;i<field.length;i++) {
          const open=field[i]>=C;
          pixels.data[4*i]=open?215:107;
          pixels.data[4*i+1]=open?244:119;
          pixels.data[4*i+2]=open?235:143;
          pixels.data[4*i+3]=255;
        }
        ctx.putImageData(pixels,0,0);
        left.getContext('2d').drawImage(map,39,25,260,200);
        a.line([[-1.56,0],[1.56,0]],navy,1,[4,4]);
        a.dot(-mu,0,navy,6);a.dot(1-mu,0,navy,4);
        const b=panel(right,-1.56,1.56,2.8,4.2,'x','2W と C');
        b.line([[-1.56,C],[1.56,C]],rust,2);
        b.graph(x=>Math.min(4.2,W(x)),navy);
        roots.forEach((x,i)=>{
          a.dot(x,0,rust,3); a.text(169+x/.012,115,'L'+(i+1),navy);
          b.dot(x,W(x),rust,3);
        });
        return ['C = '+C.toFixed(3),...roots.map((x,i)=>'C'+(i+1)+' = '+W(x).toFixed(3))];
      }
    },
    transfer: {
      titles:['二つの円と遷移軌道','遷移中の速さと円軌道速度'],
      control:['外側の半径 R',1.2,4,.1,2.5],sweep:'飛行の進み',start:.45,
      render(left,right,R,t) {
        const A=(R+1)/2, e=(R-1)/(R+1);
        const point=s=>ellipse(eccentricAnomaly(PI*s,e),e).map(x=>x*A);
        const a=panel(left,-5.46,5.46,-4.2,4.2,'x','y');
        for(const r of [1,R]) a.line(samples(s=>[r*cos(tau*s),r*sin(tau*s)]),navy);
        a.line(samples(point),sea,2.5);
        a.dot(0,0,navy);a.dot(...point(t));
        const b=panel(right,0,1,0,1.4,'飛行の進み','速さ');
        const speed=s=>sqrt(2/hypot(...point(s))-1/A);
        const circular=s=>1/sqrt(hypot(...point(s)));
        for(const [f,color] of [[speed,sea],[circular,navy]]) {
          b.graph(f,color); b.dot(t,f(t),color,3);
        }
        for(const s of [0,1]) b.line([[s,speed(s)],[s,circular(s)]],rust,3);
        return ['Δv₁ = '+(speed(0)-1).toFixed(3),'Δv₂ = '+(circular(1)-speed(1)).toFixed(3),
          '飛行時間 '+fmt(t*PI*A**1.5)];
      }
    },
    scattering: {
      titles:['近点と双曲線の漸近線','衝突径数と散乱角'],
      control:['衝突径数 b',.15,3,.05,1],sweep:'通過の進み',start:.5,
      render(left,right,b,t) {
        const e=hypot(1,b), angle=x=>360*atan2(1,x)/PI;
        const a=panel(left,-2,11,-5,5,'x','y');
        const point=s=>{
          let u=0;
          for(let i=0;i<12;i++) u-=(u+e*Math.sinh(u)-6*(2*s-1))/(1+e*Math.cosh(u));
          return [e+Math.cosh(u),b*Math.sinh(u)];
        };
        for(const sign of [-1,1]){
          const d=Math.min(10-e,5/b);
          a.line([[e-d/4,-sign*b*d/4],[e+d,sign*b*d]],navy,1.5,[4,4]);
        }
        a.line(samples(point),sea,2.5);a.dot(0,0,navy);a.dot(...point(t));
        const g=panel(right,0,3,0,180,'b','χ（度）');
        g.graph(angle);g.dot(b,angle(b));
        return ['近点距離 '+fmt(1+e),'χ = '+fmt(angle(b))+'°','微分断面積 '+fmt((1+b*b)**2/4)];
      }
    }
  };
}
