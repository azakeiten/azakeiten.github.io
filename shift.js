/* ================================================================
   shift.js — あそび場：そのニュースで、グラフはどう動く？（需要と供給の線のずれ・近づいてから読みこむ）
   ・ニュースのカードが 1 まいずつ出る（どれも、たとえの話）。動くのは「需要の線」か「供給の線」か、右か左か、4 つから選ぶ
   ・答えると、グラフの線が実際にずれて、交わる点（均衡）が動き、値段が上がるか下がるかが見える
   ・需要の線が右へ → 値段↑・量↑　左へ → 値段↓・量↓　供給の線が右へ → 値段↓・量↑　左へ → 値段↑・量↓
   ・8 問。正解の数が自己ベスト（azakei_shift・/ 8）。見た目は shift.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-shift]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="shift.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'shift.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_shift', N = 8;
  // 選択肢：[線 d/s, 向き +1 右 / -1 左, 名前, くわしく]
  const OPT = [['d', 1, '需要の線が右へ', '買いたい人がふえる'], ['d', -1, '需要の線が左へ', '買いたい人がへる'], ['s', 1, '供給の線が右へ', '売りたい量がふえる'], ['s', -1, '供給の線が左へ', '売りたい量がへる']];
  // [品物, ニュース, 線, 向き, 説明]
  const NEWS = [
    ['アイス', '暑い日が、何日も続いている', 'd', 1, '暑いと、アイスを食べたい人がふえます。同じ値段でも買いたい量がふえるので、需要の線が右へ。'],
    ['キャベツ', '台風で、キャベツの畑が大きな被害を受けた', 's', -1, '畑がやられると、売りに出せるキャベツがへります。供給の線が左へ動き、値段が上がります。'],
    ['パン', '新しい機械で、パンを早く安く焼けるようになった', 's', 1, '同じ手間で多くつくれるので、売りたい量がふえます。供給の線が右へ動き、値段が下がります。'],
    ['お菓子', '人気の人が、テレビでそのお菓子を紹介した', 'd', 1, '「食べてみたい」人がふえるので、需要の線が右へ。お店から品物が消えることも。'],
    ['飲み物', '「体によくない」というニュースが流れた', 'd', -1, '飲みたい人がへるので、需要の線が左へ動き、値段も量も下がります。'],
    ['みかん', '天気にめぐまれて、みかんがたくさんとれた', 's', 1, '豊作で、売りに出すみかんがふえます。供給の線が右へ動き、値段が下がります。'],
    ['パン', '原料の小麦の値段が、上がった', 's', -1, '材料が高くなると、同じ値段では前ほどつくれません。供給の線が左へ動き、値段が上がります。'],
    ['使い捨てカイロ', '冬が終わって、あたたかくなった', 'd', -1, '寒くないと、カイロを使いたい人がへります。需要の線が左へ。'],
    ['古い型のスマホ', '新しい型のスマホが発売された', 'd', -1, 'みんなの目が新しい型に向くので、古い型を買いたい人がへります。需要の線が左へ動き、値下げされます。'],
    ['タピオカの飲み物', '駅前に、同じ店が次々と開いた', 's', 1, '売る店がふえると、売りに出す量がふえます。供給の線が右へ動き、値段の競争が始まります。'],
    ['荷物の配達', 'トラックの運転手が、足りなくなってきた', 's', -1, '運べる量がへるので、配達というサービスの供給の線が左へ。送料が上がりやすくなります。'],
    ['外食', 'みんなの給料が、上がった', 'd', 1, 'お金に余裕ができると、外で食べたい人がふえます。需要の線が右へ。'],
    ['旅行', '連休が、いつもより長くなった', 'd', 1, '出かけたい人がふえるので、需要の線が右へ。ホテルや飛行機の値段が上がりやすくなります。'],
    ['いちご', 'ビニールハウスの暖房に使う燃料が、値上がりした', 's', -1, 'つくるのにお金がかかるようになると、供給の線が左へ動き、値段が上がります。']
  ];
  // グラフ：横が量、縦が値段。D：右下がり、S：右上がり。線を横に DX ずらす
  const K = 160 / 220, DX = 52;
  const eq = (dd, ds) => { const x = 150 + (dd + ds) / 2, y = 120 - (dd - ds) * K / 2; return [x, y]; };
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const graph = () => `<svg class="sh-g" viewBox="0 0 300 236" role="img" aria-label="需要と供給のグラフ">
      <path class="sh-ax" d="M30 14 V216 H292" />
      <text x="34" y="12" class="sh-axl">値段</text><text x="290" y="232" class="sh-axl" text-anchor="end">量</text>
      <g class="sh-old"><line x1="84" y1="72" x2="216" y2="168" /><line x1="84" y1="168" x2="216" y2="72" /></g>
      <g class="sh-line sh-d" data-k="d"><line x1="84" y1="72" x2="216" y2="168" /><text x="220" y="176">需要</text></g>
      <g class="sh-line sh-s" data-k="s"><line x1="84" y1="168" x2="216" y2="72" /><text x="220" y="72">供給</text></g>
      <g class="sh-pt" data-k="pt" style="transform:translate(150px,120px)"><line class="sh-gd" x1="0" y1="0" x2="-120" y2="0" data-k="gx" /><line class="sh-gd" x1="0" y1="0" x2="0" y2="96" data-k="gy" /><circle r="6" /></g>
    </svg>`;
  let st = null;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="sh-intro">
      <div class="sh-demo" aria-hidden="true">${graph()}</div>
      <div><p class="sh-kicker">ニュースを読んで、線を動かす</p><h3 class="sh-h">そのニュースで、グラフはどう動く？</h3>
      <p class="sh-p">値段は、<b>買いたい量（需要）</b>と<b>売りたい量（供給）</b>の 2 本の線が交わるところで決まります。ニュースが起きると、どちらかの線が右か左にずれて、値段が動きます。出てくるニュース（どれも、たとえの話）で、どの線がどちらへ動くか、当ててみよう。全 ${N} 問。</p>
      <p class="sh-best">${b ? `自己ベスト <b>${b}</b> / ${N}` : 'はじめての挑戦'}</p>
      <button type="button" class="sh-go" data-a="start">ニュースを読む</button></div></div>`;
  };
  const start = () => {
    st = { i: 0, ok: 0, lock: false, d: [...NEWS].sort(() => Math.random() - .5).slice(0, N), miss: [] };
    box.innerHTML = `<div class="sh-play">
      <div class="sh-top"><span class="sh-no" data-k="no"></span><span class="sh-dots">${Array.from({ length: N }, () => '<i></i>').join('')}</span><span class="sh-sc">正解 <b data-k="sc">0</b></span></div>
      <div class="sh-main">
        <div class="sh-news" data-k="news"></div>
        <div class="sh-gw">${graph()}<p class="sh-res" data-k="res" aria-live="polite"></p></div>
      </div>
      <div class="sh-opts">${OPT.map((o, k) => `<button type="button" data-o="${k}" class="is-${o[0]}"><span class="sh-arw" aria-hidden="true">${o[1] > 0 ? '→' : '←'}</span><b>${o[2]}</b><small>${o[3]}</small></button>`).join('')}</div>
      <p class="sh-fb" data-k="fb"></p>
      <button type="button" class="sh-next" data-a="next" hidden>次のニュース</button></div>`;
    show();
  };
  const q = s => box.querySelector(`[data-k="${s}"]`);
  const place = (dd, ds) => {
    q('d').style.transform = `translateX(${dd}px)`; q('s').style.transform = `translateX(${ds}px)`;
    const [x, y] = eq(dd, ds); q('pt').style.transform = `translate(${x}px, ${y}px)`;
    q('gx').setAttribute('x2', 30 - x); q('gy').setAttribute('y2', 216 - y);
  };
  const show = () => {
    const n = st.d[st.i];
    q('no').textContent = `${st.i + 1} / ${N}`;
    box.querySelectorAll('.sh-dots i').forEach((d, k) => d.classList.toggle('is-now', k === st.i));
    q('news').innerHTML = `<span class="sh-paper">ニュース</span><b>${n[1]}</b><small>この品物の値段は？ <em>${n[0]}</em></small>`;
    q('news').classList.remove('is-in'); void q('news').offsetWidth; q('news').classList.add('is-in');
    box.querySelector('.sh-g').classList.remove('is-moved');
    place(0, 0);
    q('res').textContent = ''; q('fb').className = 'sh-fb'; q('fb').innerHTML = '';
    box.querySelectorAll('[data-o]').forEach(b => { b.disabled = false; b.classList.remove('is-ok', 'is-ng'); });
    box.querySelector('[data-a="next"]').hidden = true;
    st.lock = false;
  };
  const answer = k => {
    if (!st || st.lock) return;
    st.lock = true;
    const n = st.d[st.i], o = OPT[k], hit = o[0] === n[2] && o[1] === n[3];
    const right = OPT.findIndex(x => x[0] === n[2] && x[1] === n[3]);
    if (hit) st.ok++; else st.miss.push(n);
    box.querySelectorAll('[data-o]').forEach((b, j) => { b.disabled = true; if (j === right) b.classList.add('is-ok'); else if (j === k) b.classList.add('is-ng'); });
    box.querySelectorAll('.sh-dots i')[st.i].classList.add(hit ? 'is-ok' : 'is-ng');
    q('sc').textContent = st.ok;
    const dd = n[2] === 'd' ? n[3] * DX : 0, ds = n[2] === 's' ? n[3] * DX : 0;
    box.querySelector('.sh-g').classList.add('is-moved');
    place(dd, ds);
    const up = n[2] === 'd' ? n[3] > 0 : n[3] < 0, more = n[3] > 0;
    q('res').innerHTML = `<span class="${up ? 'is-up' : 'is-down'}">値段 ${up ? '↑ 上がる' : '↓ 下がる'}</span><span>量 ${more ? '↑ ふえる' : '↓ へる'}</span>`;
    q('fb').className = 'sh-fb ' + (hit ? 'is-ok' : 'is-ng');
    q('fb').innerHTML = `<b>${hit ? '正解' : `正しくは「${OPT[right][2]}」`}</b>${n[4]}`;
    const nx = box.querySelector('[data-a="next"]'); nx.hidden = false; nx.textContent = st.i + 1 < N ? '次のニュース' : '結果を見る';
  };
  const TITLE = [[8, '市場を読む名人', '極'], [6, 'ニュースに強い人', '良'], [4, 'グラフの見習い', '見'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    const s = st; st = null;
    const prev = getB(), best = s.ok > prev;
    try { if (best) localStorage.setItem(KEY, String(s.ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => s.ok >= x[0]);
    box.innerHTML = `<div class="sh-end">
      <span class="sh-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="sh-big"><b>${s.ok}</b> / ${N}</p>
      <p class="sh-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / ${N}</small>` : ''}</p>
      <div class="sh-four">
        <div class="is-d"><p>需要の線が右へ</p><b>値段 ↑　量 ↑</b><small>買いたい人がふえた</small></div>
        <div class="is-d"><p>需要の線が左へ</p><b>値段 ↓　量 ↓</b><small>買いたい人がへった</small></div>
        <div class="is-s"><p>供給の線が右へ</p><b>値段 ↓　量 ↑</b><small>売りたい量がふえた</small></div>
        <div class="is-s"><p>供給の線が左へ</p><b>値段 ↑　量 ↓</b><small>売りたい量がへった</small></div>
      </div>
      ${s.miss.length ? `<p class="sh-l">まちがえたニュース</p><ul class="sh-miss">${s.miss.slice(0, 4).map(n => `<li><b>${n[0]}</b>${n[1]}</li>`).join('')}</ul>` : '<p class="sh-perfect">全問正解！</p>'}
      <div class="sh-sum"><p><b>見分け方</b>まず「買う人の気持ちが変わった？（需要）」か「売る側のつくりやすさが変わった？（供給）」かを考えます。次に、ふえたなら右、へったなら左。値段が上がるのは、需要が右か、供給が左のときです。<a href="glossary.html#supply-demand">需要と供給（用語辞典）</a></p></div>
      <button type="button" class="sh-go" data-a="start">もう一度、読む</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.sh-end'), 'shift', ti, TITLE.length);
  };
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-o]'); if (b) { answer(+b.dataset.o); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'next' && st) { st.i++; if (st.i >= N) finish(); else show(); }
  });
  intro();
})();
