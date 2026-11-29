/* ================================================================
   loan.js — あそび場：固定か、変動か（住宅ローンと金利のリスク・近づいてから読みこむ）
   ・3,000 万円を 20 年で返す住宅ローン（たとえ）。固定金利 1.8%（ずっと同じ）か、変動金利 0.6%（世の中の金利で変わる）かを選ぶ
   ・選んだあと、3 つの未来（金利が低いまま／ゆっくり上がる／急に上がる）を、20 年分いっしょに進めて見せる
   ・どの未来で、どちらが安くすんだか。未来はひとつではない、ということを体験する（勝ち負けの点数はつけない）
   ・計算は、毎年の金利で残りを元利均等で返すとした、かんたんなたとえ（実際のローンには、返す額の変え方のルールなどがある）
   ・遊んだ印は azakei_loan。見た目は loan.css（このファイルが読みこむ）
   ================================================================ */
(function () {
  const box = document.querySelector('[data-loan]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="loan.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'loan.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const P = 30000000, YRS = 20, FIX = .018, VAR0 = .006;
  const FUT = [
    ['低いまま', '平', '20 年間、金利はほとんど上がらなかった', Array(YRS).fill(VAR0)],
    ['ゆっくり上がる', '坂', '毎年少しずつ上がり、20 年後には約 4%', Array.from({ length: YRS }, (_, y) => VAR0 + .0018 * y)],
    ['急に上がる', '崖', '5 年目に、物価の上昇で金利が 3% に', Array.from({ length: YRS }, (_, y) => y < 4 ? VAR0 : .03)]
  ];
  // 毎年の金利で、のこりを元利均等で返す（かんたんなたとえ）
  const plan = rates => { let B = P, n = YRS * 12, sum = 0; const pay = []; rates.forEach(r => { const i = r / 12, p = B * i / (1 - Math.pow(1 + i, -n)); pay.push(p); for (let m = 0; m < 12; m++) { B -= p - B * i; sum += p; n--; } }); return { sum, pay }; };
  const man = n => `${Math.round(n / 10000).toLocaleString()} 万円`, yen = n => `${Math.round(n).toLocaleString()} 円`;
  const fixed = plan(Array(YRS).fill(FIX));
  let choice = null;
  const intro = () => {
    const v0 = plan(FUT[0][3]);
    box.innerHTML = `<div class="ln-intro">
      <div class="ln-house" aria-hidden="true"><i class="ln-roof"></i><i class="ln-body"></i><i class="ln-door"></i><i class="ln-win"></i></div>
      <div><p class="ln-kicker">住宅ローンを組む</p><h3 class="ln-h">固定か、変動か</h3>
      <p class="ln-p">家を買うために、3,000 万円を借りて 20 年で返します。金利の決め方は 2 つ。あなたならどちらにする？ 選んだら、3 つのちがう未来で、20 年後にいくら払ったかを見くらべます。数字はすべてたとえです。</p></div></div>
      <div class="ln-choices">
        <button type="button" class="ln-c is-fix" data-c="fix"><span class="ln-cs" aria-hidden="true">固</span><b>固定金利 1.8%</b><small>20 年間、ずっと同じ金利。毎月の返す額も変わらない</small><em>毎月 ${yen(fixed.pay[0])}</em></button>
        <button type="button" class="ln-c is-var" data-c="var"><span class="ln-cs" aria-hidden="true">変</span><b>変動金利 0.6%（いまは）</b><small>世の中の金利に合わせて変わる。上がれば返す額もふえる</small><em>毎月 ${yen(v0.pay[0])}（はじめ）</em></button>
      </div>`;
  };
  const spark = (rates, k) => { const W = 200, H = 60, mx = .045, pts = rates.map((r, y) => `${(y / (YRS - 1) * W).toFixed(1)},${(H - r / mx * H).toFixed(1)}`).join(' '); return `<svg class="ln-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><line class="ln-fixl" x1="0" x2="${W}" y1="${(H - FIX / mx * H).toFixed(1)}" y2="${(H - FIX / mx * H).toFixed(1)}"/><polyline class="ln-varl" pathLength="1" style="--d:${k * .2}s" points="${pts}"/></svg>`; };
  const run = async c => {
    choice = c;
    try { localStorage.setItem('azakei_loan', '1'); } catch (e) {}
    const res = FUT.map(f => plan(f[3]));
    box.innerHTML = `<p class="ln-pick">あなたは <b>${c === 'fix' ? '固定金利 1.8%' : '変動金利'}</b> を選びました。3 つの未来で、20 年を進めてみよう。</p>
      <div class="ln-year"><span>経過</span><b data-k="y">0</b><span>年</span><i><em data-k="bar"></em></i></div>
      <div class="ln-futs">${FUT.map((f, k) => `<div class="ln-f" data-f="${k}"><p class="ln-fh"><span aria-hidden="true">${f[1]}</span>未来 ${k + 1}：金利が${f[0]}</p><p class="ln-fd">${f[2]}</p>${spark(f[3], k)}
        <div class="ln-two"><p class="${c === 'fix' ? 'is-me' : ''}"><span>固定</span><b data-k="f${k}">0 万円</b></p><p class="${c === 'var' ? 'is-me' : ''}"><span>変動</span><b data-k="v${k}">0 万円</b></p></div>
        <p class="ln-verdict" data-k="w${k}"></p></div>`).join('')}</div>
      <div class="ln-end" data-k="end" hidden></div>`;
    const K = k => box.querySelector(`[data-k="${k}"]`);
    for (let y = 1; y <= YRS; y++) {
      K('y').textContent = y; K('bar').style.width = (y / YRS * 100) + '%';
      FUT.forEach((f, k) => {
        const fs = fixed.pay.slice(0, y).reduce((a, p) => a + p * 12, 0), vs = res[k].pay.slice(0, y).reduce((a, p) => a + p * 12, 0);
        K('f' + k).textContent = man(fs); K('v' + k).textContent = man(vs);
      });
      if (!reduce) await new Promise(r => setTimeout(r, 140));
    }
    FUT.forEach((f, k) => {
      const d = res[k].sum - fixed.sum, mine = c === 'fix' ? -d : d; // mine < 0 なら、選んだほうが安い
      const w = K('w' + k), el = box.querySelector(`[data-f="${k}"]`);
      const close = Math.abs(d) < 500000;
      w.innerHTML = close ? `<b>ほぼ同じ</b>（差は ${man(Math.abs(d))}）` : `<b>${d < 0 ? '変動' : '固定'}のほうが ${man(Math.abs(d))} 安い</b>`;
      el.classList.add(close ? 'is-even' : mine < 0 ? 'is-win' : 'is-lose');
    });
    const wins = FUT.filter((f, k) => { const d = res[k].sum - fixed.sum; return Math.abs(d) >= 500000 && (c === 'fix' ? d > 0 : d < 0); }).length;
    const end = K('end');
    end.innerHTML = `<p class="ln-eh">${c === 'fix' ? '固定' : '変動'}を選んで、3 つの未来のうち <b>${wins}</b> つで安くすみました</p>
      <div class="ln-sum">
        <div><span aria-hidden="true">固</span><p><b>固定金利</b>はじめの返す額は高め。でも、金利が上がっても 20 年間ずっと同じなので、家計の計画が立てやすい「安心料」がついています。</p></div>
        <div><span aria-hidden="true">変</span><p><b>変動金利</b>はじめは安い。金利が低いままなら得をするけれど、上がれば返す額がふえる。上がっても払えるだけの余裕が大切です。</p></div>
      </div>
      <p class="ln-note">どちらが正解かは、未来しだい。選ぶときは「金利が上がっても払えるか」「毎月の額が変わっても平気か」を考えます。計算は、毎年の金利でのこりを返すとした、かんたんなたとえです（実際のローンには、返す額の変え方などのルールがあります）。<a href="glossary.html#fixed-floating">固定金利と変動金利（用語辞典）</a></p>
      <button type="button" class="ln-go" data-a="again">もう一方を選んで、くらべる</button>`;
    end.hidden = false;
    window.AZAKEI_TALK && window.AZAKEI_TALK(end, 'loan', 'top');
  };
  box.addEventListener('click', e => {
    const c = e.target.closest('[data-c]'); if (c) { run(c.dataset.c); return; }
    const a = e.target.closest('[data-a]'); if (a && a.dataset.a === 'again') intro();
  });
  intro();
})();
