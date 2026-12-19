/* ================================================================
   bokin.js — 経済ラボ「募金、『同じ額を足します』は効く？」（sim.html#bokin・近づいてから読みこむ）
   ・文化祭の募金コーナー。目標は 10,000 円（図書室に本 10 冊）
   ・3 つの仕組みをくらべる：ふつうの募金箱／お店が同じ額を足す（1 対 1）／お店が 2 倍を足す（2 対 1）
   ・40 人が前を通り、入れた人の硬貨がガラスの箱に落ちる。お店の「足すお金」は 5,000 円まで
   ・人数、入れる額、お店、すべてたとえ。見た目は bokin.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-bokin]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  if (!document.querySelector('link[href^="bokin.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'bokin.css?v=' + ver; document.head.appendChild(l); }
  const KEY = 'azakei_bokin';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const yen = n => Math.round(n).toLocaleString('ja-JP') + ' 円';
  const GOAL = 10000, BUDGET = 5000, N = 40, MAXV = 12000;
  /* スマホ（幅 560 まで）は、看板を広げ、お店の文字を大きく短くする（はじめに 1 回だけ決める） */
  const NW = matchMedia('(max-width: 560px)').matches;

  /* 40 人（決まった並び）。r が小さい人ほど入れやすい。a は入れる額 */
  let s = 6; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const PEOPLE = Array.from({ length: N }, () => { const r = rnd(); return { r, a: [100, 100, 500, 500, 500, 1000][Math.floor(rnd() * 6)] }; });
  const COL = ['#b5432f', '#b03a6a', '#2f6b3a', '#2b5f8a', '#8a6414', '#5b3f8a', '#3f7a7a', '#8a3f2f'];
  const MODE = {
    none: { nm: 'ふつうの募金箱', ratio: 0, p: 0.35, sign: '募金をおねがいします', hint: '箱を置いて、通る人に呼びかけます。' },
    one: { nm: 'お店が同じ額を足す', ratio: 1, p: 0.45, sign: 'あなたの 100 円に、パン屋さんが 100 円足します', hint: '近くのパン屋さん（たとえ）が、入れてもらった額と同じだけ足します。足すお金は 5,000 円まで。' },
    two: { nm: 'お店が 2 倍を足す', ratio: 2, p: 0.45, sign: 'あなたの 100 円に、パン屋さんが 200 円足します', hint: 'パン屋さんが、入れてもらった額の 2 倍を足します。足すお金は同じ 5,000 円まで。' }
  };
  const MIS = [
    ['goal', '目標の 10,000 円に届かせる'],
    ['two', '「2 倍を足す」で、足すお金がなくなる人を見る'],
    ['all', '3 つの仕組みを全部ためして、くらべる']
  ];
  let done = []; try { done = JSON.parse(localStorage.getItem(KEY + '_m') || '[]'); } catch (e) {}
  let mode = 'one', busy = false;
  const tried = {};

  const lv = v => 300 - Math.min(v, MAXV) / MAXV * 170; /* 箱の中の高さ */
  const svg = () => `<svg viewBox="0 0 600 380" class="bk-sv${NW ? ' is-n' : ''}" role="img" aria-label="文化祭の募金コーナー。ガラスの募金箱の前を 40 人が通り、入れた人の硬貨が箱に落ちる。右にパン屋さん">
    <defs><linearGradient id="bk-gl" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".25" stop-color="#fff" stop-opacity=".1"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient>
    <linearGradient id="bk-cn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8c66a"/><stop offset="1" stop-color="#b8862a"/></linearGradient></defs>
    <rect x="0" y="0" width="600" height="380" rx="18" class="bk-sky"/>
    <path d="M0 330H600V380H0z" class="bk-ground"/>
    ${(NW ? [470, 540] : [40, 110, 470, 540]).map(x => `<path d="M${x} 20v34" class="bk-str"/><path d="M${x - 14} 54h28l-14 22z" class="bk-flag" style="fill:${['#b5432f', '#2f6b3a', '#2b5f8a', '#8a6414'][x % 4]}"/>`).join('')}
    <g class="bk-shop">${NW ? `<rect x="400" y="150" width="190" height="180" rx="6" class="bk-wall"/><path d="M392 150h206l-12-30H404z" class="bk-roof"/><g class="bk-awn">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${400 + i * 31.67} 150h31.67v14a15.8 12 0 0 1-31.67 0z" class="${i % 2 ? 'a2' : 'a1'}"/>`).join('')}</g>` : `<rect x="410" y="150" width="170" height="180" rx="6" class="bk-wall"/><path d="M400 150h190l-12-30H412z" class="bk-roof"/><g class="bk-awn">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${410 + i * 28.3} 150h28.3v16a14 14 0 0 1-28.3 0z" class="${i % 2 ? 'a2' : 'a1'}"/>`).join('')}</g>`}
