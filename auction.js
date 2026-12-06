/* ================================================================
   auction.js — あそび場：いくらで落とす？ オークション（近づいてから読みこむ・値段はたとえ）
   ・4 回戦：せり上げ式／封をした入札（1 位の金額）／封をした入札（2 位の金額）／ビンの中の 10 円玉（勝者の呪い）
   ・ライバル 3 人の「値打ち」は毎回ランダム。自分の値打ちは見えている（ビンの回だけ、だれにもわからない）
   ・1 回ごとに ◎ ○ △。◎ の数が自己ベスト（azakei_auction・/ 4）。見た目は auction.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-auction]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="auction.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'auction.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_auction';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const yen = n => `${Math.round(n).toLocaleString('ja-JP')} 円`;
  const rnd = (a, b) => Math.round((a + Math.random() * (b - a)) / 100) * 100;
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const RIV = [['赤', 12, '#c2412e'], ['青', 27, '#2f6fa0'], ['緑', 45, '#2f8a5a']];
  // [しくみ, 品物, 一字, 自分の値打ち, ライバルの値打ちのはば]
  const R = [
    { kind: 'eng', name: 'せり上げ式', item: 'サイン入りのボール', seal: '球', v: 3000, lo: 1500, hi: 4300, rule: '値段が少しずつ上がります。最後まで札を上げていた人が、その値段で買えます。「降りる」を押すと、もう戻れません。' },
    { kind: 'first', name: '封をした入札（1 位の金額）', item: '昔のゲーム機', seal: '機', v: 5000, lo: 2500, hi: 6200, rule: 'みんな 1 回だけ、金額を書いて封をします。いちばん高く書いた人が、自分の書いた金額を払って買えます。' },
    { kind: 'second', name: '封をした入札（2 位の金額）', item: 'コンサートのチケット', seal: '券', v: 8000, lo: 4500, hi: 11000, rule: 'いちばん高く書いた人が買えます。ただし払うのは、2 番目に高かった人の金額です。' },
    { kind: 'jar', name: 'ビンの中の 10 円玉', item: '10 円玉がつまったビン', seal: '瓶', v: 0, lo: 0, hi: 0, rule: 'ビンの中身の値打ちは、だれにとっても同じ。でも、何枚あるかはだれにもわかりません。見て見積もって、金額を書きます（いちばん高い人が、書いた金額を払う）。' }
  ];
  let st = null, tick = 0;

  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="au-intro">
      <div class="au-hero" aria-hidden="true">${gavel()}<span class="au-paddle" style="--c:#c2412e">12</span><span class="au-paddle" style="--c:#2f6fa0">27</span><span class="au-paddle is-me">8</span></div>
      <div><p class="au-kicker">値段は、どうやって決まる？</p><h3 class="au-h">いくらで落とす？<br>オークション</h3>
      <p class="au-p">ほしい人が何人もいるとき、値段を「せり」で決めるのがオークションです。ライバル 3 人と、4 つのちがうルールで勝負。勝てばいいとは限りません。払いすぎたら、損をします（値段はたとえ）。</p>
      <p class="au-best">${b ? `自己ベスト <b>${b}</b> / 4 ◎` : 'はじめての挑戦'}</p>
      <button type="button" class="au-go" data-a="start">会場に入る</button></div></div>`;
  };
  const gavel = (cls = '') => `<svg class="au-gavel ${cls}" viewBox="0 0 80 80"><g class="au-g-head"><rect x="30" y="8" width="40" height="18" rx="5" fill="#6b4a22"/><rect x="34" y="8" width="6" height="18" fill="#e3c68e"/><rect x="60" y="8" width="6" height="18" fill="#e3c68e"/><rect x="47" y="24" width="6" height="40" rx="3" fill="#8a6a3a"/></g><rect x="20" y="66" width="44" height="8" rx="3" fill="#3a2a12"/></svg>`;

  const start = () => {
    st = { i: 0, res: [] };
    round();
  };

  const head = r => `<div class="au-top"><p class="au-step">${st.i + 1} / 4 回戦<b>${r.name}</b></p><div class="au-item"><span aria-hidden="true">${r.seal}</span><div><small>品物</small><b>${r.item}</b>${r.kind === 'jar' ? '<em>値打ち：だれにもわからない</em>' : `<em>あなたにとっての値打ち <b>${yen(r.v)}</b></em>`}</div></div><p class="au-rule">${r.rule}</p></div>`;

  function round() {
    const r = R[st.i];
    r.rv = RIV.map(() => rnd(r.lo, r.hi));
    if (r.kind === 'jar') { r.n = 60 + Math.floor(Math.random() * 81); r.v = r.n * 10; r.rv = RIV.map(() => Math.round(r.v * (0.75 + Math.random() * 0.6) / 10) * 10); }
    if (r.kind === 'eng') eng(r); else sealed(r);
  }

  /* ---- せり上げ式 ---- */
  function eng(r) {
    box.innerHTML = `<div class="au-play">${head(r)}
      <div class="au-stage">
        ${gavel()}
        <p class="au-price" aria-live="off"><small>いまの値段</small><b data-k="price">${yen(500)}</b></p>
        <div class="au-bidders">${RIV.map((x, i) => `<span class="au-paddle" style="--c:${x[2]}" data-r="${i}">${x[1]}<small>${x[0]}の札</small></span>`).join('')}<span class="au-paddle is-me" data-r="me">8<small>あなた</small></span></div>
        <p class="au-say" data-k="say" aria-live="polite">さあ、500 円から始めます！</p>
      </div>
      <div class="au-acts"><button type="button" class="au-go" data-a="eng-go">始める</button><button type="button" class="au-drop" data-a="drop" hidden>降りる</button></div></div>`;
    r.p = 500; r.in = [true, true, true]; r.me = true; r.dropAt = 0;
  }
  function engRun(r) {
    box.querySelector('[data-a="eng-go"]').hidden = true;
    box.querySelector('[data-a="drop"]').hidden = false;
    box.querySelector('.au-stage').scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    const step = () => {
      const nx = r.p + 100;
      // 値打ちをこえたら、ライバルは降りる
      r.rv.forEach((v, i) => { if (r.in[i] && nx > v) { r.in[i] = false; const p = box.querySelector(`[data-r="${i}"]`); p.classList.add('is-out'); say(`${RIV[i][0]}の札、降りました（${yen(r.p)}）`); } });
      const left = r.in.filter(Boolean).length;
      if (!r.me) { if (left <= 1 || left === 0) return engEnd(r, false); }
      if (r.me && left === 0) return engEnd(r, true);
      if (r.p >= 7000) return engEnd(r, r.me);
      r.p = nx;
      const pe = box.querySelector('[data-k="price"]'); pe.textContent = yen(r.p); pe.classList.remove('is-tick'); void pe.offsetWidth; pe.classList.add('is-tick');
      tick = setTimeout(step, r.me ? (r.p > 2500 ? 520 : 380) : 90);
    };
    tick = setTimeout(step, 500);
  }
  function engEnd(r, win) {
    clearTimeout(tick);
    const price = r.p, maxR = Math.max(...r.rv);
    const profit = win ? r.v - price : 0;
    const best = Math.max(0, r.v - maxR);
    // ◎ もうけがとれる限り残って勝った／勝てない相手なら値打ちのところで降りた
    const g = win ? (profit >= 0 ? (profit >= best - 200 ? 2 : 1) : 0) : (maxR >= r.v - 100 && r.dropAt >= r.v - 200 ? 2 : 1);
    bang(win ? `落札！ ${yen(price)}` : `${RIV[r.rv.indexOf(maxR)][0]}の札が落札`, win);
    result(r, { win, price, profit, g, note: `ライバルの値打ちは ${r.rv.map((v, i) => `${RIV[i][0]} ${yen(v)}`).join('・')} でした。せり上げ式では、<b>自分の値打ち（${yen(r.v)}）まで降りない</b>のがいちばん。勝ったときに払うのは、2 番目の人が降りた値段のあたりです。値打ちをこえてまで競ると、勝っても損になります。` });
  }
  const say = t => { const s = box.querySelector('[data-k="say"]'); if (s) s.textContent = t; };

  /* ---- 封をした入札（1 位・2 位・ビン） ---- */
  function sealed(r) {
    const max = r.kind === 'jar' ? 2000 : r.kind === 'second' ? 12000 : 8000;
    const init = r.kind === 'jar' ? 500 : Math.round(r.v * 0.6 / 100) * 100;
    box.innerHTML = `<div class="au-play">${head(r)}
      ${r.kind === 'jar' ? jar(r.n) : ''}
      <div class="au-env">
        <p class="au-env-h">あなたの入札</p>
        <p class="au-env-v"><b data-k="bid">${yen(init)}</b></p>
        <input type="range" min="0" max="${max}" step="${r.kind === 'jar' ? 10 : 100}" value="${init}" data-k="slider" aria-label="入札の金額">
        <div class="au-quick"><button type="button" data-d="-${r.kind === 'jar' ? 50 : 500}">−${r.kind === 'jar' ? 50 : 500}</button><button type="button" data-d="-${r.kind === 'jar' ? 10 : 100}">−${r.kind === 'jar' ? 10 : 100}</button><button type="button" data-d="${r.kind === 'jar' ? 10 : 100}">＋${r.kind === 'jar' ? 10 : 100}</button><button type="button" data-d="${r.kind === 'jar' ? 50 : 500}">＋${r.kind === 'jar' ? 50 : 500}</button></div>
      </div>
      <div class="au-acts"><button type="button" class="au-go" data-a="seal">封をして出す</button></div></div>`;
    const sl = box.querySelector('[data-k="slider"]');
    sl.addEventListener('input', () => { box.querySelector('[data-k="bid"]').textContent = yen(+sl.value); });
  }
  function jar(n) {
    // 10 円玉を、ビンの中にばらまく（毎回ちがう）
    const c = [];
    for (let i = 0; i < n; i++) { const y = Math.max(40, 156 - (i / 150) * 118 + (Math.random() * 10 - 5)), w = 34 + (150 - y) * 0.05; c.push(`<circle cx="${(60 + (Math.random() * 2 - 1) * w).toFixed(1)}" cy="${y.toFixed(1)}" r="5.2" fill="hsl(${28 + Math.random() * 8} 60% ${40 + Math.random() * 14}%)" stroke="#5a3a14" stroke-width=".8"/>`); }
    return `<div class="au-jar"><svg viewBox="0 0 120 170" role="img" aria-label="10 円玉がつまったビン"><rect x="40" y="6" width="40" height="14" rx="3" fill="#8a6a3a"/><path d="M38 20 h44 v10 q18 6 18 26 v100 q0 10 -10 10 h-60 q-10 0 -10 -10 v-100 q0 -20 18 -26z" fill="rgba(200,230,240,.25)" stroke="rgba(120,160,180,.8)" stroke-width="2"/>${c.join('')}<path d="M30 60 q-4 40 2 90" stroke="rgba(255,255,255,.6)" stroke-width="3" fill="none" stroke-linecap="round"/></svg><p>何枚あると思う？<small>ヒント：1 枚 10 円。ビンいっぱいで、約 150 枚入ります</small></p></div>`;
  }
  function sealEnd(r, bid) {
    const all = r.rv.map((v, i) => ({ who: i, bid: r.kind === 'first' ? Math.round(v * (0.7 + Math.random() * 0.15) / 100) * 100 : v })).concat([{ who: 'me', bid }]);
    if (r.kind === 'jar') all.forEach(x => { if (x.who !== 'me') x.bid = Math.round(r.rv[x.who] * 0.95 / 10) * 10; });
    all.sort((a, b) => b.bid - a.bid || (a.who === 'me' ? 1 : -1));
    const win = all[0].who === 'me';
    const price = r.kind === 'second' ? all[1].bid : all[0].bid;
    const profit = win ? r.v - price : 0;
    let g, note;
    if (r.kind === 'first') {
      g = win ? (profit > 0 ? 2 : profit === 0 ? 1 : 0) : (bid <= r.v ? 1 : 0);
      note = `1 位の金額を払うしくみでは、値打ちそのまま（${yen(r.v)}）を書くと、勝ってももうけは 0 円。<b>値打ちより少し下げて書く</b>のがコツです。でも下げすぎると、ほかの人に負けます。どこまで下げるかが、かけひきです。`;
    } else if (r.kind === 'second') {
      g = Math.abs(bid - r.v) <= 500 ? 2 : profit >= 0 ? 1 : 0;
      note = `2 位の金額を払うしくみでは、<b>自分の値打ちを、そのまま書く</b>のがいちばん。高く書いても払う金額は変わらず、値打ちをこえて勝つと損。低く書くと、もうかるはずの勝ちを逃します。ネットオークションの「自動入札」も、これに近い考え方です。`;
    } else {
      g = win ? (profit >= 0 ? 2 : 0) : 1;
      note = `ビンの中は <b>${r.n} 枚（${yen(r.v)}）</b>でした。${win ? '' : `落札した${RIV[all[0].who][0]}の札は、${yen(price)} 払って <b>${price > r.v ? yen(price - r.v) + ' の損' : yen(r.v - price) + ' のもうけ'}</b>。`}みんなの見積もりがばらつくとき、勝つのは「いちばん多く見積もった人」。だから、勝つと払いすぎになりやすいのです。これを<b>「勝者の呪い」</b>と呼びます。見積もりより少し低めに書くのが、身を守るコツです。`;
    }
    // 封筒を、低い順にひらく
    const stage = document.createElement('div');
    stage.className = 'au-open';
    stage.innerHTML = all.slice().reverse().map((x, i) => `<div class="au-letter${x.who === 'me' ? ' is-me' : ''}" style="--i:${i};--c:${x.who === 'me' ? '#1d1a14' : RIV[x.who][2]}"><small>${x.who === 'me' ? 'あなた' : RIV[x.who][0] + 'の札'}</small><b>${yen(x.bid)}</b></div>`).join('');
    const env = box.querySelector('.au-env'); env.replaceWith(stage);
    box.querySelector('.au-acts').innerHTML = '';
    setTimeout(() => {
      bang(win ? `落札！ ${yen(price)}` : `${RIV[all[0].who][0]}の札が落札`, win);
      result(r, { win, price, profit, g, note });
    }, reduce ? 0 : 1700);
  }

  /* ---- 結果 ---- */
  function bang(text, win) {
    const g = box.querySelector('.au-stage .au-gavel') || null;
    const s = document.createElement('p');
    s.className = 'au-stamp' + (win ? ' is-win' : '');
    s.textContent = text;
    const host = box.querySelector('.au-stage') || box.querySelector('.au-open');
    if (g) { g.classList.remove('is-bang'); void g.getBoundingClientRect(); g.classList.add('is-bang'); }
    host.appendChild(s);
  }
  function result(r, o) {
    st.res.push(o.g);
    const acts = box.querySelector('.au-acts');
    const G = ['△', '○', '◎'];
    const div = document.createElement('div');
    div.className = 'au-res';
    div.innerHTML = `<p class="au-grade g${o.g}"><span>${G[o.g]}</span>${o.win ? `落札 ${yen(o.price)} ／ ${o.profit >= 0 ? 'もうけ' : '損'} <b>${yen(Math.abs(o.profit))}</b>` : '今回は、落札しませんでした（もうけも損も 0 円）'}</p><p class="au-note">${o.note}</p>`;
    acts.before(div);
    acts.innerHTML = `<button type="button" class="au-go" data-a="next">${st.i < 3 ? '次のオークションへ' : '結果を見る'}</button>`;
    acts.querySelector('button').focus({ preventScroll: true });
  }

  const TITLE = [[4, 'オークションの達人', '極'], [3, '冷静な入札者', '良'], [2, 'かけひきの見習い', '見'], [0, 'これから覚えよう', '初']];
  function finish() {
    const res = st.res; st = null;
    const ok = res.filter(x => x === 2).length;
    const prev = getB(), best = ok > prev;
    try { if (best) localStorage.setItem(KEY, String(ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => ok >= x[0]);
    box.innerHTML = `<div class="au-end">
      <span class="au-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="au-big"><b>${ok}</b> / 4 ◎</p>
      <p class="au-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / 4</small>` : ''}</p>
      <ol class="au-row">${R.map((r, i) => `<li><span class="g${res[i]}">${['△', '○', '◎'][res[i]]}</span>${r.name}</li>`).join('')}</ol>
      <div class="au-tips">
        <div><p>値打ちを先に決める</p><small>会場の熱に流されないよう、いくらまでなら払うかを、始まる前に決めておく</small></div>
        <div><p>ルールで、書き方が変わる</p><small>自分の金額を払うなら少し下げる。2 番目の金額を払うなら、値打ちそのまま</small></div>
        <div><p>勝ったら、まず疑う</p><small>みんなが見積もる品物で勝ったら、自分だけ高く見すぎていないか考える</small></div>
      </div>
      <div class="au-sum"><p><b>値段は、ほしい人どうしの「かけひき」で決まる</b>魚市場のせり、美術品、電波の利用権まで、オークションは世の中のいろいろな値段決めに使われています。</p></div>
      <button type="button" class="au-go" data-a="start">もう一度、会場に入る</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.au-end'), 'auction', ti, TITLE.length);
  }

  box.addEventListener('click', e => {
    const d = e.target.closest('[data-d]');
    if (d) { const sl = box.querySelector('[data-k="slider"]'); if (sl) { sl.value = Math.max(0, Math.min(+sl.max, +sl.value + +d.dataset.d)); sl.dispatchEvent(new Event('input')); } return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    const r = st && R[st.i];
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'eng-go' && r) engRun(r);
    else if (a.dataset.a === 'drop' && r && r.me) { r.me = false; r.dropAt = r.p; a.disabled = true; box.querySelector('[data-r="me"]').classList.add('is-out'); say(`あなたは ${yen(r.p)} で降りました`); clearTimeout(tick); tick = setTimeout(() => engRunOut(r), 300); }
    else if (a.dataset.a === 'seal' && r) { a.disabled = true; sealEnd(r, +box.querySelector('[data-k="slider"]').value); }
    else if (a.dataset.a === 'next' && st) { st.i++; if (st.i >= R.length) finish(); else round(); box.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); }
  });
  // 自分が降りたあとは、残ったライバルどうしで早送り
  function engRunOut(r) {
    const step = () => {
      const nx = r.p + 100;
      r.rv.forEach((v, i) => { if (r.in[i] && nx > v && r.in.filter(Boolean).length > 1) { r.in[i] = false; box.querySelector(`[data-r="${i}"]`).classList.add('is-out'); } });
      if (r.in.filter(Boolean).length <= 1) return engEnd(r, false);
      r.p = nx; box.querySelector('[data-k="price"]').textContent = yen(r.p);
      tick = setTimeout(step, 60);
    };
    step();
  }
  intro();
})();
