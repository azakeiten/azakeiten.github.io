/* ================================================================
   otoku.js — あそび場：どっちがおトク？（値引き・ポイント還元・まとめ買いの計算・近づいてから読みこむ・値段はたとえ）
   ・2 つの売り方（A・B）をくらべて、A／B／同じ を選ぶ。答えると、はらう金額（実質）を棒でくらべる
   ・ポイントは「次の買い物で 1 ポイント ＝ 1 円で使える」として計算（使えば、の話）
   ・8 問。正解の数が自己ベスト（azakei_otoku・/ 8）。見た目は otoku.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-otoku]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="otoku.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'otoku.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_otoku';
  // [場面, A, B, 正解 0=A 1=B 2=同じ, A の実質, B の実質, 単位, 説明]
  const Q = [
    ['1,000 円のヘッドホン', '20% 引き', '20% ポイント還元', 0, 800, 833, '円', 'A は 800 円。B は 1,000 円はらって 200 ポイント。1,200 円分のものを 1,000 円で買ったことになり、1 円あたりでは約 833 円の買い物と同じ。ポイントは、使わなければ 0 円です。'],
    ['1,000 円の服', '10% 引きのあと、さらに 10% 引き', '20% 引き', 1, 810, 800, '円', 'A は 1,000 → 900 → 810 円。2 回目の 10% は、もう下がった 900 円の 10%（90 円）なので、合わせても 19% 引きです。'],
    ['1 個 500 円のお菓子を 2 個', '2 個目は半額', '全部 25% 引き', 2, 750, 750, '円', 'A は 500 ＋ 250 ＝ 750 円。B は 1,000 円の 25% 引きで 750 円。同じです。ただし A は 2 個買ったときだけ。'],
    ['ノート', '定価 1,000 円の 30% 引き', '定価 900 円の 20% 引き', 0, 700, 720, '円', 'A は 700 円、B は 720 円。「何 % 引き」だけでなく、もとの値段も見よう。'],
    ['ジュース', '1 本 120 円', '6 本入り 660 円', 1, 120, 110, '円（1 本）', 'B は 1 本あたり 110 円。ただし 6 本ぜんぶ飲みきるならの話です。'],
    ['動画のサブスク（1 年使う）', '月 980 円', '年 9,800 円', 1, 11760, 9800, '円（1 年）', 'A は 980 × 12 ＝ 11,760 円。1 年使うと決まっているなら B。途中でやめるかもしれないなら、月ごとのほうが安心なことも。'],
    ['500 円のペン', '100 円引き', '15% 引き', 0, 400, 425, '円', 'A は 400 円（20% 引きと同じ）。B は 75 円引きで 425 円。金額と % は、もとの値段で比べられます。'],
    ['2,000 円の本', '3 割引き', '30% 引き', 2, 1400, 1400, '円', '「3 割」は 30%。言い方がちがうだけで、同じ 1,400 円です。']
  ];
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const yen = (n, u) => `${n.toLocaleString('ja-JP')} ${u}`;
  let st = null;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="ot-intro">
      <div class="ot-tags" aria-hidden="true"><span class="is-a">20%<small>引き</small></span><em>VS</em><span class="is-b">20%<small>還元</small></span></div>
      <div><p class="ot-kicker">「おトク」の見分け方</p><h3 class="ot-h">どっちがおトク？</h3>
      <p class="ot-p">「20% 引き」と「20% ポイント還元」は、同じ？ 「10% 引きのあと、さらに 10% 引き」は、20% 引き？ お店でよく見る 2 つの売り方をくらべて、本当に安いほうを選ぼう（値段はたとえ。ポイントは、次の買い物で 1 ポイント ＝ 1 円として使える場合で計算）。全 ${Q.length} 問。</p>
      <p class="ot-best">${b ? `自己ベスト <b>${b}</b> / ${Q.length}` : 'はじめての挑戦'}</p>
      <button type="button" class="ot-go" data-a="start">お店に入る</button></div></div>`;
  };
  const start = () => { st = { i: 0, ok: 0 }; show(); };
  const q = s => box.querySelector(`[data-k="${s}"]`);
  const show = () => {
    const x = Q[st.i];
    box.innerHTML = `<div class="ot-play">
      <div class="ot-top"><span>${st.i + 1} / ${Q.length}</span><span class="ot-dots">${Q.map((_, k) => `<i class="${k < st.i ? 'is-done' : k === st.i ? 'is-now' : ''}"></i>`).join('')}</span><span class="ot-sc">正解 <b>${st.ok}</b></span></div>
      <p class="ot-item">${x[0]}</p>
      <div class="ot-vs">
        <button type="button" data-o="0" class="ot-card is-a"><span class="ot-l">A</span><b>${x[1]}</b><span class="ot-paid" data-k="pa"></span></button>
        <span class="ot-mid">VS</span>
        <button type="button" data-o="1" class="ot-card is-b"><span class="ot-l">B</span><b>${x[2]}</b><span class="ot-paid" data-k="pb"></span></button>
      </div>
      <button type="button" data-o="2" class="ot-same">どちらも同じ</button>
      <div class="ot-bars" data-k="bars" hidden></div>
      <p class="ot-fb" data-k="fb" aria-live="polite"></p>
      <button type="button" class="ot-go ot-next" data-a="next" hidden>${st.i + 1 < Q.length ? '次の売り場へ' : '結果を見る'}</button></div>`;
  };
  const answer = k => {
    const x = Q[st.i], hit = k === x[3]; if (hit) st.ok++;
    box.querySelectorAll('[data-o]').forEach(b => { b.disabled = true; const o = +b.dataset.o; if (o === x[3]) b.classList.add('is-ok'); else if (o === k) b.classList.add('is-ng'); });
    const mx = Math.max(x[4], x[5]);
    q('bars').hidden = false;
    q('bars').innerHTML = [['A', x[4], 'is-a'], ['B', x[5], 'is-b']].map(([l, v, c]) => `<div class="ot-bar ${c}${v === Math.min(x[4], x[5]) ? ' is-low' : ''}"><span>${l}</span><i style="--w:${(v / mx * 100).toFixed(1)}%"></i><b>${yen(v, x[6])}</b></div>`).join('');
    q('fb').className = 'ot-fb ' + (hit ? 'is-ok' : 'is-ng');
    q('fb').innerHTML = `<b>${hit ? '正解' : `答えは「${['A', 'B', '同じ'][x[3]]}」`}</b>${x[7]}`;
    box.querySelector('[data-a="next"]').hidden = false;
  };
  const TITLE = [[8, 'おトク見ぬき名人', '極'], [6, 'かしこい買い物上手', '良'], [4, '計算の見習い', '見'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    const s = st; st = null;
    const prev = getB(), best = s.ok > prev;
    try { if (best) localStorage.setItem(KEY, String(s.ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => s.ok >= x[0]);
    box.innerHTML = `<div class="ot-end">
      <span class="ot-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="ot-big"><b>${s.ok}</b> / ${Q.length}</p>
      <p class="ot-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / ${Q.length}</small>` : ''}</p>
      <div class="ot-tips">
        <div><p>ポイントは「使えば」</p><small>20% 還元は、使いきって約 17% 引きと同じ。使わなければ 0 円</small></div>
        <div><p>% は、何の %？</p><small>2 回目の値引きは、下がった値段にかかる。もとの値段もくらべよう</small></div>
        <div><p>まとめ買いは使いきれる？</p><small>1 個あたりが安くても、あまらせたら損。サブスクは使う期間で考える</small></div>
      </div>
      <div class="ot-sum"><p><b>「安い」と「おトク」はちがう</b>いちばん大切なのは、本当にほしいものを、必要な分だけ買うこと。いらないものは、何 % 引きでもおトクではありません。<a href="quiz.html#nefuda">値札のマジック</a>・<a href="glossary.html#point-reward">ポイント還元（用語辞典）</a></p></div>
      <button type="button" class="ot-go" data-a="start">もう一度、買い物する</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.ot-end'), 'otoku', ti, TITLE.length);
  };
  box.addEventListener('click', e => {
    const o = e.target.closest('[data-o]'); if (o && st && !o.disabled) { answer(+o.dataset.o); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'next' && st) { st.i++; if (st.i >= Q.length) finish(); else show(); }
  });
  intro();
})();
