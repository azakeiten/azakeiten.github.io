/* ================================================================
   ideabox.js — しかけのアイデア箱（azakei.html #ideabox。近づいてから読みこむ）
   ・身の回りの困りごとと、それを解く「しかけ」の案を、だれでも入れられる
   ・名前・メールは聞かない（匿名ログイン）。1 人 3 案まで、次の案まで 10 分あける
   ・入れた案は、すぐには出ない。部員が管理ページ（admin.html）で読んで「載せる」を押したものだけ、ここに並ぶ
   ・案の正しさ（長さ・使えない文字・数・間かく）は firestore.rules の ideas / ideaMarks で守る
   ・< > と、URL・メールアドレス・4 けた以上の数字（電話番号など）は入れられない。ここでも先に知らせる
   ・ルールがまだ公開されていないときは「準備中」と出して、用紙のお試しだけできる
   ・見た目は ideabox.css（このファイルが読みこむ）
   ・試すとき：window.AZAKEI_IDEABOX_API に { start(onList, onErr), mine(), send(x), status(n) } を入れると、Firebase の代わりに使う
   ================================================================ */
(function () {
  const box = document.querySelector('[data-ideabox]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  if (!document.querySelector('link[href^="ideabox.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'ideabox.css?v=' + ver; document.head.appendChild(l); }
  const D = window.AZAKEI || {};
  const SAVE = 'azakei_ideabox', MAX = 3, GAP = 10 * 60e3, SHOW = 9;
  const KINDS = [
    { k: 'tok', s: '得', name: 'ごほうび', hint: 'やると得をする', gap: 'ごほうびだけ取って、本当の目的はやらない人が出ないかな？ ごほうびをやめたら、元にもどらないかな？' },
    { k: 'son', s: '損', name: 'ばっそく', hint: 'やらないと損をする', gap: '「払えばいい」と考える人や、見つからないようにする人が出ないかな？ 困るのは、弱い立場の人じゃないかな？' },
    { k: 'mieru', s: '見', name: '見える化', hint: '数や様子を見せる', gap: '見えても動かない人はいないかな？ 見えたことで、かえって 1 か所に集まったりしないかな？' },
    { k: 'raku', s: '楽', name: '手間を減らす', hint: 'やりやすくする', gap: '楽になって、かえって使いすぎたり、ほかの場所が混んだりしないかな？ その手間の分は、だれが引き受ける？' }
  ];
  const KD = Object.fromEntries(KINDS.map(x => [x.k, x]));
  const EXAMPLES = ['貸し傘が返ってこない', '自習室の席取り', '文化祭の行列が長い', '教室の電気のつけっぱなし'];
  // 入れられない言葉（ひらがなにそろえてくらべる）。最後は部員が読んで決める
  const NG = ['しね', 'ころす', 'ころせ', 'うんこ', 'ちんこ', 'まんこ', 'きもい', 'きしょ', 'ばか', 'あほ', 'くそ', 'ぶす', 'でぶ', 'かす', 'くず', 'はげ', 'ざこ', 'えろ', 'せっくす', '死ね', '殺', '糞', '馬鹿'];
  const BAD = /[<>]|https?|www\.|[@＠]|[0-9０-９]{4,}|\.(com|net|org|jp|io|xyz|me)/i;
  const hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const one = s => String(s || '').replace(/\s+/g, ' ').trim();
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(SAVE) || '[]'); if (!Array.isArray(saved)) saved = []; } catch (e) { saved = []; }
  const keep = () => { try { localStorage.setItem(SAVE, JSON.stringify(saved.slice(0, MAX))); } catch (e) {} };

  let api = null, ready = false, busy = false, list = [], filter = '', more = false, mark = null, kind = 'tok';
  /* つくる道のメモ（すき間ノート → 部品箱から来たとき）。このタブの中だけで、送らない */
  let make = null; try { make = JSON.parse(sessionStorage.getItem('azakei_make') || 'null'); } catch (e) {}
  if (make && make.part && KD[make.part.kind]) kind = make.part.kind;
  const memoHtml = () => make && (make.gap || make.part) ? `<div class="mk-memo is-ib" data-k="memo"><ol class="mk-steps" aria-label="仕組みをつくる道"><li class="is-done"><span>1</span>すき間を見つける</li><li class="is-done"><span>2</span>部品を選ぶ</li><li class="is-now" aria-current="step"><span>3</span>案を書く</li></ol><p class="mk-h">設計メモ<small>このタブの中だけ。送られません</small></p>${make.gap ? `<p class="mk-gap"><b>直したいすき間</b>「${esc(make.gap.nm)}」${esc(make.gap.text)}<small>（${esc(make.gap.lab)}）</small></p>` : ''}${make.part ? `<p class="mk-part"><b>使う部品</b><i aria-hidden="true">${esc(make.part.s)}</i>${esc(make.part.nm)}</p>` : ''}<p class="mk-hint">この 2 つをヒントに、身のまわりの困りごとと、しかけを書いてみよう。<button type="button" class="mk-x" data-a="unmake">メモを消す</button></p></div>` : '';

  box.innerHTML = `
    ${memoHtml()}
    <div class="ib-desk">
      <form class="ib-form" novalidate>
        <p class="ib-form-h"><span aria-hidden="true">投</span>しかけの案を書く</p>
        <label class="ib-f"><span>1. 困りごと<small>4〜40 字</small></span><input name="worry" maxlength="40" autocomplete="off" placeholder="例：図書室の本が、なかなか返ってこない"></label>
        <p class="ib-ex" aria-label="困りごとの例">${EXAMPLES.map(x => `<button type="button" data-ex="${esc(x)}">${esc(x)}</button>`).join('')}</p>
        <div class="ib-f" role="radiogroup" aria-label="2. しかけの種類"><span>2. しかけの種類</span>
          <div class="ib-kinds">${KINDS.map(x => `<button type="button" role="radio" class="ib-kind is-${x.k}" data-kind="${x.k}" aria-checked="${x.k === kind}"><i aria-hidden="true">${x.s}</i><b>${x.name}</b><small>${x.hint}</small></button>`).join('')}</div>
        </div>
        <label class="ib-f"><span>3. しかけ<small data-k="cnt">0 / 120</small></span><textarea name="idea" rows="3" maxlength="120" placeholder="例：返す日の前の日に、図書委員が教室に返却箱を持っていく"></textarea></label>
        <label class="ib-ok"><input type="checkbox" name="safe"><span>名前・学校名・連絡先は書いていません</span></label>
        <p class="ib-note">URL・メールアドレス・4 けた以上の数字は入れられません。入れた案は部員が読み、ふさわしいものだけを載せます。</p>
        <button type="submit" class="ib-go" disabled>アイデア箱に入れる</button>
        <p class="ib-status" data-k="status" role="status" aria-live="polite">アイデア箱の準備をしています…</p>
      </form>
      <div class="ib-stage">
        <div class="ib-card is-preview" data-k="card" aria-label="入れる案の見本">
          <p class="ib-card-k"><i aria-hidden="true">得</i><span>ごほうび</span></p>
          <p class="ib-card-w">困りごと</p>
          <p class="ib-card-i">しかけを書くと、ここに出ます</p>
        </div>
        <div class="ib-box" aria-hidden="true"><div class="ib-slot"></div><p>しかけの<br>アイデア箱</p><span class="ib-box-n" data-k="boxn"></span></div>
        <div class="ib-mine" data-k="mine" hidden></div>
      </div>
    </div>
    <div class="ib-board">
      <div class="ib-board-h"><h3>みんなのしかけ<small data-k="total"></small></h3><p class="ib-live" data-k="live">準備中</p></div>
      <div class="ib-filter" role="group" aria-label="しかけの種類でしぼる"><button type="button" data-f="" aria-pressed="true">すべて</button>${KINDS.map(x => `<button type="button" data-f="${x.k}" aria-pressed="false"><i aria-hidden="true">${x.s}</i>${x.name}</button>`).join('')}</div>
      <ol class="ib-list"></ol>
      <button type="button" class="ib-more" data-a="more" hidden></button>
    </div>`;

  const K = k => box.querySelector(`[data-k="${k}"]`);
  const form = box.querySelector('.ib-form'), go = form.querySelector('.ib-go');
  const say = t => { K('status').textContent = t; };

  /* ---------- 書く ---------- */
  const check = () => {
    const w = one(form.worry.value), i = one(form.idea.value);
    if (w.length < 4) return '困りごとを 4 字以上で書いてください。';
    if (i.length < 8) return 'しかけを 8 字以上で書いてください。';
    if (BAD.test(w + ' ' + i)) return 'URL・メールアドレス・4 けた以上の数字・< > は入れられません。';
    if (NG.some(x => hira(w + i).includes(x))) return 'その言葉は、アイデア箱に入れられません。書き方を変えてみてください。';
    if (!form.safe.checked) return '「名前・学校名・連絡先は書いていません」にチェックを入れてください。';
    return '';
  };
  const left = () => {
    const n = mark ? mark.n : 0;
    if (n >= MAX) return { no: `1 人 ${MAX} 案までです。たくさん考えてくれて、ありがとう！` };
    if (mark && Date.now() - mark.at < GAP) return { no: `次の案は、あと ${Math.ceil((GAP - (Date.now() - mark.at)) / 60e3)} 分たってから入れられます。` };
    return { n };
  };
  const paintForm = () => {
    const w = one(form.worry.value), i = one(form.idea.value), x = KD[kind];
    K('cnt').textContent = `${form.idea.value.length} / 120`;
    const c = K('card');
    KINDS.forEach(y => c.classList.toggle("is-" + y.k, y.k === kind));
    c.querySelector('.ib-card-k').innerHTML = `<i aria-hidden="true">${x.s}</i><span>${x.name}</span>`;
    c.querySelector('.ib-card-w').textContent = w || '困りごと';
    c.querySelector('.ib-card-i').textContent = i || 'しかけを書くと、ここに出ます';
    box.querySelectorAll('[data-kind]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.kind === kind)));
    const l = left();
    go.disabled = busy || !ready || !!l.no;
    if (ready && !busy) say(l.no || (!w && !i ? `困りごとと、しかけを書いてみよう（あと ${MAX - l.n} 案入れられます）。` : check() || `入れられます（あと ${MAX - l.n} 案）。`));
    const n = mark ? mark.n : 0;
    K('boxn').textContent = n ? `あなたの案 ${n} 枚` : '';
  };
  form.addEventListener('input', paintForm);
  /* 部品箱で部品を選んだら、メモをその場で書きかえる */
  const IDEA_PH = form.idea.placeholder;
  const applyMake = () => {
    try { make = JSON.parse(sessionStorage.getItem('azakei_make') || 'null'); } catch (e) { make = null; }
    const old = box.querySelector('[data-k="memo"]'); if (old) old.remove();
    const html = memoHtml(); if (html) box.querySelector('.ib-desk').insertAdjacentHTML('beforebegin', html);
    if (make && make.part && KD[make.part.kind]) kind = make.part.kind;
    form.idea.placeholder = make && make.part ? '例：「' + make.part.nm + '」の部品を使って、…' : IDEA_PH;
    paintForm();
  };
  box.addEventListener('click', e => { if (!e.target.closest('[data-a="unmake"]')) return; try { sessionStorage.removeItem('azakei_make'); } catch (err) {} applyMake(); });
  window.addEventListener('azakei-make', applyMake);
  if (make && make.part) form.idea.placeholder = '例：「' + make.part.nm + '」の部品を使って、…';
  box.querySelectorAll('[data-ex]').forEach(b => b.addEventListener('click', () => { form.worry.value = b.dataset.ex; paintForm(); form.idea.focus(); }));
  const kbtns = [...box.querySelectorAll('[data-kind]')];
  kbtns.forEach((b, j) => {
    b.addEventListener('click', () => { kind = b.dataset.kind; paintForm(); });
    b.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!d) return; e.preventDefault();
      const nb = kbtns[(j + d + kbtns.length) % kbtns.length]; kind = nb.dataset.kind; paintForm(); nb.focus();
    });
  });
  kbtns.forEach(b => { b.tabIndex = b.dataset.kind === kind ? 0 : -1; });
  form.addEventListener('input', () => kbtns.forEach(b => { b.tabIndex = b.dataset.kind === kind ? 0 : -1; }));
  box.addEventListener('click', e => { if (e.target.closest('[data-kind]')) kbtns.forEach(b => { b.tabIndex = b.dataset.kind === kind ? 0 : -1; }); });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy || !ready) return;
    const bad = check(); if (bad) { say(bad); return; }
    const l = left(); if (l.no) { say(l.no); return; }
    const x = { kind, worry: one(form.worry.value), idea: one(form.idea.value) };
    busy = true; go.disabled = true; say('入れています…');
    try {
      const n = await api.send(x, mark);
      mark = { n, at: Date.now() };
      saved.unshift({ n, ...x, t: Date.now(), ok: false }); keep();
      drop();
      form.reset(); form.safe.checked = false;
      busy = false; paintForm();
      say('とどきました！ 部員が読んでから、ここに載せます。');
      mine();
    } catch (er) {
      busy = false; paintForm();
      say(er && er.code === 'permission-denied' ? '入れられませんでした。使えない文字が入っているか、案の数か間かくの決まりにかかっています。' : '入れられませんでした。通信を確かめて、もう一度押してください。');
    }
  });
  // 入れたとき：見本のカードが箱の口に吸いこまれる
  const drop = () => {
    const c = K('card');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    c.classList.remove('is-drop'); void c.offsetWidth; c.classList.add('is-drop');
    const bx = box.querySelector('.ib-box'); bx.classList.remove('is-got'); void bx.offsetWidth; bx.classList.add('is-got');
    setTimeout(() => c.classList.remove('is-drop'), 1400);
  };

  /* ---------- 自分の案 ---------- */
  async function mine() {
    const el = K('mine');
    if (!saved.length) { el.hidden = true; return; }
    if (api && api.status) {
      await Promise.all(saved.map(async s => { try { const ok = await api.status(s.n); if (ok != null) s.ok = ok; } catch (e) {} }));
      keep();
    }
    el.hidden = false;
    el.innerHTML = `<p class="ib-mine-h">あなたが入れた案</p><ol>${saved.map(s => `<li><i class="is-${esc(s.kind)}" aria-hidden="true">${esc((KD[s.kind] || KINDS[0]).s)}</i><span>${esc(s.worry)}</span><b class="${s.ok ? 'is-ok' : ''}">${s.ok ? '載りました' : '部員が読んでいます'}</b></li>`).join('')}</ol>`;
  }

  /* ---------- みんなのしかけ ---------- */
  const ol = box.querySelector('.ib-list'), moreBtn = box.querySelector('[data-a="more"]');
  function paintList() {
    const all = list.filter(x => !filter || x.kind === filter);
    K('total').textContent = list.length ? `${list.length} 案` : '';
    const show = more ? all : all.slice(0, SHOW);
    ol.innerHTML = show.length ? show.map((x, j) => {
      const k = KD[x.kind] || KINDS[0];
      return `<li class="ib-card is-${k.k}" style="--d:${Math.min(j, 8) * 60}ms">
        <p class="ib-card-k"><i aria-hidden="true">${k.s}</i><span>${k.name}</span></p>
        <p class="ib-card-w">${esc(x.worry)}</p>
        <p class="ib-card-i">${esc(x.idea)}</p>
        <details class="ib-gap"><summary>このしかけの、すき間は？</summary><p>${esc(k.gap)}</p></details>
      </li>`;
    }).join('') : `<li class="ib-empty">${ready ? (filter ? 'この種類の案は、まだ載っていません。' : 'まだ載っている案はありません。最初の 1 枚を入れてみよう。') : 'アイデア箱が開いたら、部員が読んだ案がここに並びます。'}</li>`;
    moreBtn.hidden = more || all.length <= SHOW;
    moreBtn.textContent = `ほかの ${Math.max(0, all.length - SHOW)} 案も見る`;
  }
  box.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => {
    filter = b.dataset.f; more = false;
    box.querySelectorAll('[data-f]').forEach(y => y.setAttribute('aria-pressed', String(y === b)));
    paintList();
  }));
  moreBtn.addEventListener('click', () => { more = true; paintList(); });

  /* ---------- 保存先：Firestore ---------- */
  function firebaseApi(cfg) {
    const SDK = 'https://www.gstatic.com/firebasejs/12.19.0/';
    let fs, db, uid;
    return {
      async start(onList, onErr) {
        const [appMod, authMod, fsMod] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js')]);
        fs = fsMod;
        const app = appMod.initializeApp(cfg, 'ideabox');
        const auth = authMod.getAuth(app);
        await auth.authStateReady();
        if (!auth.currentUser) await authMod.signInAnonymously(auth);
        uid = auth.currentUser.uid;
        db = fs.getFirestore(app);
        fs.onSnapshot(fs.query(fs.collection(db, 'ideas'), fs.where('ok', '==', true)), snap => {
          onList(snap.docs.map(d => { const x = d.data(); return { id: d.id, kind: x.kind, worry: x.worry, idea: x.idea, at: x.at && x.at.toMillis ? x.at.toMillis() : 0 }; }));
        }, onErr);
      },
      async mine() {
        const s = await fs.getDoc(fs.doc(db, 'ideaMarks', uid));
        if (!s.exists()) return null;
        const x = s.data(); return { n: x.n, at: x.at && x.at.toMillis ? x.at.toMillis() : Date.now() };
      },
      async send(x, m) {
        const n = (m ? m.n : 0) + 1;
        const b = fs.writeBatch(db);
        b.set(fs.doc(db, 'ideas', uid + '-' + n), { ...x, at: fs.serverTimestamp(), ok: false });
        b.set(fs.doc(db, 'ideaMarks', uid), { n, at: fs.serverTimestamp() });
        await b.commit();
        return n;
      },
      async status(n) {
        const s = await fs.getDoc(fs.doc(db, 'ideas', uid + '-' + n));
        return s.exists() ? !!s.data().ok : null;
      }
    };
  }

  async function start() {
    api = window.AZAKEI_IDEABOX_API || (D.firebase ? firebaseApi(D.firebase) : null);
    if (!api) { say('アイデア箱は準備中です。用紙のお試しはできます。'); paintList(); return; }
    const closed = e => {
      ready = false; K('live').textContent = '準備中'; box.classList.remove('is-live');
      say(e && e.code === 'permission-denied' ? 'アイデア箱は準備中です（もうすぐ開きます）。用紙のお試しはできます。' : 'アイデア箱を読みこめませんでした。再読み込みしてください。');
      paintForm(); paintList();
    };
    try {
      await api.start(got => {
        list = got.filter(x => KD[x.kind]).sort((a, b) => b.at - a.at);
        ready = true; K('live').textContent = 'リアルタイム'; box.classList.add('is-live');
        paintList(); paintForm(); if (saved.length) mine();
      }, closed);
      try { mark = await api.mine(); } catch (e) { mark = null; }
      if (!mark && saved.length) mark = { n: Math.max(...saved.map(s => s.n || 0)), at: Math.max(...saved.map(s => s.t || 0)) };
      paintForm(); mine();
    } catch (e) { closed(e); }
  }

  paintForm(); paintList(); mine(); start();
  setInterval(() => { if (ready && !busy && mark && Date.now() - mark.at < GAP + 60e3) paintForm(); }, 30e3);
})();
