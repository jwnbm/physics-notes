(() => {
  document.querySelectorAll('[data-analytical]').forEach(mount);

  function mount(root) {
  const { sin, cos, sqrt, PI } = Math;
  const tau = 2 * PI;
  const sea = '#00786d', rust = '#c04d11', navy = '#304f92', grid = '#c8d8df';
  const fmt = x => (Math.abs(x) < .005 ? 0 : x).toFixed(2);
  const pair = (x, y) => '(' + fmt(x) + ', ' + fmt(y) + ')';
  const samples = (f, n = 180) => Array.from({length:n+1}, (_, i) => f(i/n));

  function panel(canvas, xmin, xmax, ymin, ymax, horizontal, vertical, equalSides=false) {
    const c = canvas.getContext('2d');
    c.setTransform(canvas.width / 320, 0, 0, canvas.height / 260, 0, 0);
    c.clearRect(0, 0, 320, 260);
    const X = x => (equalSides ? 60 : 39) + (equalSides ? 200 : 260) * (x - xmin) / (xmax - xmin);
    const Y = y => 225 - 200 * (y - ymin) / (ymax - ymin);
    function line(points, color = grid, width = 1.3, dash = [], fill = '') {
      c.beginPath();
      for (const [x,y] of points) c.lineTo(X(x), Y(y));
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      c.strokeStyle = color;
      c.lineWidth = width;
      c.setLineDash(dash);
      c.stroke();
      c.setLineDash([]);
    }
    function dot(x,y,color = rust,r = 5) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(X(x),Y(y),r,0,tau);
      c.fill();
    }
    function text(x,y,s,color = '#314656',align = 'center') {
      c.fillStyle = color;
      c.font = '14px system-ui';
      c.textAlign = align;
      c.fillText(s,x,y);
    }
    function arrow(x,y,u,v,color) {
      const a = Math.atan2(Y(v)-Y(y), X(u)-X(x));
      const d = Math.hypot(X(u)-X(x), Y(v)-Y(y));
      if (d < 1) return;
      line([[x,y],[u,v]],color,2.6);
      c.beginPath();
      c.moveTo(X(u),Y(v));
      for (const b of [a+.48,a-.48])
        c.lineTo(X(u)-Math.min(11,d)*cos(b), Y(v)-Math.min(11,d)*sin(b));
      c.fillStyle = color;
      c.fill();
    }
    function graph(f, color = sea, start = xmin, end = xmax) {
      line(samples(t => {
        const x = start + (end-start)*t;
        return [x, f(x)];
      },320),color,2.2);
    }
    function cursor(x) {
      line([[x,ymin],[x,ymax]],'#849aa6',1.4,[4,4]);
    }
    if (horizontal) {
      if (ymin<=0 && ymax>=0) line([[xmin,0],[xmax,0]]);
      if (xmin<=0 && xmax>=0) line([[0,ymin],[0,ymax]]);
      text(49,15,vertical,navy,'left');
      text(169,249,horizontal,navy);
      for (const x of [xmin,xmax]) text(X(x),248,x);
      for (const y of [ymin,ymax]) text(35,Y(y)+5,y,'#405362','right');
      if (ymin < 0 && ymax>0) text(35,Y(0)+4,'0','#405362','right');
    }
    return {line, dot, text, graph, cursor, arrow};
  }

  function orbit(canvas, e, t) {
    let u = tau*t;
    for (let i=0; i<9; ++i) u -= (u-e*sin(u)-tau*t)/(1-e*cos(u));
    const b = sqrt(1-e*e), r = 1-e*cos(u), x = cos(u)-e, y = b*sin(u);
    const a = panel(canvas,-2,1.25,-1.25,1.25);
    a.line(samples(s => [cos(tau*s)-e,b*sin(tau*s)]),sea,2.2);
    a.line([[-1-e,0],[1-e,0]],grid,1.4,[4,4]);
    a.line([[0,0],[x,y]],navy,2);
    a.dot(0,0,navy);
    a.dot(x,y,rust,6);
    a.text(160,251,'r = '+fmt(r));
    return {r,b,x,y,u,a};
  }

  let cacheKey, cacheValue;
  function cached(key, create) {
    if (key !== cacheKey) {
      cacheValue = create();
      cacheKey = key;
    }
    return cacheValue;
  }

  function rod(g, x, y, length, angle, color, radius = 7) {
    const tip = [x + length*sin(angle), y - length*cos(angle)];
    g.line([[x,y],tip],navy,2.3);
    g.dot(x,y,navy,3);
    g.dot(...tip,color,radius);
  }

  function oscillator(E, time) {
    if (E === 2) return [4*Math.atan(Math.exp(time))-PI, 2/Math.cosh(time)];
    let q=0, p=sqrt(2*E);
    const count=Math.ceil(time*125);
    const h=time/Math.max(1,count);
    for (let i=0; i<count; i++) {
      const a=-sin(q);
      const b=-sin(q+h*p/2);
      const c=-sin(q+h*p/2+h*h*a/4);
      const d=-sin(q+h*p+h*h*b/2);
      q+=h*p+h*h*(a+b+c)/6;
      p+=h*(a+2*b+2*c+d)/6;
    }
    return [q,p];
  }

  function period(E) {
    if (E===2) return Infinity;
    let a=1, b=sqrt(1-(E<2 ? E/2 : 2/E));
    for (let i=0; i<8; i++) [a,b]=[(a+b)/2,sqrt(a*b)];
    return tau/a/(E<2 ? 1 : sqrt(2*E));
  }

  function surface(canvas, torus, yaw) {
    const g=panel(canvas,-1.56,1.56,-1.2,1.2);
    const tilt=torus ? .68 : .31;
    function point(q,v) {
      const angle=q+yaw;
      const radius=torus ? .93+.42*cos(v) : .83;
      const z=torus ? .42*sin(v) : .27*v;
      return [radius*sin(angle),z*cos(tilt)-radius*cos(angle)*sin(tilt)];
    }
    for (let j=0;j<20;j++) {
      const q=tau*j/20;
      g.line(samples(s=>point(q,torus ? tau*s : 6*s-3),64),'#d4e2eb',.85);
    }
    for (let j=0;j<(torus?12:7);j++)
      g.line(samples(s=>point(s*tau,torus?tau*j/12:j-3),96),'#bfd3df',.9);
    return {g,point};
  }

  function wind(g,w,n) {
    g.line([[0,1],[1,1],[1,0]]);
    const cuts=[0,n];
    for (const rate of [1,w])
      for (let i=1;i<rate*n;i++) cuts.push(i/rate);
    cuts.sort((a,b)=>a-b);
    for (let i=1;i<cuts.length;i++) {
      const lo=cuts[i-1], hi=cuts[i], mid=(lo+hi)/2;
      const point=s=>[s-Math.floor(mid),w*s-Math.floor(w*mid)];
      g.line([point(lo),point(hi)],sea,2);
    }
    g.dot(n%1,(w*n)%1);
  }

  const scenes = {
    cylinder: {
      titles:['振り子と高さ','位置エネルギーと全エネルギー','位相図（左右が同じ角度）','位相円筒'],
      control:['全エネルギー E',0,3,.01,1.9], sweep:'時間 t', view:true,
      render(left,right,E,t,flat,solid,yaw) {
        const time=t*16, [angle,p]=oscillator(E,time);
        const q=Math.atan2(sin(angle),cos(angle)), v=1-cos(q);
        const a=panel(left,-1.56,1.56,-1.2,1.2);
        a.line(samples(u=>[sin(tau*u),-cos(tau*u)]));
        a.line([[-1.2,-cos(q)],[1.2,-cos(q)]],sea,1.3,[4,4]);
        rod(a,0,0,1,q,rust);
        const b=panel(right,-1,1,0,3,'θ / π','U, E');
        b.graph(x=>1-cos(PI*x));
        b.graph(()=>E,navy);
        b.line([[q/PI,v],[q/PI,E]],rust,3);
        b.dot(q/PI,v);
        const c=panel(flat,-1,1,-3,3,'θ / π','p');
        const {g,point}=surface(solid,false,yaw);
        g.line([point(PI,-3),point(PI,3)],navy,1.8,[4,3]);
        for (const sign of [-1,1]) {
          c.graph(x=>sign*2*cos(PI*x/2),'#a4b7cc');
          const limit=E>=2?PI:Math.acos(1-E);
          const path=samples(s=>{
            const x=limit*sin(PI*(s-.5));
            return [x,sign*sqrt(Math.max(0,2*(E-1+cos(x))))];
          },220);
          const color=sign<0 && E>=2 ? '#8296b5' : sea;
          c.line(path.map(([x,y])=>[x/PI,y]),color,2.5);
          g.line(path.map(([x,y])=>point(x,y)),color,2.6);
        }
        c.dot(q/PI,p);
        g.dot(...point(q,p));
        return [E===0?'静止':E<2?'往復':E===2?'セパラトリクス':'回転',
          'θ = '+fmt(q)+' rad','p = '+fmt(p),'U = '+fmt(v),'K = '+fmt(p*p/2)];
      }
    },
    period: {
      titles:['往復・回転の周期','頂点付近での減速'],
      control:['全エネルギー E',.01,3,.01,1.98], sweep:'時間 t',
      render(left,right,E,t) {
        const a=panel(left,0,3,0,22,'E','周期');
        a.graph(period,sea,.001,1.999);
        a.graph(period,navy,2.001,3);
        a.cursor(2);
        if(E!==2) a.dot(E,period(E));
        const b=panel(right,0,16,-3,3,'t','p');
        const orbit=cached(E,()=>samples(s=>[16*s,oscillator(E,16*s)[1]],400));
        b.line(orbit,navy,2);
        b.cursor(16*t);
        b.dot(16*t,oscillator(E,16*t)[1]);
        return ['周期 '+(E===2?'∞':fmt(period(E))),'緑　往復','青　回転'];
      }
    },
    torus: {
      titles:['振幅60°の二つの振り子','棒の角度と時間','位相の正方形','不変トーラス'],
      control:['振動数比 w',0,4,1,3], labels:['1 : 1','2 : 1','3 : 2','√2 : 1','黄金比'],
      sweep:'第1振り子の周期数', view:true,
      render(left,right,index,t,flat,solid,yaw) {
        const w=[1,2,1.5,Math.SQRT2,(1+sqrt(5))/2][index], n=12*t;
        const angle=s=>oscillator(.5,period(.5)*(s%1))[0];
        const a=panel(left,-1.56,1.56,-1.2,1.2);
        rod(a,-.74,.45,.8,angle(n),sea);
        rod(a,.74,.45,.8/(w*w),angle(w*n),rust);
        a.text( 95,210,'第1',sea);
        a.text(244,210,'第2',rust);
        const b=panel(right,0,12,-60,60,'t / T₁','角度（度）');
        const paths=cached(w,()=>[1,w].map(rate=>samples(s=>[12*s,angle(12*rate*s)*180/PI],960)));
        b.line(paths[0],sea,2);
        b.line(paths[1],rust,1.6);
        b.cursor(n);
        b.dot(n,angle(n)*180/PI,sea);
        b.dot(n,angle(w*n)*180/PI,rust,3);
        wind(panel(flat,0,1,0,1,'φ₁ / 2π','φ₂ / 2π',true),w,n);
        const {g,point}=surface(solid,true,yaw);
        const loc=s=>point(tau*s,tau*w*s);
        const trace=samples(s=>loc(n*s),Math.ceil(150*n)+1);
        g.line(trace,'#87bab5',1.6);
        const visible=[];
        for(let i=0; i<trace.length; i++){
          const q=tau*n*i/(trace.length-1), v=w*q;
          const facing=cos(q+yaw)*cos(v)*cos(.68)+sin(v)*sin(.68);
          if(facing>=0) visible.push(trace[i]);
          else if(visible.length){g.line(visible,sea,2.3);visible.length=0;}
        }
        if(visible.length) g.line(visible,sea,2.3);
        g.dot(...loc(0),navy,4);
        g.dot(...loc(n));
        return ['ℓ₂ / ℓ₁ = '+fmt(1/(w*w)),'第1 '+fmt(n)+' 周','第2 '+fmt(w*n)+' 周',
          index<3?'周期運動':'準周期運動'];
      }
    },
    rotating: {
      titles:['回転する異方的なばね','エネルギーと角運動量'],
      control:['回転角速度 Ω',0,.7,.05,.4], sweep:'時間 t',
      render(left,right,w,t) {
        const history=cached(w,()=>{
          let x=1,y=0,vx=0,vy=.6;
          const data=[], h=.002;
          const force=(s)=>{
            const c=cos(w*s), d=sin(w*s), u=c*x+d*y, v=-d*x+c*y;
            return [-c*u+2*d*v,-d*u-2*c*v,.5*u*u+v*v];
          };
          for(let i=0;i<=8000;i++){
            const s=i*h, [fx,fy,U]=force(s);
            if(i%10===0) data.push([s,x,y,U+(vx*vx+vy*vy)/2,x*vy-y*vx]);
            vx+=h*fx/2; vy+=h*fy/2;
            x+=h*vx; y+=h*vy;
            const [ax,ay]=force(s+h);
            vx+=h*ax/2; vy+=h*ay/2;
          }
          return data;
        });
        const i=Math.round(800*t), [s,x,y,H,L]=history[i];
        const a=panel(left,-2.08,2.08,-1.6,1.6,'x','y');
        for(const r of [.55,1,1.45]){
          a.line(samples(u=>{
            const X=r*cos(tau*u),Y=r*sin(tau*u)/sqrt(2);
            return [X*cos(w*s)-Y*sin(w*s),X*sin(w*s)+Y*cos(w*s)];
          }));
        }
        a.line(history.slice(0,i+1).map(row=>[row[1],row[2]]),sea,2);
        a.dot(x,y);
        const b=panel(right,0,16,-1,2,'t','H, Lz, H − ΩLz');
        for(const [f,color] of [[r=>r[3],sea],[r=>r[4],navy],[r=>r[3]-w*r[4],rust]]){
          b.line(history.map(r=>[r[0],f(r)]),color,2);
          b.dot(s,f(history[i]),color,4);
        }
        b.cursor(s);
        return ['H = '+fmt(H),'Lz = '+fmt(L),'H − ΩLz = '+(H-w*L).toFixed(5)];
      }
    },
    fradkin: {
      titles:['楕円と主軸','位置と速度の交差項'],
      control:['位相差 δ（度）',0,180,1,55], sweep:'一周期',
      render(left,right,d,t){
        const k=d*PI/180, f=s=>[cos(tau*s),.75*cos(tau*s+k)];
        const a=panel(left,-1.56,1.56,-1.2,1.2,'x','y');
        a.line(samples(f),sea,2);
        const alpha=Math.atan2(1.5*cos(k),1-.75**2)/2;
        for(const q of [alpha,alpha+PI/2]) a.line([[-1.1*cos(q),-1.1*sin(q)],[1.1*cos(q),1.1*sin(q)]],navy,1.5,[5,4]);
        a.dot(...f(t));
        const b=panel(right,0,1,-1,1,'t / T','xy, px py, Fxy');
        b.graph(s=>.75*cos(tau*s)*cos(tau*s+k));
        b.graph(s=>.75*sin(tau*s)*sin(tau*s+k),navy);
        b.graph(()=>.75*cos(k),rust);
        b.cursor(t);
        return ['緑　xy','青　px py','橙　Fxy = '+fmt(.75*cos(k)),'長軸 '+fmt(alpha*180/PI)+'°'];
      }
    },
    apsides: {
      titles:['中心力による軌道','動径の変化'],
      control:['指数 n',-1.4,3,.05,-.8], sweep:'方位角（回転）',
      render(left,right,n,t) {
        const data=cached(n,()=>{
          const rows=[],h=8*tau/8000;
          let u=1.25,v=0;
          const f=z=>z**(-n-1)-z;
          for(let i=0;i<=8000;i++){
            const q=i*h;
            const old=v;
            if(i===0) v=h*f(u)/2;
            else v+=h*f(u);
            rows.push([cos(q)/u,sin(q)/u,i/1000,1/u,old>=0&&v<0]);
            u+=h*v;
          }
          return rows;
        });
        const i=Math.floor(t*8000), [x,y,a,r]=data[i];
        const g=panel(left,-2.34,2.34,-1.8,1.8,'x','y');
        g.line(data.slice(0,i+1),sea,1.5);
        g.dot(0,0,navy);
        const b=panel(right,0,8,0,2,'φ / 2π','r');
        b.line(data.map(d=>[d[2],d[3]]),sea,1.5);
        let count=0;
        for(let j=0;j<=i;j++)if(data[j][4]){
          const d=data[j];g.dot(d[0],d[1],rust,3);b.dot(d[2],d[3],rust,3);count++;
        }
        g.dot(x,y,navy,4);
        b.cursor(a);b.dot(a,r);
        return ['r = '+fmt(r),'近点の通過 '+count+' 回','微小振動 κ/Ω = '+fmt(sqrt(n+2))];
      }
    },
    henon: {
      titles:['選んだ軌道と断面 x = 0','ポアンカレ断面'],
      control:['エネルギー E',.04,.16,.01,.14], sweep:'時間 t',
      render(left,right,E,t) {
        const data=cached(E,()=>{
          const path=[],hits=[],h=.025;
          let error=0;
          for(let j=0;j<16;j++){
            let x=0,y=sqrt(2*E)*(-.77+j*.117);
            let u=sqrt(2*E-y*y+2*y**3/3),v=0;
            for(let i=0;i<=72000;i++){
              if(j===6&&i%4===0) path.push([x,y]);
              const x0=x,y0=y,v0=v;
              u-=h*(x+2*x*y)/2; v-=h*(y+x*x-y*y)/2;
              x+=h*u; y+=h*v;
              u-=h*(x+2*x*y)/2; v-=h*(y+x*x-y*y)/2;
              if(x0<0&&x>=0) {
                const s=-x0/(x-x0);
                hits.push([i,y0+s*(y-y0),v0+s*(v-v0),j]);
              }
              error=Math.max(error,Math.abs((x*x+y*y+u*u+v*v)/2+x*x*y-y**3/3-E));
            }
          }
          return {path,hits,error};
        });
        const i=Math.floor(18000*t);
        const a=panel(left,-1.3,1.3,-1,1,'x','y');
        a.line(data.path.slice(Math.max(0,i-900),i+1),sea,1.35);
        a.dot(...data.path[i]);
        const b=panel(right,-.6,1,-.7,.7,'y','py');
        let count=0;
        for(const [step,y,v,j] of data.hits)if(step<=4*i){
          b.dot(y,v,j===6?rust:'hsl('+(148+7*j)+' 64% 37%)',1.1);
          count++;
        }
        return ['交点 '+count+' 個','全計算の最大 |ΔE| = '+data.error.toExponential(2)];
      }
    },
    standard: {
      titles:['16通りの初期条件','有限時間リアプノフ指数'],
      control:['蹴りの強さ K',0,4,.05,1.15], sweep:'反復回数',
      render(left,right,K,t) {
        const a=panel(left,0,6.3,0,6.3,'q','p');
        const b=panel(right,0,600,-.2,1.8,'反復回数','λ');
        const N=Math.max(1,Math.round(t*600)),curve=[];
        for(let i=0;i<16;i++){
          let q=.5,p=.2+tau*i/16,u=1,v=0,sum=0;
          for(let k=1;k<=N;k++){
            v+=K*cos(q)*u; u+=v;
            const length=Math.hypot(u,v);
            sum+=Math.log(length);
            u/=length; v/=length;
            p=(p+K*sin(q)+tau)%tau; q=(q+p)%tau;
            if(i) a.dot(q,p,i%2?navy:sea,.97);
            else curve.push([k,sum/k,q,p]);
          }
        }
        for(const d of curve) a.dot(d[2],d[3],rust,1.3);
        b.line(curve,rust,1.6);
        b.dot(N,curve[N-1][1]);
        return ['K = '+fmt(K),'λ = '+curve[N-1][1].toFixed(3),'面積倍率 1'];
      }
    },
    integrators: {
      titles:['位相軌道','エネルギーの相対誤差'],
      control:['刻み幅 h',.02,.4,.02,.16], sweep:'時間 t',
      render(left,right,h,t){
        const a=panel(left,-1.95,1.95,-1.5,1.5,'q','p');
        const b=panel(right,0,40,-12,8,'t','log₁₀ |ΔE / E₀|');
        const N=Math.floor(40*t/h);
        for(const [method,color] of [rust,navy,sea,'#8e379e'].entries()){
          let x=1,p=0;
          const path=[],err=[];
          for(let i=0;i<=N;i++){
            if(Math.abs(x)<1.95&&Math.abs(p)<1.5) path.push([x,p]);
            else if(path.length){a.line(path,color,1.6);path.length=0;}
            err.push([i*h,Math.log10(Math.max(1e-12,Math.abs(x*x+p*p-1)))]);
            if(method===0) [x,p]=[x+h*p,p-h*x];
            if(method===1){p-=h*x;x+=h*p;}
            if(method===2){p-=h*x/2;x+=h*p;p-=h*x/2;}
            if(method===3){
              const c=1-h*h/2+h**4/24,s=h-h**3/6;
              [x,p]=[c*x+s*p,c*p-s*x];
            }
          }
          if(path.length){a.line(path,color,1.6);a.dot(...path.at(-1),color,3);}
          b.line(err,color,1.6);b.dot(...err.at(-1),color,3);
        }
        return ['時間 '+fmt(N*h),'ステップ数 '+N,'初期エネルギー 0.5'];
      }
    },
    integrability: {
      titles:['位置の軌跡','二つの位相（周）'],
      control:['振動数比 w を選択',0,3,1,2], sweep:'横振動の周期数',
      labels:['1','3/2','√2','2'],
      render(left,right,index,t) {
        const w = [1,1.5,Math.SQRT2,2][index];
        const turns = 10*t;
        const pos = s => [cos(tau*s),sin(tau*w*s)];
        const a = panel(left,-1.56,1.56,-1.2,1.2,'x','y');
        a.line(samples(s=>pos(s*turns),Math.ceil(100*turns)+1),sea,1.7);
        a.dot(1,0,navy,4);
        a.dot(...pos(turns));
        const g = panel(right,0,1,0,1,'φx / 2π','φy / 2π',true);
        g.line([[0,1],[1,1],[1,0]]);
        wind(g,w,turns);
        return ['横 '+fmt(turns)+' 周','縦 '+fmt(w*turns)+' 周',
          'Hx = 0.50','Hy = '+fmt(w*w/2)];
      }
    },
    'inverse-noether': {
      titles:['基準解と変換後の解','位置の時間変化'],
      control:['変換量 ε',-1,1,.05,.7], sweep:'一周期の時間',
      render(left,right,e,t) {
        const q = s => sin(tau*s)+e*cos(tau*s);
        const p = s => cos(tau*s)-e*sin(tau*s);
        const x=sin(tau*t), v=cos(tau*t);
        const a = panel(left,-2.08,2.08,-1.6,1.6,'q','p');
        a.line(samples(s=>[sin(tau*s),cos(tau*s)]),navy,2);
        a.line(samples(s=>[q(s),p(s)]),rust,2);
        a.arrow(x,v,q(t),p(t),sea);
        a.dot(x,v,navy);
        a.dot(q(t),p(t),rust,4);
        const g = panel(right,0,1,-1.6,1.6,'t / 2π','q');
        g.graph(s=>sin(tau*s),navy);
        g.graph(q,rust);
        g.cursor(t);
        g.dot(t,x,navy);
        g.dot(t,q(t),rust,4);
        return ['基準解 H = 0.50','変換後 H = '+fmt((q(t)**2+p(t)**2)/2),
          '変換後 G = '+fmt(p(t)*v+q(t)*x)];
      }
    },
    'last-multiplier': {
      titles:['減衰する点群','面積 D と重み付き面積 MD'],
      control:['減衰率 γ',0,.4,.025,.15], sweep:'時間',
      render(left,right,gamma,t) {
        const time=6*t, w=sqrt(1-gamma*gamma);
        const weight = s=>Math.exp(2*gamma*s);
        function evolve(s) {
          const f=Math.exp(-gamma*s), c=cos(w*s), h=sin(w*s)/w;
          return (q,v)=>[f*(q*c+(v+gamma*q)*h), f*(v*c-(q+gamma*v)*h)];
        }
        const corners=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5],[-.5,-.5]];
        function area(s) {
          const move=evolve(s);
          const [x,y]=move(1,0), [u,v]=move(0,1);
          return x*v-y*u;
        }
        const a=panel(left,-1.17,1.17,-.9,.9,'q','v');
        const move=evolve(time);
        a.line(corners,navy,1.3,[4,4]);
        a.line(corners.map(point=>move(...point)),sea,1.6,[],'#e1f4f2');
        for (let i=-4;i<=4;i++) for (let j=-4;j<=4;j++)
          a.dot(...move(i/8,j/8),j===4?rust:sea,2);
        const g=panel(right,0,6,0,1.2,'t','D, MD');
        g.graph(area);
        g.graph(s=>area(s)*weight(s),rust);
        g.cursor(time);
        g.dot(time,area(time),sea);
        g.dot(time,area(time)*weight(time));
        return ['D = '+area(time).toFixed(3),'M = '+fmt(weight(time)),
          'MD = '+fmt(area(time)*weight(time))];
      }
    },
    intro: {
      titles:['円周上の位置','座標の変化'],
      control:['棒の長さ ℓ',.5,1.5,.1,1], sweep:'角度 θ',
      render(left,right,l,t) {
        const q = tau*t, x = l*sin(q), y = -l*cos(q);
        const a = panel(left,-2.08,2.08,-1.6,1.6,'x','y');
        a.line(samples(s=>[l*sin(tau*s),-l*cos(tau*s)]),grid,2);
        a.line([[0,0],[x,y]],navy,3);
        a.line([[0,0],[x,0]],sea,3);
        a.line([[x,0],[x,y]],rust,3);
        a.dot(x,y,navy);
        const g = panel(right,0,360,-1.6,1.6,'θ（度）','x, y');
        g.graph(d=>l*sin(d*PI/180));
        g.graph(d=>-l*cos(d*PI/180),rust);
        g.cursor(t*360);
        g.dot(t*360,x,sea);
        g.dot(t*360,y);
        return ['x = '+fmt(x),'y = '+fmt(y),'x² + y² = '+fmt(x*x+y*y)];
      }
    },
    'virtual-work': {
      titles:['接線と半径','角度と一般化力'],
      control:['仮想変位の向きと大きさ δθ',-.3,.3,.05,.2], sweep:'角度 θ',
      render(left,right,d,t) {
        const q = tau*(t-.5), x = sin(q), y = -cos(q);
        const a = panel(left,-2.08,2.08,-1.6,1.6);
        a.line(samples(s=>[cos(tau*s),sin(tau*s)]));
        a.line([[0,0],[x,y]],navy,2);
        a.arrow(x,y,.45*x,.45*y,rust);
        a.arrow(x,y,x+3*d*cos(q),y+3*d*sin(q),sea);
        a.dot(x,y,navy,3);
        a.text(160,245,'緑　δr（3倍）　橙　中心向きの力');
        const g = panel(right,-180,180,-1.2,1.2,'θ（度）','Qθ');
        g.graph(v=>-sin(v*PI/180));
        g.cursor(q*180/PI);
        g.dot(q*180/PI,-x);
        return ['θ = '+Math.round(q*180/PI)+'°','拘束力の仮想仕事 = 0','重力の仮想仕事 = '+fmt(-x*d)];
      }
    },
    action: {
      titles:['両端を固定した試行経路','変形と作用の差'],
      control:['所要時間 τ / π',.5,1.5,.05,.8], sweep:'変形量 ε',
      render(left,right,k,t) {
        const e = 2*t-1, T = PI*k, S = v=>v*v*T*(1/(k*k)-1)/4;
        const a = panel(left,0,1,-1.2,1.2,'時間 t / τ','q');
        a.graph(()=>0,navy);
        a.graph(u=>e*sin(PI*u));
        a.dot(0,0); a.dot(1,0);
        const g = panel(right,-1,1,-1.3,1.3,'ε','ΔS');
        g.graph(S,sea);
        g.cursor(e);
        g.dot(e,S(e));
        return ['ε = '+fmt(e),'ΔS = '+fmt(S(e)),k===1?'この変形で一定':k<1?'上に開く':'下に開く'];
      }
    },
    noether: {
      titles:['二方向のばねによる軌道','角運動量の時間変化'],
      control:['振動数の比 ωy / ωx',.5,2,.1,1], sweep:'時間',
      render(left,right,w,t) {
        const a = panel(left,-1.56,1.56,-1.2,1.2,'x','y');
        const pos = u=>[cos(u),sin(w*u)];
        const L = u=>w*cos(u)*cos(w*u)+sin(u)*sin(w*u);
        const u = 12*t, [x,y]=pos(u);
        a.line(samples(s=>pos(12*s)),grid,1.6);
        a.line(samples(s=>pos(u*s)),sea,2);
        a.arrow(x,y,.7*x,y-.3*w*w*y,rust);
        a.dot(x,y,navy);
        const g = panel(right,0,12,-2.2,2.2,'t','Lz');
        g.graph(L);
        g.cursor(u);
        g.dot(u,L(u));
        return ['Lz = '+fmt(L(u)),'τz = '+fmt((1-w*w)*x*y),'E = '+fmt((1+w*w)/2)];
      }
    },
    constraints: {
      titles:['棒が及ぼす力','頂点からの角度と力'],
      control:['頂点の速さ v₀',.2,2,.1,.7], sweep:'頂点からの角度',
      render(left,right,v,t) {
        const q = tau*t, x = sin(q), y = cos(q);
        const R = d=>v*v+2-3*cos(d*PI/180), force = R(t*360);
        const a = panel(left,-2.08,2.08,-1.6,1.6);
        a.line(samples(s=>[cos(tau*s),sin(tau*s)]));
        a.line([[0,0],[x,y]],navy,2);
        const ratio = 1-Math.sign(force)*sqrt(Math.abs(force))*.30;
        a.arrow(x,y,x*ratio,y*ratio,force<0?rust:sea);
        a.dot(x,y,navy,4);
        a.text(160,247,'緑　引く　　橙　押す');
        const g = panel(right,0,360,-1,9,'頂点からの角度（度）','R');
        g.graph(R);
        g.cursor(t*360);
        g.dot(t*360,force);
        return ['v² = '+fmt(v*v+2-2*y),'R = '+fmt(force),v<1?'頂点で糸はたるむ':v===1?'頂点で張力ゼロ':'一周できる'];
      }
    },
    modes: {
      titles:['二つの質点の変位','変位の時間変化'],
      control:['逆位相モードの割合',0,1,.05,.5], sweep:'時間',
      render(left,right,k,t) {
        const u = 20*t, X = s=>(1-k)*cos(s)+k*cos(1.4*s), Y = s=>(1-k)*cos(s)-k*cos(1.4*s);
        const a = panel(left,0,13,-5,5);
        const x = 4+1.6*X(u), y = 9+1.6*Y(u);
        for (const [start,end] of [[.5,x],[x,y],[y,12.5]]) {
          a.line(samples(s=>[start+s*(end-start),.35*sin(10*PI*s)],80),navy,2);
        }
        for (const z of [.5,12.5]) a.line([[z,-1.1],[z,1.1]],navy,4);
        for (const z of [4,9]) a.line([[z,-2],[z,2]],grid,1,[3,3]);
        a.dot(x,0,sea,13); a.dot(y,0,rust,13);
        a.text(160,65,'緑　左の質点　／　橙　右の質点');
        a.text(160,197,'破線はつり合いの位置');
        const g = panel(right,0,20,-1.2,1.2,'t','変位');
        g.graph(X); g.graph(Y,rust);
        g.cursor(u);
        g.dot(u,X(u),sea,6); g.dot(u,Y(u),rust,3);
        return ['左 = '+fmt(X(u)),'右 = '+fmt(Y(u)),'中央のばねの伸び = '+fmt(Y(u)-X(u))];
      }
    },
    central: {
      titles:['焦点から見た楕円軌道','動径と有効ポテンシャル'],
      control:['離心率 e',0,.8,.05,.55], sweep:'一周期の時間',
      render(left,right,e,t) {
        const {r,b}=orbit(left,e,t);
        const U = v=>b*b/(2*v*v)-1/v;
        const g = panel(right,0,2,-1.5,.5,'r','Ueff, E');
        g.graph(U,sea,b*b/(1+sqrt(1+b*b)));
        g.graph(()=>-.5,navy);
        for (const x of [1-e,1+e]) g.dot(x,-.5,navy,4);
        g.line([[r,-.5],[r,U(r)]],rust,4);
        g.dot(r,U(r));
        return ['J = '+fmt(b),'r = '+fmt(r),'動径の運動エネルギー = '+fmt(-.5-U(r))];
      }
    },
    hamilton: {
      titles:['初期状態の集まり','時間発展した点群'],
      control:['質量 m',1,3,.25,1], sweep:'時間',
      render(left,right,m,t) {
        const area = [];
        for (const [canvas,u] of [[left,0],[right,4*t]]) {
          const g = panel(canvas,-3.25,3.25,-2.5,2.5,'q','p');
          const move = (q,p)=>[q+u*p/m,p];
          const box = [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5],[-.5,-.5]].map(v=>move(...v));
          g.line(box,sea,1.4,[],'#e1f4f2');
          let total = 0;
          for (let i=0;i<4;i++) total+=box[i][0]*box[i+1][1]-box[i][1]*box[i+1][0];
          area.push(total/2);
          for (let i=-4;i<=4;i++) for (let j=-4;j<=4;j++)
            g.dot(...move(i/8,j/8),j===4?rust:sea,1.9);
        }
        return ['t = '+fmt(4*t),'初期面積 = '+fmt(area[0]),'現在の面積 = '+fmt(area[1])];
      }
    },
    brackets: {
      titles:['楕円の近点と A','動く二つのベクトルの差'],
      control:['離心率 e',0,.8,.05,.55], sweep:'一周期の時間',
      render(left,right,e,t) {
        const {r,x,y,u,b,a}=orbit(left,e,t);
        const rx=x/r, ry=y/r, wx=b*b*cos(u)/r, wy=b*sin(u)/r;
        a.arrow(0,0,wx-rx,wy-ry,rust);
        const g=panel(right,-1.3,1.95,-1.25,1.25);
        g.line(samples(s=>[cos(tau*s),sin(tau*s)]));
        g.line(samples(s=>[e+cos(tau*s),sin(tau*s)]));
        g.dot(0,0,navy,3);
        g.arrow(0,0,rx,ry,navy);
        g.arrow(0,0,wx,wy,sea);
        g.arrow(rx,ry,wx,wy,rust);
        g.text(160,249,'青　単位動径　 緑　p × L　 橙　A');
        return ['A = '+pair(wx-rx,wy-ry),'Lz = '+fmt(b),'A² + L² = '+fmt((wx-rx)**2+(wy-ry)**2+b*b)];
      }
    },
    canonical: {
      titles:['正準変換　P = p / a','同じ倍率で拡大　P = ap'],
      control:['最終倍率',.5,2,.1,1.8], sweep:'変換の進み具合',
      render(left,right,end,t) {
        const a=1+(end-1)*t;
        for (const [canvas,b] of [[left,1/a],[right,a]]) {
          const g=panel(canvas,-1.56,1.56,-1.2,1.2,'Q','P');
          g.line([[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5],[-.5,-.5]],navy,1.5,[4,4]);
          for (let i=-2;i<=2;i++) {
            g.line([[-a/2,i*b/4],[a/2,i*b/4]],sea,1.8);
            g.line([[i*a/4,-b/2],[i*a/4,b/2]],sea,1.8);
          }
          g.dot(a/2,b/2);
          g.text(210,17,'面積 '+fmt(a*b),rust);
        }
        return ['a = '+fmt(a),'正準　{Q,P} = 1','同倍率　{Q,P} = '+fmt(a*a)];
      }
    },
    jacobi: {
      titles:['位相平面の楕円','作用と角度'],
      control:['作用 J',.25,2,.25,1], sweep:'一周期の時間',
      render(left,right,J,t) {
        const phi=tau*t, q=sqrt(J)*sin(phi), p=2*sqrt(J)*cos(phi);
        const a=panel(left,-2,2,-3,3,'q','p');
        a.line(samples(s=>[sqrt(J)*sin(tau*s),2*sqrt(J)*cos(tau*s)]),sea,2);
        a.line([[0,0],[q,p]],navy,1.8);
        a.dot(q,p);
        const g=panel(right,0,360,0,2.5,'φ（度）','J');
        g.graph(()=>J);
        g.cursor(t*360);
        g.dot(t*360,J);
        return ['φ = '+Math.round(360*t)+'°','J = '+fmt(J),'H = '+fmt(p*p/2+2*q*q)];
      }
    },
    fields: {
      titles:['両端を固定した弦','エネルギー流の空間分布'],
      control:['モード番号 n',1,4,1,2], sweep:'一周期の時間',
      render(left,right,n,t) {
        const phase=t*tau, u=x=>sin(n*PI*x)*cos(phase)/n;
        const j=x=>.25*sin(2*n*PI*x)*sin(2*phase);
        const a=panel(left,0,1,-1,1,'x / d','変位（振幅の基準値で規格化）');
        a.graph(u);
        for (let i=0;i<=n;i++) a.dot(i/n,0,navy,3);
        const g=panel(right,0,1,-.3,.3,'x / d','流れ j（規格化）');
        g.graph(j,rust);
        for (let i=0;i<2*n;i++) {
          const x=(i+.5)/(2*n), delta=j(x)*.8/n;
          a.arrow(x-delta/2,-.78,x+delta/2,-.78,rust);
        }
        return ['腹の数 '+n,'最大 |j| = '+fmt(.25*Math.abs(sin(2*phase))),'両端の流れ = 0'];
      }
    }
  };

  const key = root.dataset.analytical;
  const helpers = {panel,cached,samples,sea,navy,rust,fmt};
  const scene = scenes[key] ?? window.geometryScenes?.(helpers)[key]
    ?? window.advancedScenes?.(helpers)[key] ?? window.studyScenes?.(helpers)[key]
    ?? window.specialScenes?.(helpers)[key]
    ?? window.mathScenes?.(helpers)[key]
    ?? window.dynamicsScenes?.(helpers)[key]
    ?? window.phaseScenes?.(helpers)[key]
    ?? window.mechanicsScenes?.(helpers)[key];
  const angles = ['intro','virtual-work','constraints'].includes(key);
  const steps = angles ? 360 : key==='torus' ? 1200 : 1000;
  function position(t) {
    if (scene.position) return scene.position(t);
    if (scene.extent) return ['divisors','bifurcation'].includes(key)
      ? String(Math.round(scene.extent*t)) : fmt(scene.extent*t);
    if (['cylinder','period','rotating'].includes(key)) return fmt(16*t);
    if (key==='torus') return fmt(12*t);
    if (key==='apsides') return fmt(8*t);
    if (key==='henon') return fmt(1800*t);
    if (key==='standard') return String(Math.max(1,Math.round(t*600)));
    if (key==='integrators') return fmt(40*t);
    if (key==='integrability') return fmt(10*t);
    if (key==='last-multiplier') return fmt(6*t);
    if (angles) return Math.round(t*360-(key==='virtual-work'?180:0))+'°';
    if (key==='action') return fmt(2*t-1);
    if (key==='noether') return fmt(12*t);
    if (key==='modes') return fmt(20*t);
    if (key==='hamilton') return fmt(4*t);
    return (t*100).toFixed(1)+'%';
  }
  const [name,min,max,step,initial] = scene.control;
  root.innerHTML = `
    <label class="parameter"><span>${name}</span>
      <input type="range" min="${min}" max="${max}" step="${step}" value="${initial}">
      <output></output>
    </label>
    ${scene.track ? `
      <svg class="motion-track" viewBox="0 0 360 54" role="img" aria-label="実空間の位置。右向きが正">
        <path d="M55 29H325 M65 24v10 M190 20v18 M315 24v10" stroke="#516d7b"/>
        <g font-size="13" fill="#193442" text-anchor="middle">
          <text x="27" y="32">位置 x</text><text x="65" y="49">−1</text>
          <text x="190" y="49">0</text><text x="315" y="49">1</text>
        </g>
        <circle cy="29" r="6" fill="#c04d11"/>
      </svg>` : ''}
    <div class="lab-plots">${scene.titles.map(title =>
      '<div><strong>'+title+'</strong><canvas width="960" height="780" role="img" aria-label="'+title+'"></canvas></div>'
    ).join('')}</div>
    <div class="lab-values"></div>
    <div class="playback">
      <button type="button">再生</button><button type="button">初めに戻す</button>
      <label>${scene.sweep}<input type="range" min="0" max="${steps}"><span></span></label>
    </div>`;
  const [param,slider] = root.querySelectorAll('input');
  const [play,reset] = root.querySelectorAll('button');
  const [left,right,flat,solid] = root.querySelectorAll('canvas');
  let yaw;
  let frequency;
  if (scene.frequency) {
    root.querySelector('.lab-plots').insertAdjacentHTML('beforebegin',
      '<label class="parameter">駆動角振動数 Ω<input type="range" min="10" max="50" value="40"><output>40</output></label>');
    frequency=root.querySelectorAll('.parameter input')[1];
    frequency.oninput=draw;
  }
  if (scene.view) {
    root.querySelector('.playback').insertAdjacentHTML('beforebegin',
      '<label class="camera">立体図の向き<input type="range" min="-180" max="180" value="20"><output>20°</output></label>');
    yaw=root.querySelector('.camera input');
    yaw.oninput=draw;
  }
  const values = root.querySelector('.lab-values');
  const marker = root.querySelector('.motion-track circle');
  const initialPhase = {action:.78, canonical:1, hamilton:.6, constraints:0, fields:.125, 'virtual-work':.65,
    integrability:.4, 'last-multiplier':.45};
  let phase=scene.start ?? initialPhase[key] ?? ({torus:.5,standard:.65,henon:.65,apsides:.6,integrators:.5}[key] ?? .12);
  let frame, last;
  function draw() {
    const label=scene.labels?.[param.valueAsNumber] ?? param.value;
    root.querySelector('output').value=label;
    param.setAttribute('aria-valuetext',label);
    slider.value=Math.round(phase*steps);
    slider.nextElementSibling.textContent=position(phase);
    slider.setAttribute('aria-valuetext',position(phase));
    if(yaw) yaw.nextElementSibling.value=yaw.value+'°';
    if(frequency) frequency.nextElementSibling.value=frequency.value;
    const numbers=scene.render(left,right,param.valueAsNumber,phase,flat,solid,yaw?.valueAsNumber*PI/180,frequency?.valueAsNumber);
    if (marker) marker.setAttribute('cx',190+125*scene.track(phase));
    values.replaceChildren(...numbers.map(s=>{
      const el=document.createElement('span');
      el.textContent=s;
      return el;
    }));
  }
  function pause() {
    cancelAnimationFrame(frame);
    frame=null;
    play.textContent='再生';
  }
  function tick(now) {
    phase=Math.min(1,phase+Math.min(80,now-last)/10500);
    last=now;
    draw();
    if (phase===1) pause();
    else frame=requestAnimationFrame(tick);
  }
  play.onclick=()=>{
    if (frame) return pause();
    if (phase===1) phase=0;
    last=performance.now();
    play.textContent='一時停止';
    frame=requestAnimationFrame(tick);
  };
  reset.onclick=()=>{pause();phase=0;draw();};
  slider.oninput=()=>{pause();phase=slider.valueAsNumber/steps;draw();};
  param.oninput=draw;
  draw();
  }
})();
