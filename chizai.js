/* ================================================================
   chizai.js — あそび場：そのアイデア、守られる？（知的財産権：特許・著作権・商標・近づいてから読みこむ）
   ・カードを「特許」「著作権」「商標」「守られない」の 4 つの盾に分ける。12 枚から 10 問
   ・答えると、カードに盾のはんこ。下の棚に、盾ごとに並ぶ
   ・最後に、守られる期間（特許：出願から原則 20 年／商標：登録から 10 年、更新で続けられる／著作権：原則、作者が亡くなって 70 年）
     と、「なぜ期限があるのか」（特許が切れると、ほかの会社も同じ薬をつくれて、ジェネリック医薬品として安く出ることがある）
   ・正解の数が自己ベスト（azakei_chizai・/ 10）。見た目は chizai.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-chizai]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="chizai.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'chizai.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_chizai', N = 10;
  // 盾：[名前, 一字, 色, ひとこと]
  const SH = [['特許', '特', '#2f6fa0', '発明'], ['著作権', '著', '#c2412e', '作品'], ['商標', '商', '#b8861a', '目じるし'], ['守られない', '無', '#6b707a', 'みんなのもの']];
  // [一字, できごと, 盾, 説明]
  const C = [
    ['発', '新しいしくみで、ゴミをよく吸う掃除機を発明した', 0, 'ものや方法の新しい発明は「特許」。国に出願して認められると、決まった期間、ほかの人が勝手に作って売れなくなります。'],
    ['本', '自分で書いた小説', 1, '小説・マンガ・絵・音楽などの作品は「著作権」。つくった時点で生まれ、届け出はいりません。'],
    ['印', 'パン屋さんのロゴマークと、お店の名前', 2, '商品やお店の目じるしになる名前やマークは「商標」。登録すると、ほかの人が同じものを使えなくなります。'],
    ['曲', 'オリジナルの曲をつくって、動画にした', 1, '曲も動画も、つくった人の著作物です。'],
    ['薬', '新しい薬と、その作り方', 0, '新しい薬や作り方も特許で守られます。開発にかかった大きなお金を取りもどせるようにするためでもあります。'],
    ['写', 'スマホで撮った、夕焼けの写真', 1, '写真も、撮った人の著作物です。'],
    ['思', '「カレーにチーズをのせたらおいしい」という思いつき', 3, 'アイデアだけでは守られません。著作権が守るのは文章や絵などの「表現」で、考えそのものではありません。'],
    ['事', '「きのう東京で雪がふった」というできごと', 3, '事実そのものは、だれのものでもありません。ただし、それを書いた記事の文章には著作権があります。'],
    ['ゲ', 'スマホゲームのプログラム', 1, 'プログラムも、著作物として著作権で守られます。'],
    ['菓', 'お菓子の商品名「〇〇チョコ」', 2, '商品名も、登録すれば商標として守られます。'],
    ['傘', '片手で開け閉めできる、新しい傘のしくみ', 0, 'しくみの工夫は特許で守られます（小さな工夫を守る「実用新案」という、べつのしくみもあります）。'],
    ['料', '料理の名前「肉じゃが」', 3, '昔からみんなが使っている、ふつうの名前は、だれかひとりのものにはできません。']
  ];
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  let st = null;
  const shield = (s, k) => `<svg class="cz2-sh" viewBox="0 0 40 46" aria-hidden="true"><path d="M20 2 L37 8 V22 C37 33 29 41 20 44 C11 41 3 33 3 22 V8 Z" fill="${s[2]}"/><text x="20" y="28" text-anchor="middle">${s[1]}</text></svg>`;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="cz2-intro">
      <div class="cz2-four" aria-hidden="true">${SH.map((s, k) => `<span style="--d:${k * 120}ms">${shield(s, k)}</span>`).join('')}</div>
      <div><p class="cz2-kicker">発明・作品・目じるし</p><h3 class="cz2-h">そのアイデア、守られる？</h3>
      <p class="cz2-p">新しい発明や、作品、お店の名前は、まねされないように守るしくみがあります（<b>知的財産権</b>）。発明を守る<b>特許</b>、作品を守る<b>著作権</b>、名前やマークを守る<b>商標</b>。でも、守られないものもあります。出てくるカードを、4 つの盾に分けよう。全 ${N} 問。</p>
      <p class="cz2-best">${b ? `自己ベスト <b>${b}</b> / ${N}` : 'はじめての挑戦'}</p>
      <button type="button" class="cz2-go" data-a="start">カードを見る</button></div></div>`;
  };
  const start = () => {
    st = { i: 0, ok: 0, lock: false, d: [...C].sort(() => Math.random() - .5).slice(0, N), miss: [] };
    box.innerHTML = `<div class="cz2-play">
      <div class="cz2-top"><span class="cz2-no" data-k="no"></span><span class="cz2-sc">正解 <b data-k="sc">0</b></span></div>
      <div class="cz2-card" data-k="card"></div>
      <div class="cz2-btns">${SH.map((s, k) => `<button type="button" data-o="${k}" style="--c:${s[2]}">${shield(s, k)}<b>${s[0]}</b><small>${s[3]}</small></button>`).join('')}</div>
      <p class="cz2-fb" data-k="fb" aria-live="polite"></p>
      <button type="button" class="cz2-go cz2-next" data-a="next" hidden>次のカード</button>
      <div class="cz2-shelf">${SH.map((s, k) => `<div style="--c:${s[2]}"><p>${s[0]}</p><span data-k="sh${k}"></span></div>`).join('')}</div></div>`;
    show();
  };
  const q = s => box.querySelector(`[data-k="${s}"]`);
  const show = () => {
    const c = st.d[st.i];
    q('no').textContent = `${st.i + 1} / ${N}`;
    const el = q('card');
    el.className = 'cz2-card'; el.innerHTML = `<span class="cz2-seal">${c[0]}</span><b>${c[1]}</b>`;
    void el.offsetWidth; el.classList.add('is-in');
    q('fb').className = 'cz2-fb'; q('fb').innerHTML = '';
    box.querySelectorAll('[data-o]').forEach(b => { b.disabled = false; b.classList.remove('is-ok', 'is-ng'); });
    box.querySelector('[data-a="next"]').hidden = true;
    st.lock = false;
  };
  const answer = k => {
    if (!st || st.lock) return;
    st.lock = true;
    const c = st.d[st.i], hit = k === c[2], s = SH[c[2]];
    if (hit) st.ok++; else st.miss.push(c);
    box.querySelectorAll('[data-o]').forEach((b, j) => { b.disabled = true; if (j === c[2]) b.classList.add('is-ok'); else if (j === k) b.classList.add('is-ng'); });
    q('sc').textContent = st.ok;
    q('card').insertAdjacentHTML('beforeend', `<i class="cz2-stamp" style="--c:${s[2]}">${shield(s, c[2])}${s[0]}</i>`);
    q('sh' + c[2]).insertAdjacentHTML('beforeend', `<em class="${hit ? '' : 'is-miss'}">${c[0]}</em>`);
    q('fb').className = 'cz2-fb ' + (hit ? 'is-ok' : 'is-ng');
    q('fb').innerHTML = `<b>${hit ? '正解' : `正しくは「${s[0]}」`}</b>${c[3]}`;
    const nx = box.querySelector('[data-a="next"]'); nx.hidden = false; nx.textContent = st.i + 1 < N ? '次のカード' : '結果を見る';
  };
  const TITLE = [[10, '知的財産の名人', '極'], [8, 'ルールにくわしい人', '良'], [5, '発明家の見習い', '見'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    const s = st; st = null;
    const prev = getB(), best = s.ok > prev;
    try { if (best) localStorage.setItem(KEY, String(s.ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => s.ok >= x[0]);
    box.innerHTML = `<div class="cz2-end">
      <span class="cz2-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="cz2-big"><b>${s.ok}</b> / ${N}</p>
      <p class="cz2-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / ${N}</small>` : ''}</p>
      ${s.miss.length ? `<p class="cz2-l">まちがえたカード</p><ul class="cz2-miss">${s.miss.slice(0, 4).map(c => `<li><b>${c[0]}</b>${c[1]}<span>${SH[c[2]][0]}</span></li>`).join('')}</ul>` : '<p class="cz2-perfect">全問正解！</p>'}
      <p class="cz2-l is-ink">守られる期間（原則）</p>
      <div class="cz2-time">
        <div style="--c:${SH[0][2]};--w:28%"><p>${shield(SH[0], 0)}特許</p><span><i></i></span><small>出願から 20 年。すぎると、だれでも使える</small></div>
        <div style="--c:${SH[2][2]};--w:14%"><p>${shield(SH[2], 2)}商標</p><span><i class="is-loop"></i></span><small>登録から 10 年。更新すれば、ずっと続けられる</small></div>
        <div style="--c:${SH[1][2]};--w:100%"><p>${shield(SH[1], 1)}著作権</p><span><i></i></span><small>つくった人が亡くなってから 70 年まで</small></div>
      </div>
      <div class="cz2-sum"><p><b>なぜ、期限があるの？</b>守られると、発明した人や作った人がもうけを得られるので、新しいものをつくる気持ちが高まります。でも、ずっとひとりじめだと、みんなが便利に使えません。たとえば薬の特許が切れると、ほかの会社も同じ薬をつくれるようになり、「ジェネリック医薬品」として安く出ることがあります。守ることと、広めること。その両方のバランスをとるのが、期限のしくみです。<a href="glossary.html#startup">起業・スタートアップ（用語辞典）</a></p></div>
      <button type="button" class="cz2-go" data-a="start">もう一度、分ける</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.cz2-end'), 'chizai', ti, TITLE.length);
  };
  box.addEventListener('click', e => {
    const o = e.target.closest('[data-o]'); if (o) { answer(+o.dataset.o); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'next' && st && st.lock) { st.i++; if (st.i >= N) finish(); else show(); }
  });
  intro();
})();
