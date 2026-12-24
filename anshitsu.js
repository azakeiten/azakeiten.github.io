/* ================================================================
   anshitsu.js — 活動風景のはじまり：麻経の暗室（activities.html・[data-anshitsu]）
   ・フィルムを 1 こまえらぶ → 液の中でゆらすと、写真が浮かぶ → 写真の中の仕組みをさがす → 糸につるす
   ・7 枚そろうと、電気をつけられる。つるした写真は azakei_anshitsu に（この端末の中だけ）
   ・人の顔がはっきり写る写真は使わない。写っている物は写真で確かめた。困りごと・しかけ・すき間は、いまの麻経の見かた
   ・見た目は anshitsu.css。このファイルがなくても、下の写真の一覧は見られる
   ================================================================ */
(function () {
  const root = document.querySelector('[data-anshitsu]'); if (!root) return;
  const KEY = 'azakei_anshitsu', reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const D = [
    { f: 'hallway-wave', nm: '廊下の大波', x: 64, y: 62, r: 16, what: '大きな「麻経」の文字と、波', k: '教室がならぶ廊下では、どこが会場か見つけにくい。', s: '窓の下に大きな文字と波を貼って、目印にする。', g: '目立つ飾りがふえると、どれも目印ではなくなる。' },
    { f: 'rules-posters', nm: '廊下のポスター', x: 72, y: 50, r: 17, what: '「あなたは稼げる人？」の問いかけ', k: 'ルールの説明から始めると、通りすぎてしまう。', s: '先に問いかけて、足を止めてもらう。', g: '気になって来たのに答えがないと、がっかりする。' },
    { f: 'star-bills', nm: '柱のオリジナル券', x: 34, y: 67, r: 19, what: '部員がデザインした、オリジナルの券', k: '本物のお金では、気軽に賭けて遊べない。', s: '会場の中だけの券とチップで、遊べるようにする。', g: '会場の外では使えない。最後に、いっきに賭ける人が出る。' },
    { f: 'room-diagnosis', nm: '診断の壁', x: 27, y: 50, r: 19, what: '線をたどる、エコノミスト診断', k: '1 人ずつ説明していると、列ができてしまう。', s: '質問の線を自分でたどれば、答えに着くようにする。', g: '前に人が立つと、うしろの人は読めない。' },
    { f: 'room-paper', nm: 'カードゲームの卓', x: 37, y: 67, r: 17, what: '3〜4 人でかこむ、カードゲームの卓', k: '1 人ずつ遊ぶゲームだと、待つ人がふえる。', s: '3〜4 人で 1 つの卓をかこみ、4 ターンで終わりにする。', g: '順位で決まるので、はじめての人は不利になる。' },
    { f: 'board-special', nm: '特別時間の黒板', x: 12, y: 56, r: 13, what: '黒板の左にある、クイズの倍率の表', k: '同じむずかしさだけだと、あきる人も、こまる人も出る。', s: 'むずかしさを自分で選び、むずかしいほど倍率を上げる。', g: '倍率だけを見て、とどかない問題を選ぶ人が出る。' },
    { f: 'board-millionaire', nm: '本日の億万長者', x: 56, y: 56, r: 19, what: '1〜3 位の枚数を書いた、ランキング', k: 'チップをふやしても、だれにも知られないと、はりあいがない。', s: '上位 3 人の枚数を、黒板に書いて見えるようにする。', g: '1 位が遠すぎると、追いかける人がへる。' }
  ];
  let hung = []; try { hung = (JSON.parse(localStorage.getItem(KEY) || '[]') || []).filter(f => D.some(d => d.f === f)); } catch (e) {} hung = [...new Set(hung)];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(hung)); } catch (e) {} }, src = d => `photos/s/${d.f}.jpg`;
  const $ = s => root.querySelector(s), desk = $('.an-desk');
  desk.innerHTML = `<ol class="an-line" aria-label="つるした写真"></ol>
    <div class="an-main"><div class="an-tray"><div class="an-paper"><canvas width="800" height="600"></canvas><div class="an-hit"></div></div><span class="an-liq" aria-hidden="true"></span></div><div class="an-side" aria-live="polite"></div></div>
    <div class="an-film" role="group" aria-label="フィルム。1 こまえらぶ">${D.map((d, i) => `<button type="button" data-f="${i}"><img src="${src(d)}" alt=""><span>${i + 1}</span><b>${d.nm}</b></button>`).join('')}</div><div class="an-wall"></div>`;
  const cv = $('canvas'), cx = cv.getContext('2d'), side = $('.an-side'), tray = $('.an-tray'), paper = $('.an-paper'), hit = $('.an-hit');
  const off = document.createElement('canvas'), ox = off.getContext('2d'), mk = document.createElement('canvas'), mx = mk.getContext('2d'); mk.width = 80; mk.height = 60;
  let cur = -1, mode = 'pick', t = 0, img = null, noise = null, raf = 0, last = 0, sw = 0, px = null, miss = 0, lit = false;

  const line = () => { $('.an-line').innerHTML = D.map((d, i) => { const on = hung.includes(d.f); return `<li class="${on ? 'is-on' : ''}" style="--i:${i}">${on ? `<button type="button" data-f="${i}" aria-label="${d.nm}を、もう一度見る"><img src="${src(d)}" alt=""></button>` : ''}</li>`; }).join(''); root.querySelectorAll('.an-film [data-f]').forEach(b => { const d = D[+b.dataset.f]; b.classList.toggle('is-done', hung.includes(d.f)); b.setAttribute('aria-pressed', String(+b.dataset.f === cur)); }); };
  const say = h => { side.innerHTML = h; };
  const intro = () => { mode = 'pick'; cur = -1; root.dataset.mode = 'pick'; line(); const n = hung.length; say(n === D.length ? `<h2>7 枚、そろいました。</h2><p>部屋の電気をつけて、ならべて見てみましょう。</p><button type="button" class="an-b is-m" data-a="light">電気をつける</button><button type="button" class="an-b" data-a="reset">はじめから</button>` : n ? `<h2>あと ${D.length - n} 枚。</h2><p>下のフィルムから、次のこまをえらんでください。</p>` : `<h2>まだ、まっ白な紙です。</h2><p>下のフィルムから、1 こまえらんでください。写真が、液の中から浮かんできます。</p>`); blank(); };
  const blank = () => { cv.width = 800; cv.height = 600; paper.style.aspectRatio = '4 / 3'; cx.fillStyle = '#f4e9dc'; cx.fillRect(0, 0, 800, 600); hit.innerHTML = ''; };
  // 浮かびかた：なめらかなむらを作り、時間がたつほど広いところが見えてくる
  const field = () => { const g = Array.from({ length: 12 * 9 }, () => Math.random()), sm = v => v * v * (3 - 2 * v), a = new Float32Array(80 * 60), cxr = .3 + Math.random() * .4, cyr = .3 + Math.random() * .4; for (let y = 0; y < 60; y++) for (let x = 0; x < 80; x++) { const u = x / 80 * 10, v = y / 60 * 7, i = u | 0, j = v | 0, fx = sm(u - i), fy = sm(v - j), q = (m, n) => g[n * 12 + m], w = (q(i, j) * (1 - fx) + q(i + 1, j) * fx) * (1 - fy) + (q(i, j + 1) * (1 - fx) + q(i + 1, j + 1) * fx) * fy; a[y * 80 + x] = clamp(w * .55 + Math.hypot(x / 80 - cxr, y / 60 - cyr) * .62, 0, 1); } return a; };
  const paint = () => { const w = cv.width, h = cv.height; cx.fillStyle = '#f4e9dc'; cx.fillRect(0, 0, w, h); if (!img) return; const id = mx.createImageData(80, 60); for (let i = 0; i < 4800; i++) id.data[i * 4 + 3] = clamp((t * 1.5 - noise[i]) * 2.6, 0, 1) * 255; mx.putImageData(id, 0, 0); ox.globalCompositeOperation = 'source-over'; ox.clearRect(0, 0, w, h); ox.drawImage(img, 0, 0, w, h); ox.globalCompositeOperation = 'destination-in'; ox.imageSmoothingEnabled = true; ox.imageSmoothingQuality = 'high'; ox.drawImage(mk, 0, 0, w, h); cx.drawImage(off, 0, 0); };
  const shake = v => { if (mode !== 'dev') return; sw = Math.min(1, sw + v * 2.4); t += v; };
  const loop = now => { raf = 0; if (mode !== 'dev') return; const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; t += dt / 16; sw *= Math.exp(-dt * 1.7); if (!reduce) paper.style.transform = `translate(${(Math.sin(now / 190) * sw * 12).toFixed(1)}px,${(Math.cos(now / 260) * sw * 5).toFixed(1)}px) rotate(${(Math.sin(now / 230) * sw * 1.5).toFixed(2)}deg)`; paint(); const b = side.querySelector('.an-bar i'); if (b) b.style.width = clamp(t * 100, 0, 100) + '%'; if (t >= 1) return find(); raf = requestAnimationFrame(loop); };
  const pick = i => { cur = i; const d = D[i], im = new Image(); mode = 'load'; root.dataset.mode = 'dev'; lit = false; root.classList.remove('is-lit'); hit.innerHTML = ''; line(); say(`<h2>液の中で、ゆらす。</h2><p>紙の上で指やマウスを左右に動かすか、ボタンを何度か押してください。待っていても、ゆっくり浮かんできます。</p><div class="an-bar"><i></i></div><button type="button" class="an-b is-m" data-a="shake">ゆらす</button>`);
    im.onload = () => { if (cur !== i) return; img = im; cv.width = off.width = 800; cv.height = off.height = Math.round(800 * im.naturalHeight / im.naturalWidth); paper.style.aspectRatio = `${cv.width} / ${cv.height}`; noise = field(); t = 0; sw = .5; miss = 0; mode = 'dev'; last = performance.now(); if (!raf) raf = requestAnimationFrame(loop); };
    im.onerror = () => { if (cur === i) { intro(); say('<h2>写真が、届きませんでした。</h2><p>通信を確かめて、もう一度えらんでください。</p>'); } }; im.src = src(d);
    if (innerWidth < 820) tray.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); };
  const find = () => { t = 1; mode = 'find'; root.dataset.mode = 'find'; paper.style.transform = ''; cx.drawImage(img, 0, 0, cv.width, cv.height); say(`<h2>${D[cur].nm}</h2><p>この写真に、仕組みが 1 つ写っています。<b>どこでしょう？</b> ここだと思う所を押してください。</p><p class="an-hint"></p><button type="button" class="an-b" data-a="ans">こたえを見る</button>`); };
  const answer = () => { const d = D[cur], last = hung.length === D.length - 1 && !hung.includes(d.f); mode = 'ans'; root.dataset.mode = 'ans'; hit.innerHTML = `<i class="an-ring" style="left:${d.x}%;top:${d.y}%;width:${d.r * 2}%"></i>`; say(`<h2>${d.what}</h2><dl><dt>困りごと</dt><dd>${d.k}</dd><dt>しかけ</dt><dd>${d.s}</dd><dt>すき間</dt><dd>${d.g}</dd></dl><button type="button" class="an-b is-m" data-a="hang">${hung.includes(d.f) ? 'フィルムにもどる' : last ? '最後の 1 枚を、つるす' : '糸に、つるす'}</button>`); };
  const hang = () => { const d = D[cur]; if (!hung.includes(d.f)) { hung.push(d.f); save(); } const f = d.f; intro(); const li = $(`.an-line li:nth-child(${D.findIndex(q => q.f === f) + 1})`); li.classList.add('is-new'); };
  const light = v => { lit = v; root.classList.toggle('is-lit', v); $('.an-wall').innerHTML = v ? D.map((d, i) => `<figure style="--i:${i}"><img src="${src(d)}" alt="${d.nm}"><figcaption><b>${d.nm}</b>${d.s}</figcaption></figure>`).join('') : ''; if (v) say(`<h2>ぜんぶ、だれかの工夫でした。</h2><p>何気ない写真の中にも、困りごとから生まれた仕組みが写っています。次は、あなたの教室の写真でも、さがしてみてください。</p><a class="an-b is-m" href="azakei.html#sekkei">しかけを考えてみる</a><button type="button" class="an-b" data-a="dark">電気をけす</button>`); else intro(); };
  root.addEventListener('click', e => { const f = e.target.closest('[data-f]'), a = e.target.closest('[data-a]'); if (f) return pick(+f.dataset.f); if (!a) return; const k = a.dataset.a;
    if (k === 'shake') shake(.13); else if (k === 'ans') answer(); else if (k === 'hang') hang(); else if (k === 'light') light(true); else if (k === 'dark') light(false); else if (k === 'reset') { hung = []; try { localStorage.removeItem(KEY); } catch (er) {} intro(); }
    if (k !== 'shake') { const n = side.querySelector('.is-m, .an-b'); if (n) n.focus({ preventScroll: true }); } });
  tray.addEventListener('pointermove', e => { if (px !== null) shake(Math.min(60, Math.abs(e.clientX - px)) / 3800); px = e.clientX; }); tray.addEventListener('pointerleave', () => { px = null; });
  paper.addEventListener('click', e => { if (mode !== 'find') return; const r = paper.getBoundingClientRect(), d = D[cur], x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100, as = r.height / r.width; if (Math.hypot(x - d.x, (y - d.y) * as) <= d.r) return answer(); miss++; const m = document.createElement('i'); m.className = 'an-miss'; m.style.left = x + '%'; m.style.top = y + '%'; hit.append(m); const dx = d.x - x, dy = (d.y - y) * as; side.querySelector('.an-hint').textContent = `おしい。もう少し、${Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? '右' : '左') : (dy > 0 ? '下' : '上')}のほうです。`; });
  root.classList.add('is-js'); intro();
  window.AZAKEI_ANSHITSU = { D };   // 点検用
})();
