/* ================================================================
   jitensha.js — 経済ラボ「シェアサイクル、なぜ坂の上に自転車がない？」（sim.html#jitensha・近づいてから読みこむ）
   ・たとえの坂の町：上から 団地・学校・公園・商店街・駅前 の 5 つの駐輪場（各 12 台まで）、自転車は 40 台
   ・朝 7 時から夕方 6 時まで 1 時間ごと。下り坂はみんな自転車に乗るが、上り坂は多くの人がバスや徒歩にする
   ・だから自転車は、だんだん坂の下にたまる。坂の上では借りられず、坂の下では返せない
   ・しかけは 4 つ（仕組みの設計室と同じ 4 種類）。いくつでも組み合わせられる。どれにも「すき間」がある
   ・数字はすべて、たとえ。同じ設定なら同じ結果（乱数の種を固定）。見た目は kobai.css・gyoretsu.css を借りて jitensha.css で足す
   ================================================================ */
(function () {
  const box = document.querySelector('[data-jitensha]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  ['kobai.css', 'gyoretsu.css', 'kasa.css', 'jitensha.css'].forEach(f => { if (!document.querySelector(`link[href^="${f}"]`)) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = f + '?v=' + ver; document.head.appendChild(l); } });
  const KEY = 'azakei_jitensha';
  const ST = ['団地', '学校', '公園', '商店街', '駅前'], CAP = 12, START = 8, STEPS = 11, UP = 0.3;
  const LV = {
    gohobi: { s: '得', name: '坂の上に返すとポイント', idea: '上り坂の駐輪場に返すと、次に使えるポイントがもらえる。', gap: 'ポイントのぶん、お金がかかる。坂がきつい人や小さい子は、ポイントがあっても上れない。' },
    bassoku: { s: '損', name: '駅前・商店街に返すと追加料金', idea: '自転車がたまりやすい坂の下に返すときは、少し高くなる。', gap: '坂の下に住む人や、駅を使う人ほど損をする。いちばん使いたい場所が、いちばん高くなる。' },
    mieru: { s: '見', name: 'アプリで残りの台数を見せる', idea: 'どの駐輪場に何台あるか、どこが空いているかを、スマホで見られる。空なら、半分くらいの人がとなりへ歩く。', gap: '自転車が下にたまる流れそのものは変わらない。となりまで歩くのは、坂の上ではつらい。' },
    kantan: { s: '楽', name: 'トラックで坂の上へ運ぶ', idea: '昼と夕方の 2 回、多い駐輪場から少ない駐輪場へ、トラックで運ぶ。', gap: '運ぶ人とトラックの費用がかかり、排気ガスも出る。運ぶまでのあいだは、足りないまま。' }
  };
  const st = { lv: [], n: 5 };
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let done = []; try { done = JSON.parse(localStorage.getItem(KEY + '_m') || '[]'); } catch (e) {}

  function run(lv = st.lv) {
    const r = rng(4243 + st.n * 17), on = k => lv.includes(k);
    const up = on('gohobi') ? UP + 0.3 : UP;
    const b = Array(5).fill(START);
    let miss = 0, full = 0, rides = 0, walked = 0, moved = 0;
    const snap = [b.slice()], missAt = [];
    for (let t = 0; t < STEPS; t++) {
      let m = 0;
      for (let i = 0; i < 5; i++) {
        const want = Math.round(st.n * (0.7 + r() * 0.6));
        for (let k = 0; k < want; k++) {
          let d = Math.floor(r() * 4); if (d >= i) d++;
          if (d < i && r() > up) continue; // 上り坂は、多くの人がバスや徒歩にする
          if (on('bassoku') && d >= 3 && d > i && r() < 0.4) d = Math.max(i + 1, 2); // 追加料金をさけて、少し手前に返す
          let from = i;
          if (b[i] === 0) {
            const nb = on('mieru') && r() < 0.5 ? [i - 1, i + 1].filter(x => x >= 0 && x < 5 && b[x] > 0)[0] : undefined;
            if (nb === undefined) { miss++; m++; continue; }
            from = nb; walked++;
          }
          b[from]--; rides++;
          if (b[d] >= CAP) { if (!on('mieru')) full++; const dd = d; d = [0, 1, 2, 3, 4].filter(j => b[j] < CAP).sort((x, y) => Math.abs(x - dd) - Math.abs(y - dd))[0]; }
          b[d]++;
        }
      }
      if (on('kantan') && (t === 4 || t === 7)) {
        for (let q = 0; q < 2; q++) { const hi = b.indexOf(Math.max(...b)), lo = b.indexOf(Math.min(...b)); const mv = Math.min(5, Math.floor((b[hi] - b[lo]) / 2)); b[hi] -= mv; b[lo] += mv; moved += mv; }
      }
      snap.push(b.slice()); missAt.push(m);
    }
    return { miss, full, rides, walked, moved, snap, missAt, work: lv.length, last: b };
  }

  const MIS = [
    ['half', '約 5 人以上の日に、借りられなかった人を、何もしないときの半分以下に', s => st.n >= 5 && s.miss * 2 <= run([]).miss],
    ['full', '約 5 人以上の日に、返せなかった人を 0 に', s => st.n >= 5 && s.full === 0],
    ['one', 'しかけ 1 つだけで、借りられなかった人を何もしないときより 3 割以上へらす', s => st.lv.length === 1 && s.miss <= run([]).miss * 0.7]
  ];
  // 坂の絵：左上から右下へ。駐輪場は坂の上に置く
  const PX = [70, 190, 310, 430, 550], PY = [70, 108, 146, 184, 222];
  const hill = `<path class="jt-hill" d="M0 ${PY[0] + 26} ${PX.map((x, i) => `L${x} ${PY[i] + 26}`).join(' ')} L600 ${PY[4] + 30} L600 270 L0 270Z"/>`;
  const rack = i => `<g class="jt-st" data-st="${i}" transform="translate(${PX[i] - 39} ${PY[i] - 22})">${Array.from({ length: CAP }, (_, k) => `<rect x="${(k % 6) * 13}" y="${Math.floor(k / 6) * 13}" width="11" height="11" rx="3"/>`).join('')}<text x="39" y="-8" text-anchor="middle">${ST[i]}</text><text class="jt-c" x="39" y="44" text-anchor="middle"></text></g>`;
  const seg = (k, opts) => `<div class="kb-seg" role="radiogroup">${opts.map(([v, t]) => `<button type="button" role="radio" data-k="${k}" data-v="${v}" aria-checked="${st[k] === v}">${t}</button>`).join('')}</div>`;
  box.innerHTML = `<div class="kb-panel">
      <div class="kb-ctl">
        <div class="kb-q"><p>しかけ<small>いくつでも組み合わせられる</small></p><div class="ks-lv">${Object.keys(LV).map(k => `<button type="button" aria-pressed="false" data-lv="${k}"><i aria-hidden="true">${LV[k].s}</i>${LV[k].name}</button>`).join('')}</div></div>
        <div class="kb-q"><p>1 時間に、それぞれの駐輪場から乗りたい人<small>自転車は 40 台、各駐輪場 12 台まで</small></p>${seg('n', [[3, '約 3 人'], [5, '約 5 人'], [7, '約 7 人']])}</div>
        <ul class="kb-mis" aria-label="目標">${MIS.map(m => `<li data-m="${m[0]}"><i aria-hidden="true"></i>${m[1]}</li>`).join('')}</ul>
      </div>
      <div class="kb-out">
        <p class="kb-oh">坂の町の駐輪場（夕方 6 時の台数）</p>
        <div class="jt-map" role="img" data-k="map"><svg viewBox="0 0 600 270" aria-hidden="true"><defs><linearGradient id="jtsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfeaf4"/><stop offset="1" stop-color="#fbf6ea"/></linearGradient></defs><rect width="600" height="270" fill="url(#jtsky)"/>${hill}<path class="jt-arrow" d="M120 60 Q330 40 520 150" /><text class="jt-at" x="300" y="34" text-anchor="middle">下り坂は、みんな自転車</text>${PX.map((_, i) => rack(i)).join('')}</svg><p class="gy-tag" data-k="tag"></p></div>
        <label class="jt-time"><span class="jt-tl">時刻を動かす</span><input type="range" min="0" max="${STEPS}" value="${STEPS}" step="1" data-k="t" /><span data-k="clock"></span></label>
        <div class="gy-acts"><button type="button" class="gy-btn" data-play>1 日を再生する</button><button type="button" class="gy-btn is-ghost" data-cmp aria-expanded="false">しかけをくらべる</button></div>
        <div class="gy-cmp" data-k="cmp" hidden></div>
        <dl class="kb-stats" aria-live="polite">
          <div><dt>借りられなかった人</dt><dd data-s="miss"></dd></div>
          <div><dt>返せなかった人</dt><dd data-s="full"></dd></div>
          <div><dt>乗った回数</dt><dd data-s="rides"></dd></div>
          <div><dt>係の仕事</dt><dd data-s="work"></dd></div>
        </dl>
        <p class="kb-say" data-k="say" aria-live="polite"></p>
        <div class="ks-gaps" data-k="gaps"></div>
      </div>
    </div>
    <p class="kb-note">たとえの坂の町で、1 日を計算したシミュレーションです。乗りたい人の数、上り坂で自転車を使う人の割合（3 割）、しかけの効き目は、考え方の例として置いた数字です。実際のシェアサイクルを調べたものではありません。<a href="sekkeishitsu.html#zukan">世の中の仕組み図鑑</a>も見てみよう。</p>`;

  const clock = t => `${7 + t} 時`;
  function draw(s, t = STEPS) {
    const b = s.snap[t];
    box.querySelectorAll('.jt-st').forEach((g, i) => {
      g.querySelectorAll('rect').forEach((rc, k) => rc.classList.toggle('is-on', k < b[i]));
      g.classList.toggle('is-empty', b[i] === 0); g.classList.toggle('is-full', b[i] >= CAP);
      g.querySelector('.jt-c').textContent = b[i] === 0 ? '空っぽ' : b[i] >= CAP ? '満車' : `${b[i]} 台`;
    });
    const tr = box.querySelector('[data-k="t"]'); tr.value = t;
    box.querySelector('[data-k="clock"]').textContent = t === 0 ? '朝 7 時（はじめは 8 台ずつ）' : `${clock(t)}まで`;
    box.querySelector('.kb-oh').textContent = `坂の町の駐輪場（${t === 0 ? '朝 7 時' : t === STEPS ? '夕方 6 時' : clock(t)}の台数）`;
  }
  let timer = null, last = null;
  function stop() { if (timer) { clearInterval(timer); timer = null; } box.classList.remove('is-playing'); const p = box.querySelector('[data-play]'); if (p) p.textContent = '1 日を再生する'; }
  function play() {
    if (timer) { stop(); update(); return; }
    const s = last || run();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(s); return; }
    let k = 0; box.classList.add('is-playing'); box.querySelector('[data-play]').textContent = 'とめる';
    const tag = box.querySelector('[data-k="tag"]');
    draw(s, 0); tag.textContent = '朝 7 時';
    timer = setInterval(() => {
      k++; draw(s, k);
      tag.textContent = `${clock(k)}　${s.missAt[k - 1] ? `借りられなかった ${s.missAt[k - 1]} 人` : 'みんな借りられた'}`;
      if (k >= STEPS) { stop(); update(); }
    }, 420);
  }
  function compare() {
    const el = box.querySelector('[data-k="cmp"]');
    const rows = [['none', '何もしない', []]].concat(Object.keys(LV).map(k => [k, LV[k].name, [k]]));
    if (st.lv.length > 1) rows.push(['cur', 'いまの組み合わせ', st.lv.slice()]);
    const res = rows.map(([k, nm, lv]) => ({ k, nm, s: run(lv) }));
    const best = { miss: Math.min(...res.map(r => r.s.miss)), full: Math.min(...res.map(r => r.s.full)), rides: Math.max(...res.map(r => r.s.rides)) };
    const td = (v, bb, u) => `<td class="${v === bb ? 'is-best' : ''}">${v}<small>${u}</small></td>`;
    const cur = st.lv.length === 1 ? st.lv[0] : st.lv.length ? 'cur' : 'none';
    el.innerHTML = `<table><caption>1 時間に約 ${st.n} 人が乗りたい日（金色がいちばんよい値）</caption><thead><tr><th scope="col">しかけ</th><th scope="col">借りられず</th><th scope="col">返せず</th><th scope="col">乗った回数</th><th scope="col">係の仕事</th></tr></thead><tbody>${res.map(({ k, nm, s }) => `<tr class="${k === cur ? 'is-cur' : ''}"><th scope="row">${nm}</th>${td(s.miss, best.miss, '人')}${td(s.full, best.full, '人')}${td(s.rides, best.rides, '回')}<td>${s.work}<small>つ</small></td></tr>`).join('')}</tbody></table>`;
  }
  function say(s) {
    const z = run([]), t = [];
    if (!st.lv.length) {
      t.push(`何もしないと、夕方には団地 ${s.last[0]} 台・駅前 ${s.last[4]} 台。借りられなかった人は ${s.miss} 人、満車で返せなかった人は ${s.full} 人。`);
      t.push('だれもわるいことはしていないのに、下り坂は乗り、上り坂は乗らないという、ふつうの選び方の積み重ねで、自転車は坂の下にたまっていく。');
    } else {
      t.push(`何もしないときとくらべて、借りられなかった人は ${z.miss} → ${s.miss} 人、返せなかった人は ${z.full} → ${s.full} 人。`);
      if (s.miss > z.miss) t.push('このしかけでは、かえって借りられない人がふえた。たまる場所が、坂の途中にずれただけかもしれない。');
      if (s.moved) t.push(`トラックで ${s.moved} 台を運んだ。`);
      if (s.walked) t.push(`アプリを見て、となりの駐輪場まで歩いた人が ${s.walked} 人。`);
      if (st.lv.length >= 3) t.push(`しかけを重ねるほど、お金と係の仕事がふえる（いま ${s.work} つ）。`);
    }
    if (st.n === 3) t.push('乗りたい人が少ない日は、たまる速さもゆっくり。しかけが要るかどうかは、使われ方しだい。');
    return t.join(' ');
  }
  function update() {
    const s = run(); last = s;
    draw(s);
    const cmp = box.querySelector('[data-k="cmp"]'); if (!cmp.hidden) compare();
    box.querySelector('[data-k="map"]').setAttribute('aria-label', `夕方 6 時の台数は、上から ${ST.map((n, i) => `${n} ${s.last[i]} 台`).join('、')}。`);
    box.querySelector('[data-k="tag"]').textContent = `借りられなかった ${s.miss} 人`;
    const q = k => box.querySelector(`[data-s="${k}"]`);
    q('miss').innerHTML = `${s.miss}<small>人</small>`; q('full').innerHTML = `${s.full}<small>人</small>`;
    q('rides').innerHTML = `${s.rides}<small>回</small>`; q('work').innerHTML = `${s.work}<small>つ</small>`;
    box.querySelector('[data-k="say"]').textContent = say(s);
    const g = box.querySelector('[data-k="gaps"]');
    g.innerHTML = st.lv.length ? `<p class="ks-gh">いまのしかけの「すき間」</p><ul>${st.lv.map(k => `<li><i aria-hidden="true">${LV[k].s}</i><span><b>${LV[k].name}</b>${LV[k].idea}</span><em>${LV[k].gap}</em></li>`).join('')}</ul>` : '';
    if (window.AZAKEI_NOTE) st.lv.forEach(k => window.AZAKEI_NOTE('jitensha-' + k));
    MIS.forEach(m => { if (m[2](s) && !done.includes(m[0])) done.push(m[0]); });
    try { localStorage.setItem(KEY + '_m', JSON.stringify(done)); localStorage.setItem(KEY, String(done.length)); } catch (e) {}
    box.querySelectorAll('[data-m]').forEach(li => { li.classList.toggle('is-done', done.includes(li.dataset.m)); li.classList.toggle('is-now', MIS.find(m => m[0] === li.dataset.m)[2](s)); });
    if (done.length === 3 && !box.querySelector('.kb-end')) {
      const end = document.createElement('p'); end.className = 'kb-end';
      end.textContent = '3 つの目標を、ぜんぶ見つけました。自転車が坂の下にたまるのは、だれかのせいではなく、みんなのふつうの選び方の結果です。そういう困りごとには、人の選び方を少し動かすしかけと、足りないぶんを直接おぎなうしかけを組み合わせるのが効きます。';
      box.querySelector('.kb-out').appendChild(end);
      window.AZAKEI_TALK && window.AZAKEI_TALK(end, 'jitensha', 'top');
    }
  }
  box.addEventListener('click', e => {
    if (e.target.closest('[data-play]')) { play(); return; }
    const c = e.target.closest('[data-cmp]');
    if (c) { const el = box.querySelector('[data-k="cmp"]'); el.hidden = !el.hidden; c.setAttribute('aria-expanded', String(!el.hidden)); c.textContent = el.hidden ? 'しかけをくらべる' : 'くらべるのをとじる'; if (!el.hidden) compare(); return; }
    const L = e.target.closest('[data-lv]');
    if (L) { stop(); const k = L.dataset.lv; st.lv = st.lv.includes(k) ? st.lv.filter(x => x !== k) : Object.keys(LV).filter(x => x === k || st.lv.includes(x)); L.setAttribute('aria-pressed', String(st.lv.includes(k))); update(); return; }
    const b = e.target.closest('[data-k][data-v]'); if (!b) return;
    stop(); st[b.dataset.k] = +b.dataset.v;
    box.querySelectorAll(`[data-k="${b.dataset.k}"]`).forEach(x => x.setAttribute('aria-checked', x === b));
    update();
  });
  box.addEventListener('input', e => { if (e.target.matches('[data-k="t"]') && last) { stop(); draw(last, +e.target.value); } });
  update();
})();
