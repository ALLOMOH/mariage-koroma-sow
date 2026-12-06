/* Koroma Mandjou & Sow Awa · Invitation au mariage */
(() => {
  "use strict";

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;

  const intro = $("#intro");
  const envelope = $("#envelope");
  const invite = $("#invite");
  const music = $("#music");
  const musicBtn = $("#musicBtn");
  const toastEl = $("#toast");

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  /* =========================================================
     Le ciel : cœurs et fleurs qui montent de gauche à droite.
     Les cœurs suivent la souris (ou le doigt), les fleurs la fuient.
     ========================================================= */
  const canvas = $("#sky");
  const ctx = canvas.getContext("2d");
  const HEART = new Path2D("M12 21.2s-7.6-4.6-9.7-9.3C.8 8.5 3 4.4 6.7 4.4c2.1 0 3.6 1.2 4.4 2.7.2.3.5.3.7 0 .8-1.5 2.3-2.7 4.4-2.7 3.7 0 5.9 4.1 4.4 7.5-2.1 4.7-8.6 9.3-8.6 9.3z");
  const HEART_COLORS = ["#e0b04e", "#f6dc8c", "#e8a0a8", "#fff6e3", "#d4574e", "#f2c36b"];
  const FLOWER_COLORS = ["#fff6e3", "#f6dc8c", "#f4c6cc", "#ffffff", "#f0d9a8"];
  let W = 0, H = 0, DPR = 1;
  const parts = [];
  const pointer = { x: -9999, y: -9999, active: false, lastEmit: 0, lx: 0, ly: 0 };

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
  }
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  function makeParticle(p, fromStart) {
    const r = Math.random();
    p.type = r < 0.55 ? "heart" : r < 0.8 ? "flower" : "petal";
    p.size = p.type === "heart" ? rand(9, 24) : p.type === "flower" ? rand(10, 20) : rand(7, 13);
    p.depth = p.size / 24; // les plus gros vont plus vite : effet de profondeur
    p.color = p.type === "heart" ? pick(HEART_COLORS) : pick(FLOWER_COLORS);
    p.alpha = rand(0.45, 0.9);
    p.vx = rand(0.25, 0.85) * (0.6 + p.depth);
    p.vy = -rand(0.35, 1.0) * (0.6 + p.depth);
    p.fx = 0; p.fy = 0;
    p.rot = rand(-0.5, 0.5);
    p.vr = rand(-0.012, 0.012);
    p.ph = rand(0, Math.PI * 2);
    p.w = rand(0.008, 0.02);
    p.amp = rand(0.3, 1.1);
    p.life = Infinity;
    p.age = 0;
    if (fromStart) {
      p.x = rand(-0.1 * W, W);
      p.y = rand(0, H);
    } else if (Math.random() < 0.6) {
      p.x = rand(-0.25 * W, W * 0.85); // depuis le bas
      p.y = H + rand(20, 80);
    } else {
      p.x = -rand(20, 60); // depuis la gauche
      p.y = rand(H * 0.25, H);
    }
    return p;
  }
  function spawnBurst(x, y, n, spread) {
    for (let i = 0; i < n; i++) {
      const p = makeParticle({}, false);
      if (i % 3 !== 2) { p.type = "heart"; p.color = pick(HEART_COLORS); p.size = rand(10, 26); }
      const a = rand(0, Math.PI * 2), s = rand(1.5, spread);
      p.x = x; p.y = y;
      p.fx = Math.cos(a) * s; p.fy = Math.sin(a) * s - 1.5;
      p.life = rand(110, 190);
      p.alpha = rand(0.75, 1);
      parts.push(p);
    }
  }
  function emitTrail(x, y) {
    const p = makeParticle({}, false);
    p.type = "heart";
    p.color = pick(HEART_COLORS);
    p.size = rand(7, 14);
    p.x = x + rand(-6, 6); p.y = y + rand(-6, 6);
    p.vx = rand(-0.2, 0.4); p.vy = -rand(0.8, 1.6);
    p.life = rand(50, 90);
    p.alpha = rand(0.7, 1);
    parts.push(p);
  }

  function drawHeart(p) {
    const s = p.size / 24;
    ctx.scale(s, s);
    ctx.translate(-12, -12.5);
    ctx.fillStyle = p.color;
    ctx.fill(HEART);
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.beginPath();
    ctx.ellipse(7.5, 8.5, 2.2, 1.3, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  function drawFlower(p) {
    const r = p.size / 2;
    ctx.fillStyle = p.color;
    for (let i = 0; i < 5; i++) {
      ctx.rotate((Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.55, r * 0.34, r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#e0b04e";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
  }
  function drawPetal(p) {
    const r = p.size / 2;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.5, r, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  let ambientTarget = 0;
  function setAmbient(n) {
    ambientTarget = n;
    let ambient = parts.filter((p) => p.life === Infinity).length;
    while (ambient < n) { parts.push(makeParticle({}, true)); ambient++; }
  }

  let last = performance.now(), running = false;
  function frame(now) {
    const dt = Math.min((now - last) / 16.67, 3);
    last = now;
    const t = now * 0.001;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    let ambientCount = 0;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age += dt;

      // interaction avec le pointeur
      if (pointer.active) {
        const dx = p.x - pointer.x, dy = p.y - pointer.y;
        const d = Math.hypot(dx, dy) || 1;
        if (p.type === "heart") {
          const R = 230;
          if (d < R && d > 46) { // attirés, ils tournent autour du curseur
            const k = (1 - d / R) * 0.09;
            p.fx += (-dx / d) * k * dt + (-dy / d) * k * 0.9 * dt;
            p.fy += (-dy / d) * k * dt + (dx / d) * k * 0.9 * dt;
          } else if (d <= 46) {
            p.fx += (dx / d) * 0.25 * dt;
            p.fy += (dy / d) * 0.25 * dt;
          }
        } else {
          const R = 150;
          if (d < R) { // les fleurs s'enfuient
            const k = Math.pow(1 - d / R, 2) * 2.4;
            p.fx += (dx / d) * k * dt;
            p.fy += (dy / d) * k * dt;
            p.vr += (Math.random() - 0.5) * 0.02;
          }
        }
      }
      const damp = Math.pow(0.95, dt);
      p.fx *= damp; p.fy *= damp;
      p.vr *= Math.pow(0.995, dt);

      p.x += (p.vx + Math.sin(t * 60 * p.w + p.ph) * p.amp + p.fx) * dt;
      p.y += (p.vy + p.fy) * dt;
      p.rot += (p.vr + Math.sin(t + p.ph) * 0.004) * dt;

      let a = p.alpha;
      if (p.life !== Infinity) {
        const k = p.age / p.life;
        if (k >= 1) { parts.splice(i, 1); continue; }
        a *= k < 0.15 ? k / 0.15 : 1 - Math.max(0, (k - 0.6) / 0.4);
      } else {
        ambientCount++;
        if (p.y < -40 || p.x > W + 40 || p.x < -0.4 * W) {
          if (ambientCount > ambientTarget) { parts.splice(i, 1); ambientCount--; continue; }
          makeParticle(p, false);
        }
        // apparition douce en bas, disparition en haut
        a *= Math.min(1, (H + 40 - p.y) / 120) * Math.min(1, (p.y + 40) / 140);
      }
      if (a <= 0.01) continue;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, a));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.type === "heart") drawHeart(p);
      else if (p.type === "flower") drawFlower(p);
      else drawPetal(p);
      ctx.restore();
    }
    if (running) requestAnimationFrame(frame);
  }
  function startSky() {
    if (running || reduceMotion) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) running = false; else startSky();
  });

  resize();
  window.addEventListener("resize", () => {
    resize();
    setAmbient(W < 600 ? 26 : 46);
  });
  if (!reduceMotion) {
    setAmbient(W < 600 ? 26 : 46);
    startSky();
  }

  // Pointeur : souris ou doigt
  const glow = $("#glow");
  let gx = -500, gy = -500;
  function onMove(e) {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
    const now = performance.now();
    const moved = Math.hypot(pointer.x - pointer.lx, pointer.y - pointer.ly);
    if (!reduceMotion && moved > 16 && now - pointer.lastEmit > 45) {
      emitTrail(pointer.x, pointer.y);
      pointer.lastEmit = now;
      pointer.lx = pointer.x; pointer.ly = pointer.y;
    }
    if (finePointer) glow.classList.add("is-on");
  }
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", (e) => {
    onMove(e);
    if (reduceMotion) return;
    if (e.target.closest("a, button, .envelope")) return;
    spawnBurst(e.clientX, e.clientY, 12, 4);
  }, { passive: true });
  const leave = () => { pointer.active = false; glow.classList.remove("is-on"); };
  document.addEventListener("pointerleave", leave);
  window.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") setTimeout(leave, 600); }, { passive: true });
  window.addEventListener("blur", leave);
  if (finePointer && !reduceMotion) {
    (function follow() {
      gx += (pointer.x - gx) * 0.12;
      gy += (pointer.y - gy) * 0.12;
      glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      requestAnimationFrame(follow);
    })();
  }

  /* ---------- Apparitions au défilement ---------- */
  function startReveal() {
    const groups = new Map();
    $$(".r").forEach((el) => {
      const parent = el.closest("section") || document.body;
      const list = groups.get(parent) || [];
      el.style.setProperty("--d", `${Math.min(list.length * 0.1, 0.6)}s`);
      list.push(el);
      groups.set(parent, list);
    });
    $$(".event").forEach((el) => el.style.setProperty("--d", "0s"));
    if (!("IntersectionObserver" in window)) { $$(".r").forEach((el) => el.classList.add("is-in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    $$(".r").forEach((el) => io.observe(el));
  }

  /* ---------- Défilement : barre de progression et fil du programme ---------- */
  const progress = $("#progress");
  const timeline = $("#timeline");
  const fill = $("#timelineFill");
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
      const r = timeline.getBoundingClientRect();
      const k = (window.innerHeight * 0.7 - r.top) / r.height;
      fill.style.transform = `scaleY(${Math.max(0, Math.min(1, k))})`;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Ouverture de l'enveloppe ---------- */
  function showInvite(targetId) {
    invite.hidden = false;
    document.body.classList.remove("is-locked");
    document.body.classList.add("is-reading");
    setAmbient(W < 600 ? 18 : 32);
    startReveal();
    const target = targetId && document.getElementById(targetId);
    window.scrollTo(0, target ? target.offsetTop - 20 : 0);
    onScroll();
  }
  let opened = false;
  envelope.addEventListener("click", () => {
    if (opened) return;
    opened = true;
    envelope.classList.add("is-open");
    intro.classList.add("is-opening");
    playMusic();
    if (!reduceMotion) {
      const s = $(".envelope__seal").getBoundingClientRect();
      spawnBurst(s.left + s.width / 2, s.top + s.height / 2, 40, 7);
      setTimeout(() => spawnBurst(s.left + s.width / 2, s.top - 40, 24, 5), 700);
    }
    setTimeout(() => {
      intro.classList.add("is-leaving");
      showInvite(null);
      setTimeout(() => (intro.hidden = true), 1000);
    }, reduceMotion ? 300 : 2200);
  });

  // Lien direct (#programme, #contacts…) : on saute l'enveloppe
  const hashEl = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (hashEl && invite.contains(hashEl)) {
    opened = true;
    intro.hidden = true;
    showInvite(hashEl.id);
  }

  /* ---------- Effets au survol ---------- */
  const arch = $("#tilt");
  if (finePointer && !reduceMotion) {
    arch.addEventListener("pointermove", (e) => {
      const r = arch.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      arch.style.transform = `perspective(900px) rotateY(${x * 12}deg) rotateX(${-y * 10}deg)`;
    });
    arch.addEventListener("pointerleave", () => (arch.style.transform = ""));
    $$(".event__card").forEach((card) => card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    }));
  }
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn");
    if (!btn || reduceMotion) return;
    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    const span = document.createElement("span");
    span.className = "ripple";
    span.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    btn.appendChild(span);
    setTimeout(() => span.remove(), 700);
  });

  /* ---------- Programme : étapes passées, prochaine étape, compte à rebours ---------- */
  const events = $$(".event").map((el) => ({
    el,
    start: new Date(el.dataset.start).getTime(),
    title: $(".event__title", el).textContent.trim(),
    date: $(".event__date", el).textContent.replace(/\s+/g, " ").trim(),
  }));
  const cd = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  const pad = (n) => String(n).padStart(2, "0");
  let cdTimer = 0;
  function updateProgramme() {
    const now = Date.now();
    const next = events.find((ev) => ev.start > now);
    events.forEach((ev) => {
      const status = $(".event__status", ev.el);
      const sameDay = new Date(ev.start).toDateString() === new Date(now).toDateString();
      ev.el.classList.remove("is-past", "is-next", "is-today");
      if (sameDay && now < ev.start + 10 * 3600e3) { ev.el.classList.add("is-today", "is-next"); status.textContent = "Aujourd'hui"; }
      else if (ev === next) { ev.el.classList.add("is-next"); status.textContent = "Prochaine étape"; }
      else if (ev.start < now) { ev.el.classList.add("is-past"); status.textContent = "Célébré"; }
      else status.textContent = "";
    });
    if (!next) {
      $("#countdown").hidden = true;
      $("#cdTitle").textContent = "Alhamdulillah";
      $("#cdEvent").hidden = true;
      const done = $("#cdDone");
      done.textContent = "Les festivités ont été célébrées. Qu'Allah bénisse ce foyer et le comble de bonheur.";
      done.hidden = false;
      clearInterval(cdTimer);
      return;
    }
    $("#cdEvent").textContent = `${next.title} · ${next.date}`;
    const s = Math.floor((next.start - now) / 1000);
    const vals = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
    for (const k in vals) {
      const txt = k === "d" ? String(vals[k]) : pad(vals[k]);
      if (cd[k].textContent !== txt) {
        cd[k].textContent = txt;
        if (!reduceMotion) { cd[k].classList.remove("tick"); void cd[k].offsetWidth; cd[k].classList.add("tick"); }
      }
    }
  }
  updateProgramme();
  cdTimer = setInterval(updateProgramme, 1000);

  /* ---------- Copier, partager, remonter ---------- */
  let toastTimer = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2600);
  }
  async function copy(text, okMsg) {
    try { await navigator.clipboard.writeText(text); toast(okMsg); }
    catch (_) { toast(text); }
  }
  $$("[data-copy]").forEach((b) => b.addEventListener("click", () => copy(b.dataset.copy, "Adresse copiée : collez-la dans Yango")));

  async function share() {
    const data = {
      title: "Koroma Mandjou & Sow Awa · Invitation au mariage",
      text: "La grande famille Koroma & Sow vous convie à la célébration du mariage de Koroma Mandjou & Sow Awa.",
      url: location.href.split("#")[0],
    };
    if (navigator.share) {
      try { await navigator.share(data); } catch (_) { /* partage annulé */ }
      return;
    }
    copy(data.url, "Lien de l'invitation copié");
  }
  $("#shareBtn").addEventListener("click", share);
  $("#shareBtn2").addEventListener("click", share);
  $("#toTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  /* ---------- Musique de fond ---------- */
  const MUSIC_VOL = 0.55;
  let musicReady = false;
  let fadeRaf = 0;
  if (music.dataset.src) {
    music.src = music.dataset.src;
    musicReady = true;
    musicBtn.hidden = false;
    music.addEventListener("error", () => { musicReady = false; musicBtn.hidden = true; });
  }
  function fadeTo(to, ms, done) {
    cancelAnimationFrame(fadeRaf);
    const from = music.volume, t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / ms);
      music.volume = from + (to - from) * k;
      if (k < 1) fadeRaf = requestAnimationFrame(step);
      else if (done) done();
    };
    fadeRaf = requestAnimationFrame(step);
  }
  function setMusicState(on) {
    musicBtn.classList.toggle("is-on", on);
    musicBtn.setAttribute("aria-pressed", on ? "true" : "false");
    const label = on ? "Couper la musique" : "Écouter la musique";
    musicBtn.setAttribute("aria-label", label);
    musicBtn.title = label;
  }
  setMusicState(false);
  function playMusic() {
    if (!musicReady || !music.paused) return;
    music.volume = 0;
    music.play().then(() => { setMusicState(true); fadeTo(MUSIC_VOL, 2000); }).catch(() => {});
  }
  function stopMusic() {
    setMusicState(false);
    fadeTo(0, 500, () => music.pause());
  }
  musicBtn.addEventListener("click", () => {
    musicBtn.dataset.touched = "1";
    if (musicBtn.classList.contains("is-on")) stopMusic(); else playMusic();
  });
  if (intro.hidden && musicReady) {
    const first = (e) => {
      if (e.target.closest && e.target.closest("#musicBtn")) return;
      if (!musicBtn.dataset.touched) playMusic();
    };
    ["pointerdown", "keydown"].forEach((ev) => document.addEventListener(ev, first, { once: true, capture: true }));
  }
})();
