(() => {
  const S = window.SITE;
  const params = new URLSearchParams(location.search);
  const browserLang = (navigator.language || "").toLowerCase().startsWith("vi") ? "vi" : "en";
  let lang = params.get("lang") || localStorage.getItem("lang") || browserLang;
  if (lang !== "vi") lang = "en";

  const t = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v[lang] ?? v.en : v ?? "");
  const now = () => t(S.ui.now);
  const period = (p) => p.replace("@now", now());
  const chips = (arr) => `<ul class="chips">${arr.map((s) => `<li>${s}</li>`).join("")}</ul>`;

  function project(p) {
    return `
      <article class="proj reveal">
        <div class="proj-top">
          <h4>${t(p.name)}${p.meta ? ` <span class="meta">· ${t(p.meta)}</span>` : ""}</h4>
          <span class="date">${period(p.period)}</span>
        </div>
        <p class="desc">${t(p.desc)}</p>
        ${chips(p.stack)}
        ${p.bullets ? `<ul class="bullets">${p.bullets.map((b) => `<li>${t(b)}</li>`).join("")}</ul>` : ""}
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
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((el) => el.classList.add("in"));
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

  // Topbar shadow once scrolled
  const bar = document.querySelector(".topbar");
  const onScroll = () => bar.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  render();

  // ---- Hero particle field: a slowly rotating point globe with an orbiting ring ----
  const canvas = document.getElementById("field");
  const ctx = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w, h, dpr, pts = [], ring = [], mx = 0, my = 0;

  function build() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = w < 700 ? 1100 : 2200;
    pts = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
      const jitter = 1 + (Math.random() - 0.5) * 0.08;
      pts.push([Math.cos(th) * r * jitter, y * jitter, Math.sin(th) * r * jitter]);
    }
    ring = [];
    for (let i = 0; i < 900; i++) {
      const a = Math.random() * Math.PI * 2, rr = 1.45 + (Math.random() - 0.5) * 0.25;
      ring.push([Math.cos(a) * rr, (Math.random() - 0.5) * 0.06, Math.sin(a) * rr]);
    }
  }

  function project3(p, ay, ax, R, cx, cy) {
    let [x, y, z] = p;
    let c = Math.cos(ay), s = Math.sin(ay);
    [x, z] = [x * c - z * s, x * s + z * c];
    c = Math.cos(ax); s = Math.sin(ax);
    [y, z] = [y * c - z * s, y * s + z * c];
    const f = 3 / (3 + z);
    return [cx + x * R * f, cy + y * R * f, z, f];
  }

  function frame(time) {
    const tt = reduce ? 0 : time * 0.00012;
    ctx.clearRect(0, 0, w, h);
    const R = Math.min(w, h) * 0.3, cx = w / 2 + mx * 14, cy = h * 0.46 + my * 10;
    const draw = (arr, ay, ax, base) => {
      for (const p of arr) {
        const [x, y, z, f] = project3(p, ay, ax, R, cx, cy);
        const a = Math.max(0.14, (1 - z) * 0.8) * base;
        ctx.fillStyle = `rgba(${z < 0 ? "140,175,255" : "79,124,255"},${a})`;
        const s = 1.8 * f;
        ctx.fillRect(x, y, s, s);
      }
    };
    draw(pts, tt * 2 + mx * 0.3, 0.35 + my * 0.2, 1);
    draw(ring, -tt * 3, 1.15, 0.8);
    if (!reduce) requestAnimationFrame(frame);
  }

  addEventListener("pointermove", (e) => {
    mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5;
  }, { passive: true });
  addEventListener("resize", () => { build(); if (reduce) frame(0); });
  build();
  requestAnimationFrame(frame);
})();
