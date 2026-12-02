/* ================================================================
   jutai.js — 経済ラボ：朝の道路、どうすいてもらう？（渋滞と混雑料金・外部性・近づいてから読みこむ・数字はたとえ）
   ・100 人が、車（道路）か電車で通う。電車はいつも 40 分。車は 20 分 ＋ 車の台数 × 0.5 分（こむほどおそい）
   ・道路に「混雑料金」をかけられる。みんな 1 分を 20 円と考える → 車の人は「車の時間 ＋ 料金 ÷ 20」が電車の 40 分と同じになるまでふえる
     → 車の台数 ＝ 40 − 料金 ÷ 10（0〜40 台）
   ・料金なしだと 40 台で、車も電車も 40 分（合計 4,000 分）。料金 200 円で 20 台・車 30 分、合計 3,800 分がいちばん少ない
   ・3 つのミッション。クリアの数が自己ベスト（azakei_jutai・/ 3）。見た目は jutai.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-jutai]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="jutai.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'jutai.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_jutai', N = 100, TRAIN = 40;
  const calc = T => { const c = Math.max(0, Math.min(40, Math.round(40 - T / 10))), ct = 20 + c * .5; return { c, ct, total: c * ct + (N - c) * TRAIN, rev: c * T }; };
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const MS = [
    ['fast', '料金のつまみを動かして、車で行く人の時間を 30 分以内にしよう。'],
    ['min', 'みんなの通う時間の合計（100 人分）が、いちばん少なくなる料金をさがそう。'],
    ['quiz', '料金がないとき、車がこみすぎてしまうのは、なぜ？', ['車が好きな人が多いから', '1 台ふえると、ほかの車もみんなおそくなるのに、その分を考えずに選ぶから', '電車の運賃が高いから'], 1]
  ];
  let st = null;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="jt-intro">
      <div class="jt-mini" aria-hidden="true"><div class="jt-road">${Array.from({ length: 7 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div><div class="jt-rail"><span></span></div></div>
      <div><p class="jt-kicker">道路に、値段をつけると？</p><h3 class="jt-h">朝の道路、どうすいてもらう？</h3>
      <p class="jt-p">100 人が、車か電車で通っています。電車はいつも 40 分。車は、すいていれば 20 分ですが、こむほどおそくなります。みんな「早いほう」を選ぶと、道路は電車と同じ 40 分になるまでこんでしまいます。道路を使う人から<b>混雑料金</b>をもらうと、どうなる？（数字はたとえ）</p>
      <p class="jt-best">${b ? `ミッション <b>${b}</b> / 3 クリア` : 'はじめての実験'}</p>
      <button type="button" class="jt-go" data-a="start">朝の 8 時へ</button></div></div>`;
  };
  const start = () => {
    st = { m: 0, ok: 0, T: 0, done: false };
    box.innerHTML = `<div class="jt-play">
      <div class="jt-mission" data-k="mis"></div>
      <label class="jt-slide"><span>混雑料金 <b data-k="tv">0</b> 円</span><input type="range" min="0" max="400" step="20" value="0" data-k="rng" /></label>
      <div class="jt-scene">
        <div class="jt-lane"><p>道路 <b data-k="cn"></b> 台 ・ <b data-k="ct"></b> 分</p><div class="jt-cars" data-k="cars"></div></div>
        <div class="jt-lane is-train"><p>電車 <b data-k="tn"></b> 人 ・ 40 分</p><div class="jt-train"><span class="jt-tr" data-k="tr"></span></div></div>
      </div>
      <div class="jt-meters"><div><p>100 人の通う時間の合計</p><b data-k="tot"></b><small data-k="totc"></small></div><div><p>集まった料金（1 日）</p><b data-k="rev"></b><small>電車をふやす、運賃を下げるなどに使える</small></div></div>
      <div class="jt-ans" data-k="ans"></div>
      <p class="jt-fb" data-k="fb" aria-live="polite"></p>
      <button type="button" class="jt-go jt-next" data-a="next" hidden>次のミッション</button></div>`;
    mission(); draw();
  };
  const q = s => box.querySelector(`[data-k="${s}"]`);
  const draw = () => {
    const r = calc(st.T);
    q('tv').textContent = st.T; q('cn').textContent = r.c; q('ct').textContent = r.ct; q('tn').textContent = N - r.c;
    // 車：1 台の印 ＝ 1 台。こむほど、ゆっくり動く
    const cars = q('cars');
    if (cars.children.length !== r.c) cars.innerHTML = Array.from({ length: r.c }, (_, i) => `<i style="--i:${i};--h:${(i * 47) % 100}"></i>`).join('');
    cars.style.setProperty('--dur', `${(2 + r.c * .22).toFixed(2)}s`);
    cars.classList.toggle('is-jam', r.ct >= 36);
    q('tr').style.setProperty('--fill', `${N - r.c}%`);
    q('tot').textContent = `${r.total.toLocaleString('ja-JP')} 分`;
    q('totc').textContent = r.total === 3800 ? 'いちばん少ない！' : `料金なしのときより ${(4000 - r.total).toLocaleString('ja-JP')} 分少ない`;
    q('tot').className = r.total === 3800 ? 'is-best' : '';
    q('rev').textContent = `${r.rev.toLocaleString('ja-JP')} 円`;
    const m = MS[st.m];
    if (!st.done && m[0] === 'fast' && r.ct <= 30) clear(true, `料金 ${st.T} 円で、車は ${r.c} 台・${r.ct} 分。料金をはらうくらいなら電車にする、という人が出て、道路がすきました。車の人は、お金をはらうかわりに時間を手に入れています。`);
    if (!st.done && m[0] === 'min' && r.total === 3800) clear(true, '料金 200 円で、車 20 台・30 分。合計 3,800 分で、料金なし（4,000 分）より 200 分へりました。電車の人は 40 分のまま、車の人は 10 分早くなっています。料金を上げすぎると、こんどは道路がすきすぎて、合計はまたふえます。');
  };
  const mission = () => {
    const m = MS[st.m];
    st.done = false;
    q('mis').innerHTML = `<span class="jt-mno">ミッション ${st.m + 1} / 3</span><b>${m[1]}</b>`;
    q('mis').classList.remove('is-in'); void q('mis').offsetWidth; q('mis').classList.add('is-in');
    q('ans').innerHTML = m[2] ? m[2].map((t, k) => `<button type="button" data-o="${k}">${t}</button>`).join('') : '';
    q('fb').className = 'jt-fb'; q('fb').innerHTML = m[2] ? '' : 'つまみを動かしてみよう。';
    if (m[0] === 'min') { st.T = 0; q('rng').value = 0; }
    box.querySelector('[data-a="next"]').hidden = true;
  };
  const clear = (ok, text) => {
    st.done = true; if (ok) st.ok++;
    q('fb').className = 'jt-fb ' + (ok ? 'is-ok' : 'is-ng');
    q('fb').innerHTML = `<b>${ok ? 'クリア！' : 'ざんねん'}</b>${text}`;
    const nx = box.querySelector('[data-a="next"]'); nx.hidden = false; nx.textContent = st.m + 1 < MS.length ? '次のミッション' : '結果を見る';
  };
  const TITLE = [[3, '町の交通博士', '極'], [2, '道路の値段がわかる人', '良'], [1, '交通係の見習い', '見'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    const s = st; st = null;
    const prev = getB(), best = s.ok > prev;
    try { if (best) localStorage.setItem(KEY, String(s.ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => s.ok >= x[0]);
    box.innerHTML = `<div class="jt-end">
      <span class="jt-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="jt-big"><b>${s.ok}</b> / 3 クリア</p>
      <p class="jt-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / 3</small>` : ''}</p>
      <div class="jt-three">
        <div><p>見えない迷惑</p><small>1 台ふえると、ほかの車がみんな少しずつおそくなる。でも選ぶ人は、自分の時間しか考えない（外部性）</small></div>
        <div><p>値段をつける</p><small>混雑料金で、その迷惑の分をはらってもらうと、「それなら電車」という人が出て、ちょうどよくすく</small></div>
        <div><p>集まったお金</p><small>電車をふやす、バスを走らせる、運賃を下げるなどに使えば、電車の人もうれしい</small></div>
      </div>
      <div class="jt-sum"><p><b>じっさいには</b>混みあう道路や時間に料金をかけるしくみは、いくつかの都市で使われています。いっぽうで、「お金のある人だけが道路を使えるのは不公平」という意見もあり、集めたお金の使い方とあわせて話し合われます。<a href="glossary.html#externality">外部性（用語辞典）</a>・<a href="quiz.html#kawa">川上の工場</a>・<a href="quiz.html#jika">チケットの値段は時価</a></p></div>
      <button type="button" class="jt-go" data-a="start">もう一度、朝の 8 時へ</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.jt-end'), 'jutai', ti, TITLE.length);
  };
  box.addEventListener('input', e => { if (e.target.matches('[data-k="rng"]') && st) { st.T = +e.target.value; draw(); } });
  box.addEventListener('click', e => {
    const o = e.target.closest('[data-o]');
    if (o && st && !st.done) { const m = MS[st.m], k = +o.dataset.o; box.querySelectorAll('[data-o]').forEach((b, j) => { b.disabled = true; if (j === m[3]) b.classList.add('is-ok'); else if (j === k) b.classList.add('is-ng'); }); clear(k === m[3], '自分が車で出ると、道路にいるほかの人もみんな少しずつおそくなります。でも、その「ほかの人の時間」はだれもはらわないので、車を選ぶ人が多くなりすぎます。このような、まわりへの見えない影響を「外部性」と言います。'); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'next' && st && st.done) { st.m++; if (st.m >= MS.length) finish(); else { mission(); draw(); } }
  });
  intro();
})();
