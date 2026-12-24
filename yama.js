/* ================================================================
   yama.js — コンテストのはじまり：4 つの挑戦の山（contests.html・[data-yama]）
   ・進み具合は、下の本文（#business・#stockleague の .cstep）から読む。本文を直せば、山も変わる
   ・山を押すと近づき、休み場（段階）を押すと、その段階のこつが出る。横にすべらせる・← → でも動く
   ・空は、見ている時刻の色。ボタンで朝・昼・夕・夜に変えられる
   ・見た目は yama.css。このファイルがなくても、4 つの挑戦の入口は読める
   ================================================================ */
(function () {
  const root = document.querySelector('[data-yama]'); if (!root) return;
  const view = root.querySelector('.ym-view'), panel = root.querySelector('.ym-panel'), $ = s => root.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const steps = id => [...document.querySelectorAll(`#${id} .cstep li`)].map(li => ({ nm: li.querySelector('b').textContent, day: (li.querySelector('small') || {}).textContent || '', st: li.className.includes('done') ? 2 : li.className.includes('now') ? 1 : 0 }));
  const plan = a => a.map(nm => ({ nm, day: '', st: 0 }));
  const M = [
    { id: 'business', nm: 'ビジネスコンテスト', say: '一次選考を通過', stay: 1, x: 300, h: 330, w: 460, c: ['#d9694a', '#a8412f'], s: steps('business'), t: ['「だれが、いつ、困っているのか」まで言えるようになるまで、しぼる。', '最初の 1 つで決めない。ちがう仕組みの案を、3 つならべて比べる。', '知らない人が 1 回読んで、別の人に説明できるか。出す前に、ためしておく。', '通っても、完成ではない。いちばん弱いところを、先に自分で見つける。', '今回は届かなかった。でも、見つけた困りごとは残る。次の案は、そこから始められる。'] },
    { id: 'stockleague', nm: '日経ストックリーグ', say: '参加中', until: '2027-01-08', x: 690, h: 450, w: 580, c: ['#3f8f86', '#22605c'], s: steps('stockleague'), t: ['先に役わりを決める。調べる人、疑う人、まとめる人。', '「よさそうな会社」からではなく、「どんな世の中になってほしいか」から始める。', '選んだ理由と同じだけ、選ばなかった理由も書いておく。', '調べればわかることは、聞かない。会って初めてわかることを聞く。', '声に出して読む。つまった所は、まだ考えがつながっていない所。', 'しめ切りの前の日を、自分たちのしめ切りにする。', 'ほかのチームの考え方を、1 つ持ち帰る。'] },
    { id: 'audition', nm: '起業家オーディション', say: 'これから', x: 1070, h: 310, w: 440, c: ['#e0a63c', '#a87420'], s: plan(['構想をみがく', 'ピッチ練習', '本番']), t: ['「すごい」と言ってくれる人より、「なぜ？」と聞いてくれる人に見せる。', '1 分で話してみる。削っても残ったものが、いちばん伝えたいこと。', '答えられない質問は、宝もの。その場で書きとめて、持ち帰る。'] },
    { id: 'paper', nm: '論文作成', say: 'これから', x: 1370, h: 375, w: 450, c: ['#7d6bb0', '#50417f'], s: plan(['問いを立てる', '文献とデータ', '分析', '執筆']), t: ['答えが「はい」か「いいえ」で終わらない問いにする。', '自分の考えと反対のことを言っている資料を、かならず 1 つ読む。', '「同時に起きた」と「それが原因」を、分けて考える。', '結論から書いてみる。そこへ行くのに要らない段落は、消す。'] }
  ];
  const G = 860, many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(''), rnd = i => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); };
  const TIME = [['is-asa', '朝'], ['is-hiru', '昼'], ['is-yu', '夕'], ['is-yoru', '夜']], hr = new Date().getHours();
  let sky = hr < 5 || hr >= 18 ? 3 : hr < 8 ? 0 : hr < 16 ? 1 : 2, cur = -1, camp = 0, cw = 0, ch = 0, cam = null, raf = 0;

  M.forEach((m, i) => { const n = m.s.length, top = G - m.h; m.top = top;
    m.p = m.s.map((_, k) => { const t = (k + 1) / n; return k === n - 1 ? [m.x, top - 2] : [m.x + (k % 2 ? 1 : -1) * m.w * .5 * (1 - t) * .5, G - m.h * t * .96]; });
    m.o = [m.x + m.w * .12, G - 6]; const line = [m.o, ...m.p]; m.done = m.s.filter(s => s.st === 2).length; const d = a => 'M' + a.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L');
    const a = line[m.done], b = line[Math.min(m.done + 1, n)]; m.at = m.stay ? a : m.done ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : [m.o[0], m.o[1]];
    const L = m.x - m.w / 2, R = m.x + m.w / 2, sn = m.h * .2, j = k => (rnd(i * 9 + k) - .5) * 16;
    m.svg = `<g class="ym-m" data-m="${i}"><path d="M${m.x} ${top}L${m.x - m.w * .17 + j(1)} ${top + m.h * .36}L${m.x - m.w * .31 + j(2)} ${top + m.h * .58}L${L} ${G + 60}H${R}L${m.x + m.w * .33 + j(3)} ${top + m.h * .6}L${m.x + m.w * .15 + j(4)} ${top + m.h * .33}z" fill="${m.c[0]}"/>
      <path d="M${m.x} ${top}L${m.x + m.w * .15 + j(4)} ${top + m.h * .33}L${m.x + m.w * .33 + j(3)} ${top + m.h * .6}L${R} ${G + 60}H${m.x + m.w * .1}L${m.x + m.w * .02} ${top + m.h * .62}L${m.x + m.w * .06} ${top + m.h * .34}z" fill="${m.c[1]}"/>
      <path d="M${m.x} ${top}L${m.x - m.w * .17 * sn / (m.h * .36)} ${top + sn}l${m.w * .035} -${sn * .22}l${m.w * .03} ${sn * .34}l${m.w * .045} -${sn * .42}l${m.w * .03} ${sn * .3}L${m.x + m.w * .15 * sn / (m.h * .33)} ${top + sn * .95}z" fill="#fffaf0"/>
      <path d="${d(line)}" fill="none" stroke="#fffaf0" stroke-opacity=".75" stroke-width="3" stroke-dasharray="3 8" stroke-linecap="round"/>${m.done ? `<path class="ym-done" d="${d([...line.slice(0, m.done + 1), m.at])}" fill="none" stroke="#ffd35c" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>` : ''}</g>`; });
  const ridge = (y, a, s, c) => `<path fill="${c}" d="M-900 1100V${y}${many(35, k => `L${-900 + k * 100} ${(y - rnd(k + s) * a * (k % 2 ? 1 : .3)).toFixed(0)}`)}V1100z"/>`;
  const man = `<g class="ym-man"><path d="M-9 0L-4 -17L2 -17L9 0M-3 -30L10 -20M15 1L11 -26" stroke="#fffaf0" stroke-width="9" fill="none" stroke-linecap="round"/><circle cy="-43" r="11" fill="#fffaf0"/><path d="M-8 -16h15v-18h-15z" fill="#fffaf0" stroke="#fffaf0" stroke-width="5"/><path d="M-9 0L-4 -17L2 -17L9 0" stroke="#1c2740" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-6 -15h11l1 -19h-11z" fill="#1c2740"/><path d="M-13 -33h7v15h-7z" fill="#c8442f"/><path d="M3 -30L11 -20M15 1L11 -26" stroke="#1c2740" stroke-width="3.6" fill="none" stroke-linecap="round"/><circle cx="1" cy="-43" r="8" fill="#1c2740"/><path d="M-8 -45q9 -11 18 0z" fill="#c8442f"/></g>`;
  const tent = `<path d="M-24 0L0 -32L24 0z" fill="#fffaf0" stroke="#1c2740" stroke-width="3" stroke-linejoin="round"/><path d="M-8 0L0 -20L8 0z" fill="#1c2740"/>`;
  view.insertAdjacentHTML('afterbegin', `<svg role="group" aria-label="4 つの山の絵。山が 4 つの挑戦、道のとちゅうの休み場が段階を表す"><g data-l=".12"><g class="ym-stars">${many(46, i => `<circle cx="${(-300 + rnd(i) * 2200).toFixed(0)}" cy="${(-200 + rnd(i + 60) * 700).toFixed(0)}" r="${(1.2 + rnd(i + 9) * 2).toFixed(1)}" fill="#fff"/>`)}</g><g class="ym-sun"><circle cx="1130" cy="330" r="150" class="ym-halo"/><circle cx="1130" cy="330" r="74" class="ym-disc"/></g></g>
    <g data-l=".3" class="ym-far">${ridge(650, 170, 3, 'var(--r1)')}</g><g data-l=".5" class="ym-far">${ridge(740, 130, 40, 'var(--r2)')}</g>
    <g data-l=".7" class="ym-cl"><path d="M120 470h190a26 26 0 0 0 0-52h-24a44 44 0 0 0-84-14a34 34 0 0 0-56 20h-26a23 23 0 0 0 0 46z"/><path d="M930 520h170a24 24 0 0 0 0-48h-20a40 40 0 0 0-76-12a30 30 0 0 0-50 18h-24a21 21 0 0 0 0 42z"/></g>
    <g data-l="1">${[1, 3, 0, 2].map(i => M[i].svg).join('')}<path d="M-900 ${G}Q200 ${G - 26} 800 ${G}T2600 ${G}V1700H-900z" fill="var(--gr)"/>
    ${M.map((m, i) => `<g class="ym-ps" data-ps="${i}">${m.s.map((s, k) => `<g class="ym-c is-${s.st}" data-c="${i}-${k}" tabindex="-1"><g class="ym-dot"><circle r="24" fill="transparent"/><circle r="13" class="ym-r"/><text y="5" text-anchor="middle" class="ym-n">${s.st === 2 ? '済' : k + 1}</text></g><text class="ym-t" x="${k === m.s.length - 1 ? 0 : k % 2 ? 22 : -22}" y="${k === m.s.length - 1 ? -24 : 5}" text-anchor="${k === m.s.length - 1 ? 'middle' : k % 2 ? 'start' : 'end'}">${s.nm}</text></g>`).join('')}</g><g data-w="${i}" class="ym-who">${m.done ? man : tent}</g>`).join('')}</g>
    <g data-l="1.5" class="ym-fog"><path d="M-900 905Q-300 865 200 900T1300 895T2600 900V1900H-900z"/></g></svg>
    <div class="ym-sg">${M.map((m, i) => `<button type="button" class="ym-sign" data-go="${i}" style="--c:${m.c[1]}"><b>${m.nm}</b><small></small></button>`).join('')}</div><button type="button" class="ym-ar is-p" data-mv="-1" aria-label="前の山">‹</button><button type="button" class="ym-ar is-n" data-mv="1" aria-label="次の山">›</button><button type="button" class="ym-sky" data-sky></button>`);
  const svg = view.querySelector('svg'), lay = [...svg.querySelectorAll('[data-l]')], sg = [...view.querySelectorAll('.ym-sign')];
  const left = m => { if (!m.until) return null; const d = new Date(Date.now() + 9 * 36e5), t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()), n = Math.round((Date.parse(m.until) - t) / 864e5); return n >= 0 ? n : null; };
  const word = m => { const n = left(m); return n === null ? m.say : n ? `レポート提出まで ${n} 日` : '今日が、レポート提出日'; };
  sg.forEach((b, i) => { b.querySelector('small').textContent = word(M[i]); });
  const phone = () => cw < 760, wideCam = () => { const s = Math.max(cw / 1640, .42); return { x: 830, y: G, s, a: ch - (phone() ? 96 : 118) }; };
  const aim = () => { if (cur < 0) return wideCam(); const m = M[cur], head = phone() ? $('.ym-ttl').offsetTop + $('.ym-ttl').offsetHeight + 46 : 170, foot = 96; return { x: m.x + (phone() ? 0 : -cw * .1 / 1.3), y: G, s: Math.min((ch - head - foot) / m.h, phone() ? cw * .92 / m.w * 1.25 : 1.7), a: ch - foot }; };
  const draw = () => { const w = wideCam();
    lay.forEach(g => { const f = +g.dataset.l, s = w.s + (cam.s - w.s) * f, x = w.x + (cam.x - w.x) * f, a = w.a + (cam.a - w.a) * f; g.setAttribute('transform', `translate(${(cw / 2 - x * s).toFixed(1)} ${(a - G * s).toFixed(1)}) scale(${s.toFixed(4)})`); });
    const S = cam.s; M.forEach((m, i) => { const on = i === cur, k = (on ? 1 : .42) / S; m.p.forEach((q, j) => m.ce[j].setAttribute('transform', `translate(${q[0].toFixed(1)} ${q[1].toFixed(1)}) scale(${k.toFixed(3)})`)); m.we.setAttribute('transform', `translate(${m.at.map(v => v.toFixed(1)).join(' ')}) scale(${((on ? 1.05 : .72) / S).toFixed(3)})`);
      sg[i].style.transform = `translate(${(cw / 2 + (m.x - cam.x) * S).toFixed(1)}px,${(cam.a + 16).toFixed(1)}px) translateX(-50%)`; }); };
  M.forEach((m, i) => { m.ce = m.s.map((_, k) => svg.querySelector(`[data-c="${i}-${k}"]`)); m.we = svg.querySelector(`[data-w="${i}"]`); });
  const move = () => { const to = aim(), from = cam || to; cancelAnimationFrame(raf); if (reduce || !cam) { cam = to; return draw(); } const t0 = performance.now(), f = t => { const k = clamp((t - t0) / 1100, 0, 1), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; cam = {}; for (const q in to) cam[q] = from[q] + (to[q] - from[q]) * e; draw(); if (k < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
  const fill = () => { const m = M[cur]; M.forEach((q, i) => q.ce.forEach((e, k) => e.classList.toggle('is-sel', i === cur && k === camp))); if (!m) return; const s = m.s[camp];
    panel.innerHTML = `<div class="ym-head"><h2>${m.nm}</h2><p>${word(m)}</p><a href="#${m.id}">くわしく読む</a></div><ol class="ym-st">${m.s.map((q, k) => `<li class="is-${q.st}"><button type="button" data-k="${k}" aria-pressed="${k === camp}"><b>${q.nm}</b><small>${q.st === 2 ? '済' : q.st === 1 ? 'いま' : 'これから'}${q.day ? '・' + q.day : ''}</small></button></li>`).join('')}</ol><p class="ym-tip" aria-live="polite"><b>${s.nm}のこつ</b><span>${m.t[camp] || ''}</span></p>`; };
  const go = (i, k) => { const n = i < 0 ? -1 : (i + 4) % 4; if (n !== cur) { cur = n; if (cur >= 0) camp = k == null ? Math.min(M[cur].done, M[cur].s.length - 1) : k; } else if (k != null) camp = k; else if (cur >= 0 && !phone()) return go(-1);
    root.classList.toggle('is-near', cur >= 0); svg.querySelectorAll('[data-m],[data-ps],[data-w]').forEach(g => g.classList.toggle('is-off', cur >= 0 && +(g.dataset.m || g.dataset.ps || g.dataset.w) !== cur)); svg.querySelectorAll('[data-ps]').forEach(g => g.classList.toggle('is-on', +g.dataset.ps === cur)); sg.forEach((b, q) => b.setAttribute('aria-pressed', String(q === cur))); fill(); move(); };
  const step = d => go(cur < 0 ? (d > 0 ? 0 : 3) : (cur + d + 4) % 4);
  const setSky = () => { TIME.forEach((t, i) => root.classList.toggle(t[0], i === sky)); const b = $('[data-sky]'); b.innerHTML = `空の時刻<b>${TIME[sky][1]}</b>`; };
  let sx = null, moved = false;
  view.addEventListener('click', e => { if (moved) { moved = false; return; } const c = e.target.closest('[data-c]'), b = e.target.closest('button'), g = e.target.closest('[data-m],[data-w]');
    if (b && b.dataset.sky != null) { sky = (sky + 1) % 4; return setSky(); } if (b && b.dataset.mv) return step(+b.dataset.mv); if (b) return go(+b.dataset.go);
    if (c) { const [i, k] = c.dataset.c.split('-').map(Number); return i === cur ? go(i, k) : go(i); } if (g) { const i = +(g.dataset.m || g.dataset.w); if (i !== cur) go(i); } else if (cur >= 0 && !phone()) go(-1); });
  view.addEventListener('pointerdown', e => { sx = e.clientX; moved = false; }); addEventListener('pointerup', e => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 45 && view.contains(e.target)) { moved = true; step(d < 0 ? 1 : -1); setTimeout(() => { moved = false; }, 60); } }); addEventListener('pointercancel', () => { sx = null; });
  view.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } else if (e.key === 'Escape' && cur >= 0 && !phone()) go(-1); });
  panel.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; camp = +b.dataset.k; fill(); const n = panel.querySelector(`[data-k="${camp}"]`); if (n) n.focus({ preventScroll: true }); });
  const size = () => { const w = view.clientWidth, h = view.clientHeight; if (w === cw && h === ch) return; cw = w; ch = h; svg.setAttribute('viewBox', `0 0 ${cw} ${ch}`); if (phone() && cur < 0) { cam = null; return go(1); } cam = null; move(); };
  root.classList.add('is-js'); setSky(); size(); addEventListener('resize', size);
  window.AZAKEI_YAMA = { M };   // 点検用
})();
