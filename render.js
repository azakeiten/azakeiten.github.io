/* ================================================================
   render.js — content.js のデータを各ページに描画
   使い方: <div data-render="events" data-limit="3"></div>
   ================================================================ */
(function() {
  const D = window.AZAKEI || {};

  function fmt(d) {
    if (!d) return '';
    const [y, m, day] = d.split('-');
    return `${y}.${m}.${day}`;
  }
  function todayStr() {
    const jst = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }));
    return jst.getFullYear() + '-' + String(jst.getMonth() + 1).padStart(2, '0') + '-' + String(jst.getDate()).padStart(2, '0');
  }

  // 未来（・日程未定）→ 過去 の順に並べる
  function sortedEvents() {
    const t = todayStr();
    // 管理ページの日程に、1 年の流れ（yearplan.js）の節目もまぜる。並べる順：受付中 → 日付（日付がないものは sort の日）→ 未定
    const ev = (D.events || []).concat(window.AZAKEI_PLAN_EVENTS || []).map(e => ({ ...e, past: !!e.date && (e.end || e.date) < t }));
    const key = e => e.when === '受付中' && !e.date ? '0000' : e.date || e.sort || '9999';
    const upcoming = ev.filter(e => !e.past).sort((a, b) => key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0);
    const past = ev.filter(e => e.past).sort((a, b) => a.date < b.date ? 1 : -1);
    return { upcoming, past };
  }

  // 今日から何日前か（日付文字列どうしで計算）
  function daysAgo(d) {
    return Math.round((new Date(todayStr()) - new Date(d)) / 86400000);
  }

  function eventCard(e, next) {
    const when = e.date
      ? fmt(e.date) + (e.end && e.end !== e.date ? ' – ' + fmt(e.end).slice(5) : '')
      : (e.when || '日程未定');
    const tag = e.link ? 'a' : 'div';
    // 日付のある予定には「あと○日」／「開催中」（コンテストは「参加中」）
    let badge = '';
    if (e.date && !e.past) {
      const t = todayStr();
      const days = Math.round((new Date(e.date) - new Date(t)) / 86400000);
      badge = days <= 0 ? `<span class="event-countdown is-now">${e.tag === 'コンテスト' ? '参加中' : '開催中'}</span>`
                        : `<span class="event-countdown">あと <b>${days}</b> 日</span>`;
    } else if (e.badge) {
      badge = `<span class="event-countdown is-now">${e.badge}</span>`;
    } else if (!e.date && e.when === '受付中') {
      badge = '<span class="event-countdown is-now">受付中</span>';
    }
    // v48：日付は「日めくりカレンダー」の形に。これからの予定には「カレンダーに追加」（Google カレンダー）
    let cal = '', addcal = '';
    if (e.date) {
      const [y, m, d] = e.date.split('-');
      cal = `<span class="ev-cal" aria-hidden="true"><span>${y}.${m}</span><b>${+d}</b><small>${'日月火水木金土'[new Date(e.date).getUTCDay()]}</small></span>`;
      if (!e.past) {
        const txt = s => { const t = document.createElement('textarea'); t.innerHTML = s || ''; return t.value; };
        const plus1 = s => { const t = new Date(s); t.setUTCDate(t.getUTCDate() + 1); return t.toISOString().slice(0, 10).replace(/-/g, ''); };
        const url = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
          + '&text=' + encodeURIComponent(txt(e.title))
          + '&dates=' + e.date.replace(/-/g, '') + '/' + plus1(e.end || e.date)
          + '&details=' + encodeURIComponent((txt(e.desc) ? txt(e.desc) + '\n' : '') + '日程は変わることがあります。最新は https://azakeiten.github.io/events.html')
          + '&location=' + encodeURIComponent(txt(e.place));
        addcal = `<span class="ev-addcal" role="link" tabindex="0" data-href="${url.replace(/"/g, '&quot;')}">カレンダーに追加</span>`;
      }
    }
    return `<${tag} class="event-row${e.past ? ' is-past' : ''}${next ? ' is-next' : ''}${e.date ? ' has-cal' : ''}"${e.link ? ` href="${e.link}"` : ''}>
      <div class="event-when">${next ? '<span class="event-next">いちばん近い予定</span>' : ''}${cal}<span class="ev-range">${!e.date && e.when === '受付中' ? '' : when}</span>${badge}</div>
      <div class="event-main">
        <span class="chip">${e.tag || 'Event'}</span>
        <h3>${e.title}</h3>
        <p>${e.desc || ''}</p>
        ${addcal}
      </div>
      <div class="event-place">${e.img ? `<img class="event-thumb" src="${e.img}" alt="" loading="lazy" decoding="async">` : ''}${e.place || ''}</div>
    </${tag}>`;
  }

  // Firebase から日程・日誌を読みこむあいだは「読みこみ中…」と出す
  let loading = !!D.firebase;
  const emptyMsg = text => `<p class="empty${loading ? ' is-loading' : ''}">${loading ? '読みこみ中…' : text}</p>`;

  const renderers = {
    events(el) {
      const { upcoming, past } = sortedEvents();
      const limit = +el.dataset.limit || Infinity;
      // 日付が決まっている、いちばん近い予定を「Next Event」として大きく見せる
      const nextIdx = upcoming.findIndex(e => e.date);
      const card = (e, i) => eventCard(e, i === nextIdx);
      if (el.dataset.scope === 'upcoming') {
        el.innerHTML = upcoming.slice(0, limit).map(card).join('') || emptyMsg('予定は準備中です。');
        return;
      }
      el.innerHTML =
        `<h3 class="list-head">これから</h3>` +
        (upcoming.map(card).join('') || emptyMsg('予定は準備中です。')) +
        (past.length ? `<h3 class="list-head">これまで</h3>` + past.map(e => eventCard(e)).join('') : '');
    },

    gallery(el) {
      const limit = +el.dataset.limit || Infinity;
      el.innerHTML = (D.gallery || []).slice(0, limit).map(g => g.src
        ? `<figure class="gallery-item"><img src="${g.src}" alt="${g.caption}" loading="lazy"><figcaption>${g.caption}${g.date ? `<span>${g.date}</span>` : ''}</figcaption></figure>`
        : `<figure class="gallery-item is-empty"><div class="gallery-ph" aria-hidden="true"><span class="ph-mark" data-logomark></span><span class="ph-text">Photo coming soon</span></div><figcaption>${g.caption}</figcaption></figure>`
      ).join('');
    },

    // 写真を横に流して見る帯（トップ）。PC は左右の矢印でも動かせる
    strip(el) {
      const limit = +el.dataset.limit || Infinity;
      const items = (D.gallery || []).filter(g => g.src).slice(0, limit);
      el.innerHTML = `<div class="strip-track" tabindex="0" aria-label="活動の写真（横にスクロールできます）">${items.map(g => `
        <figure class="strip-item"><img src="${g.src}" alt="${g.caption}" loading="lazy" decoding="async"><figcaption>${g.caption}</figcaption></figure>`).join('')}</div>
        <div class="strip-nav"><button type="button" class="strip-btn" data-dir="-1" aria-label="前の写真">‹</button><button type="button" class="strip-btn" data-dir="1" aria-label="次の写真">›</button></div>`;
      const track = el.querySelector('.strip-track');
      el.querySelectorAll('.strip-btn').forEach(b => b.addEventListener('click', () => {
        track.scrollBy({ left: +b.dataset.dir * track.clientWidth * 0.8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }));
    },

    // お知らせ：管理ページで書いた日誌・日程を、更新した日の新しい順に
    news(el) {
      const limit = +el.dataset.limit || Infinity;
      const items = (D.news || []).slice(0, limit);
      const ymd = d => { const j = new Date(d.getTime() + 9 * 3600e3); return `${j.getUTCFullYear()}.${String(j.getUTCMonth() + 1).padStart(2, '0')}.${String(j.getUTCDate()).padStart(2, '0')}`; };
      el.innerHTML = items.length ? `<ul class="news-list">${items.map(n => `
        <li data-at="${n.at.getTime()}"><a href="${n.link}">
          <time>${ymd(n.at)}</time>
          <span class="news-kind is-${n.cls}">${n.label}</span>
          <span class="news-title">${n.title}</span>
        </a></li>`).join('')}</ul>` : emptyMsg('お知らせは準備中です。');
    },

    diary(el) {
      const limit = +el.dataset.limit || Infinity;
      const items = (D.diary || []).slice().sort((a, b) => a.date < b.date ? 1 : -1).slice(0, limit);
      el.innerHTML = items.map(d => `
        <article class="diary-item${d.img ? ' has-img' : ''}">
          ${d.img ? `<img class="diary-img" src="${d.img}" alt="" loading="lazy" decoding="async">` : ''}
          <time>${fmt(d.date)}${daysAgo(d.date) <= 14 ? '<span class="diary-new">New</span>' : ''}</time>
          <h3>${d.title}</h3>
          <p>${d.body}</p>
        </article>`).join('') || emptyMsg('活動日誌は準備中です。');
    },

    achievements(el) {
      const items = D.achievements || [];
      // 年の印を金の線でつなぐ「年表」。数字（stat）があれば大きく、カウントアップで見せる
      el.innerHTML = items.map(a => {
        const tag = a.link ? 'a' : 'div';
        return `<li class="ach${a.stat ? ' has-stat' : ''}"><span class="ach-year">${a.year}</span>
          <${tag} class="ach-card"${a.link ? ` href="${a.link}"` : ''}>
            <p class="ach-title">${a.title}</p>
            ${a.stat ? `<p class="ach-stat"><b data-count>${a.stat}</b><small>${a.unit || ''}</small></p>${a.label ? `<p class="ach-label">${a.label}</p>` : ''}` : ''}
            ${a.link ? '<span class="ach-more" aria-hidden="true">→</span>' : ''}
          </${tag}></li>`;
      }).join('') +
        `<li class="ach is-next"><span class="ach-year">Next</span>
          <a class="ach-card" href="${/contests.html$/.test(location.pathname) ? 'events.html' : 'contests.html'}"><p class="ach-title">ここに、これからの実績が積み重なっていきます。</p><p class="ach-label">いまは日経ストックリーグに参加中</p><span class="ach-more" aria-hidden="true">→</span></a></li>`;
    },

    sns(el) {
      el.innerHTML = (D.sns || []).map(s => `
        <a class="sns-card" href="${s.url}" target="_blank" rel="noopener">
          <span class="sns-name">${s.name}</span>
          <span class="sns-handle">${s.handle}</span>
          <span class="sns-desc">${s.desc}</span>
          <svg width="18" height="14" aria-hidden="true"><path d="M1 7h16M11 1l6 6-6 6" stroke="currentColor" stroke-width="1.2" fill="none" stroke-linecap="round"/></svg>
        </a>`).join('');
    }
  };

  document.querySelectorAll('[data-render]').forEach(el => {
    const fn = renderers[el.dataset.render];
    if (fn) fn(el);
  });
  if (window.AZAKEI_RENDER_MARKS) window.AZAKEI_RENDER_MARKS();

  /* ---- 部員が管理ページ（admin.html）から書いた「日誌」「日程」を Firebase から足す ---- */
  const live = [...document.querySelectorAll('[data-render="diary"], [data-render="events"], [data-render="news"]')];
  if (!live.length) loading = false;
  // Firebase は大きいので、書きこみを出す場所が画面に近づいてから読みこむ（開いた直後の動きを軽く）。近くにあれば、開ききってから
  else if (D.firebase) ((go) => { let done = false; const once = () => { if (!done) { done = true; (window.requestIdleCallback || setTimeout)(go, { timeout: 800 }); } };
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); if (document.readyState === 'complete') once(); else addEventListener('load', once, { once: true }); } }, { rootMargin: '900px 0px' }); live.forEach(el => io.observe(el)); }
    else if (document.readyState === 'complete') setTimeout(once, 50); else addEventListener('load', () => setTimeout(once, 50), { once: true }); })(async () => {
    try {
      /* 書きこみは、この端末に 10 分だけ取っておく（ページを開くたびに Firestore を読まない＝読みこみの回数の上限に届きにくい）。
         Firestore が止まっている・上限に届いたときは、古くても取っておいた分を出す（「準備中」にしない） */
      const CK = 'azakei_posts_cache', FRESH = 10 * 60 * 1000;
      let cached = null; try { cached = JSON.parse(localStorage.getItem(CK) || 'null'); } catch (e) {}
      const revive = list => list.map(p => Object.assign({}, p, { updatedAt: p.u ? { toDate: () => new Date(p.u) } : null }));
      let posts;
      if (cached && Array.isArray(cached.p) && Date.now() - cached.t < FRESH) posts = revive(cached.p);
      else {
        try {
          const SDK = 'https://www.gstatic.com/firebasejs/12.19.0/';
          const [appMod, fs] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-firestore.js')]);
          const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(D.firebase);
          // つながらないとき Firestore は待ちつづけるので、8 秒であきらめて、取っておいた分を出す
          const snap = await Promise.race([fs.getDocs(fs.query(fs.collection(fs.getFirestore(app), 'posts'), fs.limit(300))), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 8000))]);
          if (snap.empty) throw 0;
          const raw = snap.docs.map(d => d.data());
          const plain = raw.map(p => { const o = {}; ['kind', 'title', 'body', 'date', 'end', 'place', 'tag', 'link', 'img'].forEach(k => { if (typeof p[k] === 'string') o[k] = p[k]; }); o.u = p.updatedAt && p.updatedAt.toMillis ? p.updatedAt.toMillis() : 0; return o; });
          try { localStorage.setItem(CK, JSON.stringify({ t: Date.now(), p: plain })); } catch (e) {}
          posts = revive(plain);
        } catch (e) {
          if (cached && Array.isArray(cached.p) && cached.p.length) posts = revive(cached.p); else throw e;
        }
      }
      // 部員が書いた文字は、そのまま文字として表示（HTML として動かない）
      const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      // リンクは https:// か サイト内のページだけ。引用符や < > を含むものは使わない（属性の外に出られないように）
      const safeLink = s => (/^(https:\/\/[^\s"'<>`]+|[a-z0-9-]+\.html(#[\w-]+)?)$/i.test(s || '') ? s : '');
      const day = s => (/^\d{4}-\d{2}-\d{2}$/.test(s || '') ? s : '');
      const safeImg = s => (/^photos\/[a-z0-9-]+\.jpg$/.test(s || '') ? s : '');
      // お知らせ用（更新日つきのものだけ）
      D.news = posts.filter(p => p.title && p.updatedAt && p.updatedAt.toDate).map(p => {
        const vote = p.kind === 'event' && p.tag === '投票';
        return {
          at: p.updatedAt.toDate(), title: esc(p.title),
          label: p.kind === 'diary' ? '活動日誌' : vote ? '投票' : '日程',
          cls: p.kind === 'diary' ? 'diary' : vote ? 'vote' : 'event',
          link: p.kind === 'diary' ? 'activities.html' : (safeLink(p.link) || 'events.html')
        };
      }).sort((a, b) => b.at - a.at);
      // 管理ページに取りこんだものと同じ（種類・日付・タイトルが同じ）元の書きこみは、二重に出さない
      const key = (k, d, t) => k + '|' + (d || '') + '|' + t;
      const has = new Set(posts.map(p => key(p.kind, p.date, p.title)));
      D.diary = (D.diary || []).filter(x => !has.has(key('diary', x.date, x.title)));
      D.events = (D.events || []).filter(x => !has.has(key('event', x.date, x.title)));
      posts.forEach(p => {
        if (p.kind === 'diary' && day(p.date)) D.diary.push({ date: p.date, title: esc(p.title), body: esc(p.body).replace(/\n/g, '<br>'), img: safeImg(p.img) });
        if (p.kind === 'event') {
          // 日付なしでラベルが「投票」なら「受付中」、それ以外は「日程調整中」
          const when = day(p.date) ? '' : (p.tag === '投票' ? '受付中' : '日程調整中');
          D.events.push({ date: day(p.date), end: day(p.end), when, title: esc(p.title), tag: esc(p.tag) || 'Event', place: esc(p.place), desc: esc(p.body), link: safeLink(p.link), img: safeImg(p.img) });
        }
      });
    } catch (e) { /* 読めないとき・まだ何もないときは「準備中」 */ }
    loading = false;
    live.forEach(el => { const fn = renderers[el.dataset.render]; if (fn) fn(el); });
    document.dispatchEvent(new Event('azakei:rerender'));
  });

  /* ---- 「カレンダーに追加」：カード全体のリンクとは別に、Google カレンダーを新しいタブで開く ---- */
  const openCal = (el, ev) => { ev.preventDefault(); ev.stopPropagation(); window.open(el.dataset.href, '_blank', 'noopener'); };
  document.addEventListener('click', ev => { const el = ev.target.closest && ev.target.closest('.ev-addcal'); if (el) openCal(el, ev); }, true);
  document.addEventListener('keydown', ev => { const el = ev.target.closest && ev.target.closest('.ev-addcal'); if (el && (ev.key === 'Enter' || ev.key === ' ')) openCal(el, ev); }, true);

  /* ---- お問い合わせフォーム ---- */
  const form = document.getElementById('contactForm');
  if (!form) return;
  const status = document.getElementById('formStatus');
  const cfg = D.contact || {};
  const openedAt = Date.now();

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (form.type) data.type = form.type.options[form.type.selectedIndex].text;
    if (data._honey) return; // スパム対策（人には見えない入力欄）
    // 機械による大量送信の対策：開いてすぐ（4 秒以内）の送信は受けつけない。1 度送ったら 1 分あける
    let lastSent = 0; try { lastSent = +sessionStorage.getItem('azakei-contact-sent') || 0; } catch (e) {}
    if (Date.now() - openedAt < 4000 || Date.now() - lastSent < 60000) { status.className = 'is-error'; status.textContent = '少し時間をおいてから、もう一度「送信する」を押してください。'; return; }
    // 件名に改行がまぎれこまないように（メールの見出しを書きかえる攻撃の対策）
    ['name', 'org', 'email'].forEach(k => { if (data[k]) data[k] = String(data[k]).replace(/[\r\n\u0000-\u001f]+/g, ' ').trim(); });

    if (cfg.formEndpoint) {
      status.className = '';
      status.textContent = '送信中…';
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      try {
        // FormSubmit（https://formsubmit.co）へ送信 → AZAKEI の Gmail に届く
        const res = await fetch(cfg.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            _subject: '[AZAKEI] ' + data.type + '（' + data.name + ' 様）',
            _template: 'table',
            'お名前': data.name,
            'ご所属': data.org || '—',
            email: data.email,
            '種類': data.type,
            'お問い合わせ内容': data.message
          })
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || String(json.success) !== 'true') throw new Error(json.message || res.status);
        try { sessionStorage.setItem('azakei-contact-sent', String(Date.now())); } catch (e) {}
        form.reset();
        form.type.dispatchEvent(new Event('change'));
        form.message.dispatchEvent(new Event('input'));
        status.className = 'is-sent';
        status.innerHTML = '<b>送信しました。ありがとうございます！</b>内容を確認のうえ、ご連絡いたします。数日かかることがあります。';
      } catch (e) {
        console.error(e);
        status.className = 'is-error';
        // 送れなかったときは、書いた内容をそのままメールで送れるようにする（内容は消さない）
        if (cfg.email) {
          const body = `お名前: ${data.name}\nご所属: ${data.org || '-'}\nメール: ${data.email}\n種類: ${data.type}\n\n${data.message}`;
          const href = `mailto:${cfg.email}?subject=${encodeURIComponent('[AZAKEI] ' + data.type + '（' + data.name + ' 様）')}&body=${encodeURIComponent(body)}`;
          status.innerHTML = '送信に失敗しました。お手数ですが、<a href="' + href + '">こちらからメールで送る</a>（入力した内容が入った状態で開きます）か、<a href="' + cfg.instagram.url + '" target="_blank" rel="noopener">Instagram の DM</a> からご連絡ください。';
        } else {
          status.textContent = '送信に失敗しました。時間をおいて再度お試しいただくか、Instagram の DM からご連絡ください。';
        }
      } finally {
        btn.disabled = false;
      }
      return;
    }

    if (cfg.email) {
      const body = `お名前: ${data.name}\nご所属: ${data.org || '-'}\nメール: ${data.email}\n種別: ${data.type}\n\n${data.message}`;
      location.href = `mailto:${cfg.email}?subject=${encodeURIComponent('[AZAKEI] ' + data.type)}&body=${encodeURIComponent(body)}`;
      status.textContent = 'メールソフトを開きました。そのまま送信してください。';
      return;
    }

    status.innerHTML = 'フォームは現在準備中です。お手数ですが <a href="' + cfg.instagram.url + '" target="_blank" rel="noopener">Instagram（' + cfg.instagram.handle + '）の DM</a> からご連絡ください。';
  });
})();
