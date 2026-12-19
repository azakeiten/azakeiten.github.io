/* ================================================================
   sekigae.js — 経済ラボ「席がえ、交換したら全員得する？」（sim.html#sekigae・近づいてから読みこむ）
   ・6 人の席は、くじで決まった。でも、すわりたい席は人によってちがう
   ・3 つのやり方をくらべる：くじのまま／2 人ずつ交換／輪になって交換（だれかの席を指さして、輪になった人たちで回す）
   ・教室を上から見た図で、指さしの矢印と、席を移るようすを見せる。希望の順も、理由も、すべてたとえ
   ・見た目は sekigae.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-sekigae]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  if (!document.querySelector('link[href^="sekigae.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'sekigae.css?v=' + ver; document.head.appendChild(l); }
  const KEY = 'azakei_sekigae';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));

  /* 席（上から見た教室。前が黒板） */
  const S = [
    { k: 'A', nm: '窓ぎわの前', x: 140, y: 150 }, { k: 'B', nm: 'まん中の前', x: 300, y: 150 }, { k: 'C', nm: '廊下がわの前', x: 460, y: 150 },
    { k: 'D', nm: '窓ぎわの後ろ', x: 140, y: 290 }, { k: 'E', nm: 'まん中の後ろ', x: 300, y: 290 }, { k: 'F', nm: '廊下がわの後ろ', x: 460, y: 290 }
  ];
  /* スマホ（幅 560 まで）は、たて長の教室にする（文字を大きく読めるように） */
  const MQ = matchMedia('(max-width: 560px)');
  let narrow = MQ.matches;
  const WIDE = S.map(s => [s.x, s.y]), NARROW = [[65, 160], [180, 160], [295, 160], [65, 320], [180, 320], [295, 320]];
  const layout = () => S.forEach((s, i) => { [s.x, s.y] = (narrow ? NARROW : WIDE)[i]; });
  layout();
  const SPLIT = nm => nm.replace(/の(前|後ろ)$/, '\n$1').split('\n');
  /* 人：pref はすわりたい順（左ほど上）。くじでは、i 番めの人が i 番めの席 */
  const P = [
    { nm: 'あなた', s: 'あ', c: '#b5432f', pref: 'DAEBFC', why: '窓ぎわの後ろで、外を見ていたい' },
    { nm: 'ハル', s: 'ハ', c: '#b03a6a', pref: 'FBDAEC', why: '廊下がわの後ろなら、すぐ出られる' },
    { nm: 'ミナ', s: 'ミ', c: '#2f6b3a', pref: 'ACBDEF', why: '窓ぎわの前は、明るくて黒板が見やすい' },
    { nm: 'ソラ', s: 'ソ', c: '#2b5f8a', pref: 'CDAFBE', why: '廊下がわの前なら、部活へすぐ行ける' },
    { nm: 'リク', s: 'リ', c: '#8a6414', pref: 'ADECBF', why: '窓ぎわの前がいい。でも、くじはまん中の後ろ' },
    { nm: 'ユイ', s: 'ユ', c: '#5b3f8a', pref: 'BFACDE', why: 'まん中の前は、先生の声がよく聞こえる' }
  ];
  const rankOf = (p, si) => P[p].pref.indexOf(S[si].k) + 1;
  const NAME = { kuji: 'くじのまま', pair: '2 人ずつ交換', ring: '輪になって交換' };
  const HINT = {
    kuji: 'くじで決まった席に、そのまますわります。',
    pair: '「2 人とも、今より好きな席になる」組を見つけたら、その 2 人で席を取りかえます。取りかえたい組がなくなるまで、くり返します。',
    ring: '全員が「いちばんすわりたい席の人」を指さします。指さしをたどって輪になった人たちは、指さした席へ移ります。席が決まった人はぬけて、残った人でまた指さします。'
  };

  /* ---------- 教室の絵 ---------- */
  const arrowPath = (from, to) => {
    const a = S[from], b = S[to];
    if (from === to) return `M${a.x - 14} ${a.y - 32} C${a.x - 40} ${a.y - 84} ${a.x + 40} ${a.y - 84} ${a.x + 14} ${a.y - 32}`;
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len, bend = 34;
    const cx = (a.x + b.x) / 2 + nx * bend, cy = (a.y + b.y) / 2 + ny * bend;
    const shrink = (px, py, qx, qy, d) => { const l = Math.hypot(qx - px, qy - py); return [px + (qx - px) * d / l, py + (qy - py) * d / l]; };
    const [sx, sy] = shrink(a.x, a.y, cx, cy, 28), [ex, ey] = shrink(b.x, b.y, cx, cy, 30);
    return `M${sx.toFixed(1)} ${sy.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  };
  const roomSvg = () => narrow ? roomSvgN() : `<svg viewBox="0 0 600 370" class="sg-room" role="img" aria-label="教室を上から見た図。前に黒板、左が窓、右が廊下。机が前に 3 つ、後ろに 3 つ">
    <defs><marker id="sg-ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>
    <rect x="6" y="6" width="588" height="358" rx="16" class="sg-floor"/>
    <rect x="160" y="18" width="280" height="22" rx="4" class="sg-board"/><text x="300" y="34" class="sg-bt">黒板</text>
    ${[70, 170, 270].map(y => `<rect x="8" y="${y}" width="10" height="80" rx="3" class="sg-win"/>`).join('')}<text x="34" y="360" class="sg-side">窓</text>
    <rect x="582" y="250" width="10" height="90" rx="3" class="sg-door"/><text x="566" y="360" class="sg-side" text-anchor="end">廊下</text>
    ${S.map((s, i) => `<g class="sg-desk" data-s="${i}"><rect x="${s.x - 58}" y="${s.y + 8}" width="116" height="40" rx="8"/><text x="${s.x}" y="${s.y + 34}">${s.nm}</text></g>`).join('')}
    <g class="sg-arrows"></g>
    ${P.map((p, i) => `<g class="sg-tk" data-p="${i}" style="transform:translate(${S[i].x}px,${S[i].y - 6}px)"><circle r="23" fill="${p.c}"/><text y="7">${p.s}</text><g class="sg-rk"><circle cx="18" cy="-18" r="11"/><text x="18" y="-14"></text></g></g>`).join('')}
  </svg>`;

  const roomSvgN = () => `<svg viewBox="0 0 360 440" class="sg-room is-n" role="img" aria-label="教室を上から見た図。前に黒板、左が窓、右が廊下。机が前に 3 つ、後ろに 3 つ">
    <defs><marker id="sg-ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>
    <rect x="6" y="6" width="348" height="428" rx="16" class="sg-floor"/>
    <rect x="90" y="16" width="180" height="28" rx="4" class="sg-board"/><text x="180" y="36" class="sg-bt">黒板</text>
    ${[80, 180, 280].map(y => `<rect x="8" y="${y}" width="10" height="80" rx="3" class="sg-win"/>`).join('')}<text x="26" y="426" class="sg-side">窓</text>
    <rect x="342" y="300" width="10" height="90" rx="3" class="sg-door"/><text x="334" y="426" class="sg-side" text-anchor="end">廊下</text>
    ${S.map((s, i) => { const [a, b] = SPLIT(s.nm); return `<g class="sg-desk" data-s="${i}"><rect x="${s.x - 53}" y="${s.y + 14}" width="106" height="58" rx="8"/><text x="${s.x}" y="${s.y + 38}">${a}</text><text x="${s.x}" y="${s.y + 62}">${b}</text></g>`; }).join('')}
    <g class="sg-arrows"></g>
    ${P.map((p, i) => `<g class="sg-tk" data-p="${i}" style="transform:translate(${S[i].x}px,${S[i].y - 6}px)"><circle r="23" fill="${p.c}"/><text y="7">${p.s}</text><g class="sg-rk"><circle cx="19" cy="-19" r="13"/><text x="19" y="-14"></text></g></g>`).join('')}
  </svg>`;

  /* ---------- 画面 ---------- */
  const MIS = [
    ['pair', '「2 人ずつ交換」で、交換が止まるところを見る'],
    ['ring', '「輪になって交換」で、第 1 希望の席にすわれる人を 5 人にする'],
    ['all', '3 つのやり方を全部ためして、くらべる']
  ];
  let done = []; try { done = JSON.parse(localStorage.getItem(KEY + '_m') || '[]'); } catch (e) {}
  const chip = (p, k, cur) => `<span class="sg-chip${k === cur ? ' is-cur' : ''}" title="${S.find(s => s.k === k).nm}">${S.find(s => s.k === k).nm.replace('の', '')}</span>`;
  box.innerHTML = `<div class="sg">
    <ul class="sg-mis" aria-label="目標"></ul>
    <div class="sg-step">
      <div class="sg-seg" role="group" aria-label="席の決め方"><button type="button" data-m="kuji" aria-pressed="false">くじのまま</button><button type="button" data-m="pair" aria-pressed="true">2 人ずつ交換</button><button type="button" data-m="ring" aria-pressed="false">輪になって交換</button></div>
      <p class="sg-hint" data-k="hint"></p>
      <div class="sg-stage">${roomSvg()}<p class="sg-cap" data-k="cap" aria-live="polite">くじで決まった席です。丸の右上の数字は「何番めにすわりたい席か」。</p></div>
      <div class="sg-go"><button type="button" class="sg-run" data-a="run">交換をはじめる</button><button type="button" class="sg-back" data-a="reset">くじの席にもどす</button></div>
      <div class="sg-out" data-k="out" aria-live="polite"></div>
      <div class="sg-cmp" data-k="cmp" hidden></div>
    </div>
    <details class="sg-pref"><summary>6 人の「すわりたい順」を見る（たとえ）</summary><div class="sg-tw"><table><thead><tr><th scope="col">人</th><th scope="col">すわりたい順（左ほど上）</th><th scope="col">わけ</th></tr></thead><tbody data-k="pref"></tbody></table></div></details>
  </div>`;
  const $ = s => box.querySelector(s);
  let seat = [0, 1, 2, 3, 4, 5], meth = 'pair', busy = false;
  const tried = {};
  const misDraw = () => { $('.sg-mis').innerHTML = MIS.map(([k, t]) => `<li class="${done.includes(k) ? 'is-done' : ''}"><span class="sg-chk" aria-hidden="true"></span>${t}<span class="sr-only">${done.includes(k) ? '（達成）' : '（まだ）'}</span></li>`).join(''); };
  const win = ks => {
    const got = ks.filter(k => !done.includes(k)); if (!got.length) return '';
    done = [...done, ...got];
    try { localStorage.setItem(KEY + '_m', JSON.stringify(done)); localStorage.setItem(KEY, String(done.length)); } catch (e) {}
    misDraw();
    if (done.length === MIS.length) setTimeout(() => window.AZAKEI_TALK && window.AZAKEI_TALK($('[data-k="out"]'), 'sekigae', 'top'), 400);
    return `<p class="sg-win"><span aria-hidden="true">達</span>目標を達成：${got.map(k => MIS.find(m => m[0] === k)[1]).join('／')}</p>`;
  };
  const place = () => {
    P.forEach((p, i) => {
      const g = box.querySelector(`.sg-tk[data-p="${i}"]`), s = S[seat[i]], r = rankOf(i, seat[i]);
      g.style.transform = `translate(${s.x}px,${s.y - 6}px)`;
      g.querySelector('.sg-rk text').textContent = r;
      g.classList.toggle('is-top', r === 1);
    });
    $('[data-k="pref"]').innerHTML = P.map((p, i) => `<tr><th scope="row"><i aria-hidden="true" style="background:${p.c}">${p.s}</i>${p.nm}</th><td><span class="sg-chips">${[...p.pref].map(k => chip(i, k, S[seat[i]].k)).join('')}</span></td><td>${p.why}</td></tr>`).join('');
  };
  const arrows = (list, cls) => { $('.sg-arrows').innerHTML = list.map(([p, to, hot]) => `<path d="${arrowPath(seat[p], to)}" class="sg-ar${hot ? ' is-hot' : ''}${cls ? ' ' + cls : ''}" style="stroke:${P[p].c}" marker-end="url(#sg-ah)"/>`).join(''); };
  const cap = t => { $('[data-k="cap"]').textContent = t; };
  const reset = () => { seat = [0, 1, 2, 3, 4, 5]; arrows([]); place(); $('[data-k="out"]').innerHTML = ''; cap('くじで決まった席です。丸の右上の数字は「何番めにすわりたい席か」。'); $('[data-a="run"]').textContent = meth === 'kuji' ? 'このまま決める' : '交換をはじめる'; };

  /* いちばんすわりたい席（まだ決まっていない人の席の中で） */
  const topFree = (p, free) => { for (const k of P[p].pref) { const si = S.findIndex(s => s.k === k); const owner = seat.indexOf(si); if (free.includes(owner)) return si; } return seat[p]; };

  const run = async () => {
    busy = true; box.querySelectorAll('.sg-seg button, .sg-go button').forEach(b => { b.disabled = true; });
    reset(); await sleep(300);
    let note = '', gap = '';
    if (meth === 'kuji') {
      cap('くじのまま。席は動きません。');
      gap = 'sr-kuji';
    } else if (meth === 'pair') {
      let n = 0;
      for (;;) {
        let found = null;
        for (let i = 0; i < 6 && !found; i++) for (let j = i + 1; j < 6 && !found; j++) if (rankOf(i, seat[j]) < rankOf(i, seat[i]) && rankOf(j, seat[i]) < rankOf(j, seat[j])) found = [i, j];
        if (!found) break;
        const [i, j] = found;
        arrows([[i, seat[j], 1], [j, seat[i], 1]]); cap(`${P[i].nm}と${P[j].nm}は、2 人とも相手の席のほうがいい。取りかえよう。`);
        await sleep(1300);
        [seat[i], seat[j]] = [seat[j], seat[i]]; arrows([]); place(); n++;
        await sleep(1100);
      }
      /* 止まったあと：みんなの指さしを見せると、3 人の輪がかくれている */
      const free = [0, 1, 2, 3, 4, 5].filter(p => rankOf(p, seat[p]) > 1);
      arrows(free.map(p => [p, topFree(p, [0, 1, 2, 3, 4, 5]), [0, 2, 3].includes(p)]), 'is-ghost');
      cap(`${n} 組が交換して、止まりました。もう「2 人とも得をする組」はありません。`);
      note = 'でも、指さしを見てください。あなたはソラの席、ソラはミナの席、ミナはあなたの席を指さしています。3 人がいっせいに回れば、3 人とも第 1 希望になれるのに、2 人ずつでは、この輪は見つかりません。';
      gap = 'sr-pair';
    } else {
      let free = [0, 1, 2, 3, 4, 5], round = 0;
      while (free.length) {
        round++;
        const to = {}; free.forEach(p => { to[p] = topFree(p, free); });
        arrows(free.map(p => [p, to[p], 0])); cap(`${round} 回め：まだ席が決まっていない ${free.length} 人が、いちばんすわりたい席の人を指さします。`);
        await sleep(1400);
        /* 輪を見つける：指さしをたどって、もどってきたら輪 */
        const ownerOf = si => seat.indexOf(si), inRing = new Set(), cycles = [];
        free.forEach(st => { const path = []; let p = st; while (!path.includes(p) && free.includes(p)) { path.push(p); p = ownerOf(to[p]); } const k = path.indexOf(p); if (k >= 0 && !inRing.has(p)) { const cy = path.slice(k); cy.forEach(x => inRing.add(x)); cycles.push(cy); } });
        const ring = [...inRing];
        arrows(free.map(p => [p, to[p], inRing.has(p)]));
        cap(cycles.map(cy => cy.length === 1 ? `${P[cy[0]].nm}の指さしは、自分の席。ここに決まりです。` : `${cy.length} 人の輪（${cy.map(p => P[p].nm).join(' → ')} → ${P[cy[0]].nm}）`).join('　') + (cycles.some(cy => cy.length > 1) ? '。指さした席へ、いっせいに移ります。' : ''));
        await sleep(1400);
        const next = seat.slice(); ring.forEach(p => { next[p] = to[p]; }); seat = next;
        arrows([]); place();
        free = free.filter(p => !inRing.has(p));
        await sleep(1100);
      }
      cap('全員の席が決まりました。');
      note = 'あなた・ソラ・ミナの 3 人の輪と、ハル・ユイの 2 人の輪で、5 人が第 1 希望になりました。だれも、くじの席より悪くはなっていません。でもリクは、ほしかった窓ぎわの前がもう決まっていて、くじの席のまま。輪で交換しても、はじめに持っている席の運は残ります。';
      gap = 'sr-ring';
    }
    const ranks = P.map((p, i) => rankOf(i, seat[i]));
    const firsts = ranks.filter(r => r === 1).length, avg = ranks.reduce((a, b) => a + b, 0) / 6;
    tried[meth] = { firsts, avg, ranks };
    const ks = []; if (meth === 'pair') ks.push('pair'); if (meth === 'ring' && firsts >= 5) ks.push('ring'); if (Object.keys(tried).length === 3) ks.push('all');
    const GAP = { 'sr-kuji': 'すわりたい席に、すわれない人が多いまま', 'sr-pair': '3 人以上の輪になっている「みんなの得」が、2 人ずつでは見つからない', 'sr-ring': 'くじで悪い席を引いた人は、交換に出せる席も人気がなく、あまり良くならない' };
    $('[data-k="out"]').innerHTML = `<p class="sg-sum"><span>第 1 希望の人<b>${firsts}<small> / 6 人</small></b></span><span>何番めの席か（平均）<b>${avg.toFixed(1)}</b></span><span>くじより悪くなった人<b>0<small> 人</small></b></span></p>${note ? `<p class="sg-why">${note}</p>` : '<p class="sg-why">くじは公平です。でも、ほしい席と、くじの席がずれたままの人がたくさんいます。</p>'}<p class="sg-gap"><span aria-hidden="true">隙</span><b>すき間</b>${GAP[gap]}</p>${win(ks)}`;
    if (window.AZAKEI_NOTE) window.AZAKEI_NOTE(gap);
    const ms = ['kuji', 'pair', 'ring'].filter(m => tried[m]);
    $('[data-k="cmp"]').hidden = false;
    $('[data-k="cmp"]').innerHTML = `<p class="sg-ph">ためしたやり方をくらべる</p><div class="sg-tw"><table><thead><tr><th scope="col">やり方</th>${P.map(p => `<th scope="col">${p.nm}</th>`).join('')}<th scope="col">第 1 希望</th></tr></thead><tbody>${ms.map(m => `<tr><th scope="row">${NAME[m]}</th>${tried[m].ranks.map(r => `<td${r === 1 ? ' class="is-1"' : ''}>${r} 番め</td>`).join('')}<td><b>${tried[m].firsts} 人</b></td></tr>`).join('')}</tbody></table></div>${ms.length === 3 ? '<div class="sg-fact"><p><b>本当の世界では</b>指さしをたどって輪で交換するやり方は「トップ・トレーディング・サイクル」とよばれ、経済学者のゲールが考え、シャプレーとスカーフが 1974 年の論文で発表したと説明されています。シャプレーは、この分野の研究で 2012 年にノーベル経済学賞を受けました。</p><p>この考え方は、腎臓の交換にも使われています。家族に腎臓をあげたくても、体の型が合わないことがあります。そういうペアどうしが輪になって、別のペアの患者さんにあげ合う仕組みで、経済学者のロスたちが 2004 年ごろに考えを広げたと説明されています。お金を使わずに、交換でみんなが得をする仕組みです。</p><p class="sg-small">席、すわりたい順、わけは、すべてたとえです。</p></div>' : `<p class="sg-small">あと ${3 - ms.length} つのやり方もためして、くらべてみよう。</p>`}`;
    box.querySelectorAll('.sg-seg button, .sg-go button').forEach(b => { b.disabled = false; }); busy = false;
  };

  const relayout = () => {
    if (MQ.matches === narrow) return;
    if (busy) { setTimeout(relayout, 400); return; }
    narrow = MQ.matches; layout();
    const old = $('.sg-room'); old.insertAdjacentHTML('afterend', roomSvg()); old.remove();
    arrows([]); place();
  };
  if (MQ.addEventListener) MQ.addEventListener('change', relayout);
  box.addEventListener('click', e => {
    if (busy) return;
    const m = e.target.closest('[data-m]');
    if (m) { meth = m.dataset.m; box.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b === m))); $('[data-k="hint"]').textContent = HINT[meth]; reset(); return; }
    const a = e.target.closest('[data-a]');
    if (!a) return;
    if (a.dataset.a === 'run') run();
    if (a.dataset.a === 'reset') reset();
  });
  $('[data-k="hint"]').textContent = HINT[meth];
  misDraw(); reset();
  window.AZAKEI_SEKIGAE = { P, S, rankOf };
})();
