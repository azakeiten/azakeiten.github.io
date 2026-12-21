/* ================================================================
   shoki.js — 経済ラボ「申しこみ用紙、はじめから○がついていたら？」（sim.html#shoki・近づいてから読みこむ）
   ・文化祭のあとの片づけボランティア。実行委員は、当日 15 人に来てほしい（たとえ）
   ・クラス 40 人に申しこみ用紙をくばる。3 つの用紙をくらべる：
       ○をつけた人だけ（はじめは空らん）／はじめから「出る」に○（出ない人が消す）／「出る・出ない」のどちらかに必ず○
   ・40 人のうち 18 人は本当は出たい。20 人は用紙をよく読まずに、そのまま出してしまう（たとえ）
   ・名簿の人数だけでなく、当日来た人・出たくないのに名前がのった人・出たかったのに名前がない人もかぞえる
   ・カードは HTML のマス（スマホでも文字が小さくならないように）。見た目は shoki.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-shoki]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  if (!document.querySelector('link[href^="shoki.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'shoki.css?v=' + ver; document.head.appendChild(l); }
  const KEY = 'azakei_shoki';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const N = 40, WANT_GOAL = 15;

  /* 40 人（決まった並び）。want：本当は出たい／read：用紙をよく読んで自分で書く
     busy：出たくても当日は用事で来られない／drag：出たくないのに名前がのったとき、しぶしぶ来る */
  const KIND = [];
  // 出たい・よく読む 9 人（うち 1 人は当日用事）、出たい・読まない 9 人（うち 1 人は当日用事）
  for (let i = 0; i < 9; i++) KIND.push({ want: true, read: true, busy: i === 4 });
  for (let i = 0; i < 9; i++) KIND.push({ want: true, read: false, busy: i === 6 });
  // 出たくない・よく読む 11 人、出たくない・読まない 11 人（うち 4 人は、名前がのればしぶしぶ来る）
  for (let i = 0; i < 11; i++) KIND.push({ want: false, read: true });
  for (let i = 0; i < 11; i++) KIND.push({ want: false, read: false, drag: i % 3 === 0 });
  let s = 11; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = KIND.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [KIND[i], KIND[j]] = [KIND[j], KIND[i]]; }
  const ST = KIND.map((k, i) => ({ ...k, no: i + 1 }));

  const MODE = {
    in: { nm: '○をつけた人だけ', start: null, hint: '「出る」の○は、はじめは空らん。出たい人が、自分で○をつけます。', paper: '片づけに出る人は○をつけてください　□ 出る' },
    out: { nm: 'はじめから○', start: true, hint: '「出る」に、はじめから○がついています。出られない人が、自分で消します。', paper: '出られない人は○を消してください　■ 出る' },
    choice: { nm: '必ずどちらかに○', start: null, hint: '「出る」「出ない」のどちらかに、必ず○をつけます。空らんの用紙は、係が返して書いてもらいます。', paper: 'どちらかに○をつけてください　□ 出る　□ 出ない' }
  };
  const MIS = [
    ['in', '「○をつけた人だけ」で、出たかったのに名前がもれた人を見る'],
    ['out', '「はじめから○」で、名簿は多いのに当日来ない人を見る'],
    ['choice', '出たくない人の名前を 0 にしたまま、当日 15 人を集める']
  ];

  const simulate = m => ST.map(p => {
    let on, chose;
    if (m === 'in') { chose = p.read; on = p.read && p.want; }
    else if (m === 'out') { chose = p.read; on = p.read ? p.want : true; }
    else { chose = true; on = p.want; }
    const come = on && (p.want ? !p.busy : !!p.drag);
    const forced = on && !p.want, miss = !on && p.want;
    return { on, chose, come, forced, miss, back: m === 'choice' && !p.read };
  });
  const tally = r => ({
    on: r.filter(x => x.on).length, come: r.filter(x => x.come).length,
    noshow: r.filter(x => x.on && !x.come).length, forced: r.filter(x => x.forced).length,
    miss: r.filter(x => x.miss).length, back: r.filter(x => x.back).length
  });

  let done = []; try { done = JSON.parse(localStorage.getItem(KEY + '_m') || '[]'); } catch (e) {}
  let mode = 'in', busy = false;
  const tried = {};
  box.innerHTML = `<div class="df">
    <ul class="df-mis" aria-label="目標"></ul>
    <div class="df-step">
      <div class="df-seg" role="group" aria-label="申しこみ用紙の形">${Object.keys(MODE).map(k => `<button type="button" data-m="${k}" aria-pressed="${k === mode}">${MODE[k].nm}</button>`).join('')}</div>
      <p class="df-hint" data-k="hint"></p>
      <p class="df-paper" data-k="paper" aria-label="くばる用紙"></p>
      <div class="df-class" data-k="cls" role="list" aria-label="クラス 40 人の用紙"></div>
      <p class="df-legend"><span><i class="is-on"></i>名簿にのった</span><span><i class="is-come"></i>当日来た</span><span><i class="is-forced"></i>出たくないのに名前がのった</span><span><i class="is-miss"></i>出たかったのに名前がない</span></p>
      <p class="df-cap" data-k="cap" aria-live="polite"></p>
      <div class="df-go"><button type="button" class="df-run" data-a="run">用紙をくばって、当日をむかえる</button></div>
      <div class="df-out" data-k="out" aria-live="polite"></div>
      <div class="df-cmp" data-k="cmp" hidden></div>
    </div>
  </div>`;
  const $ = q => box.querySelector(q);
  const misDraw = () => { $('.df-mis').innerHTML = MIS.map(([k, t]) => `<li class="${done.includes(k) ? 'is-done' : ''}"><span class="df-chk" aria-hidden="true"></span>${t}<span class="sr-only">${done.includes(k) ? '（達成）' : '（まだ）'}</span></li>`).join(''); };
  const win = ks => {
    const got = ks.filter(k => !done.includes(k)); if (!got.length) return '';
    done = [...done, ...got];
    try { localStorage.setItem(KEY + '_m', JSON.stringify(done)); localStorage.setItem(KEY, String(done.length)); } catch (e) {}
    misDraw();
    if (done.length === MIS.length) setTimeout(() => window.AZAKEI_TALK && window.AZAKEI_TALK($('[data-k="out"]'), 'shoki', 'top'), 400);
    return `<p class="df-win"><span aria-hidden="true">達</span>目標を達成：${got.map(k => MIS.find(m => m[0] === k)[1]).join('／')}</p>`;
  };
  const card = (p, st) => `<div class="df-card${st}" role="listitem" data-i="${p.no - 1}"><b>${p.no}</b><span class="df-ck" aria-hidden="true"></span><small></small></div>`;
  const reset = () => {
    const M = MODE[mode];
    $('[data-k="hint"]').textContent = M.hint;
    $('[data-k="paper"]').textContent = M.paper;
    $('[data-k="cls"]').innerHTML = ST.map(p => card(p, M.start ? ' is-on' : '')).join('');
    $('[data-k="out"]').innerHTML = '';
    $('[data-k="cap"]').textContent = 'マスの数字は出席番号。ボタンを押すと、1 人ずつ用紙を書いて出します。';
  };

  const run = async () => {
    busy = true; box.querySelectorAll('button').forEach(b => { b.disabled = true; });
    reset(); await sleep(200);
    const r = simulate(mode), t = tally(r);
    const cells = [...box.querySelectorAll('.df-card')];
    // 1. 用紙を書く
    for (let i = 0; i < N; i++) {
      const c = cells[i], x = r[i];
      c.classList.toggle('is-on', x.on); if (x.chose) c.classList.add('is-self');
      c.querySelector('small').textContent = x.back ? '返して書く' : x.chose ? '自分で' : 'そのまま';
      c.classList.add('is-pop');
      $('[data-k="cap"]').textContent = `${i + 1} 人め：${x.back ? '空らんで出したので、係が返して書いてもらいました' : x.chose ? (x.on ? '「出る」に○' : '「出ない」') : '読まずに、そのまま出しました'}`;
      await sleep(x.chose ? 70 : 45);
    }
    $('[data-k="cap"]').textContent = `名簿にのったのは ${t.on} 人。いよいよ当日です。`;
    await sleep(700);
    // 2. 当日
    for (let i = 0; i < N; i++) {
      const c = cells[i], x = r[i];
      if (x.on) { c.classList.add(x.come ? 'is-come' : 'is-noshow'); c.querySelector('small').textContent = x.come ? '来た' : '来ない'; await sleep(55); }
    }
    await sleep(300);
    cells.forEach((c, i) => { if (r[i].forced) c.classList.add('is-forced'); if (r[i].miss) c.classList.add('is-miss'); });
    $('[data-k="cap"]').textContent = `当日、片づけに来たのは ${t.come} 人。赤い枠は出たくないのに名前がのった人、点線の枠は出たかったのに名前がない人です。`;
    tried[mode] = t;
    const ks = [];
    if (mode === 'in' && t.miss > 0) ks.push('in');
    if (mode === 'out' && t.noshow > 0) ks.push('out');
    if (t.forced === 0 && t.come >= WANT_GOAL) ks.push('choice');
    const why = mode === 'in'
      ? `自分で○をつけたのは、用紙をよく読んだ出たい人だけ。出たかったのに、読まずにそのまま出した ${t.miss} 人の名前がもれました。当日来たのは ${t.come} 人で、15 人に届きません。`
      : mode === 'out'
        ? `読まずにそのまま出した人は、全員「出る」のまま。名簿は ${t.on} 人にふえ、当日も ${t.come} 人来ました。でも、名簿の ${t.on} 人のうち ${t.forced} 人は本当は出たくなかった人。名前がのったのに来なかった人も ${t.noshow} 人いました。数はそろっても、来る人の気持ちとはずれています。`
        : `空らんで出した ${t.back} 人には、係が用紙を返して書いてもらいました。手間はかかりますが、名簿は本当に出たい ${t.on} 人だけ。出たくない人の名前は 0 で、当日は ${t.come} 人来ました。`;
    const GAP = { in: 'df-in', out: 'df-out', choice: 'df-choice' };
    $('[data-k="out"]').innerHTML = `<p class="df-sum"><span>名簿の人数<b>${t.on}<small> 人</small></b></span><span>当日来た人<b class="${t.come >= WANT_GOAL ? 'is-ok' : ''}">${t.come}<small> / 15 人</small></b></span><span>出たくないのに名前<b class="${t.forced ? 'is-bad' : ''}">${t.forced}<small> 人</small></b></span><span>出たかったのに名前なし<b class="${t.miss ? 'is-bad' : ''}">${t.miss}<small> 人</small></b></span></p><p class="df-why">${why}</p>${win(ks)}`;
    if (window.AZAKEI_NOTE) window.AZAKEI_NOTE(GAP[mode]);
    const ms = ['in', 'out', 'choice'].filter(m => tried[m]);
    $('[data-k="cmp"]').hidden = false;
    $('[data-k="cmp"]').innerHTML = `<p class="df-ph">ためした用紙をくらべる</p><div class="df-tw"><table><thead><tr><th scope="col">用紙</th><th scope="col">名簿</th><th scope="col">当日来た</th><th scope="col">出たくないのに</th><th scope="col">係の手間</th></tr></thead><tbody>${ms.map(m => `<tr><th scope="row">${MODE[m].nm}</th><td>${tried[m].on} 人</td><td>${tried[m].come} 人</td><td>${tried[m].forced} 人</td><td>${tried[m].back ? `${tried[m].back} 枚を返す` : 'なし'}</td></tr>`).join('')}</tbody></table></div>`;
    box.querySelectorAll('button').forEach(b => { b.disabled = false; }); busy = false;
  };

  box.addEventListener('click', e => {
    if (busy) return;
    const m = e.target.closest('[data-m]');
    if (m) { mode = m.dataset.m; box.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b === m))); reset(); return; }
    if (e.target.closest('[data-a="run"]')) run();
  });
  misDraw(); reset();
})();
