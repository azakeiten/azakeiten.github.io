/* ================================================================
   omakase.js — あそび場・経済ラボの「おまかせ」ルーレット（asobimap.js の「おまかせ」ボタンで、はじめて読みこむ）
   ・いま一覧に出ている遊び（なかまで絞りこんでいれば、その中）から、スロットのように 1 つを選ぶ
   ・「まだ遊んでいないものから」がオンなら、済のはんこがないものだけから選ぶ
   ・止まったら、その遊びの一字・名前・つかみの一言・時間を大きく出して、「これで遊ぶ」で開く
   ・見た目は omakase.css（このファイルが読みこむ）
   ================================================================ */
(function () {
  if (window.AZAKEI_OMAKASE) return;
  const v = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  if (!document.querySelector('link[href^="omakase.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'omakase.css?v=' + v; document.head.appendChild(l); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ROW = 64;
  let dlg = null, last = null, opener = null, onlyNew = true, spinning = false;
  const read = () => [...document.querySelectorAll('[data-asobimap] > li')].map(li => {
    const a = li.querySelector('a'), s = li.querySelector('.am-s');
    return { li, href: a.getAttribute('href'), seal: s ? s.textContent : '?', name: (li.querySelector('.am-body > b, b') || {}).textContent || '', hook: (li.querySelector('.am-hook') || {}).textContent || '', time: ((li.querySelector('.am-time') || {}).textContent || '').trim(), col: getComputedStyle(li).getPropertyValue('--c').trim() || (s ? getComputedStyle(s).color : '#333'), done: li.classList.contains('is-done'), shown: !li.hidden };
  });
  const row = x => `<li style="--c:${x.col}"><span>${x.seal}</span><b>${x.name}</b></li>`;
  const build = () => {
    dlg = document.createElement('div');
    dlg.className = 'omk'; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', 'おまかせで選ぶ');
    dlg.innerHTML = `<div class="omk-back" data-o="close"></div>
      <div class="omk-card">
        <button type="button" class="omk-x" data-o="close" aria-label="とじる">×</button>
        <p class="omk-k">どれにしよう？</p><p class="omk-h">おまかせルーレット</p>
        <div class="omk-machine"><div class="omk-win"><ul class="omk-reel" data-o="reel"></ul></div><span class="omk-lamp" aria-hidden="true"></span><span class="omk-lamp is-r" aria-hidden="true"></span></div>
        <div class="omk-pick" data-o="pick" aria-live="polite"></div>
        <label class="omk-new"><input type="checkbox" data-o="onlynew" /> まだ遊んでいないものから</label>
        <div class="omk-btns"><button type="button" class="omk-spin" data-o="spin">もう一回まわす</button><a class="omk-go" data-o="go" href="#">これで遊ぶ</a></div>
      </div>`;
    document.body.appendChild(dlg);
    dlg.addEventListener('click', e => {
      const t = e.target.closest('[data-o]'); if (!t) return;
      const o = t.dataset.o;
      if (o === 'close') close();
      else if (o === 'spin') spin();
      else if (o === 'go') { e.preventDefault(); const h = t.getAttribute('href'); close(true); if (h && h !== '#') location.hash = h; }
    });
    dlg.querySelector('[data-o="onlynew"]').addEventListener('change', e => { onlyNew = e.target.checked; });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { const f = [...dlg.querySelectorAll('button, a[href], input')].filter(x => !x.disabled && x.offsetParent); if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    });
  };
  const close = keep => {
    if (!dlg) return;
    dlg.classList.remove('is-open'); document.documentElement.classList.remove('omk-lock');
    setTimeout(() => { if (dlg && !dlg.classList.contains('is-open')) dlg.hidden = true; }, reduce ? 0 : 250);
    if (!keep && opener) try { opener.focus({ preventScroll: true }); } catch (e) {}
  };
  const spin = () => {
    if (spinning) return;
    const all = read().filter(x => x.shown), pool0 = all.length ? all : read();
    const fresh = pool0.filter(x => !x.done);
    const box = dlg.querySelector('[data-o="onlynew"]');
    box.disabled = !fresh.length; box.closest('label').classList.toggle('is-off', !fresh.length);
    let pool = onlyNew && fresh.length ? fresh : pool0;
    if (pool.length > 1 && last) pool = pool.filter(x => x.href !== last) || pool;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    last = pick.href;
    // リール：ランダムに 28 行ならべて、最後（下から 2 行目）を当たりにする
    const n = reduce ? 3 : 28, strip = [];
    for (let i = 0; i < n; i++) strip.push(pool0[Math.floor(Math.random() * pool0.length)]);
    strip[n - 2] = pick;
    const reel = dlg.querySelector('[data-o="reel"]'), pk = dlg.querySelector('[data-o="pick"]'), go = dlg.querySelector('[data-o="go"]');
    reel.innerHTML = strip.map(row).join('');
    reel.style.transition = 'none'; reel.style.transform = 'translateY(0)'; void reel.offsetWidth;
    pk.classList.remove('is-show'); pk.innerHTML = ''; go.classList.add('is-wait'); go.setAttribute('aria-disabled', 'true');
    spinning = true; dlg.classList.add('is-spinning');
    const end = () => {
      spinning = false; dlg.classList.remove('is-spinning');
      reel.children[n - 2].classList.add('is-hit');
      pk.innerHTML = `<span class="omk-seal" style="--c:${pick.col}">${pick.seal}</span><div><b>${pick.name}</b>${pick.hook ? `<small>${pick.hook}</small>` : ''}${pick.time ? `<em>${pick.time}</em>` : ''}${pick.done ? '<em class="is-done">遊んだことあり</em>' : ''}</div>`;
      pk.classList.add('is-show');
      go.href = pick.href; go.classList.remove('is-wait'); go.removeAttribute('aria-disabled');
      try { go.focus({ preventScroll: true }); } catch (e) {}
    };
    const y = -(n - 3) * ROW; // 当たりが、3 行の窓のまん中に来る
    if (reduce) { reel.style.transform = `translateY(${y}px)`; end(); return; }
    requestAnimationFrame(() => {
      reel.style.transition = 'transform 2.6s cubic-bezier(.12, .7, .14, 1)';
      reel.style.transform = `translateY(${y}px)`;
      setTimeout(end, 2650);
    });
  };
  window.AZAKEI_OMAKASE = btn => {
    opener = btn || document.activeElement;
    if (!dlg) build();
    dlg.hidden = false; void dlg.offsetWidth; dlg.classList.add('is-open'); document.documentElement.classList.add('omk-lock');
    const box = dlg.querySelector('[data-o="onlynew"]'); box.checked = onlyNew;
    spin();
  };
})();
