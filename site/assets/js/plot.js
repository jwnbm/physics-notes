window.createPlot = function () {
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

  return {panel,samples,sea,navy,rust,grid,fmt,pair};
};
