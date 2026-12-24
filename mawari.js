/* ================================================================
   mawari.js — ホームの「仕組みの回り舞台」（[data-mawari]・近づいてから読みこむ）
   ・3 つの物語と「設計台」の 4 場面を、1 つの丸い床にのせて、90 度ずつ回す（CSS の 3D・切り絵の 3 枚重ね）
   ・押す・横にすべらせる・← → キーで回る。文は HTML にあり、このファイルがなくても 4 つとも読める
   ・見た目は mawari.css（場所とりだけ site.css）
   ================================================================ */
(function () {
  const box = document.querySelector('[data-mawari]'); if (!box || box.dataset.ready) return; box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1', reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'mawari.css?v=' + ver;
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const R = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`, C = (x, y, r, f, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
  const V = (w, h, s) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`, T = (x, y, s, z, f, o = '') => `<text x="${x}" y="${y}" font-size="${z}" fill="${f}" text-anchor="middle" font-weight="800" ${o}>${s}</text>`;
  const who = (x, y, c, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-34 0 v-66 q0 -34 34 -34 t34 34 v66z" fill="${c}"/>${C(0, -126, 29, c)}</g>`;
  const man = (x, y, w) => { const s = window.AZAKEI_OSATSU_SVG || ''; return s.replace(/^<svg[^>]*>/, `<svg x="${x}" y="${y}" width="${w}" height="${w * 112 / 120}" viewBox="0 0 120 112">`); };

  /* ---- 場面（奥の壁 880×520・まん中・手前。下端が床） ---- */
  const dots = (() => { let s = ''; for (let i = 0; i < 200; i++) { const a = i * 2.39996, r = 13.2 * Math.sqrt(i + 2), x = 440 + Math.cos(a) * r * 1.55, y = 186 + Math.sin(a) * r * .82; s += C(x.toFixed(1), y.toFixed(1), i < 60 ? 6.6 : 4.6, i < 60 ? '#ffd368' : '#aebfee', i % 3 === 0 ? 'class="mw-tw" style="animation-delay:-' + (i % 11) * .4 + 's"' : ''); } return s; })();
  const SETS = [
    [V(880, 520, `<defs><linearGradient id="mwA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1030"/><stop offset=".7" stop-color="#2a2f6c"/><stop offset="1" stop-color="#7a4a68"/></linearGradient></defs>${R(0, 0, 880, 520, 'url(#mwA)')}${dots}`),
      V(880, 520, `<path d="M0 520 V400 h250 v-70 h380 v70 h250 v120z" fill="#141736"/>${many(5, i => R(24 + i * 44, 426, 28, 38, i % 2 ? '#2b3164' : '#4a5190'))}${many(5, i => R(652 + i * 44, 426, 28, 38, i % 2 ? '#4a5190' : '#2b3164'))}${R(300, 372, 280, 148, '#ffd368')}${R(436, 372, 8, 148, '#141736')}${many(3, i => R(320 + i * 34, 392, 24, 40, '#fff0bd') + R(464 + i * 34, 392, 24, 40, '#fff0bd'))}${R(352, 338, 176, 30, '#fff6e2', 'rx="4"')}${T(440, 361, '席は 60', 21, '#141736')}`),
      V(880, 520, many(9, i => who(60 + i * 96, 560 + (i % 3) * 16, i % 2 ? '#0a0d26' : '#10143a', 1 + (i % 2) * .14)))],
    [V(880, 520, `${R(0, 0, 880, 520, '#1d5650')}${many(11, i => R(i * 80, 0, 40, 372, '#1a4d48'))}${R(0, 372, 880, 148, '#4b2f1d')}${R(0, 366, 880, 7, '#c9a24b')}${many(4, i => R(24 + i * 220, 396, 172, 104, 'none', 'stroke="#6b4a30" stroke-width="4"'))}${[['#e8c98f', R(-34, -26, 68, 52, '#b5432f') + many(3, i => R(-26 + i * 19, -16, 14, 32, '#fffaf0'))], ['#a9cba0', `<path d="M0 -44 l40 84 h-80z" fill="#2f6b45"/>`]].map(([f, s], i) => `<g transform="translate(${[164, 716][i]} 178)">${R(-106, -84, 212, 168, '#6d4f1c')}${R(-98, -76, 196, 152, '#c9a24b')}${R(-84, -62, 168, 124, f)}${s}</g>`).join('')}`),
      V(880, 520, `<path d="M400 40 h80 l120 290 h-320z" fill="#ffe9b0" opacity=".3"/>${R(330, 330, 220, 16, '#c9a24b')}${R(344, 346, 192, 174, '#5a3a28')}${R(348, 170, 184, 160, '#dff1f4', 'opacity=".28"')}${R(348, 170, 184, 160, 'none', 'stroke="#fff6e2" stroke-width="4"')}<path d="M366 312 L424 184" stroke="#fff" stroke-width="6" opacity=".5"/>${R(380, 380, 120, 48, '#f5e6c4', 'rx="3"')}${T(440, 412, 'まだ、空', 23, '#2a1c10')}`),
      V(880, 520, `${[90, 250, 630, 790].map(x => R(x - 5, 410, 10, 110, '#c9a24b') + C(x, 404, 13, '#e6c46c')).join('')}<path d="M90 424 q80 60 160 0 M630 424 q80 60 160 0" fill="none" stroke="#a3352a" stroke-width="13"/>${man(108, 352, 178)}${C(276, 412, 46, '#ffd368', 'opacity=".28"')}${C(276, 412, 15, '#ffe9a8')}`)],
    [V(880, 520, `<defs><linearGradient id="mwC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c3a80"/><stop offset=".55" stop-color="#a2607a"/><stop offset="1" stop-color="#f0a46c"/></linearGradient></defs>${R(0, 0, 880, 520, 'url(#mwC)')}${C(650, 300, 62, '#ffe2a0')}<path d="M0 420 l110 -70 l130 60 l150 -96 l170 100 l140 -60 l180 70 v96 h-880z" fill="#5a3d63"/>`),
      V(880, 520, [['#f0d9ae', '#c8743a', 'パン'], ['#dfe9d2', '#5b8f62', '花'], ['#f3ead9', '#b5432f', '食'], ['#efe6d4', '#2c5d86', 'ゆ']].map(([w, a, t], i) => `<g transform="translate(${20 + i * 216} 0)">${i % 2 ? `<path d="M-8 268 h208 l-16 -36 h-176z" fill="#3a2a35"/>` : `<path d="M-12 268 L96 190 L204 268z" fill="#3a2a35"/>`}${R(0, 268, 192, 252, w)}${R(14, 366, 104, 88, '#ffe08a')}${R(134, 366, 44, 154, '#7a4a2a')}${many(6, k => `<path d="M${k * 32} 316 h32 v24 q-16 14 -32 0z" fill="${k % 2 ? '#fffaf0' : a}"/>`)}${R(48, 276, 96, 34, a)}${T(96, 302, t, 25, '#fffaf0')}</g>`).join('')),
      V(880, 520, `${[70, 820].map(x => R(x - 6, 250, 12, 270, '#2a2032') + `<path d="M${x - 26} 250 l8 -44 h36 l8 44z" fill="#ffe08a"/>` + C(x, 230, 66, '#ffe08a', 'opacity=".22"')).join('')}<g class="mw-walk">${man(330, 336, 200)}</g>`)],
    [V(880, 520, `${R(0, 0, 880, 520, '#1d4a80')}<path d="${many(22, i => `M${i * 40} 0 V520 `)}${many(13, i => `M0 ${i * 40} H880 `)}" stroke="#3b6aa3" stroke-width="1.4"/><g fill="none" stroke="#f2f6ff" stroke-width="5"><circle cx="440" cy="176" r="90" stroke-dasharray="16 11" class="mw-ring"/></g>${[['困りごと', 440, 88], ['しかけ', 562, 176], ['すき間', 440, 264], ['直す', 318, 176]].map(([t, x, y]) => `${R(x - 66, y - 27, 132, 52, '#f2f6ff', 'rx="6"')}${T(x, y + 9, t, 26, '#1d4a80')}`).join('')}<path d="M60 90 h150 v96 h-150z M60 138 h150 M700 70 h120 v140 h-120z M700 140 l60 -40 l60 40" fill="none" stroke="#cfe0fa" stroke-width="3"/>`),
      V(880, 520, `${R(130, 404, 620, 22, '#a8713f')}${R(160, 426, 20, 94, '#7a4e2c')}${R(700, 426, 20, 94, '#7a4e2c')}${[['先着', '#e8c98f', -7], ['くじ', '#f0b9a6', 4], ['交代', '#bfe0c8', -3], ['？', '#fffaf0', 6]].map(([t, f, r], i) => `<g transform="translate(${236 + i * 134} 358) rotate(${r})">${R(-52, -48, 104, 100, f, 'rx="5"')}${T(0, 15, t, 35, '#2a1c10')}</g>`).join('')}`),
      V(880, 520, `${who(236, 540, '#10294a', 1.25)}${who(640, 540, '#10294a', 1.25)}<path d="M294 446 l58 -66" stroke="#10294a" stroke-width="24" stroke-linecap="round"/><path d="M356 376 l20 -24" stroke="#f0c35a" stroke-width="10"/>`)]];
  const items = [...box.querySelectorAll('.mw-list > li')], N = 4, seal = ['席', '館', '札', '創'], go = i => items[i].querySelector('a').href;
  const st = box.querySelector('.mw-stage');
  st.innerHTML = `<div class="mw-v"><div class="mw-w"><div class="mw-disc"></div>${SETS.map((s, i) => `<div class="mw-set" data-i="${i}" style="transform:rotateY(${i * 90}deg)">${s.map((x, k) => `<div class="mw-l is-${k}">${x}</div>`).join('')}</div>`).join('')}</div></div>
    <div class="mw-dim"></div><div class="mw-top" aria-hidden="true"></div><div class="mw-foot" aria-hidden="true"></div><div class="mw-cur" aria-hidden="true"></div>
    <button type="button" class="mw-ar is-p" aria-label="前の場面へ回す">‹</button><button type="button" class="mw-ar is-n" aria-label="次の場面へ回す">›</button>`;
  const nav = document.createElement('div'); nav.className = 'mw-nav'; nav.setAttribute('role', 'group'); nav.setAttribute('aria-label', '場面をえらぶ');
  nav.innerHTML = items.map((li, i) => `<button type="button" data-go="${i}"><b aria-hidden="true">${seal[i]}</b><span>${li.dataset.short}</span></button>`).join(''); st.after(nav);
  box.querySelector('.mw-list').setAttribute('aria-live', 'polite');
  const w = st.querySelector('.mw-w'), v = st.querySelector('.mw-v'), sets = [...st.querySelectorAll('.mw-set')], btn = [...nav.querySelectorAll('button')];
  let cur = 0, a = 0, to = 0, raf = 0, k = 1;
  const lay = () => { const W = st.clientWidth, H = st.clientHeight; k = Math.min(1.12, Math.max(W / 1080, .38), H / 560); v.style.perspective = 2100 * k + 'px'; w.style.top = H - Math.round(46 * k + 16) + 'px'; draw(); };
  const draw = () => { w.style.transform = `scale3d(${k},${k},${k}) translateZ(-650px) rotateY(${(-a).toFixed(2)}deg)`;
    sets.forEach((s, i) => { let d = ((i * 90 - a) % 360 + 540) % 360 - 180; s.style.visibility = Math.abs(d) < 88 ? 'visible' : 'hidden'; }); };
  let t0 = 0, a0 = 0, ms = 1300; const run = now => { raf = 0; const t = Math.min(1, Math.max(0, (now - t0) / ms)), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; a = a0 + (to - a0) * e; draw(); if (t > .7) st.classList.remove('is-turn'); if (t < 1) raf = requestAnimationFrame(run); };
  const show = i => { cur = (i % N + N) % N; items.forEach((li, x) => { li.hidden = x !== cur; }); btn.forEach((b, x) => b.setAttribute('aria-pressed', String(x === cur))); };
  const spin = n => { to = n * 90; show(n); if (reduce) { a = to; draw(); return; } st.classList.add('is-turn'); cancelAnimationFrame(raf); t0 = performance.now(); a0 = a; raf = requestAnimationFrame(run); };
  const at = () => Math.round(to / 90);
  nav.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; let d = ((+b.dataset.go - cur) % N + N) % N; if (d === 3) d = -1; spin(at() + d); });
  st.querySelector('.is-p').addEventListener('click', () => spin(at() - 1)); st.querySelector('.is-n').addEventListener('click', () => spin(at() + 1));
  box.addEventListener('keydown', e => { if (e.target.closest('a')) return; if (e.key === 'ArrowRight') { e.preventDefault(); spin(at() + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); spin(at() - 1); } });
  let sx = null, sa = 0, mv = 0;
  st.addEventListener('pointerdown', e => { if (e.target.closest('button') || e.button) return; sx = e.clientX; sa = to; mv = 0; });
  addEventListener('pointermove', e => { if (sx === null) return; const d = e.clientX - sx; mv = Math.max(mv, Math.abs(d)); if (mv > 6 && !reduce) { cancelAnimationFrame(raf); raf = 0; a = sa - d / st.clientWidth * 110; draw(); } }, { passive: true });
  addEventListener('pointerup', e => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (mv <= 6) { if (e.target.closest && e.target.closest('.mw-stage')) location.href = go(cur); return; } spin(Math.round(sa / 90) + (d < -40 ? 1 : d > 40 ? -1 : 0)); });
  addEventListener('pointercancel', () => { if (sx !== null) { sx = null; spin(at()); } });
  show(0);
  const start = () => { box.classList.add('is-on'); lay(); if (window.ResizeObserver) new ResizeObserver(lay).observe(st); else addEventListener('resize', lay);
    const open = () => { if (st.classList.contains('is-open')) return; if (!reduce) { a = -58; draw(); } st.classList.add('is-open'); setTimeout(() => spin(0), reduce ? 0 : 350); };
    if (!('IntersectionObserver' in window)) return open(); const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); open(); } }, { threshold: .45 }); io.observe(st); };
  css.onload = css.onerror = start; document.head.appendChild(css);
})();
