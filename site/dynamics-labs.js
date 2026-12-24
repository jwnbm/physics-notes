function dynamicsScenes({panel,cached,samples,sea,navy,rust,fmt}){
  const {sin,cos,sqrt,PI,exp,atan2,hypot,abs}=Math;
  const tau=2*PI;
  function integrate(initial,end,rhs,substeps=10){
    const h=end/(600*substeps), data=[initial];
    let z=initial;
    for(let i=0;i<600*substeps;i++){
      const t=i*h;
      const advance=(v,scale)=>z.map((x,j)=>x+scale*h*v[j]);
      const a=rhs(t,z);
      const b=rhs(t+h/2,advance(a,.5));
      const c=rhs(t+h/2,advance(b,.5));
      const d=rhs(t+h,advance(c,1));
      z=z.map((x,j)=>x+h*(a[j]+2*b[j]+2*c[j]+d[j])/6);
      if((i+1)%substeps===0)data.push(z);
    }
    return data;
  }

  function curve(g,rows,k,i,color,dash=[]){
    const path=rows.map(row=>[row[0],row[k]]);
    g.line(path,color,1.7,dash);
    g.dot(...path[i],color,3);
  }

  function oscillator(rate){
    const w2=t=>2.5-1.5*cos(rate*t);
    const states=integrate([1,0,0,1],12,(t,[x,v,y,w])=>[v,-w2(t)*x,w,-w2(t)*y]);
    return states.map(([x,v,y,w],i)=>{
      const t=i/50,r=hypot(x,y),dr=(x*v+y*w)/r,E=(v*v+w2(t)*x*x)/2;
      return [t,x,r,E,E/sqrt(w2(t)),((r*v-dr*x)**2+(x/r)**2)/2];
    });
  }

  function secular(angle){
    const h=sqrt(.99)*cos(angle*PI/180);
    const states=integrate([sqrt(.99),0,0],12,(t,[j,g])=>[
      -15*(1-j*j)*(1-(h/j)**2)*sin(2*g)/8,
      (12*j+30*(h*h/j**3-j)*sin(g)**2)/8,
      (-6*h-30*(1-j*j)*h*sin(g)**2/(j*j))/8
    ]);
    return states.map(([j,g,node],i)=>[i/50,sqrt(1-j*j),Math.acos(h/j)*180/PI,g,node]);
  }

  function floquetTrace(b,omega){
    const dt=tau/128;
    let a=1,c=0,d=0,f=1;
    for(let i=0;i<128;i++){
      const k=dt*(1/omega**2-b*cos((i+.5)*dt)/omega);
      c+=k*a;f+=k*d;
      a+=dt*c;d+=dt*f;
    }
    return a+f;
  }

  let stabilityMap;
  function stabilityChart(canvas,b,omega){
    const g=panel(canvas,10,50,0,2.5,'Ω','b');
    stabilityMap??=samples(u=>{
      const w=10+40*u;
      let low=0,high=2.5;
      for(let j=0;j<14;j++){
        const mid=(low+high)/2;
        if(abs(floquetTrace(mid,w))<2)high=mid;
        else low=mid;
      }
      return [w,high];
    },80);
    g.line([[10,0],...stabilityMap,[50,0]],rust,1,[],'#fae4d5');
    g.line([[10,2.5],...stabilityMap,[50,2.5]],sea,1,[],'#c6ebe6');
    g.line([[10,sqrt(2)],[50,sqrt(2)]],navy,1,[3,3]);
    g.dot(omega,b,navy);
  }

  function kdv(x,t){
    const k=1,l=.5;
    const a=2*k*(x-4*k*k*t),b=2*l*(x-4*l*l*t);
    const weights=[1,exp(a),exp(b),((k-l)/(k+l))**2*exp(a+b)];
    const slopes=[0,2*k,2*l,2*(k+l)];
    const sum=weights.reduce((a,b)=>a+b);
    const mean=slopes.reduce((m,s,i)=>m+s*weights[i]/sum,0);
    return 2*slopes.reduce((v,s,i)=>v+(s-mean)**2*weights[i]/sum,0);
  }

  return {
    web:{
      titles:['振動数比と共鳴直線','選んだ点でのずれの絶対値'],
      control:['整数の上限',1,6,1,3],sweep:'振動数比 x',extent:2,start:.5,
      render(left,right,n,t){
        const a=panel(left,0,2,0,2,'x','y',true),b=panel(right,0,2,0,1.2,'x','');
        const gcd=(x,y)=>y?gcd(y,x%y):abs(x);
        for(let m=n;m>=1;m--)for(let i=0;i<=m;i++)for(let j=-m;j<=m;j++){
          if(!i&&j<=0)continue;
          for(let k=-m;k<=m;k++){
            if(Math.max(i,abs(j),abs(k))!==m||gcd(gcd(i,j),k)!==1)continue;
            const points=[];
            for(const u of [0,2]){
              if(j)points.push([u,(-k-i*u)/j]);
              if(i)points.push([(-k-j*u)/i,u]);
            }
            const edge=points.filter(([x,y])=>x>=0&&x<=2&&y>=0&&y<=2);
            if(edge.length>=2)a.line(edge,m===1?navy:'#a1bfc4',2/m);
          }
        }
        const x=2*t;
        a.dot(x,1,rust);
        b.graph(v=>abs(v-1),navy);
        b.dot(x,abs(x-1),rust);
        return ['y = 1','|x − 1| = '+fmt(abs(x-1))];
      }
    },
    stretch:{
      titles:['物質点の位置','各位置での速度'],
      control:['伸び率 a',.1,1,.1,.7],sweep:'時間',extent:2,start:.6,
      render(left,right,a,t){
        const L=1+2*a*t;
        const x=panel(left,0,3,-1,1,'x',''),v=panel(right,0,3,0,1,'x','v');
        x.line([[0,0],[L,0]],sea,6);
        v.line([[0,0],[L,a]],sea,2);
        for(let i=0;i<=10;i++){
          const color=i===5?rust:navy;
          x.dot(L*i/10,0,color,i===5?5:3);
          v.dot(L*i/10,a*i/10,color,3);
        }
        return ['長さ '+fmt(L),'橙の位置 '+fmt(L/2),'橙の速度 '+fmt(a/2)];
      }
    },
    elastic:{
      titles:['縦波の変位','横波の変位'],
      control:['体積弾性率 K',.5,5,.1,2],sweep:'時間',extent:4,start:.7,
      render(left,right,K,t){
        const c=sqrt(K+4/3);
        for(const [canvas,speed,color] of [[left,c,navy],[right,1,sea]]){
          const g=panel(canvas,-2,12,0,1.2,'x','変位');
          const p=4*t*speed;
          g.graph(x=>exp(-3*(x-p)**2),color);
          g.dot(p,1,color);
        }
        return ['縦波の速さ '+fmt(c),'横波の速さ 1','波の間隔 '+fmt(4*t*(c-1))];
      }
    },
    channel:{
      titles:['同時に出発した粒子','平板間の速度分布'],
      control:['粘度 η',.5,2,.05,1],sweep:'時間',extent:4,start:.7,
      render(left,right,eta,t){
        const a=panel(left,0,4,-1.2,1.2,'x','y'),b=panel(right,0,1.1,-1.2,1.2,'速度','y');
        const speed=y=>(1-y*y)/(2*eta);
        for(const y of [-1,1])a.line([[0,y],[4,y]],navy,3);
        b.line(samples(u=>[speed(2*u-1),2*u-1]),sea,2);
        for(let j=-8;j<=8;j++){
          const y=j/8,u=speed(y);
          a.line([[0,y],[4*t*u,y]],'#b6d5d2');
          for(const [g,x] of [[a,4*t*u],[b,u]])g.dot(x,y,j===0?rust:sea,3);
        }
        return ['中心速度 '+fmt(speed(0)),'単位幅の流量 '+fmt(2/(3*eta))];
      }
    },
    ermakov:{
      titles:['変位 x と補助関数 ρ','エネルギー・作用・不変量'],
      control:['変調角振動数',.2,2,.1,1.6],sweep:'時間',extent:12,start:.65,
      render(left,right,k,t){
        const rows=cached(k,()=>oscillator(k)),i=Math.round(600*t);
        const ymax=Math.ceil(Math.max(...rows.map(r=>r[2]))*1.05);
        const top=Math.ceil(Math.max(...rows.map(r=>r[3]))*1.05);
        const a=panel(left,0,12,-ymax,ymax,'時間',''),b=panel(right,0,12,0,top,'時間','');
        a.cursor(i/50);b.cursor(i/50);
        curve(a,rows,1,i,navy);curve(a,rows,2,i,sea);
        curve(b,rows,3,i,navy);curve(b,rows,4,i,rust);curve(b,rows,5,i,sea,[4,3]);
        return ['青 E '+fmt(rows[i][3]),'橙 E/ω '+fmt(rows[i][4]),'緑 I '+rows[i][5].toFixed(6)];
      }
    },
    soliton:{
      titles:['二ソリトン解','独立に進む二波の和'],
      control:['観測範囲の半幅',16,32,1,20],sweep:'時刻',position:t=>fmt(6*t-3),start:.5,
      render(left,right,L,t){
        const s=6*t-3;
        const a=panel(left,-L,L,0,2.6,'x','u'),b=panel(right,-L,L,0,2.6,'x','u');
        const slow=x=>.5/Math.cosh(.5*(x-s)-Math.log(3))**2;
        const fast=x=>2/Math.cosh(x-4*s)**2;
        a.graph(x=>kdv(x,s),sea);
        b.graph(slow,rust);b.graph(fast,navy);b.graph(x=>slow(x)+fast(x),sea);
        return ['時刻 '+fmt(s),'速い波のずれ +'+fmt(Math.log(3)),'遅い波のずれ −'+fmt(2*Math.log(3))];
      }
    },
    kapitza:{
      titles:['上下に動く支点と振り子','平均化した有効ポテンシャル','倒立点の線形安定性','倒立からの角距離'],
      frequency:true,
      control:['支点の最大速度 b',0,2.5,.05,2],sweep:'時間',extent:12,start:.3,
      render(left,right,b,t,map,history,yaw,omega=40){
        const rows=cached(b+'/'+omega,()=>integrate([PI-.1,0],12,(s,[q,p])=>[p,-(1-omega*b*cos(omega*s))*sin(q)],20));
        const i=Math.round(600*t),q=rows[i][0],y=b/omega*cos(omega*i/50);
        const a=panel(left,-1.3,1.3,-1.3,1.3,'','',true),g=panel(right,0,6.3,-1.2,2.1,'θ','U');
        const U=x=>-cos(x)+b*b*sin(x)**2/4;
        a.line([[-.25,y],[.25,y]],navy,4);
        a.line([[0,-1.2],[0,1.2]],'#a8bac3',1,[3,3]);
        a.line(rows.slice(0,i+1).map(([angle],j)=>[sin(angle),b/omega*cos(omega*j/50)-cos(angle)]),'#a1cbc6',1);
        a.line([[0,y],[sin(q),y-cos(q)]],navy,2);
        a.dot(0,y,navy,4);a.dot(sin(q),y-cos(q),rust,7);
        g.graph(U,sea);g.dot(PI,1,navy,4);
        const x=(q%tau+tau)%tau;
        g.dot(x,U(x),rust,4);
        stabilityChart(map,b,omega);
        const h=panel(history,0,12,0,180,'時間','度');
        curve(h,rows.map(([angle],j)=>[j/50,Math.acos(-cos(angle))*180/PI]),1,i,rust);
        return ['振幅 a '+(b/omega).toFixed(4),'倒立から '+fmt(atan2(sin(q-PI),cos(q-PI))*180/PI)+'°','倒立点の曲率 '+fmt(b*b/2-1)];
      }
    },
    kozai:{
      titles:['内側軌道の離心率','相互傾斜角（度）','軌道面の向きと楕円','近点引数と離心率'],
      view:true,
      control:['初期傾斜角（度）',20,75,1,60],sweep:'永年時間',extent:12,start:.3,
      render(left,right,angle,t,orbit,phase,yaw=0){
        const rows=cached(angle,()=>secular(angle)),i=Math.round(600*t);
        const a=panel(left,0,12,0,1,'時間','e'),b=panel(right,0,12,0,90,'時間','i');
        a.cursor(i/50);b.cursor(i/50);
        curve(a,rows,1,i,sea);curve(b,rows,2,i,rust);
        const [,e,inc,g,node]=rows[i];
        const c=panel(orbit,-2.2,2.2,-2.2,2.2,'','',true);
        const d=panel(phase,0,360,0,1,'近点引数（度）','e');
        const projection=(x,y,z)=>[x*cos(node+yaw)-y*sin(node+yaw),
          .5*(x*sin(node+yaw)+y*cos(node+yaw))+sqrt(.75)*z];
        c.line(samples(u=>projection(2*cos(tau*u),2*sin(tau*u),0)),navy,1,[3,3]);
        c.line(samples(u=>{
          const x=cos(tau*u)-e,y=sqrt(1-e*e)*sin(tau*u);
          const v=x*sin(g)+y*cos(g);
          return projection(x*cos(g)-y*sin(g),v*cos(inc*PI/180),v*sin(inc*PI/180));
        }),sea,2);
        c.dot(0,0,rust,5);
        const degrees=x=>(x*180/PI%360+360)%360;
        rows.forEach(r=>d.dot(degrees(r[3]),r[1],sea,1));
        d.dot(degrees(g),e,rust,4);
        return ['離心率 '+fmt(e),'傾斜角 '+fmt(inc)+'°','jᶻ '+(sqrt(1-e*e)*cos(inc*PI/180)).toFixed(6)];
      }
    },
    sync:{
      titles:['二つの振動子の位相','位相のそろい具合'],
      control:['結合強度 K',0,2,.05,1.3],sweep:'時間',extent:20,start:.4,
      render(left,right,k,t){
        const rows=cached(k,()=>integrate([0,2],20,(s,[a,b])=>[1+k*sin(b-a)/2,2-k*sin(b-a)/2],2)
          .map(([a,b],j)=>[j/30,abs(cos((b-a)/2)),a,b]));
        const a=panel(left,-1.2,1.2,-1.2,1.2,'','',true),b=panel(right,0,20,0,1.1,'時間','R');
        const i=Math.round(600*t);
        a.line(samples(u=>[cos(tau*u),sin(tau*u)]),navy);
        for(const j of [2,3])a.dot(cos(rows[i][j]),sin(rows[i][j]),j===2?sea:rust,6);
        curve(b,rows,1,i,sea);
        return ['R = '+fmt(rows[i][1]),'位相差の変化率 '+fmt(1-k*sin(rows[i][3]-rows[i][2]))];
      }
    }
  };
}
