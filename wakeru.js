/* ================================================================
   wakeru.js — あそび場：1,000 円、どう分ける？（最後通牒ゲーム・公平さと行動経済学・近づいてから読みこむ）
   ・前半：5 人の相手に、1,000 円の分け方を提案する。相手が「受ける」と、その通りに分ける。「断る」と、2 人とも 0 円
   ・相手には、それぞれ「これより少ないなら断る」という気持ち（ひみつ）がある。ひとことをヒントに読む
   ・後半：こんどは自分が提案を受ける側。3 つの提案に「受ける／断る」（正解はない）
   ・経済学の計算では「0 円より多ければ受けるはず」。でも実際の人は、損をしてでも不公平を断ることがある
   ・相手の気持ちはたとえ。自己ベストは azakei_wakeru（前半で手元にのこった合計・円）。見た目は wakeru.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-wakeru]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="wakeru.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'wakeru.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'azakei_wakeru', POT = 1000;
  // [名前, 印, ひとこと（ヒント）, これより少ないなら断る（円）]
  const OPP = [
    ['計算くん', '算', '「1 円でももらえるなら、もらったほうが得だよね」', 0],
    ['おっとりさん', '穏', '「少しくらい少なくても、気にしないよ」', 200],
    ['しっかりさん', '確', '「あまりに少ないのは、ちょっといやかな」', 300],
    ['まじめさん', '真', '「ずるい分け方は、きらいなんだ」', 400],
    ['公平さん', '公', '「半分ずつが、いちばん気持ちいいよね」', 500]
  ];
  const OFFERS = [300, 100, 500];
  const yen = n => `${Math.round(n).toLocaleString()} 円`;
  let st = null;
  const best = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const coins = (give) => `<div class="wk-table" aria-hidden="true"><div class="wk-side is-me">${'<i></i>'.repeat((POT - give) / 100)}</div><div class="wk-side is-you">${'<i></i>'.repeat(give / 100)}</div></div>`;
  const intro = () => {
    const b = best();
    box.innerHTML = `<div class="wk-intro">
      <div class="wk-pile" aria-hidden="true">${'<i></i>'.repeat(10)}</div>
      <div><p class="wk-kicker">行動経済学の有名な実験</p><h3 class="wk-h">1,000 円、どう分ける？</h3>
      <p class="wk-p">あなたは 1,000 円をもらい、となりの人と分けることになりました。分け方を決めるのはあなた。でも相手が<b>「断る」</b>と、<b>2 人とも 0 円</b>になります。5 人の相手に提案して、手元にいくら残せるかな？ 後半は、あなたが提案を受ける側になります。</p>
      <p class="wk-best">${b ? `自己ベスト 手元に <b>${yen(b)}</b>` : 'はじめての挑戦'}</p>
      <button type="button" class="wk-go" data-a="start">分けてみる</button></div></div>`;
  };
  const start = () => { st = { order: [...OPP].sort(() => Math.random() - .5), i: 0, give: 300, kept: 0, log: [], resp: [] }; propose(); };
  const propose = () => {
    const o = st.order[st.i];
    box.innerHTML = `<div class="wk-top"><span>前半 ${st.i + 1} / 5 人目</span><span>手元の合計 <b>${yen(st.kept)}</b></span></div>
      <div class="wk-opp"><span class="wk-face" aria-hidden="true">${o[1]}</span><div><b>${o[0]}</b><p>${o[2]}</p></div></div>
      ${coins(st.give)}
      <div class="wk-labels"><span>あなた <b data-k="me">${yen(POT - st.give)}</b></span><span>${o[0]} <b data-k="you">${yen(st.give)}</b></span></div>
      <input class="wk-range" type="range" min="0" max="1000" step="100" value="${st.give}" aria-label="${o[0]}にわたす金額">
      <button type="button" class="wk-go" data-a="offer">この分け方で提案する</button>
      <div class="wk-rv" data-k="rv" hidden></div>`;
  };
  const offer = () => {
    const o = st.order[st.i], ok = st.give >= o[3], kept = ok ? POT - st.give : 0;
    st.kept += kept; st.log.push({ o, give: st.give, ok, kept });
    const t = box.querySelector('.wk-table'); t.classList.add(ok ? 'is-ok' : 'is-no');
    box.querySelector('.wk-range').disabled = true; box.querySelector('[data-a="offer"]').remove();
    const rv = box.querySelector('[data-k="rv"]');
    rv.innerHTML = `<p class="wk-ans ${ok ? 'is-ok' : 'is-no'}">${o[0]}は ${ok ? '「受ける」' : '「断る」'}</p>
      <p>${ok ? `あなたは ${yen(kept)}、${o[0]}は ${yen(st.give)}。` : `${yen(st.give)} では少なすぎたようです。2 人とも 0 円に。`}${!ok && st.give > 0 ? '' : ''}</p>
      <button type="button" class="wk-go" data-a="next">${st.i + 1 < 5 ? '次の人へ' : '後半へ（こんどは受ける側）'}</button>`;
    rv.hidden = false;
    box.querySelector('.wk-top b').textContent = yen(st.kept);
  };
  const respond = () => {
    const k = st.resp.length, g = OFFERS[k];
    box.innerHTML = `<div class="wk-top"><span>後半 ${k + 1} / 3</span><span>こんどは、あなたが受ける側</span></div>
      <div class="wk-opp is-them"><span class="wk-face" aria-hidden="true">？</span><div><b>知らない人</b><p>「1,000 円のうち、あなたに ${yen(g)} わたすね」</p></div></div>
      ${coins(g).replace('is-me', 'is-them').replace('is-you', 'is-me2')}
      <div class="wk-labels"><span>相手 <b>${yen(POT - g)}</b></span><span>あなた <b>${yen(g)}</b></span></div>
      <div class="wk-two"><button type="button" class="wk-yes" data-r="1">受ける<small>${yen(g)} もらう</small></button><button type="button" class="wk-no" data-r="0">断る<small>2 人とも 0 円</small></button></div>`;
  };
  const TITLE = [[3300, '分け方の名人', '極'], [2800, '気持ちが読める人', '良'], [2000, '分け方の見習い', '見'], [-1, 'これから読める', '初']];
  const finish = () => {
    const prev = best(), isBest = st.kept > prev;
    if (isBest) try { localStorage.setItem(KEY, String(st.kept)); } catch (e) {}
    const ti = TITLE.findIndex(t => st.kept >= t[0]);
    const rej = st.resp.filter(r => !r.ok).length;
    box.innerHTML = `<div class="wk-end">
      <span class="wk-seal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="wk-big"><b>${yen(st.kept)}</b><small>前半で手元にのこった合計（いちばん多くて 3,600 円）</small></p>
      <p class="wk-title">${TITLE[ti][1]}${isBest && prev ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${yen(prev)}</small>` : ''}</p>
      <ul class="wk-log">${st.log.map(l => `<li class="${l.ok ? 'is-ok' : 'is-no'}"><span class="wk-face" aria-hidden="true">${l.o[1]}</span><b>${l.o[0]}</b><span>わたした ${yen(l.give)}</span><em>${l.ok ? '受けた' : '断った'}</em><small>${l.o[3] ? `${yen(l.o[3])} より少ないと断る人` : '0 円でなければ受ける人'}</small></li>`).join('')}</ul>
      <p class="wk-mine">後半、あなたは 3 つのうち <b>${rej}</b> つを断りました。${rej ? '損をしてでも、「この分け方はいやだ」と思ったのですね。' : 'ぜんぶ受けました。経済学の計算どおりの選び方です。'}</p>
      <div class="wk-sum">
        <div><span aria-hidden="true">算</span><p><b>経済学の計算では</b>1 円でももらえれば、0 円よりは得。だから「受ける」はず。それなら、ほとんど自分がもらう分け方がいちばん得になります。</p></div>
        <div><span aria-hidden="true">心</span><p><b>実際の人は</b>多くの実験で、あまりに少ない提案は、損をしてでも断られると言われています。人は「公平さ」も大事にしているのです（行動経済学）。<a href="glossary.html#behavioral">用語辞典へ</a></p></div>
      </div>
      <p class="wk-note">これは「最後通牒ゲーム」とよばれる実験をもとにした遊びです。相手の気持ちは、たとえです。</p>
      <button type="button" class="wk-go" data-a="start">もう一度、分けてみる</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.wk-end'), 'wakeru', ti, TITLE.length);
  };
  box.addEventListener('input', e => {
    if (!e.target.matches('.wk-range')) return;
    st.give = +e.target.value;
    const t = box.querySelector('.wk-table'); t.outerHTML = coins(st.give);
    box.querySelector('[data-k="me"]').textContent = yen(POT - st.give); box.querySelector('[data-k="you"]').textContent = yen(st.give);
  });
  box.addEventListener('click', e => {
    const r = e.target.closest('[data-r]');
    if (r) { const g = OFFERS[st.resp.length], ok = r.dataset.r === '1'; st.resp.push({ g, ok }); box.querySelector('.wk-table').classList.add(ok ? 'is-ok' : 'is-no'); box.querySelectorAll('[data-r]').forEach(b => b.disabled = true); setTimeout(() => { if (st.resp.length < 3) respond(); else finish(); }, reduce ? 100 : 900); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'offer') offer();
    else if (a.dataset.a === 'next') { st.i++; if (st.i < 5) { st.give = 300; propose(); } else respond(); }
  });
  intro();
})();
