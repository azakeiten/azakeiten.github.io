/* ================================================================
   cooling.js — あそび場：その契約、やめられる？（クーリング・オフと 18 歳からの契約・近づいてから読みこむ）
   ・8 つの場面で、クーリング・オフ（決められた期間なら、理由がなくても契約をやめられる制度）ができるかを答える
   ・訪問販売・キャッチセールス・電話勧誘・エステなどの長いコース：8 日間。マルチ商法（連鎖販売取引）：20 日間
   ・ネット通販、店で自分で選んで買ったもの、3,000 円未満の現金での買い物などは対象外
   ・答えると、契約書に「やめられる／やめられない」のハンコが押される
   ・18 歳からは、親の同意なしで契約でき、未成年だからという理由ではやめられなくなる（2022 年 4 月から）
   ・場面はたとえ。こまったら消費者ホットライン 188。自己ベストは azakei_cooling（8 問の正解数）。見た目は cooling.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-cooling]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="cooling.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'cooling.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_cooling';
  // [場面, 印, くわしく, 何日前, できる？, 説明]
  const C = [
    ['家に来た人に、浄水器をすすめられて契約した', '家', '18 万円・3 日前に契約', 3, 1, '家に来て売るのは「訪問販売」。契約書を受け取ってから 8 日間なら、クーリング・オフできます。'],
    ['ネット通販で服を買ったら、イメージとちがった', '網', '6,000 円・2 日前にとどいた', 2, 0, 'ネット通販（通信販売）は、自分で選んで買うので、クーリング・オフの対象外。返品できるかは、お店のルール（返品特約）しだいです。'],
    ['駅前で声をかけられ、近くの事務所で化粧品セットを契約した', '駅', '9 万円・5 日前に契約', 5, 1, '道で声をかけてお店や事務所につれていく「キャッチセールス」も、訪問販売と同じあつかい。8 日間ならクーリング・オフできます。'],
    ['電話で英会話の教材をすすめられて、契約した', '話', '12 万円・6 日前に契約', 6, 1, '電話でさそわれて契約する「電話勧誘販売」も、8 日間ならクーリング・オフできます。'],
    ['デパートの売り場で、自分から選んでスニーカーを買った', '靴', '1 万 5,000 円・1 日前に買った', 1, 0, 'お店に行って、自分で選んで買ったものは、クーリング・オフの対象外です。'],
    ['友だちに「人をさそうと、もうかる」とさそわれ、商品を契約した', '連', '20 万円・15 日前に契約', 15, 1, '人をさそうほど報酬が入る「マルチ商法（連鎖販売取引）」は、期間が長く 20 日間。15 日前なら、まだクーリング・オフできます。'],
    ['家に来た人から、1,500 円の本を、その場で現金で買った', '本', '1,500 円・2 日前に現金で', 2, 0, '訪問販売でも、3,000 円未満をその場で現金で払った買い物は、クーリング・オフの対象外です。'],
    ['エステの 3 か月コースを、お店ですすめられて契約した', '美', '10 万円・5 日前に契約', 5, 1, 'エステや語学教室などの長いコース（期間が 1 か月より長く、金額が 5 万円より高いもの）は、お店で契約しても 8 日間ならクーリング・オフできます。']
  ];
  let Q = [], i = 0, ok = 0, got = [], lock = false;
  const best = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const intro = () => {
    const b = best();
    box.innerHTML = `<div class="co-intro">
      <div class="co-paper is-demo" aria-hidden="true"><b>契約書</b><i></i><i></i><i></i><span class="co-stamp is-ok">取消</span></div>
      <div><p class="co-kicker">18 歳から、ひとりで契約</p><h3 class="co-h">その契約、やめられる？</h3>
      <p class="co-p">18 歳からは、親の同意がなくても契約できます。そのかわり「未成年だから」という理由では、契約をやめられなくなりました。でも、決められた期間なら理由がなくても契約をやめられる<b>クーリング・オフ</b>という制度があります。8 つの場面で、やめられるかどうかを答えよう。場面はたとえです。</p>
      <p class="co-best">${b ? `自己ベスト <b>${b}</b> / 8 問` : 'はじめての挑戦'}</p>
      <button type="button" class="co-go" data-a="start">はじめる</button></div></div>`;
  };
  const show = () => {
    const [t, seal, det] = Q[i]; lock = false;
    box.innerHTML = `<div class="co-top"><ol class="co-dots">${Q.map((q, j) => `<li class="${j < i ? (got[j] ? 'is-ok' : 'is-ng') : j === i ? 'is-now' : ''}"></li>`).join('')}</ol><span>正解 <b>${ok}</b> / ${Q.length}</span></div>
      <div class="co-paper" data-k="paper"><b>契約書</b><span class="co-seal" aria-hidden="true">${seal}</span><p class="co-t">${t}</p><p class="co-d">${det}</p></div>
      <p class="co-ask">クーリング・オフで、この契約をやめられる？</p>
      <div class="co-btns" data-k="btns"><button type="button" class="co-yes" data-v="1">やめられる</button><button type="button" class="co-no" data-v="0">やめられない</button></div>
      <div class="co-rv" data-k="rv" hidden></div>`;
    const p = box.querySelector('[data-k="paper"]'); p.classList.remove('is-in'); void p.offsetWidth; p.classList.add('is-in');
  };
  const answer = v => {
    if (lock) return; lock = true;
    const q = Q[i], hit = v === q[4]; got[i] = hit; if (hit) ok++;
    box.querySelector('[data-k="btns"]').innerHTML = '';
    box.querySelector('[data-k="paper"]').insertAdjacentHTML('beforeend', `<span class="co-stamp ${q[4] ? 'is-ok' : 'is-ng'}" aria-hidden="true">${q[4] ? '取消<br>できる' : '取消<br>できない'}</span>`);
    const rv = box.querySelector('[data-k="rv"]');
    rv.innerHTML = `<p class="co-res ${hit ? 'is-ok' : 'is-ng'}">${hit ? '正解！' : 'ざんねん'}　${q[4] ? 'やめられる' : 'やめられない'}</p><p>${q[5]}</p><button type="button" class="co-go" data-a="next">${i + 1 < Q.length ? '次の場面' : '結果を見る'}</button>`;
    rv.hidden = false;
  };
  const TITLE = [[8, '契約の名人', '極'], [6, 'しっかり者', '良'], [4, '見習い', '見'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    const prev = best(); if (ok > prev) try { localStorage.setItem(KEY, String(ok)); } catch (e) {}
    const ti = TITLE.findIndex(t => ok >= t[0]);
    box.innerHTML = `<div class="co-end">
      <span class="co-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="co-big"><b>${ok}</b> / ${Q.length} 問</p>
      <p class="co-title">${TITLE[ti][1]}${ok > prev && prev ? '<em>自己ベスト更新</em>' : prev && ok <= prev ? `<small>自己ベスト ${prev} 問</small>` : ''}</p>
      <div class="co-table"><p class="co-tl">クーリング・オフの、おもな決まり</p>
        <ul><li><b>8 日間</b><span>訪問販売・キャッチセールス・電話勧誘販売・エステや語学教室などの長いコース</span></li>
        <li><b>20 日間</b><span>マルチ商法（連鎖販売取引）など</span></li>
        <li class="is-no"><b>対象外</b><span>ネット通販・お店で自分で選んで買ったもの・3,000 円未満をその場で現金で払った買い物 など</span></li></ul></div>
      <div class="co-tips">
        <div><span aria-hidden="true">書</span><p><b>やめるときは、書面かメールなどで</b>期間内に、はがきや電子メールなどで「契約をやめます」と伝えます。送ったものの控えをとっておこう。</p></div>
        <div><span aria-hidden="true">話</span><p><b>こまったら、ひとりで悩まない</b>家の人や、消費者ホットライン <b>188</b> に相談を。18 歳からは、自分で契約を守る責任があります。</p></div>
      </div>
      <p class="co-note">場面はたとえです。くわしい条件は、品物や契約の内容によって変わります。<a href="glossary.html#cooling-off">クーリング・オフ</a>・<a href="glossary.html#adult-age">成年年齢（18 歳）</a>（用語辞典）</p>
      <button type="button" class="co-go" data-a="start">もう一度、別の順番で</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.co-end'), 'cooling', ti, TITLE.length);
  };
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-v]'); if (b) { answer(+b.dataset.v); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') { Q = [...C].sort(() => Math.random() - .5); i = 0; ok = 0; got = []; show(); }
    else if (a.dataset.a === 'next') { i++; if (i < Q.length) show(); else finish(); }
  });
  intro();
})();
