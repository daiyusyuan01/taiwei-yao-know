/* 本草、個人中心、登入、路由 */
var hq = '', hcat = '', openH = {};
var CATS = ['補虛藥', '解表藥', '清熱藥', '理氣藥', '利水滲濕藥', '活血化瘀藥', '溫裏藥', '安神藥', '收澀藥', '止血藥', '其他常見中藥材'];
var CATNOTE = { '補虛藥': '傳統上歸為補益類', '解表藥': '傳統上歸為發散解表類', '清熱藥': '傳統上歸為清熱類', '理氣藥': '傳統上歸為調理氣機類', '利水滲濕藥': '傳統上歸為利水滲濕類', '活血化瘀藥': '傳統上歸為活血類', '溫裏藥': '傳統上歸為溫裏類', '安神藥': '傳統上歸為安神類', '收澀藥': '傳統上歸為收斂固澀類', '止血藥': '傳統上歸為止血類', '其他常見中藥材': '不在傳統功效分類內的常見項目' };
function norm(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\s\-·ⁿ]/g, '').toLowerCase(); }
function herbMatch(h, q) {
  if (!q) return true; var n = norm(q);
  return [h.name, h.tw].concat(h.alias).some(function (x) { return norm(x).indexOf(n) > -1; });
}
function renderHerbs() { return herbsPage(); }
function renderHerbList() {
  var box = $('#hlist'); if (!box) return;
  var cb = $('#hcats');
  if (cb) cb.innerHTML = '<button class="chip' + (hcat ? '' : ' act') + '" data-act="cat" data-id="">全部</button>' +
    CATS.filter(function (c) { return HERBS.some(function (h) { return h.cat === c; }); }).map(function (c) { return '<button class="chip' + (hcat === c ? ' act' : '') + '" data-act="cat" data-id="' + c + '">' + c + '</button>'; }).join('');
  var list = HERBS.filter(function (h) { return herbMatch(h, hq) && (!hcat || h.cat === hcat); });
  var out = '<div class="count">' + (hq || hcat ? '符合 ' + list.length + ' 種，共收錄 ' + HERBS.length + ' 種' : '目前收錄 ' + HERBS.length + ' 種常見中藥材') + '</div>';
  if (!list.length) out += '<div class="empty"><p>找不到符合「' + esc(hq) + '」的藥材</p><p style="font-size:14px">試試藥材名稱、別名或臺羅，例如 枸杞、薑母、kiok-hue</p><p style="margin-top:12px"><button class="btn small" data-act="clearQ">清除搜尋</button></p></div>';
  CATS.forEach(function (c) {
    var g = list.filter(function (h) { return h.cat === c; }); if (!g.length) return;
    out += '<section class="hgroup"><h3>' + c + '<small>' + CATNOTE[c] + '</small></h3><div class="hlist">' + g.map(herbItem).join('') + '</div></section>';
  });
  box.innerHTML = out;
}
function herbItem(h) {
  var on = Store.isFav('h', h.id);
  return '<details class="herb" id="herb-' + h.id + '" data-hid="' + h.id + '"' + (openH[h.id] ? ' open' : '') + '><summary>' +
    '<span class="lbl">' + esc(h.name) + '</span><span class="sub tl">臺語：' + esc(h.tw) + '</span><span class="arrow" aria-hidden="true">›</span></summary>' +
    '<dl class="hbody">' + icon(h) + '<dt>常見別名</dt><dd>' + esc(h.alias.join('、')) + '</dd><dt>植物來源</dt><dd>' + esc(h.src) + '</dd><dt>傳統用途</dt><dd>' + esc(h.use) + '</dd>' +
    '<div class="tip"><b style="color:var(--red-d)">小知識　</b>' + esc(h.tip) + '</div>' +
    '<div class="acts"><button class="btn small ' + (on ? 'green' : '') + '" data-act="favH" data-id="' + h.id + '" aria-pressed="' + on + '">' + (on ? '已收藏' : '收藏') + '</button>' + (on ? '<span class="stamp sq drop mini" aria-hidden="true">藏</span>' : '') + '</div></dl></details>';
}

