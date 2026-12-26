/* ================================================================
   kasa.js — 経済ラボ「貸し傘、なぜ消える？」（sim.html#kasa・近づいてから読みこむ）
   ・たとえの学校：昇降口に貸し傘 40 本。梅雨の 30 日（学校のある日）のうち、雨の日に傘を忘れた人が借りる
   ・借りた傘は、毎日ある確率で返ってくる。いくらかは、家に置いたまま戻らない（どちらも、たとえの数字）
   ・しかけは 4 つ（仕組みの設計室と同じ 4 種類）。いくつでも組み合わせられる。どれにも「すき間」がある
   ・目標 3 つ／1 か月を再生／しかけ 1 つずつをくらべる表。同じ設定なら同じ結果（乱数の種を固定）
   ・見た目は kobai.css と gyoretsu.css を借りて、kasa.css で足す
   ================================================================ */
(function () {
  const box = document.querySelector('[data-kasa]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  ['kobai.css', 'gyoretsu.css', 'kasa.css'].forEach(f => { if (!document.querySelector(`link[href^="${f}"]`)) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = f + '?v=' + ver; document.head.appendChild(l); } });
  const KEY = 'azakei_kasa';
  const DAYS = 30, STOCK = 40;
  // 雨の日（1）と晴れ・くもりの日（0）。たとえの梅雨の 6 週間
  const RAIN = '110110011101001110110110011010'.split('').map(Number);
  const BASE = { back: 0.3, lose: 0.1 };
  const LV = {
    gohobi: { s: '得', name: '100 円あずかる', work: 1, back: 0.2, lose: 0.35, idea: '借りるときに 100 円をあずかり、返したら 100 円を返す。', gap: 'その日 100 円を持っていない人は、借りられずにぬれて帰る。お金を預かる係も必要。' },
    bassoku: { s: '損', name: '返さないと次は借りられない', work: 1, back: 0.12, lose: 0.6, idea: '1 週間返さなかった人は、次の雨の日に借りられない。', gap: 'うっかりした人ほど、次の雨の日に困る。だれが返していないか、記録をつける手間もかかる。' },
    mieru: { s: '見', name: '残りの本数を見える化', work: 1, back: 0.05, lose: 0.7, idea: '傘立てに「のこり ○ 本」の札をかけ、毎日書きかえる。', gap: '効き目はおだやか。札を書きかえる人がいないと、すぐ古い数字になる。' },
    kantan: { s: '楽', name: '各階に返却箱', work: 1, back: 0.3, lose: 0.85, idea: '昇降口まで行かなくても、教室の近くの箱に返せる。', gap: '箱から傘立てへ運ぶ係が必要。運ぶのがおくれると、傘はあるのに借りられない。' }
  };
  const st = { lv: [], n: 15 };
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let done = []; try { done = JSON.parse(localStorage.getItem(KEY + '_m') || '[]'); } catch (e) {}

  function run(lv = st.lv) {
    const r = rng(7919 + st.n * 31);
    const on = k => lv.includes(k);
    let back = BASE.back, lose = BASE.lose;
    lv.forEach(k => { back += LV[k].back; lose *= LV[k].lose; });
    back = Math.min(back, 0.9);
    let stock = STOCK, pend = 0, out = [], lost = 0, wet = 0, nocoin = 0, banned = 0, borrowed = 0;
    const stocks = [], wets = [];
    for (let d = 0; d < DAYS; d++) {
      // 返ってくる（返却箱に入った傘の一部は、運ばれて翌日に傘立てへ）
      stock += pend; pend = 0;
      out = out.filter(u => { if (u.lost || r() >= back) return true; if (on('kantan') && r() < 0.25) pend++; else stock++; return false; });
      let w = 0;
      if (RAIN[d]) {
        const need = Math.round(st.n * (0.75 + r() * 0.5));
        for (let i = 0; i < need; i++) {
          if (on('gohobi') && r() < 0.12) { w++; nocoin++; continue; }
          if (on('bassoku') && r() < 0.05) { w++; banned++; continue; }
          if (stock <= 0) { w++; continue; }
          stock--; borrowed++;
          const isLost = r() < lose;
          if (isLost) lost++;
          out.push({ lost: isLost });
        }
      }
      wet += w; wets.push(w); stocks.push(stock);
    }
    const work = lv.reduce((a, k) => a + LV[k].work, 0);
    return { wet, lost, left: stock, work, stocks, wets, nocoin, banned, borrowed, empty: stocks.filter((s, i) => RAIN[i] && s === 0).length };
  }

  const MIS = [
    ['lost', '1 か月で、なくなる傘を 5 本以下に', s => s.lost <= 5],
    ['wet', '傘を忘れる人が約 15 人以上の月に、ぬれて帰る人を 15 人以下に', s => st.n >= 15 && s.wet <= 15],
    ['lean', 'しかけ 2 つ以下で、ぬれる人もなくなる傘も、何もしないときの半分以下に', s => { if (st.lv.length > 2 || !st.lv.length) return false; const z = run([]); return s.wet * 2 <= z.wet && s.lost * 2 <= z.lost; }]
  ];
  const seg = (k, opts) => `<div class="kb-seg" role="radiogroup">${opts.map(([v, t]) => `<button type="button" role="radio" data-k="${k}" data-v="${v}" aria-checked="${st[k] === v}">${t}</button>`).join('')}</div>`;
  box.innerHTML = `<div class="kb-panel">
      <div class="kb-ctl">
        <div class="kb-q"><p>しかけ<small>いくつでも組み合わせられる</small></p><div class="ks-lv">${Object.keys(LV).map(k => `<button type="button" aria-pressed="false" data-lv="${k}"><i aria-hidden="true">${LV[k].s}</i>${LV[k].name}</button>`).join('')}</div></div>
        <div class="kb-q"><p>雨の日に傘を忘れる人<small>貸し傘は 40 本</small></p>${seg('n', [[10, "約 10 人"], [15, "約 15 人"], [20, "約 20 人"]])}</div>
        <ul class="kb-mis" aria-label="目標">${MIS.map(m => `<li data-m="${m[0]}"><i aria-hidden="true"></i>${m[1]}</li>`).join('')}</ul>
      </div>
      <div class="kb-out">
        <p class="kb-oh">夕方の傘立てに残っている本数（学校のある日ごと）</p>
        <div class="gy-chart ks-chart" role="img" data-k="chart">
          <div class="gy-bars">${Array.from({ length: DAYS }, () => '<span><i></i></span>').join('')}</div>
          <div class="ks-rain" aria-hidden="true">${RAIN.map(x => `<b class="${x ? 'is-rain' : ''}"></b>`).join('')}</div>
          <div class="ks-weeks" aria-hidden="true">${[1, 2, 3, 4, 5, 6].map(w => `<small>${w} 週目</small>`).join('')}</div>
          <p class="gy-tag" data-k="tag"></p>
        </div>
        <div class="gy-acts"><button type="button" class="gy-btn" data-play>1 か月を再生する</button><button type="button" class="gy-btn is-ghost" data-cmp aria-expanded="false">しかけをくらべる</button></div>
        <div class="gy-cmp" data-k="cmp" hidden></div>
        <p class="gy-leg" aria-hidden="true"><span class="ks-l1">傘立ての傘</span><span class="ks-l2">雨の日</span></p>
        <dl class="kb-stats" aria-live="polite">
          <div><dt>ぬれて帰った人</dt><dd data-s="wet"></dd></div>
          <div><dt>なくなった傘</dt><dd data-s="lost"></dd></div>
          <div><dt>月末に残った傘</dt><dd data-s="left"></dd></div>
          <div><dt>係の仕事</dt><dd data-s="work"></dd></div>
        </dl>
        <p class="kb-say" data-k="say" aria-live="polite"></p>
        <div class="ks-gaps" data-k="gaps"></div>
      </div>
    </div>
    <p class="kb-note">たとえの学校で、1 か月を計算したシミュレーションです。返ってくる割合、戻らない割合、しかけの効き目、100 円を持っていない人の割合などは、考え方の例として置いた数字です。実際の学校を調べたものではありません。<a href="sekkeishitsu.html#sekkei">仕組みの設計室</a>で、自分の困りごとのしかけも描けます。</p>`;

  function say(s) {
    const z = run([]), t = [];
    if (!st.lv.length) {
      t.push(`何もしないと、1 か月で ${s.lost} 本が戻らず、傘立てが空の雨の日が ${s.empty} 日あった。`);
      t.push('借りた人がわるいというより、「返さなくても、だれも困らないように見える」のが原因。みんなで使うものは、少しずつ減っていきやすい。');
    } else {
      t.push(`何もしないときとくらべて、なくなった傘は ${z.lost} → ${s.lost} 本、ぬれた人は ${z.wet} → ${s.wet} 人。`);
      if (s.nocoin) t.push(`ただし、100 円を持っていなくて借りられなかった人が ${s.nocoin} 人いた。`);
      if (s.banned) t.push(`返していなくて借りられなかった人が ${s.banned} 人いた。`);
      if (st.lv.length >= 3) t.push(`しかけを重ねるほど、係の仕事もふえる（いま ${s.work} つ）。続けられる仕組みかどうかも大事。`);
    }
    if (st.n === 10) t.push('忘れる人が少ない月は、何もしなくても足りることが多い。しかけが要るかどうかは、困りごとの大きさで決まる。');
    return t.join(' ');
  }
  let timer = null, last = null;
  function draw(s, upto = DAYS) {
    box.querySelectorAll('.ks-chart .gy-bars i').forEach((b, i) => { b.style.height = (i < upto ? Math.max(1, s.stocks[i] / STOCK * 100) : 0) + '%'; b.classList.toggle('is-zero', i < upto && s.stocks[i] === 0); });
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } box.classList.remove('is-playing'); const p = box.querySelector('[data-play]'); if (p) p.textContent = '1 か月を再生する'; }
  function play() {
    if (timer) { stop(); update(); return; }
    const s = last || run();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(s); return; }
    let k = 0; box.classList.add('is-playing'); box.querySelector('[data-play]').textContent = 'とめる';
    const tag = box.querySelector('[data-k="tag"]');
    draw(s, 0);
    timer = setInterval(() => {
      k++; draw(s, k);
      tag.textContent = `${k} 日目${RAIN[k - 1] ? '（雨）' : ''}　残り ${s.stocks[k - 1]} 本${s.wets[k - 1] ? `・ぬれた ${s.wets[k - 1]} 人` : ''}`;
      if (k >= DAYS) { stop(); update(); }
    }, 200);
  }
  function compare() {
    const el = box.querySelector('[data-k="cmp"]');
    const rows = [['なし', '何もしない', []]].concat(Object.keys(LV).map(k => [k, LV[k].name, [k]]));
    if (st.lv.length > 1) rows.push(['cur', 'いまの組み合わせ', st.lv.slice()]);
    const res = rows.map(([k, nm, lv]) => ({ k, nm, lv, s: run(lv) }));
    const best = { wet: Math.min(...res.map(r => r.s.wet)), lost: Math.min(...res.map(r => r.s.lost)), left: Math.max(...res.map(r => r.s.left)) };
    const td = (v, b, u) => `<td class="${v === b ? 'is-best' : ''}">${v}<small>${u}</small></td>`;
    const cur = st.lv.length === 1 ? st.lv[0] : st.lv.length ? 'cur' : 'なし';
    el.innerHTML = `<table><caption>忘れる人が約 ${st.n} 人の月（金色がいちばんよい値）</caption><thead><tr><th scope="col">しかけ</th><th scope="col">ぬれた人</th><th scope="col">なくなった傘</th><th scope="col">残った傘</th><th scope="col">係の仕事</th></tr></thead><tbody>${res.map(({ k, nm, s }) => `<tr class="${k === cur ? 'is-cur' : ''}"><th scope="row">${nm}</th>${td(s.wet, best.wet, '人')}${td(s.lost, best.lost, '本')}${td(s.left, best.left, '本')}<td>${s.work}<small>つ</small></td></tr>`).join('')}</tbody></table>`;
  }
  function update() {
    const s = run(); last = s;
    draw(s);
    const cmp = box.querySelector('[data-k="cmp"]'); if (!cmp.hidden) compare();
    box.querySelector('[data-k="chart"]').setAttribute('aria-label', `月末に残った傘は ${s.left} 本。傘立てが空だった雨の日は ${s.empty} 日。`);
    box.querySelector('[data-k="tag"]').textContent = s.empty ? `空っぽの雨の日 ${s.empty} 日` : '雨の日に空っぽになる日はなかった';
    const q = k => box.querySelector(`[data-s="${k}"]`);
    q('wet').innerHTML = `${s.wet}<small>人</small>`;
    q('lost').innerHTML = `${s.lost}<small>本</small>`;
    q('left').innerHTML = `${s.left}<small>/ 40 本</small>`;
    q('work').innerHTML = `${s.work}<small>つ</small>`;
    box.querySelector('[data-k="say"]').textContent = say(s);
    const g = box.querySelector('[data-k="gaps"]');
    g.innerHTML = st.lv.length ? `<p class="ks-gh">いまのしかけの「すき間」</p><ul>${st.lv.map(k => `<li><i aria-hidden="true">${LV[k].s}</i><span><b>${LV[k].name}</b>${LV[k].idea}</span><em>${LV[k].gap}</em></li>`).join('')}</ul>` : '';
    if (window.AZAKEI_NOTE) st.lv.forEach(k => window.AZAKEI_NOTE('kasa-' + k));
    MIS.forEach(m => { if (m[2](s) && !done.includes(m[0])) done.push(m[0]); });
    try { localStorage.setItem(KEY + '_m', JSON.stringify(done)); localStorage.setItem(KEY, String(done.length)); } catch (e) {}
    box.querySelectorAll('[data-m]').forEach(li => { li.classList.toggle('is-done', done.includes(li.dataset.m)); li.classList.toggle('is-now', MIS.find(m => m[0] === li.dataset.m)[2](s)); });
    if (done.length === 3 && !box.querySelector('.kb-end')) {
      const end = document.createElement('p'); end.className = 'kb-end';
      end.textContent = '3 つの目標を、ぜんぶ見つけました。いちばん強いしかけが、いちばんよい仕組みとはかぎりません。すき間が小さく、係が続けられるしかけを選ぶのが、仕組みづくりのコツです。';
      box.querySelector('.kb-out').appendChild(end);
      window.AZAKEI_TALK && window.AZAKEI_TALK(end, 'kasa', 'top');
    }
  }
  box.addEventListener('click', e => {
    if (e.target.closest('[data-play]')) { play(); return; }
    const c = e.target.closest('[data-cmp]');
    if (c) { const el = box.querySelector('[data-k="cmp"]'); el.hidden = !el.hidden; c.setAttribute('aria-expanded', String(!el.hidden)); c.textContent = el.hidden ? 'しかけをくらべる' : 'くらべるのをとじる'; if (!el.hidden) compare(); return; }
    const L = e.target.closest('[data-lv]');
    if (L) { stop(); const k = L.dataset.lv; st.lv = st.lv.includes(k) ? st.lv.filter(x => x !== k) : Object.keys(LV).filter(x => x === k || st.lv.includes(x)); L.setAttribute('aria-pressed', String(st.lv.includes(k))); update(); return; }
    const b = e.target.closest('[data-k][data-v]'); if (!b) return;
    stop();
    st[b.dataset.k] = +b.dataset.v;
    box.querySelectorAll(`[data-k="${b.dataset.k}"]`).forEach(x => x.setAttribute('aria-checked', x === b));
    update();
  });
  update();
})();
