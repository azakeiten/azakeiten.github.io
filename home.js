/* ================================================================
   home.js — トップページだけの動き
   ・実績の帯：「○年○月○日時点」を content.js の siteUpdated から
   ・まずは、この 3 つ：季節の特集（content.js の season・今の月）＋ picks の 3 枚。スマホでは横にめくれる
   ・文化祭の物語：下へ進むと、読んでいる場面に合わせて左（スマホでは上）の図が動く
     0 準備（教室）→ 1 受付（チップ 5 枚）→ 2 コーナー（倍率）→ 3 記録（120 枚）→ 4 3 日間（2,364 人・日ごとの棒）
   ================================================================ */
(function () {
  const A = window.AZAKEI || {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // ---- いつ時点の数字か
  if (A.siteUpdated) {
    const [y, m, d] = A.siteUpdated.split('-').map(Number);
    document.querySelectorAll('[data-asof]').forEach(el => { el.textContent = `${y} 年 ${m} 月 ${d} 日`; });
  }

  // ---- まずは、この 3 つ（＋季節の特集）
  const pk = document.querySelector('[data-picks]');
  if (pk && A.picks) {
    const month = new Date(Date.now() + 9 * 3600e3).getUTCMonth() + 1;
    const sn = A.season && A.season[month];
    pk.innerHTML = (sn ? `<li class="pk-card is-season"><div><span class="pk-seal" aria-hidden="true">${esc(sn.seal)}</span><p class="pk-kind">季節の特集</p><b>${esc(sn.title)}</b><p>${esc(sn.text)}</p></div>
        <ul class="pk-links">${sn.links.map(([h, t]) => `<li><a href="${esc(h)}">${esc(t)}</a></li>`).join('')}</ul></li>` : '') +
      A.picks.map((p, i) => `<li class="pk-card is-${esc(p.tone)}"><a href="${esc(p.href)}"><span class="pk-no">${String(i + 1).padStart(2, '0')}</span><span class="pk-seal" aria-hidden="true">${esc(p.seal)}</span><p class="pk-kind">${esc(p.kind)}</p><b>${esc(p.title)}</b><p>${esc(p.text)}</p><span class="pk-go">遊んでみる</span></a></li>`).join('');
  }

  // ---- 文化祭の物語
  const story = document.querySelector('[data-story]');
  if (!story) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ppl = story.querySelector('.sx-people');
  // 来場者の点（1 つ ＝ 約 40 人。2,364 人 → 59 個）。並びは毎回同じ
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ppl.innerHTML = Array.from({ length: 59 }, (_, i) => `<i style="--x:${(6 + rnd() * 88).toFixed(1)}%;--y:${(14 + rnd() * 72).toFixed(1)}%;--d:${(i * 0.025).toFixed(3)}s"></i>`).join('');
  const tower = story.querySelector('.sx-tower'), count = story.querySelector('.sx-count');
  let shown = 0, anim = 0;
  const chipsTo = n => {
    cancelAnimationFrame(anim);
    tower.style.setProperty('--n', Math.min(24, Math.round(n / 5)));
    if (still) { shown = n; count.textContent = n; return; }
    const from = shown, t0 = performance.now(), dur = 900;
    const tick = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); shown = Math.round(from + (n - from) * e); count.textContent = shown; if (k < 1) anim = requestAnimationFrame(tick); };
    anim = requestAnimationFrame(tick);
  };
  const CHIPS = [0, 5, 5, 120, 120];
  const setStep = k => {
    if (story.dataset.step === String(k)) return;
    story.dataset.step = k;
    story.querySelectorAll('.sx-steps li').forEach(li => li.classList.toggle('is-on', +li.dataset.sx === k));
    chipsTo(CHIPS[k]);
  };
  setStep(0);
  const steps = [...story.querySelectorAll('.sx-steps li')];
  // 画面のまん中より上に来た、いちばん下の場面を「いま」にする（途中から開いたときも合う）
  let raf = 0;
  const pick = () => { raf = 0; const mid = innerHeight * 0.55; let k = 0; steps.forEach((li, i) => { if (li.getBoundingClientRect().top < mid) k = i; }); setStep(k); };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(pick); }, { passive: true });
  pick();
})();
