/* ================================================================
   fukubukuro.js — あそび場：その福袋、買う？（近づいてから読みこむ・値段と確率はたとえ）
   ・4 つの福袋：平均の値打ち（期待値）／定価の合計／大当たりの光（リスク）／取り返したい（サンクコスト）
   ・中身は開けるまでわからない。点は「運」ではなく「買う・見送るの判断」につく
   ・1 回ごとに ◎ ○ △。◎ の数が自己ベスト（azakei_fukubukuro・/ 4）。見た目は fukubukuro.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-fukubukuro]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="fukubukuro.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'fukubukuro.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_fukubukuro';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const yen = n => `${Math.round(n).toLocaleString('ja-JP')} 円`;
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const pick = outs => { let r = Math.random(), a = 0; for (const o of outs) { a += o.p; if (r < a) return o; } return outs[outs.length - 1]; };
  const ev = outs => outs.reduce((s, o) => s + o.p * o.v, 0);

  // kind: ev＝平均を見積もる／list＝使う物をえらぶ／jack＝大当たり／sunk＝もう 1 回
  const R = [
    { kind: 'ev', shop: '文房具店', name: '平均すると、いくら分？', price: 1000, color: '#c2412e',
      outs: [{ p: .5, v: 600, t: 'ノートとペンのセット' }, { p: .4, v: 1200, t: 'ペンケースとノートのセット' }, { p: .1, v: 3000, t: '高級万年筆' }],
      q: '中身の出かたは、下のとおり（お店が書いている、たとえの確率）。何回も買ったとしたら、1 袋あたり平均いくら分になる？',
      opts: [800, 1080, 1600], good: 'buy',
      learn: '確率 × 値打ちを足したものが「期待値」。600×0.5＋1,200×0.4＋3,000×0.1＝1,080 円で、値段の 1,000 円を少し上回る。何回も買うなら、平均で得をする袋です。' },
    { kind: 'list', shop: '洋服店', name: '「定価の合計 20,000 円」の中身', price: 5000, color: '#2f6fa0',
      items: [{ t: 'コート（L サイズ）', tag: 9000, v: 0, why: 'サイズがちがって着られない' }, { t: 'T シャツ', tag: 3000, v: 1500, why: 'ふだんなら 1,500 円くらいの品' }, { t: 'マフラー', tag: 4000, v: 2000, why: 'ふだんなら 2,000 円くらいの品' }, { t: 'ベルト', tag: 4000, v: 0, why: 'ベルトは使わない' }],
      q: 'この袋は中身が見えています。あなたは M サイズで、ベルトは使いません。自分が本当に使う物を押してから、決めてください。',
      good: 'pass',
      learn: '大事なのは「定価の合計」ではなく「自分が使う物に、ふだんならいくら払うか」。使う物の値打ちは 3,500 円で、値段の 5,000 円より低い。見送るのがよい判断です。' },
    { kind: 'jack', shop: 'ゲーム店', name: '大当たりが入っているかも', price: 3000, color: '#2f8a5a',
      outs: [{ p: .01, v: 30000, t: '最新のゲーム機（大当たり）' }, { p: .99, v: 2000, t: '古いソフトとグッズ' }],
      q: '「100 袋に 1 つ、最新のゲーム機が入っています！」。平均すると、1 袋いくら分？',
      opts: [2280, 3000, 16000], good: 'pass',
      learn: '30,000×0.01＋2,000×0.99＝2,280 円。値段の 3,000 円より低い。大当たりの光は目立ちますが、100 袋のうち 99 袋は 2,000 円分。平均で考えると、見送るのがよい判断です。' },
    { kind: 'sunk', shop: 'ゲーム店', name: 'もう 1 袋で、取り返す？', price: 3000, color: '#8a5a2a',
      outs: [{ p: .01, v: 30000, t: '最新のゲーム機（大当たり）' }, { p: .99, v: 2000, t: '古いソフトとグッズ' }],
      q: 'さっきと同じ袋を、あなたはすでに 1 つ買って、はずれでした（3,000 円払って 2,000 円分）。店員さん「もう 1 袋で取り返せるかも！」。どうする？',
      good: 'pass',
      learn: 'もう払った 3,000 円は、買っても買わなくても戻りません（サンクコスト）。決め手は「これから払う 3,000 円で、平均いくら分が手に入るか」だけ。それは 2,280 円なので、見送るのがよい判断です。' }
  ];
  let st = null;

  const bag = (c = '#c2412e', cls = '') => `<svg class="fb-bag ${cls}" viewBox="0 0 120 130" aria-hidden="true"><g class="fb-bag-b"><path d="M22 52 Q14 118 60 122 Q106 118 98 52 Z" fill="${c}"/><path d="M22 52 Q14 118 60 122 Q106 118 98 52 Z" fill="url(#fbsh)" opacity=".35"/><path d="M30 60 Q26 108 60 112" stroke="rgba(255,255,255,.28)" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="60" cy="86" r="21" fill="#f6efe0"/><text x="60" y="94" text-anchor="middle" font-family="'Shippori Mincho',serif" font-weight="800" font-size="24" fill="${c}">福</text></g><g class="fb-knot"><path d="M38 52 Q60 30 82 52" fill="none" stroke="#e3c68e" stroke-width="7" stroke-linecap="round"/><circle cx="60" cy="44" r="7" fill="#e3c68e"/><path d="M60 44 L46 24 M60 44 L74 24" stroke="#e3c68e" stroke-width="6" stroke-linecap="round"/></g><defs><linearGradient id="fbsh" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000"/></linearGradient></defs></svg>`;

  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="fb-intro">
      <div class="fb-hero" aria-hidden="true">${bag('#c2412e', 'is-a')}${bag('#2f6fa0', 'is-b')}${bag('#2f8a5a', 'is-c')}</div>
      <div><p class="fb-kicker">開けるまで、わからない</p><h3 class="fb-h">その福袋、<br>買う？</h3>
      <p class="fb-p">お正月の福袋。お得そうに見えるけれど、本当にお得？ 4 つのお店の福袋を、買うか見送るか決めてください。点がつくのは、中身の「運」ではなく、あなたの「判断」です（値段と確率はたとえ）。</p>
      <p class="fb-best">${b ? `自己ベスト <b>${b}</b> / 4 ◎` : 'はじめての挑戦'}</p>
      <button type="button" class="fb-go" data-a="start">お店に入る</button></div></div>`;
  };

  const start = () => { st = { i: 0, res: [] }; round(); };

  const head = r => `<div class="fb-top"><p class="fb-step">${st.i + 1} / 4 軒目<b>${r.shop}</b></p>
    <div class="fb-shelf">${bag(r.color, 'is-sm')}<div><small>${r.name}</small><p class="fb-price">${yen(r.price)}</p></div></div>
    <p class="fb-q">${r.q}</p></div>`;
  const table = r => `<ul class="fb-odds">${r.outs.map(o => `<li><b>${Math.round(o.p * 100)}%</b><span>${o.t}</span><em>${yen(o.v)}分</em></li>`).join('')}</ul>`;
  const decide = (dis = true) => `<div class="fb-dec" data-k="dec"><button type="button" class="fb-go" data-a="buy" ${dis ? 'disabled' : ''}>買う</button><button type="button" class="fb-pass" data-a="pass" ${dis ? 'disabled' : ''}>見送る</button></div>`;

  function round() {
    const r = R[st.i];
    st.est = null; st.used = new Set();
    let body = '';
    if (r.kind === 'ev' || r.kind === 'jack') body = `${table(r)}<p class="fb-sub">1 袋あたり、平均いくら分？</p><div class="fb-opts">${r.opts.map(v => `<button type="button" data-est="${v}">約 ${yen(v)}</button>`).join('')}</div>${decide()}`;
    else if (r.kind === 'list') body = `<ul class="fb-items">${r.items.map((x, k) => `<li><button type="button" data-use="${k}" aria-pressed="false"><b>${x.t}</b><small>定価 ${yen(x.tag)}</small><i>使う</i></button></li>`).join('')}</ul><p class="fb-meter">定価の合計 <s>${yen(r.items.reduce((s, x) => s + x.tag, 0))}</s>　使う物の値打ち <b data-k="val">0 円</b></p>${decide(false)}`;
    else body = `${table(r)}<div class="fb-dec"><button type="button" class="fb-go" data-a="buy">取り返すために、もう 1 袋</button><button type="button" class="fb-pass" data-a="pass">見送る</button></div>`;
    box.innerHTML = `<div class="fb-play">${head(r)}${body}<div class="fb-open" data-k="open" hidden></div></div>`;
  }

  function choose(r, act) {
    box.querySelectorAll('[data-a="buy"],[data-a="pass"],[data-est],[data-use]').forEach(b => { b.disabled = true; });
    const right = act === r.good;
    let g = right ? 2 : 0;
    if (r.kind === 'ev' || r.kind === 'jack') { const okEst = Math.abs(st.est - ev(r.outs)) < 50; g = right ? (okEst ? 2 : 1) : (okEst ? 1 : 0); }
    if (r.kind === 'list') { const want = new Set(r.items.map((x, k) => x.v > 0 ? k : -1).filter(k => k >= 0)); const same = want.size === st.used.size && [...want].every(k => st.used.has(k)); g = right ? (same ? 2 : 1) : (same ? 1 : 0); }
    st.res.push(g);
    const o = r.kind === 'list' ? null : pick(r.outs);
    const open = box.querySelector('[data-k="open"]');
    const got = r.kind === 'list' ? r.items.reduce((s, x) => s + x.v, 0) : o.v;
    const what = r.kind === 'list' ? '使う物の値打ちは' : `中身は <b>${o.t}</b>、`;
    const luck = act === 'buy' ? (got >= r.price ? `<p class="fb-luck is-up">${what} ${yen(got)}分。${yen(got - r.price)}の得</p>` : `<p class="fb-luck is-down">${what} ${yen(got)}分。${yen(r.price - got)}の損</p>`)
      : `<p class="fb-luck">見送ったので、払ったお金も中身も 0。${r.kind === 'list' ? '' : `もし買っていたら、中身は「${o.t}」でした。`}</p>`;
    const lucky = act === 'buy' && got >= r.price, badLuck = act === 'buy' && got < r.price;
    const note = right && badLuck ? '判断はよかったのに、今回は運が悪かっただけ。何回もくり返せば、平均ではこちらが得です。'
      : !right && lucky ? '今回は運よく得をしました。でも何回もくり返すと、平均では損をする判断です。' : '';
    open.innerHTML = `<div class="fb-reveal">${act === 'buy' ? `<div class="fb-pop">${bag(r.color, 'is-open')}<span class="fb-burst" aria-hidden="true">${r.kind === 'list' ? r.items.filter(x => x.v).map(x => `<i>${x.t.split('（')[0]}</i>`).join('') : `<i>${o.t.split('（')[0]}</i>`}</span></div>` : ''}
      <div><p class="fb-grade g${g}"><span>${['△', '○', '◎'][g]}</span>${right ? 'よい判断' : 'もう一歩'}</p>${luck}${note ? `<p class="fb-note">${note}</p>` : ''}<p class="fb-learn">${r.learn}</p>
      <button type="button" class="fb-go" data-a="next">${st.i < R.length - 1 ? '次のお店へ' : '結果を見る'}</button></div></div>`;
    open.hidden = false;
    if (!reduce) open.querySelector('.fb-reveal').classList.add('is-in');
    open.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  }

  const TITLE = [[4, '福袋の目利き', '極'], [3, '冷静な買い物上手', '良'], [2, 'お得の見習い', '見'], [0, 'これから覚えよう', '初']];
  function finish() {
    const res = st.res; st = null;
    const ok = res.filter(x => x === 2).length;
    const prev = getB(), best = ok > prev;
    try { if (best) localStorage.setItem(KEY, String(ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => ok >= x[0]);
    box.innerHTML = `<div class="fb-end">
      <span class="fb-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="fb-big"><b>${ok}</b> / 4 ◎</p>
      <p class="fb-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / 4</small>` : ''}</p>
      <ol class="fb-row">${R.map((r, i) => `<li><span class="g${res[i]}">${['△', '○', '◎'][res[i]]}</span>${r.name}</li>`).join('')}</ol>
      <div class="fb-tips">
        <div><p>平均で考える</p><small>確率 × 値打ちを足した「期待値」と、値段をくらべる</small></div>
        <div><p>定価の合計より、使う物</p><small>使わない物は、定価が高くても自分には 0 円</small></div>
        <div><p>大当たりの光に注意</p><small>目立つ当たりより、ほとんどの人が手にする中身を見る</small></div>
        <div><p>払ったお金は戻らない</p><small>取り返そうとせず、これからの損得だけで決める</small></div>
      </div>
      <div class="fb-sum"><p><b>「よい判断」と「よい結果」は、別のもの</b>1 回だけなら運で得も損もします。くり返すほど、平均で考えた判断が勝ちます。保険や投資、宝くじを考えるときも、同じ見方が使えます。</p></div>
      <button type="button" class="fb-go" data-a="start">もう一度、お店に入る</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.fb-end'), 'fukubukuro', ti, TITLE.length);
  }

  box.addEventListener('click', e => {
    const r = st && R[st.i];
    const es = e.target.closest('[data-est]');
    if (es && r) { st.est = +es.dataset.est; box.querySelectorAll('[data-est]').forEach(b => b.classList.toggle('is-on', b === es)); box.querySelectorAll('[data-a="buy"],[data-a="pass"]').forEach(b => { b.disabled = false; }); return; }
    const us = e.target.closest('[data-use]');
    if (us && r) { const k = +us.dataset.use; st.used.has(k) ? st.used.delete(k) : st.used.add(k); us.setAttribute('aria-pressed', st.used.has(k)); const v = [...st.used].reduce((s, j) => s + r.items[j].v, 0); const el = box.querySelector('[data-k="val"]'); el.textContent = yen(v); el.classList.toggle('is-over', v >= r.price); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') start();
    else if ((a.dataset.a === 'buy' || a.dataset.a === 'pass') && r) choose(r, a.dataset.a);
    else if (a.dataset.a === 'next' && st) { st.i++; if (st.i >= R.length) finish(); else round(); box.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); }
  });
  intro();
})();
