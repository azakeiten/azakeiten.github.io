/* ================================================================
   site.js — 全ページ共通の演出（もとは fx.js・v9.js・v12.js の 3 ファイル）
   読みこむ順番はそのまま。1 つの部分でエラーが出ても、ほかの部分は止まらないように
   それぞれを try で包んでいます。
   ================================================================ */

/* ######## ▼ fx.js ######## */
try {
/* ================================================================
   fx.js — 演出（読了バー・ナビ自動格納・数字カウントアップ・
            トップへ戻る・ページ遷移フェード）
   ================================================================ */
(function() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- 幕：前のページから幕で移動してきたら、幕を上げて見せる ---- */
  // 幕は curtain.js がいちばん先に用意して上げている（v290）。無いときだけ、ここでつくる
  const curtain = document.querySelector('.curtain') || (() => {
    const c = document.createElement('div');
    c.className = 'curtain';
    c.setAttribute('aria-hidden', 'true');
    c.textContent = 'AZAKEI';
    document.body.appendChild(c);
    return c;
  })();
  let arrived = false;
  try { arrived = !!sessionStorage.getItem('azakei-curtain'); sessionStorage.removeItem('azakei-curtain'); } catch (e) {}
  if (arrived && !document.getElementById('loader') && !reduce) {
    document.body.classList.add('has-curtain');
    curtain.classList.add('is-out');
  }
  document.documentElement.classList.remove('curtain-pending', 'cseal');

  /* ---- ヒーローのワードマークを1文字ずつに分割 ---- */
  const wm = document.querySelector('.hero-wordmark');
  if (wm) {
    const letters = [...wm.textContent];
    const goldFrom = wm.firstChild.textContent.length; // <span> 部分（KEI）は金色
    wm.innerHTML = letters.map((c, i) =>
      `<span class="ch${i >= goldFrom ? ' gold' : ''}" style="--i:${i}">${c}</span>`).join('');
    wm.setAttribute('aria-label', letters.join(''));
  }
  const cue = document.getElementById('scrollCue');

  /* ---- 読了プログレスバー ---- */
  const bar = document.createElement('div');
  bar.className = 'read-progress';
  document.body.appendChild(bar);

  /* ---- トップへ戻る ---- */
  const top = document.createElement('button');
  top.className = 'to-top';
  top.type = 'button';
  top.setAttribute('aria-label', 'ページの先頭へ');
  top.innerHTML = '<svg width="14" height="18" aria-hidden="true"><path d="M7 17V1M1 7l6-6 6 6" stroke="currentColor" stroke-width="1.2" fill="none" stroke-linecap="round"/></svg>';
  top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
  document.body.appendChild(top);

  /* ---- スクロール連動（バー・ナビ格納・トップボタン） ---- */
  const nav  = document.getElementById('navbar');
  const menu = document.getElementById('mobileMenu');
  let lastY  = window.scrollY;
  function onScroll() {
    const y   = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    top.classList.toggle('show', y > window.innerHeight * 1.2);
    if (cue) cue.classList.toggle('hide', y > 60);
    if (nav && !(menu && menu.classList.contains('open'))) {
      nav.classList.toggle('nav-hidden', y > 240 && y > lastY + 4);
      if (y < lastY - 4 || y <= 240) nav.classList.remove('nav-hidden');
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- 数字のカウントアップ（.stat-num / [data-count]） ---- */
  const nums = document.querySelectorAll('.stat-num, [data-count]');
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      const m = e.target.textContent.match(/^([\d,]+)(.*)$/);
      if (!m || reduce) return;
      const to = parseInt(m[1].replace(/,/g, ''), 10), suffix = m[2], comma = m[1].includes(',');
      const start = performance.now(), dur = 1400;
      (function step(t) {
        const p = Math.min(1, (t - start) / dur);
        const v = Math.round(to * (1 - Math.pow(1 - p, 4)));
        e.target.textContent = (comma ? v.toLocaleString() : v) + suffix;
        if (p < 1) requestAnimationFrame(step);
      })(start);
    });
  }, { threshold: 0.6 });
  // 合計値などの計算スクリプトが走ってから監視する
  window.addEventListener('load', () => nums.forEach(n => countIO.observe(n)));

  /* ---- ナビの高さ（スマホ目次バーの貼り付き位置に使う） ---- */
  function setNavH() { if (nav) document.documentElement.style.setProperty('--nav-h', nav.offsetHeight + 'px'); }
  setNavH();
  if (nav && window.ResizeObserver) new ResizeObserver(setNavH).observe(nav, { box: 'border-box' });

  /* ---- 目次：見出しから自動生成し、読み進めた分だけバーを伸ばす ----
     <nav class="toc" data-toc=".contest"> … PC 用（左に固定）
     <nav class="toc-mobile" data-toc-mobile> … スマホ用（上に貼り付く横バー） */
  const toc = document.querySelector('.toc[data-toc]');
  if (toc) {
    const secs = [...document.querySelectorAll(toc.dataset.toc)].filter(s => s.id);
    const pad  = n => String(n).padStart(2, '0');
    const items = secs.map((s, i) => ({
      id: s.id, num: pad(i + 1),
      ja: (s.querySelector('h2') || s).textContent.trim(),
      en: ((s.querySelector('.en') || {}).textContent || '').trim()
    }));

    toc.innerHTML = `
      <div class="toc-head"><span>Index</span><span class="toc-count"><b>01</b> / ${pad(items.length)}</span></div>
      <ol class="toc-list">${items.map(it => `
        <li><a href="#${it.id}">
          <span class="toc-track"><span class="toc-fill"></span></span>
          <span class="toc-num">${it.num}</span>
          <span class="toc-text"><b>${it.ja}</b></span>
          <svg class="toc-check" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </a></li>`).join('')}
      </ol>`;

    const mob = document.querySelector('[data-toc-mobile]');
    if (mob) mob.innerHTML = `
      <div class="toc-mobile-scroller">${items.map(it =>
        `<a href="#${it.id}"><span>${it.num}</span>${it.ja}</a>`).join('')}</div>
      <div class="toc-mobile-progress"><span></span></div>`;

    const links   = [...toc.querySelectorAll('a')];
    const fills   = [...toc.querySelectorAll('.toc-fill')];
    const chips   = mob ? [...mob.querySelectorAll('a')] : [];
    const scroller = mob && mob.querySelector('.toc-mobile-scroller');
    const bar      = mob && mob.querySelector('.toc-mobile-progress span');
    const countEl  = toc.querySelector('.toc-count b');
    let current = -1, ticking = false;

    function updateToc() {
      ticking = false;
      const line = window.innerHeight * 0.4;
      let active = 0;
      secs.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        const p = Math.max(0, Math.min(1, (line - r.top) / r.height));
        fills[i].style.transform = `scaleY(${p})`;
        if (r.top <= line) active = i;
        links[i].classList.toggle('is-done', p >= 1);
      });
      const first = secs[0].getBoundingClientRect(), last = secs[secs.length - 1].getBoundingClientRect();
      const total = Math.max(0, Math.min(1, (line - first.top) / (last.bottom - first.top)));
      if (bar) bar.style.transform = `scaleX(${total})`;
      if (active !== current) {
        current = active;
        links.forEach((l, i) => l.classList.toggle('is-active', i === active));
        chips.forEach((c, i) => c.classList.toggle('is-active', i === active));
        if (countEl) countEl.textContent = items[active].num;
        const chip = chips[active];
        if (scroller && chip) {
          const left = scroller.scrollLeft + chip.getBoundingClientRect().left - scroller.getBoundingClientRect().left
                     - (scroller.clientWidth - chip.offsetWidth) / 2;
          scroller.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' });
        }
      }
    }
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(updateToc); } }, { passive: true });
    window.addEventListener('resize', updateToc);
    updateToc();
  }

  /* ---- ハブ：中心から各カードへ線を引く（黒板のマインドマップ風・PCのみ） ---- */
  const hub = document.querySelector('.hub');
  if (hub) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.classList.add('hub-lines');
    svg.setAttribute('aria-hidden', 'true');
    hub.prepend(svg);
    const core  = hub.querySelector('.hub-core');
    const cards = [...hub.querySelectorAll('.hub-branches .link-card')];
    function drawHub() {
      if (window.innerWidth <= 1024) { svg.innerHTML = ''; return; }
      const h = hub.getBoundingClientRect(), c = core.getBoundingClientRect();
      const cx = c.left + c.width / 2 - h.left, cy = c.top + c.height / 2 - h.top, r = c.width / 2 + 14;
      svg.setAttribute('viewBox', `0 0 ${h.width} ${h.height}`);
      svg.innerHTML = cards.map((card, i) => {
        const b  = card.getBoundingClientRect();
        const ex = b.left - h.left, ey = b.top + b.height / 2 - h.top;
        const a  = Math.atan2(ey - cy, ex - cx);
        const sx = cx + Math.cos(a) * r, sy = cy + Math.sin(a) * r;
        const k  = (ex - sx) * 0.5;
        return `<path style="--i:${i}" d="M${sx},${sy} C${sx + k},${sy} ${ex - k},${ey} ${ex},${ey}"/>` +
               `<circle style="--i:${i}" cx="${ex}" cy="${ey}" r="3.5"/>`;
      }).join('');
      svg.querySelectorAll('path').forEach(p => p.style.setProperty('--len', Math.ceil(p.getTotalLength())));
    }
    drawHub();
    new ResizeObserver(drawHub).observe(hub);
    if (document.fonts) document.fonts.ready.then(drawHub);
  }

  /* ---- 写真の拡大表示（ギャラリーの写真を押すと大きく） ---- */
  const shots = [...document.querySelectorAll('.gallery-item:not(.is-empty)')];
  if (shots.length) {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', '写真の拡大表示');
    const arrow = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="${d}"/></svg>`;
    lb.innerHTML = `
      <figure><img alt=""><figcaption></figcaption></figure>
      <button type="button" class="lb-close" aria-label="閉じる">${arrow('M6 6l12 12M18 6L6 18')}</button>
      <button type="button" class="lb-prev" aria-label="前の写真">${arrow('M15 5l-7 7 7 7')}</button>
      <button type="button" class="lb-next" aria-label="次の写真">${arrow('M9 5l7 7-7 7')}</button>`;
    document.body.appendChild(lb);
    const img = lb.querySelector('img'), cap = lb.querySelector('figcaption');
    const multi = shots.length > 1;
    lb.querySelector('.lb-prev').hidden = lb.querySelector('.lb-next').hidden = !multi;
    let idx = 0, opener = null;

    function show(i) {
      idx = (i + shots.length) % shots.length;
      const s = shots[idx], src = s.querySelector('img');
      img.src = src.currentSrc || src.src;
      img.alt = src.alt;
      const c = s.querySelector('figcaption');
      cap.innerHTML = (c ? c.innerHTML : '') + (multi ? `<span>${idx + 1} / ${shots.length}</span>` : '');
    }
    function open(i) { opener = document.activeElement; show(i); lb.classList.add('open'); document.documentElement.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); }
    function close() { lb.classList.remove('open'); document.documentElement.style.overflow = ''; if (opener) opener.focus(); }

    shots.forEach((s, i) => {
      s.tabIndex = 0;
      s.setAttribute('role', 'button');
      s.setAttribute('aria-label', '写真を拡大：' + (s.querySelector('img').alt || ''));
      s.addEventListener('click', () => open(i));
      s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
    });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', () => show(idx - 1));
    lb.querySelector('.lb-next').addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft' && multi) show(idx - 1);
      if (e.key === 'ArrowRight' && multi) show(idx + 1);
    });
    // スマホ：左右にスワイプで切り替え
    let sx = null;
    lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (sx === null || !multi) return;
      const dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    });
  }

  /* ---- カーソル追従の光 ---- */
  document.addEventListener('pointermove', e => {
    const el = e.target.closest && e.target.closest('.link-card, .vote-option, .sns-card, .dm-card');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  if (reduce) return;

  /* ---- ボタンがカーソルに少し吸い寄せられる（マウス操作時のみ） ---- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.btn-primary, .nav-cta').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.3;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---- ページ移動：金の線とロゴの入った幕が下から閉じる（v31：短く） ---- */
  const CURTAIN_NAV = true;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!CURTAIN_NAV) return;
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.defaultPrevented) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    // v318：いま開いているページへのリンク（目次の「経済用語ミニ辞典」を辞典の中で押した、など）は、
    // 重いページをまるごと読みこみなおさず、目次を閉じてページの上へもどるだけにする
    if (url.pathname === location.pathname) {
      if (!url.hash && url.search === location.search) { e.preventDefault(); setTimeout(() => scrollTo({ top: 0, behavior: 'smooth' }), 60); }
      return;
    }
    e.preventDefault();
    // 押したカードに印（「番」「切」など 1 文字）があれば、幕の真ん中にその印を出す。次のページも同じ印から幕が上がる
    const sealEl = [...a.querySelectorAll('[aria-hidden="true"]')].find(x => /^[\u3040-\u30ff\u3400-\u9fff]$/.test(x.textContent.trim()));
    const seal = sealEl ? sealEl.textContent.trim() : '';
    const inner = curtain.querySelector('.curtain-inner');
    if (inner) { if (!inner.dataset.def) inner.dataset.def = inner.innerHTML; inner.innerHTML = seal ? `<span class="curtain-big">${seal}</span>` : inner.dataset.def; }
    curtain.classList.toggle('is-seal', !!seal);
    curtain.classList.remove('is-out');
    void curtain.offsetWidth;
    curtain.classList.add('is-in');
    try { sessionStorage.setItem('azakei-curtain', seal || '1'); } catch (err) {}
    setTimeout(() => { location.href = a.href; }, 220); // v31：幕は短く
  });
  // 「戻る」で戻ってきたとき（ページが保存されていた場合）は幕を開ける
  window.addEventListener('pageshow', ev => {
    if (ev.persisted) { curtain.classList.remove('is-in'); curtain.classList.add('is-out'); }
  });
})();

} catch (e) { console.error('[site.js / fx]', e); }

/* ######## ▼ v9.js ######## */
try {
/* ================================================================
   v9.js — ロゴの「光」をサイト全体に
   1. トップの写真の上で、ロゴの角と同じ形の光がまたたく
   2. 下層ページの見出しの右に、ゆっくり回るロゴの星（線画）
   3. カードにアイコン（サイトの目次と同じアイコン）
   ================================================================ */
(function() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- 1. トップの写真にまたたく光 ---- */
  const hero = document.querySelector('.hero');
  if (hero && !reduce) {
    const cv = document.createElement('canvas');
    cv.className = 'hero-sparkles';
    cv.setAttribute('aria-hidden', 'true');
    hero.appendChild(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, stars = [];
    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      const n = Math.round(Math.min(46, W * H / 26000));
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H * 0.72,
        r: 2 + Math.random() * 4.5, p: Math.random() * Math.PI * 2,
        s: 0.6 + Math.random() * 1.4, gold: Math.random() < 0.55
      }));
    }
    function spark(x, y, r, a, gold) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = a;
      ctx.shadowBlur = r * 3;
      ctx.shadowColor = gold ? 'rgba(255, 214, 120, 0.9)' : 'rgba(150, 255, 160, 0.85)';
      ctx.fillStyle = gold ? '#fff3cf' : '#eaffea';
      ctx.beginPath();
      ctx.moveTo(0, -r * 2);
      ctx.quadraticCurveTo(0, 0, r * 2, 0);
      ctx.quadraticCurveTo(0, 0, 0, r * 2);
      ctx.quadraticCurveTo(0, 0, -r * 2, 0);
      ctx.quadraticCurveTo(0, 0, 0, -r * 2);
      ctx.fill();
      ctx.restore();
    }
    let visible = true;
    new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(hero);
    function frame(t) {
      if (visible && !document.hidden) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        for (const s of stars) {
          const v = Math.sin(t / 1000 * s.s + s.p);
          if (v > 0.15) spark(s.x, s.y, s.r * (0.55 + v * 0.45), Math.pow(v, 1.6) * 0.9, s.gold);
        }
      }
      requestAnimationFrame(frame);
    }
    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(frame);
  }

  /* ---- 2. 下層ページの見出しに、ゆっくり回るロゴの星 ---- */
  const ph = document.querySelector('.page-hero');
  if (ph && !ph.querySelector('.tate, .en-emblem')) {
    const pt = (deg, r) => { const a = deg * Math.PI / 180; return [100 + r * Math.cos(a), 100 + r * Math.sin(a)]; };
    const R = 88, RIN = R / Math.sqrt(3);
    const up = [0, 120, 240].map(d => pt(-90 + d, R)).map(p => p.join(',')).join(' ');
    const dn = [0, 120, 240].map(d => pt(90 + d, R)).map(p => p.join(',')).join(' ');
    const hex = [0, 1, 2, 3, 4, 5].map(k => pt(-60 + 60 * k, RIN).join(',')).join(' ');
    const sparks = [0, 1, 2, 3, 4, 5].map(k => { const [x, y] = pt(-90 + 60 * k, R); return `<path style="--i:${k}" d="M${x},${y - 7}Q${x},${y} ${x + 7},${y}Q${x},${y} ${x},${y + 7}Q${x},${y} ${x - 7},${y}Q${x},${y} ${x},${y - 7}Z"/>`; }).join('');
    ph.insertAdjacentHTML('beforeend', `
      <svg class="ph-star" viewBox="0 0 200 200" aria-hidden="true">
        <g class="ph-star-spin"><polygon points="${up}"/><polygon points="${dn}"/><polygon class="ph-hex" points="${hex}"/></g>
        <g class="ph-star-sparks">${sparks}</g>
      </svg>`);
  }

  /* ---- 3. カードにアイコン ---- */
  const ICONS = window.AZAKEI_ICONS || {};
  const svg = d => `<svg class="card-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  document.querySelectorAll('a.link-card[href]').forEach(a => {
    const key = a.getAttribute('href').split('#')[0];
    const num = a.querySelector('.num');
    if (ICONS[key] && num && !num.querySelector('.card-ico')) num.insertAdjacentHTML('afterbegin', svg(ICONS[key]));
  });
  const CONTEST = {
    business: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z',
    stockleague: 'M4 19h16M6 16l4-5 3 3 5-7M18 7h-3M18 7v3',
    audition: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4',
    paper: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 15h5M10 18h3'
  };
  document.querySelectorAll('.contest[id]').forEach(c => {
    const num = c.querySelector('.contest-num');
    if (CONTEST[c.id] && num && !num.querySelector('.card-ico')) num.insertAdjacentHTML('beforeend', svg(CONTEST[c.id]));
  });
})();

