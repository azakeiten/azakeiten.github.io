/* ================================================================
   butsuryu.js — 経済ラボ：荷物はふえる、運転手はへる（物流の 2024 年問題・人手不足・近づいてから読みこむ）
   ・宅配会社の社長になって 5 年。荷物は毎年ふえ、運転手は毎年 4 人ずつ引退する。残業の上限で、1 人が運べる量にも限り
   ・毎年 2 つの手を打つ：賃上げで運転手を集める（何度でも）／置き配・宅配ボックス（再配達をへらす）／他社と共同配送／運賃を見直す／自動化・ドローン（効くのは次の年から）
   ・「届けられた割合」と「5 年の利益」で点数。届けきれない荷物は、倉庫に積み上がっていく
   ・2024 年から、トラック運転手の残業時間に上限ができた（いわゆる「物流の 2024 年問題」）。数字はすべてたとえ（荷物は万個・お金は億円）
   ・調整：2 つの手の組み合わせ 10 通り × 5 年＝10 万通りを試算し、運賃の値上げだけで勝てないように、一度きりの手を決めた
   ・自己ベストは azakei_butsuryu（点）。見た目は butsuryu.css（このファイルが読みこむ）
   ================================================================ */
(function () {
  const box = document.querySelector('[data-butsuryu]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="butsuryu.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'butsuryu.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_butsuryu', YEARS = 5;
  // [名前, 印, 説明, 一度きり？]
  const ACT = [
    ['賃上げで運転手を集める', '賃', '給料を上げて、運転手を 5 人ふやす（費用 6 億円）。何度でも', false],
    ['置き配・宅配ボックス', '箱', '玄関前や宅配ボックスに置けるようにして、再配達を 12% → 4% に（費用 6 億円）', true],
    ['他社と共同配送', '共', '同じ地域の荷物を他社といっしょに運び、1 人が運べる量を 1 割ふやす（費用 4 億円）', true],
    ['運賃を見直す', '賃', '運賃を 15% 上げる。そのかわり荷物は 5% へる（費用なし）', true],
    ['自動化・ドローン', '機', '仕分けの機械とドローンで、1 人が運べる量を 2 割ふやす。効くのは次の年から（費用 15 億円）', true]
  ];
  ACT[3][1] = '値';
  const fmt = n => Math.round(n).toLocaleString();
  let st = null;
  const best = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const intro = () => {
    const b = best();
    box.innerHTML = `<div class="bt-intro">
      <div class="bt-truck is-demo" aria-hidden="true"><span class="bt-cargo">${'<i></i>'.repeat(6)}</span><b></b><em></em><em></em></div>
      <div><p class="bt-kicker">宅配会社の社長として 5 年</p><h3 class="bt-h">荷物はふえる、運転手はへる</h3>
      <p class="bt-p">ネットで買い物をする人がふえて、荷物は毎年ふえていきます。でも運転手は毎年 4 人ずつ引退し、2024 年からは残業時間に上限ができて、1 人が運べる量にも限りがあります（<b>物流の 2024 年問題</b>）。毎年 2 つの手を打って、荷物を届けながら会社も守ろう。数字はすべてたとえです。</p>
      <p class="bt-best">${b ? `自己ベスト <b>${b}</b> 点` : 'はじめての社長'}</p>
      <button type="button" class="bt-go" data-a="start">社長になる</button></div></div>`;
  };
  const start = () => { st = { y: 0, drv: 50, red: .12, cap: 1.8, price: 1, demM: 1, auto: -1, profit: 0, sumR: 0, once: {}, pick: [], log: [] }; year(); };
  const demand = () => (100 + 8 * st.y) * st.demM;
  // 選べる手が 1 つしか残っていなければ、1 つでよい
  const need = () => Math.min(2, ACT.filter((a, k) => !(a[3] && st.once[k])).length);
  const year = () => {
    st.pick = [];
    box.innerHTML = `<div class="bt-top"><span class="bt-yr"><b>${st.y + 1}</b> 年目 / ${YEARS}</span><span>運転手 <b>${st.drv}</b> 人</span><span>今年の荷物 <b>${fmt(demand())}</b> 万個</span><span>5 年の利益 <b class="${st.profit < 0 ? 'is-neg' : ''}">${fmt(st.profit)}</b> 億円</span></div>
      <div class="bt-road" aria-hidden="true">${Array.from({ length: Math.min(12, Math.ceil(st.drv / 5)) }, (_, k) => `<span class="bt-truck" style="--k:${k}"><span class="bt-cargo">${'<i></i>'.repeat(3)}</span><b></b><em></em><em></em></span>`).join('')}</div>
      <p class="bt-ask">今年の手を <b>${need()} つ</b> 選ぼう <small data-k="n">あと ${need()} つ</small></p>
      <div class="bt-acts">${ACT.map((a, k) => { const used = a[3] && st.once[k]; return `<button type="button" class="bt-act${used ? ' is-used' : ''}" data-act="${k}"${used ? ' disabled' : ''} aria-pressed="false"><span class="bt-seal" aria-hidden="true">${a[1]}</span><b>${a[0]}</b><small>${used ? 'もう使った手です' : a[2]}</small></button>`; }).join('')}</div>
      <button type="button" class="bt-go" data-a="go" disabled>この手で 1 年を進める</button>`;
  };
  const toggle = k => {
    const i = st.pick.indexOf(k), n = need();
    if (i >= 0) st.pick.splice(i, 1); else if (st.pick.length < n) st.pick.push(k);
    box.querySelectorAll('[data-act]').forEach(b => b.setAttribute('aria-pressed', st.pick.includes(+b.dataset.act)));
    box.querySelector('[data-k="n"]').textContent = st.pick.length < n ? `あと ${n - st.pick.length} つ` : 'そろいました';
    box.querySelector('[data-a="go"]').disabled = st.pick.length < n;
  };
  const go = () => {
    let cost = 0; const did = [];
    st.pick.forEach(a => {
      if (a === 0) { st.drv += 5; cost += 6; did.push('運転手を 5 人ふやした'); }
      else if (a === 1 && !st.once[1]) { st.once[1] = 1; st.red = .04; cost += 6; did.push('再配達がへった'); }
      else if (a === 2 && !st.once[2]) { st.once[2] = 1; st.cap *= 1.1; cost += 4; did.push('共同配送で 1 人が運べる量がふえた'); }
      else if (a === 3 && !st.once[3]) { st.once[3] = 1; st.price *= 1.15; st.demM *= .95; did.push('運賃を上げた（荷物は少しへった）'); }
      else if (a === 4 && !st.once[4]) { st.once[4] = 1; st.auto = st.y + 1; cost += 15; did.push('機械を入れた（効くのは来年から）'); }
    });
    const dem = demand(), cap = st.cap * (st.auto >= 0 && st.y >= st.auto ? 1.2 : 1);
    let del = st.drv * cap * (1 - st.red); if (del > dem) del = dem;
    const r = del / dem, prof = del * st.price * .9 - st.drv * 1.2 - cost;
    st.sumR += r; st.profit += prof;
    st.log.push({ y: st.y + 1, dem, del, r, prof, drv: st.drv });
    const left = dem - del;
    box.innerHTML = `<div class="bt-res">
      <p class="bt-rh">${st.y + 1} 年目の結果</p>
      <ul class="bt-did">${did.map(d => `<li>${d}</li>`).join('')}</ul>
      <div class="bt-meter"><p><span>届けられた荷物</span><b>${Math.round(r * 100)}%</b></p><div class="bt-mbar"><i style="--w:${(r * 100).toFixed(1)}"></i></div><small>${fmt(dem)} 万個のうち ${fmt(del)} 万個</small></div>
      <div class="bt-ware"><p>倉庫に残った荷物 <b>${fmt(left)}</b> 万個</p><div class="bt-boxes" aria-hidden="true">${'<i></i>'.repeat(Math.min(30, Math.round(left / 2)))}</div></div>
      <p class="bt-prof">今年の利益 <b class="${prof < 0 ? 'is-neg' : ''}">${fmt(prof)}</b> 億円</p>
      <p class="bt-note">${r >= .98 ? 'ほぼ全部届けられました！' : r >= .85 ? '少し届けきれない荷物がありました。' : '届けきれない荷物が、たくさん残ってしまいました。'}来年は 4 人の運転手が引退します。</p>
      <button type="button" class="bt-go" data-a="next">${st.y + 1 < YEARS ? '次の年へ' : '5 年の結果を見る'}</button></div>`;
    st.drv -= 4;
  };
  const TITLE = [[555, '名社長', '極'], [525, 'たよれる社長', '良'], [480, '社長の見習い', '見'], [-1e9, 'これからわかる', '初']];
  const finish = () => {
    const avg = st.sumR / YEARS * 100, score = Math.max(0, Math.round(avg * 4 + st.profit));
    const prev = best(), isBest = score > prev;
    if (isBest) try { localStorage.setItem(KEY, String(score)); } catch (e) {}
    const ti = TITLE.findIndex(t => score >= t[0]);
    box.innerHTML = `<div class="bt-end">
      <span class="bt-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="bt-big"><b>${score}</b> 点<small>届けた割合の平均 ${Math.round(avg)}% × 4 ＋ 5 年の利益 ${fmt(st.profit)} 億円</small></p>
      <p class="bt-title">${TITLE[ti][1]}${isBest && prev ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} 点</small>` : ''}</p>
      <div class="bt-chart"><p class="bt-ch">5 年の荷物と、届けられた荷物</p><div class="bt-cols">${st.log.map(l => { const mx = Math.max(...st.log.map(x => x.dem)); return `<div class="bt-col"><span class="bt-cd" style="--h:${(l.dem / mx * 100).toFixed(1)}"><i style="--h:${(l.del / l.dem * 100).toFixed(1)}"></i></span><small>${l.y} 年目<br>${Math.round(l.r * 100)}%</small></div>`; }).join('')}</div>
        <p class="bt-leg"><span><i class="is-del"></i>届けられた</span><span><i class="is-dem"></i>届けたかった荷物</span></p></div>
      <div class="bt-sum">
        <div><span aria-hidden="true">人</span><p><b>人手不足</b>はたらく人がへると、同じ仕事を続けるのがむずかしくなります。給料を上げて人を集める、機械にまかせる、仕事のやり方を変える、の組み合わせが大事です。</p></div>
        <div><span aria-hidden="true">配</span><p><b>わたしたちにもできること</b>置き配や宅配ボックスを使う、受け取る日時を決めておく。再配達がへると、運転手の仕事がへり、届けられる荷物がふえます。</p></div>
      </div>
      <button type="button" class="bt-go" data-a="start">もう一度、社長になる</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.bt-end'), 'butsuryu', ti, TITLE.length);
  };
  box.addEventListener('click', e => {
    const a = e.target.closest('[data-act]'); if (a && !a.disabled) { toggle(+a.dataset.act); return; }
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
    const v = b.dataset.a;
    if (v === 'start') start(); else if (v === 'go') go(); else if (v === 'next') { st.y++; if (st.y < YEARS) year(); else finish(); }
  });
  intro();
})();
