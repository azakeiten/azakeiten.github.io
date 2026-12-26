/* ================================================================
   homeplus.js — ホームの演出（index.html・ページが開いてから読みこむ）
   ・最初の画面：「新しい仕組みを、自分たちの手で。」のまわりに、設計図の線を描く。
     困りごと → しかけ → すき間 → 直す の輪が、下へ進むと回る
   ・今日の問い：経済ラボの「仕組みの問い」が日ごとに入れかわる（[data-toi]）
   ・しめくくり：また来た人には、ここまでの仕組みづくりの歩み（[data-fin-me]）
   ・見た目は homeplus.css。記録はブラウザの中のもの（読むだけ。書きこまない）
   ================================================================ */
(function () {
  if (window.AZAKEI_HOMEPLUS) return;
  window.AZAKEI_HOMEPLUS = 1;
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  if (!document.querySelector('link[href^="homeplus.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'homeplus.css?v=' + ver; document.head.appendChild(l); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const jst = new Date(Date.now() + 9 * 3600e3);
  const day = Math.floor(Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate()) / 864e5);
  const ymd = `${jst.getUTCFullYear()}.${String(jst.getUTCMonth() + 1).padStart(2, '0')}.${String(jst.getUTCDate()).padStart(2, '0')}`;

  /* ---------- 1. 最初の画面の設計図 ---------- */
  const hero = document.querySelector('.hero'), h1 = hero && hero.querySelector('h1');
  if (hero && h1) {
    const bp = document.createElement('div');
    bp.className = 'hero-bp'; bp.setAttribute('aria-hidden', 'true');
    hero.insertBefore(bp, hero.querySelector('.hero-content'));
    const LOOP = [['困', '困りごと'], ['仕', 'しかけ'], ['隙', 'すき間'], ['直', '直す']];
    let ring = null, drawn = false;
    const draw = () => {
      const R = hero.getBoundingClientRect(), r = h1.getBoundingClientRect();
      if (!R.width || !r.width) return;
      const W = Math.round(R.width), H = Math.round(R.height);
      /* 見出しの「文字の幅」で枠をとる（h1 は横に広いので、中の行の幅を使う） */
      let right = r.left;
      h1.querySelectorAll('.line-inner').forEach(e => { [...e.children].forEach(c => { const b = c.getBoundingClientRect(); right = Math.max(right, b.right); }); });
      const x0 = Math.round(r.left - R.left - 16), x1 = Math.round(Math.min(right - R.left + 16, W - 8)), y0 = Math.round(r.top - R.top - 12), y1 = Math.round(r.bottom - R.top + 6);
      const mark = (x, y, dx, dy) => `<path class="bp-mk" d="M${x + dx * 18} ${y}H${x}V${y + dy * 18}"/>`;
      /* 輪：説明文とボタンの右があいていれば、そこに。カードや画面の端と重なるときは出さない */
      const card = hero.querySelector('.hc-card'), cr = card && card.getBoundingClientRect();
      const sub = hero.querySelector('.hero-sub'), act = hero.querySelector('.hl-row');
      let bx = 0, by0 = 1e9, by1 = 0;
      [sub, act].forEach(e => { if (!e) return; const b = e.getBoundingClientRect(); if (!b.width) return; let rgt = b.left; [...e.children].forEach(c => { rgt = Math.max(rgt, c.getBoundingClientRect().right); }); if (e === sub) { const rg = document.createRange(); rg.selectNodeContents(e); rgt = Math.max(rgt, rg.getBoundingClientRect().right); } bx = Math.max(bx, rgt - R.left); by0 = Math.min(by0, b.top - R.top); by1 = Math.max(by1, b.bottom - R.top); });
      const rr = 40, cx = Math.round(bx + 70 + rr), cy = Math.round((by0 + by1) / 2);
      const limit = cr && cr.width && cr.left > R.left + 200 ? cr.left - R.left - 16 : W - 16;
      const fits = W > 700 && by1 > 0 && cx + rr + 64 < limit && cy - rr > y1 + 10;
      const node = (i) => { const a = -Math.PI / 2 + i * Math.PI / 2, x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a); return `<g class="bp-nd" style="--i:${i}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13"/><text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}">${LOOP[i][0]}</text></g>`; };
      const lab = (i) => { const a = -Math.PI / 2 + i * Math.PI / 2, x = cx + (rr + 22) * Math.cos(a), y = cy + (rr + 22) * Math.sin(a); const anc = i === 1 ? 'start' : i === 3 ? 'end' : 'middle'; return `<text class="bp-lb" style="--i:${i}" x="${(x + (i === 1 ? -4 : i === 3 ? 4 : 0)).toFixed(1)}" y="${(y + (i === 0 ? -2 : i === 2 ? 10 : 4)).toFixed(1)}" text-anchor="${anc}">${LOOP[i][1]}</text>`; };
      const vt = document.querySelector('.hero-vote'), vr = vt && vt.getBoundingClientRect(), clash = vr && vr.width && vr.right > R.left + x1 - 190 && vr.top < R.top + y0 && vr.bottom > R.top + y0 - 40;   // 投票の札とかさなるときは、日付の文字を出さない
      bp.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
        <path class="bp-g" d="M0 ${y0}H${W}M0 ${y1}H${W}M${x0} 0V${H}"/>
        ${mark(x0, y0, 1, 1)}${mark(x1, y0, -1, 1)}${mark(x0, y1, 1, -1)}${mark(x1, y1, -1, -1)}
        <path class="bp-dim" d="M${x0} ${y0 - 14}H${x1}M${x0} ${y0 - 19}V${y0 - 9}M${x1} ${y0 - 19}V${y0 - 9}"/>
        ${clash ? '' : `<text class="bp-t" x="${x1 - 4}" y="${y0 - 22}" text-anchor="end">麻経の設計図　${ymd}</text>`}
        ${fits ? `<g class="bp-ring"><circle class="bp-c" cx="${cx}" cy="${cy}" r="${rr}"/><path class="bp-ar" d="M${cx + 9} ${cy - rr - 4}l6 4-6 4"/>${[0, 1, 2, 3].map(node).join('')}${[0, 1, 2, 3].map(lab).join('')}<circle class="bp-dot" r="4" cx="${cx}" cy="${cy - rr}"/></g>` : ''}
      </svg>`;
      ring = bp.querySelector('.bp-ring');
      if (ring) ring.querySelector('.bp-dot').style.transformOrigin = `${cx}px ${cy}px`;
      if (!drawn) { drawn = true; requestAnimationFrame(() => bp.classList.add('is-on')); } else bp.classList.add('is-on', 'is-still');
    };
    /* 見出しの文字が出そろってから描く */
    setTimeout(draw, reduce ? 0 : 700);
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(draw, 200); }, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (drawn) draw(); });
    /* 下へ進むと、輪が少し回る（1 周ぶんまで） */
    if (!reduce) addEventListener('scroll', () => { if (!ring) return; const p = Math.min(1, scrollY / innerHeight); ring.querySelectorAll('.bp-nd').forEach((g, i) => g.classList.toggle('is-lit', p * 4 >= i + .2)); bp.style.setProperty('--fade', String(1 - p * .7)); }, { passive: true });
  }

  /* ---------- 2. 今日の問い ---------- */
  const toi = document.querySelector('[data-toi]');
  if (toi) {
    const Q = [
      ['購', 'kobai', '購買のパン、どう売る？', '早い者勝ちは、ほんとうに公平？'],
      ['列', 'gyoretsu', '文化祭の行列、どうさばく？', '整理券にすれば、みんな幸せ？'],
      ['傘', 'kasa', '貸し傘、なぜ消える？', '100 円あずかれば、傘は消えない？'],
      ['輪', 'jitensha', 'シェアサイクル、なぜ坂の上に自転車がない？', 'だれも悪くないのに、坂の上が空っぽ？'],
      ['評', 'hyouka', 'フリマの★評価、信じていい？', '★5 のお店、本当にいいお店？'],
      ['切', 'kiriwake', 'ケーキ、どう切ればもめない？', '同じ長さに切れば、公平？'],
      ['番', 'touban', 'いやな当番、どう分ける？', 'くじで決めれば、公平？'],
      ['席', 'sekigae', '席がえ、交換したら全員得する？', '交換は、2 人ずつで十分？'],
      ['勘', 'warikan', '打ち上げの割り勘、頼みすぎる？', '割り勘だと、なぜ頼みすぎる？'],
      ['寄', 'bokin', '募金、「同じ額を足します」は効く？', '「2 倍足します」なら、もっと集まる？'],
      ['締', 'shimekiri', '文化祭の準備、締め切りはいつにする？', '締め切りを全部「最後の日」にすると、どうなる？'],
      ['初', 'shoki', '申しこみ用紙、はじめから○がついていたら？', 'はじめから○がついていたら、名簿はふえる？'],
      ['乗', 'norikae', '連絡アプリ、みんなで乗りかえられる？', '1 人のちがいで、ドミノは止まる？'],
      ['委', 'iinkai', '委員会決め、正直に書くと損をする？', '決め方しだいで、正直者が損をする？'],
      ['池', 'ike', 'みんなの池', '自分だけ多めにとったら、池はどうなる？'],
      ['渋', 'jutai', '朝の道路、どうすいてもらう？', '道路に料金をかけると、みんな早く着く？'],
      ['規', 'kisei', '値段を決めてしまうと？', '200 円に決めたら、何人が買えない？'],
      ['創', 'koubou', '仕組みをつくる工房', '10 人の村の税を決めるのは、きみ。正解はひとつじゃない'],
      ['券', 'tsuuka', 'お祭りの券の工房', '券を配りすぎると、お団子の値段はどうなる？'],
      ['浜', 'hama', '海の家、どこに建てる？', 'ライバルがとなりに来たら、どこへ逃げる？'],
      ['枠', 'waku', 'CO2 の枠を売り買いする', '同じだけ CO2 をへらすなら、だれがへらすのがいい？'],
      ['均', 'gini', '100 人の村の、お金の分け方', 'いちばん多い組は、少ない組の 15 倍。差をどう見る？']
    ];
    const tried = new Set([].concat(get('azakei_lab_tried', []) || []).map(String));
    let i = ((day % Q.length) + Q.length) % Q.length;
    const show = (anim) => {
      const [s, id, nm, q] = Q[i];
      const done = tried.has('#' + id);
      toi.innerHTML = `<div class="container"><div class="toi">
        <p class="toi-k"><span class="toi-seal" aria-hidden="true">問</span>今日の問い<small>${ymd}</small></p>
        <h2 class="toi-q" id="toi-h"${anim ? ' data-anim' : ''}>${q}</h2>
        <p class="toi-from"><span class="toi-s" aria-hidden="true">${s}</span>経済ラボ「${nm}」${done ? '<em>ためした</em>' : ''}</p>
        <div class="toi-go"><a class="toi-try" href="sim.html#${id}"><span class="sr-only">${nm}で、</span>ためして答えを出す<span aria-hidden="true">→</span></a><button type="button" class="toi-next" data-toi-next>ほかの問い</button></div>
      </div></div>`;
    };
    show(false); toi.hidden = false;
    toi.addEventListener('click', e => { if (!e.target.closest('[data-toi-next]')) return; i = (i + 1) % Q.length; show(true); toi.querySelector('[data-toi-next]').focus(); });
  }

  /* ---------- 3. しめくくり：あなたの仕組みづくり ---------- */
  const me = document.querySelector('[data-fin-me]');
  if (me) {
    const triedN = new Set([].concat(get('azakei_play_tried', []) || [], get('azakei_lab_tried', []) || []).map(String)).size;
    const sn = (get('azakei_sukima_note', []) || []).length;
    const course = ['azakei_sukima', 'azakei_sekkei', 'azakei_kasa', 'azakei_village'].filter(k => { try { return localStorage.getItem(k) !== null; } catch (e) { return false; } }).length;
    if (triedN || sn) {
      const tile = (n, of, t, href) => `<li><a href="${href}"><b>${n}<small>/ ${of}</small></b><span>${t}</span><i style="--v:${Math.min(1, n / of)}" aria-hidden="true"></i></a></li>`;
      me.innerHTML = `<p class="fin-me-h">あなたの仕組みづくり</p><ul>${tile(Math.min(111, triedN), 111, 'ためした遊びと実験', 'mypage.html#trophy')}${tile(Math.min(75, sn), 75, '見つけたすき間', 'mypage.html#sukimanote')}${tile(course, 4, '仕組みづくりの 4 ステップ', '#rule')}</ul><p class="fin-me-next">すき間を見つけたら、次はあなたのしかけを。<a href="sekkeishitsu.html#ideabox">しかけのアイデア箱へ<span aria-hidden="true">→</span></a></p>`;
      me.hidden = false;
    }
  }
})();