/* 写真：読みこめたら、ふわっと表示する */
(function() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('img[loading="lazy"]').forEach(img => {
    if (img.complete && img.naturalWidth) return;
    img.classList.add('img-wait');
    const done = () => img.classList.add('img-in');
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
  });
})();

} catch (e) { console.error('[site.js / v9]', e); }

/* ######## ▼ v12.js ######## */
try {
/* ================================================================
   v12.js — 黒板の地図・見出しの写真・大波・印の幕・来場者グラフ・手ざわり
   ================================================================ */
(function() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const page = location.pathname.split('/').pop() || 'index.html';

  /* ---- ① 黒板のマインドマップ：チョークの線をつなぐ ---- */
  const board = document.querySelector('[data-mindmap]');
  if (board) {
    const svg = board.querySelector('.mm-lines');
    svg.innerHTML = '<defs><filter id="mm-chalk" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2"/></filter></defs><g></g>';
    const g = svg.querySelector('g');
    const core = board.querySelector('[data-mm="core"]');
    // 2 点のあいだを、手描きっぽく少しふくらんだ曲線で
    const curve = (a, b, bend) => {
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      const cx = mx - dy / len * bend, cy = my + dx / len * bend;
      return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
    };
    // 箱のふちの、相手に近い点
    const edge = (r, toward, pad) => {
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = toward.x - cx, dy = toward.y - cy;
      const sx = (r.width / 2 + pad) / Math.abs(dx || 1e-6), sy = (r.height / 2 + pad) / Math.abs(dy || 1e-6);
      const s = Math.min(sx, sy);
      return { x: cx + dx * s, y: cy + dy * s };
    };
    const center = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    function draw() {
      const B = board.getBoundingClientRect();
      const rel = r => ({ left: r.left - B.left, top: r.top - B.top, width: r.width, height: r.height });
      const C = rel(core.getBoundingClientRect());
      const narrow = innerWidth <= 860;
      let html = '', i = 0;
      board.querySelectorAll('.mm-node').forEach((node, bi) => {
        const N = rel(node.getBoundingClientRect());
        let a, b;
        if (narrow) {   // スマホ：中心から左の幹を下ろし、各枝へ
          const tx = 22, cy = C.top + C.height / 2;
          b = { x: N.left - 2, y: N.top + N.height / 2 };
          html += `<path class="mm-main" d="M${C.left} ${cy} C${tx} ${cy} ${tx} ${cy} ${tx} ${cy + 30} L${tx} ${b.y - 18} Q${tx} ${b.y} ${b.x} ${b.y}" style="--d:${0.1 + bi * 0.15}s"/>`;
        } else {
          a = edge(C, center(N), 0); b = edge(N, center(C), 4);
          html += `<path class="mm-main" d="${curve(a, b, (bi % 2 ? 1 : -1) * 18)}" style="--d:${0.1 + bi * 0.15}s"/>`;
        }
        const key = node.dataset.mm;
        const leaves = [...board.querySelectorAll(`[data-mm-parent="${key}"]`)];
        leaves.forEach((leaf, li) => {
          return;   // 枝から札への線はなし（札が近いので幹だけで十分）
          const L = rel(leaf.getBoundingClientRect());
          const p = narrow ? { x: N.left + 12, y: N.top + N.height } : edge(N, center(L), 0);
          const q = narrow ? { x: L.left + 10, y: L.top } : edge(L, center(N), 2);
          if (narrow && li > 0) return;   // スマホは枝ごとに 1 本だけ
          html += `<path d="${curve(p, q, (li % 2 ? 1 : -1) * 8)}" style="--d:${0.7 + bi * 0.15 + li * 0.08}s"/>`;
          i++;
        });
      });
      g.innerHTML = html;
      g.querySelectorAll('path').forEach(p => { const L = Math.ceil(p.getTotalLength()) + 2; p.style.setProperty('--len', L); p.style.strokeDasharray = L; });
    }
    draw();
    new ResizeObserver(draw).observe(board);
    if (document.fonts) document.fonts.ready.then(draw);
    if (reduce || !('IntersectionObserver' in window)) board.classList.add('is-drawn');
    else new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting) { board.classList.add('is-drawn'); io.disconnect(); } }), { threshold: 0.25 }).observe(board);
  }

  /* ---- ④ 下層ページの見出しに写真 ---- */
  const PHOTO = {
    'about.html': 'members.jpg', 'azakei.html': 'photos/board-special.jpg', 'activities.html': 'photos/setup.jpg', 'contests.html': 'photos/star-bills.jpg', 'junbi.html': 'photos/setup.jpg', 'renshu.html': 'photos/rules-posters.jpg', 'sekkeishitsu.html': 'photos/star-bills.jpg',
    'events.html': 'photos/balloons.jpg', 'festival.html': 'photos/hallway-wave.jpg', 'vote.html': 'photos/hallway-game.jpg',
    'sponsor.html': 'photos/room-paper.jpg', 'report.html': 'photos/room-diagnosis.jpg', 'contact.html': 'photos/star-door.jpg', 'diagnosis.html': 'photos/room-diagnosis.jpg',
    'en-diagnosis.html': 'photos/room-diagnosis.jpg', 'quiz.html': 'photos/board-millionaire.jpg', 'sim.html': 'photos/board-special.jpg', 'glossary.html': 'photos/rules-posters.jpg', '404.html': 'photos/entrance.jpg'
  };
  const hero = document.querySelector('.page-hero');
  if (hero && PHOTO[page] && !hero.classList.contains('en-hero')) {
    const ph = document.createElement('div');
    ph.className = 'ph-photo'; ph.setAttribute('aria-hidden', 'true');
    // スマホでは、幅 800px の軽い写真（photos/s/）を使う（もとの写真の半分以下の重さ）
    const small = 'photos/s/' + PHOTO[page].split('/').pop();
    ph.innerHTML = `<picture><source media="(max-width: 760px)" srcset="${small}"><img src="${PHOTO[page]}" alt="" decoding="async" fetchpriority="low"></picture>`;
    hero.prepend(ph);
    hero.classList.add('has-photo');
  }

  /* ---- ② 大波の帯：見出しの下と、フッターの上 ---- */
  if (hero) hero.insertAdjacentHTML('beforeend', '<div class="wave-band" aria-hidden="true"></div>');
  const footer = document.getElementById('site-footer') || document.querySelector('footer');
  if (footer) footer.insertAdjacentHTML('beforebegin', '<div class="wave-band is-footer" aria-hidden="true"></div>');

  /* ---- ③ ページ移動の幕に「麻経」の印 ---- */
  const curtain = document.querySelector('.curtain');
  if (curtain && !curtain.querySelector('.curtain-seal, .curtain-big')) curtain.innerHTML = '<span class="curtain-inner">AZAKEI<span class="curtain-seal">麻経</span></span>';

  /* ---- ⑥ 来場者のグラフ ---- */
  const vz = document.querySelector('[data-visitors]');
  const V = window.AZAKEI && window.AZAKEI.visitors;
  if (vz && V) {
    const fmt = n => n.toLocaleString('ja-JP');
    const known = V.days.every(d => typeof d === 'number');
    let rows;
    if (known) {
      const max = Math.max(...V.days);
      rows = V.days.map((d, i) => ({ label: `${i + 1} 日目`, n: d, w: d / max * 100, peak: d === max }));
    } else {
      // 1 日目・3 日目の内訳がまだないときは、2 日目とそれ以外で見せる
      const peak = V.days[1], rest = V.total - peak, max = Math.max(peak, rest);
      rows = [{ label: '2 日目', n: peak, w: peak / max * 100, peak: true }, { label: '1・3 日目', n: rest, w: rest / max * 100 }];
    }
    vz.innerHTML = `
      <p class="section-label"><span class="sl-seal" aria-hidden="true">客</span></p>
      <h3>3 日間の来場者</h3>
      <p class="vz-total"><span data-count>${fmt(V.total)}</span><small>人</small></p>
      <div class="vz-bars">${rows.map(r => `<div class="vz-row${r.peak ? ' is-peak' : ''}"><span>${r.label}</span><span class="vz-track"><span class="vz-fill" style="--w:${r.w.toFixed(1)}%"></span></span><span>${fmt(r.n)} 人</span></div>`).join('')}</div>
      <p class="vz-note">${known ? 'いちばん多かった日を緑で示しています。' : `2 日目だけで、全体の約 ${Math.round(V.days[1] / V.total * 100)}％ の方が来てくださいました。`}</p>`;
    // v79：チップの塔（1 枚 = 50 人）。画面に入ると、下から 1 枚ずつ積み上がる
    if (known) {      const PER = 50, COL = [['#2f6b3a', '#fffaf0'], ['#b5432f', '#fffaf0'], ['#b08a4a', '#fffaf0']];      const tower = (n, i) => { const cnt = Math.round(n / PER); let h = ''; for (let c = 0; c < cnt; c++) h += `<span class="vt-chip" style="--z:${c * 7}px;--d:${(c * 0.045).toFixed(3)}s;--c:${COL[i][0]};--s:${COL[i][1]}"><i></i><i></i><i></i><b></b></span>`; return `<div class="vt-col"><div class="vt-stage"><div class="vt-stack">${h}</div></div><p><b>${fmt(n)}</b> 人<small>${i + 1} 日目・${cnt} 枚</small></p></div>`; };      vz.insertAdjacentHTML('beforeend', `<div class="vt-towers" aria-hidden="true">${V.days.map(tower).join('')}</div><p class="vz-note">チップ 1 枚 = 50 人で積むと、こうなります。</p>`);    }
    if (reduce || !('IntersectionObserver' in window)) vz.classList.add('is-in');
    else new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting) { vz.classList.add('is-in'); io.disconnect(); } }), { threshold: 0.4 }).observe(vz);
  }

  /* ---- ⑦ 手ざわり：カードのふちが光る・写真が少し傾く（マウスのときだけ） ---- */
  if (!fine || reduce) return;
  const SPOT = '.service-card, .dg-promo, .contest, .diary-item, .fx-rule, .number, .value, .en-contests article, .event-item';
  document.querySelectorAll(SPOT).forEach(el => {
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.classList.add('has-spot');
    el.insertAdjacentHTML('afterbegin', '<span class="spot" aria-hidden="true"></span>');
  });
  document.addEventListener('pointermove', e => {
    const el = e.target.closest && e.target.closest('.has-spot');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
  document.querySelectorAll('.gallery-item, .fx-photos figure, .fx-record-photo, .about-image').forEach(el => {
    el.classList.add('tilt');
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
})();

/* ---- トップ：右はしの「いまどこ？」の点 ---- */
(function() {
  if (!document.querySelector('.hero')) return;
  const secs = [...document.querySelectorAll('main section, body > section, .hero-sticky-wrap ~ section')]
    .filter((s, i, a) => a.indexOf(s) === i && s.querySelector(':scope .section-label') && !s.closest('.hero'));
  if (secs.length < 3) return;
  const nav = document.createElement('ul');
  nav.className = 'chapters is-hidden'; nav.setAttribute('aria-label', 'このページの目次');
  secs.forEach((s, i) => {
    if (!s.id) s.id = 'sec-' + (i + 1);
    const label = s.querySelector('.section-label').textContent.trim();
    nav.insertAdjacentHTML('beforeend', `<li><a href="#${s.id}"><span>${label}</span><i></i></a></li>`);
  });
  document.body.appendChild(nav);
  const links = [...nav.querySelectorAll('a')];
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const i = secs.indexOf(e.target);
    links.forEach((a, j) => a.classList.toggle('is-on', i === j));
  }), { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(s => io.observe(s));
  // ヒーローの間とフッター付近では隠す
  const onScroll = () => {
    const first = secs[0].getBoundingClientRect().top, last = secs[secs.length - 1].getBoundingClientRect().bottom;
    nav.classList.toggle('is-hidden', first > innerHeight * 0.6 || last < innerHeight * 0.3);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  // 点を押したら、幕を出さずにその場所へ
  nav.addEventListener('click', e => { e.stopPropagation(); }, true);
})();

/* ================================================================
   v13 — カウントダウン・伸びる年表・雑誌のような写真・次のページへ
   ================================================================ */
(function() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const page = location.pathname.split('/').pop() || 'index.html';

  /* ---- 文化祭までのカウントダウン ---- */
  const cd = document.querySelector('[data-countdown]');
  if (cd) {
    const target = new Date(cd.dataset.countdown).getTime();
    const en = document.documentElement.lang === 'en';
    const L = en
      ? { u: ['days', 'hours', 'min', 'sec'], foot: 'Until opening day, May 1, 2027 (dates are provisional)', more: 'About the exhibition →' }
      : { u: ['日', '時間', '分', '秒'], foot: '2027 年 5 月 1 日の開幕日まで（日程は予定です）', more: '展示の内容を見る →' };
    cd.innerHTML = `
      <div class="cd-head"><p>開幕まで</p><h2>${cd.dataset.title}</h2></div>
      <div class="cd-digits" role="timer" aria-live="off">
        <div class="cd-unit"><b data-u="d">0</b><small>${L.u[0]}</small></div>
        <div class="cd-unit"><b data-u="h">00</b><small>${L.u[1]}</small></div>
        <div class="cd-unit"><b data-u="m">00</b><small>${L.u[2]}</small></div>
        <div class="cd-unit"><b data-u="s">00</b><small>${L.u[3]}</small></div>
      </div>
      <div class="cd-foot"><span>${L.foot}</span><a href="${cd.dataset.href}">${L.more}</a></div>`;
    const els = Object.fromEntries([...cd.querySelectorAll('[data-u]')].map(b => [b.dataset.u, b]));
    const pad = n => String(n).padStart(2, '0');
    let timer;
    const tick = () => {
      const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      const v = { d: String(Math.floor(s / 86400)), h: pad(Math.floor(s % 86400 / 3600)), m: pad(Math.floor(s % 3600 / 60)), s: pad(s % 60) };
      for (const k in v) if (els[k].textContent !== v[k]) {
        els[k].textContent = v[k];
        if (!reduce) { els[k].classList.remove('tick'); void els[k].offsetWidth; els[k].classList.add('tick'); }
      }
      if (s === 0) { cd.querySelector('.cd-head p').textContent = 'Now'; clearInterval(timer); }
    };
    tick();
    timer = setInterval(tick, 1000);
    // 同じ予定の「あと○日」は、カウントダウンと重なるので消す
    const day = cd.dataset.countdown.slice(0, 10).replace(/-/g, '.');
    const dedupe = () => document.querySelectorAll('.event-row:not(.is-past)').forEach(row => {
      if (row.querySelector('.event-when') && row.querySelector('.event-when').textContent.includes(day)) row.querySelectorAll('.event-countdown:not(.is-now)').forEach(b => b.remove());
    });
    dedupe();
    document.addEventListener('azakei:rerender', dedupe);   // 部員の投稿で日程を描き直したときも
    cd.setAttribute('aria-label', en ? `${els.d.textContent} days until ${cd.dataset.title}` : `${cd.dataset.title}まで、あと ${els.d.textContent} 日`);
  }

  /* ---- 年表：スクロールに合わせて金の線が伸びる ---- */
  const tl = document.querySelector('.timeline-wrap');
  if (tl) {
    const fill = document.createElement('span');
    fill.className = 'tl-fill'; fill.setAttribute('aria-hidden', 'true');
    tl.appendChild(fill);
    const update = () => {
      if (!fill.isConnected) tl.appendChild(fill);   // 日程を描き直すと消えるので、付けなおす
      const r = tl.getBoundingClientRect();
      const line = reduce ? r.height : Math.max(0, Math.min(r.height, innerHeight * 0.6 - r.top));
      fill.style.setProperty('--tl', line + 'px');
      tl.querySelectorAll('.event-row').forEach(row => row.classList.toggle('is-lit', row.getBoundingClientRect().top - r.top + 40 <= line));
    };
    addEventListener('scroll', update, { passive: true });
    update();
    document.addEventListener('azakei:rerender', update);
  }

  /* ---- 活動風景：雑誌のような並び ---- */
  if (page === 'activities.html') document.querySelectorAll('.gallery').forEach(g => g.classList.add('is-mag'));

  /* ---- 各ページの最後：写真つきで次のページへ ---- */
  const ORDER = [
    ['about.html', '麻経とは', 'AZAKEI の成り立ちと、これから。', 'members.jpg'],
    ['report.html', '2026 年の活動報告', '1 年を 1 ページに。', 'photos/room-diagnosis.jpg'],
    ['azakei.html', 'AZAKEI として', '合言葉と、大切にしていること。', 'photos/board-special.jpg'],
    ['festival.html', '文化祭「麻布経済展」', '経済とエンタメが交差する、体験型展示。', 'photos/hallway-wave.jpg'],
    ['contests.html', '各種コンテスト', '学校の外で、自分たちの力を試す。', 'photos/star-bills.jpg'],
    ['activities.html', '活動風景・日常', 'ミーティングから放課後まで。', 'photos/setup.jpg'],
    ['events.html', '日程・イベント', 'これからの予定と、これまでの歩み。', 'photos/balloons.jpg'],
    ['quiz.html', '億万長者クイズ', 'チップを賭けて、億万長者を目指せ。', 'photos/board-millionaire.jpg'],
    ['sim.html', '経済ラボ', 'シミュレーターとゲームで、経済を手で動かす。', 'photos/board-special.jpg'],
    ['diagnosis.html', 'エコノミスト診断', 'YES / NO で、あなたの投資家タイプがわかる。', 'photos/room-diagnosis.jpg'],
    ['glossary.html', '経済用語ミニ辞典', '経済の言葉を、やさしく。', 'photos/rules-posters.jpg'],
    ['vote.html', '文化祭投票', '次はどんな展示が見たい？', 'photos/hallway-game.jpg'],
    ['sponsor.html', '協賛のご案内', '企業・団体の皆さまへ。', 'photos/room-paper.jpg'],
    ['contact.html', 'お問い合わせ', 'フォーム、または Instagram の DM から。', 'photos/star-door.jpg']
  ];
  const i = ORDER.findIndex(o => o[0] === page);
  const foot = document.querySelector('.wave-band.is-footer') || document.getElementById('site-footer');
  if (i >= 0 && foot) {
    const [href, ja, desc, img] = ORDER[(i + 1) % ORDER.length];
    foot.insertAdjacentHTML('beforebegin', `
      <a class="next-page" href="${href}">
        <img src="${img}" alt="" loading="lazy" decoding="async">
        <div class="container">
          <small>次のページ</small>
          <b>${ja}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M3 12h17M14 5l7 7-7 7"/></svg></b>
          <span class="np-desc">${desc}</span>
        </div>
      </a>`);
  }
})();

/* ---- v14：縦書きの合言葉を、一文字ずつ ---- */
(function() {
  const box = document.querySelector('[data-motto]');
  if (!box) return;
  const sec = box.closest('.motto');
  const text = box.querySelector('.motto-text');
  text.setAttribute('aria-label', text.textContent);
  let i = 0;
  text.querySelectorAll(':scope > span').forEach(line => {
    line.setAttribute('aria-hidden', 'true');
    line.innerHTML = [...line.textContent].map(c => `<span class="mc" style="--i:${i++}">${c}</span>`).join('');
  });
  if (!('IntersectionObserver' in window)) { sec.classList.add('is-in'); return; }
  new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting) { sec.classList.add('is-in'); io.disconnect(); } }), { threshold: 0.35 }).observe(sec);
})();

