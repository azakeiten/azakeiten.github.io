/* ================================================================
   shikumisheet.js — 授業で使える「仕組みの設計シート」（A4・印刷用）
   ・困りごと → ねらい → しかけ → すき間さがし（となりの班）→ 直した仕組み → ためし方 の 6 つの欄
   ・題材を選ぶと、シートの上に書きこまれる（「自分たちで選ぶ」なら空欄）
   ・2 枚目は「書き方の例」。たとえの話で、実際にあった出来事ではない
   ・印刷のしかたは、ことばプリント（wordsheet.js）と同じ：シートだけをページの外側に写して、ほかをかくす
   ================================================================ */
(function () {
  const box = document.querySelector('[data-sk]');
  if (!box) return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TOPICS = [
    ['', '自分たちで選ぶ'],
    ['教室のごみが、ごみ箱のまわりに落ちている', '教室のごみ'],
    ['図書室の本が、なかなか返ってこない', '図書室の本の返却'],
    ['文化祭の人気の店に、長い行列ができる', '文化祭の行列'],
    ['昼休み、校庭のボールの取り合いになる', '校庭のボール'],
    ['貸し出し用の傘が、いつのまにか消えていく', '貸し傘']
  ];
  const TOOLS = [['得', 'ごほうび', 'こうすると得をする'], ['損', 'あずかり金・罰', 'しないと損をする'], ['見', '見える', '数や様子を見せる'], ['楽', '楽にする', '手間や距離をへらす']];
  box.innerHTML = `<div class="ws-ctrl sk-ctrl"><label>題材<select data-k="topic">${TOPICS.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select></label>
    <label>書き方の例<select data-k="ex"><option value="1">2 枚目につける</option><option value="0">つけない</option></select></label>
    <div class="ws-btns"><button type="button" class="ws-print sk-print">印刷・PDF で保存</button></div></div>
    <div class="ws-paper sk-paper" aria-label="印刷される設計シートの見本"></div>
    <p class="ws-note">A4 で 1〜2 枚。4 の欄は、となりの班に書いてもらいます。2 枚目の例は、書き方を見せるための「たとえ」で、実際にあった出来事ではありません。</p>`;
  const paper = box.querySelector('.sk-paper');
  const val = k => box.querySelector(`[data-k="${k}"]`).value;
  const head = sub => `<header class="ws-h"><p class="ws-h-k">仕組みの設計シート<small>${sub}</small></p><p class="ws-h-meta">困りごとを、きまりとしかけで解く</p><p class="ws-name">組　　　班　　名前</p></header>`;
  const foot = '<footer class="ws-f">出典：麻経 AZAKEI ホームページ「授業で使う」 https://azakeiten.github.io/glossary.html#jugyou</footer>';
  const tools = pick => `<ul class="sk-tools">${TOOLS.map(([s, n, d]) => `<li${pick && pick.includes(s) ? ' class="is-on"' : ''}><span class="sk-box" aria-hidden="true">${pick && pick.includes(s) ? '✓' : ''}</span><b>${s}</b>${n}<small>${d}</small></li>`).join('')}</ul>`;
  const row = (n, h, q, body, cls) => `<li class="sk-row${cls ? ' ' + cls : ''}"><p class="sk-q"><span class="ws-no">${n}</span><b>${h}</b><small>${q}</small></p>${body}</li>`;
  const lines = (k, txt) => txt ? `<p class="sk-fill">${esc(txt)}</p>` : `<div class="sk-lines" style="--n:${k}"></div>`;
  function page(sub, d) {
    return `<section class="ws-page sk-page">${head(sub)}
      <p class="sk-topic"><b>題材</b><span>${d.topic ? esc(d.topic) : ''}</span></p>
      <ol class="sk-rows">
        ${row(1, '困りごと', 'だれが、いつ、何に困っている？', lines(2, d.a))}
        ${row(2, 'ねらい', 'どうなったら「うまくいった」と言える？ 数で言えるとよい', lines(2, d.b))}
        ${row(3, 'しかけ', '4 つの道具から選んで、組み合わせる', tools(d.tools) + lines(2, d.c))}
        ${row(4, 'すき間さがし', 'となりの班が書く：このきまりで、いちばん楽に得をする方法は？ 困る人は？', lines(3, d.d), 'sk-other')}
        ${row(5, '直した仕組み', '4 のすき間を、どうふさぐ？', lines(2, d.e))}
        ${row(6, 'ためし方', '1 週間ためすなら、何を数える？', lines(1, d.f))}
      </ol>${foot}</section>`;
  }
  const EX = {
    topic: '貸し出し用の傘が、いつのまにか消えていく（たとえ）',
    a: '雨の日に傘を借りた人が、晴れた日に返し忘れる。次の雨の日に、借りたい人の分がない。',
    b: '雨の日の朝、傘立てに 10 本以上ある。1 か月で消える傘を 5 本以下にする。',
    tools: ['損', '見', '楽'],
    c: '借りるとき 100 円あずける（返すと戻る）。残りの本数を昇降口に書く。返却箱を各階に置く。',
    d: '100 円より傘が高ければ、返さずに持ち帰る人が出る。100 円を持っていない人は借りられない。',
    e: 'あずけるのは 100 円か学生証のどちらでもよい。安い傘を選び、借りた人の名前ではなく番号を記録する。',
    f: '毎朝、傘立ての本数を数えて表にする。'
  };
  let sheet = '';
  function make() {
    const t = val('topic');
    sheet = page('書きこみ用', { topic: t }) + (val('ex') === '1' ? page('書き方の例', EX) : '');
    paper.innerHTML = sheet;
  }
  box.querySelectorAll('select').forEach(s => s.addEventListener('change', make));
  let holder = null, prevTheme = null;
  const after = () => {
    if (!holder) return;
    document.body.classList.remove('ws-printing');
    if (prevTheme) { document.documentElement.dataset.theme = prevTheme; prevTheme = null; }
    holder.remove(); holder = null;
  };
  addEventListener('afterprint', after);
  box.querySelector('.sk-print').addEventListener('click', () => {
    document.body.classList.add('ws-printing');
    prevTheme = document.documentElement.dataset.theme; document.documentElement.dataset.theme = 'light';
    holder = document.createElement('div'); holder.id = 'wsPrint'; holder.innerHTML = sheet; document.body.appendChild(holder);
    window.print();
    setTimeout(() => { if (!matchMedia('print').matches) after(); }, 1000);
  });
  make();
})();
