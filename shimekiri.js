/* ================================================================
   shimekiri.js — 経済ラボ「文化祭の準備、締め切りはいつにする？」（sim.html#shimekiri・近づいてから読みこむ）
   ・3 週間（21 日）で、ポスター・看板・劇の台本の 3 つの仕事を仕上げる。5 人の係
   ・3 つの決め方をくらべる：最後にまとめて（3 つとも 21 日め）／毎週 1 つ（7・14・21 日め）／自分で決める
   ・係の 5 人は「締め切りの何日前から動きだすか」がちがう（たとえ）。近い締め切りの仕事から手をつける
   ・締め切りの前日・当日・すぎてからの作業は「あわてた作業」（ミスが出やすい）として数える
   ・カレンダーは HTML のマス（スマホでも文字が小さくならないように、絵ではなく表で）。見た目は shimekiri.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-shimekiri]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  if (!document.querySelector('link[href^="shimekiri.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'shimekiri.css?v=' + ver; document.head.appendChild(l); }
  const KEY = 'azakei_shimekiri';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const DAYS = 21;

  /* 係の 5 人：b は「締め切りの何日前から動きだすか」（たとえ） */
  const MEM = [
    { nm: 'ハル', s: 'ハ', b: 7 }, { nm: 'ミナ', s: 'ミ', b: 5 }, { nm: 'ソラ', s: 'ソ', b: 4 }, { nm: 'リク', s: 'リ', b: 3 }, { nm: 'ユイ', s: 'ユ', b: 2 }
  ];
  /* 仕事：need は仕上げるのに要る「人と日」の数 */
  const TASK = [
    { nm: 'ポスター', s: '貼', c: '#b5432f', need: 8 },
    { nm: '看板', s: '看', c: '#2b5f8a', need: 8 },
    { nm: '劇の台本', s: '本', c: '#2f6b3a', need: 8 }
  ];
  const MODE = {
    end: { nm: '最後にまとめて', dl: [21, 21, 21], hint: '3 つとも、文化祭の前の日（21 日め）が締め切り。いつやるかは、それぞれにまかせます。' },
    week: { nm: '毎週 1 つ', dl: [7, 14, 21], hint: '1 週めの終わりにポスター、2 週めの終わりに看板、3 週めの終わりに台本。締め切りを 3 つに分けます。' },
    self: { nm: '自分で決める', dl: [21, 21, 21], hint: '3 つの仕事の締め切りを、あなたが決めます。全部を最後にしても、早めにしてもかまいません。' }
  };
  const OPT = [[7, '1 週めの終わり（7 日め）'], [10, '2 週めのはじめ（10 日め）'], [14, '2 週めの終わり（14 日め）'], [17, '3 週めのはじめ（17 日め）'], [21, '3 週めの終わり（21 日め）']];
  const MIS = [
    ['end', '「最後にまとめて」で、最後の週に作業が集まるのを見る'],
    ['week', '「毎週 1 つ」で、3 つとも締め切りまでに仕上げる'],
    ['self', '自分で締め切りを決めて、あわてた作業を「毎週 1 つ」と同じくらいまで少なくする']
  ];

  /* ---------- 3 週間を動かす（決まった結果になる） ---------- */
  const simulate = dl => {
    const left = TASK.map(t => t.need), fin = [0, 0, 0], log = [];
    let rushed = 0, last = 0, total = 0;
    for (let d = 1; d <= DAYS; d++) {
      const day = [];
      MEM.forEach((m, mi) => {
        // まだ終わっていない仕事のうち、締め切りが近いものから。動きだすのは「締め切りの b 日前」から（すぎていたら、すぐ）
        const cand = TASK.map((t, i) => i).filter(i => left[i] > 0 && dl[i] - d < m.b).sort((a, b) => dl[a] - dl[b] || a - b);
        if (!cand.length) return;
        const i = cand[0], hurry = dl[i] - d <= 1;
        left[i]--; total++; if (hurry) rushed++; if (d >= 15) last++;
        if (!left[i]) fin[i] = d;
        day.push({ m: mi, t: i, hurry, late: d > dl[i] });
      });
      log.push(day);
    }
    const onTime = fin.filter((f, i) => f && f <= dl[i]).length;
    const late = fin.filter((f, i) => f && f > dl[i]).length;
    const never = fin.filter(f => !f).length;
    return { log, fin, rushed, last, total, onTime, late, never, dl: dl.slice() };
  };

  /* ---------- 画面 ---------- */
  let done = []; try { done = JSON.parse(localStorage.getItem(KEY + '_m') || '[]'); } catch (e) {}
  let mode = 'week', self = [7, 14, 21], busy = false;
  const tried = {};
  box.innerHTML = `<div class="dl">
    <ul class="dl-mis" aria-label="目標"></ul>
    <div class="dl-step">
      <div class="dl-seg" role="group" aria-label="締め切りの決め方">${Object.keys(MODE).map(k => `<button type="button" data-m="${k}" aria-pressed="${k === mode}">${MODE[k].nm}</button>`).join('')}</div>
      <p class="dl-hint" data-k="hint"></p>
      <div class="dl-pick" data-k="pick" hidden>${TASK.map((t, i) => `<label><span class="dl-seal" style="background:${t.c}">${t.s}</span>${t.nm}の締め切り<select data-t="${i}">${OPT.map(([v, l]) => `<option value="${v}"${v === self[i] ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`).join('')}</div>
      <div class="dl-team" aria-label="係の 5 人">${MEM.map(m => `<span><i aria-hidden="true">${m.s}</i>${m.nm}<small>締め切りの ${m.b} 日前から</small></span>`).join('')}</div>
      <div class="dl-cal" data-k="cal" role="table" aria-label="3 週間のカレンダー。マスの中の文字は、その日に作業した人"></div>
      <p class="dl-legend">${TASK.map(t => `<span><i style="background:${t.c}"></i>${t.nm}</span>`).join('')}<span><i class="is-hurry"></i>あわてた作業（締め切りの前日・当日・すぎてから）</span></p>
      <p class="dl-cap" data-k="cap" aria-live="polite"></p>
      <div class="dl-go"><button type="button" class="dl-run" data-a="run">3 週間を動かす</button></div>
      <div class="dl-out" data-k="out" aria-live="polite"></div>
      <div class="dl-cmp" data-k="cmp" hidden></div>
    </div>
  </div>`;
  const $ = s => box.querySelector(s);
  const dlNow = () => (mode === 'self' ? self.slice() : MODE[mode].dl.slice());
  const misDraw = () => { $('.dl-mis').innerHTML = MIS.map(([k, t]) => `<li class="${done.includes(k) ? 'is-done' : ''}"><span class="dl-chk" aria-hidden="true"></span>${t}<span class="sr-only">${done.includes(k) ? '（達成）' : '（まだ）'}</span></li>`).join(''); };
  const win = ks => {
    const got = ks.filter(k => !done.includes(k)); if (!got.length) return '';
    done = [...done, ...got];
    try { localStorage.setItem(KEY + '_m', JSON.stringify(done)); localStorage.setItem(KEY, String(done.length)); } catch (e) {}
    misDraw();
    if (done.length === MIS.length) setTimeout(() => window.AZAKEI_TALK && window.AZAKEI_TALK($('[data-k="out"]'), 'shimekiri', 'top'), 400);
    return `<p class="dl-win"><span aria-hidden="true">達</span>目標を達成：${got.map(k => MIS.find(m => m[0] === k)[1]).join('／')}</p>`;
  };
  const calDraw = dl => {
    let h = '';
    for (let w = 0; w < 3; w++) {
      h += `<div class="dl-wk" role="row"><span class="dl-wl" role="rowheader">${w + 1} 週め</span>`;
      for (let k = 1; k <= 7; k++) {
        const d = w * 7 + k, due = TASK.map((t, i) => (dl[i] === d ? i : -1)).filter(i => i >= 0);
        h += `<div class="dl-day${due.length ? ' is-due' : ''}" role="cell" data-d="${d}"><b>${d}</b>${due.map(i => `<span class="dl-flag" style="--c:${TASK[i].c}" title="${TASK[i].nm}の締め切り">${TASK[i].s}</span>`).join('')}<span class="dl-work"></span></div>`;
      }
      h += '</div>';
    }
    $('[data-k="cal"]').innerHTML = h;
  };
  const reset = () => {
    $('[data-k="hint"]').textContent = MODE[mode].hint;
    $('[data-k="pick"]').hidden = mode !== 'self';
    calDraw(dlNow()); $('[data-k="out"]').innerHTML = '';
    $('[data-k="cap"]').textContent = '赤い旗のついた日が締め切り。「3 週間を動かす」を押すと、毎日だれが何をしたかが入っていきます。';
  };

  const run = async () => {
    busy = true; box.querySelectorAll('button, select').forEach(b => { b.disabled = true; });
    const dl = dlNow(); calDraw(dl);
    const r = simulate(dl);
    for (let d = 1; d <= DAYS; d++) {
      const cell = box.querySelector(`.dl-day[data-d="${d}"]`), w = cell.querySelector('.dl-work');
      w.innerHTML = r.log[d - 1].map(x => `<i class="${x.hurry || x.late ? 'is-hurry' : ''}" style="--c:${TASK[x.t].c}" title="${MEM[x.m].nm}：${TASK[x.t].nm}${x.late ? '（締め切りすぎ）' : x.hurry ? '（あわてて）' : ''}">${MEM[x.m].s}</i>`).join('');
      cell.classList.add('is-on'); if (r.log[d - 1].length >= 4) cell.classList.add('is-busy');
      TASK.forEach((t, i) => { if (r.fin[i] === d) cell.insertAdjacentHTML('beforeend', `<span class="dl-done" style="--c:${t.c}">${t.s} できた</span>`); });
      $('[data-k="cap"]').textContent = `${d} 日め：${r.log[d - 1].length ? r.log[d - 1].length + ' 人が作業' : 'だれも作業していません'}`;
      await sleep(r.log[d - 1].length ? 170 : 90);
    }
    tried[mode] = r;
    const ks = [];
    if (mode === 'end' && r.last >= r.total * .8) ks.push('end');
    if (mode === 'week' && r.onTime === 3) ks.push('week');
    if (mode === 'self' && r.onTime === 3 && r.rushed <= simulate(MODE.week.dl).rushed) ks.push('self');
    const nm = dl.map((x, i) => `${TASK[i].nm} ${x} 日め`).join('・');
    const why = mode === 'end'
      ? `締め切りが遠いあいだ、だれも動きません。いちばん早いハルでも、動きだすのは 15 日め。最後の 1 週間に ${r.last} 人日分（全部の ${Math.round(r.last / Math.max(1, r.total) * 100)}%）の作業が集まり、あわてた作業は ${r.rushed} 人日分。${r.never ? `${r.never} つの仕事は、文化祭までに終わりませんでした。` : ''}`
      : mode === 'week'
        ? `締め切りが 1 週間ごとにあると、毎週だれかが動きだします。早めに動くハルとミナが、ほとんど片づけてくれて、あわてた作業は${r.rushed ? ` ${r.rushed} 人日分だけ` : 'ありませんでした'}。最後の週の作業も ${r.last} 人日分におさまりました。`
        : `あなたの決めた締め切り（${nm}）。${r.onTime === 3 ? '3 つとも間に合いました。' : `間に合ったのは ${r.onTime} つ。`}あわてた作業は ${r.rushed} 人日分。${dl.every(x => x === 21) ? '全部を最後にすると、「最後にまとめて」と同じになります。' : new Set(dl).size < 3 ? '締め切りが同じ日に重なると、その前に作業が集まります。' : '締め切りをばらすほど、作業が 3 週間に広がります。'}`;
    const GAP = { end: 'dl-end', week: 'dl-week', self: 'dl-self' };
    $('[data-k="cap"]').textContent = '3 週間が終わりました。';
    $('[data-k="out"]').innerHTML = `<p class="dl-sum"><span>間に合った仕事<b>${r.onTime}<small> / 3</small></b></span><span>あわてた作業<b class="${r.rushed > 8 ? 'is-bad' : ''}">${r.rushed}<small> 人日</small></b></span><span>最後の週の作業<b>${r.last}<small> / ${r.total} 人日</small></b></span></p><p class="dl-why">${why}</p>${win(ks)}`;
    if (window.AZAKEI_NOTE) window.AZAKEI_NOTE(GAP[mode]);
    const ms = ['end', 'week', 'self'].filter(m => tried[m]);
    $('[data-k="cmp"]').hidden = false;
    $('[data-k="cmp"]').innerHTML = `<p class="dl-ph">ためした決め方をくらべる</p><div class="dl-tw"><table><thead><tr><th scope="col">決め方</th><th scope="col">間に合った</th><th scope="col">あわてた作業</th><th scope="col">最後の週</th></tr></thead><tbody>${ms.map(m => `<tr><th scope="row">${MODE[m].nm}</th><td>${tried[m].onTime} / 3</td><td>${tried[m].rushed} 人日</td><td>${tried[m].last} 人日</td></tr>`).join('')}</tbody></table></div>`;
    box.querySelectorAll('button, select').forEach(b => { b.disabled = false; }); busy = false;
  };

  box.addEventListener('click', e => {
    if (busy) return;
    const m = e.target.closest('[data-m]');
    if (m) { mode = m.dataset.m; box.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b === m))); reset(); return; }
    if (e.target.closest('[data-a="run"]')) run();
  });
  box.addEventListener('change', e => {
    const s = e.target.closest('select[data-t]'); if (!s || busy) return;
    self[+s.dataset.t] = +s.value; reset();
  });
  misDraw(); reset();
})();
