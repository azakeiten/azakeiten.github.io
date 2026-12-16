/* ================================================================
   furikaeri.js — マイページ「2026 年、あなたと麻経。」（年末のふりかえり）
   ・このブラウザに残っている記録（localStorage）を読むだけ。書きかえない・どこにも送らない
   ・全画面で 7 枚のスライド。左右を押す／矢印キーで前後、Esc で閉じる。自動で少しずつ進む
   ・最後に「あなたの 1 年の称号」を出し、画像で保存・シェアできる（shareimg.js）
   ================================================================ */
(function () {
  const host = document.querySelector('[data-furikaeri]');
  if (!host) return;
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const arr = k => { const v = get(k, []); return Array.isArray(v) ? v : []; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function data() {
    const play = Math.min(50, new Set(arr('azakei_play_tried')).size);
    const lab = Math.min(55, new Set(arr('azakei_lab_tried')).size);
    const gl = Math.min(317, arr('azakei_gl_known').length);
    const mame = Math.min(24, arr('azakei_mame').length);
    const wk = get('azakei_weekly', {}) || {}, dy = get('azakei_daily', {}) || {};
    const jst = new Date(Date.now() + 9 * 3600e3);
    const dayNo = Math.floor(Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate()) / 864e5);
    const week = wk.week !== undefined ? 1 : 0, wStreak = wk.streak || 0;
    const dStreak = dy.day >= dayNo - 1 ? dy.streak || 0 : 0;
    const qb = +get('azakei_quiz_best', 0) || 0;
    const dg = get('azakei_dg_type', '');
    const B = (window.AZAKEI_CALC_BADGES ? AZAKEI_CALC_BADGES() : window.AZAKEI_BADGES) || [];
    const got = B.filter(b => b[2]);
    // いちばん力を入れたこと（割合でくらべる）→ 1 年の称号
    const sc = { play: play / 50, lab: lab / 55, word: (gl / 317 + mame / 24) / 2, quiz: Math.min(1, qb / 40) * .6 + Math.min(1, wStreak / 4) * .4 };
    const total = play + lab + gl + mame + got.length + (qb ? 1 : 0) + week;
    const TT = {
      play: ['遊びの探検家', '遊', 'あそび場を、いちばん歩きまわった 1 年でした。'],
      lab: ['経済ラボの研究者', '研', '実験で、世の中の仕組みを確かめた 1 年でした。'],
      word: ['ことばの収集家', '辞', '経済のことばを、たくさん集めた 1 年でした。'],
      quiz: ['クイズの挑戦者', '挑', '問題に、なんども向き合った 1 年でした。'],
      new: ['これからの人', '始', '2027 年は、ここから始まります。']
    };
    const key = total < 3 ? 'new' : Object.entries(sc).sort((a, b) => b[1] - a[1])[0][0];
    const tried = new Set(arr('azakei_play_tried').concat(arr('azakei_lab_tried')).map(String));
    const pick = ((window.AZAKEI && AZAKEI.picks) || []).find(p => { const hh = String(p.href || '').split('#')[1]; return hh ? !tried.has('#' + hh) : !(p.href === 'diagnosis.html' && dg); });
    return { play, lab, gl, mame, week, wStreak, dStreak, qb, dg, B, got, total, title: TT[key], pick };
  }

  const TYPES = { lion: ['ライオンタイプ', '獅'], fox: ['キツネタイプ', '狐'], turtle: ['カメタイプ', '亀'], rabbit: ['ウサギタイプ', '兎'] };
  const n = (v, cls = '') => `<b class="fk-num ${cls}" data-to="${v}">${reduce ? v.toLocaleString('ja-JP') : 0}</b>`;
  const tier = (v, t) => t.find(x => v >= x[0])[1];

  function slides(d) {
    const both = d.play + d.lab;
    const grid = (len, on, c) => `<div class="fk-dg">${Array.from({ length: len }, (_, i) => `<i class="${c}${i < on ? ' is-on' : ''}" style="--d:${i}"></i>`).join('')}</div>`;
    const dots = grid(50, d.play, 'is-p') + grid(55, d.lab, 'is-l');
    return [
      { tone: 'gold', auto: 1, html: `<p class="fk-k">年末の特別企画</p><p class="fk-year">2026</p><h2 class="fk-h">あなたと麻経の、<br>1 年をふりかえります。</h2><p class="fk-p">この端末のブラウザに残っている記録だけを使います。<br>どこにも送りません。</p>` },
      { tone: 'red', auto: 1, html: `<p class="fk-k">ためした遊びと実験</p><p class="fk-big">${n(both)}<small>/ 105</small></p><div class="fk-dots" aria-hidden="true">${dots}</div><p class="fk-legend"><span class="is-p">あそび場 ${d.play} / 48</span><span class="is-l">経済ラボ ${d.lab} / 47</span></p><p class="fk-p">${tier(both, [[94, '全部ためしました。ほんとうに、ありがとう。'], [40, 'サイトの半分近くを、自分の手で動かしました。'], [10, 'いろいろな仕組みに、さわってみた 1 年。'], [1, 'はじめの一歩を、ふみ出しました。'], [0, 'まだ、どれも手つかず。楽しみがたくさん残っています。']])}</p>` },
      { tone: 'green', auto: 1, html: `<p class="fk-k">集めたことば</p><div class="fk-pair"><p class="fk-big">${n(d.gl)}<small>語</small><span>単語カードで覚えた言葉<br>（317 語のうち）</span></p><p class="fk-big">${n(d.mame)}<small>話</small><span>お札マンから聞いた豆知識<br>（24 話のうち）</span></p></div><p class="fk-p">${d.gl + d.mame ? 'ニュースで聞いた言葉が、前よりわかるようになったかも。' : '用語辞典の単語カードと、お札マンの話。来年はここから。'}</p>` },
      { tone: 'navy', auto: 1, html: `<p class="fk-k">クイズの記録</p><ul class="fk-list"><li><span>億万長者クイズの自己ベスト</span>${n(d.qb)}<small>枚</small></li><li><span>今週の 1 問の連続正解</span>${n(d.wStreak)}<small>週</small></li><li><span>今日の 1 問、続けて挑戦</span>${n(d.dStreak)}<small>日</small></li></ul><p class="fk-p">${d.qb || d.week ? '答えるたびに、経済の見え方が少しずつ変わります。' : 'トップページの「今週の 1 問」は、毎週月曜に新しくなります。'}</p>` },
      { tone: 'red', auto: 1, html: `<p class="fk-k">集めたバッジ</p><p class="fk-big">${n(d.got.length)}<small>/ ${d.B.length}</small></p><ul class="fk-badges" aria-label="バッジ">${d.B.map((b, i) => `<li class="${b[2] ? 'is-got' : ''}" style="--d:${i}" title="${b[2] || !String(b[3]).startsWith('ひみつ') ? b[1] : 'ひみつのバッジ'}">${b[2] || !String(b[3]).startsWith('ひみつ') ? b[0] : '？'}</li>`).join('')}</ul><p class="fk-p">${d.got.length ? `光っているのが、あなたが集めた ${d.got.length} 個。まだのバッジのもらい方は、マイページの下にあります。` : '最初のバッジは、すぐそこ。マイページの下に、もらい方があります。'}</p>` },
      { tone: 'green', auto: 1, html: `<p class="fk-k">エコノミスト診断</p>${d.dg && TYPES[d.dg] ? `<p class="fk-seal" aria-hidden="true">${TYPES[d.dg][1]}</p><h2 class="fk-h">あなたは<br>${TYPES[d.dg][0]}</h2><p class="fk-p">来年、もう一度ためすと、変わっているかもしれません。</p>` : `<p class="fk-seal is-empty" aria-hidden="true">？</p><h2 class="fk-h">まだ、診断していません</h2><p class="fk-p">YES と NO で道を選ぶだけ。あなたの投資家タイプがわかります。</p><a class="fk-link" href="diagnosis.html">診断してみる →</a>`}` },
      { tone: 'gold', auto: 0, html: `<p class="fk-k">あなたの 2026 年は</p><p class="fk-seal is-title" aria-hidden="true">${d.title[1]}</p><h2 class="fk-h fk-title">${d.title[0]}</h2><p class="fk-p">${d.title[2]}</p><ul class="fk-sum"><li><b>${both}</b><span>遊びと実験</span></li><li><b>${d.gl}</b><span>覚えた言葉</span></li><li><b>${d.got.length}</b><span>バッジ</span></li></ul>${d.pick ? `<a class="fk-next" href="${d.pick.href}"><small>2027 年の、最初の 1 つに</small>${d.pick.title || d.pick.name || 'おすすめの遊び'} →</a>` : ''}<div class="fk-acts">${window.AZAKEI_SHARE_IMG ? '<button type="button" class="fk-share">画像で保存・シェア</button>' : ''}<button type="button" class="fk-again">もう一度見る</button></div>` }
    ];
  }

  let ov = null, idx = 0, timer = 0, list = [], d = null, opener = null;
  const DUR = 6000;

  function count(el) {
    if (reduce) return;
    el.querySelectorAll('.fk-num').forEach(b => {
      const to = +b.dataset.to, t0 = performance.now(), T = Math.min(1400, 300 + to * 20);
      const step = t => { const p = Math.min(1, (t - t0) / T), e = 1 - Math.pow(1 - p, 3); b.textContent = Math.round(to * e).toLocaleString('ja-JP'); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  function show(i) {
    idx = Math.max(0, Math.min(list.length - 1, i));
    clearTimeout(timer);
    const s = list[idx];
    ov.dataset.tone = s.tone;
    const stage = ov.querySelector('.fk-stage');
    stage.innerHTML = `<div class="fk-slide">${s.html}</div>`;
    ov.querySelectorAll('.fk-bars i').forEach((b, j) => { b.className = j < idx ? 'is-done' : j === idx ? 'is-now' + (s.auto && !reduce ? ' is-run' : '') : ''; });
    ov.querySelector('.fk-prev').disabled = idx === 0;
    ov.querySelector('.fk-nextz').disabled = idx === list.length - 1;
    count(stage);
    const sh = stage.querySelector('.fk-share');
    if (sh) sh.addEventListener('click', share);
    const ag = stage.querySelector('.fk-again');
    if (ag) ag.addEventListener('click', () => show(0));
    if (s.auto && !reduce) timer = setTimeout(() => show(idx + 1), DUR);
    stage.querySelector('.fk-slide').focus?.();
  }

  async function share(e) {
    const b = e.currentTarget, label = b.textContent;
    b.disabled = true; b.textContent = '…';
    const art = `<svg viewBox="0 0 120 120"><rect x="14" y="14" width="92" height="92" rx="16" fill="#b5432f" transform="rotate(-6 60 60)"/><rect x="22" y="22" width="76" height="76" rx="11" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" transform="rotate(-6 60 60)"/><text x="60" y="76" text-anchor="middle" font-size="46" font-weight="800" fill="#fff" font-family="Shippori Mincho, serif" transform="rotate(-6 60 60)">${d.title[1]}</text></svg>`;
    try {
      const r = await window.AZAKEI_SHARE_IMG({ kicker: 'わたしの麻経 2026', art, title: d.title[0], subtitle: `ためした遊びと実験 ${d.play + d.lab} / 105`, lines: [d.title[2], `覚えた言葉 ${d.gl} 語 ・ バッジ ${d.got.length} / ${d.B.length}`], cta: 'あなたの 2026 年は？', url: 'azakeiten.github.io/mypage.html', filename: 'azakei-2026', text: `麻経のホームページで、わたしの 2026 年は「${d.title[0]}」でした。 #AZAKEI` });
      b.textContent = r === 'cancel' ? label : '保存しました';
    } catch (err) { b.textContent = label; }
    b.disabled = false;
  }

  function key(e) {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') show(idx + 1);
    else if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'Tab') {
      const f = [...ov.querySelectorAll('button:not([disabled]), a[href]')];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  function open() {
    opener = document.activeElement;
    d = data(); list = slides(d);
    ov = document.createElement('div');
    ov.className = 'fk';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', '2026 年、あなたと麻経。ふりかえり');
    ov.innerHTML = `<div class="fk-bars" aria-hidden="true">${list.map(() => '<i></i>').join('')}</div>
      <button type="button" class="fk-close" aria-label="ふりかえりを閉じる">×</button>
      <div class="fk-stage" aria-live="polite"></div>
      <button type="button" class="fk-prev" aria-label="前へ"></button>
      <button type="button" class="fk-nextz" aria-label="次へ"></button>`;
    document.body.appendChild(ov);
    document.documentElement.classList.add('fk-lock');
    ov.querySelector('.fk-close').addEventListener('click', close);
    ov.querySelector('.fk-prev').addEventListener('click', () => show(idx - 1));
    ov.querySelector('.fk-nextz').addEventListener('click', () => show(idx + 1));
    // 押しているあいだは止める（読みたいとき）
    ov.addEventListener('pointerdown', e => { if (e.target.closest('.fk-stage')) { clearTimeout(timer); ov.classList.add('is-hold'); } });
    ov.addEventListener('pointerup', () => { if (!ov.classList.contains('is-hold')) return; ov.classList.remove('is-hold'); const s = list[idx]; if (s.auto && !reduce) { const bar = ov.querySelectorAll('.fk-bars i')[idx]; bar.className = 'is-done'; timer = setTimeout(() => show(idx + 1), 1200); } });
    document.addEventListener('keydown', key);
    requestAnimationFrame(() => ov.classList.add('is-open'));
    show(0);
  }

  function close() {
    clearTimeout(timer);
    document.removeEventListener('keydown', key);
    document.documentElement.classList.remove('fk-lock');
    ov.remove(); ov = null;
    if (opener && opener.focus) opener.focus();
  }

  // マイページの入口
  const d0 = data();
  host.innerHTML = `<div class="fk-banner">
      <div class="fk-b-text">
        <p class="fk-b-k">年末の特別企画</p>
        <h2 class="fk-b-h"><span class="keep-phrase">2026 年、</span><span class="keep-phrase">あなたと麻経。</span></h2>
        <p class="fk-b-p">この端末に残っている記録から、あなたの 1 年を 7 枚でふりかえります。最後に、あなたの「1 年の称号」が出ます。</p>
        <button type="button" class="fk-b-go"><span aria-hidden="true">▶</span>ふりかえりを見る</button>
      </div>
      <div class="fk-b-art" aria-hidden="true"><span>2026</span><i>${d0.play + d0.lab}<small>/ 105</small></i><i>${d0.got.length}<small>バッジ</small></i><i>${d0.gl}<small>語</small></i></div>
    </div>`;
  host.querySelector('.fk-b-go').addEventListener('click', open);
  if (location.hash === '#furikaeri-start') setTimeout(open, 400);
})();
