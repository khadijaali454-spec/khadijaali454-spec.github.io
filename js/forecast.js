/* =========================================================
   Hero chart: Monte Carlo demand forecast (vanilla JS, SVG)
   - 18 months of synthetic demand history (trend + seasonality + noise)
   - N simulated 12-month futures, drawn one by one
   - median forecast and P10–P90 band from the simulations
   - a stock-cover line the visitor moves; P(short) is the share of
     simulated futures whose demand exceeds that cover in any month
   ========================================================= */
(function () {
  "use strict";
  var svg = document.getElementById("fc-chart");
  if (!svg) return;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";

  svg.querySelectorAll(".draw").forEach(function (p) {
    try { p.style.setProperty("--len", Math.ceil(p.getTotalLength()) + 1); } catch (e) { /* ignore */ }
  });

  /* ---- geometry ---- */
  var X0 = 52, X1 = 488, Y0 = 418, Y1 = 128;      // plot box (Y0 bottom)
  var HIST = 18, H = 12, T = HIST + H;
  var VMIN = 40, VMAX = 230;
  var N = 70;                                     // simulated futures
  function sx(t) { return X0 + (X1 - X0) * t / (T - 1); }
  function sy(v) { return Y0 - (Y0 - Y1) * (v - VMIN) / (VMAX - VMIN); }
  function vy(y) { return VMIN + (Y0 - y) * (VMAX - VMIN) / (Y0 - Y1); }

  /* ---- seeded RNG + normal draws ---- */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function normal(r) { var u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  function mean(t) { return 104 + 1.15 * t + 19 * Math.sin(2 * Math.PI * (t - 2) / 12); }

  var hr = rng(20240517);
  var hist = [];
  for (var t = 0; t < HIST; t++) hist.push(mean(t) + 7 * normal(hr));

  /* ---- static layers: axes, history ---- */
  var axes = document.getElementById("fc-axes");
  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(n); return n;
  }
  el("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, "class": "fc-axis" }, axes);
  el("line", { x1: X0, y1: Y1 - 6, x2: X0, y2: Y0, "class": "fc-axis" }, axes);
  [[0, "−18m"], [6, "−12m"], [HIST - 1, "now"], [T - 1, "+12m"]].forEach(function (d) {
    el("text", { x: sx(d[0]), y: Y0 + 16, "class": "fc-tick", "text-anchor": "middle" }, axes).textContent = d[1];
  });
  [80, 140, 200].forEach(function (v) {
    el("text", { x: X0 - 6, y: sy(v) + 3, "class": "fc-tick", "text-anchor": "end" }, axes).textContent = v;
  });
  var now = document.getElementById("fc-now");
  now.setAttribute("x1", sx(HIST - 1)); now.setAttribute("x2", sx(HIST - 1));
  now.setAttribute("y1", Y1 - 6); now.setAttribute("y2", Y0);

  var hd = "";
  hist.forEach(function (v, i) { hd += (i ? "L" : "M") + sx(i).toFixed(1) + "," + sy(v).toFixed(1); });
  document.getElementById("fc-hist").setAttribute("d", hd);

  /* ---- simulation ---- */
  var pathsG = document.getElementById("fc-paths");
  var band = document.getElementById("fc-band");
  var med = document.getElementById("fc-median");
  var runsTxt = document.getElementById("fc-runs");
  var coverTxt = document.getElementById("fc-cover");
  var riskTxt = document.getElementById("fc-risk");
  var coverLn = document.getElementById("fc-cover-ln");
  var coverTag = document.getElementById("fc-cover-tag");
  var coverLbl = document.getElementById("fc-cover-txt");

  var sims = [], nodes = [], shown = 0, cover = 190, userSet = false;
  var seed = 7;

  function simulate() {
    var r = rng(seed++);
    sims = [];
    var last = hist[HIST - 1];
    for (var n = 0; n < N; n++) {
      var path = [last], e = last - mean(HIST - 1);
      var shock = 1 + 0.18 * normal(r);                        // scenario-level demand shift
      for (var h = 1; h <= H; h++) {
        e = 0.65 * e + 7.5 * normal(r);                         // AR(1) error
        path.push(Math.max(VMIN + 2, (mean(HIST - 1 + h)) * (1 + (shock - 1) * h / H) + e));
      }
      sims.push(path);
    }
  }

  function quantile(arr, q) {
    var s = arr.slice().sort(function (a, b) { return a - b; });
    var i = (s.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i);
    return s[lo] + (s[hi] - s[lo]) * (i - lo);
  }

  function pathD(p) {
    var d = "";
    p.forEach(function (v, h) { d += (h ? "L" : "M") + sx(HIST - 1 + h).toFixed(1) + "," + sy(v).toFixed(1); });
    return d;
  }

  function drawBand(count) {
    if (count < 5) { band.setAttribute("d", ""); med.setAttribute("d", ""); return; }
    var use = sims.slice(0, count), top = "", bot = "", md = "";
    for (var h = 0; h <= H; h++) {
      var col = use.map(function (p) { return p[h]; });
      var x = sx(HIST - 1 + h).toFixed(1);
      top += (h ? "L" : "M") + x + "," + sy(quantile(col, 0.9)).toFixed(1);
      bot = "L" + x + "," + sy(quantile(col, 0.1)).toFixed(1) + bot;
      md += (h ? "L" : "M") + x + "," + sy(quantile(col, 0.5)).toFixed(1);
    }
    band.setAttribute("d", top + bot + "Z");
    med.setAttribute("d", md);
  }

  function pad(s, n) { s = String(s); while (s.length < n) s = " " + s; return s; }

  function updateCover() {
    var y = sy(cover);
    coverLn.setAttribute("x1", sx(HIST - 1)); coverLn.setAttribute("x2", X1);
    coverLn.setAttribute("y1", y); coverLn.setAttribute("y2", y);
    coverTag.setAttribute("x", X1 - 86); coverTag.setAttribute("y", y - 24);
    coverLbl.setAttribute("x", X1 - 80); coverLbl.setAttribute("y", y - 10);
    coverLbl.textContent = "cover " + Math.round(cover);
    var over = 0;
    for (var n = 0; n < shown; n++) {
      var hit = sims[n].some(function (v, h) { return h > 0 && v > cover; });
      if (hit) over++;
      if (nodes[n]) nodes[n].classList.toggle("is-over", hit);
    }
    runsTxt.textContent = "runs     =" + pad(shown, 5);
    coverTxt.textContent = "cover    =" + pad(Math.round(cover), 5) + " units";
    riskTxt.textContent = "P(short) =" + pad(shown ? Math.round(100 * over / shown) : 0, 5) + " %";
  }

  function reset() {
    simulate();
    nodes.forEach(function (n) { n.remove(); });
    nodes = []; shown = 0;
    if (!userSet) {
      var peaks = sims.map(function (p) { return Math.max.apply(null, p.slice(1)); });
      cover = quantile(peaks, 0.85);                            // default: ~85% service level
    }
    drawBand(0); updateCover();
  }

  function addRun() {
    if (shown >= N) return false;
    nodes.push(el("path", { d: pathD(sims[shown]), "class": "fc-path" }, pathsG));
    shown++;
    drawBand(shown); updateCover();
    return true;
  }

  /* ---- interaction: vertical pointer position sets stock cover ---- */
  function setFromEvent(e) {
    var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    var m = svg.getScreenCTM(); if (!m) return;
    var p = pt.matrixTransform(m.inverse());
    if (p.x < X0 - 10 || p.y < Y1 - 30 || p.y > Y0 + 10) return;
    cover = Math.max(VMIN + 10, Math.min(VMAX - 4, vy(p.y)));
    userSet = true;
    updateCover();
  }
  svg.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse" || e.buttons) setFromEvent(e); });
  svg.addEventListener("pointerdown", setFromEvent);

  /* ---- animation loop ---- */
  reset();
  if (reduceMotion) { while (addRun()) {} return; }

  var visible = true, timer = null;
  function tick() {
    timer = null;
    if (!visible || document.hidden) return;
    if (addRun()) { timer = setTimeout(tick, 70); }
    else { timer = setTimeout(function () { reset(); tick(); }, 6500); }
  }
  function kick() { if (!timer && visible && !document.hidden) tick(); }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; kick(); }).observe(svg);
  }
  document.addEventListener("visibilitychange", kick);
  setTimeout(kick, 900);
})();
