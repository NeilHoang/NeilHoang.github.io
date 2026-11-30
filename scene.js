// Living system: a 3D network of services with data packets routing between them,
// over a silky flow-field of dust. Fixed behind the whole page; camera follows
// pointer and scroll. Pauses when the tab is hidden; static frame for reduced motion.
(() => {
  const canvas = document.getElementById("field");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const PALETTE = [[79, 124, 255], [56, 211, 238], [167, 139, 250]]; // blue, cyan, violet
  let w = 0, h = 0, dpr = 1, R = 0, small = false;
  let nodes = [], edges = [], adj = [], packets = [], dust;
  const pointer = { x: -9999, y: -9999, nx: 0, ny: 0, sx: 0, sy: 0, active: false };
  let scrollF = 0, scrollS = 0;
  let running = true, t0 = 0, last = 0;

  const rand = (a, b) => a + Math.random() * (b - a);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  // Soft glow sprites, one per palette colour (drawImage is much cheaper than gradients per frame)
  const sprites = PALETTE.map(([r, g, b]) => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.12, `rgba(${r},${g},${b},0.95)`);
    gr.addColorStop(0.35, `rgba(${r},${g},${b},0.28)`);
    gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    return c;
  });

  function build() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    small = w < 760;
    R = Math.min(w, h) * (small ? 0.42 : 0.38);

    // Nodes: a few clusters ("services") on and inside a flattened sphere
    const N = small ? 90 : 170;
    const clusters = Array.from({ length: 7 }, () => {
      const th = rand(0, Math.PI * 2), ph = Math.acos(rand(-1, 1)), r = rand(0.55, 0.95);
      return [Math.sin(ph) * Math.cos(th) * r, Math.cos(ph) * r * 0.75, Math.sin(ph) * Math.sin(th) * r];
    });
    nodes = [];
    for (let i = 0; i < N; i++) {
      let x, y, z;
      if (i < clusters.length) [x, y, z] = clusters[i];
      else if (Math.random() < 0.55) {
        const c = clusters[(Math.random() * clusters.length) | 0], s = 0.28;
        x = c[0] + rand(-s, s); y = c[1] + rand(-s, s); z = c[2] + rand(-s, s);
      } else {
        const th = rand(0, Math.PI * 2), ph = Math.acos(rand(-1, 1)), r = Math.cbrt(Math.random()) * 1.1;
        x = Math.sin(ph) * Math.cos(th) * r; y = Math.cos(ph) * r * 0.75; z = Math.sin(ph) * Math.sin(th) * r;
      }
      nodes.push({
        x, y, z, hub: i < clusters.length,
        size: i < clusters.length ? rand(2.6, 3.6) : rand(0.9, 2.0),
        col: i < clusters.length ? 0 : (Math.random() < 0.18 ? 1 : Math.random() < 0.1 ? 2 : 0),
        phase: rand(0, Math.PI * 2), flash: 0, born: rand(0, 0.7),
        sx: 0, sy: 0, sz: 0, sf: 1
      });
    }

    // Edges: k nearest neighbours, plus hubs wired to each other (the "backbone")
    const key = new Set();
    edges = []; adj = nodes.map(() => []);
    const link = (a, b) => {
      const k = a < b ? a + "-" + b : b + "-" + a;
      if (a === b || key.has(k)) return;
      key.add(k); adj[a].push(edges.length); adj[b].push(edges.length);
      edges.push({ a, b, born: rand(0.15, 1) });
    };
    nodes.forEach((n, i) => {
      const d = nodes.map((m, j) => [j, (m.x - n.x) ** 2 + (m.y - n.y) ** 2 + (m.z - n.z) ** 2]).sort((p, q) => p[1] - q[1]);
      const k = n.hub ? 6 : 2 + (Math.random() < 0.4 ? 1 : 0);
      for (let j = 1; j <= k; j++) link(i, d[j][0]);
    });
    for (let i = 0; i < clusters.length; i++) link(i, (i + 1) % clusters.length);

    // Packets doing a random walk across the graph
    const P = small ? 26 : 55;
    packets = Array.from({ length: P }, () => spawnPacket());

    // Dust in screen space, advected by a smooth flow field
    const D = small ? 500 : 1100;
    dust = new Float32Array(D * 3);
    for (let i = 0; i < D; i++) { dust[i * 3] = Math.random() * w; dust[i * 3 + 1] = Math.random() * h; dust[i * 3 + 2] = rand(0.2, 1); }
  }

  function spawnPacket(from) {
    const e = from != null && adj[from].length ? adj[from][(Math.random() * adj[from].length) | 0] : (Math.random() * edges.length) | 0;
    const ed = edges[e];
    const forward = from == null ? Math.random() < 0.5 : ed.a === from;
    return { e, forward, t: 0, speed: rand(0.35, 0.9), col: Math.random() < 0.7 ? 0 : Math.random() < 0.6 ? 1 : 2 };
  }

  // Camera
  let cyaw = 1, syaw = 0, cpit = 1, spit = 0, cx = 0, cy = 0, zoom = 1;
  function project(n) {
    const X = n.x * cyaw - n.z * syaw;
    let Z = n.x * syaw + n.z * cyaw;
    const Y = n.y * cpit - Z * spit; Z = n.y * spit + Z * cpit;
    const f = 3.4 / (3.4 + Z) * zoom;
    n.sx = cx + X * R * f; n.sy = cy + Y * R * f; n.sz = Z; n.sf = f;
  }

  // Cheap smooth flow field (sum of sines, curl-like swirl)
  function flow(x, y, t) {
    const a = Math.sin(x * 0.0021 + t * 0.00011) + Math.cos(y * 0.0027 - t * 0.00008);
    const b = Math.cos(x * 0.0017 - t * 0.00009) - Math.sin(y * 0.0023 + t * 0.00012);
    return [Math.cos(a * 1.7) * 0.25 + 0.06, Math.sin(b * 1.7) * 0.25 - 0.03];
  }

  function frame(now) {
    if (!t0) { t0 = now; last = now; }
    const t = reduce ? 6000 : now - t0;
    const dt = Math.min(50, now - last) / 1000; last = now;
    const intro = reduce ? 1 : easeOut(Math.min(1, t / 2200));

    // Smooth inputs
    pointer.sx += (pointer.nx - pointer.sx) * 0.04;
    pointer.sy += (pointer.ny - pointer.sy) * 0.04;
    const sTarget = Math.min(scrollY / Math.max(1, innerHeight), 3);
    scrollS += (sTarget - scrollS) * 0.08;
    scrollF = Math.min(1, scrollS);

    const yaw = t * 0.00006 + pointer.sx * 0.6 + scrollS * 0.9;
    const pit = 0.28 + pointer.sy * 0.35 - scrollS * 0.12;
    cyaw = Math.cos(yaw); syaw = Math.sin(yaw); cpit = Math.cos(pit); spit = Math.sin(pit);
    // On scroll the network drifts to the side so it frames the content instead of fighting it
    const side = small ? 0 : scrollF * w * 0.26;
    cx = w / 2 + side + pointer.sx * 18;
    cy = h * 0.47 - scrollF * h * 0.04 + pointer.sy * 12;
    zoom = 1 + scrollF * (small ? 0.1 : 0.22);
    const fade = 1 - scrollF * 0.5;

    ctx.clearRect(0, 0, w, h);

    // Ambient nebula behind the core
    const neb = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.6);
    neb.addColorStop(0, `rgba(79,124,255,${0.16 * intro * fade})`);
    neb.addColorStop(0.45, `rgba(99,102,241,${0.06 * intro * fade})`);
    neb.addColorStop(1, "rgba(9,9,11,0)");
    ctx.fillStyle = neb; ctx.fillRect(0, 0, w, h);

    // Dust layer (batched into one path)
    ctx.fillStyle = `rgba(160,185,255,${0.28 * fade})`;
    ctx.beginPath();
    for (let i = 0; i < dust.length; i += 3) {
      if (!reduce) {
        const [vx, vy] = flow(dust[i], dust[i + 1], t);
        dust[i] += vx * dust[i + 2] * 60 * dt; dust[i + 1] += vy * dust[i + 2] * 60 * dt;
        if (dust[i] > w) dust[i] -= w; else if (dust[i] < 0) dust[i] += w;
        if (dust[i + 1] > h) dust[i + 1] -= h; else if (dust[i + 1] < 0) dust[i + 1] += h;
      }
      const s = dust[i + 2] * 1.3;
      ctx.rect(dust[i], dust[i + 1], s, s);
    }
    ctx.fill();

    for (const n of nodes) project(n);

    // Pointer proximity (screen space)
    const px = pointer.x, py = pointer.y, pr = small ? 0 : 170;

    // Edges, depth-faded, drawn in 4 alpha buckets to keep draw calls low
    ctx.lineWidth = 1;
    const buckets = [[], [], [], []];
    for (const e of edges) {
      const a = nodes[e.a], b = nodes[e.b];
      const grow = Math.max(0, Math.min(1, (intro - e.born * 0.6) / 0.4));
      if (grow <= 0) continue;
      const depth = 1 - ((a.sz + b.sz) / 2 + 1.1) / 2.2;
      let alpha = (0.05 + depth * 0.22) * grow;
      if (pr && Math.hypot((a.sx + b.sx) / 2 - px, (a.sy + b.sy) / 2 - py) < pr) alpha += 0.18;
      const bi = Math.min(3, (alpha / 0.11) | 0);
      buckets[bi].push(a.sx, a.sy, a.sx + (b.sx - a.sx) * grow, a.sy + (b.sy - a.sy) * grow);
    }
    buckets.forEach((arr, i) => {
      if (!arr.length) return;
      ctx.strokeStyle = `rgba(120,155,255,${(0.06 + i * 0.1) * fade})`;
      ctx.beginPath();
      for (let k = 0; k < arr.length; k += 4) { ctx.moveTo(arr[k], arr[k + 1]); ctx.lineTo(arr[k + 2], arr[k + 3]); }
      ctx.stroke();
    });

    // Pointer links: connect the cursor to nearby nodes
    if (pr && pointer.active && scrollF < 0.9) {
      ctx.beginPath();
      for (const n of nodes) {
        const d = Math.hypot(n.sx - px, n.sy - py);
        if (d < pr * 0.8) { ctx.moveTo(px, py); ctx.lineTo(n.sx, n.sy); n.flash = Math.max(n.flash, 0.35 * (1 - d / (pr * 0.8))); }
      }
      ctx.strokeStyle = `rgba(56,211,238,${0.18 * fade})`;
      ctx.stroke();
    }

    ctx.globalCompositeOperation = "lighter";

    // Packets: bright head + fading trail along the edge
    if (intro > 0.6) {
      for (let i = 0; i < packets.length; i++) {
        const p = packets[i];
        if (!reduce) p.t += p.speed * dt;
        const e = edges[p.e];
        const A = nodes[p.forward ? e.a : e.b], B = nodes[p.forward ? e.b : e.a];
        if (p.t >= 1) {
          B.flash = 1;
          packets[i] = spawnPacket(p.forward ? e.b : e.a);
          continue;
        }
        const k = easeOut(p.t);
        const hx = A.sx + (B.sx - A.sx) * k, hy = A.sy + (B.sy - A.sy) * k;
        const tk = Math.max(0, k - 0.22);
        const tx = A.sx + (B.sx - A.sx) * tk, ty = A.sy + (B.sy - A.sy) * tk;
        const [r, g, b] = PALETTE[p.col];
        const grad = ctx.createLinearGradient(tx, ty, hx, hy);
        grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
        grad.addColorStop(1, `rgba(${r},${g},${b},${0.9 * fade})`);
        ctx.strokeStyle = grad; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
        const s = 7 * (A.sf + B.sf) / 2;
        ctx.globalAlpha = 0.9 * fade;
        ctx.drawImage(sprites[p.col], hx - s, hy - s, s * 2, s * 2);
        ctx.globalAlpha = 1;
      }
    }

    // Nodes: back to front, pulsing, flashing when a packet lands
    const order = nodes.slice().sort((a, b) => b.sz - a.sz);
    for (const n of order) {
      const appear = Math.max(0, Math.min(1, (intro - n.born * 0.5) / 0.5));
      if (appear <= 0) continue;
      n.flash *= reduce ? 0 : Math.pow(0.08, dt);
      const depth = 1 - (n.sz + 1.1) / 2.2;
      const pulse = 0.85 + 0.15 * Math.sin(t * 0.0018 + n.phase);
      const s = n.size * n.sf * (1 + n.flash * 1.6) * easeOut(appear);
      // Halo
      ctx.globalAlpha = Math.min(1, (0.25 + depth * 0.55) * pulse * fade + n.flash * 0.6);
      const hs = s * (n.hub ? 7 : 5);
      ctx.drawImage(sprites[n.flash > 0.3 ? 1 : n.col], n.sx - hs, n.sy - hs, hs * 2, hs * 2);
      // Core dot
      ctx.globalAlpha = Math.min(1, (0.5 + depth * 0.5) * fade + n.flash);
      ctx.fillStyle = "#e8eeff";
      ctx.beginPath(); ctx.arc(n.sx, n.sy, Math.max(0.6, s * 0.55), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    // Hub rings: slowly rotating dashed orbits around the backbone nodes
    if (!small) {
      ctx.setLineDash([2, 6]);
      ctx.lineWidth = 1;
      for (const n of nodes) {
        if (!n.hub) continue;
        const rr = 14 * n.sf;
        ctx.strokeStyle = `rgba(140,170,255,${0.35 * fade * intro})`;
        ctx.lineDashOffset = -t * 0.01;
        ctx.beginPath(); ctx.arc(n.sx, n.sy, rr, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    if (running && !reduce) requestAnimationFrame(frame);
  }

  function resume() { if (!running && !reduce) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  document.addEventListener("visibilitychange", () => { if (document.hidden) running = false; else resume(); });

  addEventListener("pointermove", (e) => {
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true;
    pointer.nx = e.clientX / innerWidth - 0.5; pointer.ny = e.clientY / innerHeight - 0.5;
  }, { passive: true });
  document.addEventListener("pointerleave", () => { pointer.active = false; pointer.x = pointer.y = -9999; });
  if (reduce) addEventListener("scroll", () => requestAnimationFrame(frame), { passive: true });

  let rz;
  addEventListener("resize", () => {
    clearTimeout(rz);
    rz = setTimeout(() => { build(); if (reduce) requestAnimationFrame(frame); }, 150);
  });

  build();
  requestAnimationFrame(frame);
})();
