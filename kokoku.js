/* ================================================================
   kokoku.js — 経済ラボ：広告をどこに出す？（マーケティング・ターゲット・効き目のうすれ方・近づいてから読みこむ）
   ・新商品の広告費 100 万円（10 万円 × 10）を、テレビ CM・SNS 広告・駅のポスター・チラシに配る。2 つの商品で遊ぶ
   ・1 つ目：高校生向けのフルーツジュース　2 つ目：お年寄り向けの健康茶
   ・広告ごとに、届きやすい人がちがう。同じ広告に出し続けると、届く人のふえ方はだんだん小さくなる（√ でふえる）
   ・届いた人の数（売りたい相手は 1 人分、ほかの人は 0.25 人分）で点数。いちばんよい配り方とくらべる
   ・数字はすべてたとえ。自己ベストは azakei_kokoku（2 つの商品の平均・%）。見た目は kokoku.css（このファイルが読みこむ）
   ================================================================ */
(function () {
  const box = document.querySelector('[data-kokoku]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="kokoku.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'kokoku.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_kokoku', UNITS = 10;
  // [広告, 印, 説明, 若い人への届きやすさ, 大人・お年寄りへの届きやすさ, 色]
  const CH = [
    ['テレビ CM', '映', 'たくさんの人に届く。でも費用が高く、若い人はテレビを見る時間が少なめ', 6, 10, '#3f6fa0'],
    ['SNS 広告', '携', 'スマホを見る若い人に、よく届く', 9, 3, '#c8642c'],
    ['駅のポスター', '駅', '通勤・通学で駅を使う人が見る', 2, 4, '#5c8a3a'],
    ['新聞のチラシ', '紙', '家に届くので、家にいることが多い人がよく見る', 1.5, 7, '#7a4fb0']
  ];
  // [商品, 印, 説明, 売りたい相手（0：若い人 1：大人・お年寄り）]
  const PR = [
    ['高校生向けのフルーツジュース', '果', '部活帰りの高校生に飲んでほしい、新しいジュース', 0],
    ['お年寄り向けの健康茶', '茶', '毎朝の健康が気になる、お年寄りに飲んでほしいお茶', 1]
  ];
  const val = (u, t) => CH.reduce((a, c, k) => a + Math.sqrt(u[k]) * (c[3 + t] + .25 * c[4 - t]), 0);
  // いちばんよい配り方（10 万円 × 10 を、4 つに配るすべての組み合わせから）
  const bestMix = t => { let b = null, bv = -1; for (let a = 0; a <= UNITS; a++) for (let s = 0; a + s <= UNITS; s++) for (let p = 0; a + s + p <= UNITS; p++) { const u = [a, s, p, UNITS - a - s - p], v = val(u, t); if (v > bv) { bv = v; b = u; } } return { u: b, v: bv }; };
  let r = 0, u = [0, 0, 0, 0], scores = [];
  const best = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const left = () => UNITS - u.reduce((a, b) => a + b, 0);
  const intro = () => {
    const b = best();
    box.innerHTML = `<div class="kk2-intro">
      <div class="kk2-tv" aria-hidden="true"><span>新発売</span><i></i></div>
      <div><p class="kk2-kicker">広告費 100 万円</p><h3 class="kk2-h">広告をどこに出す？</h3>
      <p class="kk2-p">新しい商品を売り出すことになりました。広告費は 100 万円（10 万円ずつ 10 回分）。テレビ CM・SNS 広告・駅のポスター・チラシに配ろう。広告によって届きやすい人がちがい、同じ広告に出し続けると<b>届く人のふえ方はだんだん小さく</b>なります。売りたい相手に、いちばん届く組み合わせは？ 数字はすべてたとえです。</p>
      <p class="kk2-best">${b ? `自己ベスト <b>${b}%</b>` : 'はじめての広告担当'}</p>
      <button type="button" class="kk2-go" data-a="start">広告担当になる</button></div></div>`;
  };
  const plan = () => {
    const p = PR[r];
    box.innerHTML = `<div class="kk2-top"><span>${r + 1} / 2 つ目の商品</span><span>のこり <b data-k="left">${left() * 10} 万円</b></span></div>
      <div class="kk2-prod"><span class="kk2-ps" aria-hidden="true">${p[1]}</span><div><b>${p[0]}</b><p>${p[2]}</p><small>売りたい相手：<em>${p[3] ? '大人・お年寄り' : '若い人'}</em></small></div></div>
      <ul class="kk2-chs">${CH.map((c, k) => `<li style="--c:${c[5]}"><span class="kk2-cs" aria-hidden="true">${c[1]}</span><div><b>${c[0]}</b><small>${c[2]}</small><span class="kk2-reach"><span>若い人</span><i style="--w:${c[3] * 10}"></i><span>大人・お年寄り</span><i style="--w:${c[4] * 10}"></i></span></div>
        <div class="kk2-step"><button type="button" data-k="${k}" data-d="-1" aria-label="${c[0]}をへらす"${u[k] <= 0 ? ' disabled' : ''}>−</button><output>${u[k] * 10}<small>万円</small></output><button type="button" data-k="${k}" data-d="1" aria-label="${c[0]}をふやす"${left() <= 0 ? ' disabled' : ''}>＋</button></div></li>`).join('')}</ul>
      <button type="button" class="kk2-go" data-a="run"${left() ? ' disabled' : ''}>${left() ? `あと ${left() * 10} 万円 配ろう` : 'この配り方で広告を出す'}</button>`;
  };
  const run = () => {
    const p = PR[r], t = p[3], v = val(u, t), bm = bestMix(t), sc = Math.round(v / bm.v * 100);
    scores.push(sc);
    // 届いた人を、点の数で見せる（若い人・大人・お年寄りの 2 列）
    const young = CH.reduce((a, c, k) => a + Math.sqrt(u[k]) * c[3], 0), old = CH.reduce((a, c, k) => a + Math.sqrt(u[k]) * c[4], 0);
    const dots = (n, cls, mx) => Array.from({ length: 40 }, (_, k) => `<i class="${k < Math.round(n / mx * 40) ? 'is-on ' + cls : ''}" style="--k:${k}"></i>`).join('');
    const mx = 45;
    box.innerHTML = `<div class="kk2-res">
      <p class="kk2-rh">「${p[0]}」の広告を出しました</p>
      <div class="kk2-crowd"><p><span>若い人${t === 0 ? '（売りたい相手）' : ''}</span><span class="kk2-dots">${dots(young, 'is-y', mx)}</span></p><p><span>大人・お年寄り${t === 1 ? '（売りたい相手）' : ''}</span><span class="kk2-dots">${dots(old, 'is-o', mx)}</span></p></div>
      <div class="kk2-cmp"><div><p class="kk2-cl">あなたの配り方</p>${CH.map((c, k) => `<span style="--c:${c[5]};--w:${u[k] * 10}"><b>${c[1]}</b>${u[k] * 10}</span>`).join('')}</div><div><p class="kk2-cl">いちばんよい配り方</p>${CH.map((c, k) => `<span style="--c:${c[5]};--w:${bm.u[k] * 10}"><b>${c[1]}</b>${bm.u[k] * 10}</span>`).join('')}</div></div>
      <p class="kk2-sc">届き方は、いちばんよい配り方の <b>${sc}%</b></p>
      <p class="kk2-why">${t === 0 ? '若い人には SNS がよく届きます。でも SNS だけに出すと、ふえ方が小さくなる。テレビも少し組み合わせると、ほかの人にも届いて、全体がふえます。' : 'お年寄りには、テレビとチラシがよく届きます。SNS は若い人向け。売りたい相手に合わせて、広告の出し方を変えるのがコツです。'}</p>
      <button type="button" class="kk2-go" data-a="${r === 0 ? 'next' : 'end'}">${r === 0 ? '2 つ目の商品へ' : '結果を見る'}</button></div>`;
  };
  const TITLE = [[97, '名マーケター', '極'], [90, 'たよれる広告担当', '良'], [75, '広告担当の見習い', '見'], [0, 'これからわかる', '初']];
  const finish = () => {
    const avg = Math.round((scores[0] + scores[1]) / 2), prev = best(), isBest = avg > prev;
    if (isBest) try { localStorage.setItem(KEY, String(avg)); } catch (e) {}
    const ti = TITLE.findIndex(t => avg >= t[0]);
    box.innerHTML = `<div class="kk2-end">
      <span class="kk2-seal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="kk2-big"><b>${avg}%</b><small>2 つの商品の平均（ジュース ${scores[0]}%・健康茶 ${scores[1]}%）</small></p>
      <p class="kk2-title">${TITLE[ti][1]}${isBest && prev ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev}%</small>` : ''}</p>
      <div class="kk2-sum">
        <div><span aria-hidden="true">的</span><p><b>だれに売りたいかを決める</b>同じ 100 万円でも、売りたい相手（ターゲット）に合った広告を選ぶと、ずっと多くの人に届きます。<a href="glossary.html#persona">用語辞典へ</a></p></div>
        <div><span aria-hidden="true">減</span><p><b>同じ広告ばかりだと、効き目がうすれる</b>同じ人に何度も届くようになるので、ふえ方はだんだん小さく。いくつかを組み合わせるのが大事です。</p></div>
        <div><span aria-hidden="true">見</span><p><b>見る側として</b>スマホの広告は、あなたに合わせて選ばれていることも（ターゲティング広告）。「なぜこの広告が出たのかな」と考えてみよう。<a href="glossary.html#targeted-ad">用語辞典へ</a></p></div>
      </div>
      <button type="button" class="kk2-go" data-a="start">もう一度、配ってみる</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.kk2-end'), 'kokoku', ti, TITLE.length);
  };
  box.addEventListener('click', e => {
    const d = e.target.closest('[data-d]'); if (d && !d.disabled) { const k = +d.dataset.k, dd = +d.dataset.d; if (dd > 0 && left() <= 0) return; u[k] = Math.max(0, u[k] + dd); plan(); return; }
    const a = e.target.closest('[data-a]'); if (!a || a.disabled) return;
    const v = a.dataset.a;
    if (v === 'start') { r = 0; scores = []; u = [0, 0, 0, 0]; plan(); }
    else if (v === 'run' && !left()) run();
    else if (v === 'next') { r = 1; u = [0, 0, 0, 0]; plan(); }
    else if (v === 'end') finish();
  });
  intro();
})();
