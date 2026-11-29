/* ================================================================
   cf.js — 経済ラボ：クラウドファンディングで集めよう（リターンの値段づけ・近づいてから読みこむ）
   ・文化祭で大きな「経済すごろく」の盤をつくるために、12 万円を集める（たとえの企画）
   ・3 つのリターン（ステッカー・T シャツ・名前入りの記念プレート）の値段を決めて、募集を始める
   ・60 人の応援者（ライト 30・ファン 20・大ファン 10）は、それぞれ「いくらまでなら出す」が決まっていて、
     いちばん得だと思うリターンを 1 つ選ぶ（どれも高すぎれば応援しない）
   ・目標にとどかなければ 0 円（オール・オア・ナッシング）。とどいたら、集まったお金 − リターンの原価 が手元に残る
   ・値段の段階をつくると、払える額がちがう人から、それぞれ集められる（価格差別）
   ・人数・金額はすべてたとえ。自己ベストは azakei_cf（手元に残ったお金・円）。見た目は cf.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-cf]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="cf.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'cf.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'azakei_cf', GOAL = 120000;
  // [リターン, 印, 原価, 値段の候補, 色]
  const RT = [
    ['ステッカー', '貼', 200, [500, 1000, 1500], '#e0a33a'],
    ['T シャツ', '衣', 1500, [3000, 4000, 5000], '#2f7a8a'],
    ['名前入りの記念プレート', '名', 3000, [5000, 10000, 20000], '#7a4fb0']
  ];
  // 応援者のタイプ：[名前, 人数, それぞれのリターンに出してもいい額（ステッカー・T シャツ・プレート）]
  const TYPE = [['ライト', 30, [800, 2500, 4000]], ['ファン', 20, [1200, 4500, 9000]], ['大ファン', 10, [1500, 6000, 18000]]];
  const yen = n => Math.round(n).toLocaleString() + ' 円';
  let price = [1, 1, 0], running = false;
  const best = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const people = () => { const a = []; TYPE.forEach(([nm, n, v], t) => { for (let k = 0; k < n; k++) { const f = 0.8 + Math.random() * 0.4; a.push({ t, v: v.map(x => x * f) }); } }); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const choose = (p, P) => { let bi = -1, bs = 0; P.forEach((pr, k) => { const s = p.v[k] - pr; if (s >= bs) { bs = s; bi = k; } }); return bi; };
  const setup = () => {
    const b = best();
    box.innerHTML = `<div class="cf-head">
        <div class="cf-art" aria-hidden="true"><span>双</span><i></i><i></i><i></i><i></i></div>
        <div><p class="cf-kicker">プロジェクト（たとえ）</p><h3 class="cf-h">文化祭に、大きな経済すごろくの盤を</h3>
        <p class="cf-p">目標は <b>${yen(GOAL)}</b>。とどかなければ 1 円も受け取れません。応援してくれる人は 60 人。3 つのリターンの値段を決めて、募集を始めよう。高すぎると応援されず、安すぎると目標にとどきません。</p>
        <p class="cf-best">${b ? `自己ベスト 手元に <b>${yen(b)}</b>` : 'はじめてのクラウドファンディング'}</p></div></div>
      <div class="cf-rts">${RT.map((r, k) => `<div class="cf-rt" style="--c:${r[4]}"><span class="cf-ri" aria-hidden="true">${r[1]}</span><div><b>${r[0]}</b><small>1 つつくるのに ${yen(r[2])}</small></div>
        <div class="cf-ps" role="radiogroup" aria-label="${r[0]}の値段">${r[3].map((p, j) => `<button type="button" role="radio" aria-checked="${price[k] === j}" data-r="${k}" data-p="${j}">${p.toLocaleString()}<small>円</small></button>`).join('')}</div></div>`).join('')}</div>
      <button type="button" class="cf-go" data-a="run">募集を始める</button>`;
  };
  const run = async () => {
    if (running) return; running = true;
    const P = RT.map((r, k) => r[3][price[k]]), ps = people();
    box.innerHTML = `<div class="cf-live">
      <div class="cf-goal"><p><span>集まったお金</span><b data-k="sum">0 円</b><small>目標 ${yen(GOAL)}</small></p><div class="cf-bar"><i data-k="bar"></i><em class="cf-gl" aria-hidden="true"></em></div></div>
      <div class="cf-crowd" data-k="crowd">${ps.map((p, k) => `<i class="cf-man is-t${p.t}" style="--k:${k}"></i>`).join('')}</div>
      <ul class="cf-cnt">${RT.map((r, k) => `<li style="--c:${r[4]}"><span aria-hidden="true">${r[1]}</span>${r[0]}<b data-k="c${k}">0</b></li>`).join('')}<li class="is-no"><span aria-hidden="true">−</span>応援しない<b data-k="cn">0</b></li></ul>
      <p class="cf-msg" data-k="msg" aria-live="polite">募集スタート！</p></div>`;
    const K = k => box.querySelector(`[data-k="${k}"]`), men = box.querySelectorAll('.cf-man');
    let sum = 0, cost = 0; const cnt = [0, 0, 0], none = [0, 0, 0], byType = TYPE.map(() => [0, 0, 0, 0]);
    for (let k = 0; k < ps.length; k++) {
      const c = choose(ps[k], P);
      if (c >= 0) { sum += P[c]; cost += RT[c][2]; cnt[c]++; men[k].classList.add('is-r' + c); K('c' + c).textContent = cnt[c]; byType[ps[k].t][c]++; }
      else { men[k].classList.add('is-no'); none[ps[k].t]++; byType[ps[k].t][3]++; K('cn').textContent = none.reduce((a, b) => a + b, 0); }
      K('sum').textContent = yen(sum); K('bar').style.width = Math.min(100, sum / GOAL / 1.6 * 100) + '%';
      if (sum >= GOAL && !box.querySelector('.cf-goal.is-hit')) { box.querySelector('.cf-goal').classList.add('is-hit'); K('msg').textContent = '目標達成！ まだ応援が続いています。'; }
      if (!reduce) await new Promise(r => setTimeout(r, 55));
    }
    running = false;
    result(P, sum, cost, cnt, byType);
  };
  const result = (P, sum, cost, cnt, byType) => {
    const hit = sum >= GOAL, keep = hit ? sum - cost : 0, prev = best(), isBest = keep > prev;
    if (isBest) try { localStorage.setItem(KEY, String(Math.round(keep))); } catch (e) {}
    const tip = !hit ? (P[2] >= 20000 ? 'プレートが高すぎて、大ファンもT シャツにとどまったかも。いちばん高いリターンは、大ファンが「出してもいい」額に合わせよう。' : P[0] >= 1500 || P[1] >= 5000 ? 'ステッカーや T シャツが高すぎて、応援しない人が多かったようです。気軽に応援できる値段も大事です。' : '安すぎて、集まる額が目標にとどきませんでした。大ファンが出してもいい額まで、上のリターンを上げてみよう。')
      : keep >= 105000 ? '払える額がちがう人たちが、それぞれ自分に合うリターンを選びました。値段の段階が、うまく働いています。' : '目標は達成！ でも、原価が高い T シャツが多いと手元にあまり残りません。値段のつけ方で、もっと残せるかも。';
    const tbl = `<table class="cf-tbl"><thead><tr><th></th>${RT.map(r => `<th>${r[1]}</th>`).join('')}<th>−</th></tr></thead><tbody>${TYPE.map((t, i) => `<tr><th>${t[0]}<small>${t[1]} 人</small></th>${byType[i].map((n, j) => `<td class="${n ? 'is-on' : ''}" style="--c:${j < 3 ? RT[j][4] : '#9aa0a8'}">${n}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    box.querySelector('.cf-live').insertAdjacentHTML('beforeend', `<div class="cf-res ${hit ? 'is-hit' : 'is-miss'}">
      <p class="cf-rh">${hit ? '目標達成！' : '目標にとどきませんでした'}</p>
      <div class="cf-math"><p><span>集まったお金</span><b>${yen(sum)}</b></p><p><span>リターンの原価</span><b>− ${yen(hit ? cost : 0)}</b></p><p class="is-sum"><span>手元に残るお金</span><b>${yen(keep)}</b></p></div>
      ${hit ? '' : '<p class="cf-zero">目標にとどかないと、集まったお金は応援した人に返されます（オール・オア・ナッシング）。</p>'}
      <p class="cf-l">だれが、どのリターンを選んだ？</p>${tbl}
      <p class="cf-tip">${tip}</p>
      <p class="cf-bt">${isBest && prev ? '<em>自己ベスト更新</em>' : prev ? `自己ベスト ${yen(prev)}` : ''}</p>
      <div class="cf-sum"><span aria-hidden="true">段</span><p><b>値段の段階で、いろいろな人から</b>払ってもいい額は人によってちがう。安いリターンと高いリターンを用意すると、それぞれの人が選べて、全体で多く集まる（価格差別）。原価との差も忘れずに。<a href="glossary.html#crowdfunding">クラウドファンディング（用語辞典）</a></p></div>
      <button type="button" class="cf-go" data-a="again">値段を変えて、もう一度</button></div>`);
    const tier = !hit ? 'low' : keep >= 105000 ? 'top' : 'mid';
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.cf-res'), 'cf', tier);
  };
  box.addEventListener('click', e => {
    const p = e.target.closest('[data-p]');
    if (p) { price[+p.dataset.r] = +p.dataset.p; p.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', b === p)); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'run') run();
    else if (a.dataset.a === 'again') setup();
  });
  setup();
})();
