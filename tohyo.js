/* ================================================================
   tohyo.js — あそび場：多数決で、決めていい？（投票の決め方・社会的選択・近づいてから読みこむ・人も案もたとえ）
   ・クラス 9 人が、文化祭の出し物 3 案に「好きな順」をつけた
       4 人：お化け屋敷 ＞ 喫茶店 ＞ 劇　　3 人：劇 ＞ 喫茶店 ＞ お化け屋敷　　2 人：喫茶店 ＞ 劇 ＞ お化け屋敷
   ・決め方で、選ばれる案が変わる
       多数決（1 位だけ数える）……… お化け屋敷 4・劇 3・喫茶店 2 → お化け屋敷（でも 5 人はいちばんいや）
       決選投票（上位 2 つで、もう一度）… お化け屋敷 4 対 劇 5 → 劇
       点数（1 位 2 点・2 位 1 点）……… 喫茶店 11・お化け屋敷 8・劇 8 → 喫茶店
   ・どの決め方で何が勝つか予想する 3 問。正解の数が自己ベスト（azakei_tohyo・/ 3）。見た目は tohyo.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-tohyo]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="tohyo.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'tohyo.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_tohyo';
  const OPT = [['化', 'お化け屋敷', '#5b4a8f'], ['茶', '喫茶店', '#c8642c'], ['劇', '劇', '#2f7a52']];
  const GROUPS = [[4, [0, 1, 2]], [3, [2, 1, 0]], [2, [1, 2, 0]]];
  const VOTERS = GROUPS.flatMap(([n, r]) => Array.from({ length: n }, () => r));
  const plural = () => OPT.map((_, o) => VOTERS.filter(r => r[0] === o).length);
  const runoff = () => { const p = plural(), top = [0, 1, 2].sort((a, b) => p[b] - p[a]).slice(0, 2); return { top, votes: top.map(o => VOTERS.filter(r => r.indexOf(o) < r.indexOf(top.find(x => x !== o))).length) }; };
  const borda = () => OPT.map((_, o) => VOTERS.reduce((s, r) => s + (2 - r.indexOf(o)), 0));
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const MS = [
    ['plural', '決め方 1：多数決', 'それぞれ、いちばん好きな案に 1 票。いちばん票が多い案に決める。', 0],
    ['runoff', '決め方 2：決選投票', 'まず多数決をして、上位 2 つの案で、もう一度投票する（3 番目の案がいちばん好きだった人も、残った 2 つのどちらかに入れる）。', 2],
    ['borda', '決め方 3：点数で決める', '1 位に 2 点、2 位に 1 点、3 位は 0 点。全員の点数を足して、いちばん多い案に決める。', 1]
  ];
  let st = null;
  const voters = () => `<div class="tv-voters">${GROUPS.map(([n, r]) => `<div class="tv-g"><div class="tv-ppl">${Array.from({ length: n }, () => `<i style="--c:${OPT[r[0]][2]}"></i>`).join('')}</div><ol>${r.map(o => `<li style="--c:${OPT[o][2]}"><span>${OPT[o][0]}</span>${OPT[o][1]}</li>`).join('')}</ol><p>${n} 人</p></div>`).join('')}</div>`;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="tv-intro">
      <div class="tv-box" aria-hidden="true"><span class="tv-slot"></span>${OPT.map((o, i) => `<i style="--c:${o[2]};--d:${i * .5}s">${o[0]}</i>`).join('')}</div>
      <div><p class="tv-kicker">同じ気持ちでも、決め方で結果が変わる</p><h3 class="tv-h">多数決で、決めていい？</h3>
      <p class="tv-p">クラス 9 人で、文化祭の出し物を 3 つの案から決めます。みんなの「好きな順」は同じなのに、<b>決め方</b>を変えると、選ばれる案が変わることがあります。3 つの決め方で、どの案が選ばれるか予想しよう（人も案もたとえ）。</p>
      <p class="tv-best">${b ? `自己ベスト <b>${b}</b> / 3` : 'はじめての挑戦'}</p>
      <button type="button" class="tv-go" data-a="start">クラスの気持ちを見る</button></div></div>`;
  };
  const start = () => { st = { m: 0, ok: 0, won: [] }; show(); };
  const q = s => box.querySelector(`[data-k="${s}"]`);
  const show = () => {
    const m = MS[st.m];
    box.innerHTML = `<div class="tv-play">
      <div class="tv-top"><span>${st.m + 1} / 3</span>${st.won.map((w, i) => `<em style="--c:${OPT[w][2]}">${MS[i][1].replace(/^決め方 \d：/, '')} → ${OPT[w][1]}</em>`).join('')}</div>
      ${voters()}
      <div class="tv-rule"><b>${m[1]}</b><p>${m[2]}</p></div>
      <p class="tv-q">この決め方だと、どの案に決まる？</p>
      <div class="tv-ans">${OPT.map((o, i) => `<button type="button" data-o="${i}" style="--c:${o[2]}"><span>${o[0]}</span>${o[1]}</button>`).join('')}</div>
      <div class="tv-count" data-k="count" hidden></div>
      <p class="tv-fb" data-k="fb" aria-live="polite"></p>
      <button type="button" class="tv-go tv-next" data-a="next" hidden>${st.m < 2 ? '次の決め方' : '結果を見る'}</button></div>`;
  };
  const bars = (vals, max, labels) => vals.map((v, i) => `<div class="tv-bar" style="--c:${OPT[labels ? labels[i] : i][2]}"><span>${OPT[labels ? labels[i] : i][1]}</span><i style="--w:${(v / max * 100).toFixed(1)}%"></i><b>${v}</b></div>`).join('');
  const answer = k => {
    const m = MS[st.m], hit = k === m[3]; if (hit) st.ok++;
    st.won.push(m[3]);
    box.querySelectorAll('[data-o]').forEach((b, j) => { b.disabled = true; if (j === m[3]) b.classList.add('is-ok'); else if (j === k) b.classList.add('is-ng'); });
    const c = q('count'); c.hidden = false;
    let exp = '';
    if (m[0] === 'plural') { c.innerHTML = `<p class="tv-ch">1 位の票</p>${bars(plural(), 9)}`; exp = 'お化け屋敷が 4 票で 1 番。でも、のこりの 5 人にとっては、お化け屋敷は「いちばんいや」な案です。多数決は、1 位以外の気持ちを数えません。'; }
    if (m[0] === 'runoff') { const r = runoff(); c.innerHTML = `<p class="tv-ch">上位 2 つで、もう一度</p>${bars(r.votes, 9, r.top)}`; exp = '1 回目の上位はお化け屋敷と劇。喫茶店が 1 番だった 2 人は、2 番目の劇に入れるので、劇が 5 票で逆転します。'; }
    if (m[0] === 'borda') { c.innerHTML = `<p class="tv-ch">点数の合計</p>${bars(borda(), 18)}`; exp = '喫茶店は 1 位の人は少ないけれど、全員が 1 位か 2 位にしています。みんなが「まあいいね」と思える案が、点数では勝ちます。'; }
    q('fb').className = 'tv-fb ' + (hit ? 'is-ok' : 'is-ng'); q('fb').innerHTML = `<b>${hit ? '正解' : `正しくは「${OPT[m[3]][1]}」`}</b>${exp}`;
    box.querySelector('[data-a="next"]').hidden = false;
  };
  const TITLE = [[3, '決め方の名人', '極'], [2, 'しくみが見える人', '良'], [1, '学級委員の見習い', '見'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    const s = st; st = null;
    const prev = getB(), best = s.ok > prev;
    try { if (best) localStorage.setItem(KEY, String(s.ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => s.ok >= x[0]);
    box.innerHTML = `<div class="tv-end">
      <span class="tv-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="tv-big"><b>${s.ok}</b> / 3</p>
      <p class="tv-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / 3</small>` : ''}</p>
      <div class="tv-three">${MS.map((m, i) => `<div style="--c:${OPT[m[3]][2]}"><p>${m[1].replace(/^決め方 \d：/, '')}</p><b><span>${OPT[m[3]][0]}</span>${OPT[m[3]][1]}</b></div>`).join('')}</div>
      <div class="tv-sum"><p><b>正しい決め方は、ひとつ？</b>同じ 9 人の気持ちなのに、決め方で 3 つともちがう案が選ばれました。どの決め方にも、よい点と弱い点があります。だから、結果を見てから決め方を変えるのではなく、<b class="tv-inl">先に、みんなで決め方を決めておく</b>ことが大切です。選挙や会議でも、どんな決め方をしているか気にしてみよう。<a href="quiz.html#match">部活のわりふり、どう決める？</a>・<a href="vote.html">AZAKEI の投票</a></p></div>
      <button type="button" class="tv-go" data-a="start">もう一度、決める</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.tv-end'), 'tohyo', ti, TITLE.length);
  };
  box.addEventListener('click', e => {
    const o = e.target.closest('[data-o]'); if (o && st && !o.disabled) { answer(+o.dataset.o); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'next' && st) { st.m++; if (st.m >= MS.length) finish(); else show(); box.scrollIntoView({ block: 'nearest' }); }
  });
  intro();
})();
