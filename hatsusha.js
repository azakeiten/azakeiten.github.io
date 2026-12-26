/* ================================================================
   hatsusha.js — 日程とイベントのこれからの予定の一覧（events.html・[data-hatsusha]）
   ・予定は yearplan.js の PLAN と、管理ページの日程（window.AZAKEI.events）から。ここには日付を書かない
   ・「これから」「経済の暦」（econcal.js）「終了」の 3 つの表示。文字がパタパタめくれて入れかわる
   ・見た目は hatsusha.css。このファイルがなくても、下の予定の一覧は読める
   ================================================================ */
(function () {
  const root = document.querySelector('[data-hatsusha]'), PLAN = window.AZAKEI_PLAN; if (!root || !PLAN) return;
  const $ = s => root.querySelector(s), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, NT = 6, ND = 14, NR = 9;
  const jst = () => new Date(Date.now() + 9 * 36e5), day = s => Date.parse(s), pad = n => String(n).padStart(2, '0');
  const t0 = () => { const d = jst(); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); }, endOf = s => { const [y, m, d] = s.split('-').map(Number); return d ? Date.UTC(y, m - 1, d) : Date.UTC(y, m, 0); };
  const plain = s => { const t = document.createElement('textarea'); t.innerHTML = String(s || '').replace(/<[^>]*>/g, ''); return t.value; };
  const LINE = [['1', 'ビジネスプラン', '#c8512f'], ['2', 'ストックリーグ', '#2f7f78'], ['3', '文化祭', '#c08a1e'], ['4', 'お知らせ', '#6b5bab']];
  const rows = () => { const T = t0(), out = [];
    PLAN.forEach((l, i) => l.items.forEach(it => { const a = day(it[0].length === 7 ? it[0] + '-01' : it[0]), b = endOf(it[1]), nm = it[2].replace(/（.*?）/g, ''), fix = it[0] === it[1] && it[0].length === 10; out.push({ ln: i, nm, when: it[3].replace(/^\d{4} 年 /, '').replace(/ /g, ''), a, b, fix, href: l.href, from: l.name, sub: /予定/.test(it[2]) ? '予定' : '' }); }));
    ((window.AZAKEI || {}).events || []).forEach(e => { const full = plain(e.title), nm = [...full].length > ND ? full.replace(/「.*?」/g, '').trim() || full : full; if (!nm || (e.date && e.tag === 'コンテスト' && day(e.end || e.date) < T)) return; /* おわったコンテストは PLAN のほうに日付がある */ const a = e.date ? day(e.date) : NaN, fes = /文化祭|麻布経済展/.test(nm + e.tag), b = e.end ? day(e.end) : a; if (fes && e.date) for (let q = out.length; q--;) if (out[q].nm === '本番' && out[q].ln === 2) out.splice(q, 1); out.push({ ln: fes ? 2 : 3, nm, full, when: e.date ? `${+e.date.slice(5, 7)}/${+e.date.slice(8)}` : e.when === '受付中' ? 'いま' : '未定', a: e.date ? a : T, b: e.date ? b : T, fix: !!e.date, wait: !e.date, href: e.link || '#schedule', from: LINE[fes ? 2 : 3][1], note: plain(e.desc) }); });
    return out.map(r => { const n = Math.round((r.a - T) / 864e5); r.st = r.wait ? 1 : r.b < T ? 2 : r.a <= T ? 1 : 0; r.n = n; r.info = r.wait ? (r.when === 'いま' ? '受付中' : '調整中') : r.st === 2 ? '終了' : r.st === 1 ? (r.fix ? '本日' : /発表/.test(r.nm) ? '結果待ち' : '進行中') : r.fix ? `あと${n}日` : 'これから'; r.no = LINE[r.ln][0]; r.c = LINE[r.ln][2]; return r; }); };
  const koyomi = () => { const T = t0(), y = new Date(T).getUTCFullYear(); return (window.AZAKEI_ECAL || []).map(e => { let a = Date.UTC(y, e[0] - 1, e[1]); if (a < T) a = Date.UTC(y + 1, e[0] - 1, e[1]); const n = Math.round((a - T) / 864e5); return { nm: e[3].replace(/ /g, ''), full: e[3], when: `${e[0]}/${e[1]}`, a, n, info: n ? `あと${n}日` : '今日', no: String(e[2]), c: '#3f5f9a', note: e[4] || `${e[2]} 年のできごとです。`, href: e[5] ? `glossary.html#${e[5]}` : '#koyomi', lab: e[5] ? '辞典で見る' : '経済の暦を見る', from: `${e[2]} 年 ${e[0]} 月 ${e[1]} 日`, eco: 1 }; }).sort((p, q) => p.a - q.a); };
  const MODE = { next: ['これから', () => rows().filter(r => r.st < 2).sort((p, q) => q.st - p.st || p.a - q.a)], eco: ['経済の暦', koyomi], done: ['終了', () => rows().filter(r => r.st === 2).sort((p, q) => q.b - p.b)] };
  let mode = 'next', list = [], tick = 0;

  $('.hs-app').innerHTML = `<div class="hs-board"><div class="hs-top"><div class="hs-tabs" role="group" aria-label="予定の表示">${Object.keys(MODE).map(k => `<button type="button" data-mode="${k}">${MODE[k][0]}</button>`).join('')}</div><p class="hs-now" aria-label="いまの時刻"></p></div>
      <div class="hs-hd" aria-hidden="true"><span>日にち</span><span data-hno>種類</span><span>内容</span><span>状況</span></div>
      <div class="hs-rows" role="list">${Array.from({ length: NR }, (_, r) => `<div class="hs-row" role="listitem"><span class="hs-t" aria-hidden="true">${'<i></i>'.repeat(NT)}</span><span class="hs-lnw" aria-hidden="true"><b class="hs-no"></b><small></small></span><span class="hs-d" aria-hidden="true">${'<i></i>'.repeat(ND)}</span><em class="hs-in" aria-hidden="true"></em></div>`).join('')}</div></div>`;
  const R = [...root.querySelectorAll('.hs-row')].map(b => ({ b, t: [...b.querySelectorAll('.hs-t i')], d: [...b.querySelectorAll('.hs-d i')], no: b.querySelector('.hs-no'), ln: b.querySelector('.hs-lnw small'), inf: b.querySelector('.hs-in') }));
  const KANA = [...'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモ0123456789'], cut = (s, n) => { const a = [...s]; return a.length > n ? [...a.slice(0, n - 1), '…'] : a; };
  const put = (e, c) => { if (e.textContent !== c) { e.textContent = c; if (!reduce) e.className = e.className === 'f1' ? 'f2' : 'f1'; } };
  const flap = () => { clearInterval(tick); const job = []; R.forEach((r, i) => { const q = list[i], T = q ? cut(q.when, NT) : [], D = q ? cut(q.nm, ND) : []; r.b.hidden = !q && i >= 6; r.b.setAttribute('aria-label', q ? `${q.when}　${q.eco ? q.no + ' 年' : LINE[q.ln][1]}　${q.nm}　${q.info}` : '空いています'); r.no.textContent = q ? q.no : ''; r.ln.textContent = q && !q.eco ? LINE[q.ln][1] : ''; r.no.style.setProperty('--c', q ? q.c : 'transparent'); r.inf.textContent = q ? q.info : ''; r.b.classList.toggle('is-now', !!q && q.st === 1); r.t.forEach((e, k) => job.push([e, T[k] || '', 3 + i * 2 + k])); r.d.forEach((e, k) => job.push([e, D[k] || '', 6 + i * 2 + k])); });
    if (reduce) return job.forEach(j => { j[0].textContent = j[1]; }); let n = 0; tick = setInterval(() => { n++; let left = 0; job.forEach(j => { if (n > j[2]) return; left++; put(j[0], n === j[2] ? j[1] : j[1] || n < j[2] - 4 ? KANA[Math.random() * KANA.length | 0] : ''); }); if (!left) clearInterval(tick); }, 55); };
  const clock = () => { const d = jst(), h = d.getUTCHours(), m = d.getUTCMinutes(); $('.hs-now').innerHTML = `${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日 <b>${pad(h)}<i>:</i>${pad(m)}</b>`; };
  const show = m => { mode = m; list = MODE[m][1]().slice(0, NR); root.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === m))); $('[data-hno]').textContent = m === 'eco' ? '年' : '種類'; root.classList.toggle('is-eco', m === 'eco'); flap(); };
  root.addEventListener('click', e => { const m = e.target.closest('[data-mode]'); if (m) show(m.dataset.mode); });
  document.addEventListener('azakei:rerender', () => { const n = ((window.AZAKEI || {}).events || []).length; if (n) { if (mode !== 'eco') show(mode); } });
  root.classList.add('is-js'); clock(); setInterval(clock, 5000);
  let begun = false; const start = () => { if (!begun) { begun = true; show('next'); } }; if (document.documentElement.classList.contains('curtain-on')) setTimeout(start, 900); else start();
})();
