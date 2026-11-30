/* ================================================================
   zeibako.js — あそび場：その税金、どの箱？（国税と地方税・直接税と間接税・近づいてから読みこむ）
   ・税金のカードが 1 まいずつ出る。「国・直接」「国・間接」「地方・直接」「地方・間接」の 4 つの箱に、40 秒で仕分ける
   ・直接税：納める人と、負担する人が同じ（給料から自分で払う所得税など）
     間接税：負担する人（買う人）と、納める人（お店や会社）がちがう（値段にふくまれる酒税など）
   ・12 の税（どれも、国か地方のどちらか一方のもの）。たばこ税のように国と地方の両方にあるものは入れていない
   ・正解で次へ。続けて正解すると倍率アップ。まちがえると 3 秒へる。自己ベストは azakei_zeibako（点）。見た目は zeibako.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-zeibako]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="zeibako.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'zeibako.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'azakei_zeibako', TIME = 40;
  // 箱：[名前, 印, 色]
  const BOX = [['国・直接税', '国直', '#b5432f'], ['国・間接税', '国間', '#d0703a'], ['地方・直接税', '地直', '#2f6fa0'], ['地方・間接税', '地間', '#4f9a8a']];
  // [税, ヒント, 箱, 説明]
  const TAX = [
    ['所得税', '給料やもうけに、かかる', 0, '国に納める税。給料をもらう人が、自分で負担して納める（会社が給料から引いて代わりに納めることも）ので直接税。'],
    ['法人税', '会社のもうけに、かかる', 0, '会社がもうけから、国に納める直接税。'],
    ['相続税', '亡くなった人の財産を受けついだときに', 0, '財産を受けついだ人が、国に納める直接税。'],
    ['酒税', 'お酒の値段に、ふくまれている', 1, 'お酒を買う人が負担し、つくる会社が国に納める間接税。'],
    ['揮発油税（ガソリン税）', 'ガソリンの値段に、ふくまれている', 1, 'ガソリンを買う人が負担し、石油会社が国に納める間接税。'],
    ['関税', '外国から入ってくる品物に、かかる', 1, '輸入する会社が国に納め、そのぶん品物の値段に上乗せされる間接税。'],
    ['住民税', '住んでいる都道府県と市町村に、収入に合わせて', 2, '住んでいる都道府県と市町村に納める直接税。'],
    ['固定資産税', '土地や家を持っている人に、毎年', 2, '土地や家を持っている人が、市町村に納める直接税。'],
    ['自動車税', '車を持っている人に、毎年', 2, '車を持っている人が、都道府県に納める直接税。'],
    ['地方消費税', '買い物の消費税の、一部', 3, '消費税 10% のうち 2.2% は地方消費税。買う人が負担し、お店などが納める間接税です（のこり 7.8% は国の消費税）。'],
    ['ゴルフ場利用税', 'ゴルフ場を使う料金に、ふくまれている', 3, 'ゴルフ場を使う人が負担し、ゴルフ場が都道府県に納める間接税。'],
    ['軽油引取税', 'トラックなどの燃料（軽油）の値段に', 3, '軽油を買う人が負担し、売る会社が都道府県に納める間接税。']
  ];
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  let st = null, tick = 0;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="zb-intro">
      <div class="zb-bins is-demo" aria-hidden="true">${BOX.map(x => `<span style="--c:${x[2]}">${x[1]}</span>`).join('')}</div>
      <div><p class="zb-kicker">40 秒の仕分け</p><h3 class="zb-h">その税金、どの箱？</h3>
      <p class="zb-p">税金には、<b>国に納める税（国税）</b>と<b>都道府県や市町村に納める税（地方税）</b>があります。また、払う人と納める人が同じ<b>直接税</b>と、値段にふくまれていて買う人が負担し、お店などが納める<b>間接税</b>があります。出てくる税金のカードを、4 つの箱に仕分けよう。</p>
      <p class="zb-best">${b ? `自己ベスト <b>${b}</b> 点` : 'はじめての仕分け'}</p>
      <button type="button" class="zb-go" data-a="start">仕分けを始める</button></div></div>`;
  };
  const deck = () => [...TAX].sort(() => Math.random() - .5);
  const start = () => {
    st = { score: 0, streak: 0, ok: 0, miss: [], end: performance.now() + TIME * 1000, lock: false, d: deck(), i: 0, count: [0, 0, 0, 0] };
    box.innerHTML = `<div class="zb-play">
      <div class="zb-top"><span class="zb-t"><b data-k="t">${TIME}</b> 秒</span><span class="zb-st" data-k="st"></span><span class="zb-sc">得点 <b data-k="sc">0</b></span></div>
      <div class="zb-time" aria-hidden="true"><i data-k="bar"></i></div>
      <div class="zb-card" data-k="card"></div>
      <div class="zb-bins">${BOX.map((x, k) => `<button type="button" data-b="${k}" style="--c:${x[2]}"><b>${x[0]}</b><span class="zb-pile" data-k="p${k}"></span></button>`).join('')}</div>
      <p class="zb-fb" data-k="fb" aria-live="polite"></p></div>`;
    show();
    clearInterval(tick);
    tick = setInterval(() => {
      if (!st) return;
      const left = Math.max(0, (st.end - performance.now()) / 1000);
      box.querySelector('[data-k="t"]').textContent = Math.ceil(left);
      const bar = box.querySelector('[data-k="bar"]'); bar.style.transform = `scaleX(${(left / TIME).toFixed(3)})`; bar.classList.toggle('is-low', left < 10);
      if (left <= 0) finish();
    }, 100);
  };
  const show = () => {
    if (st.i >= st.d.length) { st.d = deck(); st.i = 0; }
    const q = st.d[st.i]; st.q = q;
    const c = box.querySelector('[data-k="card"]');
    c.innerHTML = `<span class="zb-seal" aria-hidden="true">税</span><b>${q[0]}</b><small>${q[1]}</small>`;
    c.classList.remove('is-in', 'is-out'); void c.offsetWidth; c.classList.add('is-in');
  };
  const mult = () => 1 + Math.min(st.streak, 8) * 0.25;
  const answer = k => {
    if (!st || st.lock) return;
    const q = st.q, hit = k === q[2], fb = box.querySelector('[data-k="fb"]');
    const btn = box.querySelector(`[data-b="${q[2]}"]`);
    if (hit) { st.streak++; st.ok++; const pts = Math.round(10 * mult()); st.score += pts; st.count[k]++; fb.className = 'zb-fb is-ok'; fb.innerHTML = `<b>正解 ＋${pts}</b>${q[3]}`; box.querySelector(`[data-k="p${k}"]`).insertAdjacentHTML('beforeend', '<i></i>'); }
    else { st.streak = 0; st.end -= 3000; st.miss.push(q); fb.className = 'zb-fb is-ng'; fb.innerHTML = `<b>正しくは「${BOX[q[2]][0]}」</b>${q[3]}`; box.querySelector(`[data-b="${k}"]`).classList.add('is-ng'); }
    btn.classList.add('is-ok');
    const c = box.querySelector('[data-k="card"]'); c.classList.add('is-out'); c.style.setProperty('--tx', `${(q[2] - 1.5) * 90}px`);
    box.querySelector('[data-k="sc"]').textContent = st.score;
    box.querySelector('[data-k="st"]').textContent = st.streak >= 3 ? `${st.streak} 連続 ×${mult().toFixed(2).replace(/0$/, '')}` : '';
    st.lock = true;
    setTimeout(() => { if (!st) return; st.lock = false; st.i++; box.querySelectorAll('[data-b]').forEach(b => b.classList.remove('is-ok', 'is-ng')); fb.className = 'zb-fb'; fb.innerHTML = ''; show(); }, hit ? (reduce ? 400 : 1100) : 2600);
  };
  const TITLE = [[220, '税の名人', '極'], [130, '税にくわしい人', '良'], [60, '税の見習い', '見'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    clearInterval(tick);
    const s = st; st = null;
    const prev = getB(), best = s.score > prev;
    try { if (best) localStorage.setItem(KEY, String(s.score)); } catch (e) {}
    const ti = TITLE.findIndex(x => s.score >= x[0]);
    const miss = [...new Map(s.miss.map(q => [q[0], q])).values()];
    box.innerHTML = `<div class="zb-end">
      <span class="zb-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="zb-big"><b>${s.score}</b> 点<small>正解 ${s.ok}・まちがい ${s.miss.length}</small></p>
      <p class="zb-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} 点</small>` : ''}</p>
      <div class="zb-table">${BOX.map((x, k) => `<div style="--c:${x[2]}"><p>${x[0]}</p><ul>${TAX.filter(t => t[2] === k).map(t => `<li>${t[0]}</li>`).join('')}</ul></div>`).join('')}</div>
      ${miss.length ? `<p class="zb-l">まちがえた税</p><ul class="zb-miss">${miss.slice(0, 4).map(q => `<li><b>${q[0]}</b><span>${BOX[q[2]][0]}</span></li>`).join('')}</ul>` : '<p class="zb-perfect">まちがいゼロ！</p>'}
      <div class="zb-sum"><p><b>見分け方</b>「だれに納める？」で国か地方か。「払う人と納める人は同じ？」で直接か間接か。買い物の値段にふくまれている税は、たいてい間接税です。消費税 10% は、国の消費税 7.8% と地方消費税 2.2% に分かれています。<a href="glossary.html#national-local-tax">国税と地方税（用語辞典）</a></p></div>
      <button type="button" class="zb-go" data-a="start">もう一度、仕分ける</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.zb-end'), 'zeibako', ti, TITLE.length);
  };
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-b]'); if (b) { answer(+b.dataset.b); return; }
    const a = e.target.closest('[data-a]'); if (a && a.dataset.a === 'start') start();
  });
  intro();
})();
