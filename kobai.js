/* ================================================================
   kobai.js — 経済ラボ「購買のパン、どう売る？」（sim.html#kobai・近づいてから読みこむ）
   ・たとえの学校：6 学年 × 50 人 = 300 人が、昼休みに人気のパンをほしがる。パンは 1 日 80・120・160 個
   ・売り方のルールは 3 つ：早い者勝ち／学年ごとの順番（日がわり）／前の日のくじ引き
   ・教室が購買から遠い学年ほど、早い者勝ちでは不利（距離は、たとえの数字）
   ・6 日間（1 週間）を計算して、学年ごとの「買えた割合」、急いで向かう人、1 回も買えなかった人、準備の手間を出す
   ・目標 3 つ（学年の差 10 ポイント以内・急ぐ人 0 人・全員が週 1 回は買える）を、ためしたルールで達成すると記録
   ・同じ設定なら同じ結果（乱数の種を固定）。見た目は kobai.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-kobai]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  ['kobai.css', 'gyoretsu.css'].forEach(f => { if (!document.querySelector(`link[href^="${f}"]`)) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = f + '?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); } });
  const KEY = 'azakei_kobai';
  const G = ['中 1', '中 2', '中 3', '高 1', '高 2', '高 3'], PER = 50, DAYS = 6;
  const DIST = [4, 4, 3, 3, 2, 2];   // 購買までの歩いて何分か（たとえ）
  const RULES = {
    hayai: { name: '早い者勝ち', work: '少ない', workN: 1, note: '準備はいらない。そのかわり、昼休みのチャイムと同時にみんなが急ぐ。' },
    jun: { name: '学年の順番', work: 'ふつう', workN: 2, note: '学年の順番を日がわりで決めて、前もって知らせる。' },
    kuji: { name: '前の日のくじ', work: '多い', workN: 3, note: '前の日に申しこみを集め、くじを引き、引きかえ券を配る。' }
  };
  const st = { rule: 'hayai', n: 120 };
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const getDone = () => { try { return JSON.parse(localStorage.getItem(KEY + '_m') || '[]'); } catch (e) { return []; } };
  let done = getDone();

  function run(rule = st.rule) {
    const r = rng(rule.length * 101 + st.n), N = st.n;
    const people = Array.from({ length: G.length * PER }, (_, i) => ({ g: Math.floor(i / PER), got: 0 }));
    let waitSum = 0, sold = 0;
    for (let d = 0; d < DAYS; d++) {
      let order;
      if (rule === 'hayai') {
        // みんな急ぐ：遠いほど着くのがおそい
        order = people.map(p => ({ p, t: DIST[p.g] * (0.65 + r() * 0.3) + r() * 1.2 })).sort((a, b) => a.t - b.t);
      } else if (rule === 'jun') {
        // その日の順番の学年から、2 分ずつずらして来る
        order = people.map(p => { const slot = (p.g - d + 6 * 9) % 6; return { p, t: slot * 2 + DIST[p.g] + r() * 1.5 }; }).sort((a, b) => a.t - b.t);
      } else {
        // くじ：当たった人は、昼休みのあいだに好きな時間に引きかえる。1 割は来ない（たとえ）→ 残りは、あとから来た人に
        const ids = people.map((p, i) => i); for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
        const win = new Set(ids.slice(0, N));
        const go = people.map((p, i) => ({ p, w: win.has(i) && r() > 0.1, t: win.has(i) ? 2 + r() * 20 : 6 + DIST[p.g] + r() * 4 }));
        order = go.filter(x => x.w).sort((a, b) => a.t - b.t).concat(go.filter(x => !x.w && !win.has(people.indexOf(x.p))).sort((a, b) => a.t - b.t));
      }
      // 1 人 5 秒で売る。前の人が終わるまで待つ
      let clock = 0;
      order.slice(0, N).forEach(o => { const start = Math.max(clock, o.t); waitSum += start - o.t; clock = start + 5 / 60; o.p.got++; sold++; });
    }
    const share = G.map((_, g) => { const ps = people.filter(p => p.g === g); return ps.reduce((a, p) => a + p.got, 0) / (PER * DAYS); });
    const pct = share.map(x => Math.round(x * 100));
    return {
      pct, diff: Math.max(...pct) - Math.min(...pct),
      hurry: rule === 'hayai' ? Math.round(G.length * PER * 0.8) : 0,
      never: people.filter(p => !p.got).length,
      wait: sold ? waitSum / sold : 0,
      work: RULES[rule].work
    };
  }

  const MIS = [['diff', '学年の差を 10 ポイント以内に', s => s.diff <= 10], ['hurry', '急いで向かう人を 0 人に', s => s.hurry === 0], ['never', 'だれもが週に 1 回は買える', s => s.never === 0]];
  const seg = (k, opts) => `<div class="kb-seg" role="radiogroup">${opts.map(([v, t]) => `<button type="button" role="radio" data-k="${k}" data-v="${v}" aria-checked="${st[k] === v}">${t}</button>`).join('')}</div>`;
  box.innerHTML = `<div class="kb-panel">
      <div class="kb-ctl">
        <div class="kb-q"><p>売り方のルール</p>${seg('rule', Object.keys(RULES).map(k => [k, RULES[k].name]))}<small class="kb-rn" data-k="note"></small></div>
        <div class="kb-q"><p>1 日に用意するパン<small>300 人がほしがっている</small></p>${seg('n', [[80, '80 個'], [120, '120 個'], [160, '160 個']])}</div>
        <ul class="kb-mis" aria-label="目標">${MIS.map(m => `<li data-m="${m[0]}"><i aria-hidden="true"></i>${m[1]}</li>`).join('')}</ul>
      </div>
      <div class="kb-out">
        <p class="kb-oh">1 週間で、パンを買えた割合（学年ごと）</p>
        <div class="kb-bars" role="img" data-k="bars">${G.map(g => `<div class="kb-bar"><b data-v>0%</b><span><i></i></span><small>${g}</small></div>`).join('')}</div>
        <p class="kb-far" aria-hidden="true"><span>購買から遠い</span><span>近い</span></p>
        <dl class="kb-stats" aria-live="polite">
          <div><dt>学年の差</dt><dd data-s="diff"></dd></div>
          <div><dt>急いで向かう人</dt><dd data-s="hurry"></dd></div>
          <div><dt>1 回も買えなかった人</dt><dd data-s="never"></dd></div>
          <div><dt>準備の手間</dt><dd data-s="work"></dd></div>
        </dl>
        <div class="gy-acts"><button type="button" class="gy-btn is-ghost" data-cmp aria-expanded="false">3 つの売り方をくらべる</button></div>
        <div class="gy-cmp" data-k="cmp" hidden></div>
        <p class="kb-say" data-k="say" aria-live="polite"></p>
      </div>
    </div>
    <p class="kb-note">たとえの学校で、6 日間を計算したシミュレーションです。教室から購買までの距離、急ぐ人の割合（早い者勝ちで 8 割）、くじに当たっても来ない人（1 割）は、たとえの数字です。実在の学校の購買を調べたものではありません。</p>`;

  function say(s) {
    const t = [];
    if (st.rule === 'hayai') t.push(`購買に近い学年は ${Math.max(...s.pct)}%、遠い学年は ${Math.min(...s.pct)}%。教室の場所と足の速さで決まってしまうルールです。`);
    else if (st.rule === 'jun') t.push(`順番が日がわりなので、どの学年も先頭になれる日がある。学年の差は ${s.diff} ポイントで、走る理由もなくなる。そのかわり、毎日の順番を決めて知らせる手間がかかります。`);
    else t.push(`くじの当たりは、学年に関係なく決まる。ただ、当たっても来なかった人の分はあとから来た人が買うので、近い学年が少し有利で、学年の差は ${s.diff} ポイント。1 週間ずっと外れた人は ${s.never} 人。`);
    if (s.never && st.rule !== 'kuji') t.push(`1 回も買えなかった人は ${s.never} 人。`);
    if (st.n === 160) t.push('パンをふやせば、どのルールでも買える人はふえる。そのかわり、売れ残ったときの損もふえます。');
    t.push(`待ち時間は、買えた人の平均で約 ${s.wait.toFixed(1)} 分。`);
    return t.join(' ');
  }
  function compare() {
    const rows = Object.keys(RULES).map(k => ({ k, s: run(k) }));
    const best = { diff: Math.min(...rows.map(r => r.s.diff)), hurry: Math.min(...rows.map(r => r.s.hurry)), never: Math.min(...rows.map(r => r.s.never)), workN: Math.min(...rows.map(r => RULES[r.k].workN)) };
    const td = (v, b, u, shown) => `<td class="${v === b ? 'is-best' : ''}">${shown === undefined ? v : shown}<small>${u}</small></td>`;
    box.querySelector('[data-k="cmp"]').innerHTML = `<table><caption>パン ${st.n} 個の日の、3 つの売り方（金色がいちばんよい値）</caption><thead><tr><th scope="col">売り方</th><th scope="col">学年の差</th><th scope="col">急ぐ人</th><th scope="col">買えない人</th><th scope="col">手間</th></tr></thead><tbody>${rows.map(({ k, s }) => `<tr class="${k === st.rule ? 'is-cur' : ''}"><th scope="row">${RULES[k].name}</th>${td(s.diff, best.diff, 'pt')}${td(s.hurry, best.hurry, '人')}${td(s.never, best.never, '人')}${td(RULES[k].workN, best.workN, '', s.work)}</tr>`).join('')}</tbody></table>`;
  }
  function update() {
    const s = run();
    if (!box.querySelector('[data-k="cmp"]').hidden) compare();
    box.querySelectorAll('.kb-bar').forEach((b, i) => { b.querySelector('[data-v]').textContent = s.pct[i] + '%'; b.querySelector('i').style.height = Math.max(2, s.pct[i]) + '%'; b.classList.toggle('is-low', s.pct[i] === Math.min(...s.pct) && s.diff > 10); });
    box.querySelector('[data-k="bars"]').setAttribute('aria-label', G.map((g, i) => `${g} ${s.pct[i]}%`).join('、'));
    const q = k => box.querySelector(`[data-s="${k}"]`);
    q('diff').innerHTML = `${s.diff}<small>ポイント</small>`;
    q('hurry').innerHTML = `${s.hurry ? '約 ' + s.hurry : 0}<small>人</small>`;
    q('never').innerHTML = `${s.never}<small>人</small>`;
    q('work').textContent = s.work;
    box.querySelector('[data-k="note"]').textContent = RULES[st.rule].note;
    box.querySelector('[data-k="say"]').textContent = say(s);
    MIS.forEach(m => { if (m[2](s) && !done.includes(m[0])) done.push(m[0]); });
    try { localStorage.setItem(KEY + '_m', JSON.stringify(done)); localStorage.setItem(KEY, String(done.length)); } catch (e) {}
    box.querySelectorAll('[data-m]').forEach(li => { li.classList.toggle('is-done', done.includes(li.dataset.m)); li.classList.toggle('is-now', MIS.find(m => m[0] === li.dataset.m)[2](s)); });
    if (done.length === 3 && !box.querySelector('.kb-end')) {
      const end = document.createElement('p'); end.className = 'kb-end';
      end.textContent = '3 つの目標を、ぜんぶ見つけました。1 つのルールでぜんぶかなうものはあったかな。どれを大事にするかで、いい売り方は変わります。';
      box.querySelector('.kb-out').appendChild(end);
      window.AZAKEI_TALK && window.AZAKEI_TALK(end, 'kobai', 'top');
    }
  }
  box.addEventListener('click', e => {
    const c = e.target.closest('[data-cmp]');
    if (c) { const el = box.querySelector('[data-k="cmp"]'); el.hidden = !el.hidden; c.setAttribute('aria-expanded', String(!el.hidden)); c.textContent = el.hidden ? '3 つの売り方をくらべる' : 'くらべるのをとじる'; if (!el.hidden) compare(); return; }
    const b = e.target.closest('[data-k][data-v]'); if (!b) return;
    const v = b.dataset.v; st[b.dataset.k] = isNaN(+v) ? v : +v;
    box.querySelectorAll(`[data-k="${b.dataset.k}"]`).forEach(x => x.setAttribute('aria-checked', x === b));
    update();
  });
  update();
})();
