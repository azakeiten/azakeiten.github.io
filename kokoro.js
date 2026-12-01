/* ================================================================
   kokoro.js — あそび場：心のくせ実験室（行動経済学・近づいてから読みこむ）
   ・正解・不正解ではなく、自分の「選び方のくせ」を 5 つの小さな実験で見つける
     1 フレーミング（言い方で印象が変わる）  2 損失回避（失う痛みは大きく感じる）
     3 アンカリング（先に見た数字に引っぱられる）  4 デフォルト（最初の設定のまま選びやすい）
     5 おとり効果（見せ方しだいで、選ぶものが変わる）
   ・くせにゆれなかった数（見やぶった数）を自己ベスト（azakei_kokoro・/ 5）に。見た目は kokoro.css
   ・数字や値段は、どれもたとえ。アンカリングの答え（海に面していない都道府県は 8）は事実
   ================================================================ */
(function () {
  const box = document.querySelector('[data-kokoro]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="kokoro.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'kokoro.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'azakei_kokoro';
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  // 結果のカード：[名前, ゆれたとき, 見やぶったとき, ナッジ（よい使い方）, 気をつけたいこと]
  const NAME = [
    ['フレーミング', '同じ中身でも、「赤身 80%」と言われると、よく見えた。', '「赤身 80%」と「脂身 20%」が同じだと見やぶった。', '「10 人に 9 人が、ごみを分けています」と、よい行動を前に出して伝える。', '広告の「〇〇 90% カット」は、のこりの 10% も見てみよう。'],
    ['損失回避', '同じ 1,000 円でも、失う痛みのほうを大きく感じた。', 'もらえる額が大きければ、損の痛みに負けずに受けた。', '「やめると、いまの特典がなくなります」より、続けると何が得られるかを考えて選ぶ。', '「今だけ」「なくなります」と言われたら、ひと呼吸おこう。'],
    ['アンカリング', '先に見たくじの数字に、答えが引っぱられた。', 'くじの数字に引っぱられず、自分で考えて答えた。', '寄付の画面に「500 円」「1,000 円」の目安を出すと、決めやすくなる。', '「定価 1 万円が 5,000 円！」の定価が、本当に正しいか確かめよう。'],
    ['デフォルト', '最初からついていたチェックを、そのままにした。', '最初からついていたチェックを、自分で外した。', '給食で、野菜のおかずを最初から 1 品つけておく。', '申しこみの画面では、最初からついているチェックを、1 つずつ確かめよう。'],
    ['おとり効果', '中サイズと大サイズの値段が近くて、大きいほうにひかれた。', '値段の並べ方にまどわされず、自分のほしい量で選んだ。', '体によいメニューの横に、それより少し見おとりする品を並べる。', 'まん中に「だれも買わない」品があったら、おとりかもしれません。']
  ];
  let st = null;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="kr-intro">
      <div class="kr-brain" aria-hidden="true"><span>心</span><i></i><i></i><i></i></div>
      <div><p class="kr-kicker">正解のない、5 つの実験</p><h3 class="kr-h">心のくせ実験室</h3>
      <p class="kr-p">人は、いつもそろばんのように計算して選んでいるわけではありません。言い方や、先に見た数字や、最初の設定に、知らないうちに引っぱられます。こうした<b>心のくせ</b>を調べるのが<b>行動経済学</b>です。5 つの小さな実験で、あなたのくせを見つけよう。思ったとおりに、正直に選んでね。</p>
      <p class="kr-best">${b ? `これまでに見やぶった くせ <b>${b}</b> / 5` : 'はじめての実験'}</p>
      <button type="button" class="kr-go" data-a="start">実験室に入る</button></div></div>`;
  };
  const frame = (no, body) => {
    box.innerHTML = `<div class="kr-play">
      <div class="kr-top"><span class="kr-no">実験 ${no} / 5</span><span class="kr-dots">${[0, 1, 2, 3, 4].map(k => `<i class="${k < no - 1 ? 'is-done' : k === no - 1 ? 'is-now' : ''}"></i>`).join('')}</span></div>
      <div class="kr-stage">${body}</div></div>`;
    const s = box.querySelector('.kr-stage'); s.classList.add('is-in');
  };
  const reveal = (k, shaken, extra) => {
    st.r[k] = shaken;
    const n = NAME[k];
    box.querySelector('.kr-stage').insertAdjacentHTML('beforeend', `<div class="kr-rev ${shaken ? 'is-shaken' : 'is-seen'}">
      <p class="kr-tag">${shaken ? 'くせが出た' : '見やぶった'}<b>${n[0]}</b></p>
      <p>${extra}</p>
      <button type="button" class="kr-go" data-a="next">${k < 4 ? '次の実験' : '結果を見る'}</button></div>`);
    box.querySelectorAll('.kr-stage [data-c], .kr-stage input').forEach(b => { b.disabled = true; });
  };
  // 1 フレーミング
  const ex1 = () => frame(1, `<p class="kr-q">お肉屋さんに、2 つのひき肉がならんでいます。値段は同じ。どちらを買いたい？</p>
    <div class="kr-two">
      <button type="button" data-c="a" class="kr-pack"><span class="kr-meat"></span><b>赤身 80%</b><small>100 g 200 円</small></button>
      <button type="button" data-c="b" class="kr-pack"><span class="kr-meat"></span><b>脂身 20%</b><small>100 g 200 円</small></button>
    </div><button type="button" data-c="s" class="kr-same">どちらも同じ</button>`);
  const on1 = c => reveal(0, c !== 's', '「赤身 80%」と「脂身 20%」は、まったく同じ中身です。でも「赤身」というよい言葉が前に出ると、よく見えやすくなります。言い方（わく組み＝フレーム）で、受け取り方が変わることを<b>フレーミング</b>と言います。');
  // 2 損失回避
  const ex2 = () => frame(2, `<p class="kr-q">コインを 1 回投げます。<b class="kr-lose">裏なら 1,000 円はらう</b>。表なら、いくらもらえるなら、このゲームをやる？</p>
    <div class="kr-coin" aria-hidden="true"><span>表</span><span>裏</span></div>
    <div class="kr-opts">${[['1000', '表で 1,000 円なら、やる'], ['1500', '表で 1,500 円なら、やる'], ['2000', '表で 2,000 円なら、やる'], ['no', '3,000 円でも、やらない']].map(o => `<button type="button" data-c="${o[0]}">${o[1]}</button>`).join('')}</div>`);
  const on2 = c => reveal(1, c === '2000' || c === 'no', `表と裏は半分ずつなので、もらえる額が 1,000 円より多ければ、平均では得をするゲームです。それでも多くの人は、1,000 円を失う痛みを大きく感じて、ためらいます。研究では、失う痛みは、同じ額をもらう喜びのおよそ 2 倍と言われることもあります。これを<b>損失回避</b>と言います。`);
  // 3 アンカリング
  const ex3 = () => {
    const a = Math.random() < .5 ? 12 : 38; st.anchor = a;
    frame(3, `<p class="kr-q">まず、くじを回します。</p>
      <div class="kr-wheel"><div class="kr-num" data-k="num">?</div><button type="button" class="kr-spin" data-a="spin">くじを回す</button></div>
      <div class="kr-ask" data-k="ask" hidden>
        <p class="kr-q">日本の 47 都道府県のうち、<b>海に面していない</b>都道府県は、いくつ？</p>
        <label class="kr-slide"><input type="range" min="0" max="47" value="${a}" data-k="rng" /><output data-k="out">${a}</output></label>
        <button type="button" class="kr-go" data-c="ans">これで答える</button>
      </div>`);
  };
  const spin = () => {
    const el = box.querySelector('[data-k="num"]'), btn = box.querySelector('[data-a="spin"]');
    btn.disabled = true; let t = 0;
    const end = () => { el.textContent = st.anchor; el.classList.add('is-stop'); btn.hidden = true; const ask = box.querySelector('[data-k="ask"]'); ask.hidden = false; };
    if (reduce) return end();
    const iv = setInterval(() => { el.textContent = 1 + Math.floor(Math.random() * 47); if (++t > 16) { clearInterval(iv); end(); } }, 70);
  };
  const on3 = () => {
    const v = +box.querySelector('[data-k="rng"]').value, a = st.anchor;
    const shaken = Math.abs(v - 8) >= 4 && (v - 8) * (a - 8) > 0;
    reveal(2, shaken, `正解は <b>8</b>（栃木・群馬・埼玉・山梨・長野・岐阜・滋賀・奈良）。あなたは、くじの <b>${a}</b> を見たあと、<b>${v}</b> と答えました。くじの数字は答えと関係ないのに、大きな数字を見た人ほど大きく、小さな数字を見た人ほど小さく答えやすいことが知られています。先に見た数字が「いかり（アンカー）」になるので、<b>アンカリング</b>と言います。`);
  };
  // 4 デフォルト
  const ex4 = () => frame(4, `<p class="kr-q">ネットのお店で、ポイントカードに登録します。内容を確かめて「登録する」を押してください。</p>
    <div class="kr-form">
      <p class="kr-fh">ポイントカード登録</p>
      <label><input type="checkbox" checked disabled /> ポイントをためる</label>
      <label><input type="checkbox" checked data-k="mail" /> お知らせメールを 1 日 3 通受け取る</label>
      <label><input type="checkbox" checked data-k="share" /> 買ったものの記録を、ほかの会社と共有する</label>
      <button type="button" class="kr-go" data-c="reg">登録する</button>
    </div>`);
  const on4 = () => {
    const m = box.querySelector('[data-k="mail"]').checked, s = box.querySelector('[data-k="share"]').checked;
    box.querySelectorAll('.kr-form input').forEach(i => { i.disabled = true; });
    reveal(3, m || s, `${m || s ? `最初からついていたチェックが、${[m ? 'メール' : '', s ? '記録の共有' : ''].filter(Boolean).join('と')}にのこったまま登録しました。` : '最初からついていたチェックを、自分で外してから登録しました。'}人は、最初から用意された選びかた（<b>デフォルト</b>）を、そのまま選びやすいと言われています。だから、最初の設定はとても大切です。（この実験の登録やメールは、ほんものではありません）`);
  };
  // 5 おとり効果
  const ex5 = () => frame(5, `<p class="kr-q">映画館で、ポップコーンを買います。どれにする？</p>
    <div class="kr-pops">${[['S', '小', 300, 60], ['M', '中', 500, 80], ['L', '大', 550, 100]].map(o => `<button type="button" data-c="${o[0]}" style="--s:${o[3]}%"><span class="kr-cup"><i></i></span><b>${o[1]}</b><small>${o[2]} 円</small></button>`).join('')}</div>`);
  const on5 = c => reveal(4, c === 'L', `${c === 'L' ? '大を選びました。' : c === 'M' ? '中を選びました。' : '小を選びました。'}中と大の値段の差は、たった 50 円。この「中」は、大をお得に見せるための<b>おとり</b>かもしれません。中がなければ、小と大で迷っていた人も、中があると大を選びやすくなることが知られています。これを<b>おとり効果</b>と言います。（値段はたとえ）`);
  const EX = [ex1, ex2, ex3, ex4, ex5];
  const start = () => { st = { k: 0, r: [] }; EX[0](); };
  const TITLE = [[5, 'くせを見ぬく名探偵', '極'], [3, '自分を知る人', '良'], [1, 'くせに気づきはじめた人', '見'], [0, 'とても人間らしい人', '人']];
  const finish = () => {
    const r = st.r, seen = r.filter(x => !x).length; st = null;
    const prev = getB(), best = seen > prev;
    try { if (best || !localStorage.getItem(KEY)) localStorage.setItem(KEY, String(Math.max(seen, prev))); } catch (e) {}
    const ti = TITLE.findIndex(x => seen >= x[0]);
    box.innerHTML = `<div class="kr-end">
      <span class="kr-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="kr-big">見やぶった くせ <b>${seen}</b> / 5</p>
      <p class="kr-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : ''}</p>
      <p class="kr-note">くせが出るのは、ふつうのことです。だれにでもあり、すばやく決めるのに役立つこともあります。大切なのは、くせがあると知っておくことです。</p>
      <div class="kr-cards">${NAME.map((n, k) => `<div class="${r[k] ? 'is-shaken' : 'is-seen'}"><p><span>${r[k] ? 'くせが出た' : '見やぶった'}</span>${n[0]}</p><small>${r[k] ? n[1] : n[2]}</small><dl><dt>よいことに使うと</dt><dd>${n[3]}</dd><dt>気をつけたい場面</dt><dd>${n[4]}</dd></dl></div>`).join('')}</div>
      <div class="kr-sum"><p><b>ナッジ</b>心のくせを、みんなのためになる方向にそっと使う工夫を「ナッジ（ひじで軽くつつく、という意味）」と言います。反対に、くせを利用して買わせようとする売り方もあります。くせを知っていると、どちらにも気づけます。<a href="glossary.html#behavioral">行動経済学（用語辞典）</a>・<a href="quiz.html#nefuda">値札のマジック</a>・<a href="quiz.html#sagi">そのメッセージ、あやしい？</a></p></div>
      <button type="button" class="kr-go" data-a="start">もう一度、実験する</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.kr-end'), 'kokoro', ti, TITLE.length);
  };
  box.addEventListener('input', e => { if (e.target.matches('[data-k="rng"]')) box.querySelector('[data-k="out"]').textContent = e.target.value; });
  box.addEventListener('click', e => {
    const c = e.target.closest('[data-c]');
    if (c && st && !c.disabled) {
      const v = c.dataset.c; c.classList.add('is-picked');
      [on1, on2, on3, on4, on5][st.k](v); return;
    }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'spin' && st) spin();
    else if (a.dataset.a === 'next' && st) { st.k++; if (st.k >= 5) finish(); else EX[st.k](); }
  });
  intro();
})();
