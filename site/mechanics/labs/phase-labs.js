function phaseScenes({panel, cached, samples, sea, navy, rust, fmt}) {
  const {cos, sin, PI, sqrt, abs} = Math;
  const tau = 2 * PI;
  const square = (canvas, r, x, y) => panel(canvas, -r, r, -r, r, x, y, true);
  const circle = t => [cos(t), -sin(t)];
  const area = points => abs(points.reduce((sum, [x,y], i) => {
    const [u,v] = points[(i+1) % points.length];
    return sum + x*v - y*u;
  }, 0)) / 2;

  function oscillator(control, titles, radius, momentum, canonical, extra) {
    return {
      control, titles, sweep:'時刻 t', extent:tau, start:.125,
      track: s => cos(tau*s),
      render(left, right, a, s) {
        const [x,v] = circle(tau*s);
        const p = momentum(x,v,a);
        const curves = cached(a, () => {
          const base = samples(t => circle(tau*t), 400);
          const mapped = base.map(([q,w]) => [q,momentum(q,w,a)]);
          return {base, mapped, ratio:area(mapped)/area(base)};
        });
        const g = square(left,radius,'x',canonical ? 'p' : 'v');
        const h = square(right,radius,canonical ? 'Q' : 'x',canonical ? 'P' : 'p');
        g.line(curves.base,sea,2.5);
        h.line(curves.base,'#879eaa',1.5,[5,4]);
        h.line(curves.mapped,navy,2.5);
        for (const [view,y] of [[g,v],[h,p]]) {
          view.line([[x,0],[x,y]],rust,1.5,[3,3]);
          view.dot(x,y,rust,5);
        }
        return ['x = '+fmt(x), (canonical ? 'p' : 'v')+' = '+fmt(v),
          (canonical ? 'P' : 'p')+' = '+fmt(p), '面積比 = '+fmt(curves.ratio),
          ...extra(x,v,a)];
      }
    };
  }

  function pendulum(energy) {
    let q = 0, p = sqrt(2*energy);
    const h = .005;
    return Array.from({length:2001}, (_,i) => {
      if (energy === 2) {
        const t = i*h;
        return [2*Math.atan(Math.sinh(t)), 2/Math.cosh(t)];
      }
      const point = [q,p];
      const a = -sin(q), u = p+h*a/2;
      const b = -sin(q+h*p/2), v = p+h*b/2;
      const c = -sin(q+h*u/2), w = p+h*c;
      const d = -sin(q+h*v);
      q += h*(p+2*u+2*v+w)/6;
      p += h*(a+2*b+2*c+d)/6;
      return point;
    });
  }

  function contour(g, energy, selected) {
    const limit = energy < 2 ? Math.acos(1-energy) : PI;
    for (const sign of [-1,1]) {
      g.line(samples(s => {
        const q = limit*sin(PI*(s-.5));
        return [q/PI,sign*sqrt(Math.max(0,2*(energy-1+cos(q))))];
      }),selected ? sea : '#96aeb8',selected ? 2.6 : 1.2,selected ? [] : [4,4]);
    }
  }

  function cloud(g, b, t) {
    function flow(x,p) {
      const angle = t*(1+b*(x*x+p*p)/2);
      return [x*cos(angle)+p*sin(angle),p*cos(angle)-x*sin(angle)];
    }
    const corners = [[.4,-.2],[1,-.2],[1,.2],[.4,.2],[.4,-.2]];
    const edge = corners.slice(1).flatMap(([u,v],i) => {
      const [x,p] = corners[i];
      return samples(s => flow(x+(u-x)*s,p+(v-p)*s),160);
    });
    g.line(corners,'#859ea6',1.3,[4,4]);
    g.line(edge,navy,1.4,[],'#e1eff7');
    for (let i=0; i<=20; i++) {
      for (let j=0; j<=12; j++) {
        g.dot(...flow(.4+.03*i,-.2+j/30),i===20 ? rust : sea,i===20 ? 2.6 : 1.6);
      }
    }
    return area(edge);
  }

  return {
    'free-momentum': {
      control:['四次の項の係数 α',0,2,.1,1],
      titles:['位置と速度','位置と共役運動量'], sweep:'時刻 t', extent:2,
      track:s => 2*s-1, start:.35,
      render(left,right,a,s) {
        const x = 2*s-1;
        for (const [canvas,y,label] of [[left,1,'v'],[right,1+a,'p']]) {
          const g = panel(canvas,-1,1,0,3.5,'x',label);
          g.line([[-1,1],[1,1]],'#879eaa',1.6,[4,4]);
          g.arrow(-1,y,1,y,sea);
          g.dot(x,y,rust);
        }
        return ['x = '+fmt(x),'v = 1','p = '+fmt(1+a),'H = '+fmt(.5+.75*a)];
      }
    },
    'shift-momentum': oscillator(
      ['全微分の係数 c',-1.5,1.5,.1,1],['位置と速度','位置と共役運動量'],
      2,(x,v,c) => v+c*x,false,() => []),
    'bend-orbit': oscillator(
      ['変換の係数 a',-1.5,1.5,.1,1],['変換前の軌道','正準変換後の軌道'],
      2,(x,p,a) => p+a*x*x,true,() => []),
    'weighted-orbit': oscillator(
      ['乗式の係数 α',0,2,.1,1],['位置と速度','位置と共役運動量'],
      2,(x,v,a) => v+a*(v*v*v/3+x*x*v),false,
      (x,v,a) => ['M = '+fmt(1+a*(x*x+v*v)), 'H = '+fmt(.5+a/4)]),
    'pendulum-level': {
      control:['エネルギー E',.2,3,.1,1.5],
      titles:['最下点から出発する振り子','エネルギー等高線'], sweep:'時刻 t', extent:10, start:.2,
      render(left,right,e,s) {
        const data = cached(e, () => pendulum(e));
        const [q,p] = data[Math.round(2000*s)];
        const g = square(left,1.25,'','');
        g.line(samples(t => circle(tau*t)),'#9fb6bf',1.2,[4,4]);
        g.line([[0,0],[0,-1]],navy,1.2,[3,4]);
        g.line([[0,0],[sin(q),-cos(q)]],navy,3);
        g.dot(0,0,navy,4);
        g.dot(sin(q),-cos(q),rust,9);
        g.text(160,248,e<2 ? '往復' : e===2 ? '境界' : '回転');
        const h = panel(right,-1,1,-2.6,2.6,'θ / π','p');
        for (const level of [.5,1,1.5,2,2.5,3]) contour(h,level,false);
        contour(h,e,true);
        const angle = Math.atan2(sin(q),cos(q));
        h.dot(angle/PI,p,rust);
        return ['θ / π = '+fmt(angle/PI),'p = '+fmt(p),'H = '+fmt(p*p/2+1-cos(q))];
      }
    },
    'twist-cloud': {
      control:['非線形項の係数 b',0,2,.1,1.5],
      titles:['一様な回転','半径で変わる回転'], sweep:'時刻 t', extent:8, start:.45,
      render(left,right,b,s) {
        const a1 = cloud(square(left,1.2,'x','p'),0,8*s);
        const a2 = cloud(square(right,1.2,'x','p'),b,8*s);
        return ['一様な回転の面積 '+a1.toFixed(3),'右図の面積 '+a2.toFixed(3)];
      }
    }
  };
}
