(() => {
  const root = document.querySelector('[data-analytical]');
  if (!root) return;
  const { sin, cos, sqrt, PI } = Math;
  const tau = 2 * PI;
  const sea = '#00786d', rust = '#c04d11', navy = '#304f92', grid = '#c8d8df';
  const fmt = x => (Math.abs(x) < .005 ? 0 : x).toFixed(2);
  const pair = (x, y) => '(' + fmt(x) + ', ' + fmt(y) + ')';
  const samples = (f, n = 180) => Array.from({length:n+1}, (_, i) => f(i/n));

  function panel(canvas, xmin, xmax, ymin, ymax, horizontal, vertical) {
    const c = canvas.getContext('2d');
    c.setTransform(canvas.width / 320, 0, 0, canvas.height / 260, 0, 0);
    c.clearRect(0, 0, 320, 260);
    const X = x => 39 + 260 * (x - xmin) / (xmax - xmin);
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
      line([[xmin,0],[xmax,0]]);
      line([[0,ymin],[0,ymax]]);
      text(49,15,vertical,navy,'left');
      text(169,249,horizontal,navy);
      for (const x of [xmin,xmax]) text(X(x),248,x);
      for (const y of [ymin,ymax]) text(35,Y(y)+5,y,'#405362','right');
      if (ymin < 0) text(35,Y(0)+4,'0','#405362','right');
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

  const scenes = {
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
  const scene = scenes[key];
  const angles = ['intro','virtual-work','constraints'].includes(key);
  const steps = angles ? 360 : 1000;
  function position(t) {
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
  const [left,right] = root.querySelectorAll('canvas');
  const values = root.querySelector('.lab-values');
  const initialPhase = {action:.78, canonical:1, hamilton:.6, constraints:0, fields:.125, 'virtual-work':.65};
  let phase=initialPhase[root.dataset.analytical] ?? .12;
  let frame, last;
  function draw() {
    root.querySelector('output').value=param.value;
    slider.value=Math.round(phase*steps);
    slider.nextElementSibling.textContent=position(phase);
    slider.setAttribute('aria-valuetext',position(phase));
    const numbers=scene.render(left,right,param.valueAsNumber,phase);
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
})();
