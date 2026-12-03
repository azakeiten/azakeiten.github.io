/* ================================================================
   enyasu.js — あそび場：円安で、うれしい？こまる？（為替の影響・近づいてから読みこむ）
   ・「1 ドル ＝ 100 円 → 150 円」の円安（数字はたとえ）。出てくる人や会社が、うれしいか、こまるかを分ける
   ・答えるとカードがシーソーの「うれしい」側か「こまる」側に積まれ、シーソーがかたむく
   ・外国にものを売る・外国のお金を持っている・外国から人が来る → うれしい
     外国からものを買う・外国へ行く・外国のお金で払う → こまる
   ・11 まいから 10 問。正解の数が自己ベスト（azakei_enyasu・/ 10）。見た目は enyasu.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-enyasu]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="enyasu.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'enyasu.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_enyasu', N = 10;
  // [一字, だれ, うれしい=1／こまる=0, 説明]
  const C = [
    ['車', '自動車を外国に輸出する会社', 1, '外国で 2 万ドルの車が売れると、円安前は 200 万円、円安後は 300 万円。同じ車でも、円にすると受け取るお金がふえます。'],
    ['旅', '夏休みに海外旅行へ行く家族', 0, 'ホテル代 100 ドルが、円安前は 1 万円、円安後は 1 万 5 千円。同じ旅行でも、円ではらう金額がふえます。'],
    ['宿', '外国の観光客がたくさん来る、日本の旅館', 1, '外国の人から見ると、日本の宿や買い物が安くなるので、来る人がふえやすくなります。'],
    ['麦', '外国の小麦でパンをつくるパン屋さん', 0, '小麦を外国から買う値段が、円にすると高くなります。パンの値上げにつながることも。'],
    ['株', '外国の会社の株を持っている人', 1, 'ドルでの値段が同じでも、円に直すと値上がりします。外国のお金で持っている財産は、円安でふえて見えます。'],
    ['油', 'トラックで荷物を運ぶ運送会社', 0, 'ガソリンや軽油のもとになる原油は、ほとんど外国から買っています。燃料代が上がりやすくなります。'],
    ['ア', 'アニメを海外の配信会社に売る会社', 1, '海外から受け取るお金が、円にすると多くなります。'],
    ['学', 'アメリカに留学する大学生', 0, '学費や生活費をドルではらうので、円で用意するお金がふえます。'],
    ['牛', '外国産の牛肉を買う家庭', 0, '輸入した食べものは、お店の値段が上がりやすくなります。'],
    ['米', '日本のお米を海外に売る農家', 1, '海外で同じ値段で売っても、円にすると受け取るお金がふえます。外国の人から見ると安くなるので、売れやすくもなります。'],
    ['機', '外国から仕入れたゲーム機を売るお店', 0, '仕入れ値が上がるので、値上げするか、もうけがへります。']
  ];
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  let st = null;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="ey-intro">
      <div class="ey-rate" aria-hidden="true"><p><span>1 ドル</span><b class="is-old">100 円</b></p><i>↓</i><p><span>1 ドル</span><b>150 円</b></p><small>円安</small></div>
      <div><p class="ey-kicker">ニュースの「円安」は、だれのため？</p><h3 class="ey-h">円安で、うれしい？こまる？</h3>
      <p class="ey-p">1 ドルが 100 円から 150 円になりました（数字はたとえ）。1 ドルを手に入れるのに、前より多くの円がいる、つまり<b>円の値打ちが下がった</b>状態が<b>円安</b>です。出てくる人や会社は、円安で<b>うれしい</b>？ それとも<b>こまる</b>？ シーソーに分けよう。全 ${N} 問。</p>
      <p class="ey-best">${b ? `自己ベスト <b>${b}</b> / ${N}` : 'はじめての挑戦'}</p>
      <button type="button" class="ey-go" data-a="start">分けはじめる</button></div></div>`;
  };
  const start = () => {
    st = { i: 0, ok: 0, d: [...C].sort(() => Math.random() - .5).slice(0, N), up: 0, dn: 0, lock: false, miss: [] };
    box.innerHTML = `<div class="ey-play">
      <div class="ey-top"><span data-k="no"></span><span class="ey-sc">正解 <b data-k="sc">0</b></span></div>
      <div class="ey-card" data-k="card"></div>
      <div class="ey-btns"><button type="button" data-o="1" class="is-up"><b>うれしい</b><small>円安で得をする</small></button><button type="button" data-o="0" class="is-dn"><b>こまる</b><small>円安で損をする</small></button></div>
      <p class="ey-fb" data-k="fb" aria-live="polite"></p>
      <button type="button" class="ey-go ey-next" data-a="next" hidden>次のカード</button>
      <div class="ey-saw"><div class="ey-beam" data-k="beam"><div class="ey-pan is-up"><p>うれしい</p><div data-k="pu"></div></div><div class="ey-pan is-dn"><p>こまる</p><div data-k="pd"></div></div></div><span class="ey-pivot"></span></div></div>`;
    show();
  };
  const q = s => box.querySelector(`[data-k="${s}"]`);
  const show = () => {
    const c = st.d[st.i];
    q('no').textContent = `${st.i + 1} / ${N}`;
    const el = q('card'); el.className = 'ey-card'; el.innerHTML = `<span class="ey-seal">${c[0]}</span><b>${c[1]}</b>`; void el.offsetWidth; el.classList.add('is-in');
    q('fb').className = 'ey-fb'; q('fb').innerHTML = '';
    box.querySelectorAll('[data-o]').forEach(b => { b.disabled = false; b.classList.remove('is-ok', 'is-ng'); });
    box.querySelector('[data-a="next"]').hidden = true; st.lock = false;
  };
  const answer = v => {
    if (!st || st.lock) return; st.lock = true;
    const c = st.d[st.i], hit = v === c[2]; if (hit) st.ok++; else st.miss.push(c);
    box.querySelectorAll('[data-o]').forEach(b => { b.disabled = true; const o = +b.dataset.o; if (o === c[2]) b.classList.add('is-ok'); else if (o === v) b.classList.add('is-ng'); });
    q('sc').textContent = st.ok;
    if (c[2]) st.up++; else st.dn++;
    q(c[2] ? 'pu' : 'pd').insertAdjacentHTML('beforeend', `<em class="${hit ? '' : 'is-miss'}">${c[0]}</em>`);
    q('beam').style.setProperty('--tilt', `${Math.max(-12, Math.min(12, (st.dn - st.up) * 3))}deg`);
    q('fb').className = 'ey-fb ' + (hit ? 'is-ok' : 'is-ng');
    q('fb').innerHTML = `<b>${hit ? '正解' : `正しくは「${c[2] ? 'うれしい' : 'こまる'}」`}</b>${c[3]}`;
    const nx = box.querySelector('[data-a="next"]'); nx.hidden = false; nx.textContent = st.i + 1 < N ? '次のカード' : '結果を見る';
  };
  const TITLE = [[10, '為替の名人', '極'], [8, 'ニュースが読める人', '良'], [5, '両替所の見習い', '見'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    const s = st; st = null;
    const prev = getB(), best = s.ok > prev;
    try { if (best) localStorage.setItem(KEY, String(s.ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => s.ok >= x[0]);
    box.innerHTML = `<div class="ey-end">
      <span class="ey-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="ey-big"><b>${s.ok}</b> / ${N}</p>
      <p class="ey-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / ${N}</small>` : ''}</p>
      ${s.miss.length ? `<p class="ey-l">まちがえたカード</p><ul class="ey-miss">${s.miss.slice(0, 4).map(c => `<li><b>${c[0]}</b>${c[1]}<span>${c[2] ? 'うれしい' : 'こまる'}</span></li>`).join('')}</ul>` : '<p class="ey-perfect">全問正解！</p>'}
      <div class="ey-two"><div class="is-up"><p>円安でうれしい</p><small>外国にものやサービスを売る・外国のお金で財産を持つ・外国から人が来る</small></div><div class="is-dn"><p>円安でこまる</p><small>外国からものを買う・外国へ行く・外国のお金ではらう</small></div></div>
      <div class="ey-sum"><p><b>円高になると？</b>1 ドルが 150 円から 100 円にもどるような円高では、うれしい人とこまる人が入れかわります。円安も円高も、だれかにとってはうれしく、だれかにとってはこまる。ニュースで「円安」と聞いたら、だれにとっての話かを考えてみよう。<a href="sim.html#fx">円高・円安の両替所</a>・<a href="glossary.html#yen">円高・円安（用語辞典）</a></p></div>
      <button type="button" class="ey-go" data-a="start">もう一度、分ける</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.ey-end'), 'enyasu', ti, TITLE.length);
  };
  box.addEventListener('click', e => {
    const o = e.target.closest('[data-o]'); if (o) { answer(+o.dataset.o); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'next' && st && st.lock) { st.i++; if (st.i >= N) finish(); else show(); }
  });
  intro();
})();
