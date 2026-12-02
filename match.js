/* ================================================================
   match.js — あそび場：部活のわりふり、どう決める？（マッチング・受け入れ保留方式・近づいてから読みこむ・人も部活もたとえ）
   ・4 人の新入生と、3 つの部活（サッカー 1 人・吹奏楽 2 人・美術 1 人）。新入生には行きたい順、部活には「来てほしい順」がある
   ・やり方 1「早い者勝ち」：申しこんだ順に、空いている中でいちばん行きたい部活へ → はるとに不満が残る（サッカーに行きたく、サッカーもはるとに来てほしい）
   ・やり方 2「受け入れ保留方式」：みんな 1 位に申しこみ、部活は来てほしい順に「仮の合格」。あふれた人は次の希望へ。だれも動かなくなったら決定 → 不満ゼロ
   ・3 問。正解の数が自己ベスト（azakei_match・/ 3）。見た目は match.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-match]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="match.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'match.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'azakei_match';
  const ST = [['あ', 'あおい', '#c8642c'], ['ゆ', 'ゆうと', '#2f6fa0'], ['み', 'みさき', '#7b5fb0'], ['は', 'はると', '#2f7a52']];
  const CL = [['蹴', 'サッカー部', 1], ['奏', '吹奏楽部', 2], ['描', '美術部', 1]];
  const PREF = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [0, 1, 2]];       // 新入生の行きたい順（部活の番号）
  const PRI = [[3, 0, 1, 2], [0, 2, 3, 1], [1, 2, 0, 3]];           // 部活の来てほしい順（新入生の番号）
  const rankS = (s, c) => PREF[s].indexOf(c), rankC = (c, s) => PRI[c].indexOf(s);
  const firstCome = () => { const seat = CL.map(c => c[2]), res = []; [0, 1, 2, 3].forEach(s => { const c = PREF[s].find(x => seat[x] > 0); seat[c]--; res[s] = c; }); return res; };
  const deferred = () => {   // 新入生が申しこむ受け入れ保留方式。1 回ごとのようすも返す
    const next = [0, 0, 0, 0], hold = CL.map(() => []), steps = []; let free = [0, 1, 2, 3];
    while (free.length) {
      const apply = free.map(s => [s, PREF[s][next[s]++]]), rej = [];
      apply.forEach(([s, c]) => hold[c].push(s));
      hold.forEach((h, c) => { h.sort((a, b) => rankC(c, a) - rankC(c, b)); while (h.length > CL[c][2]) rej.push(h.pop()); });
      steps.push({ apply, hold: hold.map(h => h.slice()), rej: rej.slice() });
      free = rej;
    }
    const res = []; hold.forEach((h, c) => h.forEach(s => { res[s] = c; })); return { res, steps };
  };
  const blocking = res => { const out = []; for (let s = 0; s < 4; s++) for (let c = 0; c < 3; c++) { if (rankS(s, c) >= rankS(s, res[s])) continue; const mem = [0, 1, 2, 3].filter(x => res[x] === c); if (mem.length < CL[c][2] || mem.some(x => rankC(c, s) < rankC(c, x))) out.push([s, c]); } return out; };
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  let st = null;
  const chip = (s, cls = '') => `<span class="mt-chip ${cls}" style="--c:${ST[s][2]}">${ST[s][0]}</span>`;
  const table = () => `<div class="mt-pref">
      <div><p class="mt-ph">新入生の「行きたい順」</p>${ST.map((x, s) => `<p class="mt-row">${chip(s)}<b>${x[1]}</b>${PREF[s].map((c, k) => `<span class="mt-k">${k + 1}</span>${CL[c][1].replace('部', '')}`).join(' ')}</p>`).join('')}</div>
      <div><p class="mt-ph">部活の「来てほしい順」（体験入部に来た回数など）</p>${CL.map((x, c) => `<p class="mt-row"><span class="mt-cl">${x[0]}</span><b>${x[1]}<small>${x[2]} 人</small></b>${PRI[c].map(s => chip(s, 'is-s')).join('')}</p>`).join('')}</div>
    </div>`;
  const clubs = (res, extra = {}) => `<div class="mt-clubs">${CL.map((x, c) => `<div class="mt-club${extra.over && extra.over.includes(c) ? ' is-over' : ''}"><p><span class="mt-cl">${x[0]}</span>${x[1]}<small>定員 ${x[2]}</small></p><div class="mt-seats">${[0, 1, 2, 3].filter(s => res[s] === c).map(s => chip(s, (extra.tent ? 'is-tent' : 'is-in') + (extra.rej && extra.rej.includes(s) ? ' is-rej' : ''))).join('')}</div></div>`).join('')}</div>`;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="mt-intro">
      <div class="mt-mini" aria-hidden="true">${ST.map((x, s) => chip(s)).join('')}<i></i><span class="mt-cl">蹴</span><span class="mt-cl">奏</span><span class="mt-cl">描</span></div>
      <div><p class="mt-kicker">みんなが納得できる決め方</p><h3 class="mt-h">部活のわりふり、どう決める？</h3>
      <p class="mt-p">新入生 4 人が、3 つの部活に分かれます。定員があるので、全員が 1 番の部活に入れるとはかぎりません。「早い者勝ち」で決めると、どこかに不満が残ります。2012 年のノーベル経済学賞にもつながった<b>受け入れ保留方式</b>なら、どうなる？（人も部活もたとえ）</p>
      <p class="mt-best">${b ? `自己ベスト <b>${b}</b> / 3` : 'はじめての挑戦'}</p>
      <button type="button" class="mt-go" data-a="start">新入生に会う</button></div></div>`;
  };
  const start = () => { st = { step: 0, ok: 0 }; stage1(); };
  const frame = (no, title, body) => { box.innerHTML = `<div class="mt-play"><p class="mt-no">${no}</p><h4 class="mt-t">${title}</h4>${body}</div>`; };
  const stage1 = () => {
    const res = firstCome();
    frame('やり方 1', '早い者勝ち（申しこんだ順：あおい → ゆうと → みさき → はると）', `${table()}${clubs(res)}
      <p class="mt-q">この決め方で、「この部活に入りたかったし、部活のほうも自分に来てほしかったのに」と、いちばん納得できないのはだれ？</p>
      <div class="mt-ans">${ST.map((x, s) => `<button type="button" data-o="${s}">${chip(s)}${x[1]}</button>`).join('')}</div>
      <p class="mt-fb" data-k="fb" aria-live="polite"></p><button type="button" class="mt-go mt-next" data-a="s2" hidden>やり方 2 へ</button>`);
    st.ans = blocking(res)[0][0];
  };
  const stage2 = () => {
    const { res, steps } = deferred();
    frame('やり方 2', '受け入れ保留方式', `${table()}<div class="mt-rounds" data-k="rounds"></div><div data-k="final"></div>
      <button type="button" class="mt-go" data-a="run">1 回目の申しこみ</button>
      <div data-k="q2" hidden><p class="mt-q">この方式で、自分の「行きたい順」を、わざと本当の順とちがえて書くと、得をすることはある？</p>
      <div class="mt-ans"><button type="button" data-o="0">ある。人気の部活をさけて書いたほうがいい</button><button type="button" data-o="1">ない。本当の順に書くのがいちばんいい</button></div></div>
      <p class="mt-fb" data-k="fb" aria-live="polite"></p><button type="button" class="mt-go mt-next" data-a="s3" hidden>最後の問題へ</button>`);
    st.steps = steps; st.res = res; st.r = 0; st.ans = 1;
  };
  const runRound = () => {
    const s = st.steps[st.r], el = box.querySelector('[data-k="rounds"]');
    const held = []; s.hold.forEach((h, c) => h.forEach(x => { held[x] = c; }));
    el.insertAdjacentHTML('beforeend', `<div class="mt-round"><p class="mt-rh">${st.r + 1} 回目　申しこみ：${s.apply.map(([x, c]) => `${chip(x)}→${CL[c][1].replace('部', '')}`).join('　')}</p>${clubs(held, { tent: true })}<p class="mt-rnote">${s.rej.length ? `${s.rej.map(x => chip(x, 'is-rej')).join('')} は、定員をこえたので見送り。次の希望へ申しこみます。` : 'だれも見送られなかったので、ここで決定！'}</p></div>`);
    st.r++;
    const btn = box.querySelector('[data-a="run"]');
    if (st.r < st.steps.length) btn.textContent = `${st.r + 1} 回目の申しこみ`;
    else {
      btn.hidden = true;
      box.querySelector('[data-k="final"]').innerHTML = `<p class="mt-ok">決定！ 不満の組は <b>${blocking(st.res).length}</b> 組。はるとはサッカー部へ。あおいはサッカー部に入れなかったけれど、サッカー部はあおいより、はるとに来てほしかったので、納得できる結果です。</p>`;
      box.querySelector('[data-k="q2"]').hidden = false;
    }
    el.lastElementChild.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  };
  const stage3 = () => {
    frame('最後の問題', 'このしくみは、どこで使われている？', `<p class="mt-p2">受け入れ保留方式は、ゲールとシャプレーという 2 人の学者が考え、ロスが実際の制度づくりに生かしました（2012 年のノーベル経済学賞）。</p>
      <p class="mt-q">いまも、このしくみを使って決めているのはどれ？</p>
      <div class="mt-ans"><button type="button" data-o="0">コンビニのレジにならぶ順番</button><button type="button" data-o="1">医学部を出た研修医が、どの病院で研修するか</button><button type="button" data-o="2">宝くじの当せん番号</button></div>
      <p class="mt-fb" data-k="fb" aria-live="polite"></p><button type="button" class="mt-go mt-next" data-a="end" hidden>結果を見る</button>`);
    st.ans = 1;
  };
  const EXP = {
    1: 'はるとです。早い者勝ちだと、申しこみが最後のはるとはサッカー部に入れません。でも、サッカー部がいちばん来てほしかったのは、はると。おたがいに「こっちがよかった」と思う組が残ってしまいます。',
    2: '本当の順に書くのがいちばんです。この方式では、申しこむ側（新入生）は、うそをついても得をしないことがわかっています。だから、みんな安心して本当の気持ちを書けます。',
    3: '研修医と病院の組み合わせです。日本でも、アメリカでも、このしくみをもとにした「マッチング」で決められています。学校の入学先を決めるのに使っている国や町もあります。'
  };
  const answer = k => {
    const fb = box.querySelector('[data-k="fb"]'), hit = k === st.ans; if (hit) st.ok++;
    box.querySelectorAll('[data-o]').forEach(b => { b.disabled = true; const o = +b.dataset.o; if (o === st.ans) b.classList.add('is-ok'); else if (o === k) b.classList.add('is-ng'); });
    st.step++;
    fb.className = 'mt-fb ' + (hit ? 'is-ok' : 'is-ng'); fb.innerHTML = `<b>${hit ? '正解' : '答えは、こう'}</b>${EXP[st.step]}`;
    const nx = box.querySelector('.mt-next'); if (nx) nx.hidden = false;
  };
  const TITLE = [[3, 'マッチングの名人', '極'], [2, 'しくみがわかる人', '良'], [1, '係の見習い', '見'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    const s = st; st = null;
    const prev = getB(), best = s.ok > prev;
    try { if (best) localStorage.setItem(KEY, String(s.ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => s.ok >= x[0]);
    box.innerHTML = `<div class="mt-end">
      <span class="mt-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="mt-big"><b>${s.ok}</b> / 3</p>
      <p class="mt-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / 3</small>` : ''}</p>
      <div class="mt-three">
        <div><p>不満が残らない</p><small>「おたがいにこっちがよかった」という組が残らない（安定している）</small></div>
        <div><p>正直がいちばん</p><small>申しこむ側は、本当の希望を書くのがいちばん得になる</small></div>
        <div><p>お金を使わない市場</p><small>値段ではなく、希望の順番で、人と場所をうまく組み合わせる</small></div>
      </div>
      <div class="mt-sum"><p><b>値段のない「市場」</b>経済学は、お金で売り買いすることだけを考える学問ではありません。人と学校、人と病院のように、値段では決められないものを、どうすればみんなが納得できる形で組み合わせられるか。それを考えるのも、経済学の大切な仕事です。<a href="glossary.html#market">市場（用語辞典）</a>・<a href="quiz.html#wakeru">1,000 円、どう分ける？</a></p></div>
      <button type="button" class="mt-go" data-a="start">もう一度、わりふる</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.mt-end'), 'match', ti, TITLE.length);
  };
  box.addEventListener('click', e => {
    const o = e.target.closest('[data-o]'); if (o && st && !o.disabled) { answer(+o.dataset.o); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    const v = a.dataset.a;
    if (v === 'start') start();
    else if (!st) return;
    else if (v === 's2') stage2();
    else if (v === 'run') runRound();
    else if (v === 's3') stage3();
    else if (v === 'end') finish();
    if (v === 's2' || v === 's3') box.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  });
  intro();
})();
