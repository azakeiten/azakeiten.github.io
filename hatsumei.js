/* ================================================================
   hatsumei.js — あそび場「昔の困りごと、どう解いた？」（quiz.html#hatsumei・近づいてから読みこむ）
   ・世の中の仕組みは、だれかが困りごとを解くために考えたもの。歴史の 10 の仕組みで、それを体験する
   ・当時の困りごとだけを見て、3 つの案から「本当に使われたしかけ」を当てる。外れの 2 つは、ありそうな作り話
   ・答えるたびに、1550 年から 2010 年までの年表に印が灯る。最後に、自分の年表ができあがる
   ・どの仕組みにも「すき間」がある。それも見せる
   ・年と場所は、広く知られている始まりの目安。正解の数の自己ベストを azakei_hatsumei に（/ 10）
   ・見た目は hatsumei.css（このファイルが読みこむ）
   ================================================================ */
(function () {
  const box = document.querySelector('[data-hatsumei]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  if (!document.querySelector('link[href^="hatsumei.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'hatsumei.css?v=' + ver; document.head.appendChild(l); }
  const KEY = 'azakei_hatsumei';
  // [年, 年の書き方, 場所, 仕組みの名前, 困りごと, 本物のしかけ（答えのあとに出す説明）, [選ぶときの本物の案, 作り話, 作り話]（長さをそろえる）, すき間, 用語辞典の場所]
  const Q = [
    [1577, '1577 年', '安土（いまの滋賀県）', '楽市・楽座', '市場で商売をするには、「座」という特別な商人の仲間に入ったり、税をおさめたりしなければならない。新しい商人が入りにくく、町がなかなかにぎわわない。',
      '市場での税をなくし、座の特別あつかいもやめて、だれでも商売できるようにした', ['市場の税と、座の特別あつかいをなくし、だれでも商売できるようにした', '座の商人だけを守り、ほかの人が勝手に売ると重い罰を与えた', '市場に入るたびに入場料をとり、そのお金で道や橋を直すことにした'],
      '座がなくなると、品物の質や取引の約束を見守る役目を、別に考えないといけない。', 'rakuichi'],
    [1602, '1602 年', 'オランダ', '株式会社', 'アジアまでの航海は、船が沈むこともある大仕事。1 人のお金持ちだけでお金を出すのは、危なすぎる。',
      'たくさんの人から少しずつお金を集め、もうけを分ける。お金を出した分の「株」は、ほかの人に売ることもできる', ['大勢から少しずつお金を集めてもうけを分け、出資の権利を売り買いできるようにした', 'いちばんお金持ちの商人 1 人に船を任せ、もうけもすべてその人のものにした', '船が沈んだら船長が全部を弁償する約束にして、慎重に航海させた'],
      'お金を出した人からは、遠い国での会社のふるまいが見えにくい。もうけのために、無理なことをしてしまうこともある。', 'east-india'],
    [1688, '1688 年ごろ', 'ロンドン', '保険', '船の荷が嵐で沈むと、商人は一度にすべてを失ってしまう。こわくて、遠くとの商売に乗り出せない。',
      'みんなが少しずつお金（保険料）を出し合い、沈んだ人にまとめて払う。コーヒー店に集まる人たちが、船の情報を交換しながら引き受けた', ['みんなで少しずつお金を出し合っておき、船が沈んだ人にまとめて払うことにした', '船が沈んだ商人には、町の全員が品物を 1 つずつ配るように命じた', '嵐の多い季節には船を出すことを禁止して、事故そのものを減らした'],
      '守られていると安心して、用心がゆるむことがある（モラルハザード）。', 'moral-hazard'],
    [1720, '1720 年', '江戸', '町火消し', '木の家がびっしり並ぶ江戸では、火事がすぐに広がる。それなのに、町の人たちの火消しは、まとまって動けていなかった。',
      '町ごとに火消しの組をつくり、それぞれが受け持つ地域を決めた', ['町ごとに火消しの組をつくり、それぞれが受け持つ地域を決めた', '火事を出した家に重い罰金を科して、火の用心をさせることだけにした', '新しく建てる家は、すべて石づくりにするように命じた'],
      '組どうしが手柄を争って、けんかになることもあった。', ''],
    [1730, '1730 年', '大坂・堂島', '先物取引', 'お米のとれ高しだいで、値段が大きく上がったり下がったりする。お米で給料をもらう武士も、商人も、先が読めずに困る。',
      'まだ収穫していないお米を、前もって決めた値段で売り買いできる場をつくり、幕府が公認した', ['収穫前のお米を、前もって決めた値段で売り買いできる場をつくった', 'お米の値段を幕府が決めて、毎年同じ値段に固定した', 'お米を売り買いできる日を、収穫の後の年に 1 日だけにした'],
      '値上がりや値下がりの当てっこだけをねらう人も集まり、値段がかえって大きくゆれることもある。', 'dojima'],
    [1840, '1840 年', 'イギリス', '郵便切手', '手紙の代金は、受け取る人が払っていて、遠いほど高い。受け取りをことわる人もいて、郵便がうまく回らない。',
      '送る人が先に払う「切手」をつくり、国内なら遠くても近くても同じ料金にした', ['送る人が先に払う券をつくり、国内ならどこへでも同じ料金にした', '受け取った人が返事を出すときに、2 通分をまとめて払うことにした', '遠くへの手紙は月に 1 回だけまとめて運び、運ぶ回数を減らした'],
      '切手の使い回しや、にせもの。消印をおして、一度使ったことがわかるようにした。', ''],
    [1882, '1882 年', '東京', '中央銀行（日本銀行）', '明治のはじめ、たくさんの銀行がそれぞれお札を出していた。お札がふえすぎて、物の値段が大きく上がってしまった。',
      'お札を出す役目を 1 つの銀行（日本銀行）にまとめ、お札の量に責任をもたせた', ['お札を出す役目を 1 つの銀行にまとめ、お札の量に責任をもたせた', 'お札をやめて、給料も買い物も、すべてお米で払うことにした', 'お札を出せる銀行をさらにふやし、銀行どうしを競争させた'],
      '1 か所に任せると、その判断がまちがったときの影響が大きい。だから、決め方のルールや説明が大事になる。', 'central-bank'],
    [1983, '1983 年', 'バングラデシュ', 'グラミン銀行', '貧しい人は、家や土地のような「担保」がないので、銀行からお金を借りられない。小さな商売も始められない。',
      '5 人ほどのグループをつくって、少しずつ借りる。仲間どうしで助け合いながら返していく', ['5 人ほどのグループをつくって少しずつ借り、仲間で助け合って返す', '返せる見こみが高い、お金持ちの人だけに、もっとたくさん貸すことにした', '借りたい人には、まず家か土地を買ってもらい、それを担保にした'],
      '仲間どうしの返済のプレッシャーが、強くなりすぎることもある。', ''],
    [1990, '1990 年', 'アメリカ', '排出量取引', '工場の煙にふくまれる物質が、酸性の雨をふらせて森や湖をいためている。でも、工場ごとに減らしやすさがちがう。',
      '国全体で出してよい量の上限を決め、「出してよい権利」を会社どうしで売り買いできるようにした', ['全体で出してよい量の上限を決め、出してよい権利を売り買いできるようにした', 'すべての工場に、まったく同じ量だけ煙を減らすように命じた', '煙が町にとどかないように、煙突をもっと高くすることにした'],
      '上限がゆるいと、売り買いしても全体は減らない。上限の決め方がかなめ。', 'emissions-trading'],
    [2001, '2001 年', 'インターネット', 'みんなで書く百科事典', '百科事典をつくるには、たくさんの専門家と、お金と、長い時間がかかる。',
      'だれでも書けて、だれでも直せる。変えたところは、すべて記録に残る', ['だれでも書けてだれでも直せるようにし、変えたところをすべて記録に残す', 'いちばん詳しい専門家 1 人だけに、すべての記事を書いてもらうことにした', '一度書いた記事は、まちがいが見つかっても直せないことにした'],
      'いたずら書きやまちがいも入る。みんなの見張りと、記録からもとに戻せることで防いでいる。', '']
  ];
  const TITLE = [[10, '仕組みの発明王'], [8, '名設計者'], [5, '見習い設計者'], [0, '歴史の旅人']];
  const Y0 = 1550, Y1 = 2010, x = y => ((y - Y0) / (Y1 - Y0) * 100).toFixed(2);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let best = 0; try { best = +localStorage.getItem(KEY) || 0; } catch (e) {}
  const st = { i: -1, ok: 0, got: [], order: [] };

  box.innerHTML = `
    <div class="hm-line" aria-hidden="true">
      <div class="hm-bar"><span class="hm-fill" data-k="fill"></span>${Q.map((q, k) => `<i class="hm-dot" data-d="${k}" style="left:${x(q[0])}%"><b>${q[0]}</b></i>`).join('')}</div>
      <p class="hm-ends"><span>${Y0}</span><span>${Y1}</span></p>
    </div>
    <div class="hm-stage" data-k="stage" aria-live="polite"></div>`;
  const K = k => box.querySelector(`[data-k="${k}"]`);
  const stage = K('stage');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  function line() {
    box.querySelectorAll('.hm-dot').forEach(d => { const k = +d.dataset.d; d.classList.toggle('is-on', st.got[k] !== undefined); d.classList.toggle('is-ok', st.got[k] === true); d.classList.toggle('is-now', k === st.i); });
    const last = st.got.length ? Q[st.got.length - 1][0] : Y0;
    K('fill').style.width = `${x(last)}%`;
  }
  function intro() {
    st.i = -1; line();
    stage.innerHTML = `<div class="hm-card hm-intro">
      <p class="hm-k">10 の困りごと</p>
      <h3>世の中の仕組みは、だれかの発明。</h3>
      <p>楽市・楽座、株式会社、保険、切手……。いまはあたりまえの仕組みも、はじめは、だれかが困りごとを解くために考えたもの。当時の困りごとだけを見て、3 つの案から、本当に使われたしかけを当てよう。答えるたびに、上の年表に印が灯ります。</p>
      ${best ? `<p class="hm-best">自己ベスト ${best} / ${Q.length}</p>` : ''}
      <button type="button" class="hm-go" data-a="start">1577 年から、はじめる</button>
    </div>`;
  }
  function ask() {
    const q = Q[st.i]; line();
    const opts = shuffle([[q[6][0], true], [q[6][1], false], [q[6][2], false]]);
    stage.innerHTML = `<div class="hm-card hm-q${reduce ? '' : ' is-in'}">
      <p class="hm-era"><b>${q[1]}</b><span>${esc(q[2])}</span><small>${st.i + 1} / ${Q.length}</small></p>
      <div class="hm-scroll"><p class="hm-k">困りごと</p><p class="hm-trouble">${esc(q[4])}</p></div>
      <p class="hm-ask">あなたなら、どんなしかけにする？</p>
      <div class="hm-opts" role="group" aria-label="しかけの案">${opts.map(([t, ok]) => `<button type="button" class="hm-opt" data-ok="${ok ? 1 : 0}">${esc(t)}</button>`).join('')}</div>
      <div class="hm-ans" data-k="ans" hidden></div>
    </div>`;
    const first = stage.querySelector('.hm-opt'); if (first) first.focus({ preventScroll: true });
  }
  function answer(btn) {
    const q = Q[st.i], ok = btn.dataset.ok === '1';
    stage.querySelectorAll('.hm-opt').forEach(b => { b.disabled = true; b.classList.toggle('is-real', b.dataset.ok === '1'); });
    btn.classList.add(ok ? 'is-hit' : 'is-miss');
    st.got[st.i] = ok; if (ok) st.ok++;
    if (window.AZAKEI_NOTE) window.AZAKEI_NOTE('hm-' + q[0]);
    line();
    const a = K('ans'); a.hidden = false;
    a.innerHTML = `<p class="hm-stamp${ok ? '' : ' is-no'}" aria-hidden="true">${ok ? '本物' : '惜しい'}</p>
      <p class="hm-name"><small>${q[1]}・${esc(q[2])}</small>${esc(q[3])}</p>
      <p class="hm-real"><b>本当のしかけ</b>${esc(q[5])}</p>
      <p class="hm-gap"><b>すき間</b>${esc(q[7])}${q[8] ? ` <a href="glossary.html#${q[8]}">用語辞典で読む</a>` : ''}</p>
      <button type="button" class="hm-go" data-a="next">${st.i + 1 < Q.length ? `次は ${Q[st.i + 1][1]}へ` : '年表を完成させる'}</button>`;
    a.querySelector('[data-a="next"]').focus({ preventScroll: true });
  }
  function end() {
    st.i = Q.length; line();
    if (st.ok > best) { best = st.ok; try { localStorage.setItem(KEY, String(best)); } catch (e) {} }
    const ti = TITLE.find(t => st.ok >= t[0])[1];
    stage.innerHTML = `<div class="hm-card hm-end${reduce ? '' : ' is-in'}">
      <p class="hm-k">あなたの仕組み年表</p>
      <p class="hm-score"><b>${st.ok}</b> / ${Q.length}<span>称号「${ti}」</span></p>
      <ol class="hm-list">${Q.map((q, k) => `<li class="${st.got[k] ? 'is-ok' : ''}" style="--d:${k * 70}ms"><b>${q[1]}</b><span>${esc(q[3])}</span><small>${esc(q[2])}</small></li>`).join('')}</ol>
      <p class="hm-next">どの仕組みも、すき間をかかえながら、少しずつ直されてきました。次の発明は、あなたの番。身の回りの困りごとに、しかけを考えてみよう。</p>
      <span class="hm-acts"><button type="button" class="hm-go" data-a="start">もう一度</button>${window.AZAKEI_SHARE_IMG ? '<button type="button" class="hm-go is-ghost" data-a="img">画像で保存</button>' : ''}<a class="hm-go is-ghost" href="sekkeishitsu.html#ideabox">アイデア箱に案を入れる</a></span>
    </div>`;
    if (st.ok === Q.length && window.AZAKEI_TALK) window.AZAKEI_TALK(stage.querySelector('.hm-next'), 'hatsumei', st.ok, Q.length);
  }
  async function saveImg(btn) {
    const t0 = btn.textContent; btn.disabled = true; btn.textContent = '画像を作っています…';
    const ti = TITLE.find(t => st.ok >= t[0])[1];
    try {
      const r = await window.AZAKEI_SHARE_IMG({ kicker: '昔の困りごと、どう解いた？', big: String(st.ok), bigUnit: '/ 10', title: `称号「${ti}」`, subtitle: '麻経の仕組み年表', lines: ['楽市・楽座から、みんなで書く百科事典まで。', '10 の仕組みの、本当のしかけを当てた。'], cta: '仕組みは、だれかの発明。あなたは何問？', url: 'azakeiten.github.io/quiz.html#hatsumei', filename: 'azakei-hatsumei-' + st.ok, text: `昔の困りごと、どう解いた？ ${st.ok} / 10 で「${ti}」でした。` });
      btn.textContent = r === 'cancel' ? t0 : '保存しました！';
    } catch (e) { btn.textContent = '画像を作れませんでした'; }
    btn.disabled = false;
  }
  box.addEventListener('click', e => {
    const o = e.target.closest('.hm-opt'); if (o && !o.disabled) { answer(o); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') { st.i = 0; st.ok = 0; st.got = []; ask(); box.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); }
    else if (a.dataset.a === 'next') { st.i++; if (st.i < Q.length) ask(); else end(); }
    else if (a.dataset.a === 'img') saveImg(a);
  });
  intro();
})();
