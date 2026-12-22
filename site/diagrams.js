(() => {
  const blue = "#175e91", teal = "#006f67", rust = "#ae4619", axis = "#516d7b";
  const label = (x, y, text, color = axis, anchor = "middle") =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}">${text}</text>`;
  const line = (x, y, u, v, color = axis, width = 1.5, dash = "") =>
    `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${color}"
       stroke-width="${width}" stroke-dasharray="${dash || "none"}"/>`;
  const dot = (x, y, color, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const arrow = (x, y, dx, dy, color) => {
    const length = Math.hypot(dx, dy);
    const head = Math.min(12, length);
    return `<g transform="translate(${x} ${y}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI})">
      ${line(0, 0, length - head, 0, color, 3.5)}
      <path d="M${length} 0 l${-head} -5 v10 Z" fill="${color}"/></g>`;
  };

  const diagrams = {
    impulse: {
      title: "接触時間と台車 B の力積、二台の運動量", height: 356,
      min: 0, max: 20, step: 0.1, start: 10, end: 20,
      value: t => `${t.toFixed(1)} ms`,
      draw(t) {
        const x = 62 + 16*t, y = 183 - 14*Math.min(t, 20-t);
        const j = t <= 10 ? t*t/50 : 4 - (20-t)**2/50;
        const bar = (name, top, p, color) => `
          ${label(20, top+6, name, color, "start")}
          ${line(140, top, 140+44*p, top, color, 15)}
          ${label(400, top+6, p.toFixed(2), color, "end")}`;
        return `
          <polygon points="62,183 ${t > 10 ? "222,43" : ""} ${x},${y} ${x},183" fill="#b8e4dc"/>
          ${line(62,43,222,43,axis,1,"4 4")}
          ${line(62,113,382,113,rust,1.5,"5 5")}
          ${line(62,183,222,43,teal,3)}${line(222,43,382,183,teal,3)}
          ${line(62,183,394,183)}${line(62,28,62,183)}
          ${label(12,22,"力 (N)",axis,"start")}
          ${[0,200,400].map(f => label(51,189-.35*f,f,axis,"end")).join("")}
          ${[0,10,20].map(n => label(62+16*n,205,n)).join("")}
          ${label(307,205,"時間 (ms)")}
          ${label(403,25,`力積 ${j.toFixed(2)} N·s`,teal,"end")}
          ${line(x,y,x,183,blue,2)}${dot(x,y,blue)}
          ${label(20,239,"運動量 (kg·m/s)",axis,"start")}
          ${label(140,266,"0")}
          ${line(140,271,140,347,axis)}
          ${bar("A",282,3-j,blue)}${bar("B",310,j,teal)}${bar("合計",338,3,rust)}`;
      },
    },
    circle: {
      title: "等速円運動の速度と加速度", height: 265,
      min: 0, max: 360, step: 1, start: 45, end: 360,
      value: angle => `回転角 ${angle}°`,
      draw(angle) {
        const c = Math.cos(angle * Math.PI / 180), s = Math.sin(angle * Math.PI / 180);
        const x = 210 + 88*c, y = 132 - 88*s;
        return `
          <circle cx="210" cy="132" r="88" fill="none" stroke="#93adb8" stroke-width="2"/>
          ${line(210, 132, x, y, axis, 1.5, "4 4")}
          ${dot(210, 132, axis, 3)}
          ${arrow(x, y, -74*s, -74*c, teal)}
          ${arrow(x, y, -64*c, 64*s, rust)}
          ${dot(x, y, blue, 7)}
          ${label(47, 31, "速度 v", teal)}
          ${arrow(17, 48, 60, 0, teal)}
          ${label(364, 31, "加速度 a", rust)}
          ${arrow(334, 48, 60, 0, rust)}
          ${label(210, 255, "速さ一定", blue)}`;
      },
    },
    work: {
      title: "力の向きと仕事の符号", height: 345,
      min: 0, max: 180, step: 1, start: 45, end: 180, pauseAt: 90,
      value: angle => `θ = ${angle}°`,
      draw(angle) {
        const theta = angle * Math.PI / 180;
        const c = angle === 90 ? 0 : Math.cos(theta), s = Math.sin(theta);
        const dx = 100*c, dy = -100*s;
        const curve = Array.from({length: 181}, (_, i) =>
          `${62 + 1.7*i},${251 - 52*Math.cos(i*Math.PI/180)}`).join(" ");
        const x = 62 + 1.7*angle, y = 251 - 52*c;
        const sign = c > 0 ? "正" : c < 0 ? "負" : "ゼロ";
        return `
          ${line(81, 137, 358, 137, axis, 1.5, "4 5")}
          ${line(210+dx, 137+dy, 210+dx, 137, rust, 1.5, "4 4")}
          <path d="M246 137 A36 36 0 0 0 ${210+36*c} ${137-36*s}" stroke="${axis}" fill="none"/>
          ${arrow(210, 137, 157, 0, blue)}
          ${arrow(210, 137, dx, dy, rust)}
          ${dot(210, 137, axis)}
          ${label(210+dx, 123+dy, "F", rust)}
          ${label(354, 162, "dr", blue)}
          ${label(81, 33, "仕事は" + sign, teal)}
          ${label(210, 169, "cos θ = " + c.toFixed(2), teal)}
          ${line(62, 190, 62, 310)}
          ${line(62, 251, 390, 251)}
          ${label(62, 179, "cos θ", teal)}
          ${label(42, 205, "1")}${label(42, 257, "0")}${label(40, 309, "−1")}
          ${label(62, 333, "0°")}${label(215, 333, "90°")}${label(368, 333, "180°")}
          ${label(399, 257, "θ")}
          ${line(215, 193, 215, 309, axis, 1, "4 5")}
          <polyline points="${curve}" stroke="${teal}" stroke-width="3" fill="none"/>
          ${line(x, y, x, 310, rust, 1.5, "4 4")}
          ${dot(x, y, rust, 6)}`;
      },
    },
    tangent: {
      title: "高さのグラフの割線と接線", height: 272,
      min: 0, max: 2, step: 0.01, start: 2, end: 0,
      value: dt => `Δt = ${dt.toFixed(2)} s`,
      draw(dt) {
        const x = 140 + 100*dt, y = 64 + 40*dt + 20*dt*dt;
        const slope = (9.81 * (1 + dt/2)).toFixed(2);
        return `
          ${line(40, 26, 40, 235)}${line(40, 235, 384, 235)}
          ${label(23, 28, "y")}${label(394, 241, "t")}
          ${label(40, 259, "0")}${label(140, 259, "1")}${label(240, 259, "2")}${label(340, 259, "3")}
          ${line(140, 64, 140, 235, axis, 1, "4 4")}
          ${line(x, y, x, 235, axis, 1, "4 4")}
          <path d="M40 44 Q190 44 340 224" stroke="${blue}" stroke-width="3" fill="none"/>
          ${line(70, 36, 365, 154, teal, 3, "7 5")}
          ${line(95, 46-9*dt, 340, 144+40*dt, rust, 2.5)}
          ${dot(140, 64, blue)}${dot(x, y, rust)}
          ${label(401, 36, "接線の傾き  −9.81 m/s", teal, "end")}
          ${label(401, 66, dt ? `割線の傾き  −${slope} m/s` : "極限  −9.81 m/s", rust, "end")}`;
      },
    },
  };

  for (const panel of document.querySelectorAll("[data-diagram]")) {
    const d = diagrams[panel.dataset.diagram];
    panel.innerHTML = `
      <svg viewBox="0 0 420 ${d.height}" role="img" aria-label="${d.title}"></svg>
      <div><button type="button">再生</button>
        <input type="range" min="${d.min}" max="${d.max}" step="${d.step}"
          value="${d.start}" aria-label="${d.title}">
        <span></span>
      </div>`;
    const slider = panel.querySelector("input"), button = panel.querySelector("button");
    const svg = panel.querySelector("svg"), value = panel.querySelector("span");
    let frame = null;
    function draw() {
      const n = slider.valueAsNumber;
      value.textContent = d.value(n);
      slider.setAttribute("aria-valuetext", value.textContent);
      svg.innerHTML = d.draw(n);
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = null;
      button.textContent = "再生";
    }
    slider.addEventListener("input", () => { stop(); draw(); });
    button.addEventListener("click", () => {
      if (frame !== null) return stop();
      const start = slider.valueAsNumber === d.end ? d.min + d.max - d.end : slider.valueAsNumber;
      const begin = performance.now();
      const duration = 6500 * Math.abs(start - d.end) / (d.max - d.min);
      const pause = start < d.pauseAt ? duration * (d.pauseAt - start) / (d.end - start) : Infinity;
      button.textContent = "停止";
      function tick(now) {
        const elapsed = Math.max(0, now - begin);
        const held = Math.min(1000, Math.max(0, elapsed - pause));
        const fraction = Math.min(1, (elapsed - held) / duration);
        const previous = slider.value;
        slider.value = start + fraction * (d.end - start);
        if (previous !== slider.value) draw();
        if (fraction < 1) frame = requestAnimationFrame(tick);
        else stop();
      }
      frame = requestAnimationFrame(tick);
    });
    draw();
  }
})();
