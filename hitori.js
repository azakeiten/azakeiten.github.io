/* ================================================================
   hitori.js — あそび場：はじめての一人暮らし 1 か月（家計のやりくり・固定費と変動費・奨学金の返済・近づいてから読みこむ）
   ・社会人 1 年目の 4 月。手取り 19 万円（たとえ）で、家賃・スマホ・食費・趣味と交際費を決める
   ・決まって出ていくお金：電気・ガス・水道 1.2 万円、日用品 0.8 万円、奨学金の返済 1.5 万円（借りた人の例）
   ・「1 か月をすごす」と、30 日のカレンダーが進み、家賃や引き落とし、できごと（家電の故障・友だちの誕生日など）でお金がへっていく
   ・月末の貯金と、くらしの満足度で点数。足りなくなったら、カードの後払いにたよることに
   ・金額はすべてたとえ。自己ベストは azakei_hitori（点）。見た目は hitori.css（このファイルが読みこむ）
   ================================================================ */
(function () {
  const box = document.querySelector('[data-hitori]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="hitori.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'hitori.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'azakei_hitori', INCOME = 190000;
  const FIX = [['電気・ガス・水道', 12000, 20], ['日用品', 8000, 10], ['奨学金の返済', 15000, 27]];
  // [カテゴリ, 印, 選択肢: [名前, 説明, 金額, 満足度], 引き落とし日]
  const CAT = [
    ['家賃', '住', [['駅のすぐ近く', '通勤 10 分。きれいで便利', 80000, 3], ['ふつうの場所', '通勤 30 分。ほどほど', 60000, 1], ['駅から遠い', '通勤 50 分。古いけれど広い', 45000, -1]], 1],
    ['スマホ', '話', [['大手の会社', 'データたっぷり・お店で相談できる', 8000, 1], ['格安プラン', 'データは少なめ・手続きはネットで', 2500, 0]], 10],
    ['食費', '食', [['ほぼ外食', '毎日お店かコンビニ', 60000, 3], ['半分自炊', '平日は自分でつくる', 40000, 1], ['ほぼ自炊', 'お弁当も自分でつくる', 25000, 0]], 0],
    ['趣味・交際', '遊', [['たっぷり', '友だちとの食事や趣味に', 30000, 3], ['ほどほど', '週に 1 回くらい', 15000, 1], ['がまん', 'ほとんど使わない', 5000, -2]], 0]
  ];
  const EV = [['冷蔵庫がこわれて、修理代', -15000], ['友だちの誕生日プレゼント', -5000], ['かぜで病院と薬', -4000], ['家から野菜が届いた', 6000], ['服がやぶれて買いかえ', -6000], ['職場の歓迎会', -5000]];
  const yen = n => `${n < 0 ? '−' : ''}${Math.abs(Math.round(n)).toLocaleString()} 円`;
  let pick = [1, 1, 1, 1], running = false;
  const best = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const room = () => `<div class="hi-room" aria-hidden="true"><span class="hi-win"></span><span class="hi-bed"></span><span class="hi-desk"></span><span class="hi-plant"></span></div>`;
  const total = () => FIX.reduce((a, f) => a + f[1], 0) + CAT.reduce((a, c, k) => a + c[2][pick[k]][2], 0);
  const setup = () => {
    const b = best(), left = INCOME - total();
    box.innerHTML = `<div class="hi-head">${room()}<div><p class="hi-kicker">社会人 1 年目の 4 月</p><h3 class="hi-h">はじめての一人暮らし 1 か月</h3>
      <p class="hi-p">給料の手取りは <b>${yen(INCOME)}</b>。電気・ガス・水道、日用品、奨学金の返済は、毎月決まって出ていきます。家賃・スマホ・食費・趣味の使い方を決めて、1 か月をすごしてみよう。月末に残ったお金と、くらしの満足度で点数がつきます。金額はすべてたとえです。</p>
      <p class="hi-best">${b ? `自己ベスト <b>${b}</b> 点` : 'はじめての一人暮らし'}</p></div></div>
      <div class="hi-cats">${CAT.map((c, k) => `<div class="hi-cat"><p class="hi-ct"><span aria-hidden="true">${c[1]}</span>${c[0]}</p><div class="hi-opts" role="radiogroup" aria-label="${c[0]}">${c[2].map((o, j) => `<button type="button" role="radio" data-c="${k}" data-o="${j}" aria-checked="${pick[k] === j}"><b>${o[0]}</b><small>${o[1]}</small><em>${yen(o[2])}</em></button>`).join('')}</div></div>`).join('')}</div>
      <div class="hi-plan"><p class="hi-pl">決まって出ていくお金</p><ul>${FIX.map(f => `<li><span>${f[0]}</span><b>${yen(f[1])}</b></li>`).join('')}</ul>
        <p class="hi-sum"><span>使う予定の合計</span><b>${yen(total())}</b></p>
        <p class="hi-sum is-left ${left < 0 ? 'is-neg' : ''}"><span>月末に残る予定</span><b>${yen(left)}</b></p>
        <p class="hi-mini">※ このほかに、思わぬ出費があるかも。奨学金の返済は、借りた人の例です（借りていない人は 0 円）。</p></div>
      <button type="button" class="hi-go" data-a="run">1 か月をすごす</button>`;
  };
  const run = async () => {
    if (running) return; running = true;
    const ev = [...EV].sort(() => Math.random() - .5).slice(0, 2), evDay = [12, 23];
    // 日ごとの出入り：1 日 家賃、10 日 スマホ、20 日 光熱費、27 日 奨学金。食費・趣味・日用品は毎日少しずつ
    const daily = (CAT[2][2][pick[2]][2] + CAT[3][2][pick[3]][2] + FIX[1][1]) / 30;
    let money = INCOME, minM = INCOME;
    box.innerHTML = `<div class="hi-live">${room()}
      <div class="hi-wallet"><p><span>のこりのお金</span><b data-k="m">${yen(money)}</b></p><div class="hi-wbar"><i data-k="bar"></i></div></div>
      <ol class="hi-cal" data-k="cal">${Array.from({ length: 30 }, (_, k) => `<li data-d="${k + 1}"><small>${k + 1}</small></li>`).join('')}</ol>
      <p class="hi-log" data-k="log" aria-live="polite">4 月 1 日。給料が入りました！</p></div>`;
    const K = k => box.querySelector(`[data-k="${k}"]`);
    const upd = () => { K('m').textContent = yen(money); K('m').classList.toggle('is-neg', money < 0); K('bar').style.width = Math.max(0, money / INCOME * 100) + '%'; };
    upd();
    for (let d = 1; d <= 30; d++) {
      const cell = box.querySelector(`[data-d="${d}"]`); let tag = '', msg = '';
      money -= daily;
      if (d === CAT[0][3]) { money -= CAT[0][2][pick[0]][2]; tag = '家賃'; msg = `家賃 ${yen(CAT[0][2][pick[0]][2])} を払いました。`; }
      if (d === CAT[1][3]) { money -= CAT[1][2][pick[1]][2]; tag = 'スマホ'; msg = `スマホ代 ${yen(CAT[1][2][pick[1]][2])} の引き落とし。`; }
      if (d === FIX[0][2]) { money -= FIX[0][1]; tag = '光熱費'; msg = `電気・ガス・水道 ${yen(FIX[0][1])}。`; }
      if (d === FIX[2][2]) { money -= FIX[2][1]; tag = '奨学金'; msg = `奨学金の返済 ${yen(FIX[2][1])}。`; }
      const ei = evDay.indexOf(d);
      if (ei >= 0) { money += ev[ei][1]; tag = ev[ei][1] < 0 ? '出費' : '入金'; msg = `${ev[ei][0]}（${ev[ei][1] < 0 ? '' : '+'}${yen(ev[ei][1])}）`; cell.classList.add(ev[ei][1] < 0 ? 'is-ev' : 'is-plus'); }
      cell.classList.add('is-done'); if (tag) { cell.insertAdjacentHTML('beforeend', `<em>${tag}</em>`); K('log').textContent = `4 月 ${d} 日。${msg}`; }
      if (money < 0 && !cell.classList.contains('is-red')) cell.classList.add('is-red');
      minM = Math.min(minM, money); upd();
      if (!reduce) await new Promise(r => setTimeout(r, tag ? 380 : 90));
    }
    running = false;
    result(money, minM, ev);
  };
  // 54 通りの決め方を試算：いちばんよい決め方で 60 点前後、まん中で 40 点前後（できごとで上下する）
  const TITLE = [[58, 'やりくりの名人', '極'], [45, 'しっかり者', '良'], [30, '一人暮らしの見習い', '見'], [-1e9, 'これから上手になる', '初']];
  const result = (money, minM, ev) => {
    const sat = CAT.reduce((a, c, k) => a + c[2][pick[k]][3], 0);
    const score = Math.round(Math.max(-50, money / 1000) + sat * 6 + (minM < 0 ? -20 : 0));
    const prev = best(), isBest = score > prev;
    if (isBest && score > 0) try { localStorage.setItem(KEY, String(score)); } catch (e) {}
    const ti = TITLE.findIndex(t => score >= t[0]);
    const parts = [['家賃', CAT[0][2][pick[0]][2], '#b5432f'], ['食費', CAT[2][2][pick[2]][2], '#d08a3c'], ['趣味・交際', CAT[3][2][pick[3]][2], '#7a4fb0'], ['スマホ', CAT[1][2][pick[1]][2], '#3f6fa0'], ['光熱費・日用品', FIX[0][1] + FIX[1][1], '#5c8a3a'], ['奨学金', FIX[2][1], '#6b6156'], ['できごと', -ev.reduce((a, e) => a + e[1], 0), '#9aa0a8']].filter(p => p[1] > 0);
    const spent = parts.reduce((a, p) => a + p[1], 0);
    box.querySelector('.hi-live').insertAdjacentHTML('beforeend', `<div class="hi-res">
      <p class="hi-rh">${money >= 0 ? `月末に ${yen(money)} 残りました` : `月末に ${yen(-money)} 足りなくなりました`}</p>
      ${minM < 0 ? '<p class="hi-warn">とちゅうでお金が足りなくなり、カードの後払いにたよりました。来月の給料から払うので、来月はもっと苦しくなります。</p>' : ''}
      <p class="hi-l">使ったお金の内わけ</p>
      <div class="hi-stack">${parts.map(p => `<span style="--w:${(p[1] / spent * 100).toFixed(1)};--c:${p[2]}" title="${p[0]}"></span>`).join('')}</div>
      <ul class="hi-legend">${parts.map(p => `<li style="--c:${p[2]}"><i></i>${p[0]} <b>${yen(p[1])}</b></li>`).join('')}</ul>
      <div class="hi-score"><span aria-hidden="true">${TITLE[ti][2]}</span><p><b>${score} 点</b>${TITLE[ti][1]}<small>残ったお金（千円）＋ 満足度 ${sat} × 6${minM < 0 ? ' − 足りなくなった分 20' : ''}</small>${isBest && prev ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} 点</small>` : ''}</p></div>
      <div class="hi-tips"><div><span aria-hidden="true">固</span><p><b>固定費は、いちど決めると毎月つづく</b>家賃やスマホ代は、毎月同じだけ出ていきます。最初に安くすると、毎月の余裕になります。<a href="glossary.html#fixed-variable">用語辞典へ</a></p></div>
        <div><span aria-hidden="true">備</span><p><b>思わぬ出費に、そなえる</b>家電の故障や病院など、急な出費は必ずあります。少しずつでも、毎月のこしておこう。<a href="glossary.html#scholarship">奨学金のことも辞典で</a></p></div></div>
      <button type="button" class="hi-go" data-a="again">使い方を変えて、もう一度</button></div>`);
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.hi-res'), 'hitori', ti, TITLE.length);
  };
  box.addEventListener('click', e => {
    const o = e.target.closest('[data-o]');
    if (o && !running) { pick[+o.dataset.c] = +o.dataset.o; setup(); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'run') run(); else if (a.dataset.a === 'again') setup();
  });
  setup();
})();