/* ---- オフライン対応（ホーム画面に追加したとき用） ---- */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
}

/* ---- v16：文化祭「3 日間の物語」 ---- */
(function() {
  const grid = document.querySelector('[data-story]');
  if (!grid) return;
  const imgs = [...grid.querySelectorAll('.story-media img')];
  const steps = [...grid.querySelectorAll('.story-steps li')];
  const count = grid.querySelector('.story-count b');
  // 次の写真を先に読みこんでおく
  imgs.forEach(i => { i.loading = 'eager'; });
  let cur = 0;
  const set = n => {
    if (n === cur || n < 0) return;
    cur = n;
    imgs.forEach((im, i) => im.classList.toggle('is-on', i === n));
    steps.forEach((s, i) => s.classList.toggle('is-on', i === n));
    if (count) count.textContent = String(n + 1).padStart(2, '0');
  };
  if (!('IntersectionObserver' in window)) { steps.forEach(s => s.classList.add('is-on')); return; }
  // スマホは写真が上に留まるので、画面の下のほうに来た場面を「いま」にする
  const narrow = matchMedia('(max-width: 860px)').matches;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) set(steps.indexOf(e.target)); }), { rootMargin: narrow ? '-72% 0px -22% 0px' : '-45% 0px -45% 0px' });
  steps.forEach(s => io.observe(s));
})();

