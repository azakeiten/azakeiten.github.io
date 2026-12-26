/* ================================================================
   asobimap.js — あそび場：「あそび場のきっぷ」（このページの遊びの地図）
   ・きっぷの形のカードで、すべての遊びへ。上に「遊んだ数」の輪と「次はこれ」
   ・なかま（クイズとゲーム／お金のしくみ／くらしと社会／つくる）で絞りこみ
   ・遊んだしるし：記録があるか、その遊びの中でボタンなどを押したら「済」のはんこ（このブラウザの中だけ。azakei_play_tried）
   ・自己ベストの記録がある遊びは、きっぷに記録を出す
   ================================================================ */
(function () {
  const board = document.querySelector('[data-asobimap]');
  if (!board) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* すき間ノート：実験で見つけた「すき間」を記録して、マイページ（mypage.html#sukimanote）に集める */
  window.AZAKEI_NOTE = id => {
    let s = []; try { s = JSON.parse(localStorage.getItem('azakei_sukima_note') || '[]'); } catch (e) {}
    if (s.includes(id)) return;
    s.push(id); try { localStorage.setItem('azakei_sukima_note', JSON.stringify(s)); } catch (e) { return; }
    let t = document.querySelector('.sn-toast');
    if (!t) { t = document.createElement('p'); t.className = 'sn-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = `<span aria-hidden="true">隙</span><b>すき間ノートに記録</b><a href="mypage.html#sukimanote">${s.length} 個め・ノートを見る</a>`;
    t.classList.remove('is-on'); void t.offsetWidth; t.classList.add('is-on');
    clearTimeout(t.dataset.h); t.dataset.h = setTimeout(() => t.classList.remove('is-on'), 4500);
  };
  /* 経済ラボ（sim.html）は labinfo.js の中身（window.AZAKEI_ASB）で、同じ形を使う */
  const CFG = window.AZAKEI_ASB || {};
  const T = Object.assign({ seal: '券', title: 'あそび場のきっぷ', sub: n => `${n} の遊び。気になるものから、どうぞ。`, doneWord: '遊んだ', unit: '遊び', listBtn: '遊びの一覧', endH: 'つぎは、どれで遊ぶ？', more: '遊び方をくわしく' }, CFG);
  const KEY = CFG.key || 'azakei_play_tried';
  const catsOf = li => (li.dataset.cat || '').split(' ');
  const cat1 = li => catsOf(li)[0];
  /* 色：経済ラボは、なかまの 1 つめの色（labinfo.js）。あそび場は CSS の data-cat の色 */
  const tint = li => CFG.col && CFG.col[cat1(li)] ? ` style="background:${CFG.col[cat1(li)][0]}"` : '';
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  let tried = []; try { tried = JSON.parse(get(KEY) || '[]'); } catch (e) {}
  const items = [...board.children];
  const href = li => li.querySelector('a').getAttribute('href');
  /* 「新」の印は、トップの「新しく遊べるもの」（content.js の newPlay）で、サイトの最終更新日から 5 日以内に足した遊びだけ（今日ではなく最終更新日から数えるので、しばらく更新がなくても、いちばん新しいものには印が残る）。
     HTML の data-new は書きかえず、ここで付けたり外したりする（遊びがふえても、印がふえすぎない） */
  const NP = (window.AZAKEI && window.AZAKEI.newPlay) || [], page = location.pathname.split('/').pop() || 'index.html';
  const upd = Date.parse((window.AZAKEI && window.AZAKEI.siteUpdated) || '') || Date.now();
  const recent = {};
  NP.forEach(n => { const [p, h] = String(n.href || '').split('#'); if (p === page && h && upd - Date.parse(n.date) <= 5 * 864e5) recent['#' + h] = n.date; });
  if (NP.length) items.forEach(li => { const h = href(li), d = recent[h]; if (d) { li.setAttribute('data-new', ''); li.dataset.newDate = d; } else li.removeAttribute('data-new'); });
  /* 「近い題材を、ちがう角度で」：題材が重なる遊びと実験を組にして、それぞれが何を確かめるものかを 1 行で書く。
     ページをまたぐ組もある（sim＝経済ラボ・quiz＝あそび場）。遊び終わりの「つぎは」の上に出す */
  const KIN = [
    ['決め方の設計', [['sim#iinkai', '委員会決め、正直に書くと損をする？', '正直に書くと損をする決め方を、3 つくらべる'], ['sim#sekigae', '席がえ、交換したら全員得する？', '2 人ずつでは見えない、輪の交換'], ['sim#warikan', '打ち上げの割り勘、頼みすぎる？', '払い方しだいで、頼む数が変わる'], ['sim#bokin', '募金、「同じ額を足します」は効く？', '足し方を大きくしても、集まる額は同じ？'], ['sim#shimekiri', '文化祭の準備、締め切りはいつにする？', '最後にまとめると、作業が 1 週間に集まる'], ['sim#shoki', '申しこみ用紙、はじめから○がついていたら？', 'はじめの○で、名簿の数が変わる'], ['sim#norikae', '連絡アプリ、みんなで乗りかえられる？', '1 人のちがいで、乗りかえのドミノが止まる'], ['quiz#match', '部活のわりふり、どう決める？', '受け入れ保留の手順を、3 問でたどる'], ['quiz#tohyo', '多数決で、決めていい？', '同じ気持ちでも、決め方で勝つ案が変わる']]],
    ['みんなのもの', [['sim#ike', 'みんなの池', 'とりすぎると、みんなの魚がへっていく'], ['quiz#koen', 'みんなの公園', 'お金を出さない人も、公園は使えてしまう']]],
    ['せりと入札', [['sim#seri', 'せりの会場', '4 人と札を上げて、せりの駆け引きを体験'], ['quiz#auction', 'いくらで落とす？ オークション', 'せりと入札をくらべ、勝者の呪いを知る']]],
    ['環境を守る仕組み', [['sim#waku', 'CO2 の枠を売り買いする', 'CO2 の枠を売り買いして、へらし方をくらべる'], ['quiz#kawa', '川上の工場', '工場と漁師、両方が笑える環境税をさがす'], ['quiz#hatsumei', '昔の困りごと、どう解いた？', '排出量取引をふくむ、10 の仕組みの始まり']]],
    ['円高と円安', [['sim#fx', '円高・円安の両替所', '円高・円安で、両替の結果をすばやく判断'], ['quiz#enyasu', '円安で、うれしい？こまる？', '円安のニュースで、得する人とこまる人']]],
    ['値段の決まり方', [['sim#market', '値段の決まり方', 'ニュースから、値段の動きを読む'], ['quiz#shift', 'そのニュースで、グラフはどう動く？', '需要と供給の線が、どちらへずれるか'], ['sim#kisei', '値段を決めてしまうと？', '値段を決めてしまうと、行列や売れ残りが出る']]],
    ['税金', [['sim#receipt', 'レシートの中の税金', 'レシートの中の税率を、すばやく見分ける'], ['quiz#zeibako', 'その税金、どの箱？', '国税か地方税か、直接か間接か'], ['quiz#zeidan', '税の階段', '昇給したとき、手取りはいくら増える？']]],
    ['物価', [['sim#infl', 'インフレのタイムマシン', '給料と物価、買えるものはふえた？'], ['sim#kago', 'わたしの物価のものさし', '自分の買い物かごで、物価をはかる']]],
    ['すき間とごほうび', [['sim#kasa', '貸し傘、なぜ消える？', 'しかけを組み合わせて、傘を返してもらう'], ['quiz#sukima', 'そのルール、すき間はどこ？', 'きまりの抜け道を、先に見つける'], ['quiz#incen', 'ルールで、みんなは動く？', 'ごほうびのルールで、人がどう動くか']]],
    ['足りないものの分け方', [['sim#gyoretsu', '文化祭の行列、どうさばく？', '並ぶ・整理券・組み合わせをくらべる'], ['sim#kobai', '購買のパン、どう売る？', '早い者勝ちは、ほんとうに公平？'], ['quiz#jika', 'チケットの値段は時価', 'その場で値段を動かして、列をさばく']]],
    ['会社のしくみ', [['sim#kabu', '株式会社をつくろう', '株で集めるか借りるか、社長になって 5 年'], ['sim#tenbin', 'お店のバランスシート', 'お金の出入りを、会社の表で読む']]],
    ['町の券とコイン', [['sim#tsuuka', 'お祭りの券の工房', '券を配りすぎると、値段はどうなる？'], ['sim#chiiki', 'めぐる町のお金', '町の外へ逃げるお金を、町にとどめる']]],
    ['金利', [['sim#kinri', '景気の舵とり', '日本銀行として、金利を決める'], ['sim#ginko', '銀行のふしぎ', '銀行の店長として、貸すかことわるか'], ['quiz#loan', '固定か、変動か', '借りる側として、固定と変動をえらぶ']]],
    ['タダと定額', [['sim#muryo', '無料アプリは、どうもうける？', 'タダなのに、会社がもうかるわけ'], ['quiz#subsc', 'サブスクと買い切り', '定額と買い切り、1 年でどちらが得か']]],
    ['国と町のお金', [['sim#budget', '国の予算を 100 円にすると', '国の予算を 100 円にして、使い道を予想'], ['sim#saimu', 'まちの借金 10 年', '町長として、借金と満足度をはかる']]],
    ['分け方と公平', [['sim#gini', '100 人の村の、お金の分け方', '100 人の村の差を、曲線で見る'], ['quiz#wakeru', '1,000 円、どう分ける？', '断られたら 2 人とも 0 円。いくらわたす？']]],
    ['流れを変えるしかけ', [['sim#jutai', '朝の道路、どうすいてもらう？', '道路に料金をかけて、渋滞をへらす'], ['sim#jitensha', 'シェアサイクル、なぜ坂の上に自転車がない？', 'だれも悪くないのに、坂の上が空っぽ']]],
    ['お金のはじまり', [['sim#meguri', 'お金のめぐり', 'お金がめぐる道を、配達でたどる'], ['quiz#koukan', '交換の島', 'お金のない島で、交換のむずかしさを知る'], ['quiz#shinka', 'お金の進化', '困りごとを解くと、お金が変身する']]],
    ['お金をふやす', [['sim#double', 'お金が 2 倍になるまで', '2 倍になる年を、72 の法則で当てる'], ['sim#tsumitate', 'つみたてか、タイミングか', 'つみたてと、安いとき買いの勝負'], ['sim#sim-main', 'チップ配分', '預金・債券・株に分けて、10 年後へ']]],
    ['お店の数字', [['sim#shop', '文化祭でお店をひらこう', '損益分岐点まで、あと何個？'], ['quiz#shiire', 'おにぎり、何個仕入れる？', '何個仕入れる？ 需要の予測と食品ロス']]],
    ['公平な分け方', [['sim#kiriwake', 'ケーキ、どう切ればもめない？', '切る人と選ぶ人を分けて、もめない分け方'], ['sim#touban', 'いやな当番、どう分ける？', 'いやな仕事を、ポイントの手あげで分ける'], ['quiz#wakeru', '1,000 円、どう分ける？', '相手が断れるとき、いくら分ける？']]],
    ['評判と信用', [['sim#hyouka', 'フリマの★評価、信じていい？', '★評価の仕組みを決めて、ずるいお店を見破る'], ['quiz#lemon', 'フリマのなぞ', '評価がないと、良い品が市場から消えていく']]],
    ['期待値', [['sim#kuji', 'くじ引きの期待値', 'くじ屋の店主として、当たりを決める'], ['quiz#fukubukuro', 'その福袋、買う？', '福袋を買うか、期待値で判断する']]]
  ];
  const PG = page.replace('.html', ''), kinOf = id => { const me = PG + '#' + id, g = KIN.find(([, m]) => m.some(x => x[0] === me)); return g ? [g[0], g[1].filter(x => x[0] !== me)] : null; };
  const kinHtml = id => {
    const k = kinOf(id); if (!k) return '';
    return `<div class="asb-kin"><p class="asb-kin-h"><small>テーマ：${k[0]}</small>近い題材を、ちがう角度で</p><ul>${k[1].map(([key, name, ang]) => { const [p, h] = key.split('#'), other = p !== PG; return `<li><a href="${other ? p + '.html' : ''}#${h}"><span class="asb-kin-p">${p === 'sim' ? '経済ラボ' : 'あそび場'}</span><b>${name}</b><small>${ang}</small></a></li>`; }).join('')}</ul></div>`;
  };
  const stamp = li => { const a = li.querySelector('a'); if (!a.querySelector('.am-done')) a.insertAdjacentHTML('beforeend', `<span class="am-done" aria-label="${T.doneWord}">済</span>`); li.classList.add('is-done'); };
  items.forEach(li => {
    const a = li.querySelector('a');
    a.insertAdjacentHTML('afterbegin', '<i class="am-perf" aria-hidden="true"></i>');
    if (li.hasAttribute('data-new')) a.insertAdjacentHTML('beforeend', '<em class="am-new">新</em>');
    const s = a.querySelector('small[data-k]');
    if (s) {
      const v = get(s.dataset.k);
      if (v !== null && v !== '' && v !== '0' && v !== '[]') {
        stamp(li);
        if (s.dataset.u) { let n = 0; if ('len' in s.dataset) { try { n = JSON.parse(v).length; } catch (e) {} } else n = +v || 0; if (n) { s.textContent = `自己ベスト ${n.toLocaleString()} ${s.dataset.u}`; s.classList.add('is-rec'); } }
      }
    }
    if (tried.includes(href(li))) stamp(li);
    const sec = document.getElementById(href(li).slice(1));
    if (!sec) return;
    const mark = e => {
      if (e.target.closest('a[href]') || !e.target.closest('button, input, select, textarea, [role="button"], svg, label')) return;
      if (!tried.includes(href(li))) { tried.push(href(li)); try { localStorage.setItem(KEY, JSON.stringify(tried)); } catch (err) {} }
      stamp(li); refresh();
      sec.removeEventListener('click', mark, true); sec.removeEventListener('input', mark, true);
    };
    sec.addEventListener('click', mark, true); sec.addEventListener('input', mark, true);
  });

  // ページの上の「◯ の遊び／◯ の実験」の数を、一覧の数に合わせる（site.js のカウントアップより先に動く）
  document.querySelectorAll('.ph-stats b[data-count]').forEach(b => { if ((b.parentElement.textContent || '').replace(/^[\d,\s]+/, '').startsWith('の' + T.unit)) b.textContent = items.length; });
  const CATS0 = CFG.cats || [['all', 'すべて'], ['game', 'クイズとゲーム'], ['money', 'お金のしくみ'], ['life', 'くらしと社会'], ['make', 'つくる']];
  // 「新しい」：「新」の印がついた遊びだけ（あれば「すべて」のとなりに出す）
  const isNew = li => li.hasAttribute('data-new');
  /* 「おすすめ」：はじめに出す 5 つ。ほかは「すべて見る」で開く */
  const PICKS = CFG.picks || ['#quiz', '#koukan', '#otsuri', '#wakeru', '#sukima'];
  const isPick = li => PICKS.includes(href(li));
  const CATS1 = items.some(isPick) ? [CATS0[0], ['pick', 'おすすめ'], ...CATS0.slice(1)] : CATS0;
  const CATS = items.some(isNew) ? [CATS1[0], ['new', '新しい'], ...CATS1.slice(1)] : CATS1;
  const inCat = (li, k) => k === 'all' || (k === 'new' ? isNew(li) : k === 'pick' ? isPick(li) : catsOf(li).includes(k));
  const cnt = k => items.filter(li => inCat(li, k)).length;
  const R = 24, LEN = 2 * Math.PI * R;
  const head = document.createElement('div');
  head.className = 'am-head';
  head.innerHTML = `<div class="am-top"><p class="am-title"><span class="am-ticket" aria-hidden="true">${T.seal}</span><b>${T.title}</b><small>${T.sub(items.length)}</small></p>
    <div class="am-prog"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="${R}" class="am-ring-bg"/><circle cx="30" cy="30" r="${R}" class="am-ring" style="stroke-dasharray:${LEN.toFixed(1)};stroke-dashoffset:${LEN.toFixed(1)}"/></svg><p><b data-am="n">0</b><small>/ ${items.length} ${T.doneWord}</small></p></div>
    <a class="am-next" href="#" data-am="next"><small>次はこれ</small><span class="am-s" data-am="ns"></span><b data-am="nn"></b><i aria-hidden="true">→</i></a>
    <button type="button" class="am-omk" data-am="omk"><span class="am-omk-r" aria-hidden="true"><i></i><i></i><i></i></span><span><small>迷ったら</small><b>おまかせ</b></span></button></div>
    <div class="am-chips" role="group" aria-label="${T.unit}のなかま">${CATS.map(([k, t], i) => `<button type="button" data-c="${k}" aria-pressed="${i === 0}">${t}<small>${cnt(k)}</small></button>`).join('')}</div>
    <div class="am-tchips" role="group" aria-label="かかる時間"><span class="am-tlabel" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>時間</span>${[['all', 'どれでも'], ['q', '3 分まで'], ['m', '4〜5 分'], ['l', 'じっくり 6 分〜']].map(([k, t], i) => `<button type="button" data-tm="${k}" aria-pressed="${i === 0}">${t}<small data-tmn="${k}"></small></button>`).join('')}</div>`;
  board.before(head);
  const H = k => head.querySelector(`[data-am="${k}"]`);
  function refresh() {
    const done = items.filter(li => li.classList.contains('is-done')).length;
    H('n').textContent = done;
    head.querySelector('.am-ring').style.strokeDashoffset = (LEN * (1 - done / items.length)).toFixed(1);
    head.classList.toggle('is-all', done === items.length);
    const nx = items.find(li => li.hasAttribute('data-new') && !li.classList.contains('is-done')) || items.find(li => !li.classList.contains('is-done'));
    const a = H('next'); a.hidden = !nx;
    if (nx) { a.href = href(nx); H('ns').textContent = nx.querySelector('.am-s').textContent; H('nn').textContent = nx.querySelector('b').textContent; a.dataset.cat = nx.dataset.cat; const ns = H('ns'); if (CFG.col) ns.style.background = CFG.col[cat1(nx)][0]; }
  }
  refresh();
  /* 「おまかせ」：スロットで 1 つ選ぶ（omakase.js は、はじめて押したときに読みこむ） */
  head.addEventListener('click', e => {
    const b = e.target.closest('[data-am="omk"]'); if (!b) return;
    if (window.AZAKEI_OMAKASE) { window.AZAKEI_OMAKASE(b); return; }
    if (b.dataset.busy) return; b.dataset.busy = '1';
    const s = document.createElement('script');
    s.src = 'omakase.js?v=' + ((((document.querySelector('script[src*="asobimap.js"]') || {}).src) || '').split('v=')[1] || '1');
    s.onload = () => { delete b.dataset.busy; if (window.AZAKEI_OMAKASE) window.AZAKEI_OMAKASE(b); };
    document.body.appendChild(s);
  });
  /* なかま（data-c）と、かかる時間（data-tm）の 2 つで絞りこむ。時間は、きっぷの「約 ○ 分」「○ 秒」から読む */
  let curCat = 'all', curTm = 'all';
  const tmOf = li => { const t = (li.querySelector('.am-time') || {}).textContent || ''; const n = parseFloat((t.match(/[\d.]+/) || [])[0]); if (!n) return ''; if (/秒/.test(t)) return 'q'; return n <= 3 ? 'q' : n <= 5 ? 'm' : 'l'; };
  const inTm = (li, k) => k === 'all' || tmOf(li) === k;
  const tmCount = () => head.querySelectorAll('[data-tmn]').forEach(s => { const k = s.dataset.tmn; s.textContent = items.filter(li => inCat(li, curCat) && inTm(li, k)).length; });
  const apply = () => {
    let n = 0;
    items.forEach((li, i) => {
      const on = inCat(li, curCat) && inTm(li, curTm);
      li.hidden = !on;
      if (on) { n++; if (!reduce) { li.classList.remove('is-in'); void li.offsetWidth; li.style.setProperty('--d', (i % 8) * 35 + 'ms'); li.classList.add('is-in'); } }
    });
    tmCount();
    let em = board.parentElement.querySelector('.am-empty');
    if (!n) { if (!em) { em = document.createElement('p'); em.className = 'am-empty'; board.after(em); } em.textContent = `この組み合わせの${T.unit}は、まだありません。時間かなかまを変えてみてね。`; } else if (em) em.remove();
  };
  /* はじめは「おすすめ」の 5 つだけ。「すべて見る」を押すと、一覧と絞りこみが出る（このタブを閉じるまで覚えておく） */
  const amWrap = board.closest('.am-wrap'), OPEN = 'azakei_am_open_' + T.unit;
  const press = k => head.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === k));
  const openAll = () => {
    if (!amWrap.classList.contains('is-top')) return;
    amWrap.classList.remove('is-top'); more.remove(); curCat = 'all'; press('all');
    try { sessionStorage.setItem(OPEN, '1'); } catch (e) {}
    apply();
  };
  const more = document.createElement('li'); more.className = 'am-all';
  const rest = items.length - items.filter(isPick).length;
  more.innerHTML = `<button type="button"><b>すべて見る</b><span>ほかにも ${rest} の${T.unit}があります。なかまや、かかる時間でも選べます。</span></button>`;
  more.firstChild.addEventListener('click', () => { const f = items.find(li => !isPick(li)); openAll(); const a = f && f.querySelector('a'); if (a) { a.focus({ preventScroll: true }); f.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); } });
  let opened = false; try { opened = !!sessionStorage.getItem(OPEN); } catch (e) {}
  if (!opened && items.some(isPick)) { amWrap.classList.add('is-top'); curCat = 'pick'; press('pick'); items.forEach(li => { li.hidden = !isPick(li); }); board.appendChild(more); }
  head.addEventListener('click', e => {
    const c = e.target.closest('[data-c]'), t = e.target.closest('[data-tm]'); if (!c && !t) return;
    if (c) { curCat = c.dataset.c; head.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b === c)); }
    if (t) { curTm = t.dataset.tm; head.querySelectorAll('[data-tm]').forEach(b => b.setAttribute('aria-pressed', b === t)); }
    apply();
  });

  /* ================================================================
     v318：遊びの「カタログ」と「1 つずつ遊ぶ」画面
     ・きっぷを、内容の説明・かかる時間・人数・学べることつきのカードにする
     ・「はじめる」を押すと、その遊びだけを開く（ほかの遊びはかくし、読みこみもしない）
     ・上の帯で「一覧へもどる」「前の遊び」「次の遊び」。ブラウザの「戻る」でも一覧へ
     ・quiz.html#jika のように、ほかのページからも直接その遊びへ
     ================================================================ */
  const INFO = CFG.info || {
    quiz: ['約 5 分', '1 人', 'ふつう', 'ニュースの読み方・リスクとリターン'],
    crossword: ['約 10 分', '1 人', 'じっくり', '経済のことば（約 50 語から、毎回 10〜12 語）'],
    cardgame: ['約 6 分', '1 人', 'じっくり', '確率と期待値・リスクと倍率・お金の置き場所'],
    sugoroku: ['約 6 分', '1 人', 'ふつう', '貯金と投資・分散・詐欺の見分け方'],
    shinka: ['約 4 分', '1 人', 'やさしい', 'お金の歴史・なぜ形が変わったか'],
    koukan: ['約 8 分', '1 人', 'ふつう', 'お金の 3 つの働き（交換・ものさし・ためておく）'],
    ehon: ['約 6 分', '1 人〜', 'やさしい', 'お金が町をめぐるしくみ・地元で使うこと・銀行の役わり'],
    coins: ['約 6 分', '1 人', 'ふつう', '世界のお金・両替の計算・円高と円安'],
    himitsu: ['約 4 分', '1 人', 'やさしい', '新しいお札・にせもの防止'],
    otsuri: ['90 秒', '1 人', 'ふつう', 'おつりの計算・少ない枚数・レジ締め'],
    imaato: ['約 3 分', '1 人', 'やさしい', '待つことの価値・利息'],
    bakery: ['約 15 分', '1 人', 'じっくり', '原価・利益・在庫・値決め'],
    kyuyo: ['約 8 分', '1 人', 'ふつう', '税金・社会保険・手取り・明細の計算'],
    cashless: ['約 5 分', '1 人', 'ふつう', 'キャッシュレス・手数料'],
    nefuda: ['約 6 分', '1 人', 'ふつう', '値段のしかけ・行動経済学'],
    jika: ['約 2 分', '1 人', 'ふつう', 'ダイナミックプライシング・需要'],
    kanzei: ['約 5 分', '1 人', 'ふつう', '関税・貿易・得する人と損する人'],
    subsc: ['約 5 分', '1 人', 'ふつう', 'サブスク・固定費・損益分岐点'],
    atobarai: ['約 4 分', '1 人', 'やさしい', '分割払い・リボ払い・利息'],
    nenkin: ['約 6 分', '1 人', 'ふつう', '年金・少子高齢化・政策の組み合わせ'],
    lemon: ['約 5 分', '1 人', 'ふつう', '情報のかたより（レモン市場）'],
    kikai: ['約 5 分', '1 人', 'ふつう', '機会費用・埋没費用（選ぶときの考え方）'],
    sagi: ['約 6 分', '1 人', 'やさしい', '詐欺・闇バイト・マルチ商法の見分け方と相談先'],
    sara: ['約 5 分', '1 人', 'ふつう', '限界効用逓減・「次の 1 つ」で考える'],
    incen: ['約 5 分', '1 人', 'やさしい', 'インセンティブ・ルールと人の動き・思わぬ動き'],
    choco: ['約 3 分', '1 人', 'やさしい', '世界とのつながり・価値の分け方・フェアトレード'],
    hitori: ['約 4 分', '1 人', 'やさしい', '一人暮らしの家計・固定費・奨学金の返済・急な出費'],
    loan: ['約 3 分', '1 人', 'ふつう', '住宅ローン・固定金利と変動金利・金利のリスク'],
    wakeru: ['約 4 分', '1 人', 'やさしい', '最後通牒ゲーム・公平さ・行動経済学'],
    cooling: ['約 4 分', '1 人', 'やさしい', 'クーリング・オフ・18 歳からの契約・消費者の権利'],
    zeibako: ['約 2 分', '1 人', 'ふつう', '国税と地方税・直接税と間接税'],
    shift: ['約 4 分', '1 人', 'ふつう', '需要と供給・均衡価格・線のずれ'],
    gdp: ['約 4 分', '1 人', 'ふつう', 'GDP（国内総生産）・付加価値・中間の品物'],
    kokoro: ['約 4 分', '1 人', 'やさしい', '行動経済学・フレーミング・損失回避・アンカリング・ナッジ'],
    shiire: ['約 5 分', '1 人', 'ふつう', '需要の予測・在庫・確率と期待値・食品ロス'],
    chizai: ['約 4 分', '1 人', 'やさしい', '知的財産権・特許・著作権・商標・守られる期間'],
    esg: ['約 3 分', '1 人', 'やさしい', 'ESG 投資・分散投資・会社のリスク'],
    match: ['約 4 分', '1 人', 'ふつう', 'マッチング・受け入れ保留方式・値段のない市場'],
    tohyo: ['約 3 分', '1 人', 'やさしい', '多数決・決選投票・点数で決める・社会的選択'],
    hatsumei: ['約 5 分', '1 人', 'やさしい', '仕組みの歴史・インセンティブ・すき間'],
    sukima: ['約 3 分', '1 人', 'やさしい', 'インセンティブ・しかけのすき間・ルールづくり'],
    enyasu: ['約 3 分', '1 人', 'やさしい', '円安と円高・輸出と輸入・為替の影響'],
    fukubukuro: ['約 4 分', '1 人', 'やさしい', '期待値・定価の合計・サンクコスト'],
    auction: ['約 5 分', '1 人', 'ふつう', 'オークション・入札のルール・勝者の呪い'],
    otoku: ['約 3 分', '1 人', 'やさしい', '割引の計算・ポイント還元・まとめ買い・サブスク'],
    zeidan: ['約 6 分', '1 人', 'ふつう', '累進課税・昇給と手取りの計算'],
    kawa: ['約 5 分', '1 人', 'ふつう', '外部不経済・環境税'],
    koen: ['約 5 分', '1 人〜', 'ふつう', '公共財・ただ乗り'],
    taikai: ['授業 1 コマ', '班で', 'やさしい', 'クラスで経済クイズ'],
    make: ['約 10 分', '1 人〜', 'じっくり', 'よい問題のつくり方・説明する力']
  };
  const CATN = CFG.catn || { game: 'クイズとゲーム', money: 'お金のしくみ', life: 'くらしと社会', make: 'つくる' };
  /* カードのいちばん上に出す「つかみの一言」（遊びの中身に合わせて） */
  const HOOK = CFG.hook || {
    quiz: '何枚賭ける？ 会場の最高記録 120 枚をこえろ',
    crossword: '遊ぶたびに盤が変わる。今日の問題に挑戦',
    cardgame: '好景気 70%。取材する？ 株を ×3 で賭ける？',
    sugoroku: '財布・貯金・投資。景気予報を読んで 1,000 円を増やせ',
    shinka: '困りごとを解決すると、お金が変身する',
    koukan: '魚は 2 日でいたむ。6 日で本・布・薪をそろえろ',
    ehon: 'きみがえらぶと、千円札の旅が変わる',
    coins: '両替しながら世界一周。お土産は日本円でいくら？',
    himitsu: 'かたむけて、すかして、にせものを見破れ',
    otsuri: '列は待ってくれない。小銭が切れる前に、さばけ',
    imaato: 'いまの 1,000 円か、1 か月後の 1,100 円か',
    bakery: 'パン屋の 1 年をまかされた。黒字で終われるか',
    kyuyo: '給料が上がったのに、手取りが減る？',
    cashless: 'お弁当屋さんの店長に。カードは入れる？',
    nefuda: '「半額！」「送料無料！」のしかけを見破れ',
    jika: 'お客さんの列は目の前。値段をその場で動かせ',
    kanzei: '関税を上げると、だれが得してだれが損する？',
    subsc: '読み放題に入る？ やめる？ 1 年をやりくり',
    atobarai: '10 万円のゲーム機、払い方で合計はいくら？',
    nenkin: '村長になって、肩車の時代を乗りきれ',
    lemon: '中古スマホ、はずれを引かない値段はいくら？',
    kikai: '映画の 3 時間、本当のコストはいくら？',
    sagi: '「日給 5 万円」のメッセージ、あやしい？',
    sara: '回転ずし、何皿で止めるといちばん得？',
    incen: '放置自転車を届けたら 100 円。うまくいく？',
    choco: 'チョコの 100 円、カカオ農家にはいくら？',
    hitori: '手取り 19 万円。月末にいくら残せる？',
    loan: '3,000 万円のローン。固定と変動、20 年後に得なのは？',
    wakeru: '断られたら 2 人とも 0 円。いくらわたす？',
    cooling: 'ネット通販の服は、クーリング・オフできる？',
    zeibako: '酒税は国？ 地方？ 直接？ 間接？ 40 秒で仕分け',
    shift: '台風でキャベツは？ ニュースで線を動かそう',
    gdp: 'お年玉は GDP に入る？ 国の成績表の数え方',
    kokoro: '「赤身 80%」と「脂身 20%」、どっちを買う？',
    shiire: '花火大会の日、おにぎりは何個？ 7 日間の仕入れ係',
    chizai: '「カレーにチーズ」の思いつき、守られる？',
    esg: 'もうけの大きい会社に全部？ 5 年のできごとで確かめよう',
    match: '早い者勝ちだと、だれが納得できない？',
    tohyo: '同じ 9 人の気持ちで、3 つの決め方。勝つ案はぜんぶちがう？',
    sukima: '遅刻に罰金 100 円。それで遅刻はへる？',
    hatsumei: '株式会社も切手も、だれかの発明だった？',
    enyasu: '円安で得をするのは、だれ？ シーソーで分けよう',
    fukubukuro: 'お正月の福袋、買う？ 見送る？ 点がつくのは運ではなく判断。',
    auction: 'ライバル 3 人と 4 つのルールでせり合う。勝てばいいとは限らない？',
    otoku: '「20% 引き」と「20% 還元」、同じ？',
    zeidan: 'この昇給、手取りはいくら増える？ ひっかけに注意',
    kawa: '工場と漁師さん、両方が笑える環境税は？',
    koen: 'みんなで公園。お金を出す？ 出さない？',
    taikai: '教室で班対抗。プロジェクターに映して',
    make: 'クイズ集をつくって、友だちに出そう'
  };
  const ids = items.map(li => href(li).slice(1));
  const secOf = id => { const el = document.getElementById(id); return el ? (el.tagName === 'SECTION' ? el : el.closest('section')) : null; };
  const secs = ids.map(secOf);
  const leadOf = sec => { const p = sec && sec.querySelector('.section-head .lead'); return p ? p.textContent.trim() : ''; };
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  board.classList.add('am-rich');
  items.forEach((li, i) => {
    const a = li.querySelector('a'), inf = INFO[ids[i]] || ['', '1 人', '', ''], lead = leadOf(secs[i]) || (CFG.desc || {})[ids[i]] || (ids[i] === 'quiz' ? 'チップ 5 枚から 5 ラウンド。毎回、賭ける枚数とむずかしさ（かんたん・普通・激ムズ）を決めて 2 問に答え、正解の数で倍率がかかります。おたすけは「50:50」と「問題チェンジ」。新聞の記事を読んでから賭けるニュースモードも。' : '');
    /* v319：ゲームの箱のようなカード（上に色の帯と大きな一字、つかみの一言、短い説明、時間・人数・むずかしさ、大きな「はじめる」） */
    const seal = a.querySelector('.am-s'), title = a.querySelector('b'), sub = a.querySelector('small'), lv = { 'やさしい': 1, 'ふつう': 2, 'じっくり': 3 }[inf[2]] || 0;
    a.querySelector('.am-perf')?.remove();
    const box = document.createElement('span'); box.className = 'am-box';
    box.innerHTML = `<span class="am-wm" aria-hidden="true">${seal.textContent}</span><span class="am-cat">${CATN[cat1(li)] || ''}${CFG.col && cat1(li) !== 'game' && catsOf(li).includes('game') ? '・ゲーム' : ''}</span>${inf[0] ? `<span class="am-time"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>${inf[0]}</span>` : ''}`;
    box.prepend(seal);
    const body = document.createElement('span'); body.className = 'am-body';
    body.append(title);
    body.insertAdjacentHTML('beforeend', HOOK[ids[i]] ? `<span class="am-hook">${esc(HOOK[ids[i]])}</span>` : '');
    if (sub) body.append(sub);
    body.insertAdjacentHTML('beforeend', `<span class="am-d">${esc(lead)}</span><span class="am-meta"><span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/></svg>${inf[1]}</span>${lv ? `<span class="am-lv" aria-label="むずかしさ ${inf[2]}"><i class="is-on"></i><i${lv > 1 ? ' class="is-on"' : ''}></i><i${lv > 2 ? ' class="is-on"' : ''}></i>${inf[2]}</span>` : ''}</span>${inf[3] ? `<span class="am-learn"><em>学べること</em>${esc(inf[3])}</span>` : ''}`);
    a.prepend(box); box.after(body);
    a.insertAdjacentHTML('beforeend', '<span class="am-go"><i aria-hidden="true"></i>はじめる</span>');
    a.setAttribute('aria-label', `${a.querySelector('b').textContent}をはじめる`);
    if (CFG.col && CFG.col[cat1(li)]) { li.style.setProperty('--c', CFG.col[cat1(li)][0]); li.style.setProperty('--c2', CFG.col[cat1(li)][1]); }
  });
  const hero = document.querySelector('.page-hero'), wrap = board.closest('.am-wrap');
  secs.forEach(s => s && s.classList.add('asb-game'));
  document.body.classList.add('asb-on');
  const bar = document.createElement('div'); bar.className = 'asb-bar'; bar.setAttribute('role', 'navigation'); bar.setAttribute('aria-label', `${T.unit}の切りかえ`);
  const end = document.createElement('div'); end.className = 'asb-end';
  let cur = -1, fromList = false;
  const cardOf = i => items[i];
  /* 画面読み上げ：遊んでいる区画で「結果」「おわり」などの欄が出たり変わったりしたら、その文を読み上げる。
     もともと読み上げの欄（aria-live）がある遊びは、その遊びにまかせる（二重に読まない） */
  const live = document.createElement('p'); live.className = 'sr-only'; live.setAttribute('aria-live', 'polite'); document.body.appendChild(live);
  const RES = /(^|\s)[a-z0-9]{1,4}-(res|result|end|msg|verdict|judge)(\s|$)/, said = new WeakMap();
  let liveT = 0, liveSec = null;
  const liveScan = () => {
    if (!liveSec || liveSec.querySelector('[aria-live]:not(.sr-only), [role="status"], [role="alert"]')) return;
    const els = [...liveSec.querySelectorAll('[class]')].filter(x => typeof x.className === 'string' && RES.test(x.className) && x.getClientRects().length && !x.closest('[aria-hidden="true"]'));
    for (let k = els.length - 1; k >= 0; k--) {
      const t = (els[k].innerText || '').replace(/\s+/g, ' ').trim().slice(0, 240);
      if (t && said.get(els[k]) !== t) { said.set(els[k], t); live.textContent = ''; setTimeout(() => { live.textContent = t; }, 60); return; }
    }
  };
  const liveMo = new MutationObserver(() => { clearTimeout(liveT); liveT = setTimeout(liveScan, 450); });
  const liveWatch = s => { liveMo.disconnect(); liveSec = s; if (s) { s.querySelectorAll('[class]').forEach(x => { if (typeof x.className === 'string' && RES.test(x.className)) said.set(x, (x.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 240)); }); liveMo.observe(s, { childList: true, subtree: true, characterData: true }); } };
  const show = (i, how) => {
    if (cur === i) return;
    cur = i;
    const li = items[i], s = secs[i], inf = INFO[ids[i]] || [];
    secs.forEach((x, j) => x && x.classList.toggle('is-playing', j === i));
    document.body.classList.add('asb-play');
    const prev = (i + items.length - 1) % items.length, next = (i + 1) % items.length;
    const nm = j => items[j].querySelector('b').textContent, sl = j => items[j].querySelector('.am-s').textContent;
    bar.innerHTML = `<button type="button" class="asb-back" data-asb="list"><i aria-hidden="true">←</i>${T.listBtn}</button>
      <p class="asb-now"><span class="am-s" data-cat="${li.dataset.cat}"${tint(li)}>${sl(i)}</span><span><small>${i + 1} / ${items.length}${inf[0] ? '・' + inf[0] : ''}</small><b>${nm(i)}</b></span></p>
      <span class="asb-pn"><a href="#${ids[prev]}" title="${nm(prev)}"><i aria-hidden="true">‹</i>前</a><a href="#${ids[next]}" title="${nm(next)}">次<i aria-hidden="true">›</i></a></span>`;
    const pick = [1, 2, 3].map(k => (i + k) % items.length);
    end.innerHTML = kinHtml(ids[i]) + `<p class="asb-end-h">${T.endH}</p><ul>${pick.map(j => `<li data-cat="${items[j].dataset.cat}"><a href="#${ids[j]}"><span class="am-s"${tint(items[j])}>${sl(j)}</span><b>${nm(j)}</b><small>${(INFO[ids[j]] || [''])[0]}</small></a></li>`).join('')}</ul><button type="button" class="asb-back" data-asb="list"><i aria-hidden="true">←</i>${T.listBtn}へもどる</button>`;
    s.before(bar); s.after(end); liveWatch(s);
    // 遊んでいるあいだは、見出しを出さず（上の帯に名前がある）、説明は 2 行にたたむ。「遊び方をくわしく」で開く
    const head = s.querySelector('.section-head'), lead = head && head.querySelector('.lead');
    if (lead && !head.querySelector('.asb-more')) { head.classList.add('asb-fold'); lead.insertAdjacentHTML('afterend', `<button type="button" class="asb-more" aria-expanded="false">${T.more}</button>`); }
    if (!reduce) { s.classList.remove('asb-in'); void s.offsetWidth; s.classList.add('asb-in'); }
    // 遊びの区画の上が、上の帯のすぐ下に来るように（帯は上に貼りつくので、帯の位置ではなく区画の位置で合わせる）
    requestAnimationFrame(() => { const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64; scrollTo({ top: Math.max(0, s.getBoundingClientRect().top + scrollY - nav - bar.offsetHeight), behavior: 'auto' }); });
    if (how !== 'load') { try { s.querySelector('button, a[href], input, [tabindex]')?.focus({ preventScroll: true }); } catch (e) {} }
  };
  document.addEventListener('click', e => { const m = e.target.closest('.asb-more'); if (!m) return; const h = m.closest('.section-head'), open = !h.classList.contains('is-open'); h.classList.toggle('is-open', open); m.setAttribute('aria-expanded', open); m.textContent = open ? '説明をたたむ' : T.more; });
  const list = () => {
    if (cur < 0) return;
    const was = cur; cur = -1;
    secs.forEach(x => x && x.classList.remove('is-playing'));
    document.body.classList.remove('asb-play'); bar.remove(); end.remove();
    const card = cardOf(was);
    if (card.hidden) openAll();
    requestAnimationFrame(() => { const r = card.getBoundingClientRect(); scrollTo({ top: Math.max(0, scrollY + r.top - innerHeight / 3), behavior: 'auto' }); try { card.querySelector('a').focus({ preventScroll: true }); } catch (e) {} });
  };
  const route = how => {
    const id = decodeURIComponent(location.hash.slice(1)), i = ids.indexOf(id);
    if (i >= 0) show(i, how); else if (!id || how === 'pop') list();
  };
  /* カードを押したら、その遊びへ（ページ内の #〇〇 リンクはぜんぶ同じ道を通る） */
  addEventListener('hashchange', () => route('hash'));
  board.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) fromList = true; });
  head.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) fromList = true; });
  /* 前・次・「つぎは、どれで遊ぶ？」は、履歴をふやさずに切りかえる（「戻る」1 回で一覧へ） */
  const swap = e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); location.replace(a.getAttribute('href')); };
  bar.addEventListener('click', swap); end.addEventListener('click', swap);
  /* 遊んでいる途中に、目次などで「経済のあそび場」（このページ）を押したら、一覧へもどる */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a || cur < 0) return;
    const u = new URL(a.href, location.href);
    if (u.pathname === location.pathname && !u.hash) { history.pushState(null, '', location.pathname + location.search); list(); }
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-asb="list"]'); if (!b) return;
    if (fromList && history.length > 1) { fromList = false; history.back(); return; }
    history.pushState(null, '', location.pathname + location.search); list();
  });
  addEventListener('popstate', () => { if (!location.hash) list(); });
  tmCount();
  route('load');
  document.documentElement.classList.remove('asb-pre-play');
})();
