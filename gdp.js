/* ================================================================
   gdp.js — あそび場：それ、GDP に入る？（国内総生産の数え方・近づいてから読みこむ）
   ・できごとのカードが 1 まいずつ出る。「入る」「入らない」を選ぶ
   ・入るカードは「GDP の塔」に 1 段ずつ積み上がる。入らないカードは「数えない」の皿へ
   ・GDP は「国内で」「1 年のあいだに新しく」「つくられた品物やサービス（最後に使われるもの）」の値打ちの合計
     材料（中間の品物）、中古品、株の売り買い、お年玉、家事やボランティアなどは数えない
   ・14 枚から 10 問。正解の数が自己ベスト（azakei_gdp・/ 10）。見た目は gdp.css
   ・最後に、小麦 → 小麦粉 → パン の「付加価値」の図（金額はたとえ）
   ================================================================ */
(function () {
  const box = document.querySelector('[data-gdp]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="gdp.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'gdp.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'azakei_gdp', N = 10;
  // [印, できごと, 入る？, 説明]
  const C = [
    ['麦', 'パン屋さんが、お客さんにパンを売った', 1, 'お客さんが最後に使う品物なので、入ります。'],
    ['粉', 'パン屋さんが、パンの材料の小麦粉を買った', 0, '材料（中間の品物）は入りません。小麦粉の値打ちは、もうパンの値段にふくまれているので、数えると 2 回数えることになります。'],
    ['輪', '去年つくられた自転車を、フリマで売った', 0, '中古品は、つくられた年にもう数えてあるので入りません。'],
    ['家', '新しい家が 1 けん建った', 1, '新しくつくられた建物なので、入ります。'],
    ['食', '家族のために、家で夕ごはんをつくった', 0, '家の中の仕事は、お金のやりとりがないので入りません（大切な仕事ですが、数えられていません）。'],
    ['店', 'レストランで、夕ごはんを食べた', 1, '料理をつくって出す「サービス」も入ります。'],
    ['髪', '美容院で、髪を切ってもらった', 1, '形のないサービスも、GDP に入ります。'],
    ['株', '会社の株を、ネットで買った', 0, '株の持ち主が変わっただけで、新しく何かがつくられたわけではないので入りません。'],
    ['車', '国内の工場でつくった車を、外国に輸出した', 1, '日本の国内でつくったので入ります。買ったのが外国の人でも同じです。'],
    ['服', '日本の会社が、外国の工場で服をつくった', 0, '国内（Domestic）でつくっていないので、日本の GDP には入りません。つくった国の GDP に入ります。'],
    ['館', '市が、新しい図書館を建てた', 1, '国や市がお金を出してつくったものも入ります。'],
    ['玉', 'おじいちゃんから、お年玉をもらった', 0, 'お金が人から人へ移っただけなので入りません。'],
    ['旅', '外国から来た観光客が、日本の旅館に泊まった', 1, '日本の国内で受けたサービスなので入ります。'],
    ['掃', 'ボランティアで、公園をそうじした', 0, 'お金のやりとりがないので入りません。']
  ];
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  let st = null;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="gp-intro">
      <div class="gp-demo" aria-hidden="true"><span>館</span><span>髪</span><span>家</span><span>麦</span><i>GDP</i></div>
      <div><p class="gp-kicker">国の 1 年の成績表</p><h3 class="gp-h">それ、GDP に入る？</h3>
      <p class="gp-p">ニュースでよく聞く <b>GDP（国内総生産）</b>は、国の中で 1 年のあいだに新しくつくられた品物やサービスの値打ちの合計です。でも、数えるものと数えないものがあります。出てくるできごとが GDP に入るか、見分けよう。入るものは、GDP の塔に積み上がります。全 ${N} 問。</p>
      <p class="gp-best">${b ? `自己ベスト <b>${b}</b> / ${N}` : 'はじめての挑戦'}</p>
      <button type="button" class="gp-go" data-a="start">数えはじめる</button></div></div>`;
  };
  const start = () => {
    st = { i: 0, ok: 0, streak: 0, lock: false, d: [...C].sort(() => Math.random() - .5).slice(0, N), miss: [] };
    box.innerHTML = `<div class="gp-play">
      <div class="gp-top"><span class="gp-no" data-k="no"></span><span class="gp-st" data-k="st"></span><span class="gp-sc">正解 <b data-k="sc">0</b></span></div>
      <div class="gp-stage">
        <div class="gp-tower"><div class="gp-blocks" data-k="tw"></div><p>GDP の塔</p></div>
        <div class="gp-mid">
          <div class="gp-card" data-k="card"></div>
          <div class="gp-btns"><button type="button" data-o="1" class="is-in"><b>入る</b><small>塔に積む</small></button><button type="button" data-o="0" class="is-out"><b>入らない</b><small>数えない</small></button></div>
          <p class="gp-fb" data-k="fb" aria-live="polite"></p>
          <button type="button" class="gp-go gp-next" data-a="next" hidden>次へ</button>
        </div>
        <div class="gp-tray"><div class="gp-pile" data-k="tr"></div><p>数えない</p></div>
      </div></div>`;
    show();
  };
  const q = s => box.querySelector(`[data-k="${s}"]`);
  const show = () => {
    const c = st.d[st.i];
    q('no').textContent = `${st.i + 1} / ${N}`;
    const el = q('card');
    el.className = 'gp-card'; el.style.removeProperty('--tx');
    el.innerHTML = `<span class="gp-seal">${c[0]}</span><b>${c[1]}</b>`;
    void el.offsetWidth; el.classList.add('is-in');
    q('fb').className = 'gp-fb'; q('fb').innerHTML = '';
    box.querySelectorAll('[data-o]').forEach(b => { b.disabled = false; b.classList.remove('is-ok', 'is-ng'); });
    box.querySelector('[data-a="next"]').hidden = true;
    st.lock = false;
  };
  const answer = v => {
    if (!st || st.lock) return;
    st.lock = true;
    const c = st.d[st.i], hit = v === c[2];
    if (hit) { st.ok++; st.streak++; } else { st.streak = 0; st.miss.push(c); }
    box.querySelectorAll('[data-o]').forEach(b => { b.disabled = true; const o = +b.dataset.o; if (o === c[2]) b.classList.add('is-ok'); else if (o === v) b.classList.add('is-ng'); });
    q('sc').textContent = st.ok;
    q('st').textContent = st.streak >= 3 ? `${st.streak} 連続` : '';
    const el = q('card');
    el.insertAdjacentHTML("beforeend", `<i class="gp-stamp ${c[2] ? "is-yes" : "is-no"}" aria-hidden="true">${c[2] ? "入る" : "入らない"}</i>`);
    // 正しい行き先に、カードの印を置く（入る → 塔に積む、入らない → 皿に置く）
    setTimeout(() => {
      if (!st) return;
      if (c[2]) q('tw').insertAdjacentHTML('afterbegin', `<span class="${hit ? '' : 'is-miss'}">${c[0]}</span>`);
      else q('tr').insertAdjacentHTML('beforeend', `<span class="${hit ? '' : 'is-miss'}">${c[0]}</span>`);
    }, reduce ? 0 : 380);
    q('fb').className = 'gp-fb ' + (hit ? 'is-ok' : 'is-ng');
    q('fb').innerHTML = `<b>${hit ? '正解' : (c[2] ? 'じつは、入る' : 'じつは、入らない')}</b>${c[3]}`;
    const nx = box.querySelector('[data-a="next"]'); nx.hidden = false; nx.textContent = st.i + 1 < N ? '次のできごと' : '結果を見る';
  };
  const TITLE = [[10, 'GDP の名人', '極'], [8, '統計にくわしい人', '良'], [5, '数え方の見習い', '見'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    const s = st; st = null;
    const prev = getB(), best = s.ok > prev;
    try { if (best) localStorage.setItem(KEY, String(s.ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => s.ok >= x[0]);
    box.innerHTML = `<div class="gp-end">
      <span class="gp-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="gp-big"><b>${s.ok}</b> / ${N}</p>
      <p class="gp-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / ${N}</small>` : ''}</p>
      <div class="gp-rules">
        <div><p>国内で</p><small>外国の工場でつくった物は、その国の GDP</small></div>
        <div><p>1 年のあいだに新しく</p><small>中古品は、つくられた年に数えた</small></div>
        <div><p>最後に使われる物</p><small>材料は、2 回数えないよう入れない</small></div>
        <div><p>お金のやりとりがある</p><small>家事やボランティアは数えていない</small></div>
      </div>
      ${s.miss.length ? `<p class="gp-l">まちがえたできごと</p><ul class="gp-miss">${s.miss.slice(0, 4).map(c => `<li><b>${c[0]}</b>${c[1]}<span>${c[2] ? '入る' : '入らない'}</span></li>`).join('')}</ul>` : '<p class="gp-perfect">全問正解！</p>'}
      <div class="gp-va">
        <p class="gp-vah">材料を数えない理由（金額はたとえ）</p>
        <ol class="gp-chain">
          <li style="--h:25%"><span>麦</span><b>農家</b><small>小麦を 100 円で売る</small><em>＋100</em></li>
          <li style="--h:62.5%"><span>粉</span><b>製粉会社</b><small>小麦粉にして 250 円で売る</small><em>＋150</em></li>
          <li style="--h:100%"><span>パ</span><b>パン屋さん</b><small>パンにして 400 円で売る</small><em>＋150</em></li>
        </ol>
        <p class="gp-vap">売った値段を全部足すと 750 円。でも、小麦の 100 円は小麦粉の値段に、小麦粉の 250 円はパンの値段に、もう入っています。それぞれが新しく足した値打ち（<b>付加価値</b>）は 100 ＋ 150 ＋ 150 ＝ 400 円で、最後のパンの値段と同じ。GDP は、この付加価値の合計です。<a href="glossary.html#gdp">GDP（用語辞典）</a></p>
      </div>
      <button type="button" class="gp-go" data-a="start">もう一度、数える</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.gp-end'), 'gdp', ti, TITLE.length);
  };
  box.addEventListener('click', e => {
    const o = e.target.closest('[data-o]'); if (o) { answer(+o.dataset.o); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'next' && st) { st.i++; if (st.i >= N) finish(); else show(); }
  });
  intro();
})();
