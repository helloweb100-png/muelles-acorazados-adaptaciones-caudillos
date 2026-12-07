/* =====================================================================
   MUELLES ACORAZADOS ADAPTACIONES CAUDILLOS — script.js (vanilla, sin dependencias)
   Principio: todo lo que oculta contenido tiene respaldo; la página se ve completa sin JS.
   ===================================================================== */

/* ---- WhatsApp: ÚNICA constante del número (formato 52 + 10 dígitos) ---- */
const WHATSAPP = "525635254715";
const WA_BASE = "https://wa.me/";

(function () {
  "use strict";

  const html = document.documentElement;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  const safe = (fn) => { try { fn(); } catch (e) { if (window.console) console.warn("[caudillos]", e); } };
  const waUrl = (msg) => WA_BASE + WHATSAPP + (msg ? "?text=" + encodeURIComponent(msg) : "");
  let vh = window.innerHeight;
  let vw = window.innerWidth;

  /* ================= 1. CARGADOR (≤ 2.2 s, con respaldo CSS a 2.5 s) ================= */
  safe(function () {
    const loader = $("#loader");
    if (!loader) { html.classList.add("ready"); return; }
    html.classList.add("lock");
    const num = $("#ldNum"), fill = $("#ldFill");
    const t0 = performance.now();
    const END = 1950;
    let closed = false;
    function tick() {
      const now = performance.now();
      const t = clamp((now - t0) / Math.max(300, END - t0));
      const e = 1 - Math.pow(1 - t, 3);
      if (num) num.textContent = String(Math.round(e * 100)).padStart(3, "0");
      if (fill) fill.style.width = e * 100 + "%";
      if (t < 1 && !closed) requestAnimationFrame(tick);
    }
    function close() {
      if (closed) return;
      closed = true;
      if (num) num.textContent = "100";
      if (fill) fill.style.width = "100%";
      if (performance.now() > 2400) loader.classList.add("gone");
      else {
        loader.classList.add("open");
        setTimeout(() => loader.classList.add("gone"), 700);
      }
      html.classList.remove("lock");
      html.classList.add("ready");
    }
    requestAnimationFrame(tick);
    setTimeout(close, Math.max(100, Math.min(END - performance.now(), 2200)));
    setTimeout(close, 2300); // tope absoluto
  });
  // Respaldo extra: la entrada del hero nunca depende solo del cargador
  setTimeout(() => { html.classList.add("ready"); html.classList.remove("lock"); }, 3000);

  /* ================= 2. WhatsApp (enlaces y ocultado si no hay número) ================= */
  safe(function () {
    if (!WHATSAPP) {
      html.classList.add("no-wa");
      const f = $("#waForm"); if (f) f.hidden = true;
      return;
    }
    $$("[data-wa]").forEach((a) => { a.href = waUrl(a.getAttribute("data-wa")); });
  });

  /* ================= 3. Estado en vivo y horario ================= */
  function mxNow() {
    try {
      const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Mexico_City", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
      const o = {}; parts.forEach((p) => (o[p.type] = p.value));
      const map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return { d: map[o.weekday], h: parseInt(o.hour, 10) % 24, m: parseInt(o.minute, 10) };
    } catch (e) {
      const n = new Date(); return { d: n.getDay(), h: n.getHours(), m: n.getMinutes() };
    }
  }
  function updateStatus() {
    const n = mxNow();
    const open = n.d >= 1 && n.d <= 6 && n.h >= 8 && n.h < 18;
    let txt;
    if (open) txt = "Abierto ahora · cierra a las 18:00";
    else if (n.d >= 1 && n.d <= 6 && n.h < 8) txt = "Cerrado · abre hoy a las 8:00";
    else if (n.d >= 1 && n.d <= 5) txt = "Cerrado · abre mañana a las 8:00";
    else txt = "Cerrado · abre el lunes a las 8:00";
    $$("[data-status]").forEach((p) => {
      p.setAttribute("data-state", open ? "open" : "closed");
      const t = $("[data-status-text]", p); if (t) t.textContent = txt;
    });
    $$(".hours tr").forEach((tr) => tr.classList.toggle("today", +tr.getAttribute("data-d") === n.d));
    const needle = $("#needle");
    if (needle) needle.style.setProperty("--ang", ((n.h + n.m / 60) / 24 * 360).toFixed(1) + "deg");
  }
  safe(updateStatus);
  setInterval(() => safe(updateStatus), 30000);

  /* ================= 4. Header, menú móvil ================= */
  safe(function () {
    const header = $(".site");
    const burger = $(".burger");
    const menu = $("#menu");
    function setMenu(open) {
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      if (open) {
        menu.hidden = false;
        requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add("open")));
        html.classList.add("lock");
      } else {
        menu.classList.remove("open");
        html.classList.remove("lock");
        setTimeout(() => { if (!menu.classList.contains("open")) menu.hidden = true; }, 350);
      }
    }
    burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) setMenu(false); });
    window.addEventListener("resize", () => { if (window.innerWidth >= 1024 && !menu.hidden) setMenu(false); });
    safe(function () { header.classList.toggle("sm", window.scrollY > 40); });
    window.__hdr = header;
  });

  /* ================= 5. Revelados a prueba de fallos ================= */
  const rvItems = $$(".rv, .rvm");
  const pending = new Set(rvItems);
  function startCount(el) {
    if (el.__counted) return; el.__counted = true;
    const to = parseFloat(el.getAttribute("data-to"));
    if (RM) { el.textContent = to; return; }
    const t0 = performance.now(), D = 1400;
    (function step(now) {
      const t = clamp((now - t0) / D), e = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(to * e);
      if (t < 1) requestAnimationFrame(step); else el.textContent = to;
    })(t0);
  }
  function reveal(el) {
    if (!pending.has(el)) return;
    pending.delete(el);
    el.classList.add("in");
    $$("[data-to]", el).forEach(startCount);
  }
  function geoReveal(limit) {
    pending.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * limit) reveal(el);
    });
  }
  safe(function () {
    // Contadores: valor inicial 0 solo si hay JS y animación (el HTML ya trae el valor final)
    if (!RM) $$("[data-to]").forEach((n) => { n.textContent = "0"; });
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: "0px 0px -4% 0px" });
      rvItems.forEach((el) => io.observe(el));
    } else {
      rvItems.forEach(reveal);
    }
  });
  let geoQueued = false;
  function queueGeo() {
    if (geoQueued || !pending.size) return;
    geoQueued = true;
    requestAnimationFrame(() => { geoQueued = false; geoReveal(0.95); });
  }
  window.addEventListener("scroll", queueGeo, { passive: true });
  window.addEventListener("resize", queueGeo);
  window.addEventListener("load", () => {
    setTimeout(() => geoReveal(0.95), 2000);
    setTimeout(() => geoReveal(2.5), 4000);
    // Revisión periódica: nada se queda oculto aunque falle el observador
    const iv = setInterval(() => { geoReveal(0.95); if (!pending.size) clearInterval(iv); }, 1200);
  });
  // Estado de contadores sin movimiento reducido ya cubierto arriba

  /* ================= 6. MOTOR DE SCROLL ÚNICO ================= */
  const scenes = [];
  function addScene(el, mode, cb) {
    if (!el) return null;
    const s = { el, mode, cb: cb || null, top: 0, h: 0, p: -1 };
    scenes.push(s); return s;
  }
  function measure() {
    vh = window.innerHeight; vw = window.innerWidth;
    const y = window.scrollY;
    scenes.forEach((s) => {
      const r = s.el.getBoundingClientRect();
      s.top = r.top + y; s.h = r.height; s.p = -1;
    });
    measureExtra();
    last = -1;
  }
  function calcP(s, y) {
    const top = s.top - y;
    switch (s.mode) {
      case "pin": return clamp((y - s.top) / Math.max(1, s.h - vh));
      case "read": return clamp((vh * 0.85 - top) / (vh * 0.4 + s.h));
      case "fill": return clamp((vh - top) / (s.h + 80));
      default: return clamp((vh - top) / (vh + s.h)); // pass
    }
  }
  function updateScenes(y) {
    scenes.forEach((s) => {
      const p = calcP(s, y);
      if (Math.abs(p - s.p) < 0.0004 && p !== 0 && p !== 1) return;
      if (p === s.p) return;
      s.p = p;
      if (s.mode !== "read") s.el.style.setProperty("--p", p.toFixed(4));
      if (s.cb) s.cb(p);
    });
    const max = Math.max(1, document.documentElement.scrollHeight - vh);
    html.style.setProperty("--gp", clamp(y / max).toFixed(4));
  }
  let measureExtra = function () {};
  let last = -1, sm = window.scrollY, lastY = sm, dScroll = 0;

  /* ----- Escena: anatomía 3D ----- */
  const anat = $("#anatomia");
  const aNum = $("#aNum");
  const aNavBtns = $$(".a-nav button");
  let curStep = 0;
  function setStep(step) {
    if (step === curStep) return;
    curStep = step;
    anat.setAttribute("data-step", step);
    if (aNum) aNum.textContent = "0" + step;
    aNavBtns.forEach((b, i) => b.classList.toggle("on", i === step - 1));
  }
  aNavBtns.forEach((b) => b.addEventListener("click", () => {
    const k = +b.getAttribute("data-go");
    const s = scenes.find((x) => x.el === anat); if (!s) return;
    window.scrollTo({ top: s.top + ((k + 0.5) / 4) * (s.h - vh), behavior: RM ? "auto" : "smooth" });
  }));

  /* ----- Escena: servicios ----- */
  const serv = $("#servicios");
  const sNum = $("#sNum");
  const servTrack = $("#servTrack");
  const servScroller = $("#servScroller");
  const sDots = $("#sDots");
  let servPinned = false;
  function servIndex(i) {
    const n = clamp(i, 1, 9);
    if (sNum) sNum.textContent = "0" + n;
    if (sDots) $$("i", sDots).forEach((d, k) => d.classList.toggle("on", k === n - 1));
    serv.style.setProperty("--sp", (n / 9).toFixed(3));
  }
  function layoutServ() {
    servPinned = !RM && window.matchMedia("(min-width:1024px)").matches;
    if (servPinned) {
      const max = Math.max(0, servTrack.scrollWidth - window.innerWidth * 0.88);
      serv.style.setProperty("--max", max + "px");
      serv.style.setProperty("--h", Math.round(max + window.innerHeight) + "px");
    } else {
      serv.style.removeProperty("--max"); serv.style.removeProperty("--h");
      serv.style.removeProperty("--p");
    }
  }

  /* ----- Escena: trabajo real ----- */
  const work = $("#trabajo");

  /* ----- Escena: manifiesto (palabras) ----- */
  let words = [];
  safe(function () {
    const el = $("#mfText"); if (!el || RM) return;
    const txt = el.textContent.trim().replace(/\s+/g, " ");
    el.setAttribute("aria-label", txt);
    el.textContent = "";
    txt.split(" ").forEach((w) => {
      const s = document.createElement("span");
      s.className = "w"; s.setAttribute("aria-hidden", "true");
      s.textContent = w + " ";
      s.__hot = /^(firme|cargar|jalar|rodar)[.,]?$/i.test(w);
      el.appendChild(s); words.push(s);
    });
  });
  const C0 = [197, 202, 208], CINK = [18, 21, 26], CRED = [217, 26, 31];
  function paintWords(p) {
    const n = words.length;
    words.forEach((w, i) => {
      const k = clamp(p * (n + 3) - i, 0, 1);
      const to = w.__hot ? CRED : CINK;
      const c = C0.map((v, j) => Math.round(v + (to[j] - v) * k));
      w.style.color = "rgb(" + c.join(",") + ")";
    });
  }

  /* ----- Escena: proceso ----- */
  const procSteps = $$("#steps .step");
  let stepFrac = [];

  /* ----- Registro de escenas (solo con movimiento) ----- */
  safe(function () {
    if (RM) {
      // Sin escenas: anatomía en paso 4, contadores finales, palabra completa
      $$("[data-to]").forEach((n) => { n.textContent = n.getAttribute("data-to"); });
      aNavBtns.forEach((b, i) => b.classList.toggle("on", i === 3));
      return;
    }
    html.classList.add("sc");
    addScene(anat, "pin", (p) => setStep(Math.min(4, Math.floor(p * 4) + 1)));
    addScene(serv, "pin", (p) => { if (servPinned) servIndex(Math.round(p * 8) + 1); });
    addScene(work, "pin", (p) => work.classList.toggle("open", p > 0.55));
    addScene($("#mfText"), "read", paintWords);
    addScene($("#cifras"), "pass");
    addScene($("#steps"), "pass", (p) => {
      procSteps.forEach((st, i) => st.classList.toggle("on", i === 0 || p >= (stepFrac[i] || i / 4) - 0.04));
    });
    addScene($("#galeria"), "pass");
    addScene($("#bigword"), "fill");
    measureExtra = function () {
      const box = $("#steps");
      if (box) {
        const bh = box.offsetHeight || 1;
        stepFrac = procSteps.map((st) => (st.offsetTop + st.offsetHeight / 2) / bh);
      }
    };
  });
  safe(function () { curStep = 0; if (!RM) setStep(1); else { curStep = 4; if (aNum) aNum.textContent = "04"; } });
  safe(layoutServ);

  /* ----- Servicios en móvil: contador y puntos por scroll nativo ----- */
  safe(function () {
    if (sDots) for (let i = 0; i < 9; i++) sDots.appendChild(document.createElement("i"));
    servIndex(1);
    servScroller.addEventListener("scroll", () => {
      if (servPinned) return;
      const maxL = servScroller.scrollWidth - servScroller.clientWidth;
      if (maxL > 0) servIndex(Math.round(servScroller.scrollLeft / maxL * 8) + 1);
    }, { passive: true });
  });

  /* ----- Bucle principal ----- */
  function frame() {
    const y = window.scrollY;
    dScroll = y - lastY; lastY = y;
    if (RM) sm = y; else { sm += (y - sm) * 0.085; if (Math.abs(y - sm) < 0.1) sm = y; }
    if (sm !== last) { last = sm; updateScenes(sm); }
    safe(chrome);
    safe(() => ribbonsStep(dScroll));
    safe(springsStep);
    requestAnimationFrame(frame);
  }

  /* ----- Header .sm, barra, puntos de navegación, botón flotante ----- */
  const secIds = ["inicio", "taller", "anatomia", "servicios", "trabajo", "caudillos", "proceso", "galeria", "ubicacion", "contacto"];
  const secEls = secIds.map((id) => document.getElementById(id));
  const dotLinks = $$(".dots a");
  const waFloat = $("#waFloat");
  const contacto = $("#contacto");
  let chromeTick = 0, curSec = "";
  function chrome() {
    if ((chromeTick++ & 3) !== 0) return; // ~15 veces/s
    const y = window.scrollY;
    if (window.__hdr) window.__hdr.classList.toggle("sm", y > 40);
    let cur = secIds[0];
    secEls.forEach((el, i) => { if (el && el.getBoundingClientRect().top <= vh * 0.4) cur = secIds[i]; });
    if (cur !== curSec) {
      curSec = cur;
      dotLinks.forEach((a) => { const on = a.getAttribute("data-sec") === cur; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    }
    if (waFloat && contacto) {
      const r = contacto.getBoundingClientRect();
      waFloat.classList.toggle("hide", r.top < vh * 0.55 && r.bottom > vh * 0.35);
    }
  }

  /* ================= 7. CINTAS ================= */
  const ribs = $$("[data-rib]").map((t) => ({ el: t, dir: +t.getAttribute("data-rib"), pos: 0, w: 1 }));
  let ribVisible = true, sgn = 1;
  safe(function () {
    const r = $(".ribbons");
    if ("IntersectionObserver" in window && r) new IntersectionObserver((e) => { ribVisible = e[0].isIntersecting; }, { rootMargin: "100px" }).observe(r);
  });
  function ribbonsStep(d) {
    if (RM || !ribVisible) return;
    if (Math.abs(d) > 0.5) sgn = d > 0 ? 1 : -1;
    const speed = 0.5 + Math.abs(d) * 0.35;
    ribs.forEach((r) => {
      r.w = r.el.firstElementChild ? r.el.firstElementChild.offsetWidth : 1;
      r.pos += -r.dir * sgn * speed;
      const m = ((r.pos % r.w) + r.w) % r.w;
      r.el.style.transform = "translate3d(" + (-m).toFixed(1) + "px,0,0)";
    });
  }

  /* ================= 8. RESORTES VIVOS (SVG) ================= */
  const springs = [];
  safe(function () {
    const hero = $("#heroSpring");
    if (hero) springs.push({ svg: hero, paths: $$(".spring-leaves path", hero), n: 7, vis: true });
    $$(".mini-spring").forEach((s) => springs.push({ svg: s, paths: $$("path", s), n: +s.getAttribute("data-n") || 5, vis: false }));
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => { const s = springs.find((x) => x.svg === e.target); if (s) s.vis = e.isIntersecting; }), { rootMargin: "80px" });
      springs.forEach((s) => io.observe(s.svg));
    }
  });
  function springsStep() {
    if (RM || document.hidden) return;
    const t = performance.now() / 1000;
    springs.forEach((s) => {
      if (!s.vis) return;
      s.paths.forEach((p, i) => {
        const L = 340 - 42 * i, y = 130 + 11 * i;
        const yc = y - (150 - 8 * i) - 26 * Math.sin((2 * Math.PI * t) / 3.2 + 0.4 * i);
        p.setAttribute("d", "M" + (400 - L) + " " + y + " Q400 " + yc.toFixed(1) + " " + (400 + L) + " " + y);
      });
    });
  }

  /* ================= 9. CANVAS DE CHISPAS ================= */
  function Sparks(canvas, holder, emitter, opts) {
    const ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) return null;
    const o = Object.assign({ rate: 3, floor: 80 }, opts || {});
    let w = 0, h = 0, dpr = 1, parts = [], visible = false, raf = 0, lastT = 0;
    const max = () => (window.innerWidth < 768 ? 38 : 90);
    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = holder.clientWidth; h = holder.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn() {
      const e = emitter(w, h);
      const cap = max();
      const n = Math.round(o.rate * (0.6 + Math.random() * 0.8));
      for (let i = 0; i < n && parts.length < cap; i++) {
        const a = -Math.PI * (0.08 + Math.random() * 0.84) + (Math.random() < 0.5 ? 0 : 0);
        const sp = 120 + Math.random() * 330;
        parts.push({ x: e.x, y: e.y, px: e.x, py: e.y, vx: -(40 + Math.random() * 300) * (Math.random() < 0.8 ? 1 : -0.4), vy: Math.sin(a) * sp, age: 0, life: 0.6 + Math.random() * 0.8, floor: e.y + o.floor });
      }
    }
    function loop(now) {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now;
      ctx.clearRect(0, 0, w, h);
      spawn();
      ctx.lineCap = "round";
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.age += dt;
        if (p.age >= p.life) { parts.splice(i, 1); continue; }
        p.px = p.x; p.py = p.y;
        p.vy += 900 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.y > p.floor && p.vy > 0) { p.y = p.floor; p.vy *= -0.35; p.vx *= 0.8; }
        const r = p.age / p.life;
        ctx.strokeStyle = r < 0.25 ? "rgba(255,255,255," + (1 - r) + ")" : r < 0.55 ? "rgba(255,210,122," + (1 - r) + ")" : r < 0.8 ? "rgba(255,138,31," + (1 - r) + ")" : "rgba(217,26,31," + (1 - r) + ")";
        ctx.lineWidth = r < 0.4 ? 2 : 1.4;
        ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
      raf = requestAnimationFrame(loop);
    }
    function start() { if (!raf && visible && !document.hidden) { lastT = performance.now(); raf = requestAnimationFrame(loop); } }
    resize();
    window.addEventListener("resize", () => { resize(); });
    document.addEventListener("visibilitychange", start);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) start(); }, { rootMargin: "50px" }).observe(holder);
    } else { visible = true; start(); }
    return { resize };
  }
  safe(function () {
    if (RM) return;
    const cH = $("#sparksHero"), hero = $("#inicio"), weld = $("#heroSpring .weld");
    if (cH && hero && weld) {
      Sparks(cH, hero, function (w, h) {
        const wr = weld.getBoundingClientRect(), hr = hero.getBoundingClientRect();
        let x = wr.left + wr.width / 2 - hr.left, y = wr.top + wr.height / 2 - hr.top;
        x = clamp(x, w * 0.08, w * 0.92); y = clamp(y, h * 0.2, h * 0.9);
        return { x, y };
      }, { rate: 3, floor: 90, dir: 1 });
    }
    const cC = $("#sparksCon"), con = $("#contacto");
    if (cC && con) {
      Sparks(cC, con, (w, h) => ({ x: w - 28, y: h - 40 }), { rate: 2, floor: 30, dir: 1 });
    }
  });

  /* ================= 10. Efectos de puntero (solo ratón fino) ================= */
  safe(function () {
    if (!FINE || RM) return;
    $$(".tilt").forEach((el) => {
      const host = el.parentElement;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
        el.style.setProperty("--ry", ((x - 0.5) * 6).toFixed(2) + "deg");
        el.style.setProperty("--rx", ((0.5 - y) * 6).toFixed(2) + "deg");
      });
      el.addEventListener("pointerleave", () => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
    });
    $$(".card").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--ry", ((x - 0.5) * 7).toFixed(2) + "deg");
        el.style.setProperty("--rx", ((0.5 - y) * 7).toFixed(2) + "deg");
      });
      el.addEventListener("pointerleave", () => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
    });
    const hero = $("#inicio"), card = $(".ban-card");
    if (hero && card) {
      hero.addEventListener("pointermove", (e) => {
        const r = hero.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--ry", (x * 16).toFixed(2) + "deg");
        card.style.setProperty("--rx", (-y * 16).toFixed(2) + "deg");
      });
      hero.addEventListener("pointerleave", () => { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); });
    }
  });

  /* ================= 11. Lightbox de la galería ================= */
  safe(function () {
    const dlg = $("#lb"); if (!dlg) return;
    const img = $("#lbImg"), cap = $("#lbCap"), cta = $("#lbCta");
    const triggers = $$(".g-item button");
    let list = [], idx = 0, opener = null;
    function show(i) {
      idx = (i + list.length) % list.length;
      const b = list[idx], im = $("img", b), fc = $("figcaption", b.parentElement);
      img.src = im.currentSrc || im.src;
      img.alt = im.alt;
      cap.textContent = fc ? fc.textContent : im.alt;
      if (WHATSAPP) { cta.setAttribute("data-wa", "Hola, vi en su página esta foto (" + cap.textContent + ") y quiero un trabajo así"); cta.href = waUrl(cta.getAttribute("data-wa")); }
    }
    function open(b) {
      list = triggers.filter((t) => t.offsetParent !== null);
      const i = list.indexOf(b); opener = b;
      show(i < 0 ? 0 : i);
      if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    }
    function close() { if (typeof dlg.close === "function") dlg.close(); else dlg.removeAttribute("open"); if (opener) opener.focus(); }
    triggers.forEach((b) => b.addEventListener("click", () => open(b)));
    $(".lb-x", dlg).addEventListener("click", close);
    $(".lb-prev", dlg).addEventListener("click", () => show(idx - 1));
    $(".lb-next", dlg).addEventListener("click", () => show(idx + 1));
    dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
    dlg.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(idx - 1);
      else if (e.key === "ArrowRight") show(idx + 1);
    });
    let sx = null;
    const fig = $(".lb-fig", dlg);
    fig.addEventListener("pointerdown", (e) => { sx = e.clientX; });
    fig.addEventListener("pointerup", (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    });
    fig.addEventListener("pointercancel", () => { sx = null; });
  });

  /* ================= 12. Formulario → WhatsApp ================= */
  safe(function () {
    const form = $("#waForm"); if (!form) return;
    const btn = $("#fBtn"), btnTxt = $("span", btn), ok = $("#fOk");
    const msgs = { "f-nombre": "Escribe tu nombre para saber con quién hablamos.", "f-unidad": "Elige si es camión o camioneta.", "f-serv": "Elige qué necesitas." };
    function setErr(id, msg) {
      const f = document.getElementById(id), e = $('.err[data-for="' + id + '"]', form);
      if (e) e.textContent = msg || "";
      if (f) { if (msg) f.setAttribute("aria-invalid", "true"); else f.removeAttribute("aria-invalid"); }
    }
    ["f-nombre", "f-unidad", "f-serv"].forEach((id) => {
      const f = document.getElementById(id);
      f.addEventListener("input", () => setErr(id, ""));
      f.addEventListener("change", () => setErr(id, ""));
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!WHATSAPP) return;
      const nombre = $("#f-nombre").value.trim(), unidad = $("#f-unidad").value, serv = $("#f-serv").value, det = $("#f-detalle").value.trim();
      let bad = null;
      if (nombre.length < 2) { setErr("f-nombre", msgs["f-nombre"]); bad = bad || "f-nombre"; }
      if (!unidad) { setErr("f-unidad", msgs["f-unidad"]); bad = bad || "f-unidad"; }
      if (!serv) { setErr("f-serv", msgs["f-serv"]); bad = bad || "f-serv"; }
      if (bad) { document.getElementById(bad).focus(); ok.textContent = ""; return; }
      const msg = "Hola, soy " + nombre + ". Tengo " + unidad + " y necesito: " + serv + ". " + (det ? det.replace(/[.\s]+$/, "") + ". " : "") + "Vi su página y quiero mi cotización.";
      window.open(waUrl(msg), "_blank", "noopener");
      const old = btnTxt.textContent;
      btnTxt.textContent = "Abriendo WhatsApp…";
      ok.textContent = "Listo, estamos abriendo WhatsApp con tu mensaje.";
      setTimeout(() => { btnTxt.textContent = old; }, 3000);
    });
  });

  /* ================= 13. Botón flotante: etiqueta a los 4 s durante 6 s ================= */
  safe(function () {
    if (!waFloat) return;
    setTimeout(() => { waFloat.classList.add("tip"); setTimeout(() => waFloat.classList.remove("tip"), 6000); }, 4000);
  });

  /* ================= 14. Medidas, resize y arranque ================= */
  let rz = 0;
  function refresh() { safe(layoutServ); measure(); updateScenes(sm); queueGeo(); }
  window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(refresh, 120); });
  window.addEventListener("load", () => { refresh(); setTimeout(refresh, 800); setTimeout(refresh, 2500); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(refresh, 50));
  safe(function () {
    if ("ResizeObserver" in window) {
      let t = 0;
      new ResizeObserver(() => { clearTimeout(t); t = setTimeout(refresh, 200); }).observe(document.body);
    }
  });
  refresh();
  if (!RM) sm = window.scrollY;
  requestAnimationFrame(frame);
  queueGeo();
  setTimeout(queueGeo, 300);
})();
