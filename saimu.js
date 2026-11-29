/* ================================================================
   saimu.js — 経済ラボ：まちの借金 10 年（国債・財政赤字・利払いのしくみ・近づいてから読みこむ）
   ・町長になって 10 年間、毎年「税」と「支出」を決める。足りない分は借金（町債）、余ればその分を返す
   ・お年寄りがふえて、福祉のお金は毎年ふえる。台風・好景気・金利の上昇などのニュースも
   ・借金には利子がつく。金利が上がると、利払いが予算をおしつぶして、使えるお金がへる
   ・税を上げる・サービスをけずると満足度が下がる。満足度と借金のバランスで 10 年を乗りきる
   ・金額はすべてたとえ（億円）。国の借金も、同じしくみで国債がふえていく
   ・自己ベストは azakei_saimu（点）。見た目は saimu.css（このファイルが読みこむ）
   ================================================================ */
(function () {
  const box = document.querySelector('[data-saimu]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="saimu.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'saimu.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_saimu', YEARS = 10, DEBT0 = 200;
  // 毎年のニュース：[見出し, 税収への影響, 支出への影響, 金利（あれば）]
  const NEWS = [
    ['新しい町長が就任。まずは 1 年目の予算づくり', 0, 0],
    ['お年寄りがふえて、福祉のお金がふえていく', 0, 0],
    ['台風で道路と橋がこわれた。修理に 15 億円', 0, 15],
    ['駅前に大きなお店ができて、景気がよい', 10, 0],
    ['とくに大きなニュースはない 1 年', 0, 0],
    ['世の中の金利が上がりはじめた（年 1% → 3%）', 0, 0, .03],
    ['工場が町の外へ移り、税収がへった', -8, 0],
    ['とくに大きなニュースはない 1 年', 0, 0],
    ['古くなった小学校の建てかえに 10 億円', 0, 10],
    ['10 年目。次の町長へ、町を手わたす年', 0, 0]
  ];
  // [ことば, 倍率, 満足度の変化]（27 通りの決め方を試算して、借金と満足度のつりあいを調整した）
  const TAX = [['下げる', 0.9, 2], ['そのまま', 1, 0], ['上げる', 1.1, -2]];
  const SPEND = [['けずる', 0.9, -4], ['そのまま', 1, 0], ['ふやす', 1.1, 2]];
  const fmt = n => `${Math.round(n).toLocaleString()} 億円`;
  let st = null;
  const best = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const intro = () => {
    const b = best();
    box.innerHTML = `<div class="sm-intro">
      <div class="sm-tower is-demo" aria-hidden="true">${'<i></i>'.repeat(7)}<b>債</b></div>
      <div><p class="sm-kicker">町長として 10 年</p><h3 class="sm-h">まちの借金 10 年</h3>
      <p class="sm-p">町の借金は、いま <b>${fmt(DEBT0)}</b>。毎年「税」と「支出」を決めます。足りない分は借金（町債）でまかない、借金には毎年<b>利子</b>がつきます。お年寄りがふえて福祉のお金は毎年ふえ、台風や金利の上昇も。町の人の満足度を保ちながら、借金をふやしすぎずに 10 年を乗りきろう。金額はすべてたとえです。</p>
      <p class="sm-best">${b ? `自己ベスト <b>${b}</b> 点` : 'はじめての町長'}</p>
      <button type="button" class="sm-go" data-a="start">町長になる</button></div></div>`;
  };
  const start = () => { st = { y: 0, debt: DEBT0, rate: .01, sat: 60, tax: 1, spend: 1, log: [] }; year(); };
  const calc = () => {
    const n = NEWS[st.y];
    const taxIn = 100 * TAX[st.tax][1] + n[1];
    const need = (105 + 2.5 * st.y) * SPEND[st.spend][1] + n[2];
    const interest = st.debt * st.rate;
    return { taxIn, need, interest, gap: need + interest - taxIn };
  };
  const year = () => {
    const n = NEWS[st.y];
    if (n[3]) st.rate = n[3];
    box.innerHTML = `<div class="sm-top"><span class="sm-yr"><b>${st.y + 1}</b> 年目 / ${YEARS}</span><span class="sm-stat">満足度 <b data-k="sat">${st.sat}</b></span><span class="sm-stat">金利 <b>${(st.rate * 100).toFixed(0)}%</b></span></div>
      <div class="sm-news"><span aria-hidden="true">報</span><p>${n[0]}</p></div>
      <div class="sm-main">
        <div class="sm-left">
          <div class="sm-pick"><p>税（町の人が払う）</p><div role="radiogroup" aria-label="税">${TAX.map((t, k) => `<button type="button" role="radio" data-t="${k}" aria-checked="${st.tax === k}">${t[0]}</button>`).join('')}</div></div>
          <div class="sm-pick"><p>支出（福祉・学校・道路など）</p><div role="radiogroup" aria-label="支出">${SPEND.map((t, k) => `<button type="button" role="radio" data-s="${k}" aria-checked="${st.spend === k}">${t[0]}</button>`).join('')}</div></div>
          <div class="sm-budget" data-k="budget"></div>
          <button type="button" class="sm-go" data-a="go">この予算で 1 年を進める</button>
        </div>
        <div class="sm-right"><p class="sm-tl">町の借金</p><div class="sm-tower" data-k="tower"></div><p class="sm-debt" data-k="debt">${fmt(st.debt)}</p></div>
      </div>`;
    preview(); tower();
  };
  const preview = () => {
    const c = calc(), mx = Math.max(c.taxIn, c.need + c.interest);
    box.querySelector('[data-k="budget"]').innerHTML = `
      <p class="sm-row"><span>入るお金（税収）</span><span class="sm-bar"><i class="is-tax" style="--w:${(c.taxIn / mx * 100).toFixed(1)}"></i></span><b>${fmt(c.taxIn)}</b></p>
      <p class="sm-row"><span>出るお金</span><span class="sm-bar"><i class="is-need" style="--w:${(c.need / mx * 100).toFixed(1)}"></i><i class="is-int" style="--w:${(c.interest / mx * 100).toFixed(1)}"></i></span><b>${fmt(c.need + c.interest)}</b></p>
      <p class="sm-leg"><span><i class="is-need"></i>町のサービス ${fmt(c.need)}</span><span><i class="is-int"></i>借金の利子 ${fmt(c.interest)}</span></p>
      <p class="sm-gap ${c.gap > 0 ? 'is-minus' : 'is-plus'}">${c.gap > 0 ? `足りない ${fmt(c.gap)} → 新しく借金` : `余る ${fmt(-c.gap)} → 借金を返す`}</p>`;
  };
  const tower = () => {
    const t = box.querySelector('[data-k="tower"]'); if (!t) return;
    const n = Math.min(30, Math.round(st.debt / 20));
    t.innerHTML = Array.from({ length: n }, (_, k) => `<i style="--k:${k}"></i>`).join('') + '<b>債</b>';
    t.classList.toggle('is-high', st.debt > 300);
  };
  const go = () => {
    const c = calc();
    st.debt = Math.max(0, st.debt + c.gap);
    st.sat = Math.max(0, Math.min(100, st.sat + TAX[st.tax][2] + SPEND[st.spend][2] - (c.interest > 8 ? Math.floor((c.interest - 8) / 2) : 0)));
    st.log.push({ y: st.y + 1, debt: st.debt, interest: c.interest, sat: st.sat });
    st.y++;
    if (st.y >= YEARS) return finish();
    year();
    const d = box.querySelector('[data-k="debt"]'); d.classList.add(c.gap > 0 ? 'is-up' : 'is-down');
  };
  const TITLE = [[500, '名町長', '極'], [480, 'たよれる町長', '良'], [450, '町長の見習い', '見'], [-1e9, 'これからわかる', '初']];
  const finish = () => {
    const score = Math.max(0, Math.round(st.sat * 6 + 600 - st.debt));
    const prev = best(), isBest = score > prev;
    if (isBest) try { localStorage.setItem(KEY, String(score)); } catch (e) {}
    const ti = TITLE.findIndex(t => score >= t[0]);
    const mxD = Math.max(...st.log.map(l => l.debt), DEBT0), mxI = Math.max(...st.log.map(l => l.interest), 1);
    box.innerHTML = `<div class="sm-end">
      <span class="sm-seal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="sm-big"><b>${score}</b> 点<small>満足度 ${st.sat} × 6 ＋（600 − 借金 ${Math.round(st.debt)}）</small></p>
      <p class="sm-title">${TITLE[ti][1]}${isBest && prev ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} 点</small>` : ''}</p>
      <div class="sm-chart"><p class="sm-ch">10 年の借金と、毎年の利子</p>
        <div class="sm-cols">${st.log.map(l => `<div class="sm-col"><span class="sm-cd" style="--h:${(l.debt / mxD * 100).toFixed(1)}"><em>${Math.round(l.debt)}</em></span><span class="sm-ci" style="--h:${(l.interest / mxI * 30).toFixed(1)}"></span><small>${l.y}</small></div>`).join('')}</div>
        <p class="sm-leg"><span><i class="is-debt"></i>借金の残り（億円）</span><span><i class="is-int"></i>その年の利子</span></p></div>
      <div class="sm-sum">
        <div><span aria-hidden="true">債</span><p><b>借金（国債・町債）</b>税収だけでは足りないとき、国や町は借金をしてお金を集めます。借りたお金は、利子をつけて返さなければなりません。<a href="glossary.html#national-debt">用語辞典へ</a></p></div>
        <div><span aria-hidden="true">利</span><p><b>利払いが予算をおしつぶす</b>借金が大きいほど、金利が上がったときの利子がふくらみ、福祉や学校に使えるお金がへってしまいます。</p></div>
      </div>
      <p class="sm-note">国の借金（国債）も同じしくみです。日本の国債の残高は、税収の何年分にもなる、とても大きな額です。<a href="sim.html#budget">国の予算を 100 円にすると</a>も見てみよう。</p>
      <button type="button" class="sm-go" data-a="start">もう一度、町長になる</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.sm-end'), 'saimu', ti, TITLE.length);
  };
  box.addEventListener('click', e => {
    const t = e.target.closest('[data-t]'); if (t) { st.tax = +t.dataset.t; box.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-checked', b === t)); preview(); return; }
    const s = e.target.closest('[data-s]'); if (s) { st.spend = +s.dataset.s; box.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-checked', b === s)); preview(); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') start(); else if (a.dataset.a === 'go') go();
  });
  intro();
})();
