(() => {
  'use strict';
  const d = document, root = d.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];

  /* ---------- Couleurs du graphique, lues dans les jetons CSS ---------- */
  let pal = { c1: '#14284b', c2: '#c8963e', c3: '#5b7fb8', line: '#e3e8f0' };
  let chart = null;
  function refreshColors() {
    const cs = getComputedStyle(root);
    const g = (k, f) => cs.getPropertyValue(k).trim() || f;
    pal = { c1: g('--chart-1', pal.c1), c2: g('--chart-2', pal.c2), c3: g('--chart-3', pal.c3), line: g('--line', pal.line) };
    if (chart) chart.redraw();
  }
  const rgba = (hex, a) => {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h.slice(0, 6), 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
  };

  /* ---------- Thème clair / sombre ---------- */
  try {
    const s = localStorage.getItem('theme');
    if (s === 'dark' || s === 'light') root.dataset.theme = s;
  } catch (e) {}
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const themeBtn = d.getElementById('theme');
  if (themeBtn) themeBtn.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    refreshColors();
  });
  new MutationObserver(refreshColors).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', refreshColors);

  /* ---------- Fond animé : courbes de marché abstraites ---------- */
  const cv = d.getElementById('market');
  if (cv && cv.getContext) {
    const ctx = cv.getContext('2d');
    const S = [
      { k: 'c1', base: .60, drift: .16, amp: [.09, .05, .022], f: [1.1, 2.7, 6.3], s: [.35, -.5, .9], w: 2.2, a: .55, fill: true },
      { k: 'c2', base: .68, drift: .14, amp: [.07, .055, .03], f: [1.4, 3.1, 7.1], s: [-.3, .45, -.8], w: 1.8, a: .75 },
      { k: 'c3', base: .52, drift: .10, amp: [.06, .05, .02], f: [.9, 2.3, 5.2], s: [.25, .6, -.7], w: 1.3, a: .5 }
    ];
    let w = 0, h = 0, t = 0, raf = 0, on = true;
    const yAt = (s, u) => {
      let v = s.base - s.drift * u;
      for (let i = 0; i < 3; i++) v += s.amp[i] * Math.sin(u * s.f[i] * 6.2832 + t * s.s[i]);
      return v * h;
    };
    const size = () => {
      const r = cv.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, r.width); h = Math.max(1, r.height);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      ctx.strokeStyle = rgba(pal.line, .8);
      for (let i = 1; i < 6; i++) {
        const gy = Math.round(h * i / 6) + .5;
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      }
      const step = Math.max(4, w / 240);
      S.forEach((s, idx) => {
        const col = pal[s.k];
        ctx.beginPath();
        for (let x = 0; x <= w + step; x += step) {
          const y = yAt(s, Math.min(x / w, 1));
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.lineJoin = 'round';
        ctx.lineWidth = s.w;
        ctx.strokeStyle = rgba(col, s.a);
        ctx.stroke();
        if (s.fill) {
          ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
          const g = ctx.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, rgba(col, .16)); g.addColorStop(1, rgba(col, 0));
          ctx.fillStyle = g; ctx.fill();
        }
        if (idx === 1) {
          const ex = w - 18, ey = yAt(s, ex / w);
          const pulse = reduce ? 0 : (Math.sin(t * 2.4) + 1) / 2;
          ctx.beginPath(); ctx.arc(ex, ey, 7 + pulse * 6, 0, 6.2832);
          ctx.fillStyle = rgba(col, .18 * (1 - pulse * .6)); ctx.fill();
          ctx.beginPath(); ctx.arc(ex, ey, 3.5, 0, 6.2832);
          ctx.fillStyle = rgba(col, 1); ctx.fill();
        }
      });
    }
    const frame = ts => {
      raf = 0;
      if (!on || d.hidden) return;
      t = ts / 1000;
      draw();
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!reduce && on && !d.hidden && !raf) raf = requestAnimationFrame(frame); };
    chart = { redraw: draw };
    refreshColors();
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(cv.parentElement); else { size(); addEventListener('resize', size); }
    size();
    if (!reduce) {
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(es => { on = es[0].isIntersecting; if (on) start(); }, { threshold: 0 }).observe(cv.parentElement);
      }
      d.addEventListener('visibilitychange', start);
      start();
    }
  } else {
    refreshColors();
  }

  /* ---------- Halo qui suit le pointeur dans le hero ---------- */
  const hero = d.querySelector('.hero');
  if (hero && fine && !reduce) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--px', (e.clientX - r.left) + 'px');
      hero.style.setProperty('--py', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ---------- Phrase qui s'écrit ---------- */
  const typed = d.getElementById('typed');
  if (typed && !reduce) {
    let words = null;
    try { words = JSON.parse(typed.dataset.words); } catch (e) {}
    if (words && words.length > 1) {
      let wi = 0, ci = words[0].length, del = true;
      const tick = () => {
        const word = words[wi];
        ci += del ? -1 : 1;
        typed.textContent = word.slice(0, ci);
        let wait = del ? 26 : 52;
        if (!del && ci === word.length) { wait = 2000; del = true; }
        else if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; wait = 320; }
        setTimeout(tick, wait);
      };
      setTimeout(tick, 2400);
    }
  }

  /* ---------- Apparition au défilement ---------- */
  const rev = $$('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    rev.forEach(e => e.classList.add('in'));
  } else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: .1 });
    rev.forEach(e => io.observe(e));
  }

  /* ---------- Compteurs ---------- */
  const counters = $$('[data-count]');
  const run = el => {
    const to = +el.dataset.count, from = +el.dataset.from || 0;
    if (reduce) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1100;
    const step = now => {
      const p = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const co = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { run(e.target); co.unobserve(e.target); }
    }), { threshold: .6 });
    counters.forEach(c => co.observe(c));
  }

  /* ---------- Lien actif dans le menu ---------- */
  const links = $$('.nav nav a[href^="#"]:not(.btn-sm)');
  const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window) {
    const so = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(l => l.removeAttribute('aria-current'));
      const a = map.get(e.target.id);
      if (a) a.setAttribute('aria-current', 'true');
    }), { rootMargin: '-40% 0px -55% 0px' });
    [...map.keys()].map(id => d.getElementById(id)).filter(Boolean).forEach(s => so.observe(s));
  }

  /* ---------- Barre de progression ---------- */
  const bar = d.querySelector('.progress');
  if (bar) {
    let queued = false;
    const upd = () => {
      queued = false;
      const max = root.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(scrollY / max, 1) : 0) + ')';
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener('resize', upd);
    upd();
  }

  /* ---------- Cartes de compétences : halo et légère inclinaison ---------- */
  if (fine && !reduce) {
    $$('.skill').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', (x * 100) + '%');
        c.style.setProperty('--my', (y * 100) + '%');
        c.style.setProperty('--ry', ((x - .5) * 7) + 'deg');
        c.style.setProperty('--rx', ((.5 - y) * 7) + 'deg');
      });
      c.addEventListener('pointerleave', () => {
        c.style.setProperty('--rx', '0deg');
        c.style.setProperty('--ry', '0deg');
      });
    });
  }
})();
