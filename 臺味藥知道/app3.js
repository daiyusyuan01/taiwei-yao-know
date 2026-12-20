/* 中藥材識讀：藥材認識、藥單識讀、症狀與中醫知識 */
var htab = 'know', rxText = '', symIdx = 0;
var rxItems = [];
var rxSelected = -1;
var HTABS = [['know', '藥材認識'], ['rx', '藥單識讀'], ['sym', '症狀與中醫知識']];

function herbsPage() {
  var tabs = '<div class="tabs" role="tablist">' + HTABS.map(function (t) {
    return '<button class="tab" role="tab" aria-selected="' + (htab === t[0]) + '" data-act="htab" data-id="' + t[0] + '">' + t[1] + '</button>';
  }).join('') + '</div>';
  var body = htab === 'rx' ? rxHtml() : htab === 'sym' ? symHtml() : knowHtml();
  return '<div class="page wrap">' + tabs + body +
    '<p class="note" style="margin-top:26px">中藥材內容僅供文化及一般知識參考，不提供疾病診斷、治療保證或個人用藥建議，也不是自行配藥或服用的指示。藥材依傳統中藥學的功效分類。</p></div>';
}

function knowHtml() {
  return '<p style="margin-bottom:14px">輸入藥材名稱、常見別名或臺語稱呼，快速認識日常中藥材文化。</p>' +
    '<label class="search"><span aria-hidden="true">🔍︎</span><input id="hsearch" type="search" placeholder="例如：枸杞、陳皮、薑母、kóo-kí..." value="' + esc(hq) + '" autocomplete="off" aria-label="搜尋藥材"></label>' +
    '<div class="chips" id="hcats"></div><div id="hlist"></div>';
}

/* 藥單識讀 */
function rxTokens(text) {
  var seen = {}, out = [];
  String(text).split(/[\s、,，;；\/\n]+/).forEach(function (t) {
    t = t.replace(/[0-9０-９.．]+\s*(錢|兩|克|公克|g|G|斤|分|片|粒|顆|枚|條)?$/, '').replace(/[一二三四五六七八九十半]+(錢|兩|克|分|片|粒|顆)$/, '').replace(/^[0-9０-９.．]+/, '').trim();
    if (t && !seen[t]) { seen[t] = 1; out.push(t); }
  });
  return out;
}
function rxFind(t) {
  return HERBS.filter(function (h) { return h.name === t || h.alias.indexOf(t) > -1 || norm(h.tw) === norm(t); })[0] || null;
}
function rxResult() {
  var toks = rxTokens(rxText); if (!toks.length) return '';
  var found = 0, items = toks.map(function (t, i) {
    var h = rxFind(t), no = '<span class="no">' + (i + 1) + '</span>';
    if (!h) return '<li class="miss">' + no + '<div><b class="hw">' + esc(t) + '</b>　查無資料<p>資料庫裡沒有這個名稱，不自行推測。請確認寫法，或改用別名再試一次。</p></div></li>';
    found++;
    var same = h.name !== t ? '<span class="aka">藥單寫「' + esc(t) + '」，即' + esc(h.name) + '</span>' : '';
    return '<li>' + no + '<div><b class="hw">' + esc(h.name) + '</b>' + same + '<span class="tl">　臺語：' + esc(h.tw) + '</span>' +
      '<p><b>常見別名：</b>' + esc(h.alias.join('、')) + '</p><p><b>來源：</b>' + esc(h.src) + '</p><p><b>傳統用途：</b>' + esc(h.use) + '</p>' +
      '<button class="link" data-act="openHerb" data-id="' + h.id + '">查看完整資料</button></div></li>';
  }).join('');
  return '<div class="rx">' + (found ? '<span class="stamp sq drop" aria-hidden="true">識讀</span>' : '') +
    '<div class="rxsum">共 ' + toks.length + ' 味，找到 ' + found + ' 味' + (toks.length - found ? '，查無資料 ' + (toks.length - found) + ' 味' : '') + '</div><ol>' + items + '</ol></div>';
}
function rxHtml() {
  return '<div class="rxgrid"><div class="rxin"><p>輸入藥單上的中藥材名稱，可用頓號、逗號、空格或換行分開，也可以點選下方藥材加入。</p>' +
    '<textarea id="rxin" rows="4" placeholder="例如：當歸、川芎、黃耆" aria-label="藥單上的中藥材名稱">' + esc(rxText) + '</textarea>' +
    '<div class="chips">' + HERBS.slice(0, 12).map(function (h) { return '<button class="chip" data-act="rxAdd" data-id="' + h.name + '">' + h.name + '</button>'; }).join('') + '</div>' +
    '<div class="acct"><button class="btn" data-act="rxGo">識讀藥單</button><button class="btn ghost" data-act="rxClear">清除</button></div>' +
    '<p class="note" style="margin-top:14px">本功能提供藥材名稱與劑量整理，以及一般中藥知識與傳統用法參考，並非醫療診斷或處方審核。實際用藥方式與劑量請遵照開立處方的中醫師指示，切勿依據網站資訊自行調整或服用。</p></div>' +
    '<div id="rxout">' + rxResult() + '</div></div>';
}

/* 症狀與中醫知識 */
function symHtml() {
  var s = SYMS[symIdx];
  var herbs = s.herbs.map(function (n) { return findHByName(n); }).filter(Boolean).map(function (h) {
    return '<button class="label" data-act="openHerb" data-id="' + h.id + '"><b>' + esc(h.name) + '</b><small>' + esc(h.cat) + '</small></button>';
  }).join('');
  return '<p style="margin-bottom:14px">從生活裡常聽到的身體狀況出發，認識傳統中醫怎麼理解它。</p>' +
    '<div class="chips symchips">' + SYMS.map(function (x, i) { return '<button class="chip' + (i === symIdx ? ' act' : '') + '" data-act="symPick" data-id="' + i + '">' + esc(x.title) + '</button>'; }).join('') + '</div>' +
    '<article class="sym"><h3>' + esc(s.title) + '</h3><h4>傳統中醫怎麼看</h4><p>' + esc(s.view) + '</p>' +
    '<div class="concepts">' + s.concepts.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>' +
    '<h4>傳統分類中常被提到的藥材</h4><div class="labels">' + herbs + '</div>' +
    '<p class="note" style="margin-top:18px">這裡介紹的是傳統看法與藥材名稱，不是診斷，也不是用藥建議，不能依照症狀自行配藥或用藥。身體不適請就醫，並諮詢合格的醫師或中醫師。</p></article>';
}
