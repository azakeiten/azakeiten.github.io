/* ================================================================
   sekkei.js — 「仕組みの設計室」（azakei.html#sekkei・近づいてから読みこむ。見た目は sekkei.css）
   ・学校によくある困りごと 4 つ × しかけ 4 種類（ごほうび・ばっそく・見える化・手間を減らす）
   ・しかけを 2 つまで選ぶと、設計図（困りごと → しかけ → 効き目のめやす → 気をつけること → 経済のことば）を描く
   ・効き目の ★ は、考え方の例（調べた数字ではない）。「気をつけること」で、しかけの“すき間”を考える
   ・見た設計図の数を azakei_sekkei に記録（16 通り）。設計図はコピーして送れる
   ================================================================ */
(function () {
  const box = document.querySelector('[data-sekkei]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  if (!document.querySelector('link[href^="sekkei.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'sekkei.css?v=' + ver; document.head.appendChild(l); }
  const KEY = 'azakei_sekkei';
  const P = {
    gomi: { seal: '塵', name: '文化祭のあと、ゴミが散らかる', word: ['externality', '外部性'] },
    hon: { seal: '本', name: '図書室の本が、なかなか返ってこない', word: ['public-goods', '公共財'] },
    souji: { seal: '掃', name: '掃除当番を、さぼる人がいる', word: ['game-theory', 'ゲーム理論'] },
    kobai: { seal: '購', name: '購買のパンが、すぐ売り切れる', word: ['scarcity', '希少性'] }
  };
  const L = {
    gohobi: { seal: '得', name: 'ごほうび', sub: '得をする', word: ['incentive', 'インセンティブ'] },
    bassoku: { seal: '損', name: 'ばっそく', sub: '損をする', word: ['incentive', 'インセンティブ'] },
    mieru: { seal: '見', name: '見える化', sub: 'みんなに見える', word: ['nudge', 'ナッジ'] },
    kantan: { seal: '楽', name: '手間を減らす', sub: 'やりやすくする', word: ['nudge', 'ナッジ'] }
  };
  // [しかけの例, 効き目のめやす 1〜3, 気をつけること]
  const D = {
    gomi: {
      gohobi: ['ゴミを 1 袋集めてきたら、模擬店で使えるチップを 1 枚。', 3, 'ゴミをわざと出して、袋をふやす人が出るかも。ごほうびには、ねらいとちがう“近道”ができやすい。'],
      bassoku: ['ゴミが残っていた展示は、来年の場所えらびが後回し。', 2, '見つからないように、ほかの場所へ捨てる人がふえるかも。見張りの手間もかかる。'],
      mieru: ['クラスごとのゴミの量を、グラフにして掲示する。', 2, '数字が多いクラスを責める空気にならないように。くらべ方の工夫がいる。'],
      kantan: ['ゴミ箱を 2 倍にして、分け方の絵を大きく貼る。', 3, '箱がふえると、回収する係の手間もふえる。だれが集めるかまで決めておく。']
    },
    hon: {
      gohobi: ['期限内に返すとスタンプ。10 個で、新しく入れる本をリクエストできる。', 2, '読まずに借りて返すだけの人が出るかも。スタンプの数え方に気をつける。'],
      bassoku: ['遅れた日数だけ、次に借りられない日をつくる。', 3, '罰が「遅れてもいい値段」に見えると、かえって遅れる人がふえることもある。'],
      mieru: ['返却日の前の日に、お知らせを出す。', 2, 'お知らせが多すぎると、だれも見なくなる。本当に大事なときだけにする。'],
      kantan: ['教室の近くに、返却ポストを置く。', 3, 'ポストの本を回収して記録する手間が、図書委員にかかる。']
    },
    souji: {
      gohobi: ['早く、きれいに終わった班は、昼休みが長くなる。', 2, '急いで雑になるかも。「きれいか」を確かめる人と基準が必要。'],
      bassoku: ['さぼった人は、次の週も当番。', 2, 'だれがさぼったかを決める人が必要で、もめごとのもとになりやすい。'],
      mieru: ['当番表に、終わったらシールを貼る。', 3, 'シールだけ貼って、掃除しない人が出るかも。たまに見に行く仕組みと組み合わせる。'],
      kantan: ['1 人の担当を、1 か所にしぼる。', 3, 'だれの担当でもない場所が生まれないように、全体の地図をつくる。']
    },
    kobai: {
      gohobi: ['前の日に予約した人は、10 円引き。', 2, '予約したのに来ない人の分が、売れ残るかも。取りに来る時間も決めておく。'],
      bassoku: ['1 人 1 個まで。', 2, '友だちに頼んで、2 個目を買う人が出るかも。決まりを守る理由が見えるようにする。'],
      mieru: ['残りの数を、教室の画面に出す。', 2, '残りが少ないと、みんながいっせいに走り出す。出すタイミングを考える。'],
      kantan: ['売り場を 2 か所にふやす。', 3, '売る人とお金の管理が 2 倍に。手伝ってくれる人を集める仕組みもいる。']
    }
  };
  const st = { p: null, l: [] };
  let seen = []; try { seen = JSON.parse(localStorage.getItem(KEY + '_s') || '[]'); } catch (e) {}
  const star = n => '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n);

  box.innerHTML = `<div class="sk-steps">
      <div class="sk-step"><p class="sk-k"><b>1</b>困りごとを選ぶ</p>
        <div class="sk-ps" role="radiogroup" aria-label="困りごと">${Object.keys(P).map(k => `<button type="button" role="radio" aria-checked="false" data-p="${k}"><span aria-hidden="true">${P[k].seal}</span>${P[k].name}</button>`).join('')}</div></div>
      <div class="sk-step"><p class="sk-k"><b>2</b>しかけを選ぶ<small>2 つまで組み合わせられます</small></p>
        <div class="sk-ls" aria-label="しかけ">${Object.keys(L).map(k => `<button type="button" aria-pressed="false" data-l="${k}" disabled><span aria-hidden="true">${L[k].seal}</span><b>${L[k].name}</b><small>${L[k].sub}</small></button>`).join('')}</div></div>
    </div>
    <div class="sk-plan" data-k="plan" aria-live="polite"><p class="sk-empty">困りごとと、しかけを選ぶと、ここに設計図が描かれます。</p></div>
    <p class="sk-note">★ は「考え方の例」です。どこかの学校で調べた数字ではありません。いちばん大事なのは「気をつけること」。どんなしかけにも、ねらいとちがう“すき間”があります。<span data-k="seen"></span></p>`;

  function plan() {
    const el = box.querySelector('[data-k="plan"]');
    if (!st.p || !st.l.length) { el.innerHTML = `<p class="sk-empty">${st.p ? 'つぎに、しかけを選んでください。' : '困りごとと、しかけを選ぶと、ここに設計図が描かれます。'}</p>`; return; }
    st.l.forEach(l => { const id = st.p + '-' + l; if (!seen.includes(id)) seen.push(id); });
    try { localStorage.setItem(KEY + '_s', JSON.stringify(seen)); localStorage.setItem(KEY, String(seen.length)); } catch (e) {}
    const no = String(Object.keys(P).indexOf(st.p) * 4 + Object.keys(L).indexOf(st.l[0]) + 1).padStart(2, '0');
    const rows = st.l.map(l => { const [idea, n, care] = D[st.p][l]; return `<li><p class="sk-lv"><span aria-hidden="true">${L[l].seal}</span>${L[l].name}</p><p class="sk-idea">${idea}</p><p class="sk-eff"><span>効き目のめやす</span><b aria-label="3 段階の ${n}">${star(n)}</b></p><p class="sk-care"><span>気をつけること</span>${care}</p></li>`; }).join('');
    const words = [P[st.p].word, ...st.l.map(l => L[l].word)].filter((w, i, a) => a.findIndex(x => x[0] === w[0]) === i);
    const two = st.l.length === 2 ? `<p class="sk-mix"><b>組み合わせの考えどころ</b>「${L[st.l[1]].name}」は、「${L[st.l[0]].name}」の“すき間”をうめられそう？ それとも、すき間がふえる？ 2 つのしかけは、助け合うこともあれば、ぶつかることもあります。</p>` : '<p class="sk-mix is-one">しかけを、もう 1 つ足してみよう。1 つ目の「気をつけること」を、2 つ目でおさえられるかもしれません。</p>';
    el.innerHTML = `<div class="sk-bp">
        <p class="sk-bh"><span>設計図 No.${no}</span><span>麻経 仕組みの設計室</span></p>
        <p class="sk-prob"><small>困りごと</small>${P[st.p].name}</p>
        <ol class="sk-rows">${rows}</ol>
        ${two}
        <p class="sk-words">関係する経済のことば：${words.map(w => `<a href="glossary.html#${w[0]}">${w[1]}</a>`).join('・')}</p>
        <div class="sk-acts"><button type="button" data-copy>この設計図をコピー</button><span data-k="done" aria-live="polite"></span></div>
      </div>`;
    el.querySelector('.sk-bp').animate && !matchMedia('(prefers-reduced-motion: reduce)').matches && el.querySelector('.sk-bp').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
    box.querySelector('[data-k="seen"]').textContent = `　見た設計図 ${seen.length} / 16`;
  }
  function text() {
    return [`【仕組みの設計図】困りごと：${P[st.p].name}`, ...st.l.map(l => `しかけ（${L[l].name}）：${D[st.p][l][0]}　効き目のめやす ${star(D[st.p][l][1])}　気をつけること：${D[st.p][l][2]}`), '麻経（AZAKEI）仕組みの設計室 ' + location.origin + location.pathname + '#sekkei'].join('\n');
  }
  box.addEventListener('click', e => {
    const p = e.target.closest('[data-p]'), l = e.target.closest('[data-l]'), c = e.target.closest('[data-copy]');
    if (p) {
      st.p = p.dataset.p;
      box.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-checked', String(b === p)));
      box.querySelectorAll('[data-l]').forEach(b => { b.disabled = false; });
      plan();
    } else if (l && !l.disabled) {
      const k = l.dataset.l, i = st.l.indexOf(k);
      if (i >= 0) st.l.splice(i, 1); else { st.l.push(k); if (st.l.length > 2) st.l.shift(); }
      box.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', String(st.l.includes(b.dataset.l))));
      plan();
    } else if (c) {
      const o = box.querySelector('[data-k="done"]'), t = text();
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => { o.textContent = 'コピーしました。LINE などに貼れます。'; }, () => { o.textContent = 'コピーできませんでした。'; });
    }
  });
  if (seen.length) box.querySelector('[data-k="seen"]').textContent = `　見た設計図 ${seen.length} / 16`;
})();
