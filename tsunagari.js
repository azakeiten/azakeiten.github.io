/* ================================================================
   tsunagari.js — 決め方の図鑑（sekai.html#tsunagari）の「部品でつながる地図」
   ・まん中の輪に、仕組みの部品 10 こ（buhin.js と同じ）。外の輪に、経済ラボ・あそび場の実験と、世界の仕組み（仕組み図鑑 1 冊め・2 冊め）
   ・部品を押すと、その部品を使う実験と世界の仕組みへ線がのび、下の欄に一覧が出る
   ・部品は HTML のボタン（キーボードで選べる）。線と点は飾りの SVG。見た目は sekai.css（tg-）
   ================================================================ */
(function () {
  const box = document.querySelector('[data-tsunagari]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LAB = {
    'sim#jutai': '朝の道路、どうすいてもらう？', 'sim#waku': 'CO2 の枠を売り買いする', 'sim#kisei': '値段を決めてしまうと？', 'sim#warikan': '打ち上げの割り勘、頼みすぎる？',
    'sim#kobai': '購買のパン、どう売る？', 'sim#gyoretsu': '文化祭の行列、どうさばく？', 'sim#touban': 'いやな当番、どう分ける？', 'sim#iinkai': '委員会決め、正直に書くと損をする？',
    'sim#seri': 'せりの会場', 'sim#sekigae': '席がえ、交換したら全員得する？', 'quiz#match': '部活のわりふり、どう決める？',
    'sim#kiriwake': 'ケーキ、どう切ればもめない？', 'sim#gini': '100 人の村の、お金の分け方', 'quiz#wakeru': '1,000 円、どう分ける？',
    'sim#hoken': 'みんなで備える箱', 'sim#ike': 'みんなの池', 'sim#suido': '人がへる町の水道代', 'sim#cf': 'クラウドファンディングで集めよう',
    'sim#bokin': '募金、「同じ額を足します」は効く？', 'sim#jitensha': 'シェアサイクル、なぜ坂の上に自転車がない？', 'sim#kasa': '貸し傘、なぜ消える？',
    'sim#hyouka': 'フリマの★評価、信じていい？', 'sim#gurafu': 'グラフのうそを見破れ', 'sim#receipt': 'レシートの中の税金', 'quiz#lemon': 'フリマのなぞ',
    'sim#tsuuka': 'お祭りの券の工房', 'sim#chiiki': 'めぐる町のお金', 'sim#crypto': '暗号資産とブロックチェーン',
    'sim#shoki': '申しこみ用紙、はじめから○がついていたら？', 'sim#shimekiri': '文化祭の準備、締め切りはいつにする？', 'sim#norikae': '連絡アプリ、みんなで乗りかえられる？'
  };
  /* 世界の仕組み：[名前, リンク]。1 冊め＝sekkeishitsu.html#zukan、2 冊め＝このページのカード */
  const Z1 = 'sekkeishitsu.html#zukan';
  const PARTS = [
    { s: '値', nm: '値段をつける', c: '#c0563a', labs: ['sim#jutai', 'sim#waku', 'sim#kisei', 'sim#warikan'], world: [['シンガポールの道路の料金', '#k-erp'], ['ロンドンの混雑料金', Z1], ['レジ袋の有料化', Z1], ['ごみの有料指定袋', Z1]] },
    { s: '順', nm: '順番とくじ', c: '#2b5f8a', labs: ['sim#kobai', 'sim#gyoretsu', 'sim#touban', 'sim#iinkai'], world: [['裁判員をくじで選ぶ', '#k-saibanin'], ['ニューヨークの高校のふり分け', '#k-nyhs']] },
    { s: '競', nm: '手をあげて値をつける', c: '#8a6414', labs: ['sim#seri', 'sim#touban'], world: [['2 番めの値段で払う入札', '#k-vickrey'], ['携帯電話の電波のオークション', '#k-denpa']] },
    { s: '輪', nm: '交換と組み合わせ', c: '#2f6b3a', labs: ['sim#sekigae', 'sim#iinkai', 'quiz#match'], world: [['腎臓の交換', '#k-jinzo'], ['新人の医師と病院の組み合わせ', '#k-ishi']] },
    { s: '分', nm: '切る人と選ぶ人を分ける', c: '#5b3f8a', labs: ['sim#kiriwake', 'sim#gini', 'quiz#wakeru'], world: [['海の底の区域の分け方', '#k-kaitei']] },
    { s: '合', nm: 'みんなで出し合う', c: '#3f7a7a', labs: ['sim#hoken', 'sim#warikan', 'sim#suido', 'sim#ike', 'sim#cf'], world: [] },
    { s: '足', nm: '足す・ごほうび', c: '#b5432f', labs: ['sim#bokin', 'sim#jitensha', 'sim#kasa', 'sim#cf'], world: [['空き容器のデポジット', Z1], ['ふるさと納税', Z1]] },
    { s: '見', nm: '見える化と評判', c: '#6b5a44', labs: ['sim#hyouka', 'sim#gurafu', 'sim#receipt', 'quiz#lemon'], world: [['便器の中のハエの絵', Z1], ['信号の待ち時間の表示', Z1]] },
    { s: '券', nm: '券やポイントを回す', c: '#a77b16', labs: ['sim#tsuuka', 'sim#chiiki', 'sim#crypto'], world: [] },
    { s: '形', nm: '選ぶ場面の形を変える', c: '#3a6f5c', labs: ['sim#shoki', 'sim#shimekiri', 'sim#norikae'], world: [['年金の自動加入', Z1], ['IC カードの乗車', Z1]] }
  ];
  /* 外の輪の点：部品の順に、はじめて出てきたところへ置く（近い部品の近くにならぶ） */
  const DOTS = [], at = {};
  PARTS.forEach(p => {
    p.labs.forEach(k => { if (at['l' + k] === undefined) { at['l' + k] = DOTS.length; DOTS.push({ t: 'lab', k }); } });
    p.world.forEach(([n]) => { if (at['w' + n] === undefined) { at['w' + n] = DOTS.length; DOTS.push({ t: 'world', k: n }); } });
  });
  const C = 200, R1 = 112, R2 = 176, TAU = Math.PI * 2, rot = -Math.PI / 2;
  const dotPos = i => { const a = rot + TAU * (i + .5) / DOTS.length; return [C + R2 * Math.cos(a), C + R2 * Math.sin(a)]; };
  /* 部品の角度：その部品の点のまん中あたり */
  PARTS.forEach(p => {
    const ids = [...p.labs.map(k => at['l' + k]), ...p.world.map(([n]) => at['w' + n])];
    let x = 0, y = 0; ids.forEach(i => { const a = rot + TAU * (i + .5) / DOTS.length; x += Math.cos(a); y += Math.sin(a); });
    p.a = Math.atan2(y, x); p.ids = ids;
  });
  /* 角度が近すぎる部品は、少しずつ離す */
  const order = PARTS.map((p, i) => i).sort((a, b) => PARTS[a].a - PARTS[b].a);
  for (let pass = 0; pass < 6; pass++) order.forEach((pi, j) => {
    const q = PARTS[order[(j + 1) % order.length]], p = PARTS[pi];
    let d = q.a - p.a; if (d < 0) d += TAU; const min = TAU / PARTS.length * .82;
    if (d < min) { p.a -= (min - d) / 2; q.a += (min - d) / 2; }
  });
  PARTS.forEach(p => { p.x = C + R1 * Math.cos(p.a); p.y = C + R1 * Math.sin(p.a); });

  box.innerHTML = `<div class="tg">
    <div class="tg-map">
      <svg viewBox="0 0 400 400" aria-hidden="true">
        <circle class="tg-ring" cx="${C}" cy="${C}" r="${R2}" /><circle class="tg-ring is-in" cx="${C}" cy="${C}" r="${R1}" />
        <g class="tg-lines"></g>
        <g class="tg-dots">${DOTS.map((d, i) => { const [x, y] = dotPos(i); return `<circle class="tg-dot is-${d.t}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" data-i="${i}" />`; }).join('')}</g>
      </svg>
      <div class="tg-core" aria-hidden="true"><b data-k="cs"></b><small data-k="cn"></small></div>
      <div class="tg-parts" role="group" aria-label="仕組みの部品">${PARTS.map((p, i) => `<button type="button" class="tg-p" data-i="${i}" aria-pressed="false" style="left:${(p.x / 4).toFixed(2)}%;top:${(p.y / 4).toFixed(2)}%;--c:${p.c}" aria-label="${p.nm}">${p.s}</button>`).join('')}</div>
    </div>
    <div class="tg-panel" aria-live="polite" data-k="panel"></div>
  </div>
  <p class="tg-legend"><span><i class="is-lab"></i>経済ラボ・あそび場の実験 ${DOTS.filter(d => d.t === 'lab').length} こ</span><span><i class="is-world"></i>世界の仕組み ${DOTS.filter(d => d.t === 'world').length} こ</span></p>`;
  const $ = q => box.querySelector(q);
  const lines = $('.tg-lines'), dots = [...box.querySelectorAll('.tg-dot')], btns = [...box.querySelectorAll('.tg-p')];
  let cur = -1;
  const pick = (i, quiet) => {
    if (i === cur) return; cur = i;
    const p = PARTS[i];
    btns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    $('.tg').style.setProperty('--tg', p.c);
    lines.innerHTML = p.ids.map((d, k) => { const [x, y] = dotPos(d); const mx = (p.x + x) / 2 + (C - (p.x + x) / 2) * .25, my = (p.y + y) / 2 + (C - (p.y + y) / 2) * .25; return `<path d="M${p.x.toFixed(1)} ${p.y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}" class="is-${DOTS[d].t}" style="animation-delay:${reduce ? 0 : k * 70}ms" pathLength="1" />`; }).join('');
    dots.forEach((d, k) => d.classList.toggle('is-on', p.ids.includes(k)));
    $('[data-k="cs"]').textContent = p.s; $('[data-k="cn"]').textContent = p.nm;
    const core = $('.tg-core'); core.classList.remove('is-pop'); void core.offsetWidth; core.classList.add('is-pop');
    $('[data-k="panel"]').innerHTML = `<p class="tg-ph"><span style="background:${p.c}">${p.s}</span>${p.nm}</p>
      <p class="tg-h">この部品を使う実験<small>${p.labs.length} こ</small></p>
      <ul class="tg-list">${p.labs.map(k => { const [pg, id] = k.split('#'); return `<li><a href="${pg}.html#${id}"><i class="is-lab" aria-hidden="true"></i>${LAB[k]}<small>${pg === 'sim' ? '経済ラボ' : 'あそび場'}</small></a></li>`; }).join('')}</ul>
      <p class="tg-h">世界では<small>${p.world.length} こ</small></p>
      ${p.world.length ? `<ul class="tg-list">${p.world.map(([n, u]) => `<li><a href="${u}"><i class="is-world" aria-hidden="true"></i>${n}<small>${u === Z1 ? '仕組み図鑑' : '決め方の図鑑'}</small></a></li>`).join('')}</ul>` : '<p class="tg-none">まだ、図鑑にのっていません。どんな例があるか、さがしてみよう。</p>'}`;
    if (!quiet) { /* 何もしない：選んだボタンにフォーカスが残る */ }
  };
  box.addEventListener('click', e => { const b = e.target.closest('.tg-p'); if (b) pick(+b.dataset.i); });
  box.addEventListener('keydown', e => {
    const b = e.target.closest('.tg-p'); if (!b) return;
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
    e.preventDefault(); const n = (+b.dataset.i + d + PARTS.length) % PARTS.length; btns[n].focus(); pick(n);
  });
  /* 見えたら、部品が順に灯ってから「値」を選ぶ */
  const start = () => { box.classList.add('is-go'); setTimeout(() => pick(0, true), reduce ? 0 : 900); };
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); start(); } }, { threshold: .25 });
    io.observe(box);
  } else start();
})();