/* ---- v17：投票「いまの結果」カード（円グラフと 1 位） ---- */
(function() {
  const box = document.querySelector('[data-vote-summary]');
  if (!box) return;
  const COLORS = ['#c8a96e', '#3c8a37', '#7d6131', '#6fae5f', '#e3c98f', '#2c5a37', '#a8875a'];
  document.addEventListener('azakei:votes', e => {
    const { total, mine, items } = e.detail;
    if (!total) { box.hidden = true; return; }
    const sorted = items.slice().sort((a, b) => b.n - a.n);
    const top = sorted[0];
    const ties = sorted.filter(x => x.n === top.n);
    const R = 52, C = 2 * Math.PI * R;
    let off = 0;
    const arcs = items.map((it, i) => {
      if (!it.n) return '';
      const len = it.n / total * C;
      const s = `<circle r="${R}" cx="60" cy="60" fill="none" stroke="${COLORS[i % COLORS.length]}" stroke-width="16" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 60 60)"><title>${it.label} ${it.n} 票</title></circle>`;
      off += len;
      return s;
    }).join('');
    const pct = n => Math.round(n / total * 100);
    box.innerHTML = `
      <svg class="vs-ring" viewBox="0 0 120 120" role="img" aria-label="投票の割合">${arcs}<text x="60" y="58" text-anchor="middle" class="vs-ring-n">${total}</text><text x="60" y="76" text-anchor="middle" class="vs-ring-u">票</text></svg>
      <div class="vs-main">
        <p class="vs-kicker"><span class="vs-live"></span>いまの 1 位</p>
        <p class="vs-top">${ties.length > 1 ? ties.map(t => t.label).join(' と ') + '<small>が同票</small>' : top.label}<b>${pct(top.n)}<small>%</small></b></p>
        <ul class="vs-legend">${items.map((it, i) => `<li${it.key === mine ? ' class="is-mine"' : ''}><i style="background:${COLORS[i % COLORS.length]}"></i>${it.label}<span>${pct(it.n)}%</span></li>`).join('')}</ul>
      </div>`;
    box.hidden = false;
  });
})();

/* ---- v17：トップへ戻るボタンに、読んだ量の金の輪 ---- */
(function() {
  const btn = document.querySelector('.to-top');
  if (!btn || btn.querySelector('.tt-ring')) return;
  btn.insertAdjacentHTML('afterbegin', '<svg class="tt-ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" pathLength="100"/></svg>');
  const ring = btn.querySelector('.tt-ring circle');
  const upd = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    ring.style.strokeDashoffset = String(100 - (h > 0 ? Math.min(100, scrollY / h * 100) : 0));
  };
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
})();

/* ---- v18：コンテスト「取り組み」を流れ図に、「身につく力」をタグに ---- */
(function() {
  document.querySelectorAll('.contest').forEach(c => { const n = c.querySelector('.contest-num'); if (n) c.dataset.num = n.textContent.trim().slice(0, 2); });
  document.querySelectorAll('.contest dl').forEach(dl => {
    [...dl.querySelectorAll('dt')].forEach(dt => {
      const dd = dt.nextElementSibling;
      if (!dd || dd.tagName !== 'DD' || dd.dataset.done) return;
      const label = dt.textContent.trim();
      const text = dd.textContent.trim();
      if (label === '取り組み' && text.includes('→')) {
        const steps = text.split('→').map(s => s.trim()).filter(Boolean);
        dd.setAttribute('aria-label', text);
        dd.innerHTML = `<ol class="ct-flow">${steps.map((s, i) => `<li style="--i:${i}"><span>${String(i + 1).padStart(2, '0')}</span>${s}</li>`).join('')}</ol>`;
      } else if (label === '身につく力' && text.includes('、')) {
        dd.innerHTML = `<ul class="ct-skills">${text.split('、').map(s => `<li>${s.trim()}</li>`).join('')}</ul>`;
      }
      dd.dataset.done = '1';
    });
  });
})();

/* ---- v19：スマホ用クイックドック（画面の下。下へスクロール中は隠れ、上へ戻すと出る） ---- */
(function() {
  if (document.documentElement.lang === 'en' || !document.getElementById('site-footer')) return;
  const here = location.pathname.split('/').pop() || 'index.html';
  const I = window.AZAKEI_ICONS || {};
  const items = [
    ['index.html', 'ホーム', I['index.html']],
    ['quiz.html', 'クイズ', I['quiz.html']],
    ['diagnosis.html', '診断', I['diagnosis.html']],
    ['vote.html', '投票', I['vote.html']]
  ];
  const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d || ''}"/></svg>`;
  const dock = document.createElement('div');   // nav 要素だとサイト全体の nav の見た目が付いてしまうので div に
  dock.className = 'dock'; dock.setAttribute('role', 'navigation'); dock.setAttribute('aria-label', 'よく使うページ');
  dock.innerHTML = items.map(([href, label, d]) => `<a href="${href}"${href === here ? ' aria-current="page" class="is-here"' : ''}>${ico(d)}<span>${label}</span></a>`).join('') +
    `<button type="button" class="dock-menu" aria-label="サイトの目次を開く">${ico('M4 7h16M4 12h16M4 17h10')}<span>目次</span></button>`;
  document.body.appendChild(dock);
  document.body.classList.add('has-dock');
  dock.querySelector('.dock-menu').addEventListener('click', () => { const h = document.getElementById('hamburger') || document.querySelector('.hamburger'); if (h) h.click(); });
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY, down = y > lastY + 6, up = y < lastY - 6;
    if (down && y > 160) dock.classList.add('is-hidden');
    else if (up || y < 40) dock.classList.remove('is-hidden');
    if (Math.abs(y - lastY) > 6) lastY = y;
    // ページの最後まで来たら出す（フッターのリンクと重ならないよう、少し透明に）
    if (innerHeight + y >= document.documentElement.scrollHeight - 4) dock.classList.remove('is-hidden');
  }, { passive: true });
})();

} catch (e) { console.error('[site.js / v12]', e); }

