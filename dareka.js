/* ================================================================
   dareka.js — 幕のむこうの、だれか（monogatari.html#dareka）
   ・決まりの設計台（chougou.js）でつくった決まりのまま、幕があくと、200 人のうちのだれか 1 人になる
   ・人も結果も、設計台と同じ計算（AZAKEI_200.calc）から出す。4 つの決まりだったらどうなったかも、同じ人で計算
   ・下の棒は、立場ごとに何人入れたか（引いた回数によらない、ほんとうの割合）
   ================================================================ */
(function () {
  const box = document.querySelector('[data-dareka]'), D = window.AZAKEI_200;
  if (!box || !D || !D.calc || !D.now) return;
  const { P } = D, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const all = t => Array(12).fill(t), yen = n => n.toLocaleString('ja-JP') + ' 円';
  const FOUR = [['来た順', { tiles: all('j'), k: 1 }], ['くじ', { tiles: all('k'), k: 1 }], ['値段', { tiles: all('n'), k: 1 }], ['入れかえ', { tiles: all('j'), k: 3 }]].map(([n, o]) => [n, D.calc(o)]);
  const top = f => new Set(P.slice().sort((a, b) => f(b) - f(a)).slice(0, 60).map(p => p.i));
  const early = top(p => p.min + p.u / 9), poor = D.poor;
  const GR = [['いちばん見たい人', p => p.gold], ['財布が小さい人', p => poor.has(p.i)], ['朝早く来る人', p => early.has(p.i)], ['どれでもない人', p => !p.gold && !poor.has(p.i) && !early.has(p.i)]];

  box.innerHTML = `<div class="vl-stage"><canvas aria-hidden="true"></canvas>
      <div class="vl-in" tabindex="-1"></div></div>
    <div class="vl-fair"><h3>どの立場だったら、入れた？</h3><p class="vl-rule"></p><ul></ul>
      <div class="vl-ask"><p></p><div><button type="button" data-v="yes">この決まりでいい</button><a href="#dai" class="vl-sub">決まりをつくり直す</a></div><p class="vl-ans" role="status"></p></div></div>`;
  const $ = q => box.querySelector(q), stage = $('.vl-stage'), inn = $('.vl-in');
  let who = null, tries = [], seen = new Set();

  /* ---- 幕（光の粒 200 が、20 本の糸にならぶ） ---- */
  const cv = $('canvas'), ctx = cv.getContext('2d'); let W = 0, H = 0, open = 0, goal = 0, t = 0, last = 0, raf = 0, on = false, burst = 0;
  const glow = c => { const e = document.createElement('canvas'); e.width = e.height = 64; const g = e.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, `rgba(${c},1)`); r.addColorStop(.22, `rgba(${c},.85)`); r.addColorStop(.3, `rgba(${c},.28)`); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return e; };
  const PALE = glow('214,226,250'), GOLD = glow('255,200,84');
  const at = (c, r) => {
    const l = c < 10, n = l ? c : 19 - c, e = open * open * (3 - 2 * open), edge = W > 700 ? .13 : .035;
    const x0 = (n + .5) / 20, x1 = (n + .5) / 10 * edge, sway = Math.sin(t * .9 + c * .55 + r * .28) * (W / 20) * .3 * (1 - e * .7);
    const x = (x0 + (x1 - x0) * e) * W; return [(l ? x : W - x) + sway, (r + .5) / 10 * H + Math.sin(t * .7 + c * .8) * 7];
  };
  const draw = () => {
    ctx.clearRect(0, 0, W, H); const z = Math.max(13, Math.min(24, W / 42));
    for (let c = 0; c < 20; c++) {
      ctx.beginPath(); for (let r = -1; r <= 10; r++) { const [x, y] = at(c, r); r < 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.strokeStyle = 'rgba(190,205,240,.2)'; ctx.lineWidth = 1; ctx.stroke();
    }
    P.forEach((p, i) => { if (who && who.i === p.i && burst > 0) return; const [x, y] = at(i % 20, Math.floor(i / 20)); ctx.globalAlpha = .62 + .3 * Math.sin(t * 1.6 + p.ph * 7); ctx.drawImage(PALE, x - z / 2, y - z / 2, z, z); });
    ctx.globalAlpha = 1;
    if (who && burst > 0 && burst < 1) {   // えらばれた 1 粒が、まん中へ来て、ふくらんで消える
      const [x, y] = at(who.i % 20, Math.floor(who.i / 20)), e = 1 - Math.pow(1 - Math.min(1, burst / .6), 3), b = Math.max(0, (burst - .55) / .45), s = z * (1.6 + e * 3) + b * b * Math.max(W, H) * 1.3;
      ctx.globalAlpha = 1 - b; ctx.drawImage(GOLD, x + (W / 2 - x) * e - s / 2, y + (H / 2 - y) * e - s / 2, s, s); ctx.globalAlpha = 1;
    }
  };
  const loop = ms => { raf = 0; const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms; t += dt; open += Math.max(-dt * 1.4, Math.min(dt * .8, goal - open)); if (burst > 0 && burst < 1) burst = Math.min(1, burst + dt / 1.5); draw(); if (on) raf = requestAnimationFrame(loop); };
  const kick = () => { if (reduce) { open = goal; burst = burst ? 1 : 0; draw(); } else if (!raf && on) raf = requestAnimationFrame(loop); };
  const size = () => { const b = stage.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!b.width) return; W = b.width; H = b.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); draw(); kick(); };

  /* ---- この人の結果 ---- */
  const pay = r => D.now.o.half && who.money < 1000 ? r.price / 2 : r.price;
  const why = r => {
    const o = D.now.o, how = r.inn.get(who.i), min = who.min;
    if (how) { const per = o.tiles.filter(x => x === how).length * 5, s = Math.floor(r.list[how].findIndex(p => p.i === who.i) / per) + 1, at = o.k > 1 ? `${s} 回めに、${r.t} 分` : `${r.t} 分`; return (how === 'n' ? `入場料 ${yen(pay(r))}をはらって、` : how === 'k' ? 'くじに当たって、' : `開場の ${min} 分前からならんで、`) + `${at}見られました。`; }
    const a = [];
    if (o.tiles.includes('n')) { const x = pay(r); a.push(who.money < x ? `入場料 ${yen(x)}には、財布のお金がたりない。` : Math.round(who.want * 200) * 10 < x ? `入場料 ${yen(x)}は、この人には高すぎた。` : '値段の席は、同じ額の人で先にうまった。'); }
    if (o.tiles.includes('k')) a.push('くじは、はずれ。');
    if (o.tiles.includes('j')) a.push(`開場の ${min} 分前にならんでも、前の人でうまった。`);
    return a.join('');
  };
  const wish = v => v > .85 ? 'どうしても見たい' : v > .6 ? 'かなり見たい' : v > .35 ? 'まあまあ見たい' : v > .15 ? '時間があれば' : 'なんとなく来た';
  const intro = () => { inn.className = 'vl-in is-intro'; inn.innerHTML = `<p>つくった決まりの教室に、あなたも来ます。でも、200 人のうちのだれになるかは、幕があくまで分かりません。</p><button type="button" class="vl-go" data-v="go">幕をあける</button>`; };
  const card = () => {
    const r = D.now.res, ok = r.inn.has(who.i), hit = tries.filter(Boolean).length;
    inn.className = 'vl-in is-card'; inn.innerHTML = `<p class="vl-k">あなたは、この人でした</p>
      <dl><div><dt>見たい気もち</dt><dd>${wish(who.want)}<i style="--v:${who.want.toFixed(2)}"></i></dd></div><div><dt>来る時刻</dt><dd>開場の ${who.min} 分前<i style="--v:${(who.min / 90).toFixed(2)}"></i></dd></div><div><dt>財布</dt><dd>${yen(who.money)}<i style="--v:${(who.money / 2000).toFixed(2)}"></i></dd></div></dl>
      <div class="vl-out ${ok ? 'is-ok' : ''}"><b>${ok ? '入れた' : '入れない'}</b><p>${why(r)}</p></div>
      <p class="vl-k2">同じ人が、ほかの決まりだったら</p>
      <ul class="vl-four">${FOUR.map(([n, x]) => { const y = x.inn.has(who.i); return `<li class="${y ? 'is-ok' : ''}"><b>${n}</b>${y ? '入れた' : '入れない'}</li>`; }).join('')}</ul>
      <button type="button" class="vl-go" data-v="go">もう一度、だれかになる</button>
      <p class="vl-tries">${tries.length} 回のうち、入れたのは ${hit} 回</p>`;
  };
  let busy = false;
  const become = () => {
    if (busy) return; busy = true;
    const next = () => {
      if (seen.size >= P.length) seen.clear();
      const rest = P.filter(p => !seen.has(p.i)); who = rest[Math.floor(Math.random() * rest.length)]; seen.add(who.i); tries.push(D.now.res.inn.has(who.i));
      goal = 1; burst = .001; kick();
      setTimeout(() => { card(); size(); inn.focus({ preventScroll: true }); busy = false; }, reduce ? 0 : 1150);
    };
    if (goal === 1) { inn.className = 'vl-in is-wait'; goal = 0; burst = 0; kick(); setTimeout(next, reduce ? 0 : 800); } else { inn.classList.add('is-wait'); next(); }
  };

  /* ---- 立場ごとの割合 ---- */
  const fair = () => {
    const { o, res } = D.now, c = k => o.tiles.filter(x => x === k).length * 5;
    $('.vl-rule').textContent = '設計台の、いまの決まり：' + [['来た順', c('j')], ['くじ', c('k')], ['値段', c('n')]].filter(x => x[1]).map(x => `${x[0]} ${x[1]} 席`).join('・') + (o.k > 1 ? `・${o.k} 回入れかえ` : '') + (o.half && c('n') ? '・半額あり' : '');
    const v = GR.map(([n, f]) => { const a = P.filter(f), y = a.filter(p => res.inn.has(p.i)).length; return { n, all: a.length, y, r: y / a.length }; }), lo = v.reduce((a, b) => b.r < a.r ? b : a);
    $('.vl-fair ul').innerHTML = v.map(x => `<li class="${x === lo ? 'is-lo' : ''}"><b>${x.n}</b><span class="vl-bar"><i style="width:${(x.r * 100).toFixed(1)}%"></i></span><em>${x.all} 人のうち <strong>${x.y}</strong> 人</em></li>`).join('');
    $('.vl-ask > p').textContent = `もし、いちばん入りにくい「${lo.n}」になったとしても、この決まりでいい？`; $('.vl-ans').textContent = ''; return lo;
  };
  box.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; if (b.dataset.v === 'go') become(); else { const lo = fair(); $('.vl-ans').textContent = lo.y ? `「${lo.n}」になっても、${lo.all} 人のうち ${lo.y} 人は入れます。では、入れなかった ${lo.all - lo.y} 人に、あなたは理由をどう話しますか。` : `「${lo.n}」は、1 人も入れません。その人たちに、あなたは理由をどう話しますか。`; } });
  document.addEventListener('azakei-kimari', () => { tries = []; seen.clear(); if (!busy && who) { who = null; goal = 0; burst = 0; intro(); size(); } fair(); });
  intro(); fair(); size(); addEventListener('resize', size);
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) kick(); }).observe(stage); else { on = true; kick(); }
})();
