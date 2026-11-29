/* ================================================================
   choco.js — あそび場：100 円のチョコ、だれがいくら？（世界とのつながり・フェアトレード・近づいてから読みこむ）
   ・100 円の板チョコの代金が、カカオ農家・運ぶ／すりつぶす会社・チョコ会社・お店に、どう分かれるかを予想する
   ・「＋5／−5」で 100 円を配り終えたら答え合わせ。板チョコが 4 つにわれて、予想とくらべる
   ・答えの分け方は、海外の調査（カカオの値段の内訳）をもとにした、おおよそのたとえ：農家 約 7・運ぶ／すりつぶす 約 14・チョコ会社 約 35・お店 約 44
   ・最後にフェアトレード（農家に、決まった値段以上を払うしくみ）を紹介する
   ・自己ベストは azakei_choco（ぴったり度・点）。見た目は choco.css（このファイルが読みこむ）
   ================================================================ */
(function () {
  const box = document.querySelector('[data-choco]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="choco.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'choco.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_choco';
  // [だれ, 印, 説明, 答え（円・おおよそ）, 色]
  const P = [
    ['カカオ農家', '農', '西アフリカなどで、カカオの実を育ててとる', 7, '#5c8a3a'],
    ['運ぶ・すりつぶす会社', '船', '豆を集めて船で運び、すりつぶしてチョコのもとにする', 14, '#3f7a9a'],
    ['チョコ会社', '工', '材料をまぜて板チョコにし、広告を出して売りこむ', 35, '#8a4f2a'],
    ['お店', '店', 'スーパーやコンビニで、棚にならべて売る', 44, '#b5432f']
  ];
  let v = [25, 25, 25, 25];
  const best = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const bar = (vals, cls) => `<div class="ch-bar ${cls || ''}">${P.map((p, k) => `<span class="ch-pc" style="--w:${vals[k]};--c:${p[4]};--k:${k}"><b>${vals[k]}</b></span>`).join('')}</div>`;
  const intro = () => {
    const b = best();
    box.innerHTML = `<div class="ch-intro">
      <div class="ch-choco" aria-hidden="true">${'<i></i>'.repeat(8)}<b>100<small>円</small></b></div>
      <div><p class="ch-kicker">世界とのつながり</p><h3 class="ch-h">100 円のチョコ、だれがいくら？</h3>
      <p class="ch-p">コンビニで 100 円の板チョコを買うと、そのお金は、遠い国のカカオ農家から、船で運ぶ会社、チョコ会社、お店まで分かれていきます。<b>だれが、いくら受け取っている？</b> 100 円を 4 つに配って予想しよう。答えは、海外の調査をもとにした、おおよその分け方です。</p>
      <p class="ch-best">${b ? `自己ベスト ぴったり度 <b>${b}</b> 点` : 'はじめての予想'}</p>
      <button type="button" class="ch-go" data-a="start">予想する</button></div></div>`;
  };
  const left = () => 100 - v.reduce((a, b) => a + b, 0);
  const draw = () => {
    box.innerHTML = `<p class="ch-ask">100 円を 4 つに配ろう（5 円ずつ）</p>
      ${bar(v, 'is-guess')}
      <ul class="ch-list">${P.map((p, k) => `<li style="--c:${p[4]}"><span class="ch-seal" aria-hidden="true">${p[1]}</span><div><b>${p[0]}</b><small>${p[2]}</small></div>
        <div class="ch-step"><button type="button" data-k="${k}" data-d="-5" aria-label="${p[0]}を 5 円へらす"${v[k] <= 0 ? ' disabled' : ''}>−</button><output>${v[k]}<small>円</small></output><button type="button" data-k="${k}" data-d="5" aria-label="${p[0]}を 5 円ふやす"${left() <= 0 ? ' disabled' : ''}>＋</button></div></li>`).join('')}</ul>
      <p class="ch-left ${left() ? '' : 'is-zero'}">${left() ? `あと <b>${left()}</b> 円 配れます` : '100 円、ぜんぶ配りました'}</p>
      <button type="button" class="ch-go" data-a="check"${left() ? ' disabled' : ''}>答え合わせ</button>`;
  };
  const check = () => {
    const ans = P.map(p => p[3]), diff = v.reduce((a, x, k) => a + Math.abs(x - ans[k]), 0), score = Math.max(0, 100 - diff);
    const prev = best(), isBest = score > prev;
    if (isBest) try { localStorage.setItem(KEY, String(score)); } catch (e) {}
    const ti = score >= 85 ? 0 : score >= 65 ? 1 : score >= 45 ? 2 : 3;
    const T = [['世界のお金の名探偵', '極'], ['よく見えている', '良'], ['なかなかの予想', '見'], ['これから見えてくる', '初']];
    const far = P.map((p, k) => ({ p, d: v[k] - ans[k] })).sort((a, b) => Math.abs(b.d) - Math.abs(a.d))[0];
    box.innerHTML = `<div class="ch-res">
      <p class="ch-rl">あなたの予想</p>${bar(v, 'is-guess')}
      <p class="ch-rl">ある調査をもとにした、おおよその分け方</p>${bar(ans, 'is-ans is-break')}
      <ul class="ch-cmp">${P.map((p, k) => `<li style="--c:${p[4]}"><span class="ch-seal" aria-hidden="true">${p[1]}</span><b>${p[0]}</b><span>予想 ${v[k]} 円</span><strong>約 ${ans[k]} 円</strong></li>`).join('')}</ul>
      <div class="ch-score"><span class="ch-sseal" aria-hidden="true">${T[ti][1]}</span><p><b>ぴったり度 ${score} 点</b>${T[ti][0]}${isBest && prev ? '<em>自己ベスト更新</em>' : prev && !isBest ? `<small>自己ベスト ${prev} 点</small>` : ''}</p></div>
      ${Math.abs(far.d) >= 10 ? `<p class="ch-tip">いちばん大きくずれたのは「${far.p[0]}」（予想が ${Math.abs(far.d)} 円${far.d > 0 ? '多い' : '少ない'}）。</p>` : ''}
      <div class="ch-fact"><p><b>カカオ農家は、100 円のうち約 7 円。</b>チョコの材料を育てている人たちの多くは、とても少ない収入でくらしていて、子どもが学校に行けず働く問題も知られています。いっぽう、商品を作って広告を出す会社や、棚にならべて売るお店は、それぞれ大きな役割とお金がかかっています。</p></div>
      <div class="ch-fair"><span aria-hidden="true">公</span><p><b>フェアトレード</b>農家に、決まった値段以上を払い、地域の学校や井戸などに使うお金も上乗せするしくみ。マークのついたチョコは少し高いけれど、そのぶん農家に届くお金がふえます。買うものを選ぶことも、世界とのつながりです。</p></div>
      <p class="ch-note">分け方は、海外の調査（カカオの値段の内訳）をもとにした、おおよそのたとえです。商品や年によって変わります。</p>
      <button type="button" class="ch-go" data-a="start">もう一度予想する</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.ch-res'), 'choco', ['top', 'mid', 'mid', 'low'][ti]);
  };
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-d]');
    if (b) { const k = +b.dataset.k, d = +b.dataset.d; if (d > 0 && left() <= 0) return; v[k] = Math.max(0, v[k] + d); draw(); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') { v = [25, 25, 25, 25]; draw(); }
    else if (a.dataset.a === 'check' && !left()) check();
  });
  intro();
})();
