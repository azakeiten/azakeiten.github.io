/* ================================================================
   esg.js — あそび場：どの会社を応援する？（ESG 投資・近づいてから読みこむ・会社も数字もたとえ）
   ・コイン 100 枚を、4 つの架空の会社に 10 枚ずつ分けて「応援（投資）」する
   ・5 年間、毎年 1 まいの「できごと」カードが出て、会社ごとの増え方が変わる（ふだんの増え方 ＋ できごとの影響）
   ・最後に、コインの合計と、「環境・人・ルール（ESG）」の星を出す。ESG が高い会社が、いつも多くもうかるとはかぎらない
   ・自己ベストはコインの最高（azakei_esg・枚）。見た目は esg.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-esg]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="esg.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'esg.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'azakei_esg';
  // 会社：[印, 名前, ひとこと, ふだんの増え方 %, E, S, G（星 1〜3）, 色]
  const CO = [
    ['油', 'ぐんぐん石油', 'もうけは大きいが、CO2 をたくさん出す', 8, 1, 2, 2, '#5b5d66'],
    ['緑', 'みどり電力', '風や太陽で発電。まだ小さな会社', 4, 3, 2, 2, '#2f7a52'],
    ['食', 'まごころ食品', '働く人や地元を大切にする', 3, 2, 3, 3, '#c8642c'],
    ['安', 'やすうり工場', '安くつくれるが、働く人にきびしいうわさ', 7, 2, 1, 1, '#8a5a8f']
  ];
  // できごと：[印, 文, 会社ごとの影響 %]
  const EV = [
    ['規', '環境のきまりが強くなった', [-20, 10, 0, -2]],
    ['報', '働く人へのひどいあつかいが、ニュースに', [0, 0, 3, -25]],
    ['好', '景気がよくなった', [5, 5, 5, 5]],
    ['不', '景気が悪くなった', [-8, -8, -2, -8]],
    ['技', '風力や太陽光の技術が進んだ', [-5, 15, 0, 0]],
    ['材', '原料の値段が上がった', [0, 0, -5, -3]],
    ['平', 'とくに何もない、おだやかな年', [0, 0, 0, 0]]
  ];
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  let st = null;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="eg-intro">
      <div class="eg-four" aria-hidden="true">${CO.map((c, i) => `<span style="--c:${c[7]};--d:${i * 100}ms">${c[0]}</span>`).join('')}</div>
      <div><p class="eg-kicker">もうけだけで、えらぶ？</p><h3 class="eg-h">どの会社を応援する？</h3>
      <p class="eg-p">株を買うことは、その会社を応援することでもあります。最近は、もうけだけでなく、<b>環境（E）</b>・<b>働く人や地域（S）</b>・<b>会社のルールの守り方（G）</b>も見て選ぶ<b>ESG 投資</b>がふえています。コイン 100 枚を 4 つの会社（どれも架空）に分けて、5 年間を早送りしよう。毎年、思いがけないできごとが起こります。</p>
      <p class="eg-best">${b ? `自己ベスト <b>${b}</b> 枚` : 'はじめての挑戦'}</p>
      <button type="button" class="eg-go" data-a="start">コインを分ける</button></div></div>`;
  };
  const start = () => {
    st = { alloc: [30, 20, 30, 20], year: 0, val: null, ev: null, run: false };
    box.innerHTML = `<div class="eg-play">
      <p class="eg-step">コイン 100 枚を、10 枚ずつ分けよう（のこり <b data-k="left">0</b> 枚）</p>
      <div class="eg-cos">${CO.map((c, i) => `<div class="eg-co" style="--c:${c[7]}"><div class="eg-ch"><span class="eg-seal">${c[0]}</span><div><b>${c[1]}</b><small>${c[2]}</small></div></div>
        <dl class="eg-esg"><div><dt>E 環境</dt><dd>${stars(c[4])}</dd></div><div><dt>S 人・地域</dt><dd>${stars(c[5])}</dd></div><div><dt>G ルール</dt><dd>${stars(c[6])}</dd></div></dl>
        <p class="eg-base">ふだんの増え方 <b>年 ${c[3]}%</b></p>
        <div class="eg-stack"><div class="eg-coins" data-c="${i}"></div><b class="eg-v" data-v="${i}"></b><em class="eg-chg" data-g="${i}"></em></div>
        <div class="eg-step2"><button type="button" data-d="-10" data-i="${i}" aria-label="${c[1]}をへらす">−</button><span data-n="${i}"></span><button type="button" data-d="10" data-i="${i}" aria-label="${c[1]}をふやす">＋</button></div></div>`).join('')}</div>
      <div class="eg-ev" data-k="ev" aria-live="polite"></div>
      <div class="eg-years" data-k="years">${[1, 2, 3, 4, 5].map(y => `<span>${y} 年目</span>`).join('')}</div>
      <p class="eg-total">合計 <b data-k="tot"></b> 枚</p>
      <button type="button" class="eg-go" data-a="run">5 年間を早送り</button></div>`;
    draw();
  };
  const q = s => box.querySelector(`[data-k="${s}"]`);
  const draw = (chg) => {
    const v = st.val || st.alloc, mx = 110;
    v.forEach((x, i) => {
      box.querySelector(`[data-c="${i}"]`).style.height = `${Math.min(100, x / mx * 100).toFixed(1)}%`;
      box.querySelector(`[data-v="${i}"]`).textContent = Math.round(x);
      const n = box.querySelector(`[data-n="${i}"]`); if (n) n.textContent = `${st.alloc[i]} 枚`;
      const g = box.querySelector(`[data-g="${i}"]`); g.textContent = chg ? `${chg[i] >= 0 ? '＋' : '−'}${Math.abs(chg[i])}%` : ''; g.className = 'eg-chg' + (chg ? (chg[i] > 0 ? ' is-up' : chg[i] < 0 ? ' is-down' : ' is-flat') : '');
    });
    const left = 100 - st.alloc.reduce((a, b) => a + b, 0);
    q('left').textContent = left; q('tot').textContent = Math.round(v.reduce((a, b) => a + b, 0));
    const go = box.querySelector('[data-a="run"]'); if (go) go.disabled = left !== 0 || st.run;
  };
  const run = async () => {
    if (st.run) return; st.run = true;
    box.classList.add('is-running');
    box.querySelectorAll('[data-d]').forEach(b => { b.disabled = true; });
    box.querySelector('[data-a="run"]').disabled = true;
    st.val = st.alloc.slice();
    const deck = [...EV].sort(() => Math.random() - .5).slice(0, 5);
    st.log = [];
    for (let y = 0; y < 5; y++) {
      const e = deck[y], chg = CO.map((c, i) => c[3] + e[2][i]);
      st.val = st.val.map((x, i) => x * (1 + chg[i] / 100));
      st.log.push(e);
      q('ev').innerHTML = `<div class="eg-card"><span>${e[0]}</span><div><small>${y + 1} 年目のできごと</small><b>${e[1]}</b></div></div>`;
      box.querySelectorAll('.eg-years span').forEach((s, k) => s.classList.toggle('is-done', k <= y));
      draw(chg);
      await new Promise(r => setTimeout(r, reduce ? 300 : 1500));
    }
    finish();
  };
  const TITLE = [[135, 'ESG の名人', '極'], [120, 'よく考える投資家', '良'], [105, '応援の見習い', '見'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    const s = st; st = null;
    box.classList.remove('is-running');
    const tot = Math.round(s.val.reduce((a, b) => a + b, 0));
    const esg = s.alloc.reduce((a, x, i) => a + x * (CO[i][4] + CO[i][5] + CO[i][6]), 0) / 100 / 3;
    const prev = getB(), best = tot > prev;
    try { if (best) localStorage.setItem(KEY, String(tot)); } catch (e) {}
    const ti = TITLE.findIndex(x => tot >= x[0]);
    box.innerHTML = `<div class="eg-end">
      <span class="eg-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="eg-big"><b>${tot}</b> 枚<small>はじめは 100 枚</small></p>
      <p class="eg-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} 枚</small>` : ''}</p>
      <p class="eg-esgsum">あなたの応援の ESG の星 <b>${stars(Math.round(esg))}</b><small>（応援した枚数で平均）</small></p>
      <div class="eg-log">${s.log.map((e, y) => `<div><span>${e[0]}</span><small>${y + 1} 年目</small><b>${e[1]}</b></div>`).join('')}</div>
      <div class="eg-res">${CO.map((c, i) => `<div style="--c:${c[7]}"><span>${c[0]}</span><b>${c[1]}</b><small>${s.alloc[i]} 枚 → ${Math.round(s.val[i])} 枚</small></div>`).join('')}</div>
      <div class="eg-sum"><p><b>ESG で選ぶと、いつも得をする？</b>そうとはかぎりません。でも、CO2 を多く出す会社は環境のきまりが強くなると、働く人を大切にしない会社は問題が知られると、大きく値下がりすることがあります。こうした「先のリスク」も見て選ぶのが ESG 投資の考え方です。そして、どの会社にお金を回すかは、どんな社会を応援するかを選ぶことでもあります。この遊びの会社やできごとは、すべてたとえです。<a href="glossary.html#esg">ESG 投資（用語辞典）</a>・<a href="glossary.html#diversify">分散投資</a></p></div>
      <button type="button" class="eg-go" data-a="start">もう一度、分ける</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.eg-end'), 'esg', ti, TITLE.length);
  };
  box.addEventListener('click', e => {
    const d = e.target.closest('[data-d]');
    if (d && st && !st.run) { const i = +d.dataset.i, dv = +d.dataset.d, left = 100 - st.alloc.reduce((a, b) => a + b, 0); if (dv > 0 && left <= 0) return; st.alloc[i] = Math.max(0, st.alloc[i] + dv); draw(); return; }
    const a = e.target.closest('[data-a]'); if (!a || a.disabled) return;
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'run' && st) run();
  });
  intro();
})();
