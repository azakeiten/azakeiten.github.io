/* ================================================================
   touban.js — 経済ラボ「いやな当番、どう分ける？」（sim.html#touban・近づいてから読みこむ）
   ・4 人で 4 つの当番を 4 週間。どの仕事がどれくらい「いや」かは、人によってちがう
   ・前半：くじ／順番に回す／ポイントで手あげ。4 週間の当番表に名札が貼られていき、いやさの合計と、いちばんつらい人をくらべる
   ・後半：トイレそうじの手あげ。「言った数字をもらう」と「2 番目に少ない数字をもらう」で、うそをつく得があるかを見る
   ・いやさも、ポイントも、すべてたとえ。見た目は touban.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-touban]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  if (!document.querySelector('link[href^="touban.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'touban.css?v=' + ver; document.head.appendChild(l); }
  const KEY = 'azakei_touban';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));

  /* 当番（上から順に、手あげで決める） */
  const T = [
    { k: 'toire', nm: 'トイレそうじ', s: 'ト' },
    { k: 'gomi', nm: 'ゴミ出し', s: 'ゴ' },
    { k: 'kokuban', nm: '黒板けし', s: '板' },
    { k: 'mizu', nm: '花の水やり', s: '花' }
  ];
  /* 人：d は、その仕事を 1 週間やるときの「いやさ」（1〜9・たとえ） */
  const P = [
    { nm: 'あなた', s: 'あ', c: '#b5432f', d: { toire: 8, gomi: 5, kokuban: 3, mizu: 2 } },
    { nm: 'ハル', s: 'ハ', c: '#b03a6a', d: { toire: 4, gomi: 6, kokuban: 2, mizu: 4 } },
    { nm: 'ミナ', s: 'ミ', c: '#2f6b3a', d: { toire: 9, gomi: 2, kokuban: 5, mizu: 3 } },
    { nm: 'ソラ', s: 'ソ', c: '#2b5f8a', d: { toire: 6, gomi: 7, kokuban: 4, mizu: 1 } }
  ];
  const sum = a => a.reduce((x, y) => x + y, 0);
  const fmt = n => (Math.round(n * 10) / 10).toString();
  const NAME = { kuji: 'くじ', junban: '順番に回す', point: 'ポイントで手あげ' };
  const HINT = {
    kuji: '毎週、くじで決めます。だれに何が当たるかは運しだい。何回かためしてみよう。',
    junban: '1 週ごとに、仕事をひとつずつずらします。4 週間で、全員が 4 つの仕事を 1 回ずつやります。',
    point: '「何ポイントもらえたら引き受ける？」をみんなが言い、いちばん少ない数字の人が引き受けます。トイレそうじから順に決め、もらうポイントはみんなで出しあいます。ここでは全員が正直に、自分のいやさと同じ数字を言うとします。'
  };

  /* 4 週間の当番表：wk[w][ti] = その週、その仕事をする人 */
  const shuffle = () => { const a = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const auction = () => { const left = [0, 1, 2, 3]; return T.map(t => { let b = left[0]; left.forEach(i => { if (P[i].d[t.k] < P[b].d[t.k]) b = i; }); left.splice(left.indexOf(b), 1); return b; }); };
  const plan = m => {
    const wk = [];
    for (let w = 0; w < 4; w++) wk.push(m === 'junban' ? T.map((t, ti) => (ti + w) % 4) : m === 'kuji' ? shuffle() : auction());
    /* 1 人ずつ：いやさ・もらったポイント・出したポイント・つらさ（= いやさ − もらう + 出す） */
    const rows = P.map((p, pi) => {
      let iya = 0, got = 0, pay = 0;
      wk.forEach(row => {
        row.forEach((who, ti) => { if (who === pi) { iya += p.d[T[ti].k]; if (m === 'point') got += p.d[T[ti].k]; } });
        if (m === 'point') pay += sum(row.map((who, ti) => P[who].d[T[ti].k])) / 4;
      });
      return { p, iya, got, pay, tsura: iya - got + pay };
    });
    return { m, wk, rows, total: sum(rows.map(r => r.iya)) };
  };

  /* ---------- 画面 ---------- */
  const MIS = [
    ['least', '4 週間の「いやさ」の合計が、いちばん少なくなる決め方を見つける'],
    ['trick', '「言った数字をもらう」ルールで、ハルの作戦を見やぶる'],
    ['honest', '「2 番目の数字をもらう」ルールで、正直に本当のいやさを言ってみる']
  ];
  let done = []; try { done = JSON.parse(localStorage.getItem(KEY + '_m') || '[]'); } catch (e) {}
  const mg = (pi, extra) => `<span class="tb-mg" style="--c:${P[pi].c}" aria-hidden="true">${P[pi].s}</span>${extra || ''}`;
  const lvl = n => `<span class="tb-lv" style="--v:${n / 9}" aria-hidden="true"></span><b>${n}</b>`;
  box.innerHTML = `<div class="tb">
    <ul class="tb-mis" aria-label="目標"></ul>
    <div class="tb-pref"><p class="tb-ph">どの当番が、どれくらい「いや」？（たとえ）</p><div class="tb-tw"><table><thead><tr><th scope="col">人</th>${T.map(t => `<th scope="col">${t.nm}</th>`).join('')}</tr></thead><tbody>${P.map((p, pi) => `<tr><th scope="row">${mg(pi)}${p.nm}</th>${T.map(t => `<td>${lvl(p.d[t.k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="tb-small">数字が大きいほど、その仕事がいや（9 がいちばん）。トイレそうじは、ハルにはそれほどでもなく、ミナにはとてもつらい。同じ仕事でも、人によって重さがちがいます。</p></div>
    <div class="tb-step"><h3 class="tb-h"><span>前半</span>4 週間の当番、どう決める？</h3>
      <div class="tb-seg" role="group" aria-label="当番の決め方"><button type="button" data-m="kuji" aria-pressed="true">くじ</button><button type="button" data-m="junban" aria-pressed="false">順番に回す</button><button type="button" data-m="point" aria-pressed="false">ポイントで手あげ</button></div>
      <p class="tb-hint" data-k="hint"></p>
      <div class="tb-board"><div class="tb-tw"><table class="tb-grid"><caption class="sr-only">4 週間の当番表</caption><thead><tr><th scope="col">当番</th>${[1, 2, 3, 4].map(w => `<th scope="col">${w} 週め</th>`).join('')}</tr></thead><tbody>${T.map((t, ti) => `<tr><th scope="row"><span class="tb-ts" aria-hidden="true">${t.s}</span>${t.nm}</th>${[0, 1, 2, 3].map(w => `<td data-c="${w}-${ti}"></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
      <div class="tb-go"><button type="button" class="tb-run" data-a="run">4 週間やってみる</button></div>
      <div class="tb-out" data-k="out1" aria-live="polite"></div>
      <div class="tb-cmp" data-k="cmp" hidden></div>
    </div>
    <div class="tb-step"><h3 class="tb-h"><span>後半</span>トイレそうじ、何ポイントで引き受ける？</h3>
      <p class="tb-hint">今週のトイレそうじを、手あげで決めます。いちばん少ない数字を言った人が引き受けて、ポイントをもらいます。あなたのいやさは 8。ほかの 3 人の数字は、手をあげるまでわかりません。</p>
      <div class="tb-seg" role="group" aria-label="もらえるポイントのルール"><button type="button" data-r="say" aria-pressed="true">言った数字をもらう</button><button type="button" data-r="second" aria-pressed="false">2 番目に少ない数字をもらう</button></div>
      <label class="tb-range"><span>あなたが言う数字</span><input type="range" min="1" max="12" step=".5" value="8" data-k="bid"><output data-k="bidv">8</output></label>
      <div class="tb-hands" data-k="hands"></div>
      <div class="tb-go"><button type="button" class="tb-run" data-a="bid">手をあげる</button></div>
      <div class="tb-out" data-k="out2" aria-live="polite"></div>
    </div>
  </div>`;
  const $ = s => box.querySelector(s);
  const misDraw = () => { $('.tb-mis').innerHTML = MIS.map(([k, t]) => `<li class="${done.includes(k) ? 'is-done' : ''}"><span class="tb-chk" aria-hidden="true"></span>${t}<span class="sr-only">${done.includes(k) ? '（達成）' : '（まだ）'}</span></li>`).join(''); };
  const win = ks => {
    const got = ks.filter(k => !done.includes(k)); if (!got.length) return '';
    done = [...done, ...got];
    try { localStorage.setItem(KEY + '_m', JSON.stringify(done)); localStorage.setItem(KEY, String(done.length)); } catch (e) {}
    misDraw();
    if (done.length === MIS.length) setTimeout(() => window.AZAKEI_TALK && window.AZAKEI_TALK($('[data-k="out2"]'), 'touban', 'top'), 400);
    return `<p class="tb-win"><span aria-hidden="true">達</span>目標を達成：${got.map(k => MIS.find(m => m[0] === k)[1]).join('／')}</p>`;
  };
  const note = id => { if (window.AZAKEI_NOTE) window.AZAKEI_NOTE(id); };
  let meth = 'kuji', rule = 'say', busy = false;
  const tried = {};

  /* ---------- 前半：4 週間 ---------- */
  const clearBoard = () => box.querySelectorAll('.tb-grid td').forEach(td => { td.innerHTML = ''; });
  const run = async () => {
    busy = true; $('[data-a="run"]').disabled = true; $('[data-k="out1"]').innerHTML = '';
    const r = plan(meth); clearBoard();
    for (let w = 0; w < 4; w++) {
      for (let ti = 0; ti < 4; ti++) {
        const who = r.wk[w][ti], n = P[who].d[T[ti].k];
        const td = box.querySelector(`[data-c="${w}-${ti}"]`);
        td.innerHTML = `<span class="tb-cell${n >= 7 ? ' is-hard' : ''}">${mg(who)}<small>${n}</small><span class="sr-only">${P[who].nm}（いやさ ${n}）</span></span>`;
        await sleep(meth === 'point' && w ? 40 : 110);
      }
      await sleep(160);
    }
    const max = Math.max(...r.rows.map(x => x.tsura)), min = Math.min(...r.rows.map(x => x.tsura));
    const top = 40;
    const NOTE = {
      kuji: `くじは公平に見えますが、運しだい。苦手な仕事が同じ人に重なると、その人だけがとてもつらくなります。もう 1 回ためすと、結果が変わります。`,
      junban: `全員が同じ仕事を 1 回ずつやるので、つらさの差は小さくなります。でも、トイレそうじがとても苦手なミナも、必ず 1 回はやります。いやさの合計は 71 と大きいままです。`,
      point: `いちばん平気な人が、その仕事を引き受けます。毎週ハルがトイレそうじ、ミナがゴミ出し。いやさの合計は 4 週間で 40 まで小さくなり、ポイントを出しあうと、4 人のつらさはそろって ${fmt(max)} になりました。順番に回すより、全員が楽になっています。`
    };
    const GAP = {
      kuji: ['tb-kuji', '運が悪い人に、苦手な仕事が重なる'],
      junban: ['tb-junban', '苦手な人も同じ回数やるので、いやさの合計が大きい'],
      point: ['tb-poor', 'ポイントがほしい人ほど、いやな仕事を安く引き受けてしまう。いつも同じ人がトイレそうじ、にもなりやすい']
    };
    $('[data-k="out1"]').innerHTML = `<div class="tb-tw"><table class="tb-res"><thead><tr><th scope="col">人</th><th scope="col">いやさ</th>${meth === 'point' ? '<th scope="col">もらった</th><th scope="col">出した</th>' : ''}<th scope="col">つらさ</th></tr></thead><tbody>${r.rows.map(x => `<tr${x.tsura === max && max !== min ? ' class="is-max"' : ''}><th scope="row">${mg(P.indexOf(x.p))}${x.p.nm}</th><td>${x.iya}</td>${meth === 'point' ? `<td>${fmt(x.got)}</td><td>${fmt(x.pay)}</td>` : ''}<td><span class="tb-bar" style="--v:${Math.min(1, x.tsura / top)}" aria-hidden="true"></span><b>${fmt(x.tsura)}</b></td></tr>`).join('')}</tbody></table></div>
      <p class="tb-sum"><span>いやさの合計<b>${r.total}</b></span><span>いちばんつらい人<b>${fmt(max)}</b></span><span>つらさの差<b>${fmt(max - min)}</b></span></p>
      <p class="tb-why">${NOTE[meth]}</p><p class="tb-gap"><span aria-hidden="true">隙</span><b>すき間</b>${GAP[meth][1]}</p>${win(meth === 'point' ? ['least'] : [])}`;
    note(GAP[meth][0]);
    const prev = tried[meth]; tried[meth] = { total: r.total, max, diff: max - min, n: prev ? prev.n + 1 : 1 };
    const ms = ['kuji', 'junban', 'point'].filter(m => tried[m]);
    $('[data-k="cmp"]').hidden = false;
    $('[data-k="cmp"]').innerHTML = `<p class="tb-ph">ためした決め方をくらべる</p><div class="tb-tw"><table><thead><tr><th scope="col">決め方</th><th scope="col">いやさの合計</th><th scope="col">いちばんつらい人</th><th scope="col">つらさの差</th></tr></thead><tbody>${ms.map(m => `<tr><th scope="row">${NAME[m]}${m === 'kuji' ? `<small>（最後の 1 回）</small>` : ''}</th><td>${tried[m].total}</td><td>${fmt(tried[m].max)}</td><td>${fmt(tried[m].diff)}</td></tr>`).join('')}</tbody></table></div><p class="tb-small">「つらさ」は、いやさから、もらったポイントを引いて、出しあったポイントを足した数（たとえ）。${ms.length < 3 ? `あと ${3 - ms.length} つの決め方もためしてみよう。` : 'ポイントは、仕事が平気な人に引き受けてもらい、その分をみんなで返すしかけです。'}</p>`;
    $('[data-a="run"]').disabled = false; $('[data-a="run"]').textContent = meth === 'kuji' ? 'もう 1 回くじを引く' : '4 週間やってみる'; busy = false;
  };

  /* ---------- 後半：トイレそうじの手あげ ---------- */
  const OTHER = {
    say: [[1, 5.5, 'ソラはたぶん 6 って言う。なら 5.5 にしておこう'], [2, 9, 'トイレはほんとうに苦手。9 ならやる'], [3, 6, '6 ならやってもいいかな']],
    second: [[1, 4, 'もらえるのは 2 番目の数字。なら本当の 4 を言えばいい'], [2, 9, 'トイレはほんとうに苦手。9 ならやる'], [3, 6, '6 ならやってもいいかな']]
  };
  const hands = (bids, open) => {
    $('[data-k="hands"]').innerHTML = bids.map(([pi, b, say], i) => `<div class="tb-hand${open && i === 0 ? ' is-win' : ''}${open ? ' is-open' : ''}" style="--c:${P[pi].c};--i:${i}">${mg(pi)}<p class="tb-hn">${P[pi].nm}</p><p class="tb-bid">${open ? `<b>${fmt(b)}</b> ポイント` : '？'}</p>${open && say ? `<p class="tb-say">${say}</p>` : ''}</div>`).join('');
  };
  const bidNow = () => +$('[data-k="bid"]').value;
  const resetHands = () => { hands([[0, bidNow()], [1], [2], [3]], false); $('[data-k="out2"]').innerHTML = ''; };
  const bid = async () => {
    busy = true; $('[data-a="bid"]').disabled = true;
    const mine = bidNow();
    /* 同じ数字なら、先に手をあげていたほかの人が引き受ける */
    const all = [...OTHER[rule].map(x => [...x]), [0, mine, '']].sort((a, b) => a[1] - b[1] || (a[0] === 0) - (b[0] === 0));
    hands(all, false); await sleep(500);
    hands(all, true); await sleep(reduce ? 0 : 700);
    const [wi, wb] = all[0], getP = rule === 'say' ? wb : all[1][1], cost = P[wi].d.toire, gain = getP - cost;
    let msg, ks = [], gap = '';
    if (wi === 0) {
      msg = `あなたが引き受けました。もらうのは ${fmt(getP)} ポイント、いやさは 8。${gain < 0 ? `差し引き −${fmt(-gain)}。いやさのほうが大きい、損な引き受け方です。安く言いすぎると、こうなります。` : `差し引き +${fmt(gain)}。`}`;
    } else if (rule === 'say') {
      msg = `${P[wi].nm}が引き受けて、${fmt(getP)} ポイントもらいます。でもハルの本当のいやさは 4。ソラの数字を読んで、${fmt(getP - cost)} ポイント多めに言いました。その分は、みんなが出しあうポイントです。言った数字がそのままもらえると、ほかの人の数字を読んで、つり上げる得が生まれます。`;
      if (wi === 1) { ks = ['trick']; gap = 'tb-uso'; }
    } else {
      msg = `${P[wi].nm}が引き受けて、もらうのは 2 番目に少ない数字の ${fmt(getP)} ポイント。ハルは何と言っても、もらえる数字は変わりません。だから、うそをつく得がなく、本当のいやさ 4 を言いました。${mine === 8 ? 'あなたも本当の 8 を言って、引き受けませんでした。いやさ 8 の仕事を 8 より少ないポイントでやるのは損なので、それでいいのです。正直に言うのが、いちばん安全です。' : mine < 8 ? 'あなたは 8 より少なく言いましたが、引き受けずにすみました。もっと少なく言うと、損な仕事が回ってきます。' : 'あなたは 8 より大きく言いましたが、結果は同じでした。'}`;
      if (mine === 8) ks = ['honest'];
    }
    $('[data-k="out2"]').innerHTML = `<p class="tb-why">${msg}</p>${gap ? '<p class="tb-gap"><span aria-hidden="true">隙</span><b>すき間</b>言った数字がもらえると、ほかの人の数字を読んで、つり上げる人が出る</p>' : ''}${win(ks)}${done.includes('trick') && done.includes('honest') ? '<div class="tb-fact"><p><b>本当の世界では</b>「いちばん安く言った人が引き受け、2 番目の数字を受け取る」入札は、経済学者のヴィックリーが 1961 年の論文で考えた仕組みとして知られ、ヴィックリーは 1996 年にノーベル経済学賞を受けたと説明されています。また、きつい仕事やいやな仕事ほど、給料を高くしないと人が集まりにくい、という考え方は、アダム・スミスの『国富論』にも出てくると説明されています。</p><p class="tb-small">当番、いやさ、ポイントの数字はすべてたとえです。</p></div>' : ''}`;
    if (gap) note(gap);
    $('[data-a="bid"]').disabled = false; busy = false;
  };

  box.addEventListener('click', e => {
    if (busy) return;
    const m = e.target.closest('[data-m]');
    if (m) { meth = m.dataset.m; box.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b === m))); $('[data-k="hint"]').textContent = HINT[meth]; $('[data-k="out1"]').innerHTML = ''; $('[data-a="run"]').textContent = '4 週間やってみる'; clearBoard(); return; }
    const r = e.target.closest('[data-r]');
    if (r) { rule = r.dataset.r; box.querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', String(b === r))); resetHands(); return; }
    const a = e.target.closest('[data-a]');
    if (!a) return;
    if (a.dataset.a === 'run') run();
    if (a.dataset.a === 'bid') bid();
  });
  $('[data-k="bid"]').addEventListener('input', () => { if (busy) return; $('[data-k="bidv"]').textContent = fmt(bidNow()); resetHands(); });
  $('[data-k="hint"]').textContent = HINT.kuji;
  misDraw(); resetHands();
  window.AZAKEI_TOUBAN = { plan, P, T };
})();
