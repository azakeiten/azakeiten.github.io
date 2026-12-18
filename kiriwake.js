/* ================================================================
   kiriwake.js — 経済ラボ「ケーキ、どう切ればもめない？」（sim.html#kiriwake・近づいてから読みこむ）
   ・4 つの味がならんだロールケーキ（いちご・プレーン・チョコ・メロン）。人によって好きな味がちがう
   ・前半は 2 人：ナイフを動かして切る。「切った人が先に選ぶ」か「相手が先に選ぶ」か、ルールを決める
   ・後半は 3 人：長さで 3 等分／年長が切って配る／動くナイフ。それぞれ「自分の目で」何 % もらえたか、うらやましい相手はいるか
   ・好みも、数字も、すべてたとえ。見た目は kiriwake.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-kiriwake]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  if (!document.querySelector('link[href^="kiriwake.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'kiriwake.css?v=' + ver; document.head.appendChild(l); }
  const KEY = 'azakei_kiriwake';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));

  /* ケーキ：左から順に 4 つの味（a〜b はケーキ全体を 1 としたときの位置） */
  const Z = [
    { k: 'ichigo', nm: 'いちご', a: 0, b: .25 },
    { k: 'plain', nm: 'プレーン', a: .25, b: .45 },
    { k: 'choco', nm: 'チョコ', a: .45, b: .75 },
    { k: 'melon', nm: 'メロン', a: .75, b: 1 }
  ];
  /* 人：d は、その味 1 cm がどれくらいうれしいか（たとえ） */
  const P = [
    { nm: 'あなた', s: 'あ', c: '#b5432f', d: { ichigo: 1, plain: 1, choco: 3, melon: 1 } },
    { nm: 'ハル', s: 'ハ', c: '#b03a6a', d: { ichigo: 3, plain: 1, choco: 1, melon: 2 } },
    { nm: 'ミナ', s: 'ミ', c: '#2f6b3a', d: { ichigo: .5, plain: 1, choco: 3, melon: 2 } }
  ];
  const tot = p => Z.reduce((s, z) => s + (z.b - z.a) * p.d[z.k], 0);
  const val = (p, a, b) => Z.reduce((s, z) => s + Math.max(0, Math.min(b, z.b) - Math.max(a, z.a)) * p.d[z.k], 0) / tot(p);
  const pct = v => Math.round(v * 100);
  const stopAt = (p, a, share) => { let lo = a, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (val(p, a, m) >= share) hi = m; else lo = m; } return hi; };

  /* ---------- ケーキの絵 ---------- */
  const X0 = 20, W = 560, px = x => (X0 + x * W).toFixed(1);
  const COL = { ichigo: '#f6b8c4', plain: '#f3dca6', choco: '#6e4128', melon: '#c3e29a' };
  const TOP = [[.05, 'i'], [.13, 'i'], [.21, 'i'], [.31, 'p'], [.39, 'p'], [.5, 'c'], [.57, 'c'], [.64, 'c'], [.71, 'c'], [.8, 'm'], [.88, 'm'], [.95, 'm']];
  const top = (x, t) => {
    const X = px(x);
    if (t === 'i') return `<g transform="translate(${X} 44)"><path d="M-9 0 Q0 20 9 0 Q0 -6 -9 0Z" fill="#d8344f"/><path d="M-5 -2 L0 -8 L5 -2Z" fill="#3f8a3a"/></g>`;
    if (t === 'p') return `<circle cx="${X}" cy="48" r="8" fill="#fffdf6" stroke="#ead9b4"/>`;
    if (t === 'c') return `<rect x="${(+X - 7).toFixed(1)}" y="42" width="14" height="9" rx="2" fill="#3e2214" transform="rotate(-12 ${X} 46)"/>`;
    return `<circle cx="${X}" cy="47" r="8" fill="#8cc35a" stroke="#5f9e3c" stroke-width="2"/>`;
  };
  const pieceSvg = (a, b, i, who) => {
    let s = `<g class="kw-pc" data-i="${i}">`;
    Z.forEach(z => { const l = Math.max(a, z.a), r = Math.min(b, z.b); if (r > l) s += `<rect x="${px(l)}" y="60" width="${((r - l) * W).toFixed(1)}" height="96" fill="${COL[z.k]}"/><rect x="${px(l)}" y="104" width="${((r - l) * W).toFixed(1)}" height="6" fill="#fff8ec" opacity=".85"/>`; });
    s += `<rect x="${px(a)}" y="50" width="${((b - a) * W).toFixed(1)}" height="14" rx="6" fill="#fffaf0"/>`;
    TOP.forEach(([x, t]) => { if (x > a + .015 && x < b - .015) s += top(x, t); });
    s += `<rect x="${px(a)}" y="50" width="${((b - a) * W).toFixed(1)}" height="106" rx="8" fill="none" stroke="#5a3a22" stroke-opacity=".3"/>`;
    if (who != null) s += `<g transform="translate(${px((a + b) / 2)} 14)"><g class="kw-who"><circle r="19" fill="${P[who].c}" stroke="#fff" stroke-width="3"/><text y="7" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">${P[who].s}</text></g></g>`;
    return s + '</g>';
  };
  const cakeSvg = (cuts, owners, label) => {
    const xs = [0, ...cuts, 1];
    let s = `<svg viewBox="0 0 600 196" class="kw-cake" role="img" aria-label="${label}"><ellipse cx="300" cy="162" rx="292" ry="18" fill="#e7dfd1"/><ellipse cx="300" cy="158" rx="280" ry="12" fill="#f7f2e8"/>`;
    for (let i = 0; i < xs.length - 1; i++) s += pieceSvg(xs[i], xs[i + 1], i, owners ? owners[i] : null);
    return s + '<g class="kw-knife" hidden><line y1="10" y2="176" stroke="#5a3a22" stroke-width="1.5" stroke-dasharray="5 5"/><rect x="-3" y="6" width="6" height="62" rx="2" fill="#b8c1ca"/><rect x="-6" y="-14" width="12" height="24" rx="3" fill="#3a2a1c"/></g></svg>';
  };

  /* ---------- 画面 ---------- */
  const MIS = [
    ['half', '「ハルが先に選ぶ」ルールで、自分の目で半分以上とる'],
    ['both', '2 人とも「自分の目で 55% 以上」になる切り方を見つける'],
    ['three', '3 人で、だれも 1/3 より少なくならない分け方を見つける']
  ];
  let done = []; try { done = JSON.parse(localStorage.getItem(KEY + '_m') || '[]'); } catch (e) {}
  const dots = n => '<span class="kw-dots" aria-hidden="true">' + '●'.repeat(Math.floor(n)) + (n % 1 ? '<b>●</b>' : '') + '</span>';
  const prefRow = (p, n) => `<tr><th scope="row"><i aria-hidden="true" style="background:${p.c}">${p.s}</i>${p.nm}</th>${Z.map(z => `<td>${dots(p.d[z.k])}<span class="sr-only">${p.d[z.k]}</span></td>`).join('')}</tr>`;
  box.innerHTML = `<div class="kw">
    <ul class="kw-mis" aria-label="目標"></ul>
    <div class="kw-pref"><p class="kw-ph">好きな味は、人によってちがう（たとえ）</p><div class="kw-tw"><table><thead><tr><th scope="col">人</th>${Z.map(z => `<th scope="col"><i class="kw-sw is-${z.k}"></i>${z.nm}</th>`).join('')}</tr></thead><tbody>${P.map(prefRow).join('')}</tbody></table></div><p class="kw-small">● が多いほど、その味が好き。同じケーキでも、だれの目で見るかで「大きさ」が変わります。</p></div>
    <section class="kw-step" aria-labelledby="kw-h1"><h3 class="kw-h" id="kw-h1"><span>前半</span>あなたとハル、2 人で分ける</h3>
      <div class="kw-seg" role="group" aria-label="選ぶ順番のルール"><button type="button" data-rule="jibun" aria-pressed="true">切った人が先に選ぶ</button><button type="button" data-rule="kiri" aria-pressed="false">ハルが先に選ぶ</button></div>
      <div class="kw-stage" data-k="c1"></div>
      <label class="kw-range"><span>ナイフの位置</span><input type="range" min="5" max="95" step=".5" value="50" data-k="knife"></label>
      <div class="kw-read" data-k="read" aria-live="off"></div>
      <div class="kw-go"><button type="button" class="kw-run" data-a="cut">ここで切る</button><button type="button" class="kw-again" data-a="again" hidden>もう 1 回</button></div>
      <div class="kw-out" data-k="out1" aria-live="polite"></div>
    </section>
    <section class="kw-step" aria-labelledby="kw-h2"><h3 class="kw-h" id="kw-h2"><span>後半</span>ミナも来た。3 人で分ける</h3>
      <div class="kw-seg" role="group" aria-label="3 人の分け方"><button type="button" data-m="len" aria-pressed="true">長さで 3 等分</button><button type="button" data-m="boss" aria-pressed="false">年長が切って配る</button><button type="button" data-m="knife" aria-pressed="false">動くナイフ</button></div>
      <p class="kw-hint" data-k="hint"></p>
      <div class="kw-stage" data-k="c2"></div>
      <div class="kw-go"><button type="button" class="kw-run" data-a="three">3 人で分ける</button></div>
      <div class="kw-out" data-k="out2" aria-live="polite"></div>
      <div class="kw-cmp" data-k="cmp" hidden></div>
    </section>
  </div>`;
  const $ = s => box.querySelector(s);
  const misDraw = () => { $('.kw-mis').innerHTML = MIS.map(([k, t]) => `<li class="${done.includes(k) ? 'is-done' : ''}"><span class="kw-chk" aria-hidden="true"></span>${t}<span class="sr-only">${done.includes(k) ? '（達成）' : '（まだ）'}</span></li>`).join(''); };
  const win = ks => {
    const got = ks.filter(k => !done.includes(k)); if (!got.length) return '';
    done = [...done, ...got];
    try { localStorage.setItem(KEY + '_m', JSON.stringify(done)); localStorage.setItem(KEY, String(done.length)); } catch (e) {}
    misDraw();
    if (done.length === MIS.length) setTimeout(() => window.AZAKEI_TALK && window.AZAKEI_TALK($('.kw-cmp:not([hidden])') || $('[data-k="out2"]'), 'kiriwake', 'top'), 400);
    return `<p class="kw-got">目標を達成：${got.map(k => MIS.find(m => m[0] === k)[1]).join('／')}</p>`;
  };
  misDraw();

  /* ---------- 前半：2 人 ---------- */
  let rule = 'jibun', busy = false;
  const knife = $('[data-k="knife"]');
  const x1 = () => +knife.value / 100;
  const draw1 = () => {
    $('[data-k="c1"]').innerHTML = cakeSvg([], null, 'ロールケーキ。左からいちご、プレーン、チョコ、メロン');
    const k = $('[data-k="c1"] .kw-knife'); k.hidden = false; k.setAttribute('transform', `translate(${px(x1())} 0)`);
    read();
  };
  const read = () => {
    const x = x1();
    const side = (nm, a, b) => `<div><b>${nm}</b><span><i aria-hidden="true" style="background:${P[0].c}">あ</i>あなたの目で <strong>${pct(val(P[0], a, b))}%</strong></span><span><i aria-hidden="true" style="background:${P[1].c}">ハ</i>ハルの目で <strong>${pct(val(P[1], a, b))}%</strong></span></div>`;
    $('[data-k="read"]').innerHTML = side('左', 0, x) + side('右', x, 1);
    const k = $('[data-k="c1"] .kw-knife'); if (k) k.setAttribute('transform', `translate(${px(x)} 0)`);
    knife.setAttribute('aria-valuetext', `左から ${Math.round(x * 100)}%。左は、あなたの目で ${pct(val(P[0], 0, x))}%、ハルの目で ${pct(val(P[1], 0, x))}%`);
  };
  knife.addEventListener('input', () => { if (!busy) { $('[data-k="out1"]').innerHTML = ''; read(); } });
  /* ケーキの上をドラッグしても、ナイフが動く */
  $('[data-k="c1"]').addEventListener('pointerdown', e => {
    if (busy || $('[data-a="cut"]').hidden) return;
    const svg = e.currentTarget.querySelector('svg'); if (!svg) return;
    const mv = ev => { const r = svg.getBoundingClientRect(); const x = ((ev.clientX - r.left) / r.width * 600 - X0) / W; knife.value = Math.max(5, Math.min(95, Math.round(x * 200) / 2)); knife.dispatchEvent(new Event('input')); };
    mv(e); svg.setPointerCapture && svg.setPointerCapture(e.pointerId);
    const up = () => { svg.removeEventListener('pointermove', mv); svg.removeEventListener('pointerup', up); };
    svg.addEventListener('pointermove', mv); svg.addEventListener('pointerup', up);
  });
  const cut = async () => {
    busy = true; const x = x1();
    const L = [val(P[0], 0, x), val(P[1], 0, x)], R = [1 - L[0], 1 - L[1]];
    let mine; // 0＝あなたが左
    if (rule === 'jibun') mine = L[0] >= R[0] ? 0 : 1; else mine = L[1] >= R[1] ? 1 : 0;
    const you = mine === 0 ? L[0] : R[0], haru = mine === 0 ? R[1] : L[1];
    $('[data-a="cut"]').hidden = true; knife.disabled = true;
    const st = $('[data-k="c1"]');
    st.innerHTML = cakeSvg([x], null, `ケーキを左から ${Math.round(x * 100)}% のところで切った`);
    await sleep(60); st.classList.add('is-split');
    await sleep(650);
    st.innerHTML = cakeSvg([x], mine === 0 ? [0, 1] : [1, 0], `左は${mine === 0 ? 'あなた' : 'ハル'}、右は${mine === 0 ? 'ハル' : 'あなた'}がもらった`);
    st.classList.add('is-split', 'is-own');
    const first = rule === 'jibun' ? 'あなた' : 'ハル';
    let say, tone;
    if (you >= .55 && haru >= .55) { say = 'ハル：やった、半分よりだいぶ多い！　あなた：こっちも！'; tone = 'is-wow'; }
    else if (rule === 'jibun' && haru < .5) { say = `ハル：えー、そっちのほうが大きいよ。ずるい！`; tone = 'is-bad'; }
    else if (rule === 'kiri' && you < .5) { say = 'あなた：うう…。でも切ったのは自分だから、文句は言えない。'; tone = 'is-meh'; }
    else { say = 'ハル：うん、これならいいよ。'; tone = 'is-ok'; }
    const why = you >= .55 && haru >= .55 ? '2 人とも「自分の目では半分より多い」と思っています。好みがちがうと、こういうことが起きます。'
      : rule === 'jibun' ? '切る人が先に選べると、切る人は自分に有利に切れます。選べない人は、文句を言うしかありません。'
      : '相手が先に選ぶなら、切る人は「どちらを取られても困らない」ように切るのがいちばん安全です。自分の目でちょうど半分ずつに切ると、必ず半分はもらえます。';
    const ks = []; if (rule === 'kiri' && you >= .495) ks.push('half'); if (you >= .55 && haru >= .55) ks.push('both');
    $('[data-k="out1"]').innerHTML = `<p class="kw-say ${tone}">${say}</p><ul class="kw-score"><li><i aria-hidden="true" style="background:${P[0].c}">あ</i>あなた（自分の目で）<b>${pct(you)}%</b></li><li><i aria-hidden="true" style="background:${P[1].c}">ハ</i>ハル（自分の目で）<b>${pct(haru)}%</b></li></ul><p class="kw-why">先に選んだのは${first}。${why}</p>${win(ks)}`;
    if (tone === 'is-bad' && window.AZAKEI_NOTE) window.AZAKEI_NOTE('kw-jibun');
    $('[data-a="again"]').hidden = false; busy = false;
  };
  const again = () => { const st = $('[data-k="c1"]'); st.classList.remove('is-split', 'is-own'); $('[data-a="cut"]').hidden = false; $('[data-a="again"]').hidden = true; knife.disabled = false; $('[data-k="out1"]').innerHTML = ''; draw1(); };

  /* ---------- 後半：3 人 ---------- */
  let meth = 'len';
  const HINT = {
    len: 'ケーキを長さでぴったり 3 つに切り、じゃんけんで勝った順（たとえ：ミナ → ハル → あなた）に選びます。',
    boss: 'いちばん年上のミナが、好きなところで切って、まず自分の分を取り、残りを 2 人に配ります。',
    knife: 'ナイフを左から少しずつ動かします。「ここまでで 1/3 になった」と思った人が「ストップ！」と言い、その分をもらって抜けます。'
  };
  const tried = {};
  const plan = m => {
    if (m === 'len') {
      const cuts = [1 / 3, 2 / 3], pcs = [[0, 1 / 3], [1 / 3, 2 / 3], [2 / 3, 1]], own = [];
      const left = [0, 1, 2];
      [2, 1, 0].forEach(pi => { let best = left[0]; left.forEach(i => { if (val(P[pi], ...pcs[i]) > val(P[pi], ...pcs[best])) best = i; }); own[best] = pi; left.splice(left.indexOf(best), 1); });
      return { cuts, pcs, own, stops: [] };
    }
    if (m === 'boss') {
      const cuts = [.45, .75], pcs = [[0, .45], [.45, .75], [.75, 1]];
      let best = 0; pcs.forEach((p, i) => { if (val(P[2], ...p) > val(P[2], ...pcs[best])) best = i; });
      const rest = [0, 1, 2].filter(i => i !== best), own = []; own[best] = 2; own[rest[0]] = 0; own[rest[1]] = 1;
      return { cuts, pcs, own, stops: [] };
    }
    let a = 0, left = [0, 1, 2]; const cuts = [], pcs = [], own = [], stops = [];
    while (left.length > 1) {
      let who = left[0], x = 2; left.forEach(pi => { const s = stopAt(P[pi], a, 1 / 3); if (s < x) { x = s; who = pi; } });
      cuts.push(x); pcs.push([a, x]); own.push(who); stops.push([who, x]); left = left.filter(pi => pi !== who); a = x;
    }
    pcs.push([a, 1]); own.push(left[0]);
    return { cuts, pcs, own, stops };
  };
  const NAME = { len: '長さで 3 等分', boss: '年長が切って配る', knife: '動くナイフ' };
  const draw2 = (r, show) => { $('[data-k="c2"]').innerHTML = cakeSvg(show ? r.cuts : [], show ? r.own : null, show ? `${NAME[meth]}で分けたケーキ` : 'ロールケーキ。左からいちご、プレーン、チョコ、メロン'); };
  const three = async () => {
    busy = true; const r = plan(meth); const st = $('[data-k="c2"]');
    $('[data-a="three"]').disabled = true; $('[data-k="out2"]').innerHTML = '';
    st.classList.remove('is-split', 'is-own'); draw2(r, false);
    if (meth === 'knife') {
      const k = st.querySelector('.kw-knife'); k.hidden = false;
      let from = 0;
      for (const [who, x] of r.stops) {
        const steps = reduce ? 1 : 24;
        for (let i = 1; i <= steps; i++) { k.setAttribute('transform', `translate(${px(from + (x - from) * i / steps)} 0)`); await sleep(45); }
        st.insertAdjacentHTML('beforeend', `<p class="kw-stop" style="left:${(+px(x) / 6).toFixed(1)}%;--c:${P[who].c}">${P[who].nm}「ストップ！」</p>`);
        await sleep(700); from = x;
      }
      await sleep(300);
    } else await sleep(250);
    st.querySelectorAll('.kw-stop').forEach(e => e.remove());
    draw2(r, true); await sleep(40); st.classList.add('is-split', 'is-own');
    /* だれが何 % もらえたか、うらやましい相手はいるか */
    const pieceOf = pi => r.pcs[r.own.indexOf(pi)];
    const rows = P.map((p, pi) => {
      const mineV = val(p, ...pieceOf(pi));
      const envy = P.map((q, qi) => qi !== pi && val(p, ...pieceOf(qi)) > mineV + .005 ? q.nm : null).filter(Boolean);
      return { p, v: mineV, envy };
    });
    tried[meth] = rows;
    const under = rows.filter(x => x.v < 1 / 3 - .003), envious = rows.filter(x => x.envy.length);
    const NOTE = {
      len: '長さは同じでも、好みがちがうので、自分の目で見た大きさは同じになりません。最後に選ぶ人は、残り物しか取れません。',
      boss: '切る人が先に取れると、切る人に有利なように切れてしまいます。前半の「切った人が先に選ぶ」と同じすき間です。',
      knife: '「ストップ」と言った人は、自分の目でちょうど 1/3。だれも 1/3 より少なくはなりません。でも、最後に残った人の分がいちばん大きくなりやすく、「うらやましい」は残ることがあります。'
    };
    $('[data-k="out2"]').innerHTML = `<div class="kw-tw"><table class="kw-res"><thead><tr><th scope="col">人</th><th scope="col">自分の目で</th><th scope="col">1/3 以上？</th><th scope="col">うらやましい相手</th></tr></thead><tbody>${rows.map(x => `<tr><th scope="row"><i aria-hidden="true" style="background:${x.p.c}">${x.p.s}</i>${x.p.nm}</th><td><b>${pct(x.v)}%</b></td><td>${x.v >= 1 / 3 - .003 ? '<span class="kw-yes">以上</span>' : '<span class="kw-no">足りない</span>'}</td><td>${x.envy.length ? x.envy.join('・') : 'いない'}</td></tr>`).join('')}</tbody></table></div><p class="kw-why">${NOTE[meth]}</p>${win(!under.length ? ['three'] : [])}`;
    if (window.AZAKEI_NOTE) window.AZAKEI_NOTE(meth === 'boss' ? 'kw-jibun' : 'kw-' + meth);
    const ms = Object.keys(tried);
    $('[data-k="cmp"]').hidden = false;
    $('[data-k="cmp"]').innerHTML = `<p class="kw-ph">ためした分け方をくらべる</p><div class="kw-tw"><table><thead><tr><th scope="col">分け方</th>${P.map(p => `<th scope="col">${p.nm}</th>`).join('')}<th scope="col">1/3 より少ない人</th><th scope="col">うらやましい人</th></tr></thead><tbody>${ms.map(m => `<tr><th scope="row">${NAME[m]}</th>${tried[m].map(x => `<td>${pct(x.v)}%</td>`).join('')}<td>${tried[m].filter(x => x.v < 1 / 3 - .003).length} 人</td><td>${tried[m].filter(x => x.envy.length).length} 人</td></tr>`).join('')}</tbody></table></div>${ms.length === 3 ? '<div class="kw-fact"><p><b>本当の世界では</b>「一方が分けて、もう一方が先に選ぶ」やり方はとても古く、旧約聖書の創世記で、アブラハムが土地を分けて、おいのロトに先に選ばせる場面が、早い例としてよく紹介されます。2 人なら、切る人は自分の目で半分ずつに切るのがいちばん安全で、選ぶ人は必ず半分以上を取れます。3 人で「だれもほかの人をうらやましく思わない」分け方は、数学者のセルフリッジが 1960 年ごろに考え、のちにコンウェイも別に見つけた方法（セルフリッジ・コンウェイの方法）として知られています。</p><p>今の国際ルールにも、この考え方があります。1982 年の国連海洋法条約では、深い海の底の鉱物を掘りたい国や会社が、区域を「見こまれる価値が同じ 2 つ」に分けて申し出ます。国際海底機構がそのうち 1 つを選び、機構自身や発展途上国が使うための区域としてとっておきます。</p><p class="kw-small">ケーキの味、好み、数字はすべてたとえです。</p></div>' : `<p class="kw-small">あと ${3 - ms.length} つの分け方もためして、くらべてみよう。</p>`}`;
    $('[data-a="three"]').disabled = false; busy = false;
  };

  box.addEventListener('click', e => {
    if (busy) return;
    const r = e.target.closest('[data-rule]');
    if (r) { rule = r.dataset.rule; box.querySelectorAll('[data-rule]').forEach(b => b.setAttribute('aria-pressed', String(b === r))); again(); return; }
    const m = e.target.closest('[data-m]');
    if (m) { meth = m.dataset.m; box.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b === m))); $('[data-k="hint"]').textContent = HINT[meth]; $('[data-k="out2"]').innerHTML = ''; $('[data-k="c2"]').classList.remove('is-split', 'is-own'); draw2(null, false); return; }
    const a = e.target.closest('[data-a]');
    if (!a) return;
    if (a.dataset.a === 'cut') cut();
    if (a.dataset.a === 'again') again();
    if (a.dataset.a === 'three') three();
  });
  $('[data-k="hint"]').textContent = HINT.len;
  draw1(); draw2(null, false);
  window.AZAKEI_KIRIWAKE = { val, plan, P, Z };
})();
