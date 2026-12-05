/* ================================================================
   ask.js — トップ：お札マンにきいてみよう（質問のふきだしを押すと、お札マンがチャットのように答える・近づいてから読みこむ）
   ・答えは、このサイトに書いてあることだけ（数はふえていくので「〇〇をこえる」のように書く）
   ・答えのあとに、そのページへのボタン。最近の 6 つのやりとりまで残す。見た目は ask.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-ask]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="ask.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'ask.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // [質問, 答え, [ボタンの文, リンク]]
  const QA = [
    ['AZAKEI って、なに？', '麻布中学校・高等学校の経済系同好会だよ。ビジネスコンテストや日経ストックリーグへの挑戦、文化祭の体験型展示「麻布経済展」をしているんだ。', ['麻経とは', 'about.html']],
    ['どれで遊べばいい？', 'あそび場と経済ラボに、合わせて 90 をこえる遊びと実験があるよ。迷ったら一覧の上の「おまかせ」を押してみて。テーマで選ぶなら「学びのコース」もおすすめ！', ['あそび場へ', 'quiz.html']],
    ['3 分くらいで遊べるのは？', 'あそび場や経済ラボの一覧で、「時間」の「3 分まで」を押すと、短い遊びだけが出てくるよ。休み時間にもぴったり。', ['3 分の遊びをさがす', 'quiz.html']],
    ['お金のことばが、むずかしい…', '用語辞典があるよ。300 をこえる言葉を、やさしく説明しているんだ。ひらがなで検索しても見つかるよ。言葉によっては、体験できる遊びにもつながっているよ。', ['用語辞典へ', 'glossary.html']],
    ['授業で使える？', '使えるよ！ 用語辞典のページに、遊びを組み合わせた「授業で使う 50 分」の流れの例が 6 つあるよ。登録はいらないんだ。', ['授業で使う 50 分', 'glossary.html#jugyou']],
    ['きみの名前は？', 'ぼくは AZAKEI の公式マスコット。正式な名前はまだ決まっていなくて、いまは「お札マン」と呼ばれているよ。生みの親は AZAKEI の会長なんだ。', ['お札マンの紹介', 'azakei.html']],
    ['遊んだ記録はどこ？', '「わたしの記録」にまとまるよ。自己ベスト、トロフィー、ぼくのひとことを集めた「ことば帳」も見られる。記録はこのブラウザの中だけにあって、どこにも送られないよ。', ['わたしの記録へ', 'mypage.html']],
    ['きみの声は、だれの声？', 'AivisSpeech という音声合成ソフトの「らせつん（喜び）」の声を使っているよ。くわしいクレジットは、方針のページに書いてあるよ。', ['声のクレジット', 'policy.html#voice-credit']]
  ];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const face = () => (window.AZAKEI_OSATSU_SVG || '<span class="ask-f">札</span>');
  box.innerHTML = `<div class="ask-head"><span class="ask-av" aria-hidden="true">${face()}</span><div><p class="ask-k">お札マンに</p><h3 class="ask-h">きいてみよう</h3></div></div>
    <div class="ask-log" data-k="log" aria-live="polite"><div class="ask-msg is-man"><span class="ask-mini" aria-hidden="true">${face()}</span><p>こんにちは！ 下のふきだしから、ききたいことを選んでね。</p></div></div>
    <div class="ask-qs" role="group" aria-label="お札マンへの質問">${QA.map((x, i) => `<button type="button" data-q="${i}">${esc(x[0])}</button>`).join('')}</div>`;
  const log = box.querySelector('[data-k="log"]');
  let busy = false;
  const trim = () => { const m = log.querySelectorAll('.ask-msg'); for (let i = 0; i < m.length - 12; i++) m[i].remove(); };
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-q]'); if (!b || busy) return;
    const [q, a, link] = QA[+b.dataset.q];
    busy = true; b.classList.add('is-used');
    log.insertAdjacentHTML('beforeend', `<div class="ask-msg is-me"><p>${esc(q)}</p></div><div class="ask-msg is-man is-typing"><span class="ask-mini" aria-hidden="true">${face()}</span><p><i></i><i></i><i></i></p></div>`);
    log.scrollTop = log.scrollHeight;
    setTimeout(() => {
      const t = log.querySelector('.is-typing'); if (!t) return;
      t.classList.remove('is-typing');
      t.querySelector('p').innerHTML = `${esc(a)}<a class="ask-go" href="${link[1]}">${esc(link[0])} →</a>`;
      trim(); log.scrollTop = log.scrollHeight; busy = false;
    }, reduce ? 0 : 700 + Math.min(900, a.length * 8));
  });
})();
