/* ================================================================
   denki.js — 経済ラボ：町の電気をどうつくる？（電源の組み合わせ・再生可能エネルギーと蓄電池・近づいてから読みこむ・数字はたとえ）
   ・町の 1 日（24 時間）の電気の使う量に合わせて、太陽光・風力・火力・蓄電池の大きさを決める
   ・太陽光は 6〜18 時だけ（昼がいちばん多い）、風力は時間でゆれる。余った電気は蓄電池にためて、足りないときに使う。それでも足りない分は火力
   ・火力でも足りない時間は停電。2 日目を計算（1 日目で蓄電池がたまる）
   ・CO2 は火力で出した電気の量。費用は、つくる設備＋燃料（たとえの点数）
   ・3 つのミッション。クリアの数が自己ベスト（azakei_denki・/ 3）。見た目は denki.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-denki]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="denki.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'denki.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const KEY = 'azakei_denki';
  const D = [50, 48, 47, 47, 48, 52, 60, 70, 78, 80, 80, 82, 83, 82, 80, 80, 82, 88, 90, 86, 78, 70, 60, 54];
  const BASE_CO2 = D.reduce((a, b) => a + b, 0);
  // つまみ：[key, 名前, 最大, きざみ, 色]
  const K = [['s', '太陽光', 200, 20, '#e8a92c'], ['w', '風力', 200, 20, '#3a9a8f'], ['f', '火力', 100, 10, '#7d7f86'], ['b', '蓄電池', 400, 50, '#6a55b5']];
  const sim = st => {
    const sun = st.cloud ? .3 : 1; let soc = 0, rows = [], out = 0, fuel = 0;
    for (let day = 0; day < 2; day++) {
      rows = []; out = 0; fuel = 0;
      for (let h = 0; h < 24; h++) {
        const sv = h >= 6 && h <= 18 ? st.s * Math.sin(Math.PI * (h - 6) / 12) * sun : 0, wv = st.w * (.35 + .15 * Math.sin(h / 3));
        const su = Math.min(sv, D[h]), wu = Math.min(wv, D[h] - su); let need = D[h] - su - wu, surplus = sv + wv - su - wu, chg = 0;
        if (surplus > 0) { chg = Math.min(surplus, st.b - soc); soc += chg; }
        const dis = Math.min(need, soc); soc -= dis; need -= dis;
        const th = Math.min(need, st.f); need -= th; fuel += th; out += need;
        rows.push({ su, wu, dis, th, gap: need, extra: surplus, chg });
      }
    }
    const cost = Math.round(st.s * 2 + st.w * 3 + st.f * 3 + fuel * .9 + st.b * 1.2);
    return { rows, out: Math.round(out), co2: Math.round(fuel), cost, hours: rows.filter(r => r.gap > .5).length };
  };
  const BASE = sim({ s: 0, w: 0, f: 90, b: 0, cloud: false });
  const getB = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const MS = [
    ['half', `停電を出さずに、CO2 を火力だけのとき（${BASE_CO2}）の半分以下にしよう。`],
    ['cloud', `天気を「くもり」にして、停電なしのまま、CO2 を火力だけのときの 4 分の 1（${Math.round(BASE_CO2 / 4)}）以下にしよう。`],
    ['quiz', '昼につくった太陽光の電気を、夜に使うには、どうする？', ['太陽光パネルをもっとふやす', '蓄電池にためておく', '火力をへらす'], 1]
  ];
  let st = null;
  const intro = () => {
    const b = getB();
    box.innerHTML = `<div class="dk-intro">
      <div class="dk-sky" aria-hidden="true"><span class="dk-sun"></span><span class="dk-mill"><i></i></span><span class="dk-plant"></span><span class="dk-bat"></span></div>
      <div><p class="dk-kicker">1 日 24 時間、電気を切らさずに</p><h3 class="dk-h">町の電気をどうつくる？</h3>
      <p class="dk-p">町の人が使う電気は、朝と夕方に多く、夜は少なめ。<b>太陽光</b>は昼しか発電できず、<b>風力</b>は風しだい。<b>火力</b>はいつでも動かせるけれど、CO2 を出します。余った電気をためる<b>蓄電池</b>も使って、停電を出さずに、CO2 と費用をおさえる組み合わせをさがそう（数字はたとえ）。</p>
      <p class="dk-best">${b ? `ミッション <b>${b}</b> / 3 クリア` : 'はじめての実験'}</p>
      <button type="button" class="dk-go" data-a="start">発電所を見る</button></div></div>`;
  };
  const start = () => {
    st = { m: 0, ok: 0, s: 0, w: 0, f: 90, b: 0, cloud: false, done: false };
    box.innerHTML = `<div class="dk-play">
      <div class="dk-mission" data-k="mis"></div>
      <div class="dk-ctl">${K.map(k => `<label style="--c:${k[4]}"><span>${k[1]} <b data-k="v${k[0]}"></b></span><input type="range" min="0" max="${k[2]}" step="${k[3]}" value="${st[k[0]]}" data-r="${k[0]}" /></label>`).join('')}
        <div class="dk-wx" role="group" aria-label="天気"><button type="button" data-wx="0" aria-pressed="true">晴れ</button><button type="button" data-wx="1" aria-pressed="false">くもり</button></div></div>
      <div class="dk-chart"><div class="dk-bars" data-k="bars"></div><div class="dk-hours"><span>0 時</span><span>6 時</span><span>12 時</span><span>18 時</span><span>24 時</span></div>
        <p class="dk-leg">${K.slice(0, 3).map(k => `<i style="background:${k[4]}"></i>${k[1]}`).join('')}<i style="background:${K[3][4]}"></i>蓄電池から<i class="is-gap"></i>停電<i class="is-line"></i>使う量</p></div>
      <div class="dk-meters"><div><p>停電</p><b data-k="out"></b></div><div><p>CO2（火力の電気）</p><b data-k="co2"></b><span class="dk-mbar"><i data-k="co2bar"></i><em style="left:50%"></em></span></div><div><p>費用（たとえの点数）</p><b data-k="cost"></b><small data-k="costc"></small></div></div>
      <div class="dk-ans" data-k="ans"></div>
      <p class="dk-fb" data-k="fb" aria-live="polite"></p>
      <button type="button" class="dk-go dk-next" data-a="next" hidden>次のミッション</button></div>`;
    mission(); draw();
  };
  const q = s => box.querySelector(`[data-k="${s}"]`);
  const draw = () => {
    const r = sim(st), MAX = 100;
    K.forEach(k => { q('v' + k[0]).textContent = st[k[0]]; });
    q('bars').innerHTML = r.rows.map((x, h) => `<div class="dk-col" title="${h} 時">${x.extra > .5 ? `<i class="is-extra" style="height:${Math.max(0, Math.min(100 - D[h], x.extra / MAX * 100)).toFixed(1)}%"></i>` : ''}<i class="is-gap" style="height:${(x.gap / MAX * 100).toFixed(1)}%"></i><i style="height:${(x.th / MAX * 100).toFixed(1)}%;background:${K[2][4]}"></i><i style="height:${(x.dis / MAX * 100).toFixed(1)}%;background:${K[3][4]}"></i><i style="height:${(x.wu / MAX * 100).toFixed(1)}%;background:${K[1][4]}"></i><i style="height:${(x.su / MAX * 100).toFixed(1)}%;background:${K[0][4]}"></i><span class="dk-dem" style="bottom:${D[h]}%"></span></div>`).join('');
    q('out').textContent = r.hours ? `${r.hours} 時間` : 'なし'; q('out').className = r.hours ? 'is-ng' : 'is-ok';
    q('co2').textContent = `${r.co2}`; q('co2bar').style.width = `${Math.min(100, r.co2 / BASE_CO2 * 100).toFixed(1)}%`;
    q('cost').textContent = r.cost; q('costc').textContent = `火力だけのとき ${BASE.cost}`;
    const m = MS[st.m];
    if (!st.done && m[0] === 'half' && !r.hours && r.co2 <= BASE_CO2 / 2) clear(true, `停電なしで、CO2 は ${r.co2}（火力だけのときの ${Math.round(r.co2 / BASE_CO2 * 100)}%）。太陽光と風力をふやすほど CO2 はへりますが、太陽が出ない夜は、風力・蓄電池・火力で支える必要があります。`);
    if (!st.done && m[0] === 'cloud' && st.cloud && !r.hours && r.co2 <= BASE_CO2 / 4) clear(true, 'くもりの日でも、停電なしで CO2 を 4 分の 1 以下に！ 太陽光は天気で大きく変わるので、いつでも動かせる火力や、ためておける蓄電池が「支え」になります。1 つの電源にたよりすぎないことを、エネルギーの組み合わせ（電源構成）と言います。');
  };
  const mission = () => {
    const m = MS[st.m];
    st.done = false;
    q('mis').innerHTML = `<span class="dk-mno">ミッション ${st.m + 1} / 3</span><b>${m[1]}</b>`;
    q('mis').classList.remove('is-in'); void q('mis').offsetWidth; q('mis').classList.add('is-in');
    q('ans').innerHTML = m[2] ? m[2].map((t, k) => `<button type="button" data-o="${k}">${t}</button>`).join('') : '';
    q('fb').className = 'dk-fb'; q('fb').innerHTML = m[2] ? '' : 'つまみを動かして、グラフを見てみよう。';
    box.querySelector('[data-a="next"]').hidden = true;
  };
  const clear = (ok, text) => {
    st.done = true; if (ok) st.ok++;
    q('fb').className = 'dk-fb ' + (ok ? 'is-ok' : 'is-ng');
    q('fb').innerHTML = `<b>${ok ? 'クリア！' : 'ざんねん'}</b>${text}`;
    const nx = box.querySelector('[data-a="next"]'); nx.hidden = false; nx.textContent = st.m + 1 < MS.length ? '次のミッション' : '結果を見る';
  };
  const TITLE = [[3, '町のエネルギー博士', '極'], [2, '電気の組み合わせ名人', '良'], [1, '発電所の見習い', '見'], [0, 'これから覚えよう', '初']];
  const finish = () => {
    const s = st; st = null;
    const prev = getB(), best = s.ok > prev;
    try { if (best) localStorage.setItem(KEY, String(s.ok)); } catch (e) {}
    const ti = TITLE.findIndex(x => s.ok >= x[0]);
    box.innerHTML = `<div class="dk-end">
      <span class="dk-eseal" aria-hidden="true">${TITLE[ti][2]}</span>
      <p class="dk-big"><b>${s.ok}</b> / 3 クリア</p>
      <p class="dk-title">${TITLE[ti][1]}${best ? '<em>自己ベスト更新</em>' : prev ? `<small>自己ベスト ${prev} / 3</small>` : ''}</p>
      <div class="dk-four">${K.map((k, i) => `<div style="--c:${k[4]}"><p>${k[1]}</p><small>${['CO2 を出さない。昼しか発電できず、天気で大きく変わる', 'CO2 を出さない。風しだいで、夜も発電できる', 'いつでも量を調整できる。燃料を燃やすので CO2 を出す', '余った電気をためて、足りないときに使う。つくる費用が高い'][i]}</small></div>`).join('')}</div>
      <div class="dk-sum"><p><b>1 つにたよらない</b>電気は、ためておくのがむずかしく、使う量とつくる量をいつも合わせる必要があります。CO2 をへらすこと、停電させないこと、費用をおさえること。3 つを同時に考えて、いくつかの電源を組み合わせます。じっさいの国や電力会社も、この組み合わせを話し合って決めています。<a href="glossary.html#renewable">再生可能エネルギー</a>・<a href="glossary.html#energy-self">エネルギー自給率</a>（用語辞典）・<a href="sim.html#waku">CO2 の枠を売り買いする</a></p></div>
      <button type="button" class="dk-go" data-a="start">もう一度、電気をつくる</button></div>`;
    window.AZAKEI_TALK && window.AZAKEI_TALK(box.querySelector('.dk-end'), 'denki', ti, TITLE.length);
  };
  box.addEventListener('input', e => { const r = e.target.closest('[data-r]'); if (r && st) { st[r.dataset.r] = +r.value; draw(); } });
  box.addEventListener('click', e => {
    const wx = e.target.closest('[data-wx]');
    if (wx && st) { st.cloud = wx.dataset.wx === '1'; box.querySelectorAll('[data-wx]').forEach(b => b.setAttribute('aria-pressed', String(b === wx))); box.classList.toggle('is-cloud', st.cloud); draw(); return; }
    const o = e.target.closest('[data-o]');
    if (o && st && !st.done) { const m = MS[st.m], k = +o.dataset.o; box.querySelectorAll('[data-o]').forEach((b, j) => { b.disabled = true; if (j === m[3]) b.classList.add('is-ok'); else if (j === k) b.classList.add('is-ng'); }); clear(k === m[3], '昼に余った電気を蓄電池にためておけば、夜に使えます。グラフの紫の部分が、蓄電池から出した電気です。パネルをふやしても、夜は発電できません。'); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'start') start();
    else if (a.dataset.a === 'next' && st && st.done) { st.m++; if (st.m >= MS.length) finish(); else { mission(); draw(); } }
  });
  intro();
})();
