/* ================================================================
   course.js — マイページ：学びのコース（あそび場と経済ラボの遊びを、テーマごとに 5 つずつつなぐ）
   ・11 のコース（いちばん上は、麻経の軸の「仕組みをつくるコース」）。遊びの記録（trophy.js と同じキー）があるか、ためした印（azakei_play_tried / azakei_lab_tried）があれば、その駅に印がつく
   ・5 つそろうと「修了」のハンコ。次に遊ぶとよい駅への近道つき
   ・記録はこのブラウザの中だけ（localStorage を読むだけで、書きかえない）。見た目は course.css
   ================================================================ */
(function () {
  // マイページは [data-course]（路線図つきの全部）、トップは [data-course-mini]（コンパクトな帯）
  const box = document.querySelector('[data-course]'), mini = document.querySelector('[data-course-mini]');
  if (!box && !mini) return;
  const ver = (document.currentScript && document.currentScript.src.split('v=')[1]) || '1';
  if (!document.querySelector('link[href^="course.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'course.css?v=' + ver; document.head.appendChild(l); }
  // [棚, id, 印, 名前, 記録のキー, ページ]
  const S = {
    shop: ['lab', 'shop', '店', '文化祭でお店をひらこう', 'azakei_shop_best', 'sim.html#shop'],
    kibo: ['lab', 'kibo', '規', 'どの工場でつくる？', 'azakei_kibo', 'sim.html#kibo'],
    danryoku: ['lab', 'danryoku', '弾', '値上げしたら、売上は？', 'azakei_danryoku', 'sim.html#danryoku'],
    nesage: ['lab', 'nesage', '策', 'となりのお店と値下げ競争', 'azakei_nesage_best', 'sim.html#nesage'],
    cf: ['lab', 'cf', '募', 'クラウドファンディング', 'azakei_cf', 'sim.html#cf'],
    nefuda: ['play', 'nefuda', '札', '値札のマジック', 'azakei_nefuda', 'quiz.html#nefuda'],
    sara: ['play', 'sara', '皿', '何皿で、ごちそうさま？', 'azakei_sara', 'quiz.html#sara'],
    kikai: ['play', 'kikai', '択', 'えらばなかった道のねだん', 'azakei_kikai', 'quiz.html#kikai'],
    atobarai: ['play', 'atobarai', '払', 'ゲーム機、どう払う？', 'azakei_atobarai', 'quiz.html#atobarai'],
    sagi: ['play', 'sagi', '守', 'そのメッセージ、あやしい？', 'azakei_sagi', 'quiz.html#sagi'],
    meguri: ['lab', 'meguri', '巡', 'お金のめぐり', 'azakei_meguri_best', 'sim.html#meguri'],
    budget: ['lab', 'budget', '予', '国の予算を 100 円にすると', 'azakei_budget_best', 'sim.html#budget'],
    koen: ['play', 'koen', '園', 'みんなの公園', 'azakei_koen', 'quiz.html#koen'],
    kawa: ['play', 'kawa', '川', '川上の工場', 'azakei_kawa', 'quiz.html#kawa'],
    incen: ['play', 'incen', '誘', 'ルールで、みんなは動く？', 'azakei_incen', 'quiz.html#incen'],
    market: ['lab', 'market', '値', '値段の決まり方', 'azakei_market_best', 'sim.html#market'],
    seri: ['lab', 'seri', '競', 'せりの会場', 'azakei_seri_best', 'sim.html#seri'],
    infl: ['lab', 'infl', '昇', 'インフレのタイムマシン', 'azakei_infl_best', 'sim.html#infl'],
    fx: ['lab', 'fx', '為', '円高・円安の両替所', 'azakei_fx_best', 'sim.html#fx'],
    ginko: ['lab', 'ginko', '銀', '銀行のふしぎ', 'azakei_bank_best', 'sim.html#ginko'],
    okozukai: ['lab', 'okozukai', '遣', 'おこづかいチャレンジ', 'azakei_ozk_master', 'sim.html#okozukai'],
    kyuyo: ['play', 'kyuyo', '給', 'はじめての給料明細', 'azakei_kyuyo', 'quiz.html#kyuyo'],
    zeidan: ['play', 'zeidan', '段', '税の階段', 'azakei_zeidan_best', 'quiz.html#zeidan'],
    hoken: ['lab', 'hoken', '備', 'みんなで備える箱', 'azakei_hoken', 'sim.html#hoken'],
    nenkin: ['play', 'nenkin', '支', '胴上げから肩車へ', 'azakei_nenkin_best', 'quiz.html#nenkin'],
    robot: ['lab', 'robot', '機', 'ロボットがやってきた工場', 'azakei_robot', 'sim.html#robot'],
    butsuryu: ['lab', 'butsuryu', '配', '荷物はふえる、運転手はへる', 'azakei_butsuryu', 'sim.html#butsuryu'],
    saimu: ['lab', 'saimu', '債', 'まちの借金 10 年', 'azakei_saimu', 'sim.html#saimu'],
    ike: ['lab', 'ike', '池', 'みんなの池', 'azakei_ike_best', 'sim.html#ike'],
    choco: ['play', 'choco', '豆', '100 円のチョコ、だれがいくら？', 'azakei_choco', 'quiz.html#choco'],
    cooling: ['play', 'cooling', '契', 'その契約、やめられる？', 'azakei_cooling', 'quiz.html#cooling'],
    hitori: ['play', 'hitori', '住', 'はじめての一人暮らし 1 か月', 'azakei_hitori', 'quiz.html#hitori'],
    subsc: ['play', 'subsc', '月', 'サブスクと買い切り', 'azakei_subsc', 'quiz.html#subsc'],
    tsumitate: ['lab', 'tsumitate', '積', 'つみたてか、タイミングか', 'azakei_tsumitate', 'sim.html#tsumitate'],
    loan: ['play', 'loan', '家', '固定か、変動か', 'azakei_loan', 'quiz.html#loan'],
    shift: ['play', 'shift', '動', 'そのニュースで、グラフはどう動く？', 'azakei_shift', 'quiz.html#shift'],
    gdp: ['play', 'gdp', '産', 'それ、GDP に入る？', 'azakei_gdp', 'quiz.html#gdp'],
    kago: ['lab', 'kago', '籠', 'わたしの物価のものさし', 'azakei_kago', 'sim.html#kago'],
    kisei: ['lab', 'kisei', '規', '値段を決めてしまうと？', 'azakei_kisei', 'sim.html#kisei'],
    gini: ['lab', 'gini', '均', '100 人の村の、お金の分け方', 'azakei_gini', 'sim.html#gini'],
    kokoro: ['play', 'kokoro', '心', '心のくせ実験室', 'azakei_kokoro', 'quiz.html#kokoro'],
    wakeru: ['play', 'wakeru', '分', '1,000 円、どう分ける？', 'azakei_wakeru', 'quiz.html#wakeru'],
    shiire: ['play', 'shiire', '仕', 'おにぎり、何個仕入れる？', 'azakei_shiire', 'quiz.html#shiire'],
    tenbin: ['lab', 'tenbin', '簿', 'お店のバランスシート', 'azakei_tenbin', 'sim.html#tenbin'],
    zeibako: ['play', 'zeibako', '箱', 'その税金、どの箱？', 'azakei_zeibako', 'quiz.html#zeibako'],
    denki: ['lab', 'denki', '電', '町の電気をどうつくる？', 'azakei_denki', 'sim.html#denki'],
    waku: ['lab', 'waku', '枠', 'CO2 の枠を売り買いする', 'azakei_waku', 'sim.html#waku'],
    jutai: ['lab', 'jutai', '渋', '朝の道路、どうすいてもらう？', 'azakei_jutai', 'sim.html#jutai'],
    suido: ['lab', 'suido', '水', '人がへる町の水道代', 'azakei_suido', 'sim.html#suido'],
    kobai: ['lab', 'kobai', '購', '購買のパン、どう売る？', 'azakei_kobai', 'sim.html#kobai'],
    gyoretsu: ['lab', 'gyoretsu', '列', '文化祭の行列、どうさばく？', 'azakei_gyoretsu', 'sim.html#gyoretsu'],
    kasa: ['lab', 'kasa', '傘', '貸し傘、なぜ消える？', 'azakei_kasa', 'sim.html#kasa'],
    iinkai: ['lab', 'iinkai', '委', '委員会決め、正直に書くと損をする？', 'azakei_iinkai', 'sim.html#iinkai'],
    jitensha: ['lab', 'jitensha', '輪', 'シェアサイクル、なぜ坂の上に自転車がない？', 'azakei_jitensha', 'sim.html#jitensha'],
    sukima: ['play', 'sukima', '隙', 'そのルール、すき間はどこ？', 'azakei_sukima', 'quiz.html#sukima'],
    tsuuka: ['lab', 'tsuuka', '券', 'お祭りの券の工房', 'azakei_tsuuka', 'sim.html#tsuuka'],
    koubou: ['lab', 'koubou', '創', '仕組みをつくる工房', 'azakei_village', 'sim.html#koubou'],
    esg: ['play', 'esg', '応', 'どの会社を応援する？', 'azakei_esg', 'quiz.html#esg']
  };
  // [印, コース名, ひとこと, 色, 駅の順, 修了したときのお札マンのひとこと（labtalk.js の course_* と同じ文。声は voice/vv）]
  const C = [
    ['創', '仕組みをつくるコース', '券のルール、村の税、みんなの池、朝の道路、購買の売り方、文化祭の行列、学校の貸し傘、坂の町のシェアサイクル、委員会の決め方、きまりのすき間。遊ぶ側から、ルールをつくる側へ。', '#b5322a', ['tsuuka', 'koubou', 'ike', 'jutai', 'kobai', 'gyoretsu', 'kasa', 'jitensha', 'iinkai', 'sukima'], '仕組みをつくるコース、修了！ ルールを 1 つ変えると、人の動きが変わる。それを考えるのが、麻経のいちばん大事なところなんだ。'],
    ['店', 'お店をひらくコース', '値段・費用・ライバル・お金の集め方。お店の社長になったつもりで。', '#c8642c', ['shop', 'kibo', 'danryoku', 'nesage', 'cf'], 'お店をひらくコース、修了！ 値段も費用もライバルも、社長の目で見られるようになったね。'],
    ['買', 'かしこい買い物コース', '値札のしかけ、止めどき、見えないねだん、後払い、あやしい話。', '#2f7a6a', ['nefuda', 'sara', 'kikai', 'atobarai', 'sagi'], 'かしこい買い物コース、修了！ 値札のしかけにも、うまい話にも、もうだまされないね。'],
    ['社', '社会のしくみコース', 'お金のめぐり、国の予算、みんなのもの、ルールと人の動き。', '#5a4fb0', ['meguri', 'budget', 'koen', 'kawa', 'incen'], '社会のしくみコース、修了！ お金とルールで町がどう動くか、見えてきたね。'],
    ['市', 'お金と市場コース', '値段が決まるしくみ、せり、物価、為替、そして銀行。', '#a8432f', ['market', 'seri', 'infl', 'fx', 'ginko'], 'お金と市場コース、修了！ 値段の決まり方から銀行まで、市場のことならまかせてね。'],
    ['暮', '暮らしとお金コース', 'おこづかい、給料と税金、みんなで備える保険、そして年金。', '#3f6fa0', ['okozukai', 'kyuyo', 'zeidan', 'hoken', 'nenkin'], '暮らしとお金コース、修了！ おこづかいから年金まで、一生のお金の地図ができたね。'],
    ['未', 'これからの社会コース', '機械と仕事、人手不足、国の借金、みんなの資源、世界とのつながり。', '#2f6b5a', ['robot', 'butsuryu', 'saimu', 'ike', 'choco'], 'これからの社会コース、修了！ 人手不足も、国の借金も、世界とのつながりも、自分ごととして考えられるね。'],
    ['十', '18 歳からのくらしコース', '契約、一人暮らしの家計、サブスク、つみたて、住宅ローン。大人になったら出会うお金。', '#b0562a', ['cooling', 'hitori', 'subsc', 'tsumitate', 'loan'], '18 歳からのくらしコース、修了！ 契約も家計も投資も、自分で考えて選べるね。'],
    ['新', 'ニュースが読めるコース', '需要と供給、GDP、物価、値段のルール、格差。ニュースに出てくる数字の意味がわかる。', '#1f5f8a', ['shift', 'gdp', 'kago', 'kisei', 'gini'], 'ニュースが読めるコース、修了！ 物価も GDP も格差も、数字の意味がわかるようになったね。'],
    ['考', '数字と心で考えるコース', '心のくせ、公平さ、確率で決める仕入れ、会社の表、税の種類。', '#7b4f9a', ['kokoro', 'wakeru', 'shiire', 'tenbin', 'zeibako'], '数字と心で考えるコース、修了！ 気持ちと数字の両方で、落ち着いて決められるね。'],
    ['地', 'まちと地球の課題コース', '電気の組み合わせ、CO2 の枠、道路の混雑、人がへる町の水道、会社の応援。', '#2f7a72', ['denki', 'waku', 'jutai', 'suido', 'esg'], 'まちと地球の課題コース、修了！ 電気も道路も水道も、みんなで分けあう方法が見えたね。']
  ];
  // 新しく足したコース（名前の横に「新しいコース」の札）
  const NEWC = ['仕組みをつくるコース'];
  const ALL = 'ぜんぶのコースを修了！ 町のお金のことなら、もうなんでも話せるね。';
  const arr = k => { try { const v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const tried = { play: arr('azakei_play_tried'), lab: arr('azakei_lab_tried') };
  const has = k => { try { return localStorage.getItem(k) !== null; } catch (e) { return false; } };
  const done = id => { const s = S[id]; return has(s[4]) || tried[s[0]].includes('#' + s[1]); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const res = C.map(c => ({ c, d: c[4].map(done) }));
  const full = res.filter(r => r.d.every(Boolean)).length;
  // トップの帯：コースごとに、印・名前・進み具合だけ
  if (mini) {
    mini.innerHTML = `<div class="csm-head"><p class="csm-h"><span aria-hidden="true">路</span>学びのコース</p><p class="csm-s">5 つの遊びをつないだ ${C.length} つのコース。${full ? `${full} コース修了しています。` : '遊ぶと駅に印がつきます。'}</p><a class="csm-all" href="mypage.html#course">コースを見る →</a></div>
      <ul class="csm-list">${res.map(({ c, d }, ci) => { const n = d.filter(Boolean).length; return `<li style="--c:${c[3]};--ci:${ci}"><a href="mypage.html#course"><span class="csm-seal" aria-hidden="true">${c[0]}</span><b>${c[1]}${NEWC.includes(c[1]) ? '<em class="csm-new">新</em>' : ''}</b><span class="csm-dots" aria-label="${n} / 5">${d.map(x => `<i class="${x ? 'is-on' : ''}"></i>`).join('')}</span>${n === d.length ? '<em>修了</em>' : ''}</a></li>`; }).join('')}</ul>`;
  }
  if (!box) return;
  const talk = text => `<div class="cs-talk"><span class="cs-face" aria-hidden="true">札</span><p>${esc(text)}</p><button type="button" class="cs-say" data-say="${esc(text)}">声で聞く</button></div>`;
  box.addEventListener('click', async e => {
    const b = e.target.closest('[data-say]'); if (!b) return;
    const go = () => window.AZAKEI_TALK && window.AZAKEI_TALK.say;
    if (!go()) { b.textContent = '声を出せませんでした'; return; }
    b.textContent = '再生中…'; b.classList.add('is-on');
    try { await window.AZAKEI_TALK.say(b.dataset.say); b.textContent = 'もう一度聞く'; } catch (er) { b.textContent = '声を出せませんでした'; }
    b.classList.remove('is-on');
  });
  box.innerHTML =`<div class="cs-head"><div><h2 class="cs-h">学びのコース</h2><p class="cs-s">あそび場と経済ラボの遊びを、テーマごとに 5 つずつつなぎました。遊ぶと駅に印がつき、5 つそろうと修了のハンコ。どのコースから始めてもだいじょうぶです。</p></div>
      <div class="cs-total"><b>${full}</b><small>/ ${C.length} コース修了</small></div></div>
    <div class="cs-list">${res.map(({ c, d }, ci) => {
      const n = d.filter(Boolean).length, all = n === d.length, next = c[4].find((id, k) => !d[k]);
      return `<article class="cs-c${all ? ' is-full' : ''}" style="--c:${c[3]};--ci:${ci}">
        <div class="cs-top"><span class="cs-seal" aria-hidden="true">${c[0]}</span><div><h3>${c[1]}${NEWC.includes(c[1]) ? '<em class="cs-new">新しいコース</em>' : ''}</h3><p>${c[2]}</p></div><span class="cs-n">${n} / ${d.length}</span></div>
        <ol class="cs-line" style="--p:${(n / d.length * 100).toFixed(0)}">${c[4].map((id, k) => `<li class="${d[k] ? 'is-on' : ''}${id === next ? ' is-next' : ''}" style="--k:${k}"><a href="${S[id][5]}"><span aria-hidden="true">${S[id][2]}</span><small>${esc(S[id][3])}</small></a></li>`).join('')}</ol>
        <p class="cs-go">${all ? '<span class="cs-done">修了</span>このコースは、ぜんぶ遊びました。' : `<a href="${S[next][5]}">次は「${esc(S[next][3])}」 →</a>`}</p>
        ${all ? talk(c[5]) + '<span class="cs-stamp" aria-hidden="true">修了</span>' : ''}
      </article>`;
    }).join('')}</div>
    ${full === C.length ? `<div class="cs-allfin"><span class="cs-medal" aria-hidden="true">極</span><div><b>全コース修了</b>${talk(ALL)}</div></div>` : ''}
    <p class="cs-note">印は、自己ベストなどの記録があるか、遊びのボタンを押したときにつきます。記録はこのブラウザの中だけにあります。</p>`;
})();
