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

})();
