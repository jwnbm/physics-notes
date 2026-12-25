(() => {
  function motion(degrees) {
    const swing = Math.cos(24 * degrees * Math.PI / 180);
    return {
      swing,
      outside: { floor: degrees, plane: 0 },
      rotating: { floor: 0, plane: -degrees },
    };
  }

  if (typeof module !== "undefined") module.exports = motion;
  if (typeof document === "undefined") return;

  const panel = document.getElementById("foucault");
  const ticks = Array.from({ length: 48 }, (_, i) =>
    `<path transform="rotate(${7.5*i})" d="M0 -111 v${i%4 ? 5 : 11}"
      stroke="${i%4 ? "#9ab8bc" : "#416c74"}" stroke-width="${i%4 ? 1 : 2}"/>`
  ).join("");

  function dial(id, title, description) {
    return `<div>
      <strong>${title}</strong>
      <svg viewBox="-132 -128 264 256" width="100%" role="img" aria-label="${description}">
        <radialGradient id="bob-${id}" cx="32%" cy="25%" r="78%">
          <stop stop-color="#ffe4ab"/><stop offset=".48" stop-color="#ef873d"/>
          <stop offset="1" stop-color="#a43d12"/>
        </radialGradient>
        <circle r="113" fill="#f4f9f9" stroke="#93adb8"/>
        <g class="floor">
          ${ticks}
          <circle r="95" fill="white" stroke="#d3e3e5"/>
          <path d="M-95 0 H95 M0 -95 V95" stroke="#68a59f" stroke-dasharray="4 4" stroke-width="2"/>
          <path d="M95 0 L112 -9 V9 Z" fill="#006f67"/>
        </g>
        <g class="plane">
          <path d="M-85 0 H85" stroke="#175e91" stroke-width="3" stroke-linecap="round"/>
          <circle r="4" fill="white" stroke="#175e91" stroke-width="2"/>
        </g>
        <circle class="bob" r="10" fill="url(#bob-${id})" stroke="#8d3615"/>
      </svg>
      <div class="angle" style="padding-bottom:.6rem"></div>
    </div>`;
  }

  panel.innerHTML = `
    <div class="playback">
      <button type="button">再生</button>
      <button type="button">リセット</button>
      <label>自転角 <input type="range" min="0" max="360" step="0.1" value="0"><span></span></label>
    </div>
    <div class="lab-plots">
      ${dial("outside", "外から見る（慣性系）", "振動面は水平のまま、床の三角印が反時計回りに動く。")}
      ${dial("rotating", "床と回る（回転系）", "床の三角印は右に固定され、振動面が時計回りに回る。")}
    </div>`;

  const [play, reset] = panel.querySelectorAll("button");
  const slider = panel.querySelector("input");
  const value = panel.querySelector("span");
  const views = Array.from(panel.querySelectorAll(".lab-plots > div"), view => ({
    floor: view.querySelector(".floor"),
    plane: view.querySelector(".plane"),
    bob: view.querySelector(".bob"),
    angle: view.querySelector(".angle"),
  }));

  function draw(degrees) {
    const { swing, outside, rotating } = motion(degrees);
    slider.value = degrees;
    value.textContent = degrees.toFixed(1) + "°";
    slider.setAttribute("aria-valuetext", value.textContent);
    [outside, rotating].forEach(({ floor, plane }, i) => {
      const view = views[i];
      view.floor.setAttribute("transform", `rotate(${-floor})`);
      view.plane.setAttribute("transform", `rotate(${-plane})`);
      view.bob.setAttribute("transform", `rotate(${-plane}) translate(${85*swing} 0)`);
      view.angle.textContent = i === 0
        ? `床 ↺ ${floor.toFixed(1)}°`
        : `振動面 ↻ ${(-plane).toFixed(1)}°`;
    });
  }

  let frame = null;
  function stop() {
    cancelAnimationFrame(frame);
    frame = null;
    play.textContent = "再生";
  }
  play.addEventListener("click", () => {
    if (frame !== null) return stop();
    const start = slider.valueAsNumber % 360;
    const begin = performance.now();
    play.textContent = "停止";
    function tick(now) {
      const degrees = Math.min(360, start + Math.max(0, now - begin) / 100);
      draw(degrees);
      if (degrees === 360) stop();
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  });
  slider.addEventListener("input", () => { stop(); draw(slider.valueAsNumber); });
  reset.addEventListener("click", () => { stop(); draw(0); });
  draw(0);
})();