/* ######## ▼ 文字の大きさの切りかえ（フッター） ######## */
try {
(function() {
  const html = document.documentElement;
  const sync = () => document.querySelectorAll(".fs-switch button[data-fs]").forEach(b => b.setAttribute("aria-pressed", String((html.dataset.fs || "") === b.dataset.fs)));
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest(".fs-switch button[data-fs]");
    if (!b) return;
    if (b.dataset.fs) html.dataset.fs = b.dataset.fs; else delete html.dataset.fs;
    try { if (b.dataset.fs) localStorage.setItem("azakei-fs", b.dataset.fs); else localStorage.removeItem("azakei-fs"); } catch (err) {}
    sync();
    dispatchEvent(new Event("resize"));
  });
  sync();
})();
} catch (e) { console.error("[site.js / fs]", e); }

/* ######## ▼ v34：サイト探検スタンプ・おかえりなさい・お知らせの NEW・最終更新日 ########
   ・見たページは、その人のブラウザの中（localStorage）にだけ記録。AZAKEI には送られない */
try {
(function() {
  const page = location.pathname.split('/').pop() || 'index.html';
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  /* ---- ① サイト探検スタンプ（フッター） ---- */
  const STAMPS = [
    ['index.html', 'ホーム'], ['about.html', '麻経とは'], ['azakei.html', 'AZAKEI として'], ['festival.html', '文化祭'],
    ['contests.html', 'コンテスト'], ['activities.html', '活動風景'], ['events.html', '日程'], ['quiz.html', 'クイズ'],
    ['diagnosis.html', '診断'], ['sim.html', '経済ラボ'], ['glossary.html', '用語辞典'], ['vote.html', '投票'],
    ['sponsor.html', '協賛'], ['contact.html', 'お問い合わせ']
  ];
  const visited = new Set(get('azakei-visited', []));
  const firstTime = STAMPS.some(s => s[0] === page) && !visited.has(page);
  if (STAMPS.some(s => s[0] === page)) { visited.add(page); set('azakei-visited', [...visited]); }
  // 目次（☰）で、見たページに朱印の「済」
  document.querySelectorAll('.si-link').forEach(a => { if (visited.has(a.getAttribute('href'))) a.classList.add('is-visited'); });
  const box = document.querySelector('[data-explore]');
  if (box) {
    const n = STAMPS.filter(s => visited.has(s[0])).length, all = STAMPS.length, done = n === all;
    const next = STAMPS.find(s => !visited.has(s[0]));
    box.innerHTML = `
      <div class="ex-head">
        <p class="ex-title">サイト探検スタンプ <span class="nw"><b>${n}</b> / ${all}</span></p>
        <p class="ex-msg">${done ? '全ページ制覇！ 隅々まで見てくれて、ありがとうございます。' : `まだ見ていないページ：<a href="${next[0]}">${next[1]}</a>`}<a class="ex-my" href="mypage.html">わたしの記録をぜんぶ見る →</a></p>
      </div>
      <div class="ex-bar" aria-hidden="true"><i style="width:${n / all * 100}%"></i></div>
      <ul class="ex-stamps">${STAMPS.map(([href, ja]) => `<li class="${visited.has(href) ? 'is-got' : ''}${href === page && firstTime ? ' is-new' : ''}"><a href="${href}" title="${ja}${visited.has(href) ? '（見た）' : '（まだ）'}"><span aria-hidden="true">${visited.has(href) ? '経' : ''}</span><small>${ja}</small></a></li>`).join('')}</ul>`;
    if (done) box.classList.add('is-done');

    // バッジ：サイトのあちこちで遊ぶと集まる（記録はこのブラウザの中だけ）
    // 遊んでいる途中でも取れたか確かめられるように、毎回よみ直す関数にしておく
    const calcBadges = () => {
    const best = +(get('azakei_quiz_best', 0)) || 0;
    const wk = get('azakei_weekly', {});
    let voted = false, dg = false, glKnown = 0, simRun = false, tour = false, ozk = false, chart = false;
    let npBest = 0, fxM = false; try { npBest = +localStorage.getItem('azakei_np_best') || 0; fxM = !!localStorage.getItem('azakei_fx_master'); } catch (e) {}
    try { glKnown = JSON.parse(localStorage.getItem('azakei_gl_known') || '[]').length; simRun = !!localStorage.getItem('azakei_sim_run'); tour = !!localStorage.getItem('azakei_room_tour'); ozk = !!localStorage.getItem('azakei_ozk_master'); chart = !!localStorage.getItem('azakei_chart_reader'); } catch (e) {}
    try { voted = Object.keys(localStorage).some(k => k.startsWith('azakei_vote_')); dg = !!localStorage.getItem('azakei_dg_type'); } catch (e) {}
    return [
      ['探', '探検家', n >= 7, 'ページを 7 つ見る', next ? next[0] : 'index.html'],
      ['覇', '探検マスター', done, '14 ページすべてを見る', next ? next[0] : 'index.html'],
      ['初', '投資家デビュー', best > 0, 'クイズをチップを残してクリア', 'quiz.html'],
      ['億', '億万長者', best >= 40, 'クイズでチップ 40 枚以上', 'quiz.html'],
      ['伝', '伝説の億万長者', best >= 120, 'クイズでチップ 120 枚以上', 'quiz.html'],
      ['診', '自分を知る', dg, 'エコノミスト診断を最後まで', 'diagnosis.html'],
      ['票', '一票を投じる', voted, '文化祭投票に参加する', 'vote.html'],
      ['正', '今週の正解者', wk.lastOk !== undefined, '今週の 1 問に正解する', 'index.html#weekly'],
      ['連', '3 週連続', (wk.streak || 0) >= 3, '今週の 1 問に 3 週連続で正解', 'index.html#weekly'],
      ['辞', '用語ハンター', glKnown >= 30, '単語カードで 30 語覚える', 'glossary.html#glCards'],
      ['博', '経済博士', glKnown >= 150, '単語カードで 150 語覚える', 'glossary.html#glCards'],
      ['試', '未来をのぞく', simRun, 'シミュレーターで 10 年後へ', 'sim.html'],
      ['歩', '会場ツアー', tour, '3D の会場で、順路を最後まで', 'festival.html#room'],
      ['遣', 'やりくり名人', ozk, 'おこづかいチャレンジで「やりくり名人」', 'sim.html#okozukai'],
      ['読', 'チャート読み', chart, 'チャート予想で 7 回中 5 回以上当てる', 'sim.html#updown'],
      ['歴', '歴史通', npBest >= 8, '年表ゲームで 8 問連続正解', 'glossary.html#nenpyo'],
      ['為', '為替マスター', fxM, '両替所のチャレンジで 3 問全問正解', 'sim.html#fx'],
      ['勝', '先読みの名人', (+get('azakei_card_win', 0) || 0) > 0, '経済カード勝負で、相手に勝つ', 'quiz.html#cardgame'],
      ['字', 'クロスワード名人', (+get('azakei_cw_best', 0) || 0) > 0, '経済クロスワードを最後の問題までクリア', 'quiz.html#crossword'],
      ['貨', '世界のお金博士', get('azakei_coins', []).length >= 12, '世界のお金図鑑のコインを 12 枚あつめる', 'quiz.html#coins'],
      ['研', 'ラボ制覇', ['azakei_sim_run', 'azakei_chart_reader', 'azakei_ozk_master', 'azakei_fx_master', 'azakei_oku', 'azakei_budget', 'azakei_bungyo'].every(k => { try { return !!localStorage.getItem(k); } catch (e) { return false; } }) && get('azakei_shop', []).length >= 3, '経済ラボの 8 つの実験に「済」をそろえる', 'sim.html'],
      ['店', '店長', get('azakei_shop', []).length >= 3, 'お店の「店長ミッション」を 3 つクリア', 'sim.html#shop'],
      ['月', '夜の研究員', document.documentElement.dataset.theme === 'dark', 'ひみつのバッジ（ヒント：右上の月）', 'mypage.html'],
      ['豆', '豆知識はかせ', get('azakei_mame', []).length >= 12, 'ひみつのバッジ（ヒント：お札マン）', 'mypage.html'],
      ['識', '豆知識マスター', get('azakei_mame', []).length >= 24, 'ひみつのバッジ（ヒント：お札マンの話を、ぜんぶ）', 'mypage.html']
    ];
    };
    const BADGES = calcBadges();
    window.AZAKEI_BADGES = BADGES;
    window.AZAKEI_CALC_BADGES = calcBadges;

    // 新しいバッジを取ったら、画面のはしに「獲得！」の演出（はじめて記録する人には出さない）
    const SEEN = 'azakei_badges_seen';
    const seenNow = get(SEEN, null);
    if (!Array.isArray(seenNow)) set(SEEN, BADGES.filter(b => b[2]).map(b => b[1]));
    const queue = [];
    let showing = false;
    const showNext = () => {
      if (showing || !queue.length) return;
      showing = true;
      const [ico, name] = queue.shift();
      const all = calcBadges(), have = all.filter(b => b[2]).length;
      const t = document.createElement('a');
      t.className = 'bdg-toast';
      t.href = 'mypage.html';
      t.setAttribute('role', 'status');
      t.innerHTML = `<span class="bdg-medal" aria-hidden="true">${ico}</span><span class="bdg-txt"><small>バッジ獲得！</small><b>${name}</b><i>${have} / ${all.length} ・ わたしの記録で見る</i></span>${'<s></s>'.repeat(10)}`;
      document.body.appendChild(t);
      void t.offsetWidth; t.classList.add('is-in');
      setTimeout(() => { t.classList.remove('is-in'); t.classList.add('is-out'); setTimeout(() => { t.remove(); showing = false; showNext(); }, 450); }, 4600);
    };
    const checkBadges = () => {
      // 協賛のご案内・文化祭など「見てもらう」ページでは、バッジのお知らせを出さない（取ったバッジは、遊びのページで後から知らせる）
      if (box.hasAttribute('data-quiet')) return;
      const seen = get(SEEN, []);
      if (!Array.isArray(seen)) return;
      const fresh = calcBadges().filter(b => b[2] && !seen.includes(b[1]));
      if (!fresh.length) return;
      set(SEEN, seen.concat(fresh.map(b => b[1])));
      fresh.forEach(b => queue.push(b));
      showNext();
    };
    window.AZAKEI_CHECK_BADGES = checkBadges;
    setTimeout(checkBadges, 900);
    let ct;
    document.addEventListener('click', () => { clearTimeout(ct); ct = setTimeout(checkBadges, 700); }, true);
    const got = BADGES.filter(b => b[2]).length;
    box.insertAdjacentHTML('beforeend', `
      <div class="ex-badges">
        <p class="ex-title sm">バッジ <span class="nw"><b>${got}</b> / ${BADGES.length}</span></p>
        <ul>${BADGES.map(([ico, name, ok, how, href]) => `<li class="${ok ? 'is-got' : ''}"><a href="${href}" title="${ok ? name + '（獲得済み）' : 'とり方：' + how}"><span aria-hidden="true">${ok || !how.startsWith('ひみつ') ? ico : '？'}</span><b>${ok || !how.startsWith('ひみつ') ? name : '？？？'}</b><small>${ok ? '獲得！' : how}</small></a></li>`).join('')}</ul>
      </div>`);
    if (done) {
      const share = `AZAKEI のホームページを全ページ制覇！ バッジ ${got} / ${BADGES.length} #AZAKEI`;
      box.querySelector('.ex-msg').insertAdjacentHTML('beforeend', ` <a class="ex-share" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(share)}&url=${encodeURIComponent('https://azakeiten.github.io/')}" target="_blank" rel="noopener">X でシェア</a>`);
    }
  }

  /* ---- ② トップ：おかえりなさい ＋ 前回から増えたお知らせに NEW ---- */
  const prev = get('azakei-last-visit', 0);
  const welcome = document.querySelector('[data-welcome]');
  if (page === 'index.html') set('azakei-last-visit', Date.now());
  const weekly = get('azakei_weekly', {});
  const jst = new Date(Date.now() + 9 * 3600e3);
  const weekNo = Math.floor((Math.floor(Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate()) / 864e5) - 4) / 7);
  const fmt = t => { const d = new Date(t + 9 * 3600e3); return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`; };

  function update() {
    // お知らせ：前回の訪問より新しいものに NEW
    let fresh = 0, latest = 0;
    document.querySelectorAll('.news-list li[data-at]').forEach(li => {
      const at = +li.dataset.at;
      latest = Math.max(latest, at);
      if (prev && at > prev) { fresh++; li.classList.add('is-fresh'); }
    });
    // 最終更新日
    if (latest) document.querySelectorAll('[data-last-updated]').forEach(el => {
      const d = new Date(latest + 9 * 3600e3);
      el.textContent = `最終更新 ${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, '0')}.${String(d.getUTCDate()).padStart(2, '0')}`;
      el.hidden = false;
    });
    if (!welcome || !prev) return;
    const items = [];
    // つづきから：前に最後に見ていたページ（やコーナー）へ
    const lp = get('azakei_last_place', null);
    if (lp && lp.href && lp.title && Date.now() - (lp.at || 0) < 30 * 864e5) items.push(`<a class="wb-cont" href="${lp.href}"><span>つづきから</span>${String(lp.title).replace(/[<>&"]/g, '')}</a>`);
    const siteUp = window.AZAKEI && AZAKEI.siteUpdated ? Date.parse(AZAKEI.siteUpdated + 'T00:00:00+09:00') : 0;
    if (siteUp > prev) items.push(`<a href="about.html#updates">ホームページに、新しいところがあります</a>`);
    if (fresh) items.push(`<a href="#news">お知らせが <b>${fresh}</b> 件増えています</a>`);
    if (weekly.week === undefined) items.push(`<a href="#weekly">今週の 1 問に、挑戦してみませんか</a>`);
    else if (weekly.week !== weekNo) items.push(`<a href="#weekly">今週の 1 問が、新しくなっています</a>`);
    else if (weekly.lastOk === weekNo && weekly.streak > 1) items.push(`<a href="#weekly">今週の 1 問、<b>${weekly.streak}</b> 週連続正解中！</a>`);
    // 前に来たときから、新しく遊べるものがふえていたら（content.js の newPlay の日付で数える）
    const np = (window.AZAKEI && AZAKEI.newPlay || []).filter(n => Date.parse(n.date + 'T00:00:00+09:00') > prev).length;
    if (np) items.push(`<a href="taiken.html#newplay">前に来たときから、新しく遊べるものが <b>${np}</b> こふえています</a>`);
    // トロフィー棚：ためした遊びの数（あそび場と経済ラボ）
    const tried = new Set([].concat(get('azakei_play_tried', []) || [], get('azakei_lab_tried', []) || []).map(String)).size;
    if (tried) items.push(`<a href="mypage.html#trophy">トロフィー棚：111の遊びと実験のうち <b>${Math.min(111, tried)}</b> をためしました</a>`);
    // すき間ノート：実験で見つけた仕組みのすき間の数
    const sn = (get('azakei_sukima_note', []) || []).length;
    if (sn) items.push(`<a href="mypage.html#sukimanote">すき間ノート：見つけたすき間 <b>${sn}</b> 個</a>`);
    // まだためしていない、いちばん新しい遊び
    const triedSet = new Set([].concat(get('azakei_play_tried', []) || [], get('azakei_lab_tried', []) || []).map(String));
    const fresh1 = (window.AZAKEI && AZAKEI.newPlay || []).filter(n => /#/.test(n.href) && !triedSet.has('#' + n.href.split('#')[1])).sort((x, y) => (y.date > x.date) - (y.date < x.date))[0];
    if (fresh1) items.push(`<a href="${fresh1.href}">まだの新作：<b>${String(fresh1.title).replace(/[<>&"]/g, '')}</b></a>`);
    // 12 月と 1 月は、マイページの「2026 年、あなたと麻経。」（ふりかえり）へ
    if (tried && (jst.getUTCMonth() === 11 || jst.getUTCMonth() === 0)) items.push(`<a href="mypage.html#furikaeri">あなたの 1 年の<b>ふりかえり</b>が、できています</a>`);
    if (window.AZAKEI_BADGES) items.push(`<a href="mypage.html">わたしの記録：バッジ <b>${AZAKEI_BADGES.filter(b => b[2]).length}</b> / ${AZAKEI_BADGES.length}</a>`);
    welcome.innerHTML = `<div class="container">${window.AZAKEI_OSATSU ? AZAKEI_OSATSU(`おかえりなさい！ 前回は ${fmt(prev)} に来てくれたね。また会えてうれしいよ。`, 'happy') : `<p class="wb-hello"><span class="wb-seal" aria-hidden="true">経</span>おかえりなさい。<small>前回は ${fmt(prev)} に来てくれました。</small></p>`}${items.length ? `<ul class="wb-list">${items.map(i => `<li>${i}</li>`).join('')}</ul>` : ''}</div>`;
    welcome.hidden = false;
  }
  update();
  document.addEventListener('azakei:rerender', update);
  // 更新履歴：前にトップへ来た日より新しい日付に NEW
  if (prev) document.querySelectorAll('.clog > li > time[datetime]').forEach(t => { if (Date.parse(t.getAttribute('datetime') + 'T00:00:00+09:00') > prev) t.parentElement.classList.add('is-new'); });
})();
} catch (e) { console.error('[site.js / v34]', e); }

/* ######## ▼ v39：下層ページの見出しに「知る・挑む・参加する」のタグ ######## */
try {
(function() {
  const page = location.pathname.split('/').pop() || 'index.html';
  const CAT = {
    know: ['about.html', 'report.html', 'azakei.html', 'festival.html', 'junbi.html', 'activities.html', 'glossary.html'],
    challenge: ['contests.html', 'events.html'],
    join: ['diagnosis.html', 'quiz.html', 'sim.html', 'renshu.html', 'sekkeishitsu.html', 'vote.html', 'sponsor.html', 'contact.html']
  };
  const JA = { know: '知る', challenge: '挑む', join: '参加する' };
  const key = Object.keys(CAT).find(k => CAT[k].includes(page));
  const label = document.querySelector('.page-hero .section-label');
  if (!key || !label) return;
  label.insertAdjacentHTML('afterbegin', `<span class="ph-cat is-${key}">${JA[key]}</span>`);
})();
} catch (e) { console.error('[site.js / v39]', e); }

/* ######## ▼ v44：上のメニューの「開くページ一覧」（クリック・キーボードでも開ける） ######## */
try {
(function() {
  const dds = [...document.querySelectorAll('.nav-dd')];
  if (!dds.length) return;
  const close = (except) => dds.forEach(d => { if (d !== except) { d.classList.remove('is-open'); d.querySelector('.nav-dd-btn').setAttribute('aria-expanded', 'false'); } });
  dds.forEach(d => {
    const btn = d.querySelector('.nav-dd-btn');
    btn.addEventListener('click', () => {
      const open = !d.classList.contains('is-open');
      close(d);
      d.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    d.addEventListener('mouseleave', () => { d.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('click', e => { if (!e.target.closest('.nav-dd')) close(); });
})();
} catch (e) { console.error('[site.js / v44]', e); }

/* ######## ▼ v110：画面の近くに来てから、背景の写真を読みこむ（data-img） ######## */
(function() {
  const els = document.querySelectorAll('[data-img]');
  if (!els.length) return;
  const set = el => el.style.setProperty('--img', `url('${el.dataset.img}')`);
  if (!('IntersectionObserver' in window)) return els.forEach(set);
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { set(e.target); io.unobserve(e.target); } }), { rootMargin: '500px 0px' });
  els.forEach(el => io.observe(el));
})();

/* ######## ▼ v111：動きの切りかえ（フッター「動き：ふつう／少なめ」） ######## */
try {
(function() {
  const html = document.documentElement;
  const sync = () => document.querySelectorAll('.motion-switch button').forEach(b => b.setAttribute('aria-pressed', String(html.classList.contains('is-lite') === (b.dataset.motion === 'lite'))));
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.motion-switch button');
    if (!b) return;
    html.classList.toggle('is-lite', b.dataset.motion === 'lite');
    try { localStorage.setItem('azakei-motion', b.dataset.motion); } catch (err) {}
    sync();
  });
  sync();
})();
} catch (e) { console.error('[site.js / motion]', e); }

/* ######## ▼ v117：経済ラボのメニューに、クリアした実験は「済」の朱印 ######## */
try {
(function() {
  const board = document.querySelector('[data-lab-board]');
  if (!board) return;
  const has = k => { try { const v = localStorage.getItem(k); return v !== null && v !== '[]' && v !== '0'; } catch (e) { return false; } };
  const shopN = () => { try { return JSON.parse(localStorage.getItem('azakei_shop') || '[]').length; } catch (e) { return 0; } };
  const DONE = { '#sim-main': () => has('azakei_sim_run'), '#updown': () => has('azakei_chart_reader'), '#okozukai': () => has('azakei_ozk_master'), '#fx': () => has('azakei_fx_master'), '#oku': () => has('azakei_oku'), '#budget': () => has('azakei_budget'), '#shop': () => shopN() >= 3, '#bungyo': () => has('azakei_bungyo'), '#ginko': () => has('azakei_ginko'), '#nesage': () => has('azakei_nesage') };
  const mark = () => board.querySelectorAll('a').forEach(a => { const f = DONE[a.getAttribute('href')]; if (f && f() && !a.querySelector('.lb-done')) a.insertAdjacentHTML('beforeend', '<span class="lb-done" title="クリアずみ">済</span>'); });
  mark();
  document.addEventListener('click', () => { setTimeout(mark, 800); setTimeout(mark, 2600); }, true);
})();
} catch (e) { console.error('[site.js / v117]', e); }

/* ######## ▼ v119：#ページ内リンクで開いたとき、あとから上の中身（ランキングなど）が増えても、目的の場所にきちんと着く ######## */
try {
(function() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id || !/^[\w-]+$/.test(id)) return;
  let touched = false;
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(ev => addEventListener(ev, () => { touched = true; }, { once: true, passive: true }));
  const fix = () => {
    const el = document.getElementById(id);
    if (!el || touched || !el.getClientRects().length) return;
    // あそび場で遊んでいるときは、上の帯の分もあける
    const bar = el.classList.contains('asb-game') && document.querySelector('.asb-bar');
    const off = bar ? (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64) + bar.offsetHeight : 80;
    const top = el.getBoundingClientRect().top;
    if (Math.abs(top - off) > 40) scrollTo({ top: scrollY + top - off, behavior: 'instant' });
    // 着いた場所のフェードインは待たせずに、すぐ見せる
    document.querySelectorAll('.reveal:not(.visible)').forEach(r => { const b = r.getBoundingClientRect(); if (b.top < innerHeight && b.bottom > 0) { r.style.transition = 'none'; r.classList.add('visible'); requestAnimationFrame(() => { r.style.transition = ''; }); } });
  };
  [400, 1200, 2500].forEach(t => setTimeout(fix, t));
})();
} catch (e) { console.error('[site.js / v119]', e); }

/* ######## ▼ v120：トップ「あなたに合わせた、入口。」— スマホではタブで切りかえて、短く ######## */
try {
(function() {
  const grid = document.querySelector('.aud-grid');
  if (!grid) return;
  const cards = [...grid.querySelectorAll('.aud-card')];
  const SHORT = { 生: '生徒', 家: '保護者', 教: '先生', 社: '企業・取材' };
  const label = c => SHORT[c.querySelector('.aud-seal').textContent] || c.querySelector('.aud-who').textContent.slice(1);
  const tabs = document.createElement('div');
  tabs.className = 'aud-tabs';
  tabs.setAttribute('role', 'tablist');
  tabs.innerHTML = cards.map((c, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-i="${i}"><span aria-hidden="true">${c.querySelector('.aud-seal').textContent}</span>${label(c)}</button>`).join('');
  grid.before(tabs);
  const pick = i => {
    cards.forEach((c, j) => c.classList.toggle('is-pick', j === i));
    tabs.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-selected', j === i));
  };
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i); });
  pick(0);
})();
} catch (e) { console.error('[site.js / v120]', e); }

/* ######## ▼ v122：スマホでは、横に並ぶ説明をタブで切りかえる（data-mtabs。見出しは中の h3） ######## */
try {
(function() {
  document.querySelectorAll('[data-mtabs]').forEach(box => {
    const items = [...box.children];
    if (items.length < 2) return;
    const bar = document.createElement('div');
    bar.className = 'mtabs';
    bar.setAttribute('role', 'tablist');
    bar.innerHTML = items.map((it, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-i="${i}">${it.dataset.tab || (it.querySelector('h3, h2') || it).textContent.trim().slice(0, 14)}</button>`).join('');
    box.before(bar);
    const pick = i => { items.forEach((it, j) => it.classList.toggle('is-pick', j === i)); bar.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-selected', j === i)); items[i].querySelectorAll('.reveal:not(.visible)').forEach(r => r.classList.add('visible')); if (items[i].classList.contains('reveal')) items[i].classList.add('visible'); };
    bar.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i); });
    box.classList.add('has-mtabs');
    // 「#business」のようなリンク（ページ内・ほかのページから）でも、そのタブを開く
    const byId = id => items.findIndex(it => it.id && it.id === id);
    document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || !matchMedia('(max-width: 560px)').matches) return; const i = byId(a.getAttribute('href').slice(1)); if (i >= 0) { e.preventDefault(); pick(i); history.replaceState(null, '', a.getAttribute('href')); scrollTo({ top: bar.getBoundingClientRect().top + scrollY - 80, behavior: 'smooth' }); } }, true);
    const h = byId(decodeURIComponent(location.hash.slice(1)));
    pick(h >= 0 ? h : 0);
  });
})();
} catch (e) { console.error('[site.js / v122]', e); }

