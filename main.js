(() => {
  const S = window.SITE;
  const params = new URLSearchParams(location.search);
  const browserLang = (navigator.language || "").toLowerCase().startsWith("vi") ? "vi" : "en";
  let lang = params.get("lang") || localStorage.getItem("lang") || browserLang;
  if (lang !== "vi") lang = "en";

  const t = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v[lang] ?? v.en : v ?? "");
  const now = () => t(S.ui.now);
  const period = (p) => p.replace("@now", now());
  const chips = (arr) => `<ul class="chips">${arr.map((s, i) => `<li style="--i:${i}">${s}</li>`).join("")}</ul>`;

  function project(p) {
    return `
      <article class="proj reveal">
        <div class="proj-top">
          <h4>${t(p.name)}${p.meta ? ` <span class="meta">· ${t(p.meta)}</span>` : ""}</h4>
          <span class="date">${period(p.period)}</span>
        </div>
        <p class="desc">${t(p.desc)}</p>
        ${chips(p.stack)}
        ${p.bullets ? `<ul class="bullets">${p.bullets.map((b, i) => `<li style="--i:${i}">${t(b)}</li>`).join("")}</ul>` : ""}
      </article>`;
  }

  function render() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const v = S.ui[el.dataset.i18n];
      if (v) el.innerHTML = t(v);
    });
    document.getElementById("lang-toggle").textContent = t(S.ui["lang.switch"]);

    document.getElementById("experience-list").innerHTML = S.experience.map((c) => `
      <div class="company">
        <div class="company-head reveal">
          <div>
            <h3>${t(c.company)}</h3>
            <p class="role">${t(c.role)}</p>
          </div>
          <span class="date accent-date">${period(c.period)}</span>
        </div>
        <div class="timeline">${c.projects.map(project).join("")}</div>
      </div>`).join("");

    document.getElementById("projects-list").innerHTML = S.projects.map((p) => `
      <article class="card reveal">
        <div class="proj-top">
          <h4>${t(p.name)}${p.meta ? ` <span class="meta">· ${t(p.meta)}</span>` : ""}</h4>
          <span class="date">${period(p.period)}</span>
        </div>
        <p class="desc">${t(p.desc)}</p>
        ${chips(p.stack)}
      </article>`).join("");

    document.getElementById("skills-list").innerHTML = S.skills.map((g) => `
      <div class="skill-row reveal">
        <h3>${t(g.group)}</h3>
        ${chips(g.items)}
      </div>`).join("");

    document.getElementById("education-list").innerHTML = S.education.map((e) => `
      <article class="card reveal">
        <div class="proj-top"><h4>${t(e.school)}</h4><span class="date">${period(e.period)}</span></div>
        <p class="desc">${t(e.detail)}</p>
      </article>`).join("");

    observeReveal();
  }

  // Reveal-on-scroll
  let io;
  function observeReveal() {
    if (io) io.disconnect();
    const els = document.querySelectorAll(".reveal, .sec-head");
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((el) => el.classList.add("in"));
      document.querySelectorAll(".proj").forEach((el) => el.classList.add("in"));
      return;
    }
    io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach((el) => io.observe(el));
  }

  document.getElementById("lang-toggle").addEventListener("click", () => {
    lang = lang === "en" ? "vi" : "en";
    localStorage.setItem("lang", lang);
    render();
  });
  document.getElementById("year").textContent = new Date().getFullYear();

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bar = document.querySelector(".topbar");
  const navLinks = [...document.querySelectorAll(".links a")];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href")));

  // Scroll-driven UI: topbar state, active nav item, scroll progress, timeline line drawing
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const y = scrollY, vh = innerHeight;
      bar.classList.toggle("scrolled", y > 8);
      const max = document.documentElement.scrollHeight - vh;
      document.documentElement.style.setProperty("--progress", max > 0 ? (y / max).toFixed(4) : 0);
      let active = -1;
      sections.forEach((sec, i) => { if (sec && sec.getBoundingClientRect().top < vh * 0.4) active = i; });
      navLinks.forEach((a, i) => a.classList.toggle("active", i === active));
      document.querySelectorAll(".timeline").forEach((tl) => {
        const r = tl.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh * 0.75 - r.top) / r.height));
        tl.style.setProperty("--line", p.toFixed(4));
      });
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll, { passive: true });

  // Pointer spotlight on cards (hover-capable pointers only)
  if (matchMedia("(hover: hover)").matches) {
    document.addEventListener("pointermove", (e) => {
      const card = e.target.closest && e.target.closest(".card, .proj");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  render();
  onScroll();
  requestAnimationFrame(() => document.body.classList.add("loaded"));

  // ---- Hero scene: glowing particle globe, wireframe core, orbit bands, perspective grid ----
  const canvas = document.getElementById("field");
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, dpr = 1, R = 0;
  let globe, bands, sparks, poly, edges;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let running = true, start = 0;

  // Pre-rendered glow sprite: drawing images is far cheaper than per-particle gradients
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 32;
  {
    const g = sprite.getContext("2d"), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, "rgba(220,232,255,1)");
    gr.addColorStop(0.18, "rgba(120,160,255,0.85)");
    gr.addColorStop(0.5, "rgba(79,124,255,0.22)");
    gr.addColorStop(1, "rgba(79,124,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  }

  const rand = (a, b) => a + Math.random() * (b - a);

  function build() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = Math.min(w, h) * (w < 700 ? 0.34 : 0.3);
    const small = w < 700;

    // Globe: fibonacci sphere with clustered noise so it reads as a cloud, not a lattice.
    // Each point stores home position + a scattered start position for the intro.
    const n = small ? 1400 : 2600;
    globe = new Float32Array(n * 8);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
      const k = 1 + (Math.random() ** 3) * 0.22 * (Math.random() < 0.5 ? -1 : 1);
      const o = i * 8;
      globe[o] = Math.cos(th) * r * k; globe[o + 1] = y * k; globe[o + 2] = Math.sin(th) * r * k;
      const a = rand(0, Math.PI * 2), d = rand(2.2, 4.5);
      globe[o + 3] = Math.cos(a) * d; globe[o + 4] = rand(-2, 2); globe[o + 5] = Math.sin(a) * d;
      globe[o + 6] = rand(0.5, 1.6);              // size
      globe[o + 7] = rand(0, Math.PI * 2);        // twinkle phase
    }

    // Orbit bands: tilted rings with a slight spiral, each spinning at its own speed
    const bandDefs = [
      { r: 1.55, tilt: 1.2, roll: 0.25, speed: 0.55, count: small ? 500 : 950, spread: 0.12 },
      { r: 1.9, tilt: 1.42, roll: -0.5, speed: -0.32, count: small ? 380 : 750, spread: 0.18 },
      { r: 1.3, tilt: 0.55, roll: 0.9, speed: 0.8, count: small ? 260 : 480, spread: 0.08 }
    ];
    bands = bandDefs.map((b) => {
      const arr = new Float32Array(b.count * 4);
      for (let i = 0; i < b.count; i++) {
        const a = rand(0, Math.PI * 2);
        const rr = b.r + (Math.random() - 0.5) * b.spread + Math.sin(a * 3) * 0.04;
        arr[i * 4] = a; arr[i * 4 + 1] = rr; arr[i * 4 + 2] = (Math.random() - 0.5) * 0.05; arr[i * 4 + 3] = rand(0.4, 1.3);
      }
      return { ...b, arr };
    });

    // Ambient sparks drifting through the whole hero
    const sc = small ? 60 : 140;
    sparks = new Float32Array(sc * 4);
    for (let i = 0; i < sc; i++) {
      sparks[i * 4] = Math.random(); sparks[i * 4 + 1] = Math.random();
      sparks[i * 4 + 2] = rand(0.004, 0.018); sparks[i * 4 + 3] = rand(0.3, 1);
    }

    // Icosahedron core
    const t = (1 + Math.sqrt(5)) / 2;
    poly = [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]]
      .map(([x, y, z]) => { const l = Math.hypot(x, y, z); return [x / l * 0.55, y / l * 0.55, z / l * 0.55]; });
    edges = [];
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) {
      const d = Math.hypot(poly[i][0] - poly[j][0], poly[i][1] - poly[j][1], poly[i][2] - poly[j][2]);
      if (d < 0.6) edges.push([i, j]);
    }
  }

  // Rotate (yaw, pitch, roll) then perspective-project. Writes into out[] to avoid allocation.
  const out = [0, 0, 0, 0];
  function proj(x, y, z, cy_, sy, cp, sp, cx, cyy) {
    let X = x * cy_ - z * sy, Z = x * sy + z * cy_;
    let Y = y * cp - Z * sp; Z = y * sp + Z * cp;
    const f = 3.2 / (3.2 + Z);
    out[0] = cx + X * R * f; out[1] = cyy + Y * R * f; out[2] = Z; out[3] = f;
    return out;
  }

  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  function drawGrid(time) {
    const horizon = h * 0.72, rows = 14, cols = 22, speed = (time * 0.00004) % 1;
    ctx.save();
    ctx.strokeStyle = "rgba(79,124,255,0.10)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < rows; i++) {
      const t = (i + speed) / rows, y = horizon + (h - horizon) * t * t;
      ctx.moveTo(0, y); ctx.lineTo(w, y);
    }
    for (let i = -cols; i <= cols; i++) {
      const x0 = w / 2 + i * (w / cols) * 0.18, x1 = w / 2 + i * (w / cols) * 1.6;
      ctx.moveTo(x0, horizon); ctx.lineTo(x1, h);
    }
    ctx.stroke();
    const fade = ctx.createLinearGradient(0, horizon, 0, horizon + 80);
    fade.addColorStop(0, "rgba(9,9,11,1)"); fade.addColorStop(1, "rgba(9,9,11,0)");
    ctx.fillStyle = fade; ctx.fillRect(0, horizon - 1, w, 82);
    ctx.restore();
  }

  function frame(now) {
    if (!start) start = now;
    const time = reduce ? 9000 : now - start;
    const intro = reduce ? 1 : easeOut(Math.min(1, time / 1800));
    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;

    ctx.clearRect(0, 0, w, h);
    drawGrid(time);

    const cx = w / 2 + mouse.x * 24, cy = h * 0.47 + mouse.y * 16;
    const yaw = time * 0.00018 + mouse.x * 0.5, pitch = 0.32 + mouse.y * 0.3;
    const cY = Math.cos(yaw), sY = Math.sin(yaw), cP = Math.cos(pitch), sP = Math.sin(pitch);

    // Core glow
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.25);
    glow.addColorStop(0, `rgba(79,124,255,${0.22 * intro})`);
    glow.addColorStop(0.5, `rgba(79,124,255,${0.07 * intro})`);
    glow.addColorStop(1, "rgba(79,124,255,0)");
    ctx.fillStyle = glow; ctx.fillRect(cx - R * 1.3, cy - R * 1.3, R * 2.6, R * 2.6);

    ctx.globalCompositeOperation = "lighter";

    // Wireframe core, rotating against the globe
    const py = -time * 0.0004, cpy = Math.cos(py), spy = Math.sin(py);
    const pts2 = poly.map(([x, y, z]) => { const p = proj(x, y, z, cpy, spy, Math.cos(0.5 + py * 0.6), Math.sin(0.5 + py * 0.6), cx, cy); return [p[0], p[1], p[2]]; });
    ctx.lineWidth = 1;
    for (const [a, b] of edges) {
      const z = (pts2[a][2] + pts2[b][2]) / 2;
      ctx.strokeStyle = `rgba(120,160,255,${(0.22 - z * 0.12) * intro})`;
      ctx.beginPath(); ctx.moveTo(pts2[a][0], pts2[a][1]); ctx.lineTo(pts2[b][0], pts2[b][1]); ctx.stroke();
    }

    // Globe particles (converge from scattered start during intro)
    for (let i = 0; i < globe.length; i += 8) {
      const x = globe[i + 3] + (globe[i] - globe[i + 3]) * intro;
      const y = globe[i + 4] + (globe[i + 1] - globe[i + 4]) * intro;
      const z = globe[i + 5] + (globe[i + 2] - globe[i + 5]) * intro;
      const p = proj(x, y, z, cY, sY, cP, sP, cx, cy);
      const depth = 0.25 + (1 - p[2]) * 0.45;
      const tw = 0.75 + 0.25 * Math.sin(time * 0.002 + globe[i + 7]);
      const s = globe[i + 6] * p[3] * 3.2;
      ctx.globalAlpha = Math.min(1, depth * tw);
      ctx.drawImage(sprite, p[0] - s, p[1] - s, s * 2, s * 2);
    }

    // Orbit bands
    for (const b of bands) {
      const ct = Math.cos(b.tilt), st = Math.sin(b.tilt), cr = Math.cos(b.roll), sr = Math.sin(b.roll);
      const spin = time * 0.0003 * b.speed;
      for (let i = 0; i < b.arr.length; i += 4) {
        const a = b.arr[i] + spin, rr = b.arr[i + 1] * (0.6 + 0.4 * intro);
        let x = Math.cos(a) * rr, y = b.arr[i + 2], z = Math.sin(a) * rr;
        let y2 = y * ct - z * st, z2 = y * st + z * ct;           // tilt
        let x2 = x * cr - y2 * sr; y2 = x * sr + y2 * cr;         // roll
        const p = proj(x2, y2, z2, Math.cos(yaw * 0.3), Math.sin(yaw * 0.3), cP, sP, cx, cy);
        const s = b.arr[i + 3] * p[3] * 2.6;
        ctx.globalAlpha = Math.max(0.08, (0.55 - p[2] * 0.35)) * intro;
        ctx.drawImage(sprite, p[0] - s, p[1] - s, s * 2, s * 2);
      }
    }

    // Ambient sparks rising slowly
    for (let i = 0; i < sparks.length; i += 4) {
      const yy = ((sparks[i + 1] - time * 0.00001 * sparks[i + 2] * 60) % 1 + 1) % 1;
      const s = sparks[i + 3] * 2.2;
      ctx.globalAlpha = 0.35 * sparks[i + 3] * intro;
      ctx.drawImage(sprite, sparks[i] * w - s, yy * h - s, s * 2, s * 2);
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    if (running && !reduce) requestAnimationFrame(frame);
  }

  function resume() { if (!running && !reduce) { running = true; requestAnimationFrame(frame); } }
  // Pause when the hero is off screen or the tab is hidden
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !document.hidden) resume(); else running = false; })
    .observe(canvas);
  document.addEventListener("visibilitychange", () => { if (document.hidden) running = false; else resume(); });

  addEventListener("pointermove", (e) => {
    mouse.tx = e.clientX / innerWidth - 0.5; mouse.ty = e.clientY / innerHeight - 0.5;
  }, { passive: true });
  let rz;
  addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { build(); if (reduce) frame(performance.now()); }, 120); });

  build();
  requestAnimationFrame(frame);
})();
