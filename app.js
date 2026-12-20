/* 核心：工具、圖示、首頁、俗諺與挑戰 */
var $ = function (s, r) { return (r || document).querySelector(s); };
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function findP(id) { return PROVERBS.filter(function (p) { return p.id === id; })[0]; }
function findH(id) { return HERBS.filter(function (h) { return h.id === id; })[0]; }
function toast(msg) { var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 1800); }
var WD = ['日', '一', '二', '三', '四', '五', '六'];
function fmtDate(d) { return d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日 週' + WD[d.getDay()]; }

/* 藥材圖示：只畫有把握的造形，其餘以文字標籤呈現 */
function icon(h) {
  var s = '<svg class="ico" viewBox="0 0 80 80" role="img" aria-label="' + esc(h.name) + '示意圖">';
  if (h.name === '枸杞') {
    s += '<g transform="rotate(-28 40 40)"><ellipse cx="30" cy="42" rx="8" ry="20" fill="#d9372a"/><ellipse cx="30" cy="36" rx="2.5" ry="9" fill="#f08a76" opacity=".6"/><rect x="29" y="18" width="2" height="5" fill="#527653"/></g><g transform="rotate(18 40 40)"><ellipse cx="52" cy="40" rx="8" ry="19" fill="#e85b45"/><ellipse cx="52" cy="34" rx="2.5" ry="8" fill="#f6a090" opacity=".6"/><rect x="51" y="18" width="2" height="5" fill="#527653"/></g>';
  } else if (h.name === '紅棗') {
    s += '<ellipse cx="40" cy="44" rx="22" ry="27" fill="#a8412c" transform="rotate(18 40 44)"/><path d="M28 30q8 6 4 18M44 26q8 10 2 24M36 58q6-4 10-14" stroke="#7a2b1c" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M44 17q4-6 9-6" stroke="#4a3426" stroke-width="3" fill="none" stroke-linecap="round"/>';
  } else if (h.name === '菊花') {
    for (var i = 0; i < 16; i++) s += '<ellipse cx="40" cy="19" rx="4.5" ry="15" fill="' + (i % 2 ? '#f6efe0' : '#fffaf0') + '" stroke="#c9b27a" stroke-width="1" transform="rotate(' + (i * 22.5) + ' 40 40)"/>';
    s += '<circle cx="40" cy="40" r="9" fill="#eab94d" stroke="#b98a1f" stroke-width="1.5"/>';
  } else if (h.name === '蓮子') {
    s += '<ellipse cx="40" cy="42" rx="18" ry="24" fill="#efe0bd" stroke="#b79b62" stroke-width="2"/><ellipse cx="40" cy="42" rx="18" ry="24" fill="none"/><path d="M40 18v-5" stroke="#8a6a3d" stroke-width="3" stroke-linecap="round"/><path d="M33 40q7 8 14 0" stroke="#c9b27a" stroke-width="2" fill="none"/>';
  } else if (h.name === '艾草') {
    s += '<path d="M40 74V12" stroke="#527653" stroke-width="3"/>';
    [20, 34, 48, 62].forEach(function (y, k) {
      s += '<path d="M40 ' + y + 'l-' + (22 - k * 2) + ' -10 l8 8 l-10 2 l10 6z" fill="#6f927a"/><path d="M40 ' + y + 'l' + (22 - k * 2) + ' -10 l-8 8 l10 2 l-10 6z" fill="#527653"/>';
    });
  } else { return ''; }
  return s + '</svg>';
}

/* 首頁 */
var homeDate = new Date(); homeDate.setHours(12, 0, 0, 0);
function sameDay(a, b) { return Store.dstr(a) === Store.dstr(b); }
var IC = {
  home: '<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
  book: '<path d="M2 4h7a3 3 0 013 3v13a2 2 0 00-2-2H2zM22 4h-7a3 3 0 00-3 3v13a2 2 0 012-2h8z"/>',
  leaf: '<path d="M5 19C5 10 11 5 20 5c0 9-5 15-14 15M5 19c3-5 6-8 10-10"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
  heart: '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.8-8 11-8 11z"/>'
};
function svg(n, cls) { return '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>'; }
function heart(type, id) {
  var on = Store.isFav(type, id);
  return '<button class="heart' + (on ? ' on' : '') + '" data-act="fav' + (type === 'p' ? 'P' : 'H') + '" data-id="' + id + '" aria-pressed="' + on + '" aria-label="' + (on ? '取消收藏' : '收藏') + '">' + svg('heart') + '<span>' + (on ? '已收藏' : '收藏') + '</span></button>';
}
function renderHome() {
  var today = new Date(); today.setHours(12, 0, 0, 0);
  var p = Store.dailyProverb(homeDate), hb = Store.dailyHerb(today), isToday = sameDay(homeDate, today);
  return '<div class="page wrap home">' +
    '<section class="hero"><div class="kick"><span>臺語俗諺</span><i>×</i><span>中藥材識讀</span></div><h1>臺味藥知道</h1>' +
    '<p class="tagline">從傳統出發，品味臺灣生活。</p>' +
    '<div class="heroact"><button class="btn y" data-act="goChallenge">開始臺語俗諺挑戰　→</button><button class="btn line" data-act="goHerbs">進入中藥材識讀</button></div></section>' +
    '<section class="cards"><article class="dcard prov" aria-label="每日一句 臺語俗諺"><header><span class="ttl">' + svg('book') + '每日一句　臺語俗諺</span><span class="badge">' + (isToday ? '今日' : '往日') + '</span>' + heart('p', p.id) + '</header>' +
    '<div class="dt">' + fmtDate(homeDate) + '</div><h2>' + esc(p.text) + '</h2><div class="tl">' + esc(p.tl) + '</div>' +
    '<p><b>中文解釋：</b>' + esc(p.meaning) + '</p><p><b>文化意涵：</b>' + esc(p.culture) + '</p>' +
    '<footer><button class="btn dk small" data-act="dayPrev">前一天</button>' +
    '<button class="btn dk small" data-act="dayNext"' + (isToday ? ' disabled style="opacity:.4;pointer-events:none"' : '') + '>後一天</button>' +
    (isToday ? '' : '<button class="btn dk small" data-act="dayToday">回到今日</button>') + '</footer></article>' +
    '<article class="dcard hb" aria-label="每日一味 中藥材"><header><span class="ttl">' + svg('leaf') + '每日一味　中藥材</span>' + heart('h', hb.id) + '</header>' +
    '<h2>' + esc(hb.name) + '<span class="badge">' + esc(hb.cat) + '</span></h2><div class="tl">臺語：' + esc(hb.tw) + '</div>' +
    '<p>' + esc(hb.use) + '</p>' +
    '<footer><button class="btn y small" data-act="openHerb" data-id="' + hb.id + '">到中藥材識讀看完整資料</button></footer></article></section>' +
    '<section class="about"><p class="lede">臺灣的傳統文化，蘊藏在日常生活的點滴之中。從長輩口中代代相傳的臺語俗諺，到傳統生活中常見的中藥材，都承載著過去人們累積的生活經驗與智慧。</p>' +
    '<p>「臺味藥知道」以臺灣傳統生活文化為出發點，結合臺語俗諺與中藥知識，帶領使用者認識俗諺背後的語言趣味與文化意涵，並進一步探索中藥材的名稱、來源及相關知識。希望透過輕鬆有趣的方式，讓這些流傳至今的傳統智慧不只留存在記憶中，也能以新的形式融入現代生活，讓更多人重新認識屬於臺灣的文化與生活風貌。</p></section>' +
    '<footer class="foot">中藥材內容僅供文化及一般知識參考，不提供疾病診斷、治療保證或個人用藥建議。</footer></div>';
}

/* 俗諺頁 */
var ptab = 'read';
function renderProverbs() {
  var tabs = '<div class="tabs" role="tablist"><button class="tab" role="tab" aria-selected="' + (ptab === 'read') + '" data-act="ptab" data-id="read">俗諺內容</button>' +
    '<button class="tab" role="tab" aria-selected="' + (ptab === 'quiz') + '" data-act="ptab" data-id="quiz">俗諺挑戰</button></div>';
  if (ptab === 'quiz') return '<div class="page wrap">' + tabs + renderQuiz() + '</div>';
  return '<div class="page wrap">' + tabs + '<div class="plist">' + PROVERBS.map(function (p, i) {
    var on = Store.isFav('p', p.id);
    return '<article class="note-card"><span class="no">' + ('0' + (i + 1)).slice(-2) + '</span>' +
      '<button class="fav ' + (on ? 'on' : '') + '" data-act="favP" data-id="' + p.id + '" aria-pressed="' + on + '" aria-label="' + (on ? '取消收藏' : '收藏') + '">' + (on ? '藏' : '收') + '</button>' +
      '<h3>' + esc(p.text) + '</h3><div class="tl">' + esc(p.tl) + '</div>' +
      '<dl><dt>中文解釋</dt><dd>' + esc(p.meaning) + '</dd><dt>文化意涵</dt><dd>' + esc(p.culture) + '</dd></dl></article>';
  }).join('') + '</div></div>';
}

/* 挑戰 */
var quiz = { state: 'intro', qs: [], i: 0, res: [], picked: null, rec: null, lvUp: null };
function makeQ(p, t) {
  var others = shuffle(PROVERBS.filter(function (x) { return x.id !== p.id; })).slice(0, 3), q = { p: p, t: t };
  if (t === 'a') { q.prompt = '「' + p.text + '」是什麼意思？'; q.sub = p.tl; q.opts = [p.gist].concat(others.map(function (o) { return o.gist; })); q.ans = p.gist; }
  else if (t === 'b') { q.prompt = '哪一則俗諺的意思是：' + p.gist + '？'; q.opts = [p.text].concat(others.map(function (o) { return o.text; })); q.ans = p.text; }
  else if (t === 'c') { q.prompt = '補完俗諺：「' + p.parts[0] + '……」'; q.opts = [p.parts[1]].concat(others.map(function (o) { return o.parts[1]; })); q.ans = p.parts[1]; }
  else { q.prompt = '「' + p.text + '」的臺羅是？'; q.opts = [p.tl].concat(others.map(function (o) { return o.tl; })); q.ans = p.tl; }
  q.opts = shuffle(q.opts); return q;
}
function startQuiz() {
  var types = ['a', 'b', 'c', 'd'];
  quiz = { state: 'play', i: 0, res: [], picked: null, rec: null, lvUp: null,
    qs: shuffle(PROVERBS).slice(0, 10).map(function (p) { return makeQ(p, types[Math.floor(Math.random() * 4)]); }) };
}
function renderQuiz() {
  if (quiz.state === 'intro') return '<div class="sheet intro"><h2>臺語俗諺挑戰</h2><ul class="rules"><li>每次 10 題，從題庫隨機抽取</li><li>答對一題得 10 XP</li><li>答錯不扣 XP</li><li>結果會記錄在個人中心</li></ul><p class="lvline" style="margin:0 0 18px">目前 Lv.' + Store.level().cur.lv + ' ' + Store.level().cur.name + '，累積 ' + Store.xp() + ' XP' + (Store.level().next ? '，距離 Lv.' + Store.level().next.lv + ' ' + Store.level().next.name + '（' + Store.level().next.xp + ' XP）還差 ' + Store.level().need + ' XP' : '') + '</p><button class="btn" data-act="startQuiz">開始挑戰</button></div>';
  if (quiz.state === 'done') {
    var r = quiz.rec, pass = r.correct >= 6;
    return '<div class="sheet result"><div class="qmeta"><span>挑戰完成</span></div><div class="stampbox"><span class="stamp lg drop">' + (pass ? '通關' : '再來') + '</span></div>' +
      '<div class="score">' + r.correct + ' / 10</div><p>答對 ' + r.correct + ' 題，獲得 <b>' + r.xp + ' XP</b></p>' +
      (quiz.lvUp ? '<p style="margin-top:8px"><b style="color:var(--red-d)">升為 Lv.' + quiz.lvUp.lv + ' ' + quiz.lvUp.name + '</b></p>' : '') +
      '<p class="lvline">目前 Lv.' + Store.level().cur.lv + ' ' + Store.level().cur.name + '，累積 ' + Store.xp() + ' XP' + (Store.level().next ? '，距離 Lv.' + Store.level().next.lv + ' ' + Store.level().next.name + '（' + Store.level().next.xp + ' XP）還差 ' + Store.level().need + ' XP' : '') + '</p>' +
      '<div class="acct" style="justify-content:center;margin-top:20px"><button class="btn" data-act="startQuiz">再挑戰一次</button><button class="btn ghost" data-act="goMe">個人中心</button></div></div>';
  }
  var q = quiz.qs[quiz.i], done = quiz.picked !== null, L = ['1', '2', '3', '4'];
  var prog = quiz.qs.map(function (_, k) { return '<i class="' + (k < quiz.res.length ? (quiz.res[k] ? 'ok' : 'bad') : (k === quiz.i ? 'cur' : '')) + '"></i>'; }).join('');
  var html = '<div class="sheet"><div class="qmeta"><span>第 ' + (quiz.i + 1) + ' / 10 題</span><span>答對 ' + quiz.res.filter(Boolean).length + ' 題</span></div><div class="prog" aria-hidden="true">' + prog + '</div>' +
    '<div class="q">' + esc(q.prompt) + '</div>' + (q.sub ? '<div class="tl">' + esc(q.sub) + '</div>' : '') + '<div class="opts">';
  q.opts.forEach(function (o, k) {
    var cls = '';
    if (done) { if (o === q.ans) cls = 'right'; else if (k === quiz.picked) cls = 'wrong'; }
    html += '<button class="opt ' + cls + '" data-act="pick" data-id="' + k + '"' + (done ? ' disabled' : '') + '><b>' + L[k] + '</b><span>' + esc(o) + '</span></button>';
  });
  html += '</div>';
  if (done) {
    var ok = q.opts[quiz.picked] === q.ans;
    html += '<div class="fb ' + (ok ? '' : 'bad') + '"><strong>' + (ok ? '答對了，+10 XP' : '答錯了，正確答案是「' + esc(q.ans) + '」') + '</strong><p style="margin-top:6px"><b>' + esc(q.p.text) + '</b>：' + esc(q.p.meaning) + '</p></div>' +
      '<div style="margin-top:16px;text-align:right"><button class="btn" data-act="nextQ">' + (quiz.i === 9 ? '看結果' : '下一題') + '</button></div>';
  }
  return html + '</div>';
}
function pickAns(k) {
  if (quiz.picked !== null) return;
  var q = quiz.qs[quiz.i]; quiz.picked = k; quiz.res.push(q.opts[k] === q.ans);
}
function nextQ() {
  if (quiz.i < 9) { quiz.i++; quiz.picked = null; return; }
  var before = Store.level().cur.lv, correct = quiz.res.filter(Boolean).length;
  quiz.rec = Store.addRecord(correct); var after = Store.level().cur;
  quiz.lvUp = after.lv > before ? after : null; quiz.state = 'done';
}
