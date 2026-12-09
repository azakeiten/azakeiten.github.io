/* ================================================================
   rulemaker.js — トップ「ルールを 1 つ変えると、町が変わる。」（近づいてから読みこむ・たとえのシミュレーション）
   ・文化祭のチップの町を、こんどは「つくる側」で。200 人の来場者が 4 回クイズに賭ける
   ・変えられるルール：スタートの枚数（3・5・10）、クイズの倍率（×2・×3・×6）、0 枚になったときの救済
   ・倍率が高いほど正解しにくい（×2 は 60%、×3 は 40%、×6 は 20%）。どれも 1 枚あたりの平均は 1.2 倍で同じ → ちがうのは「ばらつき」
   ・同じルールなら同じ結果（乱数の種を固定）。1 人 1 つぶの点が、結果の枚数の場所へ動く。見た目は rulemaker.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-rulemaker]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="rulemaker.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'rulemaker.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = 200, ROUNDS = 4;
  const BINS = [[0, 0, '0 枚'], [1, 4, '1〜4'], [5, 9, '5〜9'], [10, 19, '10〜19'], [20, 39, '20〜39'], [40, 79, '40〜79'], [80, 1e9, '80 枚〜']];
  const ODDS = { 2: .6, 3: .4, 6: .2 };
  const TYPE = [['慎重', 1, '#7fb3d5'], ['ふつう', 2, '#e3c68e'], ['大胆', 3, '#e06a4f']];   // 1：毎回 1 枚 2：半分 3：全部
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
    return { avg: cs.reduce((a, b) => a + b, 0) / N, max: Math.max(...cs), zero: cs.filter(c => c === 0).length, pen: cs.filter(c => c >= 40).length, given, rescued };
  }

  const seg = (k, opts) => `<div class="rm-seg" role="radiogroup">${opts.map(([v, t]) => `<button type="button" role="radio" data-k="${k}" data-v="${v}" aria-checked="${rule[k] === v}">${t}</button>`).join('')}</div>`;
  box.innerHTML = `<div class="rm-panel">
      <div class="rm-ctl">
        <div class="rm-q"><p>受付で配るチップ</p>${seg('start', [[3, '3 枚'], [5, '5 枚'], [10, '10 枚']])}</div>
        <div class="rm-q"><p>クイズの倍率<small>高いほど、むずかしい問題</small></p>${seg('odds', [[2, '×2'], [3, '×3'], [6, '×6']])}</div>
        <div class="rm-q"><p>0 枚になったら</p>${seg('rescue', [[0, 'おしまい'], [1, '1 枚もらえる']])}</div>
        <ul class="rm-legend" aria-label="点の色">${TYPE.map(t => `<li><i style="--c:${t[2]}"></i>${t[0]}<small>${t[1] === 1 ? '毎回 1 枚' : t[1] === 2 ? '半分を賭ける' : '全部を賭ける'}</small></li>`).join('')}</ul>
      </div>
      <div class="rm-out">
        <div class="rm-field" aria-hidden="true"><div class="rm-dots">${people.map(pp => `<i style="--c:${TYPE[pp.t][2]}"></i>`).join('')}</div><ol class="rm-axis">${BINS.map(b => `<li>${b[2]}</li>`).join('')}</ol></div>
        <dl class="rm-stats" aria-live="polite">
          <div><dt>最高</dt><dd data-s="max"></dd></div>
          <div><dt>0 枚で帰る人</dt><dd data-s="zero"></dd></div>
          <div><dt>40 枚以上の人</dt><dd data-s="pen"></dd></div>
          <div><dt>配ったチップ</dt><dd data-s="given"></dd></div>
        </dl>
        <p class="rm-say" data-k="say" aria-live="polite"></p>
      </div>
    </div>
    <p class="rm-note">200 人が 4 回クイズに賭ける、たとえのシミュレーションです。正解する確率は ×2 で 60%、×3 で 40%、×6 で 20%。どの倍率でも、賭けた 1 枚あたりの平均は 1.2 枚で同じにしてあります。</p>`;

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
  const delta = (v, pv, unit = ' 人', good = 0) => { if (pv == null || v === pv) return ''; const up = v > pv; return `<em class="${(up ? 1 : -1) * (good || 0) > 0 ? 'is-good' : (good ? 'is-bad' : '')}">${up ? '+' : '−'}${Math.abs(v - pv)}${unit}</em>`; };
  // 説明は、そのときの計算結果から組み立てる（決めつけの文は使わない）
  function say(s, p) {
    const t = [];
    const best = s.max >= 200 ? `いちばん多い人は ${s.max} 枚。全部を賭けて当て続けると、何百枚にもなる。` : `いちばん多い人は ${s.max} 枚。`;
    if (rule.odds === 2) t.push(`正解は 60%。0 枚で帰る人は ${s.zero} 人。${best}`);
    else if (rule.odds === 3) t.push(`正解は 40%。${best}そのかげで、0 枚で帰る人が ${s.zero} 人いる。`);
    else t.push(`×6 は当たれば大きいけれど、正解は 5 回に 1 回。4 回のうちに 1 度も当たらない人が多く、0 枚で帰る人は ${s.zero} 人。`);
    if (p) {
      const d = (v, w, name) => v === w ? '' : `${name}は ${Math.abs(v - w)} 人${v > w ? 'ふえ' : 'へり'}`;
      const ch = [d(s.zero, p.zero, '0 枚の人'), d(s.pen, p.pen, '40 枚以上の人')].filter(Boolean);
      if (ch.length) t.push(`前のルールより、${ch.join('、')}ました。`);
    }
    if (rule.rescue) t.push(`救済のために、${s.rescued} 枚を追加で配っています。`);
    if (rule.start === 10) t.push('スタートを 10 枚にすると、受付で配るチップは 5 枚のときの 2 倍です。');
    return t.join(' ');
  }
  function update() {
    const s = run();
    place();
    const q = k => box.querySelector(`[data-s="${k}"]`);
    q('max').innerHTML = `${s.max}<small>枚</small>`;
    q('zero').innerHTML = `${s.zero}<small>人</small>${delta(s.zero, prev && prev.zero, ' 人', -1)}`;
    q('pen').innerHTML = `${s.pen}<small>人</small>${delta(s.pen, prev && prev.pen, ' 人', 1)}`;
    q('given').innerHTML = `${s.given.toLocaleString('ja-JP')}<small>枚</small>${delta(s.given, prev && prev.given, ' 枚')}`;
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
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(place, 150); });
})();
