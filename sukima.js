/* ================================================================
   sukima.js — あそび場「そのルール、すき間はどこ？」（quiz.html#sukima・近づいてから読みこむ）
   ・学校やくらしの「きまり」の貼り紙を 1 枚ずつ見て、いちばん起こりそうな「すき間」（思わぬ抜け道）を 3 つから選ぶ
   ・答えると、貼り紙にヒビが走り、すき間のわけと「ふさぐ工夫」が出る。全 8 枚
   ・正解の数が自己ベスト（azakei_sukima・/ 8）。見た目は sukima.css
   ・きまりは考え方の例。実在の学校のきまりではない
   ・すき間チェッカー：自分で書いたきまりを 7 つの観点で点検する（書いた文は画面の中だけで使い、送らず保存もしない）
   ・結果は shareimg.js で縦長の画像にできる（quiz.html が押したときに読みこむ）
   ================================================================ */
(function () {
  const box = document.querySelector('[data-sukima]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  if (!document.querySelector('link[href^="sukima.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'sukima.css?v=' + ver; document.head.appendChild(l); }
  const KEY = 'azakei_sukima';
  // [しかけの種類, きまり, ねらい, 選択肢 3 つ（最初が正解。表示はならべかえる）, すき間のわけ, ふさぐ工夫]
  const Q = [
    ['得', '宿題を出したら、スタンプ 1 こ。10 こでごほうび。', '宿題をちゃんとやってほしい',
      ['答えを写して、出すだけの人がふえる', '宿題を出す人が、かえって減る', 'スタンプがほしくて、宿題をふやしてと言う人がふえる'],
      'ごほうびが「出したかどうか」で決まると、中身より出すことだけを目ざす人が出てきます。数える物が目標になると、もとのねらいからずれやすい。',
      '出した数ではなく、まちがえた問題を直したら 1 こ、のように「ねらいに近いこと」を数える。'],
    ['得', 'ゴミを 1 袋拾ってきたら、10 円わたします。', '町をきれいにしたい',
      ['家のゴミを袋に入れて持ってくる人が出る', 'だれも拾わなくなる', '袋が足りなくなって、町がよごれる'],
      'お金がもらえるのは「袋の数」。町がきれいになったかどうかとは関係がないので、ゴミをふやして袋をふやすほうが楽、という抜け道ができます。',
      '袋の数ではなく、決めた場所が前よりきれいになったかで、班ごとにごほうびを出す。'],
    ['損', '遅刻したら、罰金 100 円。', '遅刻を減らしたい',
      ['「100 円はらえば遅れていい」と考える人が出る', '遅刻がゼロになる', '100 円を持たずに来る人がふえる'],
      '罰金は、見方を変えると「遅れるための値段」。悪いことをした気持ちが、お金をはらえば消えてしまうことがあります。保育園のお迎えの遅れで、罰金を始めたら遅れがふえたという研究もあります。',
      'お金で終わらせず、遅れた理由を聞いて、朝の困りごと（電車・目覚まし）をいっしょに減らす。'],
    ['損', '電気を消し忘れたクラスは、名前を掲示板に貼り出す。', '電気のむだを減らしたい',
      ['クラスどうしで言いつけ合い、空気が悪くなる', '電気を消す人がいなくなる', '掲示板を見る人がふえて、ろうかが混む'],
      'はずかしさを使う罰は効くこともありますが、人どうしの関係をこわしやすいしかけです。だれかを責めるより、消し忘れにくくするほうが長続きします。',
      '最後に出る人がスイッチを見るように、ドアの横に「消した？」の札をつける。消したクラスを数えて、いい知らせとして伝える。'],
    ['見', '掃除が終わったら、チェック表に丸をつける。', '掃除をきちんとしてほしい',
      ['よく見ないまま、丸だけつける', '丸をつけるのを、みんな忘れる', '掃除の時間が長くなりすぎる'],
      '見える化で見えるのは「丸がついたか」だけ。中身をたしかめる人がいないと、丸をつけることが仕事になってしまいます。',
      'ときどき、ほかの班が見回って、ひとこと書く。丸の数ではなく「気づいたこと」を 1 つ書く欄にする。'],
    ['楽', 'テスト前の自習室は、先着順。', 'だれでも使えるようにしたい',
      ['朝早く来て、荷物で席だけとっておく人が出る', 'だれも自習室に来なくなる', '自習室がうるさくなる'],
      '先着順は手間がかからない代わりに、「先に来た人が、来ていない時間まで席をおさえる」抜け道があります。席をとるのに、使う必要はないからです。',
      '30 分席をはなれたら、ほかの人が使ってよいことにする。席に「もどる時刻」の札を置く。'],
    ['得', '人気投票で 1 位のクラスに、ごほうび。', '文化祭をもり上げたい',
      ['みんな自分のクラスに入れて、人数の多いクラスが勝つ', 'だれも投票しなくなる', '投票用紙が足りなくなる'],
      '自分のクラスに入れるのがいちばん得になるので、出し物の中身より、クラスの人数で決まりやすくなります。ルールが、最初から有利なクラスをつくってしまう例です。',
      '自分のクラスには入れられないことにする。または、来てくれたお客さんだけが投票する。'],
    ['損', '購買の人気パンは、1 人 1 個まで。', 'みんなに行きわたらせたい',
      ['友だちにたのんで、代わりに買ってもらう', 'パンが売れ残る', '購買に来る人がいなくなる'],
      '1 人 1 個という制限は、人を通すとすり抜けられます。たのまれた人も悪気がないので、止めるのがむずかしいすき間です。',
      '前の日に予約の紙を出し、名前で受けとる。くじで買える人を決める（経済ラボの「購買のパン、どう売る？」でためせます）。']
  ];
  // すき間チェッカーの 7 つの観点 [印, 観点, 問い, あやしいときのヒント]（8 枚の貼り紙から取り出したもの）
  const CK = [
    ['数', '数えるもの', '「数えているもの」と「ほんとうのねらい」は、同じ？', '数ではなく、ねらいに近いこと（直した・きれいになった）を数えてみる。'],
    ['値', 'お金で済む', 'お金をはらえば、守らなくてよいことにならない？', '罰をお金だけにせず、困りごとの原因をいっしょに減らす。'],
    ['代', 'すり抜け', 'ほかの人にたのんで、すり抜けられない？', '名前や予約で、本人が受けとるようにする。'],
    ['陰', '見ていない時', 'だれも見ていないときでも、守られる？', 'ときどき別の人が見回る。中身を一言書く欄をつくる。'],
    ['先', '先にとった人', '先に来た人や、人数の多い側だけが、ずっと得をしない？', '時間で交代する。自分の側には入れられないようにする。'],
    ['人', '人の関係', 'だれかを責めたり、はずかしい思いをさせたりしない？', '責めるより、まちがえにくくするしかけ（札・置き場所）に変える。'],
    ['手', '続ける手間', 'しかけを続ける係の手間は、だれが受けもつ？', '係を交代制にする。手間の少ないしかけを 1 つ選ぶ。']
  ];
  const CA = [['ok', '大丈夫'], ['ng', 'あやしい'], ['q', 'わからない']];
  const TITLE = [[8, 'すき間名人', '名'], [6, 'しかけの目利き', '目'], [3, 'すき間見習い', '見'], [0, 'これから見つける人', '始']];
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CRACK = '<svg class="sk2-crack" viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true"><path d="M-4 62 L46 78 L70 58 L112 96 L138 84 L176 122 L204 104 L240 140 L268 128 L304 156"/><path class="sk2-c2" d="M112 96 L118 128 L104 150"/><path class="sk2-c2" d="M204 104 L214 74 L232 66"/></svg>';
  let st = null;

  function intro() {
    const b = getB();
    box.innerHTML = `<div class="sk2-intro">
      <div class="sk2-paper is-mini" aria-hidden="true"><p class="sk2-pk">きまり</p><p class="sk2-pr">ろうかは、走らない</p>${CRACK}</div>
      <div><p class="sk2-lead">どんなに考えたきまりにも、思わぬ抜け道「すき間」があります。8 枚の貼り紙を見て、いちばん起こりそうなすき間を当てよう。見つけたら、ふさぐ工夫も考えてみよう。</p>
      <p class="sk2-meta">全 8 枚・約 3 分${b ? `・自己ベスト ${b} / 8` : ''}</p>
      <span class="sk2-acts"><button type="button" class="sk2-go" data-a="start">貼り紙を見る</button><button type="button" class="sk2-go is-ghost" data-a="check">自分のきまりを点検する</button></span></div></div>`;
  }
  function show() {
    const [kind, rule, aim, ch] = Q[st.i];
    st.order = shuffle([0, 1, 2]);
    box.innerHTML = `<div class="sk2-q">
      <div class="sk2-top"><span>${st.i + 1} / ${Q.length}</span><span class="sk2-dots" aria-hidden="true">${Q.map((_, i) => `<i class="${i < st.i ? (st.res[i] ? 'is-ok' : 'is-ng') : i === st.i ? 'is-now' : ''}"></i>`).join('')}</span><span>正解 ${st.ok}</span></div>
      <div class="sk2-paper" data-k="paper"><span class="sk2-tape" aria-hidden="true"></span><p class="sk2-pk"><i aria-hidden="true">${kind}</i>きまり</p><p class="sk2-pr">${esc(rule)}</p><p class="sk2-aim">ねらい：${esc(aim)}</p>${CRACK}</div>
      <p class="sk2-ask">このきまりで、いちばん起こりそうな「すき間」は？</p>
      <div class="sk2-ch" role="group" aria-label="選択肢">${st.order.map(o => `<button type="button" data-o="${o}">${esc(ch[o])}</button>`).join('')}</div>
      <div class="sk2-ex" data-k="ex" aria-live="polite"></div></div>`;
  }
  function answer(o) {
    if (st.done) return; st.done = true;
    const q = Q[st.i], ok = o === 0;
    st.res[st.i] = ok; if (ok) st.ok++;
    if (ok && window.AZAKEI_NOTE) window.AZAKEI_NOTE('sk-' + st.i);
    box.querySelectorAll('.sk2-ch button').forEach(b => { b.disabled = true; const v = +b.dataset.o; b.classList.toggle('is-right', v === 0); b.classList.toggle('is-wrong', v === o && !ok); });
    box.querySelector('[data-k="paper"]').classList.add('is-cracked');
    box.querySelector('[data-k="ex"]').innerHTML = `<p class="sk2-v ${ok ? 'is-ok' : 'is-ng'}">${ok ? '見つけた！' : 'おしい。いちばん起こりそうなのは、緑のすき間'}</p>
      <p><b>すき間のわけ</b>${esc(q[4])}</p><p class="sk2-fix"><b>ふさぐ工夫の例</b>${esc(q[5])}</p>
      <button type="button" class="sk2-go" data-a="next">${st.i + 1 < Q.length ? '次の貼り紙' : '結果を見る'}</button>`;
    const nx = box.querySelector('[data-a="next"]'); if (nx) nx.focus({ preventScroll: true });
  }
  function end() {
    const prev = getB(), best = st.ok > prev;
    try { if (best) localStorage.setItem(KEY, String(st.ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => st.ok >= x[0]);
    box.innerHTML = `<div class="sk2-end">
      <span class="sk2-seal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="sk2-big"><b>${st.ok}</b> / ${Q.length}</p>
      <p class="sk2-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / 8</small>` : ''}</p>
      <ul class="sk2-sum">${Q.map((q, i) => `<li class="${st.res[i] ? 'is-ok' : 'is-ng'}"><i aria-hidden="true">${q[0]}</i>${esc(q[1])}</li>`).join('')}</ul>
      <div class="sk2-lesson"><p><b>すき間は、なくせない。だから、ためして直す。</b>8 枚のどのきまりも、ねらいはまっとうでした。それでもすき間ができるのは、人が「きまりの文字どおり」に動くからです。新しい仕組みは、1 回で完成させるより、小さくためして、すき間を見つけてふさぐほうがうまくいきます。</p>
      <p class="sk2-links"><a href="sim.html#kasa">貸し傘のしかけで、すき間をためす</a><a href="sekkeishitsu.html#sekkei">仕組みの設計室で、自分のしかけを描く</a></p></div>
      <span class="sk2-acts is-c"><button type="button" class="sk2-go" data-a="start">もう一度、見つける</button><button type="button" class="sk2-go is-ghost" data-a="check">自分のきまりを点検する</button>${window.AZAKEI_SHARE_IMG ? '<button type="button" class="sk2-go is-ghost" data-a="img">画像で保存</button>' : ''}</span></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.sk2-end'), 'sukima', ti, TITLE.length);
  }
  // ---- すき間チェッカー ----
  let ck = { rule: '', a: {} };
  function check() {
    box.innerHTML = `<div class="sk2-ck">
      <p class="sk2-ck-h">すき間チェッカー</p>
      <p class="sk2-ck-l">クラスや部活で考えたきまりを書いて、7 つの観点で点検しよう。8 枚の貼り紙で見つけたすき間を、自分のきまりに当てはめてみます。</p>
      <label class="sk2-ck-in"><span>きまり<small>40 字まで</small></span><input type="text" maxlength="40" data-ck-rule placeholder="例：昼休みの体育館は、学年ごとに曜日で使う" value="${esc(ck.rule)}" autocomplete="off" /></label>
      <ol class="sk2-ck-list">${CK.map((c, i) => `<li><p><i aria-hidden="true">${c[0]}</i><span><b>${c[1]}</b>${c[2]}</span></p><div class="sk2-ck-a" role="radiogroup" aria-label="${c[1]}">${CA.map(([v, t]) => `<button type="button" role="radio" data-ck="${i}" data-v="${v}" aria-checked="${ck.a[i] === v}">${t}</button>`).join('')}</div></li>`).join('')}</ol>
      <p class="sk2-priv">書いた文は、この画面の中だけで使います。どこにも送らず、保存もしません。人の名前は書かないでね。</p>
      <span class="sk2-acts"><button type="button" class="sk2-go" data-a="ckdone">点検の結果を見る</button><button type="button" class="sk2-go is-ghost" data-a="intro">もどる</button></span>
    </div>`;
  }
  function ckResult() {
    const ng = CK.filter((_, i) => ck.a[i] === 'ng'), q = CK.filter((_, i) => ck.a[i] === 'q'), done = Object.keys(ck.a).length;
    const rule = ck.rule.trim() || '（きまりは書かずに点検）';
    box.innerHTML = `<div class="sk2-ck">
      <div class="sk2-paper${ng.length ? ' is-cracked' : ''}" data-k="paper"><span class="sk2-tape" aria-hidden="true"></span><p class="sk2-pk">わたしのきまり</p><p class="sk2-pr"></p><p class="sk2-aim">点検した観点 ${done} / 7・あやしい ${ng.length}・わからない ${q.length}</p>${ng.length ? CRACK : ''}</div>
      ${ng.length ? `<p class="sk2-ask">あやしいところと、ふさぐ工夫のヒント</p><ul class="sk2-ck-r">${ng.map(c => `<li><i aria-hidden="true">${c[0]}</i><span><b>${c[1]}</b>${c[3]}</span></li>`).join('')}</ul>` : `<p class="sk2-ask">${done ? 'あやしいところは、見つかりませんでした。' : 'まだ 1 つも点検していません。'}</p>`}
      ${q.length ? `<p class="sk2-ck-q">「わからない」が ${q.length} つ。ためしに小さく始めてみて、実際に起きることを見るのがいちばんの点検です。</p>` : ''}
      <p class="sk2-ck-q">すき間がゼロのきまりは、ほとんどありません。見つけたすき間を、どこまでなら受け入れるかを決めるのも、仕組みづくりです。</p>
      <span class="sk2-acts is-c"><button type="button" class="sk2-go" data-a="check">点検しなおす</button>${window.AZAKEI_SHARE_IMG ? '<button type="button" class="sk2-go is-ghost" data-a="ckimg">画像で保存</button>' : ''}<button type="button" class="sk2-go is-ghost" data-a="intro">はじめにもどる</button></span>
    </div>`;
    box.querySelector('.sk2-pr').textContent = rule;
  }
  async function saveImg(btn, o) {
    btn.disabled = true; const t0 = btn.textContent; btn.textContent = '…';
    try { const r = await window.AZAKEI_SHARE_IMG(o); btn.textContent = r === 'cancel' ? t0 : '保存しました！'; } catch (e) { btn.textContent = '画像を作れませんでした'; }
    setTimeout(() => { btn.textContent = t0; btn.disabled = false; }, 2200);
  }
  box.addEventListener('input', e => { if (e.target.matches('[data-ck-rule]')) ck.rule = e.target.value.replace(/[\u0000-\u001f\u007f]/g, ''); });
  box.addEventListener('click', e => {
    const cb = e.target.closest('[data-ck]');
    if (cb) { ck.a[cb.dataset.ck] = cb.dataset.v; cb.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', String(x === cb))); return; }
  });
  box.addEventListener('click', e => {
    const a = e.target.closest('[data-a]');
    if (a) {
      if (a.dataset.a === 'start') { st = { i: 0, ok: 0, res: [], done: false }; show(); }
      else if (a.dataset.a === 'next') { st.i++; st.done = false; if (st.i < Q.length) show(); else end(); }
      else if (a.dataset.a === 'check') check();
      else if (a.dataset.a === 'ckdone') ckResult();
      else if (a.dataset.a === 'intro') intro();
      else if (a.dataset.a === 'img') { const ti = TITLE.findIndex(x => st.ok >= x[0]); saveImg(a, { kicker: 'そのルール、すき間はどこ？', big: String(st.ok), bigUnit: '/ 8', title: `称号「${TITLE[ti][1]}」`, subtitle: '麻経のすき間さがし', lines: ['8 枚のきまりの貼り紙から、思わぬ抜け道「すき間」を見つけた。'], cta: 'あなたは、いくつ見つけられる？', url: 'azakeiten.github.io/quiz.html#sukima', filename: 'azakei-sukima-' + st.ok, text: `そのルール、すき間はどこ？ ${st.ok} / 8 で「${TITLE[ti][1]}」でした。` }); return; }
      else if (a.dataset.a === 'ckimg') { const ng = CK.filter((_, i) => ck.a[i] === 'ng'); saveImg(a, { kicker: 'すき間チェッカー', big: String(ng.length), bigUnit: 'つ', title: ck.rule.trim() || 'わたしのきまり', subtitle: 'あやしいところ', lines: ng.length ? [`${ng.map(c => c[1]).join("・")}が、あやしい。`, "すき間を見つけたら、ふさぐ工夫を考える。"] : ['7 つの観点で、あやしいところは見つからなかった。'], cta: 'きまりのすき間、点検してみよう', url: 'azakeiten.github.io/quiz.html#sukima', filename: 'azakei-sukima-check', text: 'すき間チェッカーで、きまりを点検しました。' }); return; }
      box.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      const f = box.querySelector('[data-ck-rule], .sk2-ch button, .sk2-go'); if (f && a.dataset.a !== 'start') f.focus({ preventScroll: true });
      return;
    }
    const c = e.target.closest('[data-o]'); if (c) answer(+c.dataset.o);
  });
  intro();
})();
