/* ================================================================
   daily.js — トップの「今週の 1 問」
   ・quiz-data.js の全問題から、日本時間の「週」（月曜はじまり）で 1 問を自動で選ぶ（部員の手間なし）
   ・その週は、だれが開いても同じ問題・同じ選択肢の並び。毎週月曜に切りかわる
   ・答えた結果と「◯週連続正解」は、その人のブラウザにだけ保存
   ================================================================ */
(function() {
  const box = document.querySelector('[data-daily-q]');
  const Q = window.AZAKEI_QUIZ_Q;
  if (!box || !Q) return;

  const LV = { easy: 'かんたん', normal: '普通', hard: '激ムズ' };
  const all = Object.entries(Q).flatMap(([lv, list]) => list.map(q => ({ ...q, lv })));
  // 日本時間の「今日」と「今週」（1970-01-05 が月曜なので、そこから 7 日ごとに数える）
  const jst = new Date(Date.now() + 9 * 3600e3);
  const dayNo = Math.floor(Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate()) / 864e5);
  const weekNo = Math.floor((dayNo - 4) / 7);
  const monday = new Date((weekNo * 7 + 4) * 864e5), sunday = new Date((weekNo * 7 + 10) * 864e5);
  const md = d => `${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
  const daysLeft = (weekNo * 7 + 11) - dayNo;   // 次の月曜まで
  // 毎週ちがう問題を、順番がわかりにくいように選ぶ（17 と問題数は互いに素になるよう調整）
  // 2026.10.14 に問題を増やしたので、10/19（月）の週の前までは、前からの問題だけで選ぶ（今週の問題が途中で変わらないように）
  const W0 = Math.floor((Date.UTC(2026, 9, 19) / 864e5 - 4) / 7);
  // 2026.10.23 にも問題を増やしたので（added: 2）、10/26（月）の週から使う
  const W1 = Math.floor((Date.UTC(2026, 9, 26) / 864e5 - 4) / 7);
  // 2026.11.26 にも問題を増やしたので（added: 3）、11/30（月）の週から使う
  const W2 = Math.floor((Date.UTC(2026, 10, 30) / 864e5 - 4) / 7);
  // 2026.12.02 にも問題を増やしたので（added: 4）、12/7（月）の週から使う（今週の 1 問が途中で変わらないように）
  const W3 = Math.floor((Date.UTC(2026, 11, 7) / 864e5 - 4) / 7);
  const pickFor = w => { const pool = w < W0 ? all.filter(x => !x.added) : w < W1 ? all.filter(x => !x.added || x.added === 1) : w < W2 ? all.filter(x => x.added !== 3 && x.added !== 4) : w < W3 ? all.filter(x => x.added !== 4) : all; let s = 17; while (gcd(s, pool.length) !== 1) s++; return pool[((w * s) % pool.length + pool.length) % pool.length]; };
  const q = pickFor(weekNo);
  // 選択肢の並びも週で決める
  let seed = Math.abs(weekNo) + 1;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  rand(); rand();
  const choices = q.a.map((t, i) => ({ t, ok: i === 0 })).map(c => [rand(), c]).sort((a, b) => a[0] - b[0]).map(c => c[1]);

  const KEY = 'azakei_weekly';
  let save = {};
  try { save = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}

  box.innerHTML = `
    <div class="dq-head">
      <p class="dq-kicker">今週の 1 問<small>${md(monday)}〜${md(sunday)}</small></p>
      <span class="dq-level dq-${q.lv}">${LV[q.lv]}</span>
    </div>
    <h2 class="dq-q">${q.q}</h2>
    <div class="dq-choices">${choices.map((c, i) => `<button type="button" class="dq-choice" data-ok="${c.ok ? 1 : 0}"><span>${'ABCD'[i]}</span>${c.t}</button>`).join('')}</div>
    <div class="dq-result" aria-live="polite"></div>
    <p class="dq-week">毎週月曜に新しい問題。次の問題まで、あと ${daysLeft} 日。</p>
    ${(() => { const p = pickFor(weekNo - 1), pm = new Date(((weekNo - 1) * 7 + 4) * 864e5); return `<details class="dq-prev"><summary><span>先週の 1 問</span>${md(pm)}〜 の答えを見る</summary><p class="dq-prev-q">${p.q}</p><p class="dq-prev-a">答え：<b>${p.a[0]}</b></p><p class="dq-prev-note">${p.note}</p></details>`; })()}`;
  const result = box.querySelector('.dq-result');
  const btns = [...box.querySelectorAll('.dq-choice')];

  function reveal(pickedIdx, fresh) {
    const ok = btns[pickedIdx] && btns[pickedIdx].dataset.ok === '1';
    btns.forEach((b, i) => { b.disabled = true; if (b.dataset.ok === '1') b.classList.add('is-right'); if (i === pickedIdx && !ok) b.classList.add('is-wrong'); });
    const streak = save.streak || 0;
    result.innerHTML = `
      <p class="dq-verdict ${ok ? 'ok' : 'ng'}">${ok ? '正解！' : '残念……'}${ok && streak > 1 ? `<small>${streak} 週連続正解中</small>` : ''}</p>
      <p class="dq-note">${q.note}</p>
      ${(() => { const g = window.AZAKEI_GL_FOR ? AZAKEI_GL_FOR(q) : []; return g.length ? `<p class="gl-chips"><span>関連する言葉</span>${g.map(([, id, label]) => `<a href="glossary.html#${id}">${label}</a>`).join("")}</p>` : ""; })()}
      <p class="dq-next">来週の月曜に、また新しい問題が出ます。<a href="quiz.html">待ちきれない人は、億万長者クイズで →</a></p>
      <p class="dq-share-row"><button type="button" class="dq-share" data-ok="${ok ? 1 : 0}">友だちにも出してみる</button></p>`;
    // 結果を共有（スマホは共有メニュー、パソコンは文をコピー）。答えは書かない
    const sb = result.querySelector('.dq-share');
    sb.addEventListener('click', () => {
      const text = `${ok ? '麻経の「今週の 1 問」に正解しました。' : '麻経の「今週の 1 問」、むずかしかった……。'}あなたはわかる？`, url = 'https://azakeiten.github.io/#weekly';
      const done = m => { sb.textContent = m; setTimeout(() => { sb.textContent = '友だちにも出してみる'; }, 2000); };
      if (navigator.share) navigator.share({ title: '麻経 今週の 1 問', text, url }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(`${text} ${url}`).then(() => done('文をコピーしました'), () => {});
    });
    if (fresh && ok && !matchMedia('(prefers-reduced-motion: reduce)').matches) box.classList.add('is-correct');
  }

  if (save.week === weekNo && Number.isInteger(save.pick)) { reveal(save.pick, false); stats(null); }

  btns.forEach((b, i) => b.addEventListener('click', () => {
    const ok = b.dataset.ok === '1';
    // 連続正解：先週も正解していたら +1
    const streak = ok ? ((save.lastOk === weekNo - 1 ? save.streak || 0 : 0) + 1) : 0;
    save = { week: weekNo, pick: i, streak, lastOk: ok ? weekNo : save.lastOk };
    try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {}
    reveal(i, true);
    stats(ok);
  }));

  /* ---- みんなの正解率（Firestore: weekly/{週の番号}、1 人 1 回だけ数える） ---- */
  async function stats(myAnswer) {
    const cfg = window.AZAKEI && window.AZAKEI.firebase;
    if (!cfg) return;
    // 手元の試作（localhost など）では、本番の集計に入れない・読みにも行かない
    if (location.hostname !== 'azakeiten.github.io') return;
    const line = document.createElement('p');
    line.className = 'dq-rate';
    result.appendChild(line);
    try {
      const SDK = 'https://www.gstatic.com/firebasejs/12.19.0/';
      const [appMod, authMod, fs] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js')]);
      const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(cfg);
      const auth = authMod.getAuth(app);
      await auth.authStateReady();
      if (!auth.currentUser) await authMod.signInAnonymously(auth);
      const db = fs.getFirestore(app);
      const ref = fs.doc(db, 'weekly', String(weekNo));
      // 今回はじめて答えたなら、集計に 1 票ぶん足す（すでに数えられていたら足さない）
      if (myAnswer !== null) {
        const mine = fs.doc(ref, 'answers', auth.currentUser.uid);
        const already = await fs.getDoc(mine).then(s => s.exists()).catch(() => true);
        if (!already) {
          const cur = await fs.getDoc(ref);
          if (!cur.exists()) { try { await fs.setDoc(ref, { n: 0, ok: 0 }); } catch (e) { /* ほかの人が先に作った */ } }
          const batch = fs.writeBatch(db);
          batch.set(mine, { ok: !!myAnswer, at: fs.serverTimestamp() });
          batch.update(ref, { n: fs.increment(1), ok: fs.increment(myAnswer ? 1 : 0) });
          await batch.commit();
        }
      }
      const s = await fs.getDoc(ref);
      if (!s.exists() || !s.data().n) { line.remove(); return; }
      const { n, ok } = s.data();
      const pct = Math.round(ok / n * 100);
      line.innerHTML = `<span class="dq-rate-bar"><i style="width:${pct}%"></i></span><span>みんなの正解率 <b>${pct}%</b>（${n.toLocaleString('ja-JP')} 人中）</span>`;
    } catch (e) { line.remove(); }
  }

  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
})();
