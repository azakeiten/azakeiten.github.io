/* ================================================================
   gyoretsu.js — 経済ラボ「文化祭の行列、どうさばく？」（sim.html#gyoretsu・近づいてから読みこむ）
   ・たとえの人気展示：15 分ごとに 30 人ずつ入れる。10 時〜16 時で 24 回、720 席
   ・来たい人は 600・900・1200 人。お昼前後に多く来る（来る時間の分け方は、たとえ）
   ・さばき方は 3 つ：並ぶ（先着）／整理券（時間指定）／半分ずつ（整理券 15 席 ＋ 列 15 席、来なかった人の席は列へ）
   ・列の待ちが 60 分をこえそうなら、あきらめて帰る。整理券の 12% は、時間になっても来ない（どちらも、たとえ）
   ・目標 3 つ（900 人以上の日に：並ぶ時間 平均 30 分以内／午後に来た人の半分以上が入れる／空いた席 50 以下）
   ・同じ設定なら同じ結果（乱数の種を固定）。見た目は kobai.css を借りて、gyoretsu.css で足す
   ================================================================ */
(function () {
  const box = document.querySelector('[data-gyoretsu]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  ['kobai.css', 'gyoretsu.css'].forEach(f => { if (!document.querySelector(`link[href^="${f}"]`)) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = f + '?v=' + ver; document.head.appendChild(l); } });
  const KEY = 'azakei_gyoretsu';
  const W = [0.14, 0.22, 0.22, 0.18, 0.14, 0.10], ROUNDS = 24, CAP = 30, GIVE = 60, NOSHOW = 0.12;
  const RULES = {
    narabu: { name: '並ぶ', work: '少ない', note: '来た順に列に並ぶ。準備はいらないけれど、お昼には列がのびる。' },
    seiriken: { name: '整理券', work: '多い', note: '来た人に、入る時間を書いた券を配る。待つあいだは、ほかの展示を見られる。' },
    mix: { name: '半分ずつ', work: '多い', note: '15 席は整理券、15 席は列。早く入れるほうを選べて、整理券の人が来なかった席は列の人へ。' }
  };
  const st = { rule: 'narabu', n: 900 };
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const clock = m => { const h = 10 + Math.floor(m / 60), mm = Math.floor(m % 60); return `${h} 時${mm ? ' ' + mm + ' 分' : ''}`; };
  let done = []; try { done = JSON.parse(localStorage.getItem(KEY + '_m') || '[]'); } catch (e) {}

  function run(rule = st.rule) {
    const r = rng(rule.length * 131 + st.n), N = st.n;
    const arr = [];
    for (let i = 0; i < N; i++) { let u = r(), h = 0; while (u > W[h] && h < 5) { u -= W[h]; h++; } arr.push({ t: h * 60 + r() * 60, in: 0, wait: 0 }); }
    arr.sort((a, b) => a.t - b.t);
    const lineCap = rule === 'narabu' ? CAP : rule === 'mix' ? CAP / 2 : 0, tkCap = CAP - lineCap;
    const tk = Array(ROUNDS).fill(0), hold = Array.from({ length: ROUNDS }, () => []);
    let ai = 0, empty = 0, soldOut = null, maxLine = 0;
    const line = [], lens = [], fill = [];
    for (let k = 0; k < ROUNDS; k++) {
      const T = k * 15;
      while (ai < arr.length && arr[ai].t <= T) {
        const p = arr[ai++];
        const lw = lineCap ? Math.floor(line.length / lineCap) * 15 : Infinity;
        let j = -1;
        if (tkCap) { for (let x = k; x < ROUNDS; x++) if (tk[x] < tkCap) { j = x; break; } if (j < 0 && soldOut === null) soldOut = p.t; }
        const tw = j < 0 ? Infinity : j * 15 - p.t;
        if (lineCap && lw <= GIVE && lw <= tw) { line.push(p); continue; }
        if (j >= 0) { tk[j]++; hold[j].push(p); }
        // どちらもだめなら、あきらめて帰る
      }
      lens.push(line.length); maxLine = Math.max(maxLine, line.length);
      let seats = CAP;
      hold[k].forEach(p => { if (r() < NOSHOW) return; p.in = 1; p.wait = 0; seats--; });
      if (lineCap) while (seats > 0 && line.length) { const p = line.shift(); p.in = 1; p.wait = T - p.t; seats--; }
      fill.push(CAP - seats); empty += seats;
    }
    const ins = arr.filter(p => p.in), pm = arr.filter(p => p.t >= 180), lined = ins.filter(p => p.wait > 0);
    return {
      inN: ins.length, out: N - ins.length,
      wait: lined.length ? lined.reduce((a, p) => a + p.wait, 0) / ins.length : 0,
      empty, maxLine, soldOut, lens, fill,
      pm: Math.round(pm.filter(p => p.in).length / pm.length * 100)
    };
  }

  const big = () => st.n >= 900;
  const MIS = [
    ['wait', '900 人以上の日に、並ぶ時間を平均 30 分以内に', s => big() && s.wait <= 30],
    ['pm', '900 人以上の日に、午後に来た人の半分以上が入れる', s => big() && s.pm >= 50],
    ['empty', '900 人以上の日に、空いた席を 50 席以下に', s => big() && s.empty <= 50]
  ];
  const seg = (k, opts) => `<div class="kb-seg" role="radiogroup">${opts.map(([v, t]) => `<button type="button" role="radio" data-k="${k}" data-v="${v}" aria-checked="${st[k] === v}">${t}</button>`).join('')}</div>`;
  box.innerHTML = `<div class="kb-panel">
      <div class="kb-ctl">
        <div class="kb-q"><p>行列のさばき方</p>${seg('rule', Object.keys(RULES).map(k => [k, RULES[k].name]))}<small class="kb-rn" data-k="note"></small></div>
        <div class="kb-q"><p>1 日に来たい人<small>入れるのは 15 分ごとに 30 人、1 日 720 席</small></p>${seg('n', [[600, '600 人'], [900, '900 人'], [1200, '1200 人']])}</div>
        <ul class="kb-mis" aria-label="目標">${MIS.map(m => `<li data-m="${m[0]}"><i aria-hidden="true"></i>${m[1]}</li>`).join('')}</ul>
      </div>
      <div class="kb-out">
        <p class="kb-oh">列に並んでいる人（15 分ごと）</p>
        <div class="gy-chart" role="img" data-k="chart">
          <div class="gy-bars">${Array.from({ length: ROUNDS }, () => '<span><i></i></span>').join('')}</div>
          <div class="gy-seats" aria-hidden="true">${Array.from({ length: ROUNDS }, () => '<b></b>').join('')}</div>
          <div class="gy-hours" aria-hidden="true">${[10, 11, 12, 13, 14, 15].map(h => `<small>${h} 時</small>`).join('')}</div>
          <p class="gy-tag" data-k="tag"></p>
        </div>
        <div class="gy-acts"><button type="button" class="gy-btn" data-play>1 日を再生する</button><button type="button" class="gy-btn is-ghost" data-cmp aria-expanded="false">3 つをくらべる</button></div>
        <div class="gy-cmp" data-k="cmp" hidden></div>
        <p class="gy-leg" aria-hidden="true"><span class="gy-l1">列の長さ</span><span class="gy-l2">その回の席のうまり方（うすいほど空席）</span></p>
        <dl class="kb-stats" aria-live="polite">
          <div><dt>入れた人</dt><dd data-s="in"></dd></div>
          <div><dt>並ぶ時間（平均）</dt><dd data-s="wait"></dd></div>
          <div><dt>空いた席</dt><dd data-s="empty"></dd></div>
          <div><dt>午後に来て入れた人</dt><dd data-s="pm"></dd></div>
        </dl>
        <p class="kb-say" data-k="say" aria-live="polite"></p>
      </div>
    </div>
    <p class="kb-note">たとえの人気展示で、1 日を計算したシミュレーションです。来る人の時間の分け方、列が 60 分をこえそうならあきらめる人、整理券をもらっても来ない人（12%）は、たとえの数字です。実際の文化祭の来場者を調べたものではありません。</p>`;

  function say(s) {
    const t = [];
    if (st.rule === 'narabu') {
      t.push(`いちばん長いときで ${s.maxLine} 人の列。並んだ人は平均 約 ${Math.round(s.wait)} 分待った。`);
      if (s.out) t.push(`列を見てあきらめた人などで、${s.out} 人は入れなかった。そのかわり、席はほとんどむだにならない（空席 ${s.empty}）。`);
    } else if (st.rule === 'seiriken') {
      t.push('並ぶ時間は 0。待つあいだに、ほかの展示を回れる。');
      if (s.soldOut !== null) t.push(`でも、整理券は ${clock(s.soldOut)}ごろに配り終わり、それより後に来た人は入れない。午後に来て入れた人は ${s.pm}%。`);
      t.push(`券をもらっても来なかった人の席が、そのまま ${s.empty} 席空いた。`);
    } else {
      t.push(`整理券で早く入れる人は券、列がすいていれば列。並ぶ時間は平均 約 ${Math.round(s.wait)} 分、空いた席は ${s.empty}。来なかった人の席を列の人がうめるので、むだが出にくい。`);
      if (s.soldOut !== null) t.push(`整理券が ${clock(s.soldOut)}ごろになくなっても、午後に来た人の ${s.pm}% が列から入れた。`);
    }
    if (st.n === 600) t.push('720 席に 600 人なら、どのやり方でもほとんど入れる。ルールの差が出るのは、席より人が多い日です。');
    return t.join(' ');
  }
  let timer = null, last = null;
  const TOP = 150;
  function draw(s, upto = 24) {
    box.querySelectorAll('.gy-bars i').forEach((b, i) => { b.style.height = (i < upto ? Math.max(1, s.lens[i] / Math.max(TOP, ...s.lens) * 100) : 0) + '%'; });
    box.querySelectorAll('.gy-seats b').forEach((b, i) => { b.style.opacity = i < upto ? (0.12 + 0.88 * s.fill[i] / CAP).toFixed(2) : '0.05'; });
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } box.classList.remove('is-playing'); const p = box.querySelector('[data-play]'); if (p) p.textContent = '1 日を再生する'; }
  function play() {
    if (timer) { stop(); update(); return; }
    const s = last || run();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(s); return; }
    let k = 0; box.classList.add('is-playing'); box.querySelector('[data-play]').textContent = 'とめる';
    const tag = box.querySelector('[data-k="tag"]');
    draw(s, 0);
    timer = setInterval(() => {
      k++; draw(s, k);
      tag.textContent = `${clock((k - 1) * 15)}　列 ${s.lens[k - 1]} 人・入った ${s.fill[k - 1]} 人`;
      if (k >= 24) { stop(); update(); }
    }, 260);
  }
  function compare() {
    const el = box.querySelector('[data-k="cmp"]');
    const rows = Object.keys(RULES).map(k => ({ k, s: run(k) }));
    const best = { inN: Math.max(...rows.map(r => r.s.inN)), wait: Math.min(...rows.map(r => Math.round(r.s.wait))), empty: Math.min(...rows.map(r => r.s.empty)), pm: Math.max(...rows.map(r => r.s.pm)) };
    const spark = s => { const m = Math.max(TOP, ...s.lens); return `<svg viewBox="0 0 96 24" aria-hidden="true"><polyline fill="none" stroke="#b5322a" stroke-width="2" stroke-linejoin="round" points="${s.lens.map((v, i) => `${(i * 96 / 23).toFixed(1)},${(23 - v / m * 22).toFixed(1)}`).join(' ')}"/></svg>`; };
    const td = (v, b, u) => `<td class="${v === b ? 'is-best' : ''}">${v}<small>${u}</small></td>`;
    el.innerHTML = `<table><caption>${st.n} 人が来たい日の、3 つのさばき方（金色がいちばんよい値）</caption><thead><tr><th scope="col">さばき方</th><th scope="col">列の形</th><th scope="col">入れた人</th><th scope="col">並ぶ時間</th><th scope="col">空いた席</th><th scope="col">午後の人</th></tr></thead><tbody>${rows.map(({ k, s }) => `<tr class="${k === st.rule ? 'is-cur' : ''}"><th scope="row">${RULES[k].name}</th><td class="gy-sp">${spark(s)}</td>${td(s.inN, best.inN, '人')}${td(Math.round(s.wait), best.wait, '分')}${td(s.empty, best.empty, '席')}${td(s.pm, best.pm, '%')}</tr>`).join('')}</tbody></table>`;
  }
  function update() {
    const s = run(); last = s;
    draw(s);
    const cmp = box.querySelector('[data-k="cmp"]'); if (!cmp.hidden) compare();
    box.querySelector('[data-k="chart"]').setAttribute('aria-label', `列はいちばん長いときで ${s.maxLine} 人。空いた席は ${s.empty} 席。`);
    box.querySelector('[data-k="tag"]').textContent = st.rule === 'seiriken' ? (s.soldOut !== null ? `整理券は ${clock(s.soldOut)}ごろに配り終わり` : '整理券は 1 日もった') : `いちばん長い列 ${s.maxLine} 人`;
    const q = k => box.querySelector(`[data-s="${k}"]`);
    q('in').innerHTML = `${s.inN}<small>/ ${st.n} 人</small>`;
    q('wait').innerHTML = `${Math.round(s.wait)}<small>分</small>`;
    q('empty').innerHTML = `${s.empty}<small>席</small>`;
    q('pm').innerHTML = `${s.pm}<small>%</small>`;
    box.querySelector('[data-k="note"]').textContent = `${RULES[st.rule].note}（係の手間：${RULES[st.rule].work}）`;
    box.querySelector('[data-k="say"]').textContent = say(s);
    MIS.forEach(m => { if (m[2](s) && !done.includes(m[0])) done.push(m[0]); });
    try { localStorage.setItem(KEY + '_m', JSON.stringify(done)); localStorage.setItem(KEY, String(done.length)); } catch (e) {}
    box.querySelectorAll('[data-m]').forEach(li => { li.classList.toggle('is-done', done.includes(li.dataset.m)); li.classList.toggle('is-now', MIS.find(m => m[0] === li.dataset.m)[2](s)); });
    if (done.length === 3 && !box.querySelector('.kb-end')) {
      const end = document.createElement('p'); end.className = 'kb-end';
      end.textContent = '3 つの目標を、ぜんぶ見つけました。1 つのやり方で 3 つともかなう設定はあったかな。2 つのルールを組み合わせると、それぞれの弱いところを、もう片方がおぎなえることがあります。';
      box.querySelector('.kb-out').appendChild(end);
      window.AZAKEI_TALK && window.AZAKEI_TALK(end, 'gyoretsu', 'top');
    }
  }
  box.addEventListener('click', e => {
    if (e.target.closest('[data-play]')) { play(); return; }
    const c = e.target.closest('[data-cmp]');
    if (c) { const el = box.querySelector('[data-k="cmp"]'); el.hidden = !el.hidden; c.setAttribute('aria-expanded', String(!el.hidden)); c.textContent = el.hidden ? '3 つをくらべる' : 'くらべるのをとじる'; if (!el.hidden) compare(); return; }
    const b = e.target.closest('[data-k][data-v]'); if (!b) return;
    stop();
    const v = b.dataset.v; st[b.dataset.k] = isNaN(+v) ? v : +v;
    box.querySelectorAll(`[data-k="${b.dataset.k}"]`).forEach(x => x.setAttribute('aria-checked', x === b));
    update();
  });
  update();
})();
