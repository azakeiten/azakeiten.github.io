/* ================================================================
   buhin.js — 「AZAKEI として」の仕組みの部品箱（sekkeishitsu.html#buhin・近づいてから読みこむ）
   ・経済ラボとあそび場の実験を、中で使われている「仕組みの部品」ごとに 10 の引き出しにまとめる
   ・引き出しを開けると：部品のはたらき／その部品を使う実験（ためした実験には「済」）／世の中では／よくあるすき間
   ・世の中の例は、サイトの中で出典を確かめて書いたもの（図鑑・各実験の「本当の世界では」）だけ
   ・見た目は buhin.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-buhin]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  if (!document.querySelector('link[href^="buhin.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'buhin.css?v=' + ver; document.head.appendChild(l); }
  const arr = k => { try { const v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v.map(String) : []; } catch (e) { return []; } };
  const tried = new Set(arr('azakei_lab_tried').map(x => 'sim' + (x[0] === '#' ? x : '#' + x)).concat(arr('azakei_play_tried').map(x => 'quiz' + (x[0] === '#' ? x : '#' + x))));

  /* [ページ#id, 題名] */
  const L = {
    'sim#jutai': '朝の道路、どうすいてもらう？', 'sim#waku': 'CO2 の枠を売り買いする', 'sim#kisei': '値段を決めてしまうと？', 'sim#warikan': '打ち上げの割り勘、頼みすぎる？',
    'sim#kobai': '購買のパン、どう売る？', 'sim#gyoretsu': '文化祭の行列、どうさばく？', 'sim#touban': 'いやな当番、どう分ける？', 'sim#iinkai': '委員会決め、正直に書くと損をする？',
    'sim#seri': 'せりの会場', 'sim#sekigae': '席がえ、交換したら全員得する？', 'quiz#match': '部活のわりふり、どう決める？',
    'sim#kiriwake': 'ケーキ、どう切ればもめない？', 'sim#gini': '100 人の村の、お金の分け方', 'quiz#wakeru': '1,000 円、どう分ける？',
    'sim#hoken': 'みんなで備える箱', 'sim#ike': 'みんなの池', 'sim#suido': '人がへる町の水道代', 'sim#cf': 'クラウドファンディングで集めよう',
    'sim#bokin': '募金、「同じ額を足します」は効く？', 'sim#jitensha': 'シェアサイクル、なぜ坂の上に自転車がない？', 'sim#kasa': '貸し傘、なぜ消える？',
    'sim#hyouka': 'フリマの★評価、信じていい？', 'sim#gurafu': 'グラフのうそを見破れ', 'sim#receipt': 'レシートの中の税金', 'quiz#lemon': 'フリマのなぞ',
    'sim#tsuuka': 'お祭りの券の工房', 'sim#chiiki': 'めぐる町のお金', 'sim#crypto': '暗号資産とブロックチェーン',
    'sim#shoki': '申しこみ用紙、はじめから○がついていたら？', 'sim#shimekiri': '文化祭の準備、締め切りはいつにする？', 'sim#norikae': '連絡アプリ、みんなで乗りかえられる？'
  };
  /* つくる道のメモ（すき間ノートから来たとき）。このタブの中だけ */
  let make = null; try { make = JSON.parse(sessionStorage.getItem('azakei_make') || 'null'); } catch (e) {}
  const KIND = { '値': 'son', '足': 'tok', '見': 'mieru' };
  const saveMake = () => { try { sessionStorage.setItem('azakei_make', JSON.stringify(make)); } catch (e) {} window.dispatchEvent(new CustomEvent('azakei-make')); };
  const steps = n => `<ol class="mk-steps" aria-label="仕組みをつくる道">${['すき間を見つける', '部品を選ぶ', '案を書く'].map((t, i) => `<li class="${i < n ? 'is-done' : i === n ? 'is-now' : ''}"${i === n ? ' aria-current="step"' : ''}><span>${i + 1}</span>${t}</li>`).join('')}</ol>`;
  window.AZAKEI_MAKE_STEPS = steps;
  const PARTS = [
    { s: '値', nm: '値段をつける', c: '#b5432f', does: '使う人が、使った分だけ払う。こむところや、とりすぎるところに値段がつくと、本当に必要な人だけが使うようになる。', labs: ['sim#jutai', 'sim#waku', 'sim#kisei', 'sim#warikan'], world: ['ロンドンの混雑料金（イギリス・2003 年から）', 'レジ袋の有料化（日本・2020 年 7 月から）'], gap: 'お金に余裕のある人だけが、使えるようになりやすい。' },
    { s: '順', nm: '順番とくじ', c: '#2b5f8a', does: '早い者勝ちのかわりに、順番に回す・くじで決める・時間を指定した券をくばる。足の速さや、近くにいるかどうかで決まらなくなる。', labs: ['sim#kobai', 'sim#gyoretsu', 'sim#touban', 'sim#iinkai'], world: [], gap: '公平に見えても、「どれくらいほしいか」は決め方に入らない。' },
    { s: '競', nm: '手をあげて値をつける', c: '#8a6414', does: 'ほしい人・引き受けたい人が、自分で値をつける。いちばん高い人（いちばん安く引き受ける人）に決まる。', labs: ['sim#seri', 'sim#touban'], world: ['ヴィックリーの入札（2 番めの値段で払う）の考え方'], gap: '決め方によっては、本当の気持ちより低く言ったほうが得になる。' },
    { s: '輪', nm: '交換と組み合わせ', c: '#2f6b3a', does: 'お金を使わずに、持っているもの同士を交換する。2 人ずつでなく、輪になって回すと、みんなが得をすることもある。', labs: ['sim#sekigae', 'sim#iinkai', 'quiz#match'], world: ['腎臓の交換（型が合わないペアどうしが輪になる）'], gap: 'はじめに持っているものが人気のない人は、交換しても、あまり良くならない。' },
    { s: '分', nm: '切る人と選ぶ人を分ける', c: '#5b3f8a', does: '分ける人と、先に選ぶ人を別にする。分ける人は、どちらを取られてもいいように、ていねいに分けるようになる。', labs: ['sim#kiriwake', 'sim#gini', 'quiz#wakeru'], world: ['国連海洋法条約（1982 年）の、海の底の区域を 2 つに分けるきまり'], gap: '人数がふえると、手順がとても長く、むずかしくなる。' },
    { s: '合', nm: 'みんなで出し合う', c: '#3f7a7a', does: '1 人では大きすぎる負担を、みんなで少しずつ出し合う。困った人のところへ、集めたお金がとどく。', labs: ['sim#hoken', 'sim#warikan', 'sim#suido', 'sim#ike', 'sim#cf'], world: [], gap: '自分の負担が小さく見えると、使いすぎ・とりすぎ・頼みすぎが起きる。' },
    { s: '足', nm: '足す・ごほうび', c: '#c0563a', does: 'してほしいことをした人に、ごほうびや上乗せをつける。返したらお金がもどる、入れたら同じ額が足される。', labs: ['sim#bokin', 'sim#jitensha', 'sim#kasa', 'sim#cf'], world: ['空き容器のデポジット（ドイツなど）', '会社が社員の寄付に同じ額を足すマッチングギフト'], gap: '足すお金やごほうびには上限がある。なくなると、効き目も消える。' },
    { s: '見', nm: '見える化と評判', c: '#6b5a44', does: '見えなかったことを、数字や★や目もりにして見せる。見えるだけで、人の動きが変わることがある。', labs: ['sim#hyouka', 'sim#gurafu', 'sim#receipt', 'quiz#lemon'], world: ['信号の待ち時間の表示（日本の多くの交差点）'], gap: '見える数字そのものが、ごまかされることがある。' },
    { s: '券', nm: '券やポイントを回す', c: '#a77b16', does: 'その場所だけで使える券やポイントを決めて、回してもらう。どこで使えるか・何枚あるかのルールで、めぐり方が変わる。', labs: ['sim#tsuuka', 'sim#chiiki', 'sim#crypto'], world: [], gap: 'にせものや、使えるお店の少なさへの対策がいる。' },
    { s: '形', nm: '選ぶ場面の形を変える', c: '#3a6f5c', does: 'はじめから○をつけておく、締め切りを分ける、どちらかを必ず選んでもらう。決まりは同じでも、選ぶ場面の形を変えると、人の「めんどう」「あとまわし」のくせに合った動きになる。', labs: ['sim#shoki', 'sim#shimekiri', 'sim#norikae'], world: ['会社の積み立て年金に、はじめから入っていることにする（アメリカ・やめるのは自由）'], gap: 'はじめの形が強すぎると、本当の気持ちとずれたまま決まってしまう。' }
  ];
  const nTried = p => p.labs.filter(k => tried.has(k)).length;
  const href = k => { const [pg, id] = k.split('#'); return `${pg}.html#${id}`; };
  const usedParts = PARTS.filter(p => nTried(p) > 0).length;
  box.innerHTML = `<div class="bh">
    ${make && make.gap ? `<div class="mk-memo" data-k="memo">${steps(1)}<p class="mk-gap"><b>直したいすき間</b>「${make.gap.nm}」${make.gap.text}<small>（${make.gap.lab}）</small></p><p class="mk-hint">このすき間を直せそうな部品の引き出しを、開けてみよう。<button type="button" class="mk-x" data-a="unmake">メモを消す</button></p></div>` : ''}
    <div class="bh-chest" role="tablist" aria-label="仕組みの部品の引き出し">
      ${PARTS.map((p, i) => `<button type="button" role="tab" class="bh-dr${nTried(p) ? ' is-used' : ''}" id="bh-t${i}" aria-controls="bh-p" aria-selected="false" data-i="${i}" style="--c:${p.c}"><span class="bh-knob" aria-hidden="true"></span><span class="bh-s" aria-hidden="true">${p.s}</span><b>${p.nm}</b><small>実験 ${p.labs.length}${nTried(p) ? `・ためした ${nTried(p)}` : ''}</small></button>`).join('')}
    </div>
    <p class="bh-meter">使ったことのある部品 <b>${usedParts}</b> / ${PARTS.length}<small>（実験をためすと、その部品の引き出しに印がつきます。このブラウザの中だけ）</small></p>
    <div class="bh-panel" id="bh-p" role="tabpanel" aria-live="polite"><p class="bh-empty">引き出しを 1 つ開けてみよう。中には、その部品を使っている実験と、世の中での使われ方が入っています。</p></div>
  </div>`;
  const panel = box.querySelector('#bh-p');
  const open = i => {
    const p = PARTS[i];
    if (make && make.gap) { make.part = { s: p.s, nm: p.nm, kind: KIND[p.s] || '' }; saveMake(); }
    box.querySelectorAll('.bh-dr').forEach((b, j) => { b.setAttribute('aria-selected', String(j === i)); b.classList.toggle('is-open', j === i); });
    panel.setAttribute('aria-labelledby', 'bh-t' + i);
    panel.style.setProperty('--c', p.c);
    panel.innerHTML = `<div class="bh-card">
      <div class="bh-hd"><span class="bh-big" aria-hidden="true">${p.s}</span><div><p class="bh-k">仕組みの部品</p><h3>${p.nm}</h3></div></div>
      <p class="bh-does">${p.does}</p>
      <div class="bh-cols">
        <div><p class="bh-h">この部品を使う実験</p><ul class="bh-labs">${p.labs.map(k => `<li><a href="${href(k)}"><span class="bh-pg">${k.startsWith('sim') ? '経済ラボ' : 'あそび場'}</span>${L[k]}${tried.has(k) ? '<em aria-label="ためした">済</em>' : ''}</a></li>`).join('')}</ul></div>
        <div>${p.world.length ? `<p class="bh-h">世の中では</p><ul class="bh-world">${p.world.map(w => `<li>${w}</li>`).join('')}</ul>` : ''}<p class="bh-h">よくあるすき間</p><p class="bh-gap"><span aria-hidden="true">隙</span>${p.gap}</p></div>
      </div>
      <p class="bh-next"><span>この部品で、身のまわりの困りごとを直せないか考えてみよう。</span><a href="#sekkei">仕組みの設計室で描く</a><a href="#ideabox">${make && make.gap ? 'このすき間と部品で、案を書く' : 'アイデア箱に出す'}</a></p>
    </div>`;
  };
  box.addEventListener('click', e => { if (e.target.closest('[data-a="unmake"]')) { make = null; try { sessionStorage.removeItem('azakei_make'); } catch (err) {} window.dispatchEvent(new CustomEvent('azakei-make')); const m = box.querySelector('[data-k="memo"]'); if (m) m.remove(); return; } const b = e.target.closest('.bh-dr'); if (b) open(+b.dataset.i); });
  box.addEventListener('keydown', e => {
    const b = e.target.closest('.bh-dr'); if (!b || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault(); const n = PARTS.length, i = +b.dataset.i;
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + n) % n;
    box.querySelector(`#bh-t${j}`).focus(); open(j);
  });
  window.AZAKEI_BUHIN = { PARTS, L };
})();
