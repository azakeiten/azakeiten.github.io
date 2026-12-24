/* ================================================================
   hakubutsu.js — 「夜の、仕組み博物館」（hakubutsu.html）
   ・下へ進むと、ろうかを歩き、左右の壁の展示へ体が向く（CSS の 3D。カメラの位置と向きを、場面のあいだでつなぐ）
   ・指やマウスの先が灯り。展示の「灯りをつける」で、困りごとの絵が、しかけのある絵に変わる
   ・6 つの展示は、本当にあった仕組み。出典はカードの中のリンク。絵は、わかりやすくした想像図
   ・下の「空のケース」は、学校の困りごと × 借りるしかけ（24 通り）で自分の展示をつくる。相性は麻経の見立て
   ・保存は azakei_hakubutsu（灯した展示・えらんだ組・名前・くふう。この端末の中だけ）
   ================================================================ */
(function () {
  const root = document.querySelector('[data-haku]'); if (!root) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, KEY = 'azakei_hakubutsu';
  const stage = root.querySelector('.hk-stage'), steps = [...root.querySelectorAll('.mg-s')];
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(''), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let mem = { on: [], p: 0, m: -1, name: '', idea: '' };
  try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && typeof j === 'object') mem = { on: Array.isArray(j.on) ? [...new Set(j.on)].filter(x => Number.isInteger(x) && x >= 0 && x < 6) : [], p: [0, 1, 2, 3].includes(j.p) ? j.p : 0, m: [0, 1, 2, 3, 4, 5].includes(j.m) ? j.m : -1, name: String(j.name || '').slice(0, 20), idea: String(j.idea || '').slice(0, 60) }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} };

  /* ---- 絵の部品（760 × 520） ---- */
  const R = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`, C = (x, y, r, f, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
  const T = (x, y, s, size = 30, f = '#2a1c10', o = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${f}" text-anchor="middle" font-weight="800" ${o}>${s}</text>`;
  const P = (x, y, c, k = 1, hair = '#2b2320') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-34 0 v-62 q0 -34 34 -34 t34 34 v62z" fill="${c}"/><circle cx="0" cy="-122" r="29" fill="#f2cfa8"/><path d="M-30 -122 q0 -32 30 -32 t30 32 q-14 -16 -30 -16 t-30 16z" fill="${hair}"/><circle cx="-10" cy="-118" r="3.2" fill="#2b2320"/><circle cx="10" cy="-118" r="3.2" fill="#2b2320"/></g>`;
  const coin = (x, y, r = 16) => C(x, y, r, '#e8b33f', 'stroke="#a8741b" stroke-width="3"') + R(x - r * .28, y - r * .28, r * .56, r * .56, '#a8741b');
  const say = (x, y, w, s, f = '#fffaf0') => `<g><rect x="${x - w / 2}" y="${y - 34}" width="${w}" height="50" rx="25" fill="${f}"/>${T(x, y + 2, s, 27)}</g>`;
  const A = s => `<g class="hk-a">${s}</g>`, B = s => `<g class="hk-b">${s}</g>`;

  const kusuri = R(0, 0, 760, 520, '#e8c98f') + `<path d="M0 0 h760 v200 q-190 -60 -380 0 t-380 0z" fill="#f3dfb4"/>` + R(0, 430, 760, 90, '#9b7446') + `<path d="M30 190 L230 80 L430 190z" fill="#4a3a30"/>` + R(56, 186, 348, 246, '#f7ead0') + R(56, 186, 348, 14, '#6d4a2c') + R(78, 398, 304, 34, '#c9b26e') +
    P(130, 402, '#7a8f5b', .92) + P(560, 434, '#355a78', 1.12) + `<path d="M508 270 q52 -56 104 0 l-10 14 h-84z" fill="#cfae63"/>` + R(606, 322, 74, 104, '#a47a3e', 'rx="8"') + many(3, i => R(606, 340 + i * 26, 74, 5, '#7c5827')) +
    A(`<path d="M200 326 l22 14 l-22 14 M226 340 h-52" stroke="#b5432f" stroke-width="5" fill="none"/>` + say(222, 246, 256, '薬がほしいけど…') + say(560, 220, 250, 'お金は、先に')) +
    B(R(226, 280, 146, 118, '#b5432f', 'rx="6"') + R(236, 290, 126, 98, '#8c2f20') + many(6, i => R(244 + (i % 3) * 40, 298 + (i / 3 | 0) * 44, 32, 38, i < 2 ? '#c26a5a' : '#fffaf0') + (i < 2 ? '' : T(260 + (i % 3) * 40, 326 + (i / 3 | 0) * 44, '薬', 22, '#b5432f'))) + `<g class="hk-toss">${coin(420, 350)}${coin(456, 336)}</g>` + say(560, 220, 316, '使った 2 つ分だけ') );

  const ring = i => { const a = -Math.PI / 2 + i * Math.PI / 4; return [380 + Math.cos(a) * 270, 290 + Math.sin(a) * 168]; }, RC = ['#b5432f', '#355a78', '#7a8f5b', '#c98a2e', '#6a5a94', '#3f7d6b', '#a85a72', '#54616e'];
  const roof = f => `<path d="M300 296 L380 234 L460 296z" fill="${f}"/>` + R(318, 294, 124, 70, '#f7ead0') + R(364, 316, 32, 48, '#6d4a2c');
  const kou = R(0, 0, 760, 520, '#24465a') + `<ellipse cx="380" cy="320" rx="330" ry="190" fill="#c9b26e"/><ellipse cx="380" cy="320" rx="330" ry="190" fill="none" stroke="#9c8443" stroke-width="8"/>` +
    A(roof('#6b5a4c') + `<path d="M352 262 l20 14 l-14 18 l28 -4 l8 -24z" fill="#1a3444"/>` + many(8, i => { const [x, y] = ring(i); return P(x, y + 46, RC[i], .6) + coin(x + 34, y + 20, 12); }) + `<rect x="196" y="16" width="368" height="50" rx="25" fill="#fffaf0"/>` + T(380, 51, '1 人では、屋根も直せない', 28)) +
    B(roof('#2f6b8a') + many(8, i => { const [x, y] = ring(i); return `<g class="hk-turn" style="animation-delay:${i * .9 - 7.2}s"><circle cx="${x}" cy="${y - 4}" r="56" fill="#ffd97a"/></g>` + P(x, y + 46, RC[i], .6) + `<g class="hk-pay" style="--dx:${(380 - x) * .5}px;--dy:${(330 - y) * .5}px">${coin(x + 34, y + 20, 12)}</g>`; }) + `<rect x="196" y="16" width="368" height="50" rx="25" fill="#ffd97a"/>` + T(380, 51, '順番に、8 人分が 1 人へ', 28));

  const trees = Array.from({ length: 30 }, (_, i) => { const x = 60 + (i * 137) % 640, up = 1 - Math.abs(x - 380) / 420; return [x, 430 - ((i * 53) % 100) / 100 * 210 * up]; }).sort((a, b) => a[1] - b[1]);
  const iriai = R(0, 0, 760, 520, '#bcd3d6') + C(620, 100, 44, '#fff3cf') + `<path d="M-20 440 Q200 60 380 90 T780 440z" fill="#8a7a55"/><path class="hk-b" d="M-20 440 Q200 60 380 90 T780 440z" fill="#6d9a58"/>` + R(0, 430, 760, 90, '#a98d57') +
    A(trees.map(([x, y], i) => i % 5 ? R(x - 9, y - 12, 18, 16, '#6d4a2c') + `<ellipse cx="${x}" cy="${y - 12}" rx="9" ry="4" fill="#d9b27c"/>` : `<path d="M${x} ${y - 66} l22 52 h-44z" fill="#6f8f4a"/>` + R(x - 4, y - 14, 8, 16, '#6d4a2c')).join('') + P(190, 486, '#b5432f', .84) + P(570, 486, '#355a78', .84) + say(380, 474, 250, '早い者勝ちだ')) +
    B(trees.map(([x, y], i) => `<g class="hk-grow" style="transition-delay:${(i % 10) * .06}s;transform-origin:${x}px ${y}px"><path d="M${x} ${y - 82} l26 42 h-13 l20 34 h-66 l20 -34 h-13z" fill="${i % 2 ? '#2f6b45' : '#3f8153'}"/>${R(x - 5, y - 8, 10, 14, '#6d4a2c')}</g>`).join('') + many(2, i => P([120, 640][i], 490, ['#b5432f', '#355a78'][i], .84)) + `<path d="M232 512 v-128 M528 512 v-128 M212 384 h336" stroke="#6d4a2c" stroke-width="14"/>` + R(268, 396, 224, 84, '#f0d9a8', 'rx="6"') + T(380, 432, '山の口あけ', 31) + T(380, 467, '2 日間・各家 1 人', 25) + many(2, i => `<g transform="translate(${[172, 588][i]} 414) rotate(${[-6, 6][i]})">${R(-16, -28, 32, 54, '#f0d9a8', 'rx="4" stroke="#6d4a2c" stroke-width="3"')}${T(0, 9, '札', 25)}</g>`));

  const car = (f, k = 1) => `<g transform="scale(${k})"><rect x="-32" y="-17" width="64" height="34" rx="11" fill="${f}"/><rect x="-6" y="-13" width="20" height="26" rx="5" fill="#dbe9ee"/></g>`;
  const CF = ['#d2513c', '#f0c35a', '#fffaf0', '#4f8fb0'];
  const wa = R(0, 0, 760, 520, '#5c8a58') + many(14, i => C((i * 211) % 760, (i * 97) % 520, 22, '#4c7a4c')) + R(0, 208, 760, 104, '#4b4f57') + R(328, 0, 104, 520, '#4b4f57') +
    `<path d="M0 260 h760 M380 0 v520" stroke="#fffaf0" stroke-width="4" stroke-dasharray="24 18"/>` +
    A(R(328, 208, 104, 104, '#4b4f57') + [[-1, 0, 0], [1, 0, 180], [0, -1, 90], [0, 1, 270]].map(([x, y, r], i) => many(3, k => `<g transform="translate(${380 + x * (92 + k * 82) + (y ? (y < 0 ? 26 : -26) : 0)} ${260 + y * (92 + k * 64) + (x ? (x < 0 ? -26 : 26) : 0)}) rotate(${r})">${car(CF[(i + k) % 4], .9)}</g>`)).join('') + say(380, 266, 232, '先に行くのは？')) +
    B(`<circle cx="380" cy="260" r="158" fill="#4b4f57"/><circle cx="380" cy="260" r="160" fill="none" stroke="#fffaf0" stroke-width="5" stroke-dasharray="16 12"/><circle cx="380" cy="260" r="74" fill="#6fa166" stroke="#e8dcc0" stroke-width="8"/>${many(5, i => C(380 + Math.cos(i * 1.26) * 38, 260 + Math.sin(i * 1.26) * 38, 17, '#3f7147'))}<g class="hk-loop">${many(5, i => `<g transform="translate(380 260) rotate(${i * 72}) translate(0 -116)">${car(CF[i % 4], .95)}</g>`)}</g>` + `<rect x="196" y="442" width="368" height="52" rx="26" fill="#fffaf0"/>` + T(380, 478, '回っている車が、先', 30));

  const kuji = R(0, 0, 760, 520, '#a9c4d4') + many(6, i => R(i * 132 - 10, 120 + (i * 37) % 60, 112, 200, ['#d9a066', '#c4705a', '#e3c58f', '#b9876a', '#d8b48a', '#c98a6a'][i]) + many(6, k => R(12 + i * 132 + (k % 3) * 30, 190 + (k / 3 | 0) * 48, 17, 28, '#fff3cf'))) + R(0, 312, 760, 208, '#55595f') + `<path d="M0 418 h760" stroke="#fffaf0" stroke-width="6" stroke-dasharray="44 30"/>` + R(640, 130, 13, 190, '#3a3f46') + R(590, 92, 112, 62, '#2f343b', 'rx="8"') + C(618, 123, 19, '#9fc3d6') +
    A(`<g class="hk-fast"><g transform="translate(180 370) scale(2)">${car('#d2513c')}</g><path d="M44 350 h54 M30 374 h64" stroke="#fffaf0" stroke-width="6"/></g><path class="hk-flash" d="M600 124 L330 322 L470 360z" fill="#fff3a8" opacity=".6"/><g transform="translate(240 472) scale(2)">${car('#fffaf0')}</g>` + say(500, 478, 340, '守った人には、何もなし')) +
    B(`<g transform="translate(150 370) scale(2)">${car('#4f8fb0')}</g><g transform="translate(400 370) scale(2)">${car('#f0c35a')}</g><g transform="translate(270 472) scale(2)">${car('#fffaf0')}</g>` + [[150, 296], [400, 296]].map(([x, y], i) => `<g class="hk-hop" style="animation-delay:${i * .4}s"><rect x="${x - 58}" y="${y - 30}" width="116" height="54" rx="6" fill="#ffd97a" stroke="#b5432f" stroke-width="4" stroke-dasharray="7 5"/>${T(x, y + 8, 'くじ', 30, '#8c2f20')}</g>`).join('') + `<rect x="410" y="444" width="334" height="50" rx="25" fill="#fffaf0"/>` + T(577, 479, '守った人に、くじ', 29));

  const wedge = (x0, a0, a1, f) => `<path d="M${x0} 300 L${x0 + Math.cos(a0) * 128} ${300 + Math.sin(a0) * 78} A128 78 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x0 + Math.cos(a1) * 128} ${300 + Math.sin(a1) * 78}z" fill="${f}"/>`;
  const berry = (x, y) => C(x, y, 11, '#d2413c') + `<path d="M${x - 7} ${y - 9} h14" stroke="#4c8a4c" stroke-width="5"/>`;
  const kiru = R(0, 0, 760, 520, '#6a3f4f') + many(9, i => R(i * 88, 0, 40, 520, '#734656')) + P(140, 420, '#c98a2e', 1.35) + P(620, 420, '#3f7d6b', 1.35, '#5a3a24') + `<ellipse cx="380" cy="430" rx="430" ry="96" fill="#8a5a34"/><ellipse cx="380" cy="420" rx="430" ry="92" fill="#a8713f"/>` +
    A(`<ellipse cx="380" cy="350" rx="164" ry="46" fill="#efe6d4"/><path d="M252 300 v36 a128 78 0 0 0 256 0 v-36z" fill="#e7c78e"/>` + wedge(380, -.55, .75, '#fff1dd') + wedge(380, .75, 2 * Math.PI - .55, '#fffaf0') + `<path d="M380 300 L${380 + Math.cos(-.55) * 128} ${300 + Math.sin(-.55) * 78} M380 300 L${380 + Math.cos(.75) * 128} ${300 + Math.sin(.75) * 78}" stroke="#a8713f" stroke-width="6"/>` + berry(320, 276) + berry(350, 338) + berry(300, 312) + berry(386, 250) + `<rect x="60" y="36" width="260" height="50" rx="25" fill="#fffaf0"/>` + T(190, 71, 'ぼくが大きいほう', 28) + `<rect x="478" y="36" width="224" height="50" rx="25" fill="#fffaf0"/>` + T(590, 71, 'それはずるい', 29)) +
    B(many(2, i => { const s = i ? 1 : -1, x = 380 + s * 66; return `<ellipse cx="${x + s * 52}" cy="358" rx="98" ry="34" fill="#efe6d4"/><path d="M${x} 222 A128 78 0 0 ${i} ${x} 378 v36 A128 78 0 0 ${1 - i} ${x + s * 128} 336 v-36 A128 78 0 0 ${1 - i} ${x} 222" fill="#e7c78e"/><path d="M${x} 222 A128 78 0 0 ${i} ${x} 378z" fill="#fffaf0"/>` + berry(x + s * 34, 272) + berry(x + s * 62, 318); }) + `<path d="M374 206 h12 v170 l-6 22 l-6 -22z" fill="#dfe6ea"/>` + R(371, 148, 18, 62, '#3a2a20', 'rx="6"') + `<rect x="50" y="36" width="190" height="50" rx="25" fill="#ffd97a"/>` + T(145, 71, '切る人', 30) + `<rect x="506" y="36" width="224" height="50" rx="25" fill="#ffd97a"/>` + T(618, 71, '先にえらぶ人', 30));

  const EX = [['一', '置き薬', kusuri], ['二', '頼母子講', kou], ['三', '入会の山', iriai], ['四', 'ラウンドアバウト', wa], ['五', '守った人のくじ', kuji], ['六', '切る人、えらぶ人', kiru]];

  /* ---- 建物（1 部屋の長さ L、壁まで H） ---- */
  const L = 1500, H = 620, PER = 900, EW = 760, EH = 520, FL = 360, exZ = i => -(i + .62) * L, END = -(6.75) * L;
  const plane = (cls, tf, inner = '', dir = '') => `<div class="${cls}" style="transform:${tf}">${inner}${dir ? `<i class="hk-fog is-g" data-g="1" style="background:linear-gradient(to ${dir},transparent,#040d0d)"></i><i class="hk-fog is-g" data-g="0" style="background:linear-gradient(to ${dir},#040d0d,transparent)"></i>` : '<i class="hk-fog"></i>'}</div>`; // 奥ほど暗い：手前の端と奥の端の濃さを、2 枚の重ねでつなぐ
  const bay = i => { const z = -(i + .5) * L, side = i % 2 ? -1 : 1, e = EX[i];
    return `<div class="hk-bay" data-bay="${i}">${plane('hk-floor', `translate3d(${-H}px,${FL}px,${z - L / 2}px) rotateX(90deg)`, '', 'top')}${plane('hk-ceil', `translate3d(${-H}px,-620px,${z - L / 2}px) rotateX(90deg)`, '', 'top')}
      ${[-1, 1].map(s => plane('hk-wall' + (s === side && e ? '' : ' is-win'), `translate3d(${s * H - L / 2}px,-620px,${z}px) rotateY(${-s * 90}deg)`, s === side && e ? '' : '<b class="hk-win"></b><b class="hk-win"></b>', s > 0 ? 'left' : 'right')).join('')}
      ${e ? `<div class="hk-ex" data-ex="${i}" style="transform:translate3d(${side * (H - 6) - EW / 2}px,${-EH / 2 - 60}px,${exZ(i)}px) rotateY(${-side * 90}deg)"><svg viewBox="0 0 760 520" role="img" aria-label="展示の絵：${e[1]}">${e[2]}</svg><i class="hk-glass"></i><span class="hk-plate"><b>${e[0]}</b>${e[1]}</span><i class="hk-fog"></i></div>` : ''}</div>`; };
  const man = window.AZAKEI_OSATSU_SVG || '';
  stage.insertAdjacentHTML('afterbegin', `<div class="hk-view" aria-hidden="true"><div class="hk-world">${many(7, bay)}
    <div class="hk-bay" data-bay="7">${plane('hk-endwall', `translate3d(${-H}px,-620px,${END}px)`, '<svg class="hk-empty" viewBox="0 0 420 640"><path d="M210 0 L400 520 H20z" fill="url(#hkL)"/><defs><linearGradient id="hkL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".75"/><stop offset="1" stop-color="#ffe9b0" stop-opacity=".12"/></linearGradient></defs><path d="M70 440 h280 v26 h-280z" fill="#c9a24b"/><path d="M88 466 h244 v174 h-244z" fill="#5a3a28"/><rect x="92" y="210" width="236" height="230" fill="#dff1f4" opacity=".16" stroke="#fff" stroke-width="4"/><path d="M112 420 L180 226" stroke="#fff" stroke-width="7" opacity=".35"/><rect x="128" y="500" width="164" height="66" rx="4" fill="#f5e6c4"/><text x="210" y="543" text-anchor="middle" font-size="27" font-weight="800" fill="#2a1c10">（まだ、空）</text></svg>')}</div>
    <div class="hk-man" data-m0 style="transform:translate3d(170px,${FL - 215}px,-640px)">${man}</div><div class="hk-man" style="transform:translate3d(-430px,${FL - 215}px,${END + 160}px)">${man}</div>
  </div></div><div class="hk-dark" aria-hidden="true"></div><p class="hk-hud"><span>灯した展示</span><b data-n>0</b><span>/ 6</span></p>`);
  const world = stage.querySelector('.hk-world'), dark = stage.querySelector('.hk-dark'), bays = [...stage.querySelectorAll('.hk-bay')].map(el => ({ el, fog: [...el.querySelectorAll('.hk-fog')], i: +el.dataset.bay })), exs = [...stage.querySelectorAll('.hk-ex')], navs = [...root.querySelectorAll('.mg-nav a')];

  /* ---- カメラ ---- */
  let vw = 0, vh = 0, tops = [], pose = [], aim = [], cur = -1, tick = 0, light = { x: 0, y: 0, tx: 0, ty: 0 }, hand = false;
  const lay = () => {
    vw = stage.clientWidth; vh = stage.clientHeight; tops = steps.map(s => s.offsetTop);
    const sm = vw <= 860, wpx = sm ? Math.min(vw * .94, vh * .32 / EH * EW) : Math.min(vw - Math.max(24, (vw - 1200) / 2) * 2 - Math.min(430, vw * .38) - 50, vh * .66 / EH * EW), d = PER * EW / wpx, k = d / PER;
    const edge = Math.max(24, (vw - 1200) / 2), sx = sm ? 0 : vw / 2 - edge - wpx / 2, sy = sm ? -vh * .235 : 0;
    pose = [{ x: 0, y: -40, z: 420, r: 0 }, ...EX.map((_, i) => { const s = i % 2 ? -1 : 1; return { x: s * (H - d), y: -60 - sy * k, z: exZ(i) - s * sx * k, r: s * 90 }; }), { x: sm ? 0 : -260, y: sm ? 290 : -40, z: END + (sm ? 1500 : 1050), r: 0 }];
    aim = [[.5, .52], ...EX.map(() => [.5 + sx / vw, .5 + sy / vh]), sm ? [.5, .3] : [.5 + 260 * PER / 1050 / vw, .5]];
    draw();
  };
  const ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const draw = () => {
    tick = 0; const y = -root.getBoundingClientRect().top; let k = 0, t = 0;
    for (let i = 1; i < tops.length; i++) { const a = tops[i] - vh * .95, b = tops[i] - vh * .12; if (y >= b) k = i; else if (y > a) { k = i - 1; t = (y - a) / (b - a); break; } }
    if (reduce) { k = Math.round(k + t); t = 0; }
    const a = pose[k], b = pose[Math.min(k + 1, pose.length - 1)], e = ease(t), c = { x: mix(a.x, b.x, e), y: mix(a.y, b.y, e) + (reduce ? 0 : Math.sin(t * Math.PI * 6) * 7 * Math.sin(t * Math.PI)), z: mix(a.z, b.z, e), r: mix(a.r, b.r, e) };
    world.style.transform = `translateZ(${PER}px) rotateY(${c.r.toFixed(2)}deg) translate3d(${(-c.x).toFixed(1)}px,${(-c.y).toFixed(1)}px,${(-c.z).toFixed(1)}px)`;
    bays.forEach(o => { const z = o.i === 7 ? END : -(o.i + .5) * L, far = c.z - z, show = far > -L * 1.6 && far < L * 3.4; o.el.style.display = show ? '' : 'none'; if (show) { const f = v => clamp((v - 900) / 3400, 0, .95).toFixed(3); o.fog.forEach(x => { x.style.opacity = f(x.dataset.g ? far + (x.dataset.g === '1' ? L / 2 : -L / 2) : o.i === 7 ? far : Math.abs(c.z - exZ(o.i))); }); } });
    const n = clamp(Math.round(k + t), 0, steps.length - 1);
    if (n !== cur) { cur = n; steps.forEach((s, i) => s.classList.toggle('is-now', i === n)); navs.forEach((q, i) => q.classList.toggle('is-on', i === n)); stage.classList.toggle('is-first', n === 0); stage.classList.toggle('is-lit', n > 0 && n < 7 && mem.on.includes(n - 1)); stage.classList.toggle('is-end', n === 7); hand = false; }
    const p = [mix(aim[k][0], aim[Math.min(k + 1, 7)][0], e) * vw, mix(aim[k][1], aim[Math.min(k + 1, 7)][1], e) * vh]; if (!hand) { light.tx = p[0]; light.ty = p[1]; } glow();
  };
  let gl = 0; const glow = () => { if (gl) return; const go = () => { gl = 0; const dx = light.tx - light.x, dy = light.ty - light.y; light.x += dx * (reduce ? 1 : .16); light.y += dy * (reduce ? 1 : .16); dark.style.setProperty('--lx', light.x.toFixed(1) + 'px'); dark.style.setProperty('--ly', light.y.toFixed(1) + 'px'); if (Math.abs(dx) + Math.abs(dy) > 1) gl = requestAnimationFrame(go); }; gl = requestAnimationFrame(go); };
  const ask = () => { if (!tick) tick = requestAnimationFrame(draw); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', lay);
  root.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; hand = true; const r = stage.getBoundingClientRect(); light.tx = e.clientX - r.left; light.ty = e.clientY - r.top; glow(); }, { passive: true });

  /* ---- 灯り ---- */
  const lit = () => { exs.forEach((x, i) => x.classList.toggle('is-on', mem.on.includes(i))); root.querySelectorAll('[data-lit]').forEach(b => { const i = +b.dataset.lit, on = mem.on.includes(i); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '灯りを消して、前の絵を見る' : 'しかけに、灯りをつける'; b.closest('.mg-card').classList.toggle('is-on', on); }); stage.querySelector('[data-n]').textContent = mem.on.length; stage.classList.toggle('is-lit', cur > 0 && cur < 7 && mem.on.includes(cur - 1));
    const a = root.querySelector('[data-all]'); if (a) a.textContent = mem.on.length === 6 ? '6 つの展示に、すべて灯りがつきました。' : `灯した展示は ${mem.on.length} つ。まだ暗い展示にも、もどって灯りをつけられます。`; };
  root.addEventListener('click', e => { const b = e.target.closest('[data-lit]'); if (!b) return; const i = +b.dataset.lit; mem.on = mem.on.includes(i) ? mem.on.filter(x => x !== i) : [...mem.on, i]; save(); lit(); });
  root.classList.add('is-ready'); lay(); lit(); light.x = light.tx; light.y = light.ty; if (document.fonts && document.fonts.ready) document.fonts.ready.then(lay);

  /* ---- 空のケース ---- */
  const box = document.querySelector('[data-kazaru]'); if (!box) return;
  const PR = [['傘', '貸し傘が、返ってこない', '急な雨の日のために置いた傘が、いつのまにか 0 本に。', 'みんなの貸し傘'], ['掃', 'そうじを、いつも同じ人がする', '気づく人だけが動いて、ほかの人はそのまま帰る。', 'そうじ当番'], ['具', '部活の道具が、すぐなくなる', 'みんなで使う物ほど、だれも世話をしない。', '道具だな'], ['列', '文化祭で、1 つの教室に行列', 'となりの教室は、がらがらなのに。', '文化祭の列']];
  const ME = [['薬', '置き薬', '先に使ってもらい、あとで払う'], ['講', '頼母子講', '少しずつ出し合い、順番に受けとる'], ['札', '入会の山', '使える日と量を、使う人たちで決める'], ['環', 'ラウンドアバウト', 'だれが先かを、1 つだけ決める'], ['籤', '守った人のくじ', '罰だけでなく、守った人にごほうび'], ['分', '切る人、えらぶ人', '分ける人と、えらぶ人を別にする']];
  const F = ['合いやすい', 'くふうがいる', '向いていない'];
  // [しかけ, すき間, 相性] を 困りごと × しかけ で
  const X = [
    [['教室ごとに傘を 3 本、先に置く。月に 1 回まわって、へった分だけクラスで足す。', 'まわる人の手間が、ずっとかかる。', 0], ['10 人が少しずつ出し合い、毎月 1 本、みんなの傘を買いたす。', 'とちゅうでぬける人がいると、最後まで続かない。', 1], ['借りるのは「雨の日だけ、1 人 1 本、名札とこうかん」。決まりは、使う人たちで決める。', '見守る人がいないと、名札だけがのこる。', 0], ['傘立ての前に線を引いて、「返す人が先、借りる人はあと」。', '返す人が来ない日は、ゆずっても何も変わらない。', 2], ['次の日までに返した人だけに、くじを 1 枚。', 'くじがなくなると、返す気もちまでなくなるかもしれない。', 0], ['傘を 2 組に分ける人と、先に組をえらぶ人を別にする。', '分け方は納得できても、傘が返ってくるかは別の話。', 2]],
    [['そうじ道具を先に全部の班へくばり、使った分だけ、あとで足す。', '道具はそろっても、だれがやるかは決まらない。', 2], ['ふだんは 1 人が少しずつ手伝い、順番に 1 回、みんなに手伝ってもらえる日がくる。', '先に手伝ってもらった人が、あとで来なくなるかもしれない。', 0], ['場所と日と人数を表にして、全員に 1 日ずつ受け持ちをつける。', '休んだ人の分をだれがするかも、決めておかないと止まる。', 0], ['「終わった人は、右どなりの場所へ進む」とだけ決めて、話し合いなしで動く。', 'ていねいな人ほど、おそく見えてしまう。', 1], ['そうじをした日は、席がえで先に引けるくじを 1 枚。', '「もらえないなら、やらない」という気もちが育つことがある。', 1], ['1 つの班がそうじ場所を 2 組に分け、もう 1 つの班が先にえらぶ。', '2 つの班なら強い。3 つ以上には、別の手順がいる。', 0]],
    [['部ごとに道具箱を預けて、月末にへった分だけ部費から出す。', '古くてこわれた分まで、使った人のせいになる。', 0], ['どの部も少しずつ出し合い、毎年 1 つの部が、道具を新しくする。', '最初の部と最後の部で、待つ長さがちがう。', 0], ['使える日と数を、使う部どうしで決める。借りた人は、たなに名札を下げる。', '新しく入った部は、決まりづくりに入れていない。', 0], ['「いま使っている人が先。次の人は待つ」とだけ決める。', 'ずっと使う人がいると、いつまでも入れない。', 1], ['元の場所にもどした人に、月末のくじを 1 枚。', 'もどしたかどうかを、だれかが確かめないといけない。', 1], ['1 つの部が道具を 2 組に分け、もう 1 つの部が先にえらぶ。', '分けたあと、なくなりにくくなるわけではない。', 1]],
    [['先に遊んでもらい、よかった人だけ、あとで投票する。', '入りやすくなる分、行列はむしろのびるかもしれない。', 2], ['10 分ごとにくじを引いて、当たった組から入る。外れた組は、あとの回に必ず順番がくる。', 'いつ当たるかわからないと、ほかの教室を見に行けない。', 1], ['「1 人 1 回、15 分」と書いた札を、入れる数だけ用意する。', '朝に、札を取りに来る行列ができる。', 0], ['「出る人が先、入る人はあと」。ドアの前に線を 1 本引く。', '出入りはなめらかになっても、教室の広さは変わらない。', 1], ['すいている教室をまわった人に、くじを 1 枚。', 'くじだけが目当てで、すぐに出ていく人もいる。', 0], ['1 つの係が時間を 2 つに分け、もう 1 つの係が先にえらぶ。', '係どうしは納得しても、待つ人はへらない。', 2]]
  ];
  window.AZAKEI_HAKU = { X, PR, ME };   // 点検用
  const OBJ = [ // 困りごとの物（中心 0,0・足もと 90）
    `<path d="M-92 -8 Q-80 -84 0 -88 T92 -8 Q70 -26 46 -8 Q24 -26 0 -8 Q-24 -26 -46 -8 Q-70 -26 -92 -8z" fill="#c4503c"/><path d="M0 -98 V70 q0 20 -18 20 t-18 -18" fill="none" stroke="#5a3a28" stroke-width="8"/>`,
    `<path d="M44 -100 L4 24" stroke="#c9a24b" stroke-width="10"/><path d="M-14 18 l38 12 l4 60 h-92z" fill="#d9b45f"/><path d="M-20 40 l44 14 M-40 88 l16 -40 M-14 90 l10 -36 M8 90 l4 -34" stroke="#a07a2c" stroke-width="5"/>`,
    `<path d="M-20 -88 q46 -6 40 42 q-4 34 -26 50 l-26 -10 q-14 -70 12 -82z" fill="none" stroke="#c4503c" stroke-width="10"/><path d="M-12 -80 l22 74 M10 -84 l-26 70 M-24 -52 h46 M-24 -28 h42" stroke="#f5e6c4" stroke-width="3"/><path d="M-18 6 l-18 82" stroke="#5a3a28" stroke-width="14"/>${C(48, 60, 30, '#f5e6c4')}<path d="M26 40 q22 20 0 42 M70 40 q-22 20 0 42" stroke="#c4503c" stroke-width="4" fill="none"/>`,
    [0, 1, 2, 3].map(i => P(-72 + i * 48, 90, ['#c4503c', '#4f8fb0', '#7a8f5b', '#c98a2e'][i], .74)).join('')];
  const SEAL = m => `<g transform="translate(0 0)"><rect x="-46" y="-46" width="92" height="92" rx="14" fill="#b5432f" transform="rotate(-5)"/><text y="19" font-size="56" fill="#fff" text-anchor="middle" font-weight="800">${ME[m][0]}</text></g>`;
  const nm = () => mem.name.trim() || (mem.m < 0 ? '' : `${ME[mem.m][1]}ふう、${PR[mem.p][3]}`);
  box.innerHTML = `<div class="kz"><div class="kz-ctl">
      <p class="cg-l">学校の困りごと</p><div class="kz-p" role="group" aria-label="学校の困りごと">${PR.map((x, i) => `<button type="button" data-p="${i}"><b>${x[0]}</b><span>${x[1]}</span></button>`).join('')}</div>
      <p class="cg-l">博物館から借りるしかけ</p><div class="kz-m" role="group" aria-label="借りるしかけ">${ME.map((x, i) => `<button type="button" data-m="${i}"><b>${x[0]}</b><span>${x[1]}<small>${x[2]}</small></span></button>`).join('')}</div></div>
    <div class="kz-show"><div class="kz-case"><svg viewBox="0 0 560 330" aria-hidden="true"></svg></div><div class="kz-plate" aria-live="polite"></div>
      <div class="kz-in"><label>仕組みの名前<input type="text" data-name maxlength="20" autocomplete="off" /></label><label>すき間を、どううめる？<textarea data-idea maxlength="60" rows="2" placeholder="例：週がわりで、見守る係をまわす"></textarea></label><p class="kz-btns"><button type="button" class="kz-go" data-img>展示を画像にする</button><button type="button" class="kz-sub" data-next>別の組み合わせを見る</button></p><p class="kz-msg" role="status"></p></div></div></div>`;
  const q = s => box.querySelector(s), inN = q('[data-name]'), inI = q('[data-idea]'); inN.value = mem.name; inI.value = mem.idea;
  const plate = () => { const x = mem.m < 0 ? null : X[mem.p][mem.m];
    q('.kz-plate').innerHTML = x ? `<p class="kz-no">展示 七</p><h3>${esc(nm())}</h3><dl><div><dt>困りごと</dt><dd>${PR[mem.p][1]}。${PR[mem.p][2]}</dd></div><div><dt>しかけ</dt><dd>${x[0]}</dd></div><div class="is-gap"><dt>すき間</dt><dd>${x[1]}</dd></div>${mem.idea.trim() ? `<div class="is-me"><dt>わたしのくふう</dt><dd>${esc(mem.idea.trim())}</dd></div>` : ''}</dl><p class="kz-fit" data-f="${x[2]}"><b>${F[x[2]]}</b>麻経の見立て。ちがうと思ったら、その理由が次のしかけの種です。</p>` : `<p class="kz-no">展示 七</p><h3>（まだ、空）</h3><p>借りるしかけを 1 つえらぶと、ここに説明の札がつきます。</p>`; };
  const paint = () => {
    box.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.p === mem.p))); box.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.m === mem.m)));
    q('.kz-case svg').innerHTML = `<defs><linearGradient id="kzL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".8"/><stop offset="1" stop-color="#ffe9b0" stop-opacity=".1"/></linearGradient></defs><path d="M250 0 h60 L470 280 H90z" fill="url(#kzL)"/><rect x="60" y="280" width="440" height="50" fill="#5a3a28"/><rect x="60" y="272" width="440" height="12" fill="#c9a24b"/><ellipse cx="280" cy="272" rx="190" ry="9" fill="#2a1c10" opacity=".45"/><g transform="translate(${mem.m < 0 ? 280 : 200} 182)">${OBJ[mem.p]}</g>${mem.m < 0 ? '' : `<g class="kz-pop" transform="translate(380 198)">${SEAL(mem.m)}</g>`}<rect x="82" y="30" width="396" height="243" fill="#dff1f4" opacity=".1"/><path d="M82 273 V30 H478 V273" fill="none" stroke="#f5e6c4" stroke-width="3" opacity=".7"/><path d="M104 240 L176 46 M128 240 L178 106" stroke="#fff" stroke-width="6" opacity=".2"/>`;
    inN.placeholder = nm() || '借りるしかけを、先にえらぶ'; q('[data-img]').disabled = mem.m < 0; plate(); };
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; q('.kz-msg').textContent = '';
    if (b.dataset.p) mem.p = +b.dataset.p; else if (b.dataset.m) mem.m = +b.dataset.m;
    else if ('next' in b.dataset) { const n = (mem.p * 6 + Math.max(mem.m, -1) + 7) % 24; mem.p = n / 6 | 0; mem.m = n % 6; }
    else if ('img' in b.dataset) return image(); else return; save(); paint(); });
  inN.addEventListener('input', () => { mem.name = inN.value.slice(0, 20); save(); plate(); }); inI.addEventListener('input', () => { mem.idea = inI.value.slice(0, 60); save(); plate(); });
  const image = async () => { const x = X[mem.p][mem.m]; if (document.fonts && document.fonts.load) try { await document.fonts.load('800 60px "Shippori Mincho"', nm()); } catch (e) {}
    const c = document.createElement('canvas'); c.width = 1200; c.height = 1500; const g = c.getContext('2d'), M = '"Shippori Mincho", serif', S = '"Hiragino Sans", "Yu Gothic", "Noto Sans JP", sans-serif';
    g.fillStyle = '#102b2a'; g.fillRect(0, 0, 1200, 1500); g.strokeStyle = '#c9a24b'; g.lineWidth = 6; g.strokeRect(36, 36, 1128, 1428);
    const svg = q('.kz-case svg').outerHTML.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="660" font-family="serif" '), im = new Image(); await new Promise(r => { im.onload = im.onerror = r; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }); if (im.naturalWidth) g.drawImage(im, 40, 40, 1120, 660);
    g.fillStyle = '#f5e6c4'; g.fillRect(90, 700, 1020, 690); g.fillStyle = '#2a1c10';
    const text = (s, x0, y, w, lh, max) => { let l = '', n = 1; for (const ch of s) { if (g.measureText(l + ch).width > w && !'。、」'.includes(ch)) { g.fillText(l, x0, y); y += lh; l = ''; if (++n > max) break; } l += ch; } g.fillText(l, x0, y); return y + lh; };
    let fs = 62; do { g.font = `800 ${fs}px ${M}`; fs -= 2; } while (g.measureText(nm()).width > 920 && fs > 34); g.fillText(nm(), 140, 800);
    let y = 880; for (const [t, s] of [['困りごと', PR[mem.p][1]], ['しかけ', x[0]], ['すき間', x[1]], ...(mem.idea.trim() ? [['くふう', mem.idea.trim()]] : [])]) { g.font = `800 28px ${S}`; g.fillStyle = '#9c3524'; g.fillText(t, 140, y); g.font = `500 32px ${S}`; g.fillStyle = '#2a1c10'; y = text(s, 290, y, 760, 48, 3) + 20; }
    g.font = `500 26px ${S}`; g.fillStyle = '#f5e6c4'; g.fillText('麻経 AZAKEI「夜の、仕組み博物館」  azakeiten.github.io', 90, 1436);
    c.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'azakei-tenji.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); q('.kz-msg').textContent = '画像を保存しました。'; }); };
  paint();
})();
