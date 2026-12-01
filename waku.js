/* ================================================================
   waku.js — 経済ラボ：CO2 の枠を売り買いする（排出量取引・近づいてから読みこむ・数字はたとえ）
   ・2 つの工場。どちらも今は CO2 を 10 ずつ出している。町のきまりで「2 つ合わせて 10 まで（あと 10 へらす）」
   ・へらすのにかかるお金は、へらす量がふえるほど高くなる。A 工場は 1 つめ 1 万円・2 つめ 2 万円…、B 工場は 3 万円・6 万円…（B は へらしにくい）
   ・つまみで「A がへらす量」を決めると、B は のこりをへらす。2 つの工場の煙・費用の積み木・合計の費用が動く
   ・いちばん安いのは A が 8、B が 2（合計 45 万円）。半分ずつ（5 と 5）なら 60 万円
   ・3 つのミッション。クリアの数が自己ベスト（azakei_waku・/ 3）。見た目は waku.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-waku]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="waku.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'waku.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_waku', NEED = 10, START = 10, MA = 1, MB = 3;
  const cost = (m, k) => m * k * (k + 1) / 2;   // 1 つめ m、2 つめ 2m…の合計
  const total = a => cost(MA, a) + cost(MB, NEED - a);
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const MS = [
    ['half', 'まず、2 つの工場が「半分ずつ（5 ずつ）」へらすと、合計でいくらかかる？ つまみを 5 に合わせよう。'],
    ['min', 'へらす合計は 10 のまま。2 つの工場の分け方を変えて、合計の費用がいちばん安くなるところをさがそう。'],
    ['quiz', 'B 工場は 2 だけへらし、のこり 3 つ分の「出してよい枠」を A 工場から買うことにした。枠 1 つがいくらなら、A も B も得をする？', ['4 万円', '9 万円', '15 万円'], 1]
  ];
  let st = null;
  const factory = (k, name, m) => `<div class="et-fac is-${k}">
      <p class="et-fn">${name}<small>${m === MA ? 'へらしやすい' : 'へらしにくい'}（1 つめ ${m} 万円、2 つめ ${m * 2} 万円…）</small></p>
      <div class="et-scene"><div class="et-smoke" data-k="sm${k}"></div><div class="et-chim"></div><div class="et-bld"><i></i><i></i><i></i></div></div>
      <p class="et-cut">へらす量 <b data-k="cut${k}"></b>　出す量 <b data-k="out${k}"></b></p>
      <div class="et-cost"><div class="et-blocks" data-k="bl${k}"></div><p>費用 <b data-k="c${k}"></b></p></div>
    </div>`;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="et-intro">
      <div class="et-mini" aria-hidden="true"><span class="et-cloud">CO2</span><span class="et-tag">枠</span><span class="et-tag is-2">枠</span></div>
      <div><p class="et-kicker">きまりは同じ、費用は半分以下に？</p><h3 class="et-h">CO2 の枠を売り買いする</h3>
      <p class="et-p">町の 2 つの工場が、CO2 を 10 ずつ出しています。町のきまりは「2 つ合わせて 10 まで」。つまり、あと 10 へらさなければなりません。でも、へらすのにかかるお金は工場によってちがいます。どう分けると、いちばん安く同じだけへらせる？ 出してよい量の<b>枠</b>を売り買いする<b>排出量取引</b>のしくみを、つまみで確かめよう（数字はたとえ）。</p>
      <p class="et-best">${b ? `ミッション <b>${b}</b> / 3 クリア` : 'はじめての実験'}</p>
      <button type="button" class="et-go" data-a="start">工場を見る</button></div></div>`;
  };
  const start = () => {
    st = { m: 0, ok: 0, a: 2, done: false, best: 1e9 };
    box.innerHTML = `<div class="et-play">
      <div class="et-mission" data-k="mis"></div>
      <div class="et-ctl"><label><span>A 工場がへらす量 <b data-k="av"></b>（B 工場は のこりの <b data-k="bv"></b>）</span><input type="range" min="0" max="10" step="1" value="${st.a}" data-k="rng" /></label></div>
      <div class="et-facs">${factory('a', 'A 工場', MA)}${factory('b', 'B 工場', MB)}</div>
      <div class="et-sum"><div class="et-cap"><p>町の CO2</p><div class="et-capbar"><i style="--w:50%"></i><span>きまり：10 まで</span></div><b data-k="em"></b></div><div class="et-tot"><p>2 つの工場の費用の合計</p><b data-k="tot"></b><small data-k="cmp"></small></div></div>
      <div class="et-ans" data-k="ans"></div>
      <p class="et-fb" data-k="fb" aria-live="polite"></p>
      <button type="button" class="et-go et-next" data-a="next" hidden>次のミッション</button></div>`;
    mission(); draw();
  };
  const q = s => box.querySelector(`[data-k="${s}"]`);
  const draw = () => {
    const a = st.a, b = NEED - a, t = total(a);
    q('av').textContent = a; q('bv').textContent = b;
    [['a', a, MA], ['b', b, MB]].forEach(([k, cut, m]) => {
      q('cut' + k).textContent = cut; q('out' + k).textContent = START - cut;
      q('sm' + k).innerHTML = Array.from({ length: START - cut }, (_, i) => `<i style="--i:${i}"></i>`).join('');
      q('bl' + k).innerHTML = Array.from({ length: cut }, (_, i) => `<i style="--h:${(m * (i + 1) / 30 * 100).toFixed(1)}%" title="${i + 1} つめ ${m * (i + 1)} 万円"><span>${m * (i + 1)}</span></i>`).join('');
      q('c' + k).textContent = `${cost(m, cut)} 万円`;
    });
    q('em').textContent = `${START * 2 - NEED} ／ 10`;
    q('tot').textContent = `${t} 万円`;
    q('cmp').textContent = t === 45 ? 'いちばん安い！' : `いちばん安いときより ${t - 45} 万円高い`;
    q('tot').className = t === 45 ? 'is-best' : '';
    const m = MS[st.m];
    if (!st.done && m[0] === 'half' && a === 5) clear(true, '半分ずつだと、A 工場は 15 万円、B 工場は 45 万円。合計 60 万円です。B 工場は、へらすたびに費用がどんどん高くなっています。');
    if (!st.done && m[0] === 'min' && t === 45) clear(true, 'A 工場が 8、B 工場が 2 へらすと合計 45 万円。半分ずつより 15 万円安く、町の CO2 は同じ 10 です。へらしやすい工場が多めにへらすのが、いちばん安い方法。このとき、最後の 1 つをへらす費用（A は 8 万円、B は 6 万円）が近くなっています。');
  };
  const mission = () => {
    const m = MS[st.m];
    st.done = false;
    q('mis').innerHTML = `<span class="et-mno">ミッション ${st.m + 1} / 3</span><b>${m[1]}</b>`;
    q('mis').classList.remove('is-in'); void q('mis').offsetWidth; q('mis').classList.add('is-in');
    q('ans').innerHTML = m[2] ? m[2].map((t, k) => `<button type="button" data-o="${k}">${t}</button>`).join('') : '';
    q('fb').className = 'et-fb'; q('fb').innerHTML = m[2] ? 'ヒント：A 工場が 6・7・8 つめをへらす費用は、6 ＋ 7 ＋ 8 ＝ 21 万円。B 工場が 3・4・5 つめをへらさずにすむと、9 ＋ 12 ＋ 15 ＝ 36 万円うく。' : 'つまみを動かしてみよう。';
    if (m[0] === 'quiz') { st.a = 8; q('rng').value = 8; }
    box.querySelector('[data-a="next"]').hidden = true;
  };
  const clear = (ok, text) => {
    st.done = true; if (ok) st.ok++;
    q('fb').className = 'et-fb ' + (ok ? 'is-ok' : 'is-ng');
    q('fb').innerHTML = `<b>${ok ? 'クリア！' : 'ざんねん'}</b>${text}`;
    const nx = box.querySelector('[data-a="next"]'); nx.hidden = false; nx.textContent = st.m + 1 < MS.length ? '次のミッション' : '結果を見る';
  };
  const TITLE = [[3, '取引のしくみ博士', '極'], [2, '枠が読める人', '良'], [1, '工場の見習い', '見'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    const s = st; st = null;
    const prev = getB(), best = s.ok > prev;
    try { if (best) localStorage.setItem(KEY, String(s.ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => s.ok >= x[0]);
    box.innerHTML = `<div class="et-end">
      <span class="et-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="et-big"><b>${s.ok}</b> / 3 クリア</p>
      <p class="et-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / 3</small>` : ''}</p>
      <div class="et-trade">
        <div><p>A 工場</p><b>＋6 万円</b><small>3 つ多くへらす費用 21 万円。枠 3 つを 9 万円ずつで売って 27 万円</small></div>
        <span aria-hidden="true">枠 3 つ ⇄ 27 万円</span>
        <div><p>B 工場</p><b>＋9 万円</b><small>へらさずにすむ費用 36 万円。枠を買うのに 27 万円</small></div>
      </div>
      <div class="et-three">
        <div><p>きまりは同じ</p><small>町全体で出す量は、取引をしても 10 のまま</small></div>
        <div><p>費用は安くなる</p><small>へらしやすいところが多くへらすので、町全体の費用が少なくてすむ</small></div>
        <div><p>枠に値段がつく</p><small>枠の値段が、「CO2 を出すと高くつく」という合図になり、へらす工夫が進む</small></div>
      </div>
      <div class="et-sumtext"><p><b>じっさいには</b>CO2 を出す量に枠をもうけて売り買いする「排出量取引」や、出す量に合わせて税をかける「炭素税」は、CO2 に値段をつける方法（カーボンプライシング）として、いくつもの国や地域で使われています。枠の量をどう決めるか、だれに配るかなど、話し合うことも多いしくみです。<a href="glossary.html#carbon-pricing">カーボンプライシング（用語辞典）</a>・<a href="quiz.html#kawa">川上の工場</a></p></div>
      <button type="button" class="et-go" data-a="start">もう一度、工場を見る</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.et-end'), 'waku', ti, TITLE.length);
  };
  box.addEventListener('input', e => { if (e.target.matches('[data-k="rng"]') && st) { st.a = +e.target.value; draw(); } });
  box.addEventListener('click', e => {
    const o = e.target.closest('[data-o]');
    if (o && st && !st.done) { const m = MS[st.m], k = +o.dataset.o; box.querySelectorAll('[data-o]').forEach((b, j) => { b.disabled = true; if (j === m[3]) b.classList.add('is-ok'); else if (j === k) b.classList.add('is-ng'); }); clear(k === m[3], '9 万円なら、A 工場は 3 つ売って 27 万円。多くへらす費用 21 万円をこえるので 6 万円の得。B 工場は 27 万円はらっても、へらす費用 36 万円より 9 万円安い。4 万円では A 工場が損をし、15 万円では B 工場が損をします。枠の値段は、そのあいだで決まります。'); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'next' && st && st.done) { st.m++; if (st.m >= MS.length) finish(); else { mission(); draw(); } }
  });
  intro();
})();
