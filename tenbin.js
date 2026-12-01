/* ================================================================
   tenbin.js — 経済ラボ：お店のバランスシート（貸借対照表・近づいてから読みこむ）
   ・文化祭のジュース屋さん（たとえの会社・金額もたとえ）の 5 つのできごとで、どの箱が動くかを当てる
   ・左（資産）：現金・材料・ミキサー　右（負債と純資産）：借入金・資本金・もうけ（利益）
   ・答えると箱の高さが動き、上の天びんはいつも水平（左の合計 ＝ 右の合計）
   ・最後のバランスシート：資産 9 万円 ＝ 負債 1 万円 ＋ 純資産 8 万円
   ・正解の数が自己ベスト（azakei_tenbin・/ 5）。見た目は tenbin.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-tenbin]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="tenbin.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'tenbin.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_tenbin', SCALE = 120000;
  // 箱：[key, 名前, 側 L/R, 色, 区分]
  const BOX = [['cash', '現金', 'L', '#2f7a52', '資産'], ['stock', '材料', 'L', '#6aa86e', '資産'], ['mach', 'ミキサー', 'L', '#9cc59a', '資産'],
    ['loan', '借入金', 'R', '#c2412e', '負債'], ['cap', '資本金', 'R', '#3567a0', '純資産'], ['prof', 'もうけ（利益）', 'R', '#6d93c4', '純資産']];
  const START = { cash: 50000, stock: 0, mach: 0, loan: 0, cap: 50000, prof: 0 };
  // できごと：[印, 文, 変化, 選択肢 [文…], 正解, 説明]
  const EV = [
    ['借', '銀行から、30,000 円を借りた', { cash: 30000, loan: 30000 }, ['現金がふえ、借入金もふえる', '現金がふえ、資本金がふえる', '現金だけがふえる'], 0, 'お金は入ってきましたが、いつか返す約束のお金です。左の現金がふえ、右の「借入金（負債）」も同じだけふえます。'],
    ['機', 'ジュース用のミキサーを、20,000 円で買った', { cash: -20000, mach: 20000 }, ['現金がへり、資本金もへる', '現金がへり、ミキサーがふえる（右は変わらない）', '現金がへり、借入金がふえる'], 1, '現金がミキサーに形を変えただけ。左の中で入れかわるので、合計も右も変わりません。お金を使っても、損をしたとはかぎらないのです。'],
    ['材', 'くだものなどの材料を、10,000 円で仕入れた', { cash: -10000, stock: 10000 }, ['現金がへり、もうけもへる', '現金がへり、材料がふえる（右は変わらない）', '材料がふえ、借入金がふえる'], 1, 'これも、現金が材料に形を変えただけです。材料はまだ売れていないので、もうけは変わりません。'],
    ['売', '材料を全部使ってジュースをつくり、40,000 円で売った', { cash: 40000, stock: -10000, prof: 30000 }, ['現金がふえ、借入金がふえる', '現金がふえ、資本金がふえる', '現金がふえ、材料がへり、もうけがふえる'], 2, '10,000 円分の材料が、40,000 円の現金に変わりました。差の 30,000 円が「もうけ（利益）」で、右の純資産がふえます。これがお店の目的です。'],
    ['返', '借りたお金のうち、20,000 円を返した', { cash: -20000, loan: -20000 }, ['現金がへり、借入金もへる', '現金がへり、もうけがへる', '現金だけがへる'], 0, '返すと、左の現金と、右の借入金が同じだけへります。もうけがへるわけではありません（利息は、この実験では考えていません）。']
  ];
  const yen = n => `${n.toLocaleString('ja-JP')} 円`;
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  let st = null;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="bsh-intro">
      <div class="bsh-icon" aria-hidden="true"><span class="bsh-pole"></span><span class="bsh-beam"><i></i><i></i></span></div>
      <div><p class="bsh-kicker">左と右は、いつもつりあう</p><h3 class="bsh-h">お店のバランスシート</h3>
      <p class="bsh-p">会社には、持っているもの（<b>資産</b>）を左に、そのお金をどこから集めたか（返す約束の<b>負債</b>と、返さなくてよい<b>純資産</b>）を右に書いた表があります。これが<b>バランスシート（貸借対照表）</b>。文化祭のジュース屋さん（たとえの会社）の 5 つのできごとで、どの箱が動くか当ててみよう。左と右の天びんは、いつもつりあいます。</p>
      <p class="bsh-best">${b ? `自己ベスト <b>${b}</b> / 5` : 'はじめての実験'}</p>
      <button type="button" class="bsh-go" data-a="start">お店をつくる</button></div></div>`;
  };
  const start = () => {
    st = { i: 0, ok: 0, v: { ...START }, done: false };
    const col = side => BOX.filter(b => b[2] === side).map(b => `<div class="bsh-box" data-b="${b[0]}" style="--c:${b[3]}"><span>${b[1]}</span><b data-v="${b[0]}"></b><em data-d="${b[0]}"></em></div>`).join('');
    box.innerHTML = `<div class="bsh-play">
      <div class="bsh-top"><span class="bsh-no" data-k="no">はじまり</span><span class="bsh-sc">正解 <b data-k="sc">0</b></span></div>
      <div class="bsh-sheet">
        <div class="bsh-scale" aria-hidden="true"><span class="bsh-beam2"></span><span class="bsh-tot" data-k="tl"></span><span class="bsh-eq">＝</span><span class="bsh-tot" data-k="tr"></span></div>
        <div class="bsh-side"><p class="bsh-sh">左：資産<small>持っているもの</small></p><div class="bsh-col">${col('L')}</div></div>
        <div class="bsh-side"><p class="bsh-sh">右：負債・純資産<small>お金をどこから集めたか</small></p><div class="bsh-col">${col('R')}</div></div>
      </div>
      <div class="bsh-q" data-k="q"></div>
      <p class="bsh-fb" data-k="fb" aria-live="polite"></p>
      <button type="button" class="bsh-go bsh-next" data-a="next" hidden></button></div>`;
    draw({});
    q('q').innerHTML = `<p class="bsh-ev"><span>始</span>仲間 5 人が 1 万円ずつ出しあって、お店（会社）をつくった。</p><p class="bsh-note">左の現金 50,000 円と、右の資本金 50,000 円。資本金は、仲間が出した「返さなくてよいお金」です。</p>`;
    const nx = box.querySelector('[data-a="next"]'); nx.hidden = false; nx.textContent = '最初のできごとへ';
    st.i = -1; st.done = true;
  };
  const q = s => box.querySelector(`[data-k="${s}"]`);
  const draw = d => {
    BOX.forEach(b => {
      const v = st.v[b[0]], el = box.querySelector(`[data-b="${b[0]}"]`);
      el.style.height = `${Math.max(v / SCALE * 100, 0)}%`;
      el.classList.toggle('is-zero', v === 0);
      box.querySelector(`[data-v="${b[0]}"]`).textContent = yen(v);
      const dm = box.querySelector(`[data-d="${b[0]}"]`), dv = d[b[0]];
      dm.textContent = dv ? `${dv > 0 ? '＋' : '−'}${Math.abs(dv).toLocaleString('ja-JP')}` : '';
      dm.className = dv ? (dv > 0 ? 'is-up' : 'is-down') : '';
      el.classList.toggle('is-moved', !!dv);
    });
    const L = BOX.filter(b => b[2] === 'L').reduce((s, b) => s + st.v[b[0]], 0), R = BOX.filter(b => b[2] === 'R').reduce((s, b) => s + st.v[b[0]], 0);
    q('tl').textContent = yen(L); q('tr').textContent = yen(R);
    const sc = box.querySelector('.bsh-scale'); sc.classList.remove('is-pulse'); void sc.offsetWidth; sc.classList.add('is-pulse');
  };
  const show = () => {
    const e = EV[st.i];
    q('no').textContent = `できごと ${st.i + 1} / 5`;
    q('q').innerHTML = `<p class="bsh-ev"><span>${e[0]}</span>${e[1]}</p><p class="bsh-ask">どの箱が動く？</p><div class="bsh-opts">${e[3].map((t, k) => `<button type="button" data-o="${k}">${t}</button>`).join('')}</div>`;
    q('q').classList.remove('is-in'); void q('q').offsetWidth; q('q').classList.add('is-in');
    q('fb').className = 'bsh-fb'; q('fb').innerHTML = '';
    box.querySelector('[data-a="next"]').hidden = true;
    draw({});
    st.done = false;
  };
  const answer = k => {
    if (!st || st.done) return;
    st.done = true;
    const e = EV[st.i], hit = k === e[4];
    if (hit) st.ok++;
    box.querySelectorAll('[data-o]').forEach((b, j) => { b.disabled = true; if (j === e[4]) b.classList.add('is-ok'); else if (j === k) b.classList.add('is-ng'); });
    Object.entries(e[2]).forEach(([key, dv]) => { st.v[key] += dv; });
    draw(e[2]);
    q('sc').textContent = st.ok;
    q('fb').className = 'bsh-fb ' + (hit ? 'is-ok' : 'is-ng');
    q('fb').innerHTML = `<b>${hit ? '正解' : `正しくは「${e[3][e[4]]}」`}</b>${e[5]}`;
    const nx = box.querySelector('[data-a="next"]'); nx.hidden = false; nx.textContent = st.i + 1 < EV.length ? '次のできごと' : '決算を見る';
  };
  const TITLE = [[5, '会計の名人', '極'], [4, '表が読める人', '良'], [2, '帳簿の見習い', '見'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    const s = st; st = null;
    const prev = getB(), best = s.ok > prev;
    try { if (best) localStorage.setItem(KEY, String(s.ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => s.ok >= x[0]);
    const v = s.v, row = (n, x) => `<tr><th>${n}</th><td>${yen(x)}</td></tr>`;
    box.innerHTML = `<div class="bsh-end">
      <span class="bsh-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="bsh-big"><b>${s.ok}</b> / 5</p>
      <p class="bsh-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / 5</small>` : ''}</p>
      <p class="bsh-l">文化祭のあとの、ジュース屋さんのバランスシート</p>
      <div class="bsh-final">
        <table><caption>資産</caption>${row('現金', v.cash)}${row('材料', v.stock)}${row('ミキサー', v.mach)}<tr class="is-sum"><th>合計</th><td>${yen(v.cash + v.stock + v.mach)}</td></tr></table>
        <table><caption>負債・純資産</caption>${row('借入金（負債）', v.loan)}${row('資本金（純資産）', v.cap)}${row('もうけ（純資産）', v.prof)}<tr class="is-sum"><th>合計</th><td>${yen(v.loan + v.cap + v.prof)}</td></tr></table>
      </div>
      <div class="bsh-sum"><p><b>この表から、わかること</b>はじめの 5 万円が、純資産 8 万円にふえました（もうけ 3 万円）。借入金は のこり 1 万円で、資産の多くを、返さなくてよいお金（純資産）でまかなえています。お金を使っても、ミキサーのように形を変えて左に残るものもあります。ほんものの会社も、毎年このような表をつくって公開しています（<a href="glossary.html#kessan">決算</a>）。<a href="glossary.html#bs">貸借対照表</a>・<a href="glossary.html#equity-debt">自己資本と他人資本</a>（用語辞典）</p></div>
      <button type="button" class="bsh-go" data-a="start">もう一度、お店をつくる</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.bsh-end'), 'tenbin', ti, TITLE.length);
  };
  box.addEventListener('click', e => {
    const o = e.target.closest('[data-o]'); if (o) { answer(+o.dataset.o); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'next' && st && st.done) { st.i++; if (st.i >= EV.length) finish(); else show(); }
  });
  intro();
})();