/* 個人中心 */
var ftab = 'p';
function renderMe() {
  var lv = Store.level(), d = Store.data;
  var favs = ftab === 'p' ? d.favP.map(findP).filter(Boolean) : d.favH.map(findH).filter(Boolean);
  var ladder = LEVELS.map(function (l) {
    var st = lv.xp >= l.xp ? (l.lv === lv.cur.lv ? 'now' : 'done') : '';
    return '<li class="' + st + '"><b>Lv.' + l.lv + '</b><span>' + l.name + '</span><em>' + l.xp.toLocaleString() + ' XP</em></li>';
  }).join('');
  return '<div class="page wrap me"><header class="mehead"><p class="acctline">' +
    (Store.user ? '登入：<b>' + esc(Store.user) + '</b>　<button class="link" data-act="logout">登出</button>' : '訪客　<button class="link" data-act="login">登入</button>') +
    '<small>資料只存在這個瀏覽器，不會雲端同步</small></p></header>' +
    '<section class="lvsec"><div class="lvtop"><span class="stamp drop">Lv.' + lv.cur.lv + '</span><div><h3>' + lv.cur.name + '</h3><p>累積 ' + lv.xp + ' XP　' +
    (lv.next ? '距離 Lv.' + lv.next.lv + ' ' + lv.next.name + ' 還差 ' + lv.need + ' XP' : '已達最高等級') + '</p></div></div>' +
    '<div class="bar" role="progressbar" aria-valuenow="' + lv.pct + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + lv.pct + '%"></span></div>' +
    '<ol class="ladder">' + ladder + '</ol></section>' +
    '<div class="two"><section><h3 class="mesub">挑戰紀錄</h3>' + (d.records.length ? d.records.slice(0, 30).map(function (r) {
      var ok = r.correct >= 6; return '<div class="rec"><span class="res ' + (ok ? 'ok' : '') + '">' + (ok ? '通關' : '再來') + '</span><span>' + r.date + '　答對 ' + r.correct + ' / ' + r.total + ' 題</span><b>+' + r.xp + ' XP</b></div>';
    }).join('') : '<div class="empty">還沒有挑戰紀錄<p style="margin-top:10px"><button class="btn small" data-act="goChallenge">開始挑戰</button></p></div>') + '</section>' +
    '<section><h3 class="mesub">收藏內容</h3><div class="tabs" style="margin:0 0 4px"><button class="tab" role="tab" aria-selected="' + (ftab === 'p') + '" data-act="ftab" data-id="p">臺語俗諺 ' + d.favP.length + '</button>' +
    '<button class="tab" role="tab" aria-selected="' + (ftab === 'h') + '" data-act="ftab" data-id="h">中藥材 ' + d.favH.length + '</button></div>' +
    (favs.length ? favs.map(function (f) {
      return '<div class="favitem"><div><b class="ft">' + esc(f.text || f.name) + '</b><br><span class="tl" style="font-size:14px">' + esc(f.tl || ('臺語：' + f.tw)) + '</span></div><button class="link" data-act="fav' + (ftab === 'p' ? 'P' : 'H') + '" data-id="' + f.id + '">取消收藏</button></div>';
    }).join('') : '<div class="empty">還沒有收藏' + (ftab === 'p' ? '俗諺' : '中藥材') + '<p style="margin-top:10px"><button class="btn small" data-act="' + (ftab === 'p' ? 'goProv' : 'goHerbs') + '">去逛逛</button></p></div>') +
    '</section></div></div>';
}

/* 登入（本機模擬） */
function modal(html) { closeModal(); var m = document.createElement('div'); m.className = 'modal'; m.id = 'modal'; m.innerHTML = '<div class="dlg" role="dialog" aria-modal="true">' + html + '</div>'; document.body.appendChild(m); var i = m.querySelector('input,button'); if (i) i.focus(); return m; }
function closeModal() { var m = $('#modal'); if (m) m.remove(); }
function loginDialog() {
  modal('<h3>登入</h3><p style="font-size:14px">輸入暱稱即可。這是本機模擬登入，資料只存在這個瀏覽器。</p><input id="lname" maxlength="20" placeholder="暱稱" aria-label="暱稱"><div class="row"><button class="btn" data-act="loginGo">登入</button><button class="btn ghost" data-act="closeM">取消</button></div>');
}
function loginGo() {
  var name = ($('#lname').value || '').trim();
  if (!name) { toast('請先輸入暱稱'); return; }
  if (Store.guestHasData()) {
    modal('<h3>合併本機資料？</h3><p style="font-size:15px">這個瀏覽器有訪客時的收藏與挑戰紀錄。合併後會加入「' + esc(name) + '」的帳號，重複的收藏與紀錄只保留一份。</p><div class="row"><button class="btn" data-act="doLogin" data-id="' + esc(name) + '" data-m="1">合併</button><button class="btn ghost" data-act="doLogin" data-id="' + esc(name) + '" data-m="0">不合併</button></div>');
  } else { Store.login(name, false); closeModal(); render(); toast('已登入'); }
}

