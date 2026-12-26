/* ================================================================
   zukan.js — 「AZAKEI として」の世の中の仕組み図鑑（sekkeishitsu.html#zukan）
   ・カードは HTML に書いてある。ここでは、めくる・しかけの種類でしぼる・めくった枚数（azakei_zukan）だけを受けもつ
   ================================================================ */
(function () {
  const box = document.querySelector('[data-zukan]');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const KEY = 'azakei_zukan';
  const cards = [...box.querySelectorAll('.zk-c')];
  let seen = []; try { seen = JSON.parse(localStorage.getItem(KEY + '_s') || '[]'); } catch (e) {}
  const count = () => { const n = box.querySelector('[data-zk-n]'); if (n) n.textContent = seen.length ? `めくったカード ${seen.length} / ${cards.length}` : ''; };
  const setBack = (c, on) => {
    c.classList.toggle('is-flip', on);
    const bk = c.querySelector('.zk-bk'), fr = c.querySelector('.zk-fr');
    bk.setAttribute('aria-hidden', String(!on)); fr.setAttribute('aria-hidden', String(on));
    bk.inert = !on; fr.inert = on;
    c.querySelector('.zk-fr .zk-b').setAttribute('aria-expanded', String(on));
  };
  cards.forEach(c => setBack(c, false));
  box.addEventListener('click', e => {
    const f = e.target.closest('[data-f]');
    if (f) {
      box.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', String(b === f)));
      cards.forEach(c => { const show = f.dataset.f === 'all' || c.dataset.lv === f.dataset.f; c.hidden = !show; if (show) c.classList.add('visible'); });
      return;
    }
    const b = e.target.closest('.zk-b'); if (!b) return;
    const c = b.closest('.zk-c'), on = !b.classList.contains('is-back');
    setBack(c, on);
    (on ? c.querySelector('.zk-bk .zk-b') : c.querySelector('.zk-fr .zk-b')).focus({ preventScroll: true });
    if (on && !seen.includes(c.dataset.i)) { seen.push(c.dataset.i); try { localStorage.setItem(KEY + '_s', JSON.stringify(seen)); localStorage.setItem(KEY, String(seen.length)); } catch (e2) {} count(); }
  });
  count();
})();
