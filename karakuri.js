/* ================================================================
   karakuri.js — 「AZAKEI として」のはじまり：歯車が 1 つ足りない、からくり（azakei.html・[data-karakuri]）
   ・困 → 仕 → （空き）→ 隙 → 直 の歯車。空きに「自」の歯車をはめると、ぜんぶがかみ合って回り、合言葉の掛け軸がおりる
   ・歯の数で速さが決まり、となりどうしは反対に回る（歯がかみ合う角度も計算）
   ・指やマウスで動かす・押すだけ・ボタン、のどれでもはめられる。はめたことは azakei_karakuri に（この端末の中だけ）
   ・見た目は karakuri.css。文は HTML にあり、このファイルがなくても読める
   ================================================================ */
(function () {
  const root = document.querySelector('[data-karakuri]'); if (!root) return;
  const box = root.querySelector('.kr-view'), KEY = 'azakei_karakuri', reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(''), rad = Math.PI / 180;
  const NAME = [['困', '#b5432f'], ['仕', '#2f5b45'], ['自', '#d99a2b'], ['隙', '#35557a'], ['直', '#7a4a2c']], N = [24, 16, 28, 14, 22];
  const WIDE = { w: 1200, h: 740, m: 10, p: [[170, 330], [334, 215], [502, 357], [637, 196], [785, 299]], spare: [330, 580], roll: [1040, 96, 250, 560, 40, 38] };
  const TALL = { w: 390, h: 712, m: 6, p: [[85, 120], [198, 161], [264, 275], [155, 338], [118, 439]], spare: [112, 612], roll: [292, 402, 142, 286, 21, 20.5] };
  const MOTTO = ['世の中の仕組みを理解し、', '自らで仕組みを創り出す。'];
  let G = null, on = false, raf = 0, th = 0, last = 0, drag = null, seen = true, sp = 0;

  const gear = (i, m) => { const n = N[i], r = m * n / 2, ro = r + m * .92, ri = r - m * 1.12, a = 2 * Math.PI / n; let d = '';
    for (let k = 0; k < n; k++) { const c = k * a, P = (R, t) => `${(Math.cos(c + t * a) * R).toFixed(1)} ${(Math.sin(c + t * a) * R).toFixed(1)}`; d += `${k ? 'L' : 'M'}${P(ri, -.33)}L${P(ro, -.15)}L${P(ro, .15)}L${P(ri, .33)}`; }
    const holes = r > 60 ? many(6, k => { const t = k * 60 * rad, q = r * .62; return `<circle cx="${(Math.cos(t) * q).toFixed(1)}" cy="${(Math.sin(t) * q).toFixed(1)}" r="${(r * .15).toFixed(1)}" fill="#f3e6c8" stroke="#2a1c10" stroke-width="${m * .22}"/>`; }) : '';
    return `<path d="${d}z" fill="${NAME[i][1]}" stroke="#2a1c10" stroke-width="${m * .3}" stroke-linejoin="round"/><circle r="${ri * .87}" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="${m * .22}"/>${holes}`; };
  const face = (i, m) => { const r = m * N[i] / 2; return `<circle r="${(r * .4).toFixed(1)}" fill="#fff8e6" stroke="#2a1c10" stroke-width="${m * .3}"/><text y="${(r * .17).toFixed(1)}" font-size="${(r * .5).toFixed(1)}" text-anchor="middle" font-weight="800" fill="#2a1c10">${NAME[i][0]}</text>`; };

  const build = () => {
    const wide = box.clientWidth > 620; if (G && G.wide === wide) return; G = { ...(wide ? WIDE : TALL), wide };
    const { w, h, m, p, spare, roll: [rx, ry, rw, rh, lh, fs] } = G;
    // かみ合う角度：となりの歯と歯のあいだに、歯が入るようにずらす
    G.ph = [0]; for (let i = 1; i < 5; i++) { const f = Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]); G.ph[i] = f + Math.PI + Math.PI / N[i] - (G.ph[i - 1] - f) * N[i - 1] / N[i]; }
    const R = N[2] * m / 2, q = p[4], col = (s, x) => [...s].map((c, k) => { const mk = '、。'.includes(c); return `<text x="${x + (mk ? fs * .62 : 0)}" y="${ry + lh * 1.75 + k * lh - (mk ? fs * .62 : 0)}" font-size="${fs}" text-anchor="middle" font-weight="800" fill="#2a1c10">${c}</text>`; }).join('');
    box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="歯車が 5 つならぶ、からくりの絵。まん中の歯車が 1 つ、はずれている"><defs><clipPath id="krC"><rect x="${rx - rw / 2 - 10}" y="${ry}" width="${rw + 20}" height="${rh}" class="kr-clip" style="transform-origin:0 ${ry}px"/></clipPath></defs>
      <g fill="none" stroke="#8a5a34" stroke-width="${m * 1.5}" stroke-linecap="round" opacity=".5"><path d="M${p.map(x => x.join(' ')).join('L')}"/></g>
      <g class="kr-belt" fill="none" stroke="#2a1c10" stroke-width="${m * .42}" stroke-dasharray="${m * 1.3} ${m * .7}"><path d="M${q[0]} ${q[1] - m * 3.2}L${rx - rw / 2 - m * 2.4} ${ry - m * 1.6}M${q[0]} ${q[1] + m * 3.2}L${rx - rw / 2 - m * 2.4} ${ry + m * 1.6}"/></g>
      <g class="kr-hole"><circle cx="${p[2][0]}" cy="${p[2][1]}" r="${R}" fill="#fff8e6" fill-opacity=".6" stroke="#b5432f" stroke-width="${m * .4}" stroke-dasharray="${m * 1.4} ${m}"/><text x="${p[2][0]}" y="${p[2][1] + m * 2.6}" font-size="${m * 7.4}" text-anchor="middle" font-weight="800" fill="#b5432f">？</text></g>
      <g clip-path="url(#krC)"><rect x="${rx - rw / 2}" y="${ry}" width="${rw}" height="${rh}" fill="#fffdf5" stroke="#b5432f" stroke-width="${m * .9}"/>${col(MOTTO[0], rx + rw * .2)}${col(MOTTO[1], rx - rw * .2)}</g>
      <g class="kr-rod" style="--d:${rh}px"><rect x="${rx - rw / 2 - m * 1.6}" y="${ry - m * .7}" width="${rw + m * 3.2}" height="${m * 1.6}" rx="${m * .8}" fill="#5a3420" stroke="#2a1c10" stroke-width="${m * .24}"/></g>
      <g><rect x="${rx - rw / 2 - m * 2.4}" y="${ry - m * 1.7}" width="${rw + m * 4.8}" height="${m * 3.2}" rx="${m * 1.6}" fill="#8a5a34" stroke="#2a1c10" stroke-width="${m * .3}"/>${many(9, k => `<path class="kr-tick" d="M${rx - rw / 2 + k * rw / 8} ${ry - m * 1.2}v${m * 2.2}" stroke="#2a1c10" stroke-opacity=".35" stroke-width="${m * .3}"/>`)}</g>
      ${[0, 1, 3, 4].map(i => `<g transform="translate(${p[i].join(' ')})"><g data-g="${i}">${gear(i, m)}</g>${face(i, m)}</g>`).join('')}
      <g class="kr-spare" data-spare><ellipse class="kr-sh" cy="${R + m * .4}" rx="${R * .8}" ry="${m * 1.1}" fill="#2a1c10" opacity=".22"/><g data-g="2">${gear(2, m)}</g>${face(2, m)}</g></svg>`;
    G.el = N.map((_, i) => box.querySelector(`[data-g="${i}"]`)); G.sp = box.querySelector('[data-spare]'); put(...(on ? p[2] : spare)); turn(th);
  };
  const put = (x, y) => { G.at = [x, y]; G.sp.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); };
  const turn = a => { for (let i = 0; i < 5; i++) { if (i > 1 && !on) { G.el[i].setAttribute('transform', `rotate(${(G.ph[i] / rad).toFixed(2)})`); continue; } const d = a * (N[0] / N[i]) * (i % 2 ? -1 : 1); G.el[i].setAttribute('transform', `rotate(${((G.ph[i] + d) / rad).toFixed(2)})`); } };
  const loop = t => { raf = 0; const dt = Math.min(.1, (t - last) / 1000 || 0); last = t;
    if (on) { sp += (.42 - sp) * Math.min(1, dt * 1.6); th += sp * dt; turn(th); } else turn(Math.sin(t / 260) * .022 * (Math.sin(t / 1400) > -.2 ? 1 : 0));
    if (seen && !reduce) raf = requestAnimationFrame(loop); };
  const wake = () => { if (!raf && seen && !reduce) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const btn = root.querySelector('[data-fit]'), msg = root.querySelector('[data-say]');
  const state = () => { root.classList.toggle('is-run', on); btn.textContent = on ? '歯車を、はずす' : '歯車を、はめる'; btn.setAttribute('aria-pressed', String(on)); msg.innerHTML = on ? '<b>動きました。</b>足りなかったのは、「自分」という歯車でした。困りごとを見つけても、しかけを考えても、自分でつくる人がいなければ、すき間は見つからず、直すこともできません。' : 'このからくりは、まだ動きません。<br>歯車が 1 つ、足りないからです。'; };
  const glide = (x, y, done) => { if (reduce) { put(x, y); return done && done(); } const [x0, y0] = G.at, t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / 520), e = 1 - Math.pow(1 - k, 3); put(x0 + (x - x0) * e, y0 + (y - y0) * e); if (k < 1) requestAnimationFrame(f); else if (done) done(); }; requestAnimationFrame(f); };
  const fit = v => { if (v === on) return; if (v) glide(...G.p[2], () => { on = true; sp = 0; try { localStorage.setItem(KEY, '1'); } catch (e) {} state(); turn(th); wake(); }); else { on = false; try { localStorage.removeItem(KEY); } catch (e) {} state(); glide(...G.spare); turn(0); wake(); } };
  btn.addEventListener('click', () => fit(!on));
  const pt = e => { const r = box.querySelector('svg').getBoundingClientRect(), k = G.w / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
  box.addEventListener('pointerdown', e => { if (on || !e.target.closest('[data-spare]')) return; const [x, y] = pt(e); drag = { dx: G.at[0] - x, dy: G.at[1] - y, mv: 0, x, y }; try { box.setPointerCapture(e.pointerId); } catch (er) {} e.preventDefault(); root.classList.add('is-drag'); });
  box.addEventListener('pointermove', e => { if (!drag) return; const [x, y] = pt(e); drag.mv = Math.max(drag.mv, Math.hypot(x - drag.x, y - drag.y)); put(x + drag.dx, y + drag.dy); });
  const drop = () => { if (!drag) return; const d = Math.hypot(G.at[0] - G.p[2][0], G.at[1] - G.p[2][1]), R = N[2] * G.m / 2, tap = drag.mv < 6; drag = null; root.classList.remove('is-drag'); if (tap || d < R * .9) fit(true); else glide(...G.spare); };
  box.addEventListener('pointerup', drop); box.addEventListener('pointercancel', () => { if (drag) { drag = null; root.classList.remove('is-drag'); glide(...G.spare); } });
  try { on = localStorage.getItem(KEY) === '1'; } catch (e) {}
  root.classList.add('is-js'); state(); build(); addEventListener('resize', build);
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; wake(); }).observe(box); wake();
  window.AZAKEI_KARAKURI = { N, WIDE, TALL };   // 点検用
})();
