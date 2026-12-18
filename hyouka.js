/* ================================================================
   hyouka.js — 経済ラボ「フリマの★評価、信じていい？」（sim.html#hyouka・近づいてから読みこむ）
   ・ネットのフリマ（たとえ）に 8 つのお店。買う人は、お店の看板の★を見て選ぶ。お店の本当のすがたは、終わるまで見えない
   ・評価の仕組みを 5 つ決める：だれが書ける／評価の向き／★の見せ方／お店の作り直し／新しいお店の保証
   ・6 週間 × 毎週 30 人が買い物。だまされた取引・新しいお店の売れ行き・保証のお金・★の信頼度をくらべる
   ・どの仕組みにも「すき間」がある（自作自演の★、仕返しがこわくて低い★を書かない、名前を変えて出直す、保証のただ乗り）
   ・同じ設定なら同じ結果（乱数の種を固定）。数字も、お店も、すべてたとえ。見た目は hyouka.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-hyouka]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  if (!document.querySelector('link[href^="hyouka.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'hyouka.css?v=' + ver; document.head.appendChild(l); }
  const KEY = 'azakei_hyouka';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* お店：k は本当のすがた（good＝まじめ・new＝はじめて出したまじめなお店・care＝うっかり・scam＝ずるい）。
     q は、買った人が「よかった」と思う確率。pc・pa は、始まる前からある評価の件数と平均 */
  const SH = [
    { nm: 'ひまわり古書', s: '古', k: 'good', q: .95, pc: 40, pa: 4.6 },
    { nm: 'こもれび服店', s: '服', k: 'good', q: .92, pc: 12, pa: 4.5 },
    { nm: 'はじめ雑貨', s: '雑', k: 'new', q: .95, pc: 0, pa: 0 },
    { nm: 'ほしぞらゲーム', s: '遊', k: 'new', q: .93, pc: 0, pa: 0 },
    { nm: 'うっかり文具', s: '文', k: 'care', q: .7, pc: 30, pa: 3.9 },
    { nm: 'キラキラ時計', s: '時', k: 'scam', q: .2, pc: 0, pa: 0 },
    { nm: 'ピカピカ電器', s: '電', k: 'scam', q: .2, pc: 6, pa: 4.8 },
    { nm: 'くまのおもちゃ', s: '玩', k: 'good', q: .88, pc: 20, pa: 4.4 }
  ];
  const KIND = { good: ['まじめ', 'ていねいに売るお店'], new: ['新人', 'はじめて出した、まじめなお店'], care: ['うっかり', 'ときどき送りまちがえる'], scam: ['ずるい', 'こわれた物を「新品」と書いて売る'] };
  const WEEKS = 6, BUYERS = 30, STOCK = 7, FAKE = 4, PRICE = 1000;
  // 評価の仕組み（はじめは、いちばん素朴な形）
  const LEV = [
    ['who', 'だれが★を書ける？', [['any', 'だれでも'], ['buyer', '買った人だけ']], { any: '買っていない人も書ける。お店の人が自分で書くこともできる', buyer: '本当に買った人だけが書ける。書くまでに手間がかかる' }],
    ['dir', '評価の向き', [['one', '買う人 → お店'], ['mutual', 'おたがいに']], { one: '買った人だけが、お店に★をつける', mutual: 'お店も、買った人に★をつけかえせる' }],
    ['show', '★の見せ方', [['avg', '平均だけ'], ['count', '件数も'], ['smooth', 'ならした★']], { avg: '★の平均だけを大きく見せる', count: '平均と、何件の評価かを並べて見せる', smooth: '件数が少ないうちは、★を真ん中（3.6）に寄せて見せる' }],
    ['id', 'お店の作り直し', [['free', '自由'], ['check', '本人確認']], { free: '名前を変えれば、何度でも新しいお店として出直せる', check: '本人確認をするので、名前を変えても前の評価がついてくる' }],
    ['help', '新しいお店', [['none', 'そのまま'], ['guard', 'はじめて保証']], { none: '評価のないお店は、自分の力で信用を集める', guard: '売れた数が 5 回になるまで、こわれていたら運営が代金を返す。買う人は安心して試せる' }]
  ];
  const BASE = { who: 'any', dir: 'one', show: 'avg', id: 'free', help: 'none' };
  let opt = Object.assign({}, BASE);

  // ---- 仕組みのもとで 6 週間を動かす（同じ設定なら同じ結果） ----
  function simulate(o) {
    let seed = 20261215;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const st = SH.map(s => ({ sum: s.pc * s.pa, cnt: s.pc, sales: 0, fresh: 0, bad: 0, refund: 0, fake: 0, reset: 0, held: 0, name: s.nm }));
    const shown = (x, withHelp) => {
      const avg = x.cnt ? x.sum / x.cnt : null;
      let v = o.show === 'smooth' ? (x.sum + 3.6 * 6) / (x.cnt + 6) : avg === null ? (o.show === 'count' ? 2.4 : 3.0) : o.show === 'count' ? avg - .8 / Math.sqrt(x.cnt) : avg;
      if (withHelp && o.help === 'guard' && x.fresh < 5) v += .7;
      return v;
    };
    const weeks = [];
    for (let w = 0; w < WEEKS; w++) {
      const ev = SH.map(() => ({ ok: 0, bad: 0, refund: 0, fake: 0, held: 0, reset: false }));
      // 自作自演：だれでも書けるなら、ずるいお店は毎週、自分で★5 を書く
      if (o.who === 'any') SH.forEach((s, i) => { if (s.k === 'scam') { st[i].sum += 5 * FAKE; st[i].cnt += FAKE; st[i].fake += FAKE; ev[i].fake = FAKE; } });
      const left = SH.map(() => STOCK);
      for (let b = 0; b < BUYERS; b++) {
        let best = -1, bv = -9;
        SH.forEach((s, i) => { if (!left[i]) return; const v = shown(st[i], true) + rnd() * .7; if (v > bv) { bv = v; best = i; } });
        if (best < 0) break;
        const i = best, x = st[i], good = rnd() < SH[i].q;
        left[i]--; x.sales++; x.fresh++;
        if (good) { ev[i].ok++; if (rnd() < (o.who === 'buyer' ? .45 : .5)) { x.sum += rnd() < .7 ? 5 : 4; x.cnt++; } }
        else {
          if (o.help === 'guard' && x.fresh <= 5) { x.refund++; ev[i].refund++; } else { x.bad++; ev[i].bad++; }
          if (o.dir === 'mutual') { if (rnd() < .3) { x.sum += 3; x.cnt++; } else { x.held++; ev[i].held++; } }
          else if (rnd() < .8) { x.sum += 1; x.cnt++; }
        }
      }
      // 名前を変えて出直す：★が下がって「新しいお店」のほうが得になったずるいお店は、評価を捨てて出直す
      if (o.id === 'free') SH.forEach((s, i) => { const x = st[i]; if (s.k === 'scam' && x.cnt >= 3 && shown({ sum: 0, cnt: 0, fresh: 0 }, true) > shown(x, true)) { x.sum = 0; x.cnt = 0; x.fresh = 0; x.reset++; ev[i].reset = true; x.name = s.nm.replace(/^.{2}/, ['ニコニコ', 'スマイル', 'ワクワク', 'ルンルン', 'ドキドキ', 'ポカポカ'][(i + x.reset) % 6]); } });
      weeks.push({ ev, snap: st.map(x => ({ v: shown(x, false), cnt: x.cnt, sales: x.sales, name: x.name })) });
    }
    // ★の順位と、本当の良さの順位が、どれだけ合っているか（順位相関を 0〜100 に）
    const rank = a => { const idx = a.map((v, i) => [v, i]).sort((p, q) => q[0] - p[0]); const r = []; idx.forEach(([, i], k) => { r[i] = k; }); return r; };
    const ra = rank(st.map(x => shown(x, false))), rb = rank(SH.map(s => s.q)), n = SH.length;
    const rho = 1 - 6 * ra.reduce((t, v, i) => t + (v - rb[i]) ** 2, 0) / (n * (n * n - 1));
    const sum = k => st.reduce((t, x, i) => t + (k(SH[i], x) || 0), 0);
    return {
      st, weeks,
      dama: sum((s, x) => s.k === 'scam' ? x.bad : 0),
      miss: sum((s, x) => s.k === 'care' ? x.bad : 0),
      newSales: sum((s, x) => s.k === 'new' ? x.sales : 0),
      refund: sum((s, x) => x.refund) * PRICE,
      trust: Math.max(0, Math.round(rho * 100)),
      fake: sum((s, x) => x.fake), reset: sum((s, x) => x.reset), held: sum((s, x) => x.held),
      scamStar: Math.max(...st.map((x, i) => SH[i].k === 'scam' ? shown(x, false) : 0))
    };
  }
  window.AZAKEI_HYOUKA_SIM = simulate;

  // ---- 目標（ミッション） ----
  const MIS = [
    ['safe', 'だまされた買い物を 8 回以下に（保証のお金は 2 万円まで）', r => r.dama <= 8 && r.refund <= 20000],
    ['both', 'そのうえで、新しい 2 店が合わせて 30 回以上売れる', r => r.dama <= 8 && r.refund <= 20000 && r.newSales >= 30],
    ['infl', '「おたがいに」評価で、ずるいお店の★が 4 をこえるのを見る', (r, o) => o.dir === 'mutual' && r.scamStar >= 4]
  ];
  let done = []; try { done = JSON.parse(localStorage.getItem(KEY + '_m') || '[]'); } catch (e) {}

  const stars = v => { const p = Math.max(0, Math.min(5, v)) / 5 * 100; return `<span class="hy-stars" aria-hidden="true"><i style="width:${p.toFixed(1)}%">★★★★★</i>★★★★★</span>`; };
  const starTxt = (v, cnt) => cnt ? v.toFixed(1) : (opt.show === 'smooth' ? v.toFixed(1) : '－');
  box.innerHTML = `<div class="hy">
    <ol class="hy-mis" aria-label="目標">${MIS.map(([id, t]) => `<li data-m="${id}"><span class="hy-chk" aria-hidden="true"></span>${t}</li>`).join('')}</ol>
    <div class="hy-main">
      <div class="hy-street-wrap">
        <div class="hy-top"><p class="hy-week"><small>ネットのフリマ（たとえ）</small><b data-k="wk">開店前</b></p><p class="hy-buy"><small>これまでの買い物</small><b data-k="tot">0</b><small>回</small></p></div>
        <ul class="hy-street" data-k="street"></ul>
        <p class="hy-legend"><span><i class="is-ok"></i>よかった</span><span><i class="is-bad"></i>よくなかった</span><span><i class="is-ref"></i>保証で返金</span><span><i class="is-fake"></i>自作の★</span></p>
      </div>
      <div class="hy-panel">
        <p class="hy-ph">評価の仕組みを決める</p>
        <div class="hy-levs">${LEV.map(([k, t, ch]) => `<div class="hy-lev" role="group" aria-label="${t}"><p>${t}</p><div class="hy-seg">${ch.map(([v, l]) => `<button type="button" data-lev="${k}" data-v="${v}" aria-pressed="${opt[k] === v}">${l}</button>`).join('')}</div><small data-hint="${k}"></small></div>`).join('')}</div>
        <div class="hy-go"><button type="button" class="hy-run" data-a="run">6 週間、お店をひらく</button><button type="button" class="hy-quick" data-a="quick">すぐ結果を見る</button></div>
      </div>
    </div>
    <div class="hy-res" data-k="res" hidden></div>
  </div>`;
  const $ = s => box.querySelector(s);
  const street = $('[data-k="street"]');
  const drawStreet = (snap, reveal, tot) => {
    street.innerHTML = SH.map((s, i) => {
      const x = snap ? snap[i] : { v: s.pc ? s.pa : (opt.show === 'smooth' ? 3.6 : 0), cnt: s.pc, sales: 0, name: s.nm };
      return `<li class="hy-shop${reveal ? ' is-rev is-' + s.k : ''}" data-i="${i}"><span class="hy-awn" aria-hidden="true"></span>
        <p class="hy-name"><span class="hy-seal" aria-hidden="true">${s.s}</span><b>${esc(x.name)}</b></p>
        <p class="hy-sign">${stars(x.cnt || opt.show === 'smooth' ? x.v : 0)}<b>${starTxt(x.v, x.cnt)}</b><small>${x.cnt} 件</small></p>
        <p class="hy-tray" aria-hidden="true">${tot ? (d => [...Array(d.fake).fill('fake'), ...Array(Math.max(0, d.sales - d.bad - d.refund)).fill('ok'), ...Array(d.refund).fill('ref'), ...Array(d.bad).fill('bad')].map(c => `<i class="is-${c}"></i>`).join(''))(tot[i]) : ''}</p><p class="hy-sold">売れた <b>${x.sales}</b>${tot && (tot[i].bad || tot[i].refund) ? `<small>（${SH[i].k === 'scam' ? 'だました' : SH[i].k === 'care' ? 'まちがい' : '期待はずれ'} ${tot[i].bad}${tot[i].refund ? `・返金 ${tot[i].refund}` : ''}）</small>` : ''}</p>
        ${reveal ? `<p class="hy-true"><b>${KIND[s.k][0]}</b>${KIND[s.k][1]}</p>` : ''}</li>`;
    }).join('');
  };
  const hints = () => LEV.forEach(([k, , , h]) => { $(`[data-hint="${k}"]`).textContent = h[opt[k]]; });
  const misDraw = () => MIS.forEach(([id]) => box.querySelector(`[data-m="${id}"]`).classList.toggle('is-done', done.includes(id)));
  hints(); misDraw(); drawStreet(null, false);

  let busy = false;
  const fmt = n => n.toLocaleString();
  async function run(anim) {
    if (busy) return; busy = true;
    const r = simulate(opt);
    $('[data-k="res"]').hidden = true;
    box.querySelectorAll('.hy-go button, [data-lev]').forEach(b => { b.disabled = true; });
    let tot = 0;
    if (anim) {
      drawStreet(null, false);
      for (let w = 0; w < WEEKS; w++) {
        $('[data-k="wk"]').textContent = `${w + 1} 週目`;
        const { ev, snap } = r.weeks[w];
        const shops = [...street.children];
        const marks = ev.map(e => [...Array(e.fake).fill('fake'), ...Array(e.ok).fill('ok'), ...Array(e.refund).fill('ref'), ...Array(e.bad).fill('bad')]);
        shops.forEach(li => { li.querySelector('.hy-tray').innerHTML = ''; li.classList.remove('is-reset'); });
        const most = Math.max(...marks.map(m => m.length));
        for (let k = 0; k < most; k++) {
          marks.forEach((m, i) => { if (m[k]) { const t = shops[i].querySelector('.hy-tray'); t.insertAdjacentHTML('beforeend', `<i class="is-${m[k]}"></i>`); if (m[k] !== 'fake') tot++; } });
          $('[data-k="tot"]').textContent = fmt(tot);
          await sleep(70);
        }
        // 看板の★を、この週の終わりの値に
        snap.forEach((x, i) => {
          const li = shops[i];
          li.querySelector('.hy-sign').innerHTML = `${stars(x.cnt || opt.show === 'smooth' ? x.v : 0)}<b>${starTxt(x.v, x.cnt)}</b><small>${x.cnt} 件</small>`;
          li.querySelector('.hy-sold b').textContent = x.sales;
          if (ev[i].reset) { li.classList.add('is-reset'); li.querySelector('.hy-name b').textContent = x.name; }
        });
        await sleep(620);
      }
      $('[data-k="wk"]').textContent = '6 週間おわり';
      await sleep(300);
    } else {
      $('[data-k="wk"]').textContent = '6 週間おわり';
      tot = r.st.reduce((t, x) => t + x.sales, 0);
      $('[data-k="tot"]').textContent = fmt(tot);
    }
    drawStreet(r.weeks[WEEKS - 1].snap, true, r.st);
    showRes(r);
    box.querySelectorAll('.hy-go button, [data-lev]').forEach(b => { b.disabled = false; });
    busy = false;
  }

  // ---- 結果：数字・見つかったすき間・1 つだけ変えたら？ ----
  function finds(r) {
    const f = [];
    if (r.fake) f.push(['自作自演の★', `ずるいお店が、自分で ★5 を ${r.fake} 件書きました。「だれでも書ける」仕組みのすき間です。`]);
    if (r.reset) f.push(['名前を変えて出直す', `★が下がったずるいお店が、${r.reset} 回、名前を変えて新しいお店として出直しました。悪い評価は、作り直すと消えてしまいます。`]);
    if (r.held) f.push(['書かれなかった低い★', `「おたがいに」評価だと、仕返しがこわくて、だまされた人の ${r.held} 回は低い★を書きませんでした。★はみんな高めになり、見分けがつきにくくなります。`]);
    if (opt.help === 'guard' && r.refund) f.push(['保証のただ乗り', `はじめて保証で返したお金は ${fmt(r.refund)} 円。${opt.id === 'free' ? 'ずるいお店は出直すたびに、また保証の期間を使えます。' : '本人確認があるので、出直して保証を使い直すことはできません。'}`]);
    if (r.newSales < 15) f.push(['新しいお店が売れない', `評価のない新しい 2 店は、合わせて ${r.newSales} 回しか売れませんでした。まじめでも、最初の 1 件の★を集めるのがむずかしいのです。`]);
    if (!f.length) f.push(['大きなすき間は、見つかりませんでした', 'それでも、仕組みには手間やお金がかかります。買った人だけが書ける仕組みは、★の数が少し減ります。']);
    return f;
  }
  function showRes(r) {
    const res = $('[data-k="res"]');
    const got = MIS.filter(([id, , t]) => t(r, opt) && !done.includes(id)).map(([id]) => id);
    if (got.length) { done = [...done, ...got]; try { localStorage.setItem(KEY + '_m', JSON.stringify(done)); localStorage.setItem(KEY, String(done.length)); } catch (e) {} misDraw(); }
    const meter = (lab, val, unit, good, note) => `<li class="${good ? 'is-good' : 'is-warn'}"><small>${lab}</small><b>${val}<i>${unit}</i></b><span>${note}</span></li>`;
    const alt = LEV.map(([k, t, ch]) => ch.filter(([v]) => v !== opt[k]).map(([v, l]) => { const o2 = Object.assign({}, opt, { [k]: v }); const x = simulate(o2); return [t, l, x]; })).flat();
    const d = (a, b, lowGood) => { const n = a - b; if (!n) return '<em class="is-eq">±0</em>'; const good = lowGood ? n < 0 : n > 0; return `<em class="${good ? 'is-up' : 'is-down'}">${n > 0 ? '+' : ''}${fmt(n)}</em>`; };
    res.innerHTML = `<p class="hy-rh">6 週間の結果</p>
      <ul class="hy-meters">
        ${meter('だまされた買い物', r.dama, '回', r.dama <= 8, '返金されなかったもの')}
        ${meter('新しい 2 店が売れた', r.newSales, '回', r.newSales >= 30, 'まじめな新人の売れ行き')}
        ${meter('保証で返したお金', fmt(r.refund), '円', r.refund <= 20000, '1 回 1,000 円のたとえ')}
        ${meter('★の信頼度', r.trust, '点', r.trust >= 70, '★の順位と本当の良さの順位がどれだけ合うか')}
      </ul>
      ${got.length ? `<p class="hy-got">目標を達成：${got.map(id => MIS.find(m => m[0] === id)[1]).join('／')}</p>` : ''}
      <div class="hy-finds"><p class="hy-fh">見つかったすき間</p><ul>${finds(r).map(([h, t]) => `<li><b>${h}</b>${t}</li>`).join('')}</ul></div>
      <div class="hy-cmp"><p class="hy-fh">1 つだけ変えたら？</p><div class="hy-tw"><table><thead><tr><th scope="col">変えるところ</th><th scope="col">だまされた</th><th scope="col">新しい 2 店</th><th scope="col">保証のお金</th><th scope="col">信頼度</th></tr></thead><tbody>
        ${alt.map(([t, l, x]) => `<tr><th scope="row">${t}を「${l}」に</th><td>${x.dama} ${d(x.dama, r.dama, true)}</td><td>${x.newSales} ${d(x.newSales, r.newSales, false)}</td><td>${fmt(x.refund)} ${d(x.refund, r.refund, true)}</td><td>${x.trust} ${d(x.trust, r.trust, false)}</td></tr>`).join('')}
      </tbody></table></div></div>
      <div class="hy-fact"><p class="hy-fh">本当の世界では</p><p>ネットのフリマや通販の★評価は、会ったことのない人どうしが安心して売り買いするための仕組みです。売る人だけが品物の本当の様子を知っている「情報のかたより」を、たくさんの買った人の声でうめようとしています。たとえば海外の大きなネットオークションでは、2008 年に、売る人が買う人へ悪い評価をつけられないように仕組みを変えました。仕返しをおそれて、買う人が正直な評価を書きにくくなっていたからだと説明されています。</p><p class="hy-small">このフリマ、お店、数字は、仕組みを見るためのたとえです。</p></div>`;
    res.hidden = false;
    const NOTE = { '自作自演の★': 'hy-fake', '名前を変えて出直す': 'hy-reset', '書かれなかった低い★': 'hy-held', '保証のただ乗り': 'hy-guard', '新しいお店が売れない': 'hy-new' };
    if (window.AZAKEI_NOTE) finds(r).forEach(([h]) => NOTE[h] && window.AZAKEI_NOTE(NOTE[h]));
    if (done.length === MIS.length && got.length) window.AZAKEI_TALK && window.AZAKEI_TALK(res, 'hyouka', 'top');
  }

  box.addEventListener('click', e => {
    const lv = e.target.closest('[data-lev]');
    if (lv && !busy) {
      opt[lv.dataset.lev] = lv.dataset.v;
      box.querySelectorAll(`[data-lev="${lv.dataset.lev}"]`).forEach(b => b.setAttribute('aria-pressed', String(b === lv)));
      hints(); $('[data-k="res"]').hidden = true; $('[data-k="wk"]').textContent = '開店前'; $('[data-k="tot"]').textContent = '0'; drawStreet(null, false);
      return;
    }
    const a = e.target.closest('[data-a]');
    if (a && a.dataset.a === 'run') run(true);
    if (a && a.dataset.a === 'quick') run(false);
  });
})();
