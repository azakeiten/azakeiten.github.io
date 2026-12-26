/* ================================================================
   sukimanote.js — マイページ「すき間ノート」（mypage.html#sukimanote・近づいてから読みこむ）
   ・経済ラボの実験やあそび場で見つけた「すき間」（仕組みの弱いところ）を 1 冊に集める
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
    cheat: ['ずる・ただ乗りができる', 'ルールを決める側や、すき間を知っている人が、得をしたり楽をしたりする'],
    form: ['形だけ守られる', '数えているものや見えているものだけがそろい、本当のねらいからずれる'],
    hide: ['本当のことが見えにくい', '言うと損をする、遠くて見えない、などで、本当のことが表に出てこない'],
    weakfx: ['効き目が弱い・別の困りが残る', '大きな流れは変わらなかったり、別の困りごとや不満が残ったりする']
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
      ['kw-knife', '1/3 は守れても', '動くナイフで全員 1/3 以上でも、最後に残った人がいちばん得をして、うらやましさが残る。', 'weakfx']] },
    { s: '番', nm: 'いやな当番、どう分ける？', href: 'sim.html#touban', how: '3 つの決め方と、2 つのポイントのルールをためしてみよう', list: [
      ['tb-kuji', 'くじで決める', '運が悪い人に、苦手な仕事が重なる。公平に見えても、終わってみるとつらさに大きな差が出る。', 'weakfx'],
      ['tb-junban', '順番に回す', 'つらさの差は小さいが、苦手な人も同じ回数やるので、いやさの合計が大きいまま。', 'cost'],
      ['tb-poor', 'ポイントで手あげ', 'ポイントがほしい人ほど、いやな仕事を安く引き受けてしまう。いつも同じ人が同じ仕事、にもなりやすい。', 'weak'],
      ['tb-uso', '言った数字をもらう', 'ほかの人の数字を読んで、本当より高く言う人が出る。多くもらった分は、みんなが出しあう。', 'cheat']] },
    { s: '乗', nm: '連絡アプリ、みんなで乗りかえられる？', href: 'sim.html#norikae', how: '3 つの場面で、30 人の乗りかえを動かそう', list: [
      ['nk-kaidan', '0〜29 の階段', '1 段ずつそろっていたから、全員が乗りかえた。うまくいったのは、たまたまかもしれない。', 'weakfx'],
      ['nk-hitori', '1 人だけちがう', '1 人の気持ちが少しちがうだけで、30 人の結果がまるで変わる。最後まで乗りかえられない人は、連絡からもれてしまう。', 'weak'],
      ['nk-sekkei', '先に乗りかえる人をつくる', '先に乗りかえてもらう人に、手間や負担がかかる。だれに頼むかで、必要な人数も変わる。', 'cost']] },
    { s: '初', nm: '申しこみ用紙、はじめから○がついていたら？', href: 'sim.html#shoki', how: '3 つの申しこみ用紙で、40 人に聞いてみよう', list: [
      ['df-in', '○をつけた人だけ', '用紙をよく読まない人は、出たくても名前がもれる。うっかりした人ほど、参加できない。', 'weak'],
      ['df-out', 'はじめから○', '名簿の数はそろう。でも、出たくない人の名前ものり、当日来ない人も出る。', 'form'],
      ['df-choice', '必ずどちらかに○', '空らんの用紙を返して書いてもらう手間が、係にかかる。', 'cost']] },
    { s: '締', nm: '文化祭の準備、締め切りはいつにする？', href: 'sim.html#shimekiri', how: '3 つの締め切りの決め方で、3 週間を動かそう', list: [
      ['dl-end', '最後にまとめて', '締め切りが遠いあいだ、だれも動かない。動きだすのが遅い人ほど最後にあわて、間に合わない仕事が出る。', 'weak'],
      ['dl-week', '毎週 1 つ', '仕事は間に合う。でも、締め切りを決めて毎週たしかめる人の手間が、ずっとかかる。', 'cost'],
      ['dl-self', '自分で決める', '自分で決めても、同じ日に重ねたり、遅めにしたりしやすい。うまく決められるとはかぎらない。', 'weakfx']] },
    { s: '寄', nm: '募金、「同じ額を足します」は効く？', href: 'sim.html#bokin', how: '3 つの仕組みで、40 人に呼びかけよう', list: [
      ['bk-none', 'ふつうの募金箱', '1 人 1 人の小さな寄付だけでは、目標に届きにくい。', 'weak'],
      ['bk-one', 'お店が同じ額を足す', '足すお金には上限がある。なくなったあとに入れた人は、足してもらえない。', 'cost'],
      ['bk-two', 'お店が 2 倍を足す', '足し方を 2 倍にしても、入れる人はふえない。足すお金が早くなくなるだけ。', 'weakfx']] },
    { s: '勘', nm: '打ち上げの割り勘、頼みすぎる？', href: 'sim.html#warikan', how: '3 つの払い方で、注文してみよう', list: [
      ['wr-own', '自分の分は自分で', '1 円単位まで分ける計算が手間で、レジに時間がかかる。', 'cost'],
      ['wr-split', '全部を割り勘', '自分の払いは 6 分の 1 だけなので、みんなが頼みすぎる。がまんした人が損をする。', 'cheat'],
      ['wr-mix', 'メインは割り勘・追加は自分で', '「どこまでがメインで、どこからが追加か」の線引きが、あいまいだともめる。', 'form']] },
    { s: '席', nm: '席がえ、交換したら全員得する？', href: 'sim.html#sekigae', how: '3 つのやり方で、席を決めてみよう', list: [
      ['sr-kuji', 'くじのまま', 'くじは公平でも、すわりたい席に、すわれない人が多いまま。', 'weakfx'],
      ['sr-pair', '2 人ずつ交換', '3 人以上の輪になっている「みんなの得」が、2 人ずつでは見つからない。', 'hide'],
      ['sr-ring', '輪になって交換', 'くじで悪い席を引いた人は、交換に出せる席も人気がなく、あまり良くならない。', 'weak']] },
    { s: '委', nm: '委員会決め、正直に書くと損をする？', href: 'sim.html#iinkai', how: '決め方と書き方を変えて、結果をくらべてみよう', list: [
      ['ii-boston', '正直者が損をする', '第一希望から順に決めると、人気の委員会を正直に書いた人が、2 回目にはどこも埋まっていて損をする。みんなが作戦を考え、本当の希望が見えなくなる。', 'hide'],
      ['ii-hayai', '早い者勝ちの競争', '正直に書いても損はしないが、早く出す競争になる。先に入れるはずの人が入れないこともある。', 'weak'],
      ['ii-envy', '正当な不満', '入りたかった委員会に、自分より後の順番の人が入っている。決め方しだいで、こういう不満が残る。', 'weakfx']] },
    { s: '設', nm: '仕組みの設計室', href: 'sekkeishitsu.html#sekkei', how: '困りごととしかけを選んで、設計図を描いてみよう', list: [
      ['sd-gomi-gohobi', 'ゴミ・ごほうび', 'ゴミをわざと出して、袋をふやす人が出るかも。ごほうびには、ねらいとちがう近道ができやすい。', 'cheat'],
      ['sd-gomi-bassoku', 'ゴミ・ばっそく', '見つからないように、ほかの場所へ捨てる人がふえるかも。見張りの手間もかかる。', 'cost'],
      ['sd-gomi-mieru', 'ゴミ・見える化', '数字が多いクラスを責める空気になりやすい。くらべ方の工夫がいる。', 'weakfx'],
      ['sd-gomi-kantan', 'ゴミ・手間を減らす', '箱がふえると、回収する係の手間もふえる。だれが集めるかまで決めておく。', 'cost'],
      ['sd-hon-gohobi', '図書室の本・ごほうび', '読まずに借りて返すだけの人が出るかも。スタンプの数え方に気をつける。', 'form'],
      ['sd-hon-bassoku', '図書室の本・ばっそく', '罰が「遅れてもいい値段」に見えると、かえって遅れる人がふえることもある。', 'cheat'],
      ['sd-hon-mieru', '図書室の本・見える化', 'お知らせが多すぎると、だれも見なくなる。', 'weakfx'],
      ['sd-hon-kantan', '図書室の本・手間を減らす', 'ポストの本を回収して記録する手間が、図書委員にかかる。', 'cost'],
      ['sd-souji-gohobi', '掃除当番・ごほうび', '急いで雑になるかも。「きれいか」を確かめる人と基準が必要。', 'form'],
      ['sd-souji-bassoku', '掃除当番・ばっそく', 'だれがさぼったかを決める人が必要で、もめごとのもとになりやすい。', 'cost'],
      ['sd-souji-mieru', '掃除当番・見える化', 'シールだけ貼って、掃除しない人が出るかも。', 'form'],
      ['sd-souji-kantan', '掃除当番・手間を減らす', 'だれの担当でもない場所が生まれやすい。', 'weakfx'],
      ['sd-kobai-gohobi', '購買のパン・ごほうび', '予約したのに来ない人の分が、売れ残るかも。', 'weakfx'],
      ['sd-kobai-bassoku', '購買のパン・ばっそく', '友だちに頼んで、2 個目を買う人が出るかも。', 'cheat'],
      ['sd-kobai-mieru', '購買のパン・見える化', '残りが少ないと、みんながいっせいに走り出す。', 'weakfx'],
      ['sd-kobai-kantan', '購買のパン・手間を減らす', '売る人とお金の管理が 2 倍になる。', 'cost']] },
    { s: '隙', nm: 'そのルール、すき間はどこ？', href: 'quiz.html#sukima', how: 'あそび場で、貼り紙のすき間を当ててみよう', list: [
      ['sk-0', '宿題を出したらスタンプ', '答えを写して出すだけの人がふえる。数えるものが目標になると、ねらいからずれる。', 'form'],
      ['sk-1', 'ゴミ 1 袋で 10 円', '家のゴミを袋に入れて持ってくる人が出る。お金は「袋の数」で、町のきれいさとは関係がない。', 'form'],
      ['sk-2', '遅刻したら罰金 100 円', '「100 円はらえば遅れていい」と考える人が出る。罰金が、遅れるための値段になる。', 'cheat'],
      ['sk-3', '消し忘れたクラスを貼り出す', 'クラスどうしで言いつけ合い、空気が悪くなる。はずかしさを使う罰は、人の関係をこわしやすい。', 'weakfx'],
      ['sk-4', '掃除のチェック表に丸', 'よく見ないまま、丸だけつける。見えるのは「丸がついたか」だけ。', 'form'],
      ['sk-5', '自習室は先着順', '朝早く来て、荷物で席だけとっておく人が出る。', 'cheat'],
      ['sk-6', '人気投票で 1 位にごほうび', 'みんな自分のクラスに入れて、人数の多いクラスが勝つ。最初から有利な側ができる。', 'weak'],
      ['sk-7', '人気パンは 1 人 1 個まで', '友だちにたのんで、代わりに買ってもらう。人を通すとすり抜けられる。', 'cheat']] },
    { s: '発', nm: '昔の困りごと、どう解いた？', href: 'quiz.html#hatsumei', how: 'あそび場で、昔の発明の「本物のしかけ」を当ててみよう', list: [
      ['hm-1577', '楽市・楽座', '座がなくなると、品物の質や取引の約束を見守る役目を、別に考えないといけない。', 'cost'],
      ['hm-1602', '株式会社', 'お金を出した人からは、遠い国での会社のふるまいが見えにくい。', 'hide'],
      ['hm-1688', '保険', '守られていると安心して、用心がゆるむことがある（モラルハザード）。', 'cheat'],
      ['hm-1720', '町火消し', '組どうしが手柄を争って、けんかになることもあった。', 'weakfx'],
      ['hm-1730', '先物取引', '値動きの当てっこだけをねらう人も集まり、値段がかえって大きくゆれることもある。', 'cheat'],
      ['hm-1840', '郵便切手', '切手の使い回しや、にせもの。消印をおして防いだ。', 'cheat'],
      ['hm-1882', '中央銀行', '1 か所に任せると、その判断がまちがったときの影響が大きい。', 'weakfx'],
      ['hm-1983', 'グラミン銀行', '仲間どうしの返済のプレッシャーが、強くなりすぎることもある。', 'weak'],
      ['hm-1990', '排出量取引', '上限がゆるいと、売り買いしても全体は減らない。', 'weakfx'],
      ['hm-2001', 'みんなで書く百科事典', 'いたずら書きやまちがいも入る。みんなの見張りと、もとに戻せる記録で防いでいる。', 'cheat']] }
  ];
  const ALL = LABS.flatMap(l => l.list);
  let got = []; try { got = JSON.parse(localStorage.getItem('azakei_sukima_note') || '[]'); } catch (e) {}
  got = got.filter(id => ALL.some(x => x[0] === id));
  const n = got.length, N = ALL.length;

  const card = (x, lab) => got.includes(x[0])
    ? `<li class="sn-c is-got"><span class="sn-stamp" aria-hidden="true">隙</span><b>${x[1]}</b><p>${x[2]}</p><small class="sn-tag is-${x[3]}">${TAG[x[3]][0]}</small><button type="button" class="sn-make" data-make="${x[0]}">このすき間を直す仕組みを考える</button></li>`
    : `<li class="sn-c"><b aria-label="まだ見つけていないすき間">？？？</b><p>${lab.how}。</p></li>`;
  const tags = Object.keys(TAG).map(k => ({ k, c: ALL.filter(x => x[3] === k && got.includes(x[0])).length, t: ALL.filter(x => x[3] === k).length }));
  const max = Math.max(1, ...tags.map(t => t.c));

  box.innerHTML = `<div class="sn">
    <div class="sn-head">
      <p class="sn-eye"><span aria-hidden="true">隙</span>すき間ノート</p>
      <h2 class="sn-title">完ぺきな仕組みは、ひとつもない。</h2>
      <p class="sn-lead">経済ラボの実験やあそび場で見つけた「すき間」（仕組みの弱いところ）が、ここにたまっていきます。すき間を知ることは、次の仕組みをつくるための、いちばんの材料です。</p>
      <div class="sn-meter" role="img" aria-label="${N} 個のうち ${n} 個を見つけた"><b>${n}</b><span>/ ${N} 個</span><i style="width:${(n / N * 100).toFixed(1)}%"></i></div>
    </div>
    <div class="sn-book">
      ${LABS.map(l => { const k = l.list.filter(x => got.includes(x[0])).length; return `<details class="sn-lab"${k ? ' open' : ''}>
        <summary class="sn-lh"><span aria-hidden="true">${l.s}</span><b>${l.nm}</b><small>${k} / ${l.list.length}</small></summary>
        <ul class="sn-list">${l.list.map(x => card(x, l)).join('')}</ul><a class="sn-try" href="${l.href}">${l.href.startsWith('quiz') ? 'あそび場でためす' : l.href.startsWith('azakei') ? '設計室で描く' : '経済ラボでためす'}</a></details>`; }).join('')}
    </div>
    <div class="sn-sum">
      <p class="sn-sh">すき間を、種類で数える</p>
      ${n ? `<ul class="sn-bars">${tags.map(t => `<li><span>${TAG[t.k][0]}<small>${TAG[t.k][1]}</small></span><i class="is-${t.k}" style="width:${(t.c / max * 100).toFixed(1)}%"></i><b>${t.c}<small> / ${t.t}</small></b></li>`).join('')}</ul>
      <p class="sn-next">自分で仕組みをつくるときは、この 6 つの種類を「点検表」にしてみよう。<a href="glossary.html#sekkei-sheet">仕組みの設計シート</a>の「すき間さがし」の欄や、<a href="sekkeishitsu.html#ideabox">アイデア箱</a>で使えます。</p>`
      : '<p class="sn-next">まだ 1 つも見つけていません。まずは<a href="sim.html#kasa">「貸し傘、なぜ消える？」</a>で、しかけを 1 つ選んでみよう。</p>'}
      ${n === N ? '<p class="sn-all">すき間を全部見つけました。ここまで見つけられたら、もう立派な「仕組みの点検係」です。</p>' : ''}
    </div>
  </div>`;
  /* つくる道：見つけたすき間 → 部品箱（sekkeishitsu.html#buhin）→ アイデア箱。メモはこのタブの中だけ（sessionStorage azakei_make） */
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-make]'); if (!b) return;
    const l = LABS.find(z => z.list.some(x => x[0] === b.dataset.make)), x = l.list.find(y => y[0] === b.dataset.make);
    try { sessionStorage.setItem('azakei_make', JSON.stringify({ gap: { lab: l.nm, nm: x[1], text: x[2] } })); } catch (err) {}
    location.href = 'sekkeishitsu.html#buhin';
  });
})();