/* ######## ▼ v123：更新履歴は、新しい 3 日分だけ見せて、残りは「すべて見る」で開く ######## */
try {
(function() {
  const log = document.querySelector('.clog');
  if (!log) return;
  const items = [...log.children];
  if (items.length <= 3) return;
  const total = items.reduce((n, li) => n + li.querySelectorAll('ul > li').length, 0);
  log.classList.add('is-folded');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'clog-more';
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = `過去の更新をすべて見る<small>${items.length} 日分・${total} 件</small>`;
  log.after(btn);
  btn.addEventListener('click', () => {
    const open = log.classList.toggle('is-folded') === false;
    btn.setAttribute('aria-expanded', open);
    btn.firstChild.textContent = open ? '新しい 3 日分だけにする' : '過去の更新をすべて見る';
    if (!open) log.scrollIntoView({ block: 'start' });
  });
})();
} catch (e) { console.error('[site.js / v123]', e); }

/* ######## ▼ v124：ページのいちばん下に「次に読む」と「ホームへ戻る」（目次の順で、となりのページへ） ######## */
try {
(function() {
  const pages = window.AZAKEI_PAGES || [];
  const page = location.pathname.split('/').pop() || 'index.html';
  const i = pages.findIndex(p => p.href === page);
  const foot = document.getElementById('site-footer');
  if (i < 0 || page === 'index.html' || !foot) return;
  const next = pages[(i + 1) % pages.length].href === 'index.html' ? pages[(i + 2) % pages.length] : pages[(i + 1) % pages.length];
  const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  // 写真つきの「Next page」（v13）がある時は、ここは「ホームへ戻る」だけにする（同じ案内を 2 回出さない）
  foot.insertAdjacentHTML('beforebegin', `<div class="pnext${document.querySelector('.next-page') ? ' is-home-only' : ''}" role="navigation" aria-label="ホームへ戻る"><div class="container">
    <a class="pnext-home" href="index.html">${ico('M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10')}<span>ホームへ戻る</span></a>
    ${document.querySelector('.next-page') ? '' : `<a class="pnext-go" href="${next.href}"><small>次に読む · ${next.group}</small><b>${ico(next.ico || '')}${next.ja}</b><span>${next.desc || ''}</span><i aria-hidden="true">→</i></a>`}
  </div></div>`);
})();
} catch (e) { console.error('[site.js / v124]', e); }

