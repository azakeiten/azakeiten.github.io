/* ================================================================
   mamebook.js — マイページ：お札マンの豆知識帳（お札マンを押して聞いた豆知識を、カードで集める・近づいてから読みこむ）
   ・豆知識の文と数は osatsu.js（window.AZAKEI_MAME）。聞いたものは azakei_mame（番号の一覧）
   ・まだ聞いていないカードは「？」。押すと、どこで聞けるかのヒント
   ・記録は読むだけで、書きかえない。見た目は mamebook.css
   ================================================================ */
(function () {
  const box = document.querySelector('[data-mamebook]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  if (!document.querySelector('link[href^="mamebook.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'mamebook.css?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || '1'); document.head.appendChild(l); }
  const M = window.AZAKEI_MAME || [];
  let seen = []; try { seen = JSON.parse(localStorage.getItem('azakei_mame') || '[]'); } catch (e) {}
  const n = M.filter((_, i) => seen.includes(i)).length, pct = M.length ? Math.round(n / M.length * 100) : 0;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  box.innerHTML = `<div class="mb-head"><span class="mb-seal" aria-hidden="true">豆</span><div><h2 class="mb-h">お札マンの豆知識帳</h2><p class="mb-s">ページのあちこちにいるお札マンを押すと、お金の豆知識を 1 つ話してくれます。聞いた話は、ここにたまります。</p></div>
      <div class="mb-meter" style="--p:${pct}"><b>${n}</b><small>/ ${M.length}</small></div></div>
    <ol class="mb-grid">${M.map((t, i) => seen.includes(i) ? `<li class="is-got" style="--i:${i}"><span class="mb-no">${i + 1}</span><p>${esc(t)}</p></li>` : `<li style="--i:${i}"><button type="button" class="mb-q" aria-label="${i + 1} 番の豆知識（まだ聞いていません）"><span class="mb-no">${i + 1}</span><b>？</b></button></li>`).join('')}</ol>
    <p class="mb-hint" data-k="hint" aria-live="polite">${n >= M.length ? 'ぜんぶ集まりました！ 豆知識マスターです。' : n >= 12 ? '半分以上集まりました。あと少し！' : 'まだ聞いていない話は「？」になっています。'}</p>`;
  box.addEventListener('click', e => {
    const q = e.target.closest('.mb-q'); if (!q) return;
    box.querySelector('[data-k="hint"]').textContent = 'この話は、まだ聞いていません。トップや用語辞典などにいるお札マンを押すと、まだ聞いていない話から 1 つ選んで話してくれるよ。';
    q.classList.remove('is-wob'); void q.offsetWidth; q.classList.add('is-wob');
  });
})();
