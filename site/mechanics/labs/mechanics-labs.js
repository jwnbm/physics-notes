function mechanicsScenes({panel,samples,sea,navy,rust,fmt}) {
  const {sin,cos,PI,sqrt,exp,expm1} = Math;
  function trace(g,fn,t,max,color=sea) {
    g.line(samples(s=>[s*max,fn(s*max)],320),color,2.4);
    g.dot(t,fn(t),rust);
  }
  return {
    peaks: {
      control:['減衰率 γ',.1,.8,.05,.4],
      titles:['変位振幅','平均仕事率'], sweep:'駆動角振動数', extent:2, start:.5,
      render(left,right,g,s) {
        const w=2*s;
        const amplitude=u=>1/Math.hypot(1-u*u,2*g*u);
        const power=u=>g*(u*amplitude(u))**2;
        const peak=sqrt(Math.max(0,1-2*g*g));
        const a=panel(left,0,2,0,5.2,'ω','A');
        const b=panel(right,0,2,0,2.6,'ω','平均仕事率');
        a.cursor(peak);
        b.cursor(1);
        trace(a,amplitude,w,2);
        trace(b,power,w,2,navy);
        return ['振幅最大の ω = '+fmt(peak),'A = '+fmt(amplitude(w)),'平均仕事率 = '+fmt(power(w))];
      }
    },
    cycle: {
      control:['初期半径',.1,1.5,.1,.4],
      titles:['隣の円に留まる系','単位円に近づく系'], sweep:'時刻', extent:2*PI, start:.45,
      render(left,right,r,s) {
        const t=s*2*PI;
        const radius=u=>1/sqrt(1+(1/r**2-1)*exp(-2*u));
        const pos=(a,u)=>[a*cos(u),a*sin(u)];
        for (const [canvas,f] of [[left,()=>r],[right,radius]]) {
          const g=panel(canvas,-1.6,1.6,-1.6,1.6,'x','y',true);
          g.line(samples(z=>pos(1,2*PI*z)),navy,1.5,[5,4]);
          g.line(samples(z=>pos(f(z*t),z*t)),sea,2.5);
          g.dot(r,0,navy,3);
          g.dot(...pos(f(t),t),rust);
        }
        return ['左の半径 '+fmt(r),'右の半径 '+fmt(radius(t)),'右のずれ '+fmt(radius(t)-1)];
      }
    },
    dual: {
      control:['座標の倍率 a',.5,2,.1,1.5],
      titles:['速度成分','運動量成分'],sweep:'時刻',extent:2*PI,start:.25,
      render(left,right,a,s) {
        const t=2*PI*s;
        for (const [c,k,label] of [[left,a,'速度'],[right,1/a,'運動量']]) {
          const g=panel(c,0,6.3,-2,2,'t',label);
          g.line(samples(z=>[z*2*PI,-sin(z*2*PI)]),navy,1.3,[4,4]);
          trace(g,u=>-k*sin(u),t,2*PI);
        }
        const v=-sin(t);
        return ['変換後の速度 '+fmt(a*v),'変換後の運動量 '+fmt(v/a),'積 '+fmt(v*v)];
      }
    },
    zeno: {
      control:['反発係数 e',.2,.85,.05,.65],
      titles:['球の高さ','第 n 回までの経過時間'],sweep:'総時間に対する割合',start:.2,
      position:s=>(100*s).toFixed(1)+'%',
      render(left,right,e,s) {
        const T=2*e/(1-e), t=T*s;
        const g=panel(left,0,1,0,.4,'t / T','高さ');
        const h=panel(right,0,24,0,1,'n','経過時間 / T');
        const end=n=>1-e**n;
        let y=0;
        for (let n=1;n<=80;n++) {
          const a=end(n-1), b=end(n);
          const height=z=>2*e**(2*n)*z*(1-z);
          if (s>=a && s<b) y=height((s-a)/(b-a));
          if (b-a>1e-6) g.line(samples(z=>[a+z*(b-a),height(z)],36),sea,2);
          if (n<=24) h.dot(n,b,b<=s ? rust : navy,3);
        }
        g.dot(s,y,rust);
        h.line([[0,s],[24,s]],rust,1.5,[4,3]);
        return ['t = '+fmt(t),'T = '+fmt(T),'残り時間 '+fmt(T-t)];
      }
    },
    msd: {
      control:['緩和時間 τ',.25,2,.05,1],
      titles:['速度の相関','平均二乗変位'],sweep:'時間差',extent:6,start:.4,
      render(left,right,tau,s) {
        const t=6*s;
        const corr=u=>exp(-u/tau)/tau;
        const msd=u=>2*(u+tau*expm1(-u/tau));
        trace(panel(left,0,6,0,4,'t','C'),corr,t,6);
        const h=panel(right,0,6,0,12,'t','平均二乗変位');
        h.line([[0,0],[6,12]],navy,1.5,[4,4]);
        trace(h,msd,t,6);
        return ['速度相関 '+fmt(corr(t)),'平均二乗変位 '+fmt(msd(t)),'長時間の傾き 2'];
      }
    },
    fit: {
      control:['観測方向の角度 θ（度）',0,90,1,45],
      titles:['二つの観測条件','係数候補と残差'],sweep:'候補 b',extent:2,start:.25,
      render(left,right,deg,s) {
        const a=4,b=2*s,x=cos(PI*deg/180),v=sin(PI*deg/180);
        const g=panel(left,-1.2,1.2,-1.2,1.2,'x','v',true);
        g.arrow(0,0,1,0,navy);
        g.arrow(0,0,x,v,sea);
        const error=k=>Math.abs(a*x+k*v-(4*x+.5*v));
        trace(panel(right,0,2,0,1.5,'b','残差の絶対値'),error,b,2);
        return ['行列式 '+fmt(v),'候補 b = '+fmt(b),'残差 '+fmt(error(b)),deg===0?'識別不能':'一意に決まる'];
      }
    }
  };
}
