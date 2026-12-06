/* ================================================================
   hama.js — 経済ラボ：浜辺のアイス屋さん、どこに出す？（お店の場所えらび・ホテリングの法則・近づいてから読みこむ・数字はたとえ）
   ・100 m の浜辺に、5 m おきに 21 人。みんな、近いほうのお店で 1 個ずつ買う（同じ近さなら半分ずつ）
   ・ミッション 1：ライバルは 25 m。いちばん多くのお客さんをとる場所（26〜30 m で 15 人）
   ・ミッション 2：ライバルも動く。どこへ動かれても半分より少なくならない場所（50 m だけ）
   ・ミッション 3：町の人の立場。2 軒とも動かして、21 人の歩く道のりの合計をいちばん少なく（275 m。真ん中 2 軒だと 550 m）
   ・ミッション 4：お店が近くに集まるわけ（クイズ）
   ・クリアの数が自己ベスト（azakei_hama・/ 4）。見た目は hama.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-hama]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="hama.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'hama.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_hama', P = Array.from({ length: 21 }, (_, i) => i * 5);
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  // a・b の 2 軒で、a がとる人数・歩く道のりの合計
  const calc = (a, b) => { let s = 0, w = 0; const who = P.map(c => { const da = Math.abs(c - a), db = Math.abs(c - b); w += Math.min(da, db); if (da < db) { s += 1; return 0; } if (da > db) return 1; s += .5; return 2; }); return { s, t: 21 - s, w, who }; };
  // ライバルの一手：いちばん多くとれる場所。同じなら、あなたに近いほう
  const reply = me => { let best = -1, pos = 0; for (let x = 0; x <= 100; x++) { const r = calc(me, x).t; if (r > best + 1e-9 || (Math.abs(r - best) < 1e-9 && Math.abs(x - me) < Math.abs(pos - me))) { best = r; pos = x; } } return pos; };
  let MINW = 1e9; for (let a = 0; a <= 100; a++) for (let b = a; b <= 100; b++) MINW = Math.min(MINW, calc(a, b).w);
  const MS = [
    ['grab', 'ライバルのお店は 25 m のところ。あなたのお店を動かして、お客さんを 15 人以上とろう。'],
    ['race', 'こんどはライバルも動きます。あなたが場所を決めたら「ライバルの番」。どこへ動かれても、半分（10.5 人）より少なくならない場所は？'],
    ['walk', 'こんどは町の人の立場で。2 軒とも動かして、21 人が歩く道のりの合計を、いちばん少なくしよう。'],
    ['quiz', 'ガソリンスタンドやお店が、すぐ近くにならんで建っていることがあります。この実験から考えられる理由は？', ['そこしか土地が空いていなかったから', '相手のとなりに出ないと、お客さんを半分より多くとられてしまうから', 'お店どうしで、なかよくしたいから'], 1]
  ];
  let st = null;
  const q = s => box.querySelector(`[data-k="${s}"]`);
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="hm-intro">
      <div class="hm-mini" aria-hidden="true"><span class="hm-sun"></span><span class="hm-wave"></span><i class="is-a"></i><i class="is-b"></i></div>
      <div><p class="hm-kicker">お店の場所えらび</p><h3 class="hm-h">浜辺のアイス屋さん、どこに出す？</h3>
      <p class="hm-p">100 m の浜辺に、21 人が 5 m おきに寝ころんでいます。アイス屋さんは 2 軒。みんな、<b>近いほうのお店</b>まで歩いて 1 個ずつ買います。値段も味も同じなら、お店の場所だけが勝負。あなたなら、どこに出す？（数字はたとえ）</p>
      <p class="hm-best">${b ? `ミッション <b>${b}</b> / 4 クリア` : 'はじめての実験'}</p>
      <button type="button" class="hm-go" data-a="start">浜辺へ行く</button></div></div>`;
  };
  const start = () => {
    st = { m: 0, ok: 0, a: 60, b: 25, done: false, log: [] };
    box.innerHTML = `<div class="hm-play">
      <div class="hm-mission" data-k="mis"></div>
      <div class="hm-beach">
        <div class="hm-sea" aria-hidden="true"></div>
        <div class="hm-sand">
          <span class="hm-shop is-a" data-k="sa"><em>あなた</em></span>
          <span class="hm-shop is-b" data-k="sb"><em>ライバル</em></span>
          <div class="hm-people" data-k="pp">${P.map((c, i) => `<i style="--x:${c}" data-i="${i}"></i>`).join('')}</div>
          <div class="hm-ruler" aria-hidden="true"><span style="--x:0">0 m</span><span style="--x:50">50 m</span><span style="--x:100">100 m</span></div>
        </div>
      </div>
      <label class="hm-slide is-a"><span>あなたのお店 <b data-k="av"></b> m</span><input type="range" min="0" max="100" step="1" data-k="ra" /></label>
      <label class="hm-slide is-b" data-k="lb" hidden><span>ライバルのお店 <b data-k="bv"></b> m</span><input type="range" min="0" max="100" step="1" data-k="rb" /></label>
      <div class="hm-meters">
        <div class="hm-share"><p>お客さんの数</p><div class="hm-bar"><span class="is-a" data-k="ba"></span><span class="is-b" data-k="bb"></span></div><small><b data-k="na"></b> 人 ／ ライバル <b data-k="nb"></b> 人</small></div>
        <div class="hm-walk"><p>21 人が歩く道のりの合計</p><b data-k="w"></b><small data-k="wc"></small></div>
      </div>
      <button type="button" class="hm-go hm-turn" data-a="turn" hidden>ライバルの番</button>
      <ol class="hm-log" data-k="log" hidden></ol>
      <div class="hm-ans" data-k="ans"></div>
      <p class="hm-fb" data-k="fb" aria-live="polite"></p>
      <button type="button" class="hm-go hm-next" data-a="next" hidden>次のミッション</button></div>`;
    mission(); draw();
  };
  const draw = () => {
    const r = calc(st.a, st.b);
    q('sa').style.setProperty('--x', st.a); q('sb').style.setProperty('--x', st.b);
    q('ra').value = st.a; q('rb').value = st.b; q('av').textContent = st.a; q('bv').textContent = st.b;
    q('pp').querySelectorAll('i').forEach((el, k) => { el.className = ['is-a', 'is-b', 'is-h'][r.who[k]]; const tgt = r.who[k] === 1 ? st.b : st.a; el.style.setProperty('--d', `${Math.min(1, Math.abs(P[k] - tgt) / 50)}`); });
    q('na').textContent = String(r.s).replace('.5', '.5'); q('nb').textContent = String(r.t);
    q('ba').style.flexGrow = r.s; q('bb').style.flexGrow = r.t;
    q('w').textContent = `${r.w.toLocaleString('ja-JP')} m`;
    q('w').className = r.w === MINW ? 'is-best' : '';
    q('wc').textContent = r.w === MINW ? 'いちばん少ない！' : `1 人あたり 約 ${Math.round(r.w / 21)} m`;
    const m = MS[st.m];
    if (!st.done && m[0] === 'grab' && r.s >= 15) clear(true, `${st.a} m で ${r.s} 人。ライバルのすぐ右に出ると、ライバルより右にいる人がみんな、あなたのお店のほうが近くなります。ライバルの左の 6 人だけが、ライバルのお客さんです。`);
    if (!st.done && m[0] === 'walk' && r.w === MINW) clear(true, `${st.a} m と ${st.b} m で、合計 ${r.w} m。2 軒とも真ん中にならぶと 550 m なので、町の人は半分しか歩かなくてすみます。でも、お店どうしが自分のことだけ考えると、ミッション 2 のように真ん中に集まってしまいます。`);
  };
  const mission = () => {
    const m = MS[st.m];
    st.done = false;
    q('mis').innerHTML = `<span class="hm-mno">ミッション ${st.m + 1} / 4</span><b>${m[1]}</b>`;
    q('mis').classList.remove('is-in'); void q('mis').offsetWidth; q('mis').classList.add('is-in');
    q('ans').innerHTML = m[2] ? m[2].map((t, k) => `<button type="button" data-o="${k}">${t}</button>`).join('') : '';
    q('fb').className = 'hm-fb'; q('fb').innerHTML = m[2] ? '' : 'つまみを動かしてみよう。';
    if (m[0] === 'race') { st.a = 20; st.b = 75; st.log = []; q('fb').innerHTML = '場所を決めたら「ライバルの番」を押そう。'; }
    if (m[0] === 'walk') { st.a = 50; st.b = 50; }
    if (m[0] === 'quiz') { st.a = 50; st.b = 50; }
    q('lb').hidden = m[0] !== 'walk';
    box.querySelector('[data-a="turn"]').hidden = m[0] !== 'race';
    q('log').hidden = true; q('log').innerHTML = '';
    box.querySelectorAll('.hm-slide input').forEach(i => { i.disabled = m[0] === 'quiz'; });
    box.querySelector('[data-a="next"]').hidden = true;
  };
  const turn = () => {
    if (!st || st.done) return;
    st.b = reply(st.a); const r = calc(st.a, st.b);
    st.log.push(`あなた ${st.a} m → ライバル ${st.b} m・あなた ${r.s} 人`);
    q('log').hidden = false; q('log').innerHTML = st.log.slice(-4).map(t => `<li>${t}</li>`).join('');
    q('sb').classList.remove('is-hop'); void q('sb').offsetWidth; q('sb').classList.add('is-hop');
    draw();
    if (r.s >= 10.5) clear(true, `${st.a} m の真ん中なら、ライバルが右に来ても左に来ても、あなたは半分より少なくなりません。ライバルも真ん中に来て、2 軒はぴったりならびます。こうして、きそいあうお店が同じような場所に集まることを「ホテリングの法則」と言います。`);
    else q('fb').innerHTML = `ライバルは ${st.b} m へ。あなたより${st.b > st.a ? '右' : '左'}の広いほうを、ごっそりとられました。もう一度、場所を変えて「ライバルの番」。`;
  };
  const clear = (ok, text) => {
    st.done = true; if (ok) st.ok++;
    q('fb').className = 'hm-fb ' + (ok ? 'is-ok' : 'is-ng');
    q('fb').innerHTML = `<b>${ok ? 'クリア！' : 'ざんねん'}</b>${text}`;
    box.querySelector('[data-a="turn"]').hidden = true;
    const nx = box.querySelector('[data-a="next"]'); nx.hidden = false; nx.textContent = st.m + 1 < MS.length ? '次のミッション' : '結果を見る';
  };
  const TITLE = [[4, '浜辺の出店プランナー', '極'], [3, '場所えらびの名人', '良'], [2, 'アイス屋さんの店長', '中'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    const s = st; st = null;
    const prev = getB(), best = s.ok > prev;
    try { if (best) localStorage.setItem(KEY, String(s.ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => s.ok >= x[0]);
    box.innerHTML = `<div class="hm-end">
      <span class="hm-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="hm-big"><b>${s.ok}</b> / 4 クリア</p>
      <p class="hm-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / 4</small>` : ''}</p>
      <div class="hm-three">
        <div><p>となりに出ると得</p><small>相手のすぐとなりの、広いほう側に出れば、そちらのお客さんをまるごととれる</small></div>
        <div><p>だから真ん中に集まる</p><small>おたがいにそうすると、2 軒とも真ん中にならぶ。どちらも半分ずつで落ちつく</small></div>
        <div><p>町の人には遠くなる</p><small>はしの人は 50 m 歩く。4 分の 1 と 4 分の 3 に分かれれば、歩く道のりは半分ですむ</small></div>
      </div>
      <div class="hm-sum"><p><b>じっさいには</b>アメリカの経済学者ホテリングが、1929 年に考えた話がもとになっています。本当のお店の場所は、人通りや土地の値段などでも決まりますが、「きそいあう相手と同じところに寄っていく」という考え方は、お店の場所のほかに、商品の特ちょうえらびなどを考えるときにも使われます。<a href="glossary.html#game-theory">ゲーム理論（用語辞典）</a>・<a href="sim.html#nesage">となりのお店と値下げ競争</a></p></div>
      <button type="button" class="hm-go" data-a="start">もう一度、浜辺へ</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.hm-end'), 'hama', ti, TITLE.length);
  };
  box.addEventListener('input', e => {
    if (!st) return;
    if (e.target.matches('[data-k="ra"]')) { st.a = +e.target.value; draw(); }
    else if (e.target.matches('[data-k="rb"]')) { st.b = +e.target.value; draw(); }
  });
  box.addEventListener('click', e => {
    const o = e.target.closest('[data-o]');
    if (o && st && !st.done) { const m = MS[st.m], k = +o.dataset.o; box.querySelectorAll('[data-o]').forEach((b, j) => { b.disabled = true; if (j === m[3]) b.classList.add('is-ok'); else if (j === k) b.classList.add('is-ng'); }); clear(k === m[3], 'はなれた場所に出ると、相手が自分のすぐとなりに来て、広いほうのお客さんをとられてしまいます。だから、相手と同じような場所に出たほうが安心です。本当のお店の場所は、人通りや土地の値段などでも決まるので、理由はこれだけではありません。'); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'turn') turn();
    else if (a.dataset.a === 'next' && st && st.done) { st.m++; if (st.m >= MS.length) finish(); else { mission(); draw(); } }
  });
  intro();
})();
