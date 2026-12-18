/* ================================================================
   warikan.js — 経済ラボ「打ち上げの割り勘、頼みすぎる？」（sim.html#warikan・近づいてから読みこむ）
   ・6 人で打ち上げ。メインのセットはみんな同じ。追加（ドリンクバー・ポテト・パフェ・ステーキに変更）をどう払う？
   ・3 つの払い方をくらべる：自分の分は自分で／全部を割り勘／メインは割り勘・追加は自分で
   ・テーブルを上から見た図に料理がならび、横でレシートが出てくる。値段も「うれしさ」も、すべてたとえ
   ・見た目は warikan.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-warikan]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  if (!document.querySelector('link[href^="warikan.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'warikan.css?v=' + ver; document.head.appendChild(l); }
  const KEY = 'azakei_warikan';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const yen = n => Math.round(n).toLocaleString('ja-JP') + ' 円';

  const MAIN = { nm: 'ハンバーグのセット', p: 1000, v: 1300 };
  const X = [
    { k: 'drink', nm: 'ドリンクバー', p: 300 },
    { k: 'potato', nm: 'ポテト', p: 400 },
    { k: 'parfait', nm: 'パフェ', p: 700 },
    { k: 'steak', nm: 'ステーキに変更', p: 900 }
  ];
  /* v は「その人にとって、いくら払ってもいいくらいうれしいか」（たとえ） */
  const P = [
    { nm: 'あなた', s: 'あ', c: '#b5432f', v: [320, 250, 650, 500] },
    { nm: 'ハル', s: 'ハ', c: '#b03a6a', v: [350, 150, 500, 300] },
    { nm: 'ミナ', s: 'ミ', c: '#2f6b3a', v: [200, 300, 800, 250] },
    { nm: 'ソラ', s: 'ソ', c: '#2b5f8a', v: [400, 450, 200, 1000] },
    { nm: 'リク', s: 'リ', c: '#8a6414', v: [250, 200, 300, 600] },
    { nm: 'ユイ', s: 'ユ', c: '#5b3f8a', v: [150, 250, 600, 200] }
  ];
  const SEAT = [[160, 52], [300, 52], [440, 52], [160, 298], [300, 298], [440, 298]];
  const RULE = {
    own: { nm: '自分の分は自分で', hint: '食べた分を、それぞれが払います。追加を 1 つ頼むと、その値段がそのまま自分の払いにのります。', calc: '6 人分を別々に計算', share: 1 },
    split: { nm: '全部を割り勘', hint: '合計を 6 人で同じに分けます。追加を 1 つ頼んでも、自分の払いがふえるのは、その 6 分の 1 だけ。', calc: '合計を 6 で割る 1 回だけ', share: 6 },
    mix: { nm: 'メインは割り勘・追加は自分で', hint: 'みんな同じメインのセットは割り勘。追加で頼んだものだけ、頼んだ人が払います。', calc: '追加の分だけ、人ごとに足す', share: 1 }
  };
  const MIS = [
    ['split', '「全部を割り勘」で、みんなの注文がふえるのを見る'],
    ['gaman', '「全部を割り勘」で、あなただけがまんしてみる（追加は 1 つまで）'],
    ['all', '3 つの払い方を全部ためして、くらべる']
  ];
  let done = []; try { done = JSON.parse(localStorage.getItem(KEY + '_m') || '[]'); } catch (e) {}
  let rule = 'split', mine = [true, false, true, false], busy = false;
  const tried = {};

  /* 料理の絵 */
  const DISH = {
    main: '<circle r="15" class="wr-plate"/><ellipse rx="9" ry="6.5" fill="#6b3a1c"/><circle cx="-6" cy="-7" r="3" fill="#5f8a3a"/>',
    drink: '<rect x="-6" y="-10" width="12" height="20" rx="3" fill="#bfe0f2" stroke="#7aa8c2" stroke-width="1.5"/><rect x="-5" y="-2" width="10" height="11" rx="2" fill="#c0563a" opacity=".8"/>',
    potato: '<rect x="-9" y="-6" width="18" height="13" rx="3" fill="#c0392b"/><g fill="#f2c94c"><rect x="-7" y="-13" width="3" height="10" rx="1"/><rect x="-2" y="-15" width="3" height="11" rx="1"/><rect x="3" y="-12" width="3" height="9" rx="1"/></g>',
    parfait: '<path d="M-8 -6h16l-4 14h-8z" fill="#f6e7f0" stroke="#c98aa8" stroke-width="1.5"/><circle cy="-9" r="6" fill="#f3a6c0"/><circle cx="3" cy="-14" r="2.5" fill="#c0392b"/>',
    steak: '<ellipse rx="15" ry="11" class="wr-plate"/><path d="M-9 -3c2-6 14-6 17 0c2 6-12 9-17 0z" fill="#7a2e1a"/>'
  };
  const tableSvg = () => `<svg viewBox="0 0 600 350" class="wr-table" role="img" aria-label="打ち上げのテーブルを上から見た図。6 人がすわっていて、頼んだ料理がならぶ">
    <rect x="70" y="92" width="460" height="166" rx="20" class="wr-top"/>
    <rect x="70" y="92" width="460" height="166" rx="20" class="wr-grain"/>
    ${P.map((p, i) => { const [x, y] = SEAT[i]; return `<g class="wr-p" transform="translate(${x} ${y})"><circle r="24" fill="${p.c}"/><text y="7">${p.s}</text></g><text class="wr-pay" data-pay="${i}" x="${x}" y="${y < 175 ? y - 32 : y + 44}"></text>`; }).join('')}
    <g class="wr-dishes"></g>
  </svg>`;

  box.innerHTML = `<div class="wr">
    <ul class="wr-mis" aria-label="目標"></ul>
    <div class="wr-step">
      <div class="wr-seg" role="group" aria-label="払い方">${Object.keys(RULE).map(k => `<button type="button" data-r="${k}" aria-pressed="${k === rule}">${RULE[k].nm}</button>`).join('')}</div>
      <p class="wr-hint" data-k="hint"></p>
      <div class="wr-me"><p class="wr-ph">あなたの追加の注文<small>メインのセット（${yen(MAIN.p)}）は、全員が頼みます</small></p><div class="wr-menu" data-k="menu"></div></div>
      <div class="wr-go"><button type="button" class="wr-run" data-a="run">この払い方で注文する</button></div>
      <div class="wr-stage"><div class="wr-tw">${tableSvg()}</div><div class="wr-rc" data-k="rc" aria-live="polite"><p class="wr-rc-h">ファミレス（たとえ）</p><p class="wr-rc-empty">注文すると、ここにレシートが出ます</p></div></div>
      <div class="wr-out" data-k="out" aria-live="polite"></div>
      <div class="wr-cmp" data-k="cmp" hidden></div>
    </div>
  </div>`;
  const $ = s => box.querySelector(s);

  const misDraw = () => { $('.wr-mis').innerHTML = MIS.map(([k, t]) => `<li class="${done.includes(k) ? 'is-done' : ''}"><span class="wr-chk" aria-hidden="true"></span>${t}<span class="sr-only">${done.includes(k) ? '（達成）' : '（まだ）'}</span></li>`).join(''); };
  const win = ks => {
    const got = ks.filter(k => !done.includes(k)); if (!got.length) return '';
    done = [...done, ...got];
    try { localStorage.setItem(KEY + '_m', JSON.stringify(done)); localStorage.setItem(KEY, String(done.length)); } catch (e) {}
    misDraw();
    if (done.length === MIS.length) setTimeout(() => window.AZAKEI_TALK && window.AZAKEI_TALK($('[data-k="out"]'), 'warikan', 'top'), 400);
    return `<p class="wr-win"><span aria-hidden="true">達</span>目標を達成：${got.map(k => MIS.find(m => m[0] === k)[1]).join('／')}</p>`;
  };
  const menuDraw = () => {
    const sh = RULE[rule].share;
    $('[data-k="menu"]').innerHTML = X.map((x, j) => `<button type="button" class="wr-item" data-x="${j}" aria-pressed="${mine[j]}"><svg viewBox="-18 -18 36 36" aria-hidden="true"><g>${DISH[x.k]}</g></svg><span class="wr-in"><b>${x.nm}</b><small>${yen(x.p)}${sh > 1 ? `<em>あなたの払いは +${yen(x.p / sh)}</em>` : ''}</small><small class="wr-v">あなたのうれしさ ${yen(P[0].v[j])} 分</small></span><span class="wr-tick" aria-hidden="true"></span></button>`).join('');
  };
  const reset = () => { $('[data-k="hint"]').textContent = RULE[rule].hint; menuDraw(); };

  /* 注文：あなたは自分で選ぶ。ほかの 5 人は「うれしさ ＞ 自分の払いがふえる分」なら頼む */
  const orders = () => P.map((p, i) => X.map((x, j) => i === 0 ? mine[j] : p.v[j] > x.p / RULE[rule].share));

  const run = async () => {
    busy = true; box.querySelectorAll('button').forEach(b => { b.disabled = true; });
    const O = orders();
    /* 料理をならべる */
    const g = $('.wr-dishes'); g.innerHTML = ''; box.querySelectorAll('[data-pay]').forEach(t => { t.textContent = ''; });
    const put = (i, k, n) => { const [x, y] = SEAT[i], up = y < 175, dx = (n % 3 - 1) * 38, dy = up ? 62 + Math.floor(n / 3) * 36 : -62 - Math.floor(n / 3) * 36; g.insertAdjacentHTML('beforeend', `<g transform="translate(${x + dx} ${y + dy})"><g class="wr-d">${DISH[k]}</g></g>`); };
    P.forEach((p, i) => put(i, 'main', 0)); await sleep(500);
    for (let j = 0; j < X.length; j++) { let any = false; P.forEach((p, i) => { if (O[i][j]) { put(i, X[j].k, 1 + O[i].slice(0, j).filter(Boolean).length); any = true; } }); if (any) await sleep(420); }
    /* 計算 */
    const cnt = X.map((x, j) => O.filter(o => o[j]).length);
    const total = 6 * MAIN.p + X.reduce((a, x, j) => a + x.p * cnt[j], 0);
    const pay = P.map((p, i) => rule === 'split' ? total / 6 : MAIN.p + X.reduce((a, x, j) => a + (O[i][j] ? x.p : 0), 0));
    const joy = P.map((p, i) => MAIN.v + X.reduce((a, x, j) => a + (O[i][j] ? p.v[j] : 0), 0));
    const net = P.map((p, i) => joy[i] - pay[i]);
    const waste = P.reduce((a, p, i) => a + X.reduce((b, x, j) => b + (O[i][j] && p.v[j] < x.p ? x.p - p.v[j] : 0), 0), 0);
    /* レシート */
    const rows = [[MAIN.nm, 6, MAIN.p * 6], ...X.map((x, j) => [x.nm, cnt[j], x.p * cnt[j]]).filter(r => r[1])];
    $('[data-k="rc"]').innerHTML = `<p class="wr-rc-h">ファミレス（たとえ）</p><div class="wr-rc-paper">${rows.map((r, n) => `<p class="wr-rl" style="--d:${n * 0.12}s"><span>${r[0]} ×${r[1]}</span><span>${yen(r[2])}</span></p>`).join('')}<p class="wr-rl wr-rt" style="--d:${rows.length * 0.12}s"><span>合計</span><span>${yen(total)}</span></p><p class="wr-rl wr-rs" style="--d:${rows.length * 0.12 + 0.2}s">${rule === 'split' ? `<span>6 人で割り勘</span><span>1 人 ${yen(total / 6)}</span>` : rule === 'mix' ? `<span>メイン 1 人 ${yen(MAIN.p)}＋追加は各自</span>` : '<span>それぞれ、食べた分を払う</span>'}</p></div>`;
    await sleep(700);
    box.querySelectorAll('[data-pay]').forEach(t => { const i = +t.dataset.pay; t.textContent = yen(pay[i]); t.classList.toggle('is-minus', net[i] < 0 || P[i].v.some((v, j) => O[i][j] && v < X[j].p)); });
    const n = cnt.reduce((a, b) => a + b, 0), meNet = net[0], allNet = net.reduce((a, b) => a + b, 0);
    tried[rule] = { total, n, me: pay[0], allNet, waste };
    const extras = mine.filter(Boolean).length;
    const ks = []; if (rule === 'split') ks.push('split'); if (rule === 'split' && extras <= 1) ks.push('gaman'); if (Object.keys(tried).length === 3) ks.push('all');
    const why = rule === 'split'
      ? `追加の注文は ${n} 品。自分が払うのは 6 分の 1 だけなので、「ちょっとうれしい」くらいのものまで、みんな頼みました。うれしさより値段が高いものを頼んだ分の「むだ」は ${yen(waste)}。${extras <= 1 ? `あなたはがまんしたのに、払うのは ${yen(pay[0])}。ほかの人の注文の分まで払っています。1 人だけがまんしても、損をするのは、がまんした人です。` : 'みんなが「自分だけなら少し」と思って頼むと、合計は大きくふくらみます。'}`
      : rule === 'own'
        ? `追加の注文は ${n} 品。頼むのは「値段より、うれしさが大きいもの」だけになり、むだは ${yen(waste)}。ただ、レジでは 6 人分を別々に計算するので、時間がかかります。`
        : `追加の注文は ${n} 品で、むだは ${yen(waste)}。みんな同じメインは割り勘、追加だけは頼んだ人が払うので、頼みすぎが起きません。計算も、追加の分を足すだけ。`;
    const GAP = { own: ['wr-own', '1 円単位まで分ける計算が手間で、レジに時間がかかる'], split: ['wr-split', '自分の払いは 6 分の 1 だけなので、みんなが頼みすぎる。がまんした人が損をする'], mix: ['wr-mix', '「どこまでがメインで、どこからが追加か」の線引きが、あいまいだともめる'] }[rule];
    $('[data-k="out"]').innerHTML = `<p class="wr-sum"><span>合計<b>${yen(total)}</b></span><span>あなたの払い<b>${yen(pay[0])}</b></span><span>6 人の「うれしさ − 払い」<b class="${allNet < 0 ? 'is-neg' : ''}">${allNet >= 0 ? '+' : ''}${yen(allNet)}</b></span></p><p class="wr-why">${why}${meNet < 0 ? `（あなたは、うれしさより ${yen(-meNet)} 多く払いました）` : ''}</p><p class="wr-gap"><span aria-hidden="true">隙</span><b>すき間</b>${GAP[1]}</p>${win(ks)}`;
    if (window.AZAKEI_NOTE) window.AZAKEI_NOTE(GAP[0]);
    const ms = ['own', 'split', 'mix'].filter(m => tried[m]);
    $('[data-k="cmp"]').hidden = false;
    $('[data-k="cmp"]').innerHTML = `<p class="wr-ph">ためした払い方をくらべる</p><div class="wr-tw2"><table><thead><tr><th scope="col">払い方</th><th scope="col">追加の注文</th><th scope="col">合計</th><th scope="col">むだ</th><th scope="col">6 人の「うれしさ − 払い」</th><th scope="col">レジでの計算</th></tr></thead><tbody>${ms.map(m => `<tr><th scope="row">${RULE[m].nm}</th><td>${tried[m].n} 品</td><td>${yen(tried[m].total)}</td><td>${yen(tried[m].waste)}</td><td><b>${tried[m].allNet >= 0 ? '+' : ''}${yen(tried[m].allNet)}</b></td><td>${RULE[m].calc}</td></tr>`).join('')}</tbody></table></div>${ms.length === 3 ? '<div class="wr-fact"><p><b>本当の世界では</b>2004 年に発表された研究で、イスラエルのレストランに、知らない人どうしの 6 人の組を集めて食事をしてもらい、払い方だけを変えてくらべる実験が行われました。割り勘の組は、自分の分を自分で払う組より、多く注文したと説明されています。多くの人は、割り勘より自分の分を払うほうを好んだとも報告されています。</p><p>この「割り勘だと頼みすぎる」ことは、英語で「ずるい食事客のジレンマ」ともよばれます。みんなでお金を出し合う仕組みでは、1 人 1 人の「少しなら」が合わさって、大きな負担になることがあります。</p><p class="wr-small">値段、うれしさ、6 人の注文は、すべてたとえです。</p></div>' : `<p class="wr-small">あと ${3 - ms.length} つの払い方もためして、くらべてみよう。</p>`}`;
    box.querySelectorAll('button').forEach(b => { b.disabled = false; }); busy = false;
  };

  box.addEventListener('click', e => {
    if (busy) return;
    const r = e.target.closest('[data-r]');
    if (r) { rule = r.dataset.r; box.querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', String(b === r))); reset(); return; }
    const x = e.target.closest('[data-x]');
    if (x) { const j = +x.dataset.x; mine[j] = !mine[j]; x.setAttribute('aria-pressed', String(mine[j])); return; }
    if (e.target.closest('[data-a="run"]')) run();
  });
  misDraw(); reset();
  window.AZAKEI_WARIKAN = { P, X, MAIN };
})();