/* ######## ▼ v126：経済ラボ — スマホでは上のメニューで実験を切りかえる（1 つずつ表示して、ページを短く） ######## */
try {
(function() {
  const board = document.querySelector('[data-lab-board]');
  if (!board || !matchMedia('(max-width: 560px)').matches) return;
  const links = [...board.querySelectorAll('a[href^="#"]')];
  const secs = links.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
  if (secs.length < 3) return;
  document.body.classList.add('lab-tabs');
  secs.forEach((s, i) => {
    s.classList.add('lab-sec');
    const nx = secs[i + 1], nl = nx && links.find(a => a.getAttribute('href') === '#' + nx.id);
    s.querySelector('.container')?.insertAdjacentHTML('beforeend', `<div class="lab-foot">${nx ? `<a href="#${nx.id}" class="lab-next"><small>次の実験</small><b>${nl.querySelector('b').textContent}</b><i aria-hidden="true">→</i></a>` : ''}<a href="#lab-top" class="lab-up">実験のメニューへ ↑</a></div>`);
  });
  board.closest('section').id = board.closest('section').id || 'lab-top';
  const pick = (id, scroll) => {
    const s = secs.find(x => x.id === id) || secs[0];
    secs.forEach(x => x.classList.toggle('is-pick', x === s));
    links.forEach(a => a.classList.toggle('is-pick', a.getAttribute('href') === '#' + s.id));
    s.querySelectorAll('.reveal:not(.visible)').forEach(r => r.classList.add('visible'));
    if (scroll) scrollTo({ top: s.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' });
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href').slice(1);
    if (id === 'lab-top') { e.preventDefault(); scrollTo({ top: board.getBoundingClientRect().top + scrollY - 90, behavior: 'smooth' }); return; }
    if (!secs.some(x => x.id === id)) return;
    e.preventDefault();
    history.replaceState(null, '', '#' + id);
    pick(id, true);
  });
  pick(location.hash.slice(1), false);
})();
} catch (e) { console.error('[site.js / v126]', e); }

/* ######## ▼ v127：最後に見ていたページ（とコーナー）を覚えておく（トップの「つづきから」用・このブラウザの中だけ） ######## */
try {
(function() {
  const page = location.pathname.split('/').pop() || 'index.html';
  if (page === 'index.html' || /^(404|offline|admin)\.html$/.test(page)) return;
  const save = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const sec = id && document.getElementById(id);
    const h1 = (document.querySelector('.page-hero h1, h1') || {}).textContent || document.title;
    const sub = sec && sec.querySelector('h2') ? sec.querySelector('h2').textContent : '';
    const title = (h1.trim() + (sub ? '「' + sub.trim().replace(/[。、]$/, '') + '」' : '')).replace(/\s+/g, ' ').slice(0, 40);
    try { localStorage.setItem('azakei_last_place', JSON.stringify({ href: page + (sub ? '#' + id : ''), title, at: Date.now() })); } catch (e) {}
  };
  save();
  addEventListener('hashchange', save);
  addEventListener('pagehide', save);
})();
} catch (e) { console.error('[site.js / v127]', e); }

