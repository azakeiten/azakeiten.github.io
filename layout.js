/* ================================================================
   layout.js — 全ページ共通のナビゲーションとフッター
   ================================================================ */
// ほかのサイトの中に枠ごと埋めこまれて、ボタンを押させるだまし（クリックジャッキング）を防ぐ。麻経のサイト同士なら、そのまま
(function() {
  if (window.top === window.self) return;
  let same = false;
  try { same = window.top.location.origin === location.origin; } catch (e) {}
  if (same) return;
  document.documentElement.style.visibility = 'hidden';
  try { window.top.location = location.href; } catch (e) {}
})();
// 動きを少なめにする（メモリの少ない端末・データ節約モードでは自動で。フッターの「動き」で切りかえも）
(function() {
  const h = document.documentElement, c = navigator.connection || {};
  let m = null; try { m = localStorage.getItem("azakei-motion"); } catch (e) {}
  const auto = (navigator.deviceMemory && navigator.deviceMemory <= 4) || c.saveData || /2g/.test(c.effectiveType || "");
  if (m === "lite" || (m !== "full" && auto)) h.classList.add("is-lite");
})();
// 画面の外にあるくり返しの動き（きらめき・ゆれる飾りなど）は止めておき、近づいたら動かす。上に重なったまま残るトップの背景も、スクロールで隠れたら止める
(function() {
  if (!('IntersectionObserver' in window)) return;
  const st = document.createElement('style');
  st.textContent = '.footer-sharebox{margin:14px 0 0;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;font-size:12px;color:var(--color-muted)}.footer-share{margin:0;min-height:44px;padding:8px 16px;border:1px solid currentColor;border-radius:999px;background:none;font:inherit;font-size:12.5px;font-weight:700;text-decoration:none;cursor:pointer;color:inherit}.footer-share::before{content:"↗ "}' + '[data-off] *, [data-off]::before, [data-off]::after, [data-off] *::before, [data-off] *::after, .hero-bg[data-off] { animation-play-state: paused !important; }';
  document.head.appendChild(st);
  const start = () => {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.toggleAttribute('data-off', !e.isIntersecting)), { rootMargin: '250px 0px' });
    document.querySelectorAll('body > section, main > section, .page-hero, footer').forEach(el => io.observe(el));
    const bg = document.querySelector('.hero .hero-bg');
    if (bg) { let t = 0; const chk = () => { t = 0; bg.toggleAttribute('data-off', scrollY > innerHeight * 1.2); }; addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(chk); }, { passive: true }); chk(); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true }); else start();
})();
(function() {
  const LINKS = [
    { href: 'about.html',      label: 'About',    ja: '麻経とは' },
    { href: 'contests.html',   label: 'Contests', ja: 'コンテスト' },
    { href: 'festival.html',   label: 'Festival', ja: '文化祭' },
    { href: 'activities.html', label: 'Activity', ja: '活動風景' },
    { href: 'events.html',     label: 'Events',   ja: '日程' },
    { href: 'vote.html',       label: 'Vote',     ja: '文化祭投票', cls: 'nav-vote' },
    { href: 'contact.html',    label: 'Contact',  ja: 'お問い合わせ' }
  ];
  const here = location.pathname.split('/').pop() || 'index.html';
  const sns  = (window.AZAKEI && window.AZAKEI.sns) || [];
  const ig   = (window.AZAKEI && window.AZAKEI.contact && window.AZAKEI.contact.instagram) || { url: '#' };

  /* ---- サイト全体の目次（☰ で開く）---- */
  const INDEX = [
    { group: '知る', en: 'Know', pages: [
      { ico: 'M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10', href: 'index.html',      ja: 'ホーム',           en: 'Home',     desc: 'AZAKEI の全体像と最新情報。',                 img: 'hero.jpg' },
      { ico: 'M12 3l2.6 4.5H20l-2.7 4.5L20 16.5h-5.4L12 21l-2.6-4.5H4l2.7-4.5L4 7.5h5.4z', href: 'about.html',      ja: '麻経とは',         en: 'About',    desc: '成り立ち・活動の全体説明・今後の展望。',       img: 'members.jpg' },
      { ico: 'M4 4h16v16H4zM8 8h8M8 12h8M8 16h5', href: 'dayori.html', ja: '麻経だより（月刊）', en: 'Newsletter', desc: 'その月に新しくなったことを、新聞のかたちで。印刷して掲示もできる。', img: 'photos/room-paper.jpg' },
      { ico: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5M9 9h3', href: 'report.html',     ja: '2026 年の活動報告', en: 'Report', desc: '1 年を 1 ページに。数字・写真・月ごとの歩み。', img: 'photos/room-diagnosis.jpg' },
      { ico: 'M5 21V4M5 4h12l-2.5 4 2.5 4H5', href: 'azakei.html',     ja: 'AZAKEI として',    en: 'Identity', desc: '合言葉・大切にしていること・活動の地図。', img: 'photos/board-special.jpg' },
      { ico: 'M4 8h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM10 8v10', href: 'festival.html',   ja: '文化祭「麻布経済展」', en: 'Festival', desc: '経済とエンタメが交差する、体験型展示。',       img: 'photos/room-diagnosis.jpg' },
      { ico: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', href: 'activities.html', ja: '活動風景・日常',    en: 'Activity', desc: 'ミーティングから放課後の雑談まで。',           img: 'photos/setup.jpg' },
      { ico: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6', href: 'glossary.html',   ja: '経済用語ミニ辞典', en: 'Glossary', desc: '317 語。GDP から NISA、世界の経済まで、やさしく。', img: 'photos/rules-posters.jpg', badge: 'NEW' },
      { ico: 'M4 20h16M6 20V8h12v12M9 8V4h6v4M9 13h6', href: 'junbi.html', ja: '次の麻布経済展ができるまで', en: 'Making', desc: '2027 年 5 月（予定）に向けた準備の進み具合。', img: 'photos/setup.jpg' },
    ]},
    { group: '挑む', en: 'Challenge', pages: [
      { ico: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M10 17h4', href: 'contests.html',   ja: '各種コンテスト',    en: 'Contests', desc: 'ビジネスコンテスト・日経ストックリーグ ほか。', img: 'tokyo-s.jpg' },
      { ico: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5', href: 'events.html',     ja: '日程・イベント',    en: 'Schedule', desc: 'これからの予定と、これまでの歩み。',           img: 'photos/board-millionaire.jpg' }
    ]},
    { group: '参加する', en: 'Join', pages: [
      { ico: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4v.6M12 16.8v.2', href: 'diagnosis.html',  ja: 'エコノミスト診断',  en: 'Type Test', desc: 'YES か NO で、あなたの投資家タイプがわかる。', img: 'photos/room-diagnosis.jpg', badge: 'NEW' },
      { ico: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 9h6M9 12h6M12 6v12', href: 'quiz.html',       ja: '経済のあそび場',    en: 'Play',      desc: '億万長者クイズなど、遊んで学ぶ。', img: 'photos/board-special.jpg', badge: 'NEW' },
      { ico: 'M4 19h16M7 16v-5M12 16V7M17 16v-8', href: 'sim.html',        ja: '経済ラボ', en: 'Lab', desc: '決まりを 1 つ変えると、人の動きはどう変わる？', img: 'photos/board-special.jpg', badge: 'NEW' },
      { ico: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3', href: 'sekkeishitsu.html', ja: 'AZAKEI 設計室', en: 'Studio', desc: '仕組み・麻経券・マスコット。自分でつくる 6 つの体験。', img: 'photos/board-special.jpg' },
      { ico: 'M4 20h16M6 20V9l6-5 6 5v11M10 20v-6h4v6', href: 'renshu.html', ja: 'コンテスト練習室', en: 'Practice', desc: '企画・発表・決算書・株価。コンテストで使う力を 9 つの体験で。', img: 'photos/star-bills.jpg' },
      { ico: 'M4 7h16M4 12h16M4 17h16M8 5v4M15 10v4M11 15v4', href: 'rosen.html',      ja: '経済の路線図', en: 'Map', desc: '体験を 5 つの路線の駅に。ためした駅には「済」。', img: 'photos/board-special.jpg', badge: 'NEW' },
      { ico: 'M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0M12 4v16M4 12h16', href: 'taiken.html', ja: '動く展示', en: 'Moving', desc: '回り舞台、ルールで変わる町、紹介スライド。', img: 'photos/board-special.jpg' },
      { ico: 'M3 20h18M5 20V10l7-5 7 5v10M9 20v-6h6v6', href: 'hakubutsu.html', ja: '夜の、仕組み博物館', en: 'Museum', desc: '灯りを持って、6 つの仕組みを見て回る。', img: 'photos/board-special.jpg', badge: 'NEW' },
      { ico: 'M3 6h18v12H3zM7 6v12M17 6v12M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z', href: 'satsu.html', ja: '絵巻 1 枚のお札の、長い一日', en: 'Story', desc: '下へ進むと、お札マンが朝から夜の町を歩く。', img: 'photos/board-special.jpg', badge: 'NEW' },
      { ico: 'M4 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-5a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h5z', href: 'monogatari.html',      ja: '物語 200 人と、1 つの教室', en: 'Story', desc: '下へ進むと、200 の光の粒が決まりを変えて動く。', img: 'photos/board-special.jpg', badge: 'NEW' },
      { ico: 'M12 3v18M5 7h14M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0z', href: 'sekai.html',      ja: '決め方の図鑑', en: 'Rules', desc: '世界で動く「決め方」を 8 つ。答えてから、めくる。', img: 'photos/board-special.jpg', badge: 'NEW' },
      { ico: 'M5 11h14v9H5zM9 15l2 2 4-4M8 11V6h8v5', href: 'vote.html',       ja: '文化祭投票',        en: 'Vote',     desc: '次はどんな展示が見たい？ あなたの 1 票を参考に。',   img: 'photos/hallway-game.jpg', badge: '受付中' },
      { ico: 'M3 12l4-4 3 2 4-3 7 6M7 13l3 3 2-1 2 2 3-3', href: 'sponsor.html',    ja: '協賛のご案内',      en: 'Partner',  desc: '企業・団体の皆さまへ。募集項目と流れ。',       img: 'photos/star-bills.jpg' },
      { ico: 'M4 5h13v14H4zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 12h7M7 15h4', href: 'press.html', ja: '取材・報道のみなさまへ', en: 'Press', desc: '紹介文・数字・写真とロゴ・取材の窓口を 1 ページに。', img: 'photos/board-millionaire.jpg' },
      { ico: 'M4 6h16v12H4zM4 7l8 6 8-6', href: 'contact.html',    ja: 'お問い合わせ',      en: 'Contact',  desc: 'フォーム、または Instagram の DM から。',      img: 'photos/star-door.jpg' }
    ]}
  ];
  // ページごとのアイコン（カードにも使う）
  window.AZAKEI_ICONS = Object.fromEntries(INDEX.flatMap(g => g.pages).map(p => [p.href, p.ico]));
  window.AZAKEI_PAGES = INDEX.flatMap(g => g.pages.map(p => ({ href: p.href, ja: p.ja, en: p.en, desc: p.desc, ico: p.ico, group: g.group })));
  let n = 0;
  // はじめての人には「まずはこれ」の 5 つ。のこりは「もっと見る」で全部ならぶ
  const PICK = ['about.html', 'festival.html', 'contests.html', 'quiz.html', 'sim.html'];
  const all = INDEX.flatMap(g => g.pages);
  const LISTS = [{ group: 'まずはこれ', en: 'First', pages: PICK.map(h => all.find(p => p.href === h)) }].concat(INDEX.map(g => ({ group: g.group, en: g.en, more: 1, pages: g.pages.filter(p => !PICK.includes(p.href)) })));
  const indexGroups = LISTS.map(g => `${g.more && g.en === 'Know' ? `<p class="si-more"><button type="button" aria-expanded="false">もっと見る（ほか ${all.length - PICK.length} ページ）</button></p>` : ''}
    <div class="si-group si-g-${g.en.toLowerCase()}${g.more ? ' is-more' : ''}">
      <p class="si-group-head">${g.group}</p>
      <ul>${g.pages.map(p => { n++; const cur = p.href === here; return `
        <li><a href="${p.href}" class="mobile-link si-link${cur ? ' is-current' : ''}"${cur ? ' aria-current="page"' : ''}
               data-en="${p.en}" data-ja="${p.ja}" data-desc="${p.desc}" data-img="${p.img}" style="--d:${n}">
          <span class="si-num">${String(n).padStart(2, '0')}</span>
          <span class="si-name"><svg class="si-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p.ico || ''}"/></svg>${p.ja}${p.badge ? `<em class="si-badge">${p.badge}</em>` : ''}${cur ? '<em class="si-here">現在のページ</em>' : ''}</span>
          <span class="si-en">${p.en}</span>
        </a></li>`; }).join('')}
      </ul>
    </div>`).join('');

  // v44：大きな会社のサイトのように、日本語の 5 つの入口＋開くと説明つきのページ一覧（メガメニュー）
  const P = Object.fromEntries(INDEX.flatMap(g => g.pages).map(p => [p.href, p]));
  const MENU = [
    { ja: 'AZAKEIについて', en: 'About', lead: '私たちが何者で、何を大切にしているか。', pages: ['about.html', 'report.html', 'azakei.html', 'activities.html', 'glossary.html'] },
    { ja: '文化祭', en: 'Festival', lead: '体験型展示「麻布経済展」と、その日程。', pages: ['festival.html', 'junbi.html', 'events.html', 'vote.html'] },
    { ja: 'コンテスト', en: 'Contests', href: 'contests.html' },
    { ja: '体験する', en: 'Play', lead: '登録なし・スマホで、すぐに遊べます。', first: 4, pages: ['quiz.html', 'sim.html', 'diagnosis.html', 'sekkeishitsu.html', 'renshu.html', 'hakubutsu.html', 'satsu.html', 'monogatari.html', 'rosen.html', 'sekai.html', 'taiken.html'] },
    { ja: '協賛・取材', en: 'Partners', lead: '企業・団体のみなさま、取材・報道のみなさまへ。', pages: ['sponsor.html', 'press.html', 'contact.html'] }
  ];
  const navLinks = MENU.map((m, i) => {
    if (!m.pages) return `<li><a href="${m.href}" class="nav-top${m.href === here ? ' active' : ''}"${m.href === here ? ' aria-current="page"' : ''}>${m.ja}</a></li>`;
    const on = m.pages.includes(here);
    return `<li class="nav-dd${on ? ' is-active' : ''}">
      <button type="button" class="nav-top nav-dd-btn" aria-expanded="false" aria-controls="navp${i}">${m.ja}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg></button>
      <div class="nav-panel" id="navp${i}">
        <div class="nav-panel-head"><p>${m.ja}</p><small>${m.lead}</small></div>
        <ul>${m.pages.map((h, k) => { const p = P[h] || { ja: h, desc: '' }; const cur = h === here; return `
          ${m.first === k ? '<li class="nav-more">もっと見る</li>' : ''}<li${m.first <= k ? ' class="is-sub"' : ''}><a href="${h}"${cur ? ' aria-current="page" class="active"' : ''}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p.ico || ''}"/></svg>
            <b>${p.ja}${h === 'vote.html' ? '<em>受付中</em>' : ''}</b><small>${p.desc}</small>
          </a></li>`; }).join('')}</ul>
      </div>
    </li>`;
  }).join('');

  document.body.insertAdjacentHTML('afterbegin', `
    <nav id="navbar">
      <a href="index.html" class="nav-logo wordmark" aria-label="麻経 AZAKEI ホーム"><span class="nav-mark" data-logomark aria-hidden="true"></span>AZA<span>KEI</span><small class="nav-kanji" aria-hidden="true">麻経</small></a>
      <ul class="nav-links">${navLinks}</ul>
      <div class="nav-right">
        <a href="contact.html" class="nav-cta">お問い合わせ</a>
        <a href="${here === 'diagnosis.html' ? 'en-diagnosis.html' : 'en.html'}" class="lang-switch" hreflang="en" lang="en" aria-label="English version">EN</a>
        <button type="button" class="theme-toggle" id="themeToggle" aria-label="ライト／ダーク表示を切り替え">
          <svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>
          <svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
        </button>
        <button type="button" class="hamburger" id="hamburger" aria-label="サイトの目次を開く" aria-expanded="false" aria-controls="mobileMenu"><span></span><span></span><span></span></button>
      </div>
    </nav>
    <div class="site-index" id="mobileMenu" role="dialog" aria-modal="true" aria-label="サイトの目次" aria-hidden="true">
      <div class="si-inner">
        <div class="si-list">
          <p class="si-title">サイトの目次</p>
          <label class="si-search"><span class="sr-only">サイトの中をさがす</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" id="siSearch" placeholder="さがす（例：来場ガイド、配当、FAQ）" autocomplete="off" enterkeyhint="search"></label>
          <ul class="si-results" id="siResults" hidden></ul>
          ${indexGroups}
        </div>
        <aside class="si-preview" aria-hidden="true">
          <div class="si-preview-img"></div>
          <p class="si-preview-en"></p>
          <p class="si-preview-desc"></p>
        </aside>
      </div>
      <div class="si-foot">
        ${sns.map(s => `<a href="${s.url}" target="_blank" rel="noopener">${s.name}<span>${s.handle}</span></a>`).join('')}
        <span class="si-copy">© AZAKEI</span>
      </div>
    </div>`);

  /* ---- 本文へスキップ（キーボード操作用） ---- */
  const main = document.querySelector('.page-hero, .hero-sticky-wrap, main, .notfound');
  if (main) {
    if (!main.id) main.id = 'main';
    main.setAttribute('tabindex', '-1');
    document.body.insertAdjacentHTML('afterbegin', `<a class="skip-link" href="#${main.id}">本文へスキップ</a>`);
  }

  /* ---- 目次の開閉に合わせた処理（開閉そのものは nav.js） ---- */
  const menu = document.getElementById('mobileMenu');
  const burger = document.getElementById('hamburger');
  const pv = {
    img:  menu.querySelector('.si-preview-img'),
    en:   menu.querySelector('.si-preview-en'),
    desc: menu.querySelector('.si-preview-desc')
  };
  menu.querySelector('.si-more button').addEventListener('click', e => {
    const on = menu.querySelector('.si-list').classList.toggle('is-all');
    e.currentTarget.setAttribute('aria-expanded', on);
    e.currentTarget.textContent = on ? '閉じる' : `もっと見る（ほか ${all.length - PICK.length} ページ）`;
  });
  const first = () => { const c = menu.querySelector('.si-link.is-current'); return c && c.offsetParent ? c : menu.querySelector('.si-link'); };
  function preview(a) {
    if (!a) return;
    pv.img.style.backgroundImage = `url("${a.dataset.img}")`;
    pv.en.textContent = a.dataset.ja;
    pv.desc.textContent = a.dataset.desc;
    menu.querySelectorAll('.si-link').forEach(l => l.classList.toggle('is-hover', l === a));
  }
  menu.querySelectorAll('.si-link').forEach(a => {
    a.addEventListener('mouseenter', () => preview(a));
    a.addEventListener('focus', () => preview(a));
  });
  new MutationObserver(() => {
    const open = menu.classList.contains('open');
    document.documentElement.classList.toggle('index-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'サイトの目次を閉じる' : 'サイトの目次を開く');
    menu.setAttribute('aria-hidden', !open);
    if (open) {
      preview(first());
      setTimeout(() => first().focus({ preventScroll: true }), 350);
    }
  }).observe(menu, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { burger.click(); burger.focus(); }
  });

  /* ---- ライト／ダーク切り替え ---- */
  document.getElementById('themeToggle').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('azakei-theme', next); } catch (e) {}
  });

  const footer = document.getElementById('site-footer');
  if (!footer) return;
  footer.className = 'site-footer';
  const tick = '<span>仕組みを、<em>つくろう。</em></span>';
  // フッターのリンクは「知る」「遊ぶ・学ぶ」「つながる」の 3 つに分ける
  const FOOT_GROUPS = [
    { en: 'Explore', ja: '知る', links: [['about.html', '麻経とは'], ['report.html', '2026 年の活動報告'], ['azakei.html', 'AZAKEI として'], ['contests.html', '各種コンテスト'], ['junbi.html', '次の麻布経済展'], ['festival.html', '文化祭'], ['activities.html', '活動風景・日常'], ['events.html', '日程・イベント']] },
    { en: 'Play', ja: '遊ぶ・学ぶ', links: [['quiz.html', '経済のあそび場'], ['diagnosis.html', 'エコノミスト診断'], ['sim.html', '経済ラボ'], ['sekkeishitsu.html', 'AZAKEI 設計室'], ['renshu.html', 'コンテスト練習室'], ['rosen.html', '経済の路線図'], ['hakubutsu.html', '夜の、仕組み博物館'], ['satsu.html', '絵巻 1 枚のお札の、長い一日'], ['monogatari.html', '物語 200 人と、1 つの教室'], ['sekai.html', '決め方の図鑑'], ['taiken.html', '動く展示'], ['glossary.html', '経済用語ミニ辞典'], ['vote.html', '文化祭投票']] },
    { en: 'Connect', ja: 'つながる', links: [['contact.html', 'お問い合わせ'], ['sponsor.html', '協賛のご案内'], ['press.html', '取材・報道のみなさまへ'], ...sns.map(s => [s.url, s.name, s.handle])] }
  ];
  // このページを送る（スマホは共有の画面、パソコンはリンクをコピー）
  footer.addEventListener('click', e => {
    if (!e.target.closest('[data-fshare]')) return;
    const u = location.origin + location.pathname, t = document.title, o = footer.querySelector('[data-fshare-done]');
    if (navigator.share) { navigator.share({ title: t, url: u }).catch(() => {}); return; }
    const ok = () => { o.textContent = 'リンクをコピーしました。'; };
    if (navigator.clipboard) navigator.clipboard.writeText(t + ' ' + u).then(ok, () => { o.textContent = u; }); else o.textContent = u;
  });
  footer.innerHTML = `
    <a class="footer-ticker" href="contact.html" aria-label="お問い合わせへ">
      <span class="footer-ticker-track">${tick.repeat(8)}</span>
    </a>
    <div class="explore" data-explore${['quiz.html', 'sim.html', 'glossary.html', 'diagnosis.html', 'mypage.html'].includes(here) ? '' : ' data-quiet'}></div>
    <div class="footer-grid">
      <div>
        <div class="footer-brand"><div class="footer-emblem" data-emblem></div><a href="index.html" class="wordmark footer-wordmark">AZA<span>KEI</span><small class="footer-kanji">麻経</small></a></div>
        <p class="footer-note">麻経（Azabu Economics）<br>麻布中学校・高等学校の経済系同好会</p>
        <p class="footer-mission">世の中の仕組みを理解し、<br>自分たちで仕組みを創り出す。</p>
        <div class="fs-switch" role="group" aria-label="文字の大きさ"><span>文字の大きさ</span><button type="button" data-fs="">標準</button><button type="button" data-fs="l">大</button><button type="button" data-fs="xl">特大</button></div>
        <div class="fs-switch motion-switch" role="group" aria-label="動き"><span>動き</span><button type="button" data-motion="full">ふつう</button><button type="button" data-motion="lite">少なめ</button></div>
        <p class="footer-sharebox"><button type="button" class="footer-members footer-share" data-fshare>このページを友だちに送る</button><span data-fshare-done aria-live="polite"></span></p>
        <a class="footer-members" href="admin.html">部員用 更新ページ</a>
      </div>
      ${FOOT_GROUPS.map(g => `<div class="footer-col">
        <p class="footer-head">${g.ja}</p>
        <ul class="footer-list">
          ${g.links.map(([href, label, sub]) => {
            const ext = /^https:/.test(href);
            const cur = !ext && href === here ? ' aria-current="page"' : '';
            return `<li><a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}${cur}>${label}${sub ? ` <span>${sub}</span>` : ''}</a></li>`;
          }).join('')}
        </ul>
      </div>`).join('')}
    </div>
    <div class="footer-giant" aria-hidden="true">AZAKEI<span class="footer-giant-seal">麻経</span></div>
    <div class="footer-bottom"><span>© ${new Date().getFullYear()} AZAKEI. All rights reserved.${(window.AZAKEI && AZAKEI.siteUpdated) ? `<a class="footer-updated" href="about.html#updates">最終更新 <time datetime="${AZAKEI.siteUpdated}">${AZAKEI.siteUpdated.replace(/-/g, ".")}</time></a>` : ""}</span><span class="footer-legal"><a href="mypage.html">わたしの記録</a><a href="about.html#profile">団体概要</a><a href="about.html#faq">よくある質問</a><a href="sitemap.html">サイトマップ</a><a href="policy.html">サイトポリシー</a><a href="privacy.html">プライバシーポリシー</a></span></div>`;
})();

/* ---- 目次の中の「さがす」：ページと、ページの中のコーナーを絞りこむ ---- */
(function() {
  const input = document.getElementById('siSearch'), list = document.getElementById('siResults');
  if (!input || !list) return;
  const norm = s => s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/\s+/g, '');
  // ページの中のコーナー（見出し・よく探されそうな言葉）は spots.js。全ページを軽くするため、検索欄を使うときに読みこむ
  const ver = ((document.currentScript && document.currentScript.src) || '').split('v=')[1] || '1';
  let all = null, wait = null;
  const ensure = () => all ? Promise.resolve() : (wait = wait || new Promise(res => {
    const done = () => { const pages = (window.AZAKEI_PAGES || []).map(p => ({ href: p.href, ja: p.ja, group: p.group, kw: (p.en || '') + ' ' + (p.desc || '') })); all = pages.concat(window.AZAKEI_SPOTS || []).map(it => ({ ...it, key: norm(it.ja + ' ' + it.kw + ' ' + it.group) })); res(); };
    if (window.AZAKEI_SPOTS) return done();
    const sc = document.createElement('script'); sc.src = 'spots.js?v=' + ver; sc.onload = done; sc.onerror = done; document.head.appendChild(sc);
  }));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const run = () => {
    const q = norm(input.value);
    if (!q || !all) { list.hidden = true; list.innerHTML = ''; return; }
    const hits = all.filter(it => it.key.includes(q)).sort((a, b) => (norm(b.ja).includes(q)) - (norm(a.ja).includes(q))).slice(0, 8);
    list.innerHTML = hits.map(it => `<li><a href="${it.href}"><b>${esc(it.ja)}</b><small>${esc(it.group)}</small></a></li>`).join('')
      + `<li class="si-r-gl"><a href="glossary.html?q=${encodeURIComponent(input.value.trim())}"><b>「${esc(input.value.trim())}」を用語辞典でさがす</b><small>用語辞典</small></a></li>`;
    list.hidden = false;
  };
  input.addEventListener('focus', ensure, { once: true });
  input.addEventListener('input', () => { ensure().then(run); });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = list.querySelector('a'); if (a) { e.preventDefault(); location.href = a.href; } } });
  // 同じページの中へ飛ぶときは、目次を閉じる
  list.addEventListener('click', e => { const m = document.getElementById('mobileMenu'), h = document.getElementById('hamburger'); if (e.target.closest('a') && m && h && m.classList.contains('open')) h.click(); });
})();
