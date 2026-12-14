/* ================================================================
   rulemaker.js — トップ「ルールを 1 つ変えると、町が変わる。」（近づいてから読みこむ・たとえのシミュレーション）
   ・文化祭のチップの町を、こんどは「つくる側」で。200 人の来場者が 4 回クイズに賭ける
   ・変えられるルール：スタートの枚数（3・5・10）、クイズの倍率（×2・×3・×6）、0 枚になったときの救済
   ・倍率が高いほど正解しにくい（×2 は 60%、×3 は 40%、×6 は 20%）。どれも 1 枚あたりの平均は 1.2 倍で同じ → ちがうのは「ばらつき」
   ・同じルールなら同じ結果（乱数の種を固定）。1 人 1 つぶの点が、結果の枚数の場所へ動く。見た目は rulemaker.css
   ・data-lang="en" なら英語（en.html）
   ================================================================ */
(function () {
  const box = document.querySelector('[data-rulemaker]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="rulemaker.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'rulemaker.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EN = box.dataset.lang === 'en';
  const N = 200, ROUNDS = 4;
  const T = EN ? {
    bins: ['0', '1–4', '5–9', '10–19', '20–39', '40–79', '80+'],
    type: [['Careful', 'bets 1 each time'], ['Normal', 'bets half'], ['Bold', 'bets everything']],
    qStart: 'Chips handed out at the door', start: n => `${n} chips`,
    qOdds: 'Quiz multiplier', oddsSub: 'Higher means a harder question',
    qRescue: 'When someone hits 0', rescue: ['Game over', 'Get 1 chip'],
    legend: 'Dot colors', stats: ['Highest', 'Left with 0', '40 or more', 'Chips handed out'],
    chip: n => n === 1 ? ' chip' : ' chips', ppl: n => n === 1 ? ' person' : ' people', locale: 'en-US',
    note: 'An illustrative simulation: 200 visitors bet on 4 quiz rounds. A correct answer comes 60% of the time at ×2, 40% at ×3 and 20% at ×6, so every multiplier returns the same 1.2 chips per chip bet, on average.',
    best: s => s.max >= 200 ? `The top player has ${s.max} chips. Bet everything and keep winning, and you end up with hundreds.` : `The top player has ${s.max} chips.`,
    o2: (s, b) => `Correct 60% of the time. ${s.zero} people leave with 0. ${b}`,
    o3: (s, b) => `Correct 40% of the time. ${b} Behind that, ${s.zero} people leave with 0.`,
    o6: s => `×6 pays big, but only 1 answer in 5 is correct. Many never win in 4 rounds, and ${s.zero} people leave with 0.`,
    diff: (v, w, name) => v === w ? '' : `${name} ${v > w ? 'rose' : 'fell'} by ${Math.abs(v - w)}`,
    names: ['people with 0', 'people with 40 or more'], vs: ch => `Compared with the last rule, ${ch.join(' and ')}.`,
    resc: n => `The rescue rule hands out ${n} extra chips.`, s10: 'Starting with 10 chips doubles what you hand out at the door.'
  } : {
    bins: ['0 枚', '1〜4', '5〜9', '10〜19', '20〜39', '40〜79', '80 枚〜'],
    type: [['慎重', '毎回 1 枚'], ['ふつう', '半分を賭ける'], ['大胆', '全部を賭ける']],
    qStart: '受付で配るチップ', start: n => `${n} 枚`,
    qOdds: 'クイズの倍率', oddsSub: '高いほど、むずかしい問題',
    qRescue: '0 枚になったら', rescue: ['おしまい', '1 枚もらえる'],
    legend: '点の色', stats: ['最高', '0 枚で帰る人', '40 枚以上の人', '配ったチップ'],
    chip: () => '枚', ppl: () => '人', locale: 'ja-JP',
    note: '200 人が 4 回クイズに賭ける、たとえのシミュレーションです。正解する確率は ×2 で 60%、×3 で 40%、×6 で 20%。どの倍率でも、賭けた 1 枚あたりの平均は 1.2 枚で同じにしてあります。',
    best: s => s.max >= 200 ? `いちばん多い人は ${s.max} 枚。全部を賭けて当て続けると、何百枚にもなる。` : `いちばん多い人は ${s.max} 枚。`,
    o2: (s, b) => `正解は 60%。0 枚で帰る人は ${s.zero} 人。${b}`,
    o3: (s, b) => `正解は 40%。${b}そのかげで、0 枚で帰る人が ${s.zero} 人いる。`,
    o6: s => `×6 は当たれば大きいけれど、正解は 5 回に 1 回。4 回のうちに 1 度も当たらない人が多く、0 枚で帰る人は ${s.zero} 人。`,
    diff: (v, w, name) => v === w ? '' : `${name}は ${Math.abs(v - w)} 人${v > w ? 'ふえ' : 'へり'}`,
    names: ['0 枚の人', '40 枚以上の人'], vs: ch => `前のルールより、${ch.join('、')}ました。`,
    resc: n => `救済のために、${n} 枚を追加で配っています。`, s10: 'スタートを 10 枚にすると、受付で配るチップは 5 枚のときの 2 倍です。'
  };
  const BINS = [[0, 0], [1, 4], [5, 9], [10, 19], [20, 39], [40, 79], [80, 1e9]];
  const ODDS = { 2: .6, 3: .4, 6: .2 };
  const COL = ['#7fb3d5', '#e3c68e', '#e06a4f'];   // 慎重：毎回 1 枚 ふつう：半分 大胆：全部
  const rule = { start: 5, odds: 3, rescue: 0 };
  let prev = null;

  // 乱数の種を固定（同じルールなら同じ結果）
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const people = (() => { const r = rng(2026); return Array.from({ length: N }, () => { const x = r(); return { t: x < .3 ? 0 : x < .8 ? 1 : 2 }; }); })();

  function run() {
    const r = rng(80), p = ODDS[rule.odds];
    let given = 0, rescued = 0;
    people.forEach(pp => {
      let c = rule.start; given += c;
      for (let k = 0; k < ROUNDS; k++) {
        if (c <= 0) { if (rule.rescue) { c = 1; given++; rescued++; } else break; }
        const bet = pp.t === 0 ? 1 : pp.t === 1 ? Math.max(1, Math.floor(c / 2)) : c;
        if (r() < p) c += bet * (rule.odds - 1); else c -= bet;
      }
      pp.c = Math.max(0, c);
    });
    const cs = people.map(x => x.c);
    return { max: Math.max(...cs), zero: cs.filter(c => c === 0).length, pen: cs.filter(c => c >= 40).length, given, rescued };
  }

  const seg = (k, opts) => `<div class="rm-seg" role="radiogroup">${opts.map(([v, t]) => `<button type="button" role="radio" data-k="${k}" data-v="${v}" aria-checked="${rule[k] === v}">${t}</button>`).join('')}</div>`;
  box.innerHTML = `<div class="rm-panel">
      <div class="rm-ctl">
        <div class="rm-q"><p>${T.qStart}</p>${seg('start', [3, 5, 10].map(n => [n, T.start(n)]))}</div>
        <div class="rm-q"><p>${T.qOdds}<small>${T.oddsSub}</small></p>${seg('odds', [[2, '×2'], [3, '×3'], [6, '×6']])}</div>
        <div class="rm-q"><p>${T.qRescue}</p>${seg('rescue', [[0, T.rescue[0]], [1, T.rescue[1]]])}</div>
        <ul class="rm-legend" aria-label="${T.legend}">${T.type.map((t, i) => `<li><i style="--c:${COL[i]}"></i>${t[0]}<small>${t[1]}</small></li>`).join('')}</ul>
      </div>
      <div class="rm-out">
        <div class="rm-field" aria-hidden="true"><div class="rm-dots">${people.map(pp => `<i style="--c:${COL[pp.t]}"></i>`).join('')}</div><ol class="rm-axis">${T.bins.map(b => `<li>${b}</li>`).join('')}</ol></div>
        <dl class="rm-stats" aria-live="polite">${['max', 'zero', 'pen', 'given'].map((k, i) => `<div><dt>${T.stats[i]}</dt><dd data-s="${k}"></dd></div>`).join('')}</dl>
        <p class="rm-say" data-k="say" aria-live="polite"></p>
      </div>
    </div>
    <p class="rm-note">${T.note}</p>`;

  const field = box.querySelector('.rm-dots'), dots = [...field.children];
  function place() {
    const W = field.clientWidth, B = BINS.length, gap = Math.max(4, W * .012), bw = (W - gap * (B - 1)) / B;
    const sz = Math.max(5, Math.min(10, bw / 6.2)), cols = Math.max(3, Math.floor(bw / sz));
    const fill = BINS.map(() => 0);
    const order = people.map((pp, i) => i).sort((a, b) => people[a].t - people[b].t);
    let top = 0;
    order.forEach(i => {
      const c = people[i].c, b = BINS.findIndex(x => c >= x[0] && c <= x[1]);
      const k = fill[b]++, col = k % cols, row = Math.floor(k / cols);
      const x = b * (bw + gap) + (bw - cols * sz) / 2 + col * sz, y = row * sz;
      top = Math.max(top, y + sz);
      const d = dots[i]; d.style.width = d.style.height = `${sz - 1.5}px`; d.style.transform = `translate(${x.toFixed(1)}px, ${-y.toFixed(1)}px)`;
      d.style.transitionDelay = reduce ? '0s' : `${(i % 40) * 8}ms`;
    });
    field.style.height = `${Math.max(150, top + 4)}px`;
  }
  const delta = (v, pv, unitF, good = 0) => { if (pv == null || v === pv) return ''; const up = v > pv; return `<em class="${(up ? 1 : -1) * good > 0 ? 'is-good' : (good ? 'is-bad' : '')}">${up ? '+' : '−'}${Math.abs(v - pv).toLocaleString(T.locale)}${' ' + unitF(Math.abs(v - pv)).trim()}</em>`; };
  // 説明は、そのときの計算結果から組み立てる（決めつけの文は使わない）
  function say(s, p) {
    const t = [], b = T.best(s);
    t.push(rule.odds === 2 ? T.o2(s, b) : rule.odds === 3 ? T.o3(s, b) : T.o6(s));
    if (p) { const ch = [T.diff(s.zero, p.zero, T.names[0]), T.diff(s.pen, p.pen, T.names[1])].filter(Boolean); if (ch.length) t.push(T.vs(ch)); }
    if (rule.rescue) t.push(T.resc(s.rescued));
    if (rule.start === 10) t.push(T.s10);
    return t.join(' ');
  }
  function update() {
    const s = run();
    place();
    const q = k => box.querySelector(`[data-s="${k}"]`);
    q('max').innerHTML = `${s.max}<small>${T.chip(s.max)}</small>`;
    q('zero').innerHTML = `${s.zero}<small>${T.ppl(s.zero)}</small>${delta(s.zero, prev && prev.zero, T.ppl, -1)}`;
    q('pen').innerHTML = `${s.pen}<small>${T.ppl(s.pen)}</small>${delta(s.pen, prev && prev.pen, T.ppl, 1)}`;
    q('given').innerHTML = `${s.given.toLocaleString(T.locale)}<small>${T.chip(s.given)}</small>${delta(s.given, prev && prev.given, T.chip)}`;
    box.querySelector('[data-k="say"]').textContent = say(s, prev);
    prev = s;
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-k][data-v]'); if (!b) return;
    rule[b.dataset.k] = +b.dataset.v;
    box.querySelectorAll(`[data-k="${b.dataset.k}"]`).forEach(x => x.setAttribute('aria-checked', x === b));
    update();
  });
  // 最初は全員が「スタート」の場所に集まってから、結果の場所へ動く
  people.forEach(pp => { pp.c = rule.start; }); place();
  const go = () => setTimeout(update, reduce ? 0 : 500);
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); go(); } }, { threshold: .35 }); io.observe(field); } else go();
  // 仕組みづくりの 4 ステップ：遊んだことのあるステップに印、次のステップを光らせる（日本語のトップだけ）
  const cy = !EN && document.querySelector('[data-cycle]');
  if (cy) {
    const items = [...cy.querySelectorAll('[data-cy]')];
    const has = k => { try { const v = localStorage.getItem(k); return !!v && v !== '0' && v !== '[]'; } catch (e) { return false; } };
    let n = 0;
    items.forEach(li => { const d = has(li.dataset.cy); li.classList.toggle('is-done', d); if (d) n++; });
    const nx = items.find(li => !li.classList.contains('is-done')); if (nx) nx.classList.add('is-next');
    const lab = cy.querySelector('[data-cy-n]'); if (lab) lab.textContent = n ? (n === 4 ? '4 つとも、やってみました' : `あなたは ${n} / 4 ステップ`) : 'まずは、ステップ 1 から';
  }
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(place, 150); });
})();
