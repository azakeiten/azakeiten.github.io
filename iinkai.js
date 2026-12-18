/* ================================================================
   iinkai.js — 経済ラボ「委員会決め、正直に書くと損をする？」（sim.html#iinkai・近づいてから読みこむ）
   ・たとえのクラス：12 人が、4 つの委員会（文化祭・放送・図書・体育、各 3 席）に入る
   ・委員会ごとに「先に入れる人」の決まりがある（去年も文化祭委員・放送部・運動部。あとは、くじの番号が小さい人が先）
   ・決め方は 3 つ：早い者勝ち／第一希望から順に（いわゆるボストン方式）／受け入れ保留（ゲールとシャプレーの方法）
   ・あなた（金色）は、本当の希望の順と、書き方（正直・作戦）を選べる。1 回ずつ、コマが委員会の部屋へ動く
   ・「正当な不満」＝入りたかった委員会に、自分より後の順番の人が入っている人
   ・人数・希望・決まりは、考え方の例。見た目は kobai.css・gyoretsu.css・kasa.css を借りて iinkai.css で足す
   ================================================================ */
(function () {
  const box = document.querySelector('[data-iinkai]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  ['kobai.css', 'gyoretsu.css', 'kasa.css', 'iinkai.css'].forEach(f => { if (!document.querySelector(`link[href^="${f}"]`)) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = f + '?v=' + ver; document.head.appendChild(l); } });
  const KEY = 'azakei_iinkai';
  const C = [
    { s: '祭', name: '文化祭委員', pri: '去年も文化祭委員だった人が先' },
    { s: '放', name: '放送委員', pri: '放送部の人が先' },
    { s: '書', name: '図書委員', pri: 'くじの番号だけで決める' },
    { s: '体', name: '体育委員', pri: '運動部の人が先' }
  ];
  const CAP = 3, N = 12;
  // 生徒（0 があなた）。kuji = くじの番号（小さいほど先）。tag = 先に入れる委員会（-1 はなし）
  const P = [
    { kuji: 6, tag: -1, pref: [0, 1, 2, 3] },
    { kuji: 9, tag: 0, pref: [0, 1, 2, 3] },
    { kuji: 10, tag: 0, pref: [0, 2, 1, 3] },
    { kuji: 1, tag: -1, pref: [0, 3, 1, 2] },
    { kuji: 2, tag: -1, pref: [0, 3, 1, 2] },
    { kuji: 8, tag: -1, pref: [0, 2, 3, 1] },
    { kuji: 11, tag: -1, pref: [1, 2, 0, 3] },
    { kuji: 12, tag: 1, pref: [1, 0, 2, 3] },
    { kuji: 3, tag: -1, pref: [0, 1, 2, 3] },
    { kuji: 4, tag: 3, pref: [3, 2, 0, 1] },
    { kuji: 5, tag: 3, pref: [3, 0, 2, 1] },
    { kuji: 7, tag: -1, pref: [2, 3, 1, 0] }
  ];
  const ARRIVE = [9, 3, 6, 11, 1, 4, 10, 0, 8, 7, 2, 5]; // 早い者勝ち：用紙を出した順（生徒の番号）
  const M = {
    hayai: { name: '早い者勝ち', rule: '用紙を早く出した人から、空いている中でいちばん入りたい委員会に決まる。「先に入れる人」の決まりは使わない。' },
    boston: { name: '第一希望から順に', rule: 'まず全員の第一希望で決める。あふれたら決まりの順で入れ、入れた人はそこで決定。残った人は、空いている委員会の中で第二希望へ。それをくり返す。' },
    da: { name: '受け入れ保留', rule: '全員が第一希望に申しこむ。委員会は、決まりの順で上の 3 人を「仮に」入れておく。あとから順番が上の人が来たら、仮の人は席をゆずって、次の希望へ。だれも動かなくなったら決定。' }
  };
  const st = { m: 'boston', w: 0, mine: [0, 1, 2, 3], f: 0 };
  let done = []; try { done = JSON.parse(localStorage.getItem(KEY + '_m') || '[]'); } catch (e) {}

  const prio = (c, i) => (P[i].tag === c ? 0 : 100) + P[i].kuji;
  const byPrio = c => (a, b) => prio(c, a) - prio(c, b);
  const written = w => { const p = st.mine.slice(); if (w) { const t = p[0]; p[0] = p[1]; p[1] = t; } return p; };
  const prefsOf = w => P.map((p, i) => (i === 0 ? written(w) : p.pref));
  const trueOf = i => (i === 0 ? st.mine : P[i].pref);
  const snap = seat => seat.map(s => s.slice());
  const dname = i => (i === 0 ? 'あなた' : `${P[i].kuji} 番`);
  const list = ids => ids.map(dname).join('・');

  /* ---------- 3 つの決め方。frames に 1 回ずつの様子を残す ---------- */
  function hayai(pr) {
    const seat = C.map(() => []), frames = [];
    for (let g = 0; g < N; g += 3) {
      const who = ARRIVE.slice(g, g + 3), apps = {};
      who.forEach(i => { const c = pr[i].find(x => seat[x].length < CAP); seat[c].push(i); apps[i] = c; });
      frames.push({ seat: snap(seat), apps, no: [], bump: [], note: `${g / 3 + 1} 組目：${list(who)} が用紙を出した。${who.map(i => `${dname(i)}は${C[apps[i]].name}`).join('、')}。` });
    }
    return { seat, frames };
  }
  function boston(pr) {
    const seat = C.map(() => []), got = Array(N).fill(-1), frames = [];
    for (let r = 0; r < 4; r++) {
      const apps = {}, by = C.map(() => []);
      for (let i = 0; i < N; i++) if (got[i] < 0) { const c = pr[i][r]; apps[i] = c; by[c].push(i); }
      if (!Object.keys(apps).length) break;
      const no = [], full = [];
      by.forEach((a, c) => {
        a.sort(byPrio(c)); const room = CAP - seat[c].length;
        if (a.length > room) full.push(c);
        a.forEach((i, k) => { if (k < room) { seat[c].push(i); got[i] = c; } else no.push(i); });
      });
      const head = r === 0 ? '1 回目：全員が第一希望に申しこむ。' : `${r + 1} 回目：残った ${Object.keys(apps).length} 人が、第 ${r + 1} 希望に申しこむ。`;
      const tail = no.length ? `${full.map(c => C[c].name).join('・')}はあふれて、${list(no)} は入れなかった。入れた人は、ここで決定。` : '全員が入れた。';
      frames.push({ seat: snap(seat), apps, no, bump: [], fixed: true, note: head + tail });
    }
    return { seat, frames };
  }
  function da(pr) {
    const hold = C.map(() => []), nxt = Array(N).fill(0), frames = [];
    let free = [...Array(N).keys()], r = 0;
    while (free.length && r < 20) {
      r++;
      const apps = {};
      free.forEach(i => { if (nxt[i] < 4) apps[i] = pr[i][nxt[i]++]; });
      if (!Object.keys(apps).length) break;
      const no = [], bump = [];
      C.forEach((_, c) => {
        const newc = Object.keys(apps).map(Number).filter(i => apps[i] === c);
        if (!newc.length) return;
        const pool = hold[c].concat(newc).sort(byPrio(c));
        pool.slice(CAP).forEach(i => { (hold[c].includes(i) ? bump : no).push(i); });
        hold[c] = pool.slice(0, CAP);
      });
      free = no.concat(bump);
      const head = r === 1 ? '1 回目：全員が第一希望に申しこむ。委員会は、決まりの順で上の 3 人を仮に入れる。' : `${r} 回目：${list(Object.keys(apps).map(Number))} が、次の希望に申しこむ。`;
      const tail = (bump.length ? `${list(bump)} は、順番が上の人が来たので席をゆずった。` : '') + (no.length ? `${list(no)} は入れなかった。` : '') + (!free.length ? 'もう、だれも動かない。ここで全員が決定。' : '');
      frames.push({ seat: snap(hold), apps, no, bump, fixed: !free.length, note: head + tail });
    }
    return { seat: hold, frames };
  }
  const RUN = { hayai, boston, da };
  function result(m, w) {
    const out = RUN[m](prefsOf(w));
    const got = Array(N).fill(-1); out.seat.forEach((s, c) => s.forEach(i => { got[i] = c; }));
    const rank = i => trueOf(i).indexOf(got[i]);
    const envy = [];
    for (let i = 0; i < N; i++) {
      const tp = trueOf(i);
      for (let k = 0; k < rank(i); k++) { const c = tp[k]; if (out.seat[c].some(j => prio(c, i) < prio(c, j))) { envy.push(i); break; } }
    }
    const ranks = [...Array(N).keys()].map(rank);
    return { ...out, got, ranks, envy, you: ranks[0], first: ranks.filter(x => x === 0).length, second: ranks.filter(x => x === 1).length, low: ranks.filter(x => x >= 2).length };
  }

  /* ---------- 画面 ---------- */
  const seg = (k, opts) => `<div class="kb-seg" role="radiogroup">${opts.map(([v, t]) => `<button type="button" role="radio" data-k="${k}" data-v="${v}" aria-checked="${st[k] === v}">${t}</button>`).join('')}</div>`;
  const MIS = [
    ['da', '受け入れ保留で、最後の回まで進める', (s, last) => st.m === 'da' && last],
    ['lie', '第一希望から順に で、作戦の書き方のほうが、あなたが得をする場面を見つける', () => st.m === 'boston' && st.w === 1 && result('boston', 1).you < result('boston', 0).you],
    ['safe', '受け入れ保留で、作戦の書き方にしても、得をしないことを確かめる', (s, last) => st.m === 'da' && st.w === 1 && last && result('da', 1).you >= result('da', 0).you]
  ];
  box.innerHTML = `<div class="kb-panel">
      <div class="kb-ctl">
        <div class="kb-q"><p>決め方</p>${seg('m', Object.keys(M).map(k => [k, M[k].name]))}<p class="ik-rule" data-k="rule"></p></div>
        <div class="kb-q"><p>あなたの本当の希望の順<small>押すと、1 つ上へ</small></p><ol class="ik-pref" data-k="pref"></ol></div>
        <div class="kb-q"><p>あなたの書き方</p>${seg('w', [[0, '正直に書く'], [1, '作戦で書く']])}<p class="ik-rule" data-k="wnote"></p></div>
        <ul class="kb-mis" aria-label="目標">${MIS.map(m => `<li data-m="${m[0]}"><i aria-hidden="true"></i>${m[1]}</li>`).join('')}</ul>
      </div>
      <div class="kb-out">
        <p class="kb-oh" data-k="oh"></p>
        <div class="ik-stage" data-k="stage">
          <div class="ik-wait"><p class="ik-wh">まだ決まっていない人</p><div class="ik-ws">${P.map((_, i) => `<span class="ik-slot" data-w="${i}"></span>`).join('')}</div></div>
          <div class="ik-rooms">${C.map((c, k) => `<div class="ik-room" data-c="${k}"><p class="ik-rh"><i aria-hidden="true">${c.s}</i><b>${c.name}</b><small>${c.pri}</small></p><div class="ik-seats">${Array.from({ length: CAP }, (_, j) => `<span class="ik-slot ik-seat" data-s="${k}-${j}"></span>`).join('')}</div></div>`).join('')}</div>
          ${P.map((p, i) => `<span class="ik-t${i === 0 ? ' is-you' : ''}" data-i="${i}" aria-hidden="true">${i === 0 ? 'あなた' : p.kuji}${p.tag >= 0 ? `<i>${C[p.tag].s}</i>` : ''}</span>`).join('')}
        </div>
        <p class="ik-legend">数字は、くじの番号（小さいほど先）。金色が、あなた。小さな印は、先に入れる人（祭＝去年も文化祭委員、放＝放送部、体＝運動部）。点線の席は、まだ仮。</p>
        <p class="ik-step" data-k="step" aria-live="polite"></p>
        <div class="gy-acts"><button type="button" class="gy-btn is-ghost" data-a="prev">もどる</button><button type="button" class="gy-btn" data-a="next">1 回すすめる</button><button type="button" class="gy-btn is-ghost" data-a="play">最後まで再生</button><button type="button" class="gy-btn is-ghost" data-cmp aria-expanded="false">決め方をくらべる</button></div>
        <div class="gy-cmp" data-k="cmp" hidden></div>
        <dl class="kb-stats" aria-live="polite">
          <div><dt>第一希望に入れた人</dt><dd data-s="first"></dd></div>
          <div><dt>第二希望</dt><dd data-s="second"></dd></div>
          <div><dt>第三希望より下</dt><dd data-s="low"></dd></div>
          <div><dt>正当な不満がある人</dt><dd data-s="envy"></dd></div>
        </dl>
        <p class="kb-say" data-k="say" aria-live="polite"></p>
      </div>
    </div>
    <p class="kb-note">たとえのクラスの計算です。人数・希望・決まりは、考え方の例として置いたものです。「受け入れ保留」は、1962 年にゲールとシャプレーが示したやり方で、研修医と病院の組み合わせなどに使われています。アメリカのボストン市は 2005 年に、公立学校の選び方を「第一希望から順に」からこのやり方に変えました。2012 年には、シャプレーとロスが、この研究でノーベル経済学賞を受けています。</p>`;

  const K = k => box.querySelector(`[data-k="${k}"]`);
  const stage = K('stage'), toks = [...box.querySelectorAll('.ik-t')];
  let cur = null, timer = null;
  const rankTxt = r => ['第一希望', '第二希望', '第三希望', '第四希望'][r];

  function paintPref() {
    const tw = written(1);
    K('pref').innerHTML = st.mine.map((c, k) => `<li><button type="button" data-up="${k}" ${k === 0 ? 'disabled' : ''} aria-label="${C[c].name}を 1 つ上へ（いま ${k + 1} 番目）"><span>${k + 1}</span><i aria-hidden="true">${C[c].s}</i>${C[c].name}</button></li>`).join('');
    K('wnote').textContent = st.w ? `用紙には「${tw.map(c => C[c].s).join(' → ')}」と書く。2 番目に入りたい${C[tw[0]].name}を、入れそうだからと 1 番に書く作戦。` : `用紙には、本当の順「${st.mine.map(c => C[c].s).join(' → ')}」のまま書く。`;
  }
  // コマを置く：f = 0 は、はじめ（全員が待っている）
  function place(animate = true) {
    const fr = st.f ? cur.frames[st.f - 1] : null;
    const base = stage.getBoundingClientRect();
    const at = el => { const r = el.getBoundingClientRect(); return [r.left - base.left + r.width / 2, r.top - base.top + r.height / 2]; };
    const pos = {};
    if (fr) fr.seat.forEach((s, c) => s.forEach((i, j) => { pos[i] = ['s', `${c}-${j}`]; }));
    toks.forEach(t => {
      const i = +t.dataset.i;
      const where = pos[i] ? box.querySelector(`[data-s="${pos[i][1]}"]`) : box.querySelector(`[data-w="${i}"]`);
      const [x, y] = at(where);
      t.style.transition = animate ? '' : 'none';
      t.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      t.classList.toggle('is-in', !!pos[i]);
      t.classList.toggle('is-hold', !!pos[i] && fr && !fr.fixed && st.m === 'da');
      t.classList.toggle('is-no', !!fr && fr.no.includes(i));
      t.classList.toggle('is-bump', !!fr && fr.bump.includes(i));
      t.classList.toggle('is-new', !!fr && fr.apps[i] !== undefined && !!pos[i] && !fr.no.includes(i));
    });
    box.querySelectorAll('.ik-room').forEach(r => { const c = +r.dataset.c; r.classList.toggle('is-full', !!fr && fr.seat[c].length >= CAP); });
  }
  function paintStep() {
    const F = cur.frames.length, last = st.f === F;
    K('oh').textContent = `${M[st.m].name}で決める（${st.f === 0 ? 'はじめ' : last ? '決定' : `${st.f} 回目`}）`;
    K('step').textContent = st.f === 0 ? '「1 回すすめる」を押すと、みんなが申しこみます。' : cur.frames[st.f - 1].note + (last ? ` あなたは${C[cur.got[0]].name}（本当の${rankTxt(cur.you)}）。` : '');
    box.querySelector('[data-a="prev"]').disabled = st.f === 0;
    box.querySelector('[data-a="next"]').disabled = last;
    stage.setAttribute('aria-label', last ? C.map((c, k) => `${c.name}：${list(cur.seat[k])}`).join('。') : '');
    stage.setAttribute('role', 'img');
    place();
    MIS.forEach(m => { if (m[2](cur, last) && !done.includes(m[0])) done.push(m[0]); });
    try { localStorage.setItem(KEY + '_m', JSON.stringify(done)); localStorage.setItem(KEY, String(done.length)); } catch (e) {}
    box.querySelectorAll('[data-m]').forEach(li => { li.classList.toggle('is-done', done.includes(li.dataset.m)); li.classList.toggle('is-now', MIS.find(m => m[0] === li.dataset.m)[2](cur, last)); });
    if (done.length === 3 && !box.querySelector('.kb-end')) {
      const end = document.createElement('p'); end.className = 'kb-end';
      end.textContent = '3 つの目標を、ぜんぶ見つけました。正直に書くと損をする決め方では、みんなが作戦を考え、本当に入りたい所を書けなくなります。受け入れ保留は、正直に書くのがいちばん、という仕組み。決め方を変えるだけで、人の書き方まで変わります。';
      box.querySelector('.kb-out').appendChild(end);
      window.AZAKEI_TALK && window.AZAKEI_TALK(end, 'iinkai', 'top');
    }
  }
  let sayN = 0;
  function say() {
    const h = result(st.m, 0), s = result(st.m, 1), t = [];
    t.push(`あなたは、正直に書くと${C[h.got[0]].name}（${rankTxt(h.you)}）、作戦で書くと${C[s.got[0]].name}（${rankTxt(s.you)}）。`);
    if (s.you < h.you) t.push('この決め方では、正直に書くと損をする。第一希望があふれると、2 回目には人気の委員会がもう埋まっているから。こうなると、みんなが「入れそうな所」を 1 番に書きはじめる。');
    else if (s.you > h.you) t.push('作戦で書くと、かえって損をした。');
    else t.push('書き方を変えても、結果は同じ。');
    if (st.m === 'boston') t.push('みんなが正直に書けば、第一希望に入れる人はいちばん多くなる。でも、正直に書くと損をするとわかれば、みんなは正直に書かなくなる。');
    if (st.m === 'da') t.push('仮に入っても、順番が上の人が来たら席をゆずる。だから、正直に書いて損をすることはない。だれも「あの人より先のはずなのに」という不満を持たない。');
    if (st.m === 'hayai') t.push('正直に書いて損はしないけれど、早く出すための競争になる。先に入れるはずの人が、入れないこともある。');
    if (window.AZAKEI_NOTE && sayN++) { if (st.m === 'boston' && s.you < h.you) window.AZAKEI_NOTE('ii-boston'); if (st.m === 'hayai') window.AZAKEI_NOTE('ii-hayai'); if (cur.envy.length) window.AZAKEI_NOTE('ii-envy'); }
    if (cur.envy.length) t.push(`正当な不満があるのは、${list(cur.envy)}。入りたかった委員会に、自分より後の順番の人が入っている。`);
    return t.join(' ');
  }
  function update(keepF) {
    stopPlay();
    cur = result(st.m, st.w);
    if (!keepF) st.f = 0;
    K('rule').textContent = M[st.m].rule;
    paintPref(); paintStep();
    const q = k => box.querySelector(`[data-s="${k}"]`);
    q('first').innerHTML = `${cur.first}<small>人</small>`; q('second').innerHTML = `${cur.second}<small>人</small>`; q('low').innerHTML = `${cur.low}<small>人</small>`; q('envy').innerHTML = `${cur.envy.length}<small>人</small>`;
    K('say').textContent = say();
    if (!K('cmp').hidden) compare();
  }
  function compare() {
    const rows = Object.keys(M).map(k => ({ k, h: result(k, 0), s: result(k, 1) }));
    const best = { first: Math.max(...rows.map(r => r.h.first)), low: Math.min(...rows.map(r => r.h.low)), envy: Math.min(...rows.map(r => r.h.envy.length)) };
    const td = (v, b, u) => `<td class="${v === b ? 'is-best' : ''}">${v}<small>${u}</small></td>`;
    K('cmp').innerHTML = `<table><caption>全員が書いたとおりに決めた結果（金色がいちばんよい値）</caption><thead><tr><th scope="col">決め方</th><th scope="col">第一希望</th><th scope="col">第三より下</th><th scope="col">正当な不満</th><th scope="col">あなた 正直→作戦</th></tr></thead><tbody>${rows.map(r => `<tr class="${r.k === st.m ? 'is-cur' : ''}"><th scope="row">${M[r.k].name}</th>${td(r.h.first, best.first, '人')}${td(r.h.low, best.low, '人')}${td(r.h.envy.length, best.envy, '人')}<td>${C[r.h.got[0]].s}→${C[r.s.got[0]].s}<small>${r.s.you < r.h.you ? '作戦が得' : r.s.you > r.h.you ? '作戦が損' : '同じ'}</small></td></tr>`).join('')}</tbody></table>`;
  }
  function stopPlay() { if (timer) { clearInterval(timer); timer = null; } const p = box.querySelector('[data-a="play"]'); if (p) p.textContent = '最後まで再生'; }
  function play() {
    if (timer) { stopPlay(); return; }
    if (st.f >= cur.frames.length) st.f = 0;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { st.f = cur.frames.length; paintStep(); return; }
    box.querySelector('[data-a="play"]').textContent = 'とめる';
    st.f++; paintStep();
    timer = setInterval(() => { if (st.f >= cur.frames.length) { stopPlay(); return; } st.f++; paintStep(); if (st.f >= cur.frames.length) stopPlay(); }, 1500);
  }

  box.addEventListener('click', e => {
    const a = e.target.closest('[data-a]');
    if (a) { if (a.dataset.a === 'play') { play(); return; } stopPlay(); st.f = Math.max(0, Math.min(cur.frames.length, st.f + (a.dataset.a === 'next' ? 1 : -1))); paintStep(); return; }
    const c = e.target.closest('[data-cmp]');
    if (c) { const el = K('cmp'); el.hidden = !el.hidden; c.setAttribute('aria-expanded', String(!el.hidden)); c.textContent = el.hidden ? '決め方をくらべる' : 'くらべるのをとじる'; if (!el.hidden) compare(); return; }
    const u = e.target.closest('[data-up]');
    if (u) { const k = +u.dataset.up; const p = st.mine; [p[k - 1], p[k]] = [p[k], p[k - 1]]; update(); const nb = box.querySelector(`[data-up="${Math.max(1, k - 1)}"]`); if (nb) nb.focus(); return; }
    const b = e.target.closest('[data-k][data-v]'); if (!b) return;
    const k = b.dataset.k; st[k] = k === 'm' ? b.dataset.v : +b.dataset.v;
    box.querySelectorAll(`[data-k="${k}"][data-v]`).forEach(x => x.setAttribute('aria-checked', String(x === b)));
    update();
  });
  if ('ResizeObserver' in window) new ResizeObserver(() => place(false)).observe(stage); else addEventListener('resize', () => place(false));
  update();
  requestAnimationFrame(() => place(false));
})();
