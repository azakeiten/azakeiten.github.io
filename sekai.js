/* ================================================================
   sekai.js — 「決め方の図鑑」（sekai.html）
   ・世界で本当に動いている「だれが、何を受けとるか」の決め方を 8 つ。年表の帯と、めくるカード
   ・カードの表：困りごと と「あなたなら、どう決める？」の 3 つの案。選ぶと裏返り、世界の答え・変わったこと・すき間・ためせる実験・出典が出る
   ・選んだ案は azakei_kimekata（{id: 選んだ番号}）。8 枚ぜんぶ答えると、まとめが出る。このブラウザの中だけ
   ・事実は出典で確かめたものだけ。「すき間」は、考え方の例。見た目は sekai.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-sekai]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const KEY = 'azakei_kimekata';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PART = { '輪': '交換と組み合わせ', '競': '手をあげて値をつける', '値': '値段をつける', '分': '切る人と選ぶ人を分ける', '順': '順番とくじ' };
  /* id, 部品, 年表の年, 年表の名前, 名前, 場所と年, 困りごと, 案 3 つ, 世界の答えの番号, 仕組み, 変わったこと, すき間, [実験のページ, 実験の名前], [[出典の名前, URL]] */
  const D = [
    { id: 'vickrey', s: '競', y: '1961', yl: '2 番めの値段', nm: '2 番めの値段で払う入札', w: '1961 年の論文から',
      q: '1 つしかない品物を、いちばんほしい人に売りたい。でも、みんな本当のほしさより安く書こうとする。',
      op: ['いちばん高く書いた人が買い、自分の書いた値段を払う', 'いちばん高く書いた人が買い、2 番めに高い値段を払う', 'みんなで話し合って、値段を決める'], a: 1,
      how: '封筒に値段を書いて出し、いちばん高い人が買う。払うのは 2 番めに高い値段。すると、本当のほしさをそのまま書くのが、いちばん得になる。',
      fx: 'この形を 1961 年の論文で示したウィリアム・ヴィックリーは、1996 年にジェームズ・マーリーズとともにノーベル経済学賞を受けました。',
      gap: '2 番めに高い人の値段が低いと、売る人が受けとるお金も少なくなる。',
      lab: ['sim.html#seri', 'せりの会場'], src: [['ノーベル賞の発表（1996 年・英語）', 'https://www.nobelprize.org/prizes/economic-sciences/1996/press-release/']] },
    { id: 'erp', s: '値', y: '1975', yl: 'シンガポールの道', nm: 'シンガポールの道路の料金', w: 'シンガポール・1975 年から（1998 年から電子式）',
      q: '朝、町のまん中が車でいっぱい。道を広げる土地はもうない。',
      op: ['ナンバーの数字で、走ってよい日を決める', '先に来た車から入れて、いっぱいになったら止める', '町のまん中に入る車から、お金をとる'], a: 2,
      how: '1975 年から、町のまん中に入る車は、許可証を買うようにした。1998 年からは、道の上のゲートが車の機械を読みとって、自動でお金をとる電子式に変わった。',
      fx: '混む道に値段をつける仕組みとして世界でも早いもので、2003 年に始まったロンドンの混雑料金も、これを参考にしたと説明されています。',
      gap: '払える人は、気にせずに通れる。同じ金額でも、その重さは人によってちがう。',
      lab: ['sim.html#jutai', '朝の道路、どうすいてもらう？'], src: [['シンガポール国立図書館の解説（英語）', 'https://eresources.nlb.gov.sg/infopedia/articles/SIP_832__2009-01-05.html']] },
    { id: 'kaitei', s: '分', y: '1982', yl: '海の底の区域', nm: '海の底の区域の分け方', w: '国連海洋法条約・1982 年',
      q: '深い海の底の資源をほりたい会社と、みんなのために区域を残したい国際機関。区域をどう分ける？',
      op: ['会社が、好きな区域を先に取る', '会社が価値の同じ 2 つに分け、国際機関が片方を選ぶ', '半分ずつになるように、くじで分ける'], a: 1,
      how: '申しこむ会社は、区域を「同じくらいの価値」と考える 2 つに分けて出す。国際機関が片方を選んで、みんなのために取っておき、会社はもう片方を使う。',
      fx: 'ケーキを「切る人」と「選ぶ人」を分ける方法と、同じ形です。条約の附属書に、この決まりが書かれています。',
      gap: '区域の中に何がどれだけあるかは、調べた会社のほうがよく知っている。',
      lab: ['sim.html#kiriwake', 'ケーキ、どう切ればもめない？'], src: [['国連海洋法条約 附属書 III（英語）', 'https://www.un.org/depts/los/convention_agreements/texts/unclos/annex3.htm']] },
    { id: 'denpa', s: '競', y: '1994', yl: '電波のせり', nm: '携帯電話の電波のオークション', w: 'アメリカ・1994 年から',
      q: '携帯電話の電波は、使える量が限られている。どの会社に使わせる？',
      op: ['国が、よさそうな会社を選ぶ', 'くじで決める', 'たくさんの地域の電波を、同時に何回もせりあって売る'], a: 2,
      how: '地域ごとの電波を使う権利を、同時に、何回もの回に分けてせりあう。ほかの地域の値段を見ながら、組み合わせを考えて手をあげられる。',
      fx: '2020 年のノーベル経済学賞の発表では、ミルグロムとウィルソンの考えたオークションの形が、1994 年にアメリカで電波を売るのにはじめて使われ、多くの国がつづいたと説明されています。',
      gap: '高い値段で買った会社が、その分を電話の料金にのせるかもしれない。',
      lab: ['sim.html#seri', 'せりの会場'], src: [['ノーベル賞の発表（2020 年・英語）', 'https://www.nobelprize.org/prizes/economic-sciences/2020/press-release/']] },
    { id: 'nyhs', s: '順', y: '2003', yl: '高校のふり分け', nm: 'ニューヨークの高校のふり分け', w: 'アメリカ・2003 年秋から',
      q: '町の高校の行き先を決めたい。前は 5 校までしか書けず、何回もやりとりするうちに、決まらない生徒がたくさん出た。',
      op: ['家から近い学校に、自動でふり分ける', '先に申しこんだ生徒から決める', '多くの学校を順番に書いて、まとめて 1 回で決める'], a: 2,
      how: '12 校まで希望の順番を書けるようにして、生徒の側から申しこむ形のゲール・シャプレーの方法で、まとめて 1 回で決める。',
      fx: '研究では、前の仕組みでは最初の回のあと、約 3 分の 1 の生徒が行き先の決まらないまま残ったと報告されています。',
      gap: '人気の学校の席の数は変わらない。いちばん行きたい学校に書いても、入れない生徒は出る。',
      lab: ['quiz.html#match', '部活のわりふり、どう決める？'], src: [['全米経済研究所の論文ページ（英語）', 'https://www.nber.org/papers/w21046']] },
    { id: 'saibanin', s: '順', y: '2009', yl: '裁判員のくじ', nm: '裁判員をくじで選ぶ', w: '日本・2009 年 5 月 21 日から',
      q: '裁判に、ふつうの人の感覚を入れたい。参加する人を、どう選ぶ？',
      op: ['やりたい人が、手をあげる', '有権者の中から、くじで選ぶ', 'えらい人が、ふさわしい人を選ぶ'], a: 1,
      how: '裁判所ごとに、有権者の中からくじで候補者の名簿をつくり、事件ごとに、また候補者を選ぶ。6 人の裁判員が、3 人の裁判官といっしょに考える。',
      fx: '2009 年 5 月 21 日から始まりました。やりたい人だけ、えらい人が選んだ人だけにならないよう、くじを使っています。',
      gap: 'くじで選ばれても、仕事や家の事情で、参加しにくい人がいる。',
      lab: ['sim.html#touban', 'いやな当番、どう分ける？'], src: [['最高裁判所「裁判員制度」選ばれるまで', 'https://www.courts.go.jp/saibanin/introduction/sennin_tetsuduki/index.html']] },
    { id: 'ishi', s: '輪', y: '2012', yl: '医師と病院', nm: '新人の医師と病院の組み合わせ', w: 'アメリカなど',
      q: '新人の医師は、どの病院で働く？ 病院も医師も、いちばんの相手がほしい。',
      op: ['病院が早く声をかけた順に、決まっていく', '医師も病院も希望の順番を出し、まとめて組み合わせを決める', 'くじで決める'], a: 1,
      how: '医師は行きたい病院の順番を、病院はほしい医師の順番を出す。ゲールとシャプレーの方法で、「おたがいに、今の相手より組みたい相手」が残らない組み合わせを決める。',
      fx: '2012 年のノーベル経済学賞の発表では、ロスがこの考え方をもとに、新人の医師と病院、生徒と学校の組み合わせの仕組みをつくりなおすのに関わったと説明されています。',
      gap: '決め方の細かいところで、医師と病院のどちらが得をしやすいかが変わる（シャプレーが示したと、発表で説明されています）。',
      lab: ['quiz.html#match', '部活のわりふり、どう決める？'], src: [['ノーベル賞の発表（2012 年・英語）', 'https://www.nobelprize.org/prizes/economic-sciences/2012/press-release/']] },
    { id: 'jinzo', s: '輪', y: '2012', yl: '腎臓の交換', nm: '腎臓の交換', w: 'アメリカなど',
      q: '家族に腎臓をあげたい。でも、血液の型が合わない。',
      op: ['型の合う人が現れるのを、待ちつづける', '型が合わない家族どうしで、あげる相手を交換する', 'あきらめて、ほかの治療だけにする'], a: 1,
      how: 'A さんの家族が B さんに、B さんの家族が A さんに腎臓をあげる。たくさんのペアを集めると、3 組以上が輪になって回すこともできる。',
      fx: 'こうした組み合わせの仕組みづくりに関わったアルビン・ロスは、2012 年にノーベル経済学賞を受けました。発表では、お金のやりとりができないという決まりの中で、工夫したと説明されています。',
      gap: '手術を同じ日にしないと、自分の家族が受けとったあとで、約束をやめる人が出るかもしれない。',
      lab: ['sim.html#sekigae', '席がえ、交換したら全員得する？'], src: [['ノーベル賞の発表（2012 年・英語）', 'https://www.nobelprize.org/prizes/economic-sciences/2012/press-release/']] }
  ];

  let ans = {}; try { ans = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { ans = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ans)); } catch (e) {} };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const card = (d, i) => `<li class="zk2-c" id="k-${d.id}" data-i="${i}">
    <div class="zk2-in">
      <div class="zk2-fr">
        <p class="zk2-tag"><i aria-hidden="true">${d.s}</i>${PART[d.s]}<span>${d.w}</span></p>
        <h3>${d.nm}</h3>
        <p class="zk2-q"><b>困りごと</b>${d.q}</p>
        <fieldset class="zk2-op"><legend>あなたなら、どう決める？</legend>
          ${d.op.map((o, k) => `<button type="button" data-k="${k}" aria-pressed="${ans[d.id] === k}"><span aria-hidden="true">${'あいう'[k]}</span>${o}</button>`).join('')}
        </fieldset>
        <button type="button" class="zk2-see" data-a="see"${ans[d.id] === undefined ? ' hidden' : ''}>世界の答えを、もう一度見る</button>
      </div>
      <div class="zk2-bk" tabindex="-1">
        <p class="zk2-mine" data-k="mine"></p>
        <h3 class="zk2-bh"><i aria-hidden="true">${d.s}</i>世界が選んだ決め方</h3>
        <p class="zk2-how">${d.how}</p>
        <dl class="zk2-dl">
          <div><dt>変わったこと</dt><dd>${d.fx}</dd></div>
          <div class="zk2-gap"><dt>すき間（考え方の例）</dt><dd>${d.gap}</dd></div>
        </dl>
        <p class="zk2-lab"><a href="${d.lab[0]}">ためせる実験「${d.lab[1]}」</a></p>
        <p class="zk2-src">出典：${d.src.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('／')}</p>
        <button type="button" class="zk2-back" data-a="back">問いにもどる</button>
      </div>
    </div>
  </li>`;

  const years = [...new Set(D.map(d => d.y))];
  box.innerHTML = `<div class="zk2">
    <nav class="zk2-tl" aria-label="年表">
      <ol>${years.map(y => `<li><span class="zk2-y">${y}</span>${D.filter(d => d.y === y).map(d => `<a href="#k-${d.id}" data-id="${d.id}"><i aria-hidden="true">${d.s}</i>${d.yl}</a>`).join('')}</li>`).join('')}</ol>
    </nav>
    <p class="zk2-score" data-k="score" aria-live="polite"></p>
    <ul class="zk2-g">${D.map(card).join('')}</ul>
    <div class="zk2-end" data-k="end" hidden></div>
  </div>`;
  const $ = q => box.querySelector(q);

  const setFace = (li, back, focus) => {
    li.classList.toggle('is-flip', back);
    const fr = li.querySelector('.zk2-fr'), bk = li.querySelector('.zk2-bk');
    fr.inert = back; bk.inert = !back;
    fr.setAttribute('aria-hidden', String(back)); bk.setAttribute('aria-hidden', String(!back));
    if (focus) setTimeout(() => (back ? bk : li.querySelector('.zk2-op button[aria-pressed="true"]') || fr.querySelector('button')).focus({ preventScroll: true }), reduce ? 0 : 420);
  };
  const fillMine = (li, d) => {
    const k = ans[d.id], same = k === d.a;
    li.querySelector('[data-k="mine"]').innerHTML = `<span>あなたの案</span>「${esc(d.op[k])}」<b class="${same ? 'is-same' : ''}">${same ? '世界が選んだのも、この形' : '世界が選んだのは、別の形'}</b>`;
    const tl = box.querySelector(`.zk2-tl a[data-id="${d.id}"]`); if (tl) tl.classList.add('is-done');
  };
  const score = () => {
    const n = D.filter(d => ans[d.id] !== undefined).length, same = D.filter(d => ans[d.id] === d.a).length;
    $('[data-k="score"]').innerHTML = n ? `<b>${n}</b> / ${D.length} 枚めくりました<span>世界と同じ形を選んだのは ${same} 枚</span>` : `カードの問いに、まず自分で答えてから、めくってみよう。<span>${D.length} 枚あります</span>`;
    const end = $('[data-k="end"]');
    if (n === D.length) {
      end.hidden = false;
      end.innerHTML = `<p class="zk2-end-k"><span aria-hidden="true">決</span>8 枚ぜんぶ、めくりました</p>
        <p class="zk2-end-t">世界と同じ形を選んだのは <b>${same}</b> 枚。</p>
        <p class="zk2-end-m">${same >= 6 ? 'あなたの考えた決め方は、世界の設計者とかなり近い！' : same >= 3 ? '世界の設計者と同じところも、ちがうところも。' : '世界とはちがう形を、たくさん選びました。'}ちがう形にも、それぞれの良さとすき間があります。どの決め方にも、完ぺきなものはありません。</p>
        <p class="zk2-end-go"><a href="sim.html#koubou">工房で、自分の仕組みをつくる</a><a href="sekkeishitsu.html#buhin">仕組みの部品の引き出しを見る</a></p>`;
    } else end.hidden = true;
  };

  box.querySelectorAll('.zk2-c').forEach(li => {
    const d = D[+li.dataset.i];
    if (ans[d.id] !== undefined) fillMine(li, d);
    setFace(li, false, false);
  });
  box.addEventListener('click', e => {
    const li = e.target.closest('.zk2-c'); if (!li) return;
    const d = D[+li.dataset.i];
    const op = e.target.closest('.zk2-op button');
    if (op) {
      ans[d.id] = +op.dataset.k; save();
      li.querySelectorAll('.zk2-op button').forEach(b => b.setAttribute('aria-pressed', String(b === op)));
      li.querySelector('.zk2-see').hidden = false;
      fillMine(li, d); score(); setFace(li, true, true);
      return;
    }
    if (e.target.closest('[data-a="see"]')) setFace(li, true, true);
    if (e.target.closest('[data-a="back"]')) setFace(li, false, true);
  });
  score();

  /* 年表の帯：見えたら線を引き、点を順に灯す */
  const tl = $('.zk2-tl');
  if ('IntersectionObserver' in window && !reduce) {
    tl.classList.add('is-wait');
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); tl.classList.remove('is-wait'); tl.classList.add('is-go'); } }, { threshold: .3 });
    io.observe(tl);
  }
})();