/* 路由與繪製 */
var ROUTES = { home: renderHome, proverbs: renderProverbs, herbs: renderHerbs, me: renderMe };
var NAMES = { home: '首頁', proverbs: '臺語俗諺', herbs: '中藥材識讀', me: '個人中心' };
function cur() { var r = (location.hash || '#home').slice(1); return ROUTES[r] ? r : 'home'; }
function go(r) { if (cur() === r) render(); else location.hash = r; }
function header() {
  var r = cur(), lv = Store.level();
  var ic = { home: 'home', proverbs: 'book', herbs: 'leaf', me: 'user' };
  var links = Object.keys(NAMES).map(function (k) { return '<a href="#' + k + '"' + (k === r ? ' aria-current="page"' : '') + '>' + svg(ic[k]) + '<span>' + NAMES[k] + '</span></a>'; }).join('');
  $('#top').innerHTML = '<div class="wrap"><a class="brand" href="#home">臺味<span class="hl">藥</span>知道</a><nav class="nav" aria-label="主選單">' + links + '</nav>' +
    '<span class="xpchip">Lv.' + lv.cur.lv + ' ' + lv.cur.name + '　<b>' + lv.xp + ' XP</b></span>' +
    (Store.user ? '<a class="loginbtn" href="#me">' + esc(Store.user) + '</a>' : '<button class="loginbtn" data-act="login">登入</button>') + '</div>';
  $('#bottom').innerHTML = links;
}
var BANDS = { proverbs: ['red', '臺語俗諺'], herbs: ['green', '中藥材識讀'], me: ['ink', '個人中心'] };
function render() {
  var r = cur(); header();
  $('#app').innerHTML = (BANDS[r] ? '<div class="band ' + BANDS[r][0] + '"><div class="wrap"><h1>' + BANDS[r][1] + '</h1></div></div>' : '') + ROUTES[r]();
  document.title = '臺味藥知道';
  if (r === 'herbs' && htab === 'know') renderHerbList();
}
function afterFav(type, id, on) {
  toast(on ? '已收藏' : '已取消收藏');
  if (cur() === 'herbs') { var d = $('#herb-' + id); if (d) { d.outerHTML = herbItem(findH(id)); } } else render();
}
document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-act]'); if (!el) return;
  var a = el.dataset.act, id = el.dataset.id;
  if (a === 'favP') afterFav('p', id, Store.toggleFav('p', id));
  else if (a === 'favH') { var on = Store.toggleFav('h', id); if (cur() === 'herbs') { openH[id] = true; } afterFav('h', id, on); }
  else if (a === 'dayPrev') { homeDate = new Date(homeDate.getTime() - 86400000); render(); }
  else if (a === 'dayNext') { homeDate = new Date(homeDate.getTime() + 86400000); render(); }
  else if (a === 'dayToday') { homeDate = new Date(); homeDate.setHours(12, 0, 0, 0); render(); }
  else if (a === 'openHerb') { htab = 'know'; hq = ''; hcat = ''; openH[id] = true; location.hash = 'herbs'; if (cur() === 'herbs') render(); setTimeout(function () { var d = $('#herb-' + id); if (d) d.scrollIntoView({ block: 'center' }); }, 60); }
  else if (a === 'goHerbs') go('herbs');
  else if (a === 'goProv') { ptab = 'read'; go('proverbs'); }
  else if (a === 'goChallenge') { ptab = 'quiz'; if (quiz.state === 'done') quiz.state = 'intro'; go('proverbs'); }
  else if (a === 'goMe') go('me');
  else if (a === 'ptab') { ptab = id; render(); }
  else if (a === 'startQuiz') { startQuiz(); render(); window.scrollTo(0, 0); }
  else if (a === 'pick') { pickAns(+id); render(); }
  else if (a === 'nextQ') { nextQ(); render(); window.scrollTo(0, 0); }
  else if (a === 'chipQ') { hq = id; hcat = ''; openH[findHByName(id).id] = true; var inp = $('#hsearch'); if (inp) inp.value = id; renderHerbList(); }
  else if (a === 'cat') { hcat = id; renderHerbList(); }
  else if (a === 'clearQ') { hq = ''; var i2 = $('#hsearch'); if (i2) { i2.value = ''; i2.focus(); } renderHerbList(); }
  else if (a === 'ftab') { ftab = id; render(); }
  else if (a === 'htab') { htab = id; render(); }
  else if (a === 'rxGo') { rxText = $('#rxin').value; if (!rxTokens(rxText).length) toast('請先輸入藥材名稱'); $('#rxout').innerHTML = rxResult(); }
  else if (a === 'rxClear') { rxText = ''; $('#rxin').value = ''; $('#rxout').innerHTML = ''; }
  else if (a === 'rxAdd') { rxText = (rxText.trim() ? rxText.trim() + '、' : '') + id; $('#rxin').value = rxText; }
  else if (a === 'symPick') { symIdx = +id; render(); }
  else if (a === 'login') loginDialog();
  else if (a === 'loginGo') loginGo();
  else if (a === 'doLogin') { Store.login(id, el.dataset.m === '1'); closeModal(); render(); toast(el.dataset.m === '1' ? '已合併並登入' : '已登入'); }
  else if (a === 'closeM') closeModal();
  else if (a === 'logout') { Store.logout(); render(); toast('已登出'); }
});
function findHByName(n) { return HERBS.filter(function (h) { return h.name === n; })[0]; }
document.addEventListener('input', function (e) { if (e.target.id === 'hsearch') { hq = e.target.value; renderHerbList(); } else if (e.target.id === 'rxin') rxText = e.target.value; });
document.addEventListener('toggle', function (e) { var d = e.target; if (d.dataset && d.dataset.hid) openH[d.dataset.hid] = d.open; }, true);
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); if (e.key === 'Enter' && e.target.id === 'lname') loginGo(); });
window.addEventListener('hashchange', function () { render(); window.scrollTo(0, 0); });
Store.load(); render();
