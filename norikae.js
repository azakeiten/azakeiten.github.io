/* ================================================================
   norikae.js — 経済ラボ「連絡アプリ、みんなで乗りかえられる？」（sim.html#norikae・近づいてから読みこむ）
   ・クラス 30 人。新しい連絡アプリは便利だけど、みんなが使っていないと役に立たない（たとえ）
   ・1 人 1 人に「使っている人が何人いたら乗りかえるか」の数（しきい値）がある
   ・使う人が数をこえるたびに、次の人が乗りかえる。ドミノのようにつながるか、とちゅうで止まるか
   ・3 つの場面：0〜29 の階段／1 人だけちがう／先に乗りかえる人をつくる
   ・右の階段グラフに、ドミノの進み方を線でかく。見た目は norikae.css（nk-）
   ================================================================ */
(function () {
  const box = document.querySelector('[data-norikae]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  if (!document.querySelector('link[href^="norikae.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'norikae.css?v=' + ver; document.head.appendChild(l); }
  const KEY = 'azakei_norikae';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const N = 30;

  /* 席の並び（決まった並び）に、しきい値をちらす */
  let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const SEAT = [...Array(N).keys()];
  for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [SEAT[i], SEAT[j]] = [SEAT[j], SEAT[i]]; }
  const place = list => { const out = Array(N); list.forEach((t, k) => { out[SEAT[k]] = t; }); return out; };
  const STAIR = [...Array(N).keys()];                                   // 0, 1, 2, …, 29
  const ONE = STAIR.map(t => (t === 1 ? 2 : t));                         // 「1」の人だけ「2」に
  const REAL = [0, 0, 4, 4, 5, 5, 6, 7, 7, 8, 9, 10, 11, 12, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 26, 27, 29];
  const MODE = {
    kaidan: { nm: '0〜29 の階段', t: place(STAIR), hint: '「0 人でも乗りかえる」人から「29 人いたら乗りかえる」人まで、1 人ずつそろったクラスです。' },
    hitori: { nm: '1 人だけちがう', t: place(ONE), hint: '階段のクラスと、ちがうのは 1 人だけ。「1 人いたら乗りかえる」人が、「2 人いたら」に変わりました。' },
    sekkei: { nm: '先に乗りかえる人をつくる', t: place(REAL), hint: 'もっとふつうのクラス。すぐ乗りかえる人は 2 人だけです。何人に、だれに、先に乗りかえてもらう？' }
  };
  const MIS = [
    ['kaidan', '「0〜29 の階段」で、30 人ぜんぶが乗りかえるのを見る'],
    ['hitori', '「1 人だけちがう」で、ドミノがどこで止まるか見る'],
    ['sekkei', '先に頼む人を 2 人までにして、30 人ぜんぶを乗りかえさせる']
  ];
  const changed = MODE.hitori.t.findIndex((t, i) => t === 2 && MODE.kaidan.t[i] === 1);

  let done = []; try { done = JSON.parse(localStorage.getItem(KEY + '_m') || '[]'); } catch (e) {}
  let mode = 'kaidan', busy = false, k = 1, who = 'yasui';
  const tried = {};
  const X = n => 40 + n / N * 268, Y = m => 206 - m / N * 192;
  box.innerHTML = `<div class="nk">
    <ul class="nk-mis" aria-label="目標"></ul>
    <div class="nk-step">
      <div class="nk-seg" role="group" aria-label="クラスの場面">${Object.keys(MODE).map(m => `<button type="button" data-m="${m}" aria-pressed="${m === mode}">${MODE[m].nm}</button>`).join('')}</div>
      <p class="nk-hint" data-k="hint"></p>
      <div class="nk-tune" data-k="tune" hidden>
        <div><span class="nk-tl">先に乗りかえてもらう人</span><div class="nk-chips" role="group" aria-label="先に乗りかえてもらう人数">${[0, 1, 2, 3, 4].map(n => `<button type="button" data-n="${n}" aria-pressed="${n === k}">${n} 人</button>`).join('')}</div></div>
        <div><span class="nk-tl">だれに頼む？</span><div class="nk-chips" role="group" aria-label="頼む相手">${[['yasui', '乗りかえやすい人'], ['kata', 'なかなか乗りかえない人']].map(([v, t]) => `<button type="button" data-w="${v}" aria-pressed="${v === who}">${t}</button>`).join('')}</div></div>
      </div>
      <div class="nk-stage">
        <div class="nk-room">
          <p class="nk-board" aria-hidden="true">黒板</p>
          <div class="nk-class" data-k="cls" role="list" aria-label="クラス 30 人。数字は、使っている人が何人いたら乗りかえるか"></div>
          <p class="nk-legend"><span><i></i>前のアプリ</span><span><i class="is-new"></i>新しいアプリ</span><span><i class="is-help"></i>先に乗りかえた人</span></p>
        </div>
        <div class="nk-side">
          <p class="nk-count"><span>新しいアプリを使う人</span><b data-k="num">0</b><small>/ 30 人</small></p>
          <div class="nk-bar" aria-hidden="true"><i data-k="bar"></i></div>
          <figure class="nk-fig">
            <svg viewBox="0 0 320 236" role="img" aria-label="階段グラフ。横はいま使っている人、たては乗りかえたくなる人" data-k="svg">
              <g class="nk-ax">${[0, 10, 20, 30].map(n => `<line x1="${X(n)}" y1="${Y(0)}" x2="${X(n)}" y2="${Y(30)}" /><line x1="${X(0)}" y1="${Y(n)}" x2="${X(30)}" y2="${Y(n)}" /><text x="${X(n)}" y="${Y(0) + 15}" text-anchor="middle">${n}</text><text x="${X(0) - 7}" y="${Y(n) + 4}" text-anchor="end">${n}</text>`).join('')}</g>
              <line class="nk-diag" x1="${X(0)}" y1="${Y(0)}" x2="${X(30)}" y2="${Y(30)}" />
              <path class="nk-stair" data-k="stair" />
              <path class="nk-web" data-k="web" />
              <circle class="nk-stop" data-k="stop" r="9" cx="-20" cy="-20" />
              <circle class="nk-dot" data-k="dot" r="5" cx="${X(0)}" cy="${Y(0)}" />
            </svg>
            <figcaption><span><i class="is-stair"></i>乗りかえたくなる人</span><span><i class="is-diag"></i>ななめの線：使う人と同じ数</span></figcaption>
          </figure>
        </div>
      </div>
      <p class="nk-cap" data-k="cap" aria-live="polite"></p>
      <div class="nk-go"><button type="button" class="nk-run" data-a="run">新しいアプリを始める</button></div>
      <div class="nk-out" data-k="out" aria-live="polite"></div>
      <div class="nk-cmp" data-k="cmp" hidden></div>
    </div>
  </div>`;
  const $ = q => box.querySelector(q);
  const misDraw = () => { $('.nk-mis').innerHTML = MIS.map(([m, t]) => `<li class="${done.includes(m) ? 'is-done' : ''}"><span class="nk-chk" aria-hidden="true"></span>${t}<span class="sr-only">${done.includes(m) ? '（達成）' : '（まだ）'}</span></li>`).join(''); };
  const win = ks => {
    const got = ks.filter(m => !done.includes(m)); if (!got.length) return '';
    done = [...done, ...got];
    try { localStorage.setItem(KEY + '_m', JSON.stringify(done)); localStorage.setItem(KEY, String(done.length)); } catch (e) {}
    misDraw();
    if (done.length === MIS.length) setTimeout(() => window.AZAKEI_TALK && window.AZAKEI_TALK($('[data-k="out"]'), 'norikae', 'top'), 400);
    return `<p class="nk-win"><span aria-hidden="true">達</span>目標を達成：${got.map(m => MIS.find(x => x[0] === m)[1]).join('／')}</p>`;
  };
  /* 先に乗りかえてもらう人（しきい値 -1 として数える） */
  const helpers = () => {
    if (mode !== 'sekkei' || !k) return [];
    const t = MODE.sekkei.t, idx = [...Array(N).keys()].filter(i => t[i] > 0);
    idx.sort((a, b) => (who === 'yasui' ? t[a] - t[b] : t[b] - t[a]) || a - b);
    return idx.slice(0, k);
  };
  const eff = () => { const h = helpers(); return MODE[mode].t.map((t, i) => (h.includes(i) ? -1 : t)); };
  const F = (ts, c) => ts.filter(t => t <= c).length;
  const stairPath = ts => { let d = `M${X(0)} ${Y(F(ts, 0))}`; for (let n = 1; n <= N; n++) d += `H${X(n).toFixed(1)}V${Y(F(ts, Math.min(n, N))).toFixed(1)}`; return d; };
  const reset = () => {
    const M = MODE[mode], h = helpers(), ts = eff();
    $('[data-k="hint"]').textContent = M.hint;
    $('[data-k="tune"]').hidden = mode !== 'sekkei';
    $('[data-k="cls"]').innerHTML = M.t.map((t, i) => `<div class="nk-p${h.includes(i) ? ' is-help' : ''}${mode === 'hitori' && i === changed ? ' is-changed' : ''}" role="listitem" aria-label="${t} 人いたら乗りかえる${h.includes(i) ? '（先に乗りかえる）' : ''}"><span class="nk-ph" aria-hidden="true"></span><b>${t}</b><small>${h.includes(i) ? '先に' : mode === 'hitori' && i === changed ? '1→2' : '人で'}</small></div>`).join('');
    $('[data-k="num"]').textContent = '0'; $('[data-k="bar"]').style.width = '0%';
    $('[data-k="stair"]').setAttribute('d', stairPath(ts));
    $('[data-k="web"]').setAttribute('d', `M${X(0)} ${Y(0)}`);
    const dot = $('[data-k="dot"]'); dot.setAttribute('cx', X(0)); dot.setAttribute('cy', Y(0));
    $('[data-k="stop"]').setAttribute('cx', -20); $('[data-k="stop"]').classList.remove('is-on');
    $('[data-k="out"]').innerHTML = '';
    $('[data-k="cap"]').textContent = 'マスの数字は「使っている人が、何人いたら乗りかえるか」。ボタンを押すと、乗りかえが始まります。';
  };

  const run = async () => {
    busy = true; box.querySelectorAll('button').forEach(b => { b.disabled = true; });
    reset(); await sleep(250);
    const ts = eff(), cells = [...box.querySelectorAll('.nk-p')], h = helpers();
    const on = Array(N).fill(false);
    let c = h.length, round = 0, web = `M${X(c)} ${Y(c)}`;
    const show = n => { $('[data-k="num"]').textContent = String(n); $('[data-k="bar"]').style.width = (n / N * 100) + '%'; };
    if (h.length) {
      h.forEach(i => { on[i] = true; cells[i].classList.add('is-new', 'is-pop'); });
      $('[data-k="cap"]').textContent = `まず、頼んだ ${h.length} 人が先に乗りかえました。`;
      show(h.length); await sleep(700);
    }
    const dot = $('[data-k="dot"]'), path = $('[data-k="web"]');
    const step = reduce ? 0 : (mode === 'kaidan' ? 230 : 520);
    while (true) {
      const next = F(ts, c);
      // グラフ：ななめの線から、階段まで上がって、ななめの線へもどる
      web += `V${Y(next).toFixed(1)}`; path.setAttribute('d', web);
      dot.setAttribute('cx', X(c)); dot.setAttribute('cy', Y(next));
      if (next === c) break;
      round++;
      const fresh = []; ts.forEach((t, i) => { if (!on[i] && t <= c) { on[i] = true; fresh.push(i); } });
      fresh.forEach(i => cells[i].classList.add('is-new', 'is-pop'));
      $('[data-k="cap"]').textContent = `${round} 回め：使う人が ${c} 人なのを見て、${fresh.length} 人が乗りかえました。（数字が ${c} 以下の人）`;
      await sleep(step * .45);
      web += `H${X(next).toFixed(1)}`; path.setAttribute('d', web);
      dot.setAttribute('cx', X(next)); dot.setAttribute('cy', Y(next));
      c = next; show(c);
      await sleep(step * .55);
    }
    const all = c === N;
    if (!all) {
      const st = $('[data-k="stop"]'); st.setAttribute('cx', X(c)); st.setAttribute('cy', Y(c)); st.classList.add('is-on');
      cells.forEach((el, i) => { if (!on[i]) el.classList.add('is-stay'); });
    }
    const near = all ? 0 : Math.min(...ts.filter(t => t > c));
    $('[data-k="cap"]').textContent = all ? `${round} 回つながって、30 人ぜんぶが乗りかえました。` : `使う人が ${c} 人のとき、次に動く人がいません（いちばん近い人でも「${near} 人いたら」）。ドミノは ${c} 人で止まりました。`;
    tried[mode === 'sekkei' ? `sekkei-${k}-${who}` : mode] = { nm: mode === 'sekkei' ? `先に ${k} 人（${who === 'yasui' ? '乗りかえやすい人' : 'なかなか乗りかえない人'}）` : MODE[mode].nm, c, round, help: h.length };
    const ks = [];
    if (mode === 'kaidan' && all) ks.push('kaidan');
    if (mode === 'hitori' && !all) ks.push('hitori');
    if (mode === 'sekkei' && all && h.length <= 2) ks.push('sekkei');
    const why = mode === 'kaidan'
      ? '「0 人でも乗りかえる」1 人が動くと、それを見て「1 人いたら」の人が、その 2 人を見て「2 人いたら」の人が……。1 段ずつドミノのようにつながり、さいごは「29 人いたら」の人まで乗りかえました。グラフでは、点が階段とななめの線のあいだを、いちばん上まで登っています。'
      : mode === 'hitori'
        ? `ちがうのは 1 人だけ。なのに、はじめの 1 人のあと、「1 人いたら乗りかえる」人がいないので、だれも続きません。結果は 30 人と ${c} 人。グラフでは、階段がななめの線にふれたところで点が止まっています。クラスの気持ちの平均は、ほとんど同じです。平均や多数を見ても、ドミノが止まるかどうかはわかりません。`
        : all
          ? `先に乗りかえてもらった ${h.length} 人で、使う人が一気にふえ、その先はドミノが 30 人までつながりました。${who === 'kata' ? 'なかなか乗りかえない人に頼むと、ほうっておいても動く人の分まで、使う人がふえます。' : ''}${h.length > 2 ? 'もっと少ない人数で、全員に届く頼み方はないかな？' : ''}`
          : h.length === 0
            ? `だれにも頼まないと、すぐ乗りかえる 2 人だけで止まりました。次の人は「4 人いたら」。あと少しが、届きません。`
            : `${c} 人で止まりました。${who === 'yasui' ? '頼んだのは、もともと乗りかえやすい人。ほうっておいても、もうすぐ動いた人たちなので、使う人があまりふえません。' : 'あと少しで、次の人に届きます。'}`;
    $('[data-k="out"]').innerHTML = `<p class="nk-sum"><span>乗りかえた人<b class="${all ? 'is-ok' : 'is-bad'}">${c}<small> / 30 人</small></b></span><span>ドミノがつながった回数<b>${round}<small> 回</small></b></span><span>先に頼んだ人<b>${h.length}<small> 人</small></b></span></p><p class="nk-why">${why}</p>${win(ks)}`;
    if (window.AZAKEI_NOTE) window.AZAKEI_NOTE({ kaidan: 'nk-kaidan', hitori: 'nk-hitori', sekkei: 'nk-sekkei' }[mode]);
    $('[data-k="cmp"]').hidden = false;
    $('[data-k="cmp"]').innerHTML = `<p class="nk-ph2">ためした場面をくらべる</p><div class="nk-tw"><table><thead><tr><th scope="col">場面</th><th scope="col">乗りかえた人</th><th scope="col">つながった回数</th></tr></thead><tbody>${Object.values(tried).map(r => `<tr><th scope="row">${r.nm}</th><td>${r.c} 人</td><td>${r.round} 回</td></tr>`).join('')}</tbody></table></div>`;
    box.querySelectorAll('button').forEach(b => { b.disabled = false; }); busy = false;
  };

  box.addEventListener('click', e => {
    if (busy) return;
    const m = e.target.closest('[data-m]'), n = e.target.closest('[data-n]'), w = e.target.closest('[data-w]');
    if (m) { mode = m.dataset.m; box.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b === m))); reset(); return; }
    if (n) { k = +n.dataset.n; box.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', String(b === n))); reset(); return; }
    if (w) { who = w.dataset.w; box.querySelectorAll('[data-w]').forEach(b => b.setAttribute('aria-pressed', String(b === w))); reset(); return; }
    if (e.target.closest('[data-a="run"]')) run();
  });
  misDraw(); reset();
})();