/* ######## ▼ v128：今日のミッション（日替わりの小さなお題。達成すると演出、連続日数も）— 記録はこのブラウザの中だけ ######## */
try {
(function() {
  const KEY = 'azakei_mission';
  const jget = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const len = k => { const v = jget(k, []); return Array.isArray(v) ? v.length : (+v || 0); };
  const labN = () => { const a = jget('azakei_lab_tried', []); return Array.isArray(a) ? a.length : 0; };
  // ためした遊び（あそび場と経済ラボ）
  const triedN = () => new Set([].concat(jget('azakei_play_tried', []) || [], jget('azakei_lab_tried', []) || []).map(String)).size;
  const num = k => +jget(k, 0) || 0;
  // [id, お題, どこで, 今の数を読む関数]
  const M = [
    ['gacha', 'ことばガチャで、新しい言葉に 1 つ出会う', 'glossary.html#gacha', () => len('azakei_gacha')],
    ['card', '単語カードで、言葉を 1 つ覚える', 'glossary.html#glCards', () => len('azakei_gl_known')],
    ['mame', 'お札マンを押して、豆知識を 1 つ聞く', 'glossary.html', () => len('azakei_mame')],
    ['coin', '世界のお金図鑑に、コインを 1 枚ふやす', 'quiz.html#coins', () => len('azakei_coins')],
    ['np', '年表ゲームで、自己ベストを 1 つ更新する', 'glossary.html#nenpyo', () => len('azakei_np_best')],
    ['lab', '経済ラボで、まだの実験を 1 つためす', 'sim.html', labN],
    ['shop', '模擬店の当日 3 時間で、自己ベストを更新する', 'sim.html#shop', () => num('azakei_shop_best')],
    ['try', 'まだ遊んでいない遊びを、1 つためす', 'quiz.html', triedN],
    ['quiz', '億万長者クイズで、自己ベストを更新する', 'quiz.html#quiz', () => num('azakei_quiz_best')],
    ['otsuri', 'おつりの達人で、自己ベストを更新する', 'quiz.html#otsuri', () => num('azakei_otsuri_best')],
    ['dbl', '複利の時計で、自己ベストを更新する', 'sim.html#double', () => num('azakei_dbl_best')],
    ['receipt', '税率レジ 45 秒で、自己ベストを更新する', 'sim.html#receipt', () => num('azakei_receipt_best')],
    ['fxg', '為替ニュース速報で、自己ベストを更新する', 'sim.html#fx', () => num('azakei_fx_best')],
    ['infl', '実質ジャッジで、自己ベストを更新する', 'sim.html#infl', () => num('azakei_infl_best')],
    ['bungyo', '文化祭の分担パズルで、★ を 1 つふやす', 'sim.html#bungyo', () => num('azakei_bungyo_total')],
  ];
  const jst = new Date(Date.now() + 9 * 3600e3);
  const day = Math.floor(Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate()) / 864e5);
  let s = jget(KEY, {});
  if (s.day !== day) {
    // 新しい日：お題を決めて、いまの数を「スタート」として覚える（ぜんぶ終わっているお題は飛ばす）
    let i = (day * 7 + 3) % M.length, tries = 0;
    while (tries++ < M.length && ((M[i][0] === 'lab' && labN() >= 30) || (M[i][0] === 'try' && triedN() >= 56) || (M[i][0] === 'bungyo' && num('azakei_bungyo_total') >= 12) || (M[i][0] === 'coin' && len('azakei_coins') >= 12) || (M[i][0] === 'gacha' && len('azakei_gacha') >= document.querySelectorAll('.gl-item').length && document.querySelectorAll('.gl-item').length > 0))) i = (i + 1) % M.length;
    const streak = s.done && s.day === day - 1 ? (s.streak || 0) : 0;
    const hist = (s.hist || (s.done ? [s.day] : [])).filter(d => d > day - 14);
    s = { day, id: M[i][0], base: M[i][3](), done: false, streak, hist };
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }
  const cur = M.find(m => m[0] === s.id) || M[0];
  // 今週（月〜日）のスタンプカード
  const mon = day - (day + 3) % 7;
  const week = () => `<ol class="ms-week" aria-label="今週のスタンプ">${[...'月火水木金土日'].map((w, k) => { const d = mon + k, on = (s.hist || []).includes(d); return `<li class="${on ? 'is-on' : ''}${d === day ? ' is-today' : ''}"><small>${w}</small><span>${on ? '済' : ''}</span></li>`; }).join('')}</ol>`;
  const weekN = () => (s.hist || []).filter(d => d >= mon).length;
  const render = () => {
    document.querySelectorAll('[data-mission]').forEach(el => {
      el.innerHTML = `<div class="ms${s.done ? ' is-done' : ''}"><span class="ms-seal" aria-hidden="true">${s.done ? '済' : '今'}</span>
        <div class="ms-body"><p class="ms-k">今日のミッション${s.streak ? `<em>${s.streak} 日連続</em>` : ''}</p><p class="ms-t">${cur[1]}</p></div>
        ${s.done ? '<span class="ms-ok">達成！</span>' : `<a class="ms-go" href="${cur[2]}">やってみる →</a>`}
        ${week()}</div>`;
    });
  };
  const check = () => {
    if (s.done) return;
    if (cur[3]() > s.base) {
      s.done = true; s.streak = (s.streak || 0) + 1; s.hist = [...(s.hist || []).filter(d => d !== day), day];
      try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
      render();
      const t = document.createElement('a');
      t.className = 'bdg-toast is-mission'; t.href = 'mypage.html'; t.setAttribute('role', 'status');
      t.innerHTML = `<span class="bdg-medal" aria-hidden="true">今</span><span class="bdg-txt"><small>今日のミッション達成！</small><b>${weekN() >= 7 ? '今週 7 日、ぜんぶ！' : s.streak + ' 日連続'}</b><i>${weekN() >= 7 ? 'スタンプカードが、満タンになりました' : 'あしたも、新しいお題が出ます'}</i></span>${'<s></s>'.repeat(10)}`;
      setTimeout(() => { document.body.appendChild(t); void t.offsetWidth; t.classList.add('is-in'); setTimeout(() => { t.classList.remove('is-in'); t.classList.add('is-out'); setTimeout(() => t.remove(), 450); }, 4200); }, 5200);
    }
  };
  render(); check();
  // 遊びによっては記録が少しあとに残る（ガチャは約 1 秒）ので、2 回たしかめる
  let ct, ct2; document.addEventListener('click', () => { clearTimeout(ct); clearTimeout(ct2); ct = setTimeout(check, 900); ct2 = setTimeout(check, 2200); }, true);
  document.addEventListener('input', () => { clearTimeout(ct); ct = setTimeout(check, 900); }, true);
})();
} catch (e) { console.error('[site.js / v128]', e); }

/* トップ：「家で回る麻布経済展」のスタンプの数を、帯の 5 つの点で見せる（rally.js と同じ記録を読む） */
(function() {
  const a = document.querySelector('[data-rally-mini]');
  if (!a) return;
  const has = k => { try { return localStorage.getItem(k) !== null; } catch (e) { return false; } };
  const ok = [has('azakei_room_tour'), has('azakei_quiz_best') || has('azakei_quiz_best_news') || has('azakei_quiz_best_time'), has('azakei_card_best'), has('azakei_cw_best'), has('azakei_dg_type')];
  const n = ok.filter(Boolean).length;
  a.querySelectorAll('.cz-dots i').forEach((d, i) => d.classList.toggle('is-on', ok[i]));
  if (n) a.querySelector('[data-rally-n]').textContent = n === 5 ? 'スタンプがそろいました。修了証をどうぞ' : `スタンプ ${n} / 5。あと ${5 - n} つで修了`;
  if (n === 5) a.classList.add('is-all');
})();

/* クイズのページ：上の「遊びの目次」に、このブラウザの自己ベストを出す */
(function() {
  const nav = document.querySelector('[data-gnav]');
  if (!nav) return;
  nav.querySelectorAll('small[data-k]').forEach(s => {
    let v = null;
    try { v = localStorage.getItem(s.dataset.k); } catch (e) {}
    if (v === null) return;
    let n = 0;
    if ('len' in s.dataset) { try { n = JSON.parse(v).length; } catch (e) { n = 0; } } else n = +v || 0;
    if (!n) return;
    s.textContent = `${n.toLocaleString()} ${s.dataset.u}`;
    s.closest('a').classList.add('has-rec');
  });
})();

/* 手書きの書体（Klee One）は、ページを開き終わってから読みこむ（最初の表示を軽く） */
(function() {
  const go = () => {
    if (document.querySelector('link[data-klee]')) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.dataset.klee = '';
    l.href = 'https://fonts.googleapis.com/css2?family=Klee+One:wght@400&display=swap';
    document.head.appendChild(l);
  };
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 1200));
  document.readyState === 'complete' ? later() : addEventListener('load', later, { once: true });
})();

/* 「1 分でわかる麻経」スライド：[data-deck] を押したとき・#deck で来たときだけ deck.js を読みこむ */
(function() {
  let loading = null;
  const V = '20261228a';
  const css = () => new Promise(ok => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'deck.css?v=' + V; l.onload = l.onerror = ok; document.head.appendChild(l); });
  const js = () => new Promise((ok, ng) => { const s = document.createElement('script'); s.src = 'deck.js?v=' + V; s.onload = ok; s.onerror = ng; document.body.appendChild(s); });
  const load = () => loading || (loading = Promise.all([css(), js()]).catch(e => { loading = null; throw e; }));
  const open = (start = 0, chara = false) => load().then(() => window.AZAKEI_DECK && window.AZAKEI_DECK.open(start, chara)).catch(() => {});
  document.addEventListener('click', e => { const b = e.target.closest('[data-deck]'); if (!b) return; e.preventDefault(); if (b.dataset.deck === 'open') load().then(() => window.AZAKEI_DECK && window.AZAKEI_DECK.show()).catch(() => {}); else open(0, b.dataset.deck === 'chara'); });
  // #deck で最初から、#deck-3 のように番号をつけると、その場面から
  const fromHash = () => { const m = location.hash.match(/^#deck(?:-(\d+))?$/); if (m) open(m[1] ? +m[1] - 1 : 0); };
  fromHash();
  addEventListener('hashchange', fromHash);
})();

/* 「お札マンと、このページを回る」：[data-tour] を押したときだけ tour.js を読みこむ
   トップ以外（クイズ・経済ラボ・用語辞典・麻布経済展）は、ページの見出しの下に入口を足す */
(function() {
  const page = location.pathname.split('/').pop();
  if (!['quiz.html', 'sim.html', 'glossary.html', 'festival.html'].includes(page)) return;
  const c = document.querySelector('.page-hero .container'); if (!c) return;
  const p = document.createElement('p'); p.className = 'tour-go is-ph';
  p.innerHTML = '<button type="button" data-tour><span class="tour-face" aria-hidden="true">案</span>案内つきで、このページを回る<span aria-hidden="true">→</span></button>';
  c.appendChild(p);
})();
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tour]'); if (!b) return;
  e.preventDefault();
  if (window.AZAKEI_TOUR) { window.AZAKEI_TOUR.start(); return; }
  const s = document.createElement('script'); s.src = 'tour.js?v=20261228a'; s.onload = () => window.AZAKEI_TOUR && window.AZAKEI_TOUR.start(); document.body.appendChild(s);
});

/* [data-until="YYYY-MM-DD"]：その日まで「あと ○ 日」を出す（過ぎたら出さない） */
(function() {
  const now = new Date(); now.setHours(0, 0, 0, 0);
  document.querySelectorAll('[data-until]').forEach(el => {
    const [y, m, d] = el.dataset.until.split('-').map(Number);
    const n = Math.round((new Date(y, m - 1, d) - now) / 864e5);
    if (!(n >= 0)) return;
    el.innerHTML = `${el.dataset.label || ''}<b>${n === 0 ? '今日' : 'あと ' + n + ' 日'}</b>`;
    el.hidden = false;
  });
})();

/* 見出しの大きな一字を、下へ進むと少しだけ沈ませる（--phs） */
(function() {
  const ph = document.querySelector('.page-hero[data-bg]');
  if (!ph || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let wait = false;
  const tick = () => { wait = false; const y = scrollY; if (y > innerHeight * 1.2) return; ph.style.setProperty('--phs', Math.round(y * 0.22)); };
  addEventListener('scroll', () => { if (!wait) { wait = true; requestAnimationFrame(tick); } }, { passive: true });
})();

/* ######## ▼ v291：「このページの中身」などのページ内リンクを押したとき、目的の場所にきちんと着く ########
   なめらかに流れているあいだに、とちゅうの体験（近づくと読みこむもの）が中身をふやすと、
   目的の見出しが下へずれて、ちがう場所で止まってしまうことがあった（用語辞典など）。
   ふつうの動きはそのままにして、止まったあとにずれていたら、そっと合わせなおす。
   自分でスクロールしたり、画面にさわったりしたら、合わせなおさない。 */
try {
(function() {
  window.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    let id = a.getAttribute('href').slice(1);
    try { id = decodeURIComponent(id); } catch (err) { return; }
    if (!id || !/^[\w-]+$/.test(id)) return;
    const el = document.getElementById(id);
    if (!el || !el.getClientRects().length) return;
    let touched = false;
    const stop = () => { touched = true; };
    setTimeout(() => ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(ev => addEventListener(ev, stop, { once: true, passive: true })), 50);
    const fix = () => {
      if (touched || !el.getClientRects().length) return;
      const top = el.getBoundingClientRect().top;
      if (Math.abs(top - 80) > 40) scrollTo({ top: scrollY + top - 80, behavior: 'instant' });
      document.querySelectorAll('.reveal:not(.visible)').forEach(r => { const b = r.getBoundingClientRect(); if (b.top < innerHeight && b.bottom > 0) r.classList.add('visible'); });
    };
    let done = false;
    const after = () => { if (done) return; done = true; fix(); setTimeout(fix, 900); setTimeout(fix, 2200); };
    if ('onscrollend' in window) addEventListener('scrollend', after, { once: true });
    setTimeout(after, 1600);
  });
})();
} catch (e) { console.error('[site.js / v291]', e); }
