/* ================================================================
   sukimanote.js — マイページ「すき間ノート」（mypage.html#sukimanote・近づいてから読みこむ）
   ・経済ラボの実験で見つけた「すき間」（仕組みの弱いところ）を 1 冊に集める
   ・記録するのは asobimap.js の window.AZAKEI_NOTE（localStorage の azakei_sukima_note）
   ・まだ見つけていないすき間は「？？？」と、見つけ方のヒントだけを出す。すき間を種類で数えると、仕組みづくりの注意点が見えてくる
   ・見た目は sukimanote.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-sukimanote]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  if (!document.querySelector('link[href^="sukimanote.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'sukimanote.css?v=' + ver; document.head.appendChild(l); }

  /* すき間の種類 */
  const TAG = {
    cost: ['お金や手間がかかる', '仕組みを動かす人やお金が、どこかで必要になる'],
    weak: ['立場の弱い人が困る', '持っていない人、うっかりした人、新しく来た人ほど損をする'],
    cheat: ['ずるができる', 'ルールを決める側や、ルールのすき間を知っている人が得をする'],
    hide: ['本音がかくれる', '言うと損をするので、本当のことが表に出てこない'],
    weakfx: ['効き目が弱い・不満が残る', '大きな流れは変わらず、もやもやが残る']
  };
  /* 実験ごとのすき間：[id, 見出し, 説明, 種類] */
  const LABS = [
    { s: '傘', nm: '貸し傘、なぜ消える？', href: 'sim.html#kasa', how: 'しかけを 1 つずつ選んでみよう', list: [
      ['kasa-gohobi', '100 円あずかる', 'その日 100 円を持っていない人は、借りられずにぬれて帰る。お金を預かる係も必要。', 'weak'],
      ['kasa-bassoku', '返さないと次は借りられない', 'うっかりした人ほど、次の雨の日に困る。記録をつける手間もかかる。', 'weak'],
      ['kasa-mieru', '残りの本数を見える化', '効き目はおだやか。札を書きかえる人がいないと、すぐ古い数字になる。', 'weakfx'],
      ['kasa-kantan', '各階に返却箱', '箱から傘立てへ運ぶ係が必要。運ぶのがおくれると、傘はあるのに借りられない。', 'cost']] },
    { s: '輪', nm: 'シェアサイクル、なぜ坂の上に自転車がない？', href: 'sim.html#jitensha', how: 'しかけを 1 つずつ選んでみよう', list: [
      ['jitensha-gohobi', '坂の上に返すとポイント', 'ポイントのぶん、お金がかかる。坂がきつい人や小さい子は、ポイントがあっても上れない。', 'cost'],
      ['jitensha-bassoku', '坂の下は追加料金', '坂の下に住む人や駅を使う人ほど損をする。いちばん使いたい場所が、いちばん高くなる。', 'weak'],
      ['jitensha-mieru', 'アプリで台数を見せる', '自転車が下にたまる流れそのものは変わらない。となりまで歩くのは、坂の上ではつらい。', 'weakfx'],
      ['jitensha-kantan', 'トラックで運ぶ', '運ぶ人とトラックの費用がかかり、排気ガスも出る。運ぶまでのあいだは足りないまま。', 'cost']] },
    { s: '評', nm: 'フリマの★評価、信じていい？', href: 'sim.html#hyouka', how: '評価の仕組みをいろいろ変えて、6 週間ひらいてみよう', list: [
      ['hy-fake', '自作自演の★', 'だれでも★を書けると、ずるいお店が自分で ★5 を書く。', 'cheat'],
      ['hy-held', '書かれなかった低い★', 'おたがいに評価すると、仕返しがこわくて、だまされた人が低い★を書かない。', 'hide'],
      ['hy-reset', '名前を変えて出直す', '悪い評価がついても、お店を作り直せば消せてしまう。', 'cheat'],
      ['hy-guard', '保証のただ乗り', '新しいお店への保証を、ずるいお店が出直すたびに使い直す。', 'cheat'],
      ['hy-new', '新しいお店が売れない', '評価のない新しいお店は、まじめでも最初の 1 件がつかない。', 'weak']] },
    { s: '切', nm: 'ケーキ、どう切ればもめない？', href: 'sim.html#kiriwake', how: '切る順番と、3 人の分け方を全部ためしてみよう', list: [
      ['kw-jibun', '切った人が先に取る', '切る人が先に選べると、切る人に有利なように切れてしまう。', 'cheat'],
      ['kw-len', '長さだけの公平', '同じ長さでも、好みがちがえば「自分の目で見た大きさ」はそろわない。最後に選ぶ人は残り物。', 'weak'],
      ['kw-knife', '1/3 は守れても', '動くナイフで全員 1/3 以上でも、最後に残った人がいちばん得をして、うらやましさが残る。', 'weakfx']] }
  ];
  const ALL = LABS.flatMap(l => l.list);
  let got = []; try { got = JSON.parse(localStorage.getItem('azakei_sukima_note') || '[]'); } catch (e) {}
  got = got.filter(id => ALL.some(x => x[0] === id));
  const n = got.length, N = ALL.length;

  const card = (x, lab) => got.includes(x[0])
    ? `<li class="sn-c is-got"><span class="sn-stamp" aria-hidden="true">隙</span><b>${x[1]}</b><p>${x[2]}</p><small class="sn-tag is-${x[3]}">${TAG[x[3]][0]}</small></li>`
    : `<li class="sn-c"><b aria-label="まだ見つけていないすき間">？？？</b><p>${lab.how}。</p></li>`;
  const tags = Object.keys(TAG).map(k => ({ k, c: ALL.filter(x => x[3] === k && got.includes(x[0])).length, t: ALL.filter(x => x[3] === k).length }));
  const max = Math.max(1, ...tags.map(t => t.c));

  box.innerHTML = `<div class="sn">
    <div class="sn-head">
      <p class="sn-eye"><span aria-hidden="true">隙</span>すき間ノート</p>
      <h2 class="sn-title">完ぺきな仕組みは、ひとつもない。</h2>
      <p class="sn-lead">経済ラボの実験で見つけた「すき間」（仕組みの弱いところ）が、ここにたまっていきます。すき間を知ることは、次の仕組みをつくるための、いちばんの材料です。</p>
      <div class="sn-meter" role="img" aria-label="${N} 個のうち ${n} 個を見つけた"><b>${n}</b><span>/ ${N} 個</span><i style="width:${(n / N * 100).toFixed(1)}%"></i></div>
    </div>
    <div class="sn-book">
      ${LABS.map(l => { const k = l.list.filter(x => got.includes(x[0])).length; return `<div class="sn-lab" role="group" aria-label="${l.nm}">
        <h3 class="sn-lh"><span aria-hidden="true">${l.s}</span><a href="${l.href}">${l.nm}</a><small>${k} / ${l.list.length}</small></h3>
        <ul class="sn-list">${l.list.map(x => card(x, l)).join('')}</ul></div>`; }).join('')}
    </div>
    <div class="sn-sum">
      <p class="sn-sh">すき間を、種類で数える</p>
      ${n ? `<ul class="sn-bars">${tags.map(t => `<li><span>${TAG[t.k][0]}<small>${TAG[t.k][1]}</small></span><i class="is-${t.k}" style="width:${(t.c / max * 100).toFixed(1)}%"></i><b>${t.c}<small> / ${t.t}</small></b></li>`).join('')}</ul>
      <p class="sn-next">自分で仕組みをつくるときは、この 5 つの種類を「点検表」にしてみよう。<a href="glossary.html#sekkei-sheet">仕組みの設計シート</a>の「すき間さがし」の欄や、<a href="azakei.html#ideabox">アイデア箱</a>で使えます。</p>`
      : '<p class="sn-next">まだ 1 つも見つけていません。まずは<a href="sim.html#kasa">「貸し傘、なぜ消える？」</a>で、しかけを 1 つ選んでみよう。</p>'}
      ${n === N ? '<p class="sn-all">すき間を全部見つけました。ここまで見つけられたら、もう立派な「仕組みの点検係」です。</p>' : ''}
    </div>
  </div>`;
})();