${NW ? `<text x="495" y="206" class="bk-shopn">パン屋さん</text><text x="495" y="234" class="bk-shops">（たとえ）</text>
      <text x="495" y="262" class="bk-pt">足すお金</text>
      <rect x="420" y="271" width="150" height="16" rx="8" class="bk-pb"/><rect x="420" y="271" width="150" height="16" rx="8" class="bk-pf" data-k="purse"/>
      <text x="495" y="314" class="bk-pt" data-k="pt">のこり 5,000 円</text></g>` : `<text x="495" y="200" class="bk-shopn">パン屋さん</text><text x="495" y="218" class="bk-shops">（たとえ）</text>
      <rect x="430" y="236" width="130" height="16" rx="8" class="bk-pb"/><rect x="430" y="236" width="130" height="16" rx="8" class="bk-pf" data-k="purse"/>
      <text x="495" y="270" class="bk-pt" data-k="pt">足すお金 のこり 5,000 円</text></g>`}
    <g class="bk-jar"><rect x="185" y="116" width="120" height="196" rx="14" class="bk-glass"/>
      <rect x="191" y="300" width="108" height="0" rx="6" class="bk-fill" data-k="fill"/>
      <rect x="185" y="116" width="120" height="196" rx="14" fill="url(#bk-gl)"/>
      <rect x="215" y="104" width="60" height="14" rx="4" class="bk-lid"/><rect x="232" y="108" width="26" height="4" rx="2" class="bk-slot"/>
      <path d="M175 ${lv(GOAL)}H315" class="bk-goal"/><text x="170" y="${lv(GOAL) + 4}" class="bk-gt">目標 10,000 円</text>
      <text x="245" y="345" class="bk-sum" data-k="sum">0 円</text></g>
    ${NW ? '<rect x="22" y="54" width="376" height="46" rx="9" class="bk-sign"/><text x="210" y="85" class="bk-signt" data-k="sign"></text>' : '<rect x="130" y="58" width="230" height="38" rx="8" class="bk-sign"/><text x="245" y="83" class="bk-signt" data-k="sign"></text>'}
    <g data-k="fly"></g><g data-k="walk"></g>
  </svg>`;

  box.innerHTML = `<div class="bk">
    <ul class="bk-mis" aria-label="目標"></ul>
    <div class="bk-step">
      <div class="bk-seg" role="group" aria-label="募金の仕組み">${Object.keys(MODE).map(k => `<button type="button" data-m="${k}" aria-pressed="${k === mode}">${MODE[k].nm}</button>`).join('')}</div>
      <p class="bk-hint" data-k="hint"></p>
      <div class="bk-stage">${svg()}<p class="bk-cnt" aria-live="polite" data-k="cnt">40 人が、募金箱の前を通ります。</p></div>
      <div class="bk-go"><button type="button" class="bk-run" data-a="run">40 人に呼びかける</button></div>
      <div class="bk-out" data-k="out" aria-live="polite"></div>
      <div class="bk-cmp" data-k="cmp" hidden></div>
    </div>
  </div>`;
  const $ = q => box.querySelector(q);

  const misDraw = () => { $('.bk-mis').innerHTML = MIS.map(([k, t]) => `<li class="${done.includes(k) ? 'is-done' : ''}"><span class="bk-chk" aria-hidden="true"></span>${t}<span class="sr-only">${done.includes(k) ? '（達成）' : '（まだ）'}</span></li>`).join(''); };
  const win = ks => {
    const got = ks.filter(k => !done.includes(k)); if (!got.length) return '';
    done = [...done, ...got];
    try { localStorage.setItem(KEY + '_m', JSON.stringify(done)); localStorage.setItem(KEY, String(done.length)); } catch (e) {}
    misDraw();
    if (done.length === MIS.length) setTimeout(() => window.AZAKEI_TALK && window.AZAKEI_TALK($('[data-k="out"]'), 'bokin', 'top'), 400);
    return `<p class="bk-win"><span aria-hidden="true">達</span>目標を達成：${got.map(k => MIS.find(m => m[0] === k)[1]).join('／')}</p>`;
  };
  const draw = (tot, sp) => {
    const f = $('[data-k="fill"]'), y = lv(tot);
    f.setAttribute('y', y); f.setAttribute('height', Math.max(0, 306 - y));
    $('[data-k="sum"]').textContent = yen(tot);
    $('[data-k="purse"]').setAttribute('width', Math.max(0, (NW ? 150 : 130) * sp / BUDGET));
    $('[data-k="pt"]').textContent = MODE[mode].ratio ? (sp > 0 ? `${NW ? '' : '足すお金 '}のこり ${yen(sp)}` : (NW ? 'もうありません' : '足すお金は、もうありません')) : (NW ? '足しません' : 'このやり方では、足しません');
    box.classList.toggle('is-goal', tot >= GOAL);
  };
  const reset = () => { $('[data-k="hint"]').textContent = MODE[mode].hint; $('[data-k="sign"]').textContent = MODE[mode].ratio ? `${MODE[mode].ratio === 1 ? '同じ額' : '2 倍'}を、パン屋さんが足します` : '募金をおねがいします'; $('[data-k="fly"]').innerHTML = ''; $('[data-k="walk"]').innerHTML = ''; draw(0, MODE[mode].ratio ? BUDGET : 0); $('[data-k="cnt"]').textContent = '40 人が、募金箱の前を通ります。'; };

  const coin = (x0, y0, x1, y1, gold, ms) => {
    if (reduce) return;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = `<circle r="${gold ? 8 : 7}" fill="${gold ? 'url(#bk-cn)' : '#c9ccd1'}" stroke="${gold ? '#8a6414' : '#8e9399'}" stroke-width="1.5"/>`;
    $('[data-k="fly"]').appendChild(g);
    const a = g.animate([{ transform: `translate(${x0}px,${y0}px)` }, { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 50}px)`, offset: .5 }, { transform: `translate(${x1}px,${y1}px)` }], { duration: ms, easing: 'ease-in', fill: 'forwards' });
    a.onfinish = () => g.remove();
  };
  const walker = (i, gives) => {
    if (reduce) return;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = `<circle r="13" cy="-13" fill="${COL[i % COL.length]}" stroke="#fff" stroke-width="2.5"/><rect x="-9" y="-2" width="18" height="16" rx="6" fill="${COL[i % COL.length]}" opacity=".75"/>`;
    $('[data-k="walk"]').appendChild(g);
    const a = g.animate([{ transform: 'translate(-20px,318px)' }, { transform: 'translate(245px,318px)', offset: gives ? .45 : .5 }, { transform: 'translate(245px,318px)', offset: gives ? .6 : .5 }, { transform: 'translate(620px,318px)' }], { duration: 1500, fill: 'forwards' });
    a.onfinish = () => g.remove();
  };

  const run = async () => {
    busy = true; box.querySelectorAll('button').forEach(b => { b.disabled = true; });
    reset(); await sleep(200);
    const M = MODE[mode];
    let tot = 0, sp = M.ratio ? BUDGET : 0, n = 0, own = 0, outAt = -1, matched = 0;
    for (let i = 0; i < N; i++) {
      const p = PEOPLE[i], gives = p.r < M.p;
      walker(i, gives);
      if (gives) {
        const m = Math.min(sp, p.a * M.ratio);
        await sleep(460);
        n++; own += p.a; tot += p.a; coin(245, 290, 245, 112, false, 420);
        if (m > 0) { sp -= m; tot += m; matched++; setTimeout(() => coin(470, 240, 255, 112, true, 620), reduce ? 0 : 160); if (sp === 0 && outAt < 0) outAt = i + 1; }
        setTimeout(((t, s2) => () => draw(t, s2))(tot, sp), reduce ? 0 : 420);
        $('[data-k="cnt"]').textContent = `${i + 1} 人め：${yen(p.a)} 入れてくれました${m > 0 ? `。パン屋さんが ${yen(m)} 足します` : M.ratio && sp === 0 && m === 0 ? '。でも、足すお金はもうありません' : ''}`;
        await sleep(120);
      } else { await sleep(110); }
    }
    await sleep(900); draw(tot, sp);
    $('[data-k="cnt"]').textContent = `40 人が通りました。入れてくれたのは ${n} 人。`;
    const reached = tot >= GOAL;
    tried[mode] = { n, own, tot, outAt, matched };
    const ks = []; if (reached) ks.push('goal'); if (mode === 'two') ks.push('two'); if (Object.keys(tried).length === 3) ks.push('all');
    const why = mode === 'none'
      ? `入れてくれたのは 40 人のうち ${n} 人で、${yen(tot)}。目標まで、あと ${yen(GOAL - tot)}。1 人 1 人のやさしさだけでは、届かないこともあります。`
      : mode === 'one'
        ? `「あなたの 100 円が 200 円になる」と聞いて、入れる人が ${n} 人にふえました。みんなが入れたのは ${yen(own)}、パン屋さんが足したのは ${yen(BUDGET - sp)}。でも、パン屋さんのお金は ${outAt} 人めでなくなり、そのあとに入れた人には足されませんでした。`
        : `2 倍にしても、入れる人は ${n} 人で、「同じ額を足す」ときと変わりません。足すお金が早くへって、${outAt} 人めでなくなりました。集まった額も ${yen(tot)} で同じ。足し方を大きくしても、足すお金の上限が同じなら、集まる額は変わりません。`;
    const GAP = { none: ['bk-none', '1 人 1 人の小さな寄付だけでは、目標に届きにくい', 'weak'], one: ['bk-one', '足すお金には上限がある。なくなったあとに入れた人は、足してもらえない'], two: ['bk-two', '足し方を 2 倍にしても、入れる人はふえない。足すお金が早くなくなるだけ'] }[mode];
    $('[data-k="out"]').innerHTML = `<p class="bk-sum2"><span>入れてくれた人<b>${n}<small> / 40 人</small></b></span><span>集まった額<b>${yen(tot)}</b></span><span>目標まで<b class="${reached ? 'is-ok' : ''}">${reached ? '達成' : 'あと ' + yen(GOAL - tot)}</b></span></p><p class="bk-why">${why}${reached ? `図書室に、本が ${Math.floor(tot / 1000)} 冊とどきます（たとえ）。` : ''}</p><p class="bk-gap"><span aria-hidden="true">隙</span><b>すき間</b>${GAP[1]}</p>${win(ks)}`;
    if (window.AZAKEI_NOTE) window.AZAKEI_NOTE(GAP[0]);
    const ms = ['none', 'one', 'two'].filter(m => tried[m]);
    $('[data-k="cmp"]').hidden = false;
    $('[data-k="cmp"]').innerHTML = `<p class="bk-ph">ためした仕組みをくらべる</p><div class="bk-tw"><table><thead><tr><th scope="col">仕組み</th><th scope="col">入れた人</th><th scope="col">みんなが入れた額</th><th scope="col">お店が足した額</th><th scope="col">集まった額</th><th scope="col">足すお金がなくなった</th></tr></thead><tbody>${ms.map(m => `<tr><th scope="row">${MODE[m].nm}</th><td>${tried[m].n} 人</td><td>${yen(tried[m].own)}</td><td>${yen(tried[m].tot - tried[m].own)}</td><td><b>${yen(tried[m].tot)}</b></td><td>${MODE[m].ratio ? (tried[m].outAt > 0 ? tried[m].outAt + ' 人め' : 'なくならない') : '―'}</td></tr>`).join('')}</tbody></table></div>${ms.length === 3 ? '<div class="bk-fact"><p><b>本当の世界では</b>アメリカの経済学者カーランとリストは、ある団体がこれまでに寄付をしたことのある人たちに手紙で寄付を呼びかけるとき、「あなたの寄付に、同じ額を足します」と書いた手紙と、書かない手紙をくらべる大きな実験を行い、2007 年に発表しました。足すと書いた手紙のほうが、寄付する人の割合も、集まる額もふえたと説明されています。</p><p>おもしろいのは、「2 倍を足します」「3 倍を足します」と書いても、「同じ額を足します」以上には効かなかったことです。日本でも、社員の寄付に会社が同じ額を足す「マッチングギフト」という仕組みがあります。</p><p class="bk-small">人数、入れる額、お店、入れやすさのふえ方は、すべてたとえです。</p></div>' : `<p class="bk-small">あと ${3 - ms.length} つの仕組みもためして、くらべてみよう。</p>`}`;
    box.querySelectorAll('button').forEach(b => { b.disabled = false; }); busy = false;
  };

  box.addEventListener('click', e => {
    if (busy) return;
    const m = e.target.closest('[data-m]');
    if (m) { mode = m.dataset.m; box.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b === m))); reset(); return; }
    if (e.target.closest('[data-a="run"]')) run();
  });
  misDraw(); reset();
  window.AZAKEI_BOKIN = { PEOPLE, MODE };
})();
