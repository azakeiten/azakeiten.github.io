/* ================================================================
   bpfile.js — マイページ「設計図ファイル」（mypage.html#bpfile・近づいてから読みこむ）
   ・目標をぜんぶ達成した実験の「仕組みの設計図」（labtalk.js がはんこを押す）を、ファイルにならべる
   ・記録は azakei_blueprints（はんこを押した順）。前からある「/ 3」の実験は、azakei_○○ が 3 なら、達成したものとして入れる
   ・このブラウザの中だけ。見た目は bpfile.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-bpfile]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  if (!document.querySelector('link[href^="bpfile.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'bpfile.css?v=' + ver; document.head.appendChild(l); }
  /* [キー, 一文字, 名前, ページ, 目標が 3 つの実験か] */
  const LABS = [
    ['shoki', '初', '申しこみ用紙、はじめから○がついていたら？', 'sim', 1],
    ['norikae', '乗', '連絡アプリ、みんなで乗りかえられる？', 'sim', 1],
    ['shimekiri', '締', '文化祭の準備、締め切りはいつにする？', 'sim', 1],
    ['bokin', '寄', '募金、「同じ額を足します」は効く？', 'sim', 1],
    ['warikan', '勘', '打ち上げの割り勘、頼みすぎる？', 'sim', 1],
    ['sekigae', '席', '席がえ、交換したら全員得する？', 'sim', 1],
    ['touban', '番', 'いやな当番、どう分ける？', 'sim', 1],
    ['kiriwake', '切', 'ケーキ、どう切ればもめない？', 'sim', 1],
    ['hyouka', '評', 'フリマの★評価、信じていい？', 'sim', 1],
    ['jitensha', '輪', 'シェアサイクル、なぜ坂の上に自転車がない？', 'sim', 1],
    ['iinkai', '委', '委員会決め、正直に書くと損をする？', 'sim', 1],
    ['kasa', '傘', '貸し傘、なぜ消える？', 'sim', 1],
    ['gyoretsu', '列', '文化祭の行列、どうさばく？', 'sim', 1],
    ['kobai', '購', '購買のパン、どう売る？', 'sim', 1],
    ['tsuuka', '券', 'お祭りの券の工房', 'sim', 0],
    ['kanzei', '関', '関税のシーソー', 'quiz', 0],
    ['kawa', '川', '川上の工場', 'quiz', 0],
    ['lemon', '檸', 'フリマのなぞ', 'quiz', 0],
    ['loan', '家', '固定か、変動か', 'quiz', 0]
  ];
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  let rec = []; try { rec = JSON.parse(get('azakei_blueprints') || '[]'); } catch (e) {}
  const has = l => rec.includes(l[0]) || (l[4] && +(get('azakei_' + l[0]) || 0) >= 3);
  const got = LABS.filter(has), rest = LABS.filter(l => !has(l));
  const n = got.length;
  const card = (l, on) => `<li class="bf-c${on ? ' is-on' : ''}"><a href="${l[3]}.html#${l[0]}">
      <span class="bf-st" aria-hidden="true">${l[1]}</span>
      <b>${l[2]}</b>
      <small>${on ? '設計図あり' : 'まだ白紙。ためしてみる'}</small></a></li>`;
  box.innerHTML = `<div class="bf">
    <div class="bf-head">
      <p class="bf-eye"><span aria-hidden="true">図</span>設計図ファイル</p>
      <h2 class="bf-title">すき間まで見つけた、<br>仕組みの設計図。</h2>
      <p class="bf-lead">「決め方」の実験で、3 つの目標をぜんぶ達成すると、その仕組みの設計図に、はんこが押されます。すき間まで見つけた仕組みが、ここにたまっていきます。</p>
      <p class="bf-meter"><b>${n}</b><span> / ${LABS.length} 枚</span></p>
      <div class="bf-bar" role="img" aria-label="${LABS.length} 枚のうち ${n} 枚"><i style="width:${Math.round(n / LABS.length * 100)}%"></i></div>
    </div>
    <ul class="bf-grid">${got.map(l => card(l, 1)).join('')}${rest.map(l => card(l, 0)).join('')}</ul>
    <p class="bf-note">記録は、このブラウザの中だけにあります。</p>
  </div>`;
  if (n && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    box.classList.add('is-wait');
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); box.classList.remove('is-wait'); box.classList.add('is-go'); } }, { threshold: .2 });
    io.observe(box);
  }
})();
