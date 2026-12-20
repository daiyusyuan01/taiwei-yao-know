/* 本機儲存：資料只存在這個瀏覽器，沒有雲端同步 */
(function () {
  var mem = {};
  function rd(k) { try { var v = localStorage.getItem(k); return v === null ? (mem[k] || null) : v; } catch (e) { return mem[k] || null; } }
  function wr(k, v) { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) {} }
  function rm(k) { delete mem[k]; try { localStorage.removeItem(k); } catch (e) {} }

  var GUEST = 'twyz_guest', SESSION = 'twyz_session', ACCT = 'twyz_acct_';
  function empty() { return { favP: [], favH: [], records: [], seq: 0 }; }
  function parse(s) { try { var o = JSON.parse(s); if (o && o.records) return o; } catch (e) {} return empty(); }

  var S = {
    user: null, data: empty(),
    load: function () {
      this.user = rd(SESSION) || null;
      this.data = parse(rd(this.user ? ACCT + this.user : GUEST));
    },
    save: function () { wr(this.user ? ACCT + this.user : GUEST, JSON.stringify(this.data)); },
    xp: function () { return this.data.records.reduce(function (a, r) { return a + r.xp; }, 0); },
    level: function () {
      var xp = this.xp(), L = window.LEVELS, cur = L[0];
      L.forEach(function (l) { if (xp >= l.xp) cur = l; });
      var next = L[cur.lv] || null;
      return { cur: cur, next: next, xp: xp, need: next ? next.xp - xp : 0,
        pct: next ? Math.min(100, Math.round((xp - cur.xp) / (next.xp - cur.xp) * 100)) : 100 };
    },
    isFav: function (type, id) { return this.data[type === 'p' ? 'favP' : 'favH'].indexOf(id) > -1; },
    toggleFav: function (type, id) {
      var a = this.data[type === 'p' ? 'favP' : 'favH'], i = a.indexOf(id);
      if (i > -1) a.splice(i, 1); else a.push(id);
      this.save(); return i === -1;
    },
    addRecord: function (correct) {
      this.data.seq++;
      var rec = { id: 'r' + Date.now() + '_' + this.data.seq, date: S.dstr(new Date()), time: Date.now(), correct: correct, total: 10, xp: correct * 10 };
      this.data.records.unshift(rec); this.save(); return rec;
    },
    dstr: function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); },
    dayIndex: function (d) { return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); },
    dailyProverb: function (d) { var P = window.PROVERBS; return P[((S.dayIndex(d) % P.length) + P.length) % P.length]; },
    dailyHerb: function (d) { var H = window.HERBS; return H[(((S.dayIndex(d) * 7 + 3) % H.length) + H.length) % H.length]; },

    guestHasData: function () { var g = parse(rd(GUEST)); return g.favP.length + g.favH.length + g.records.length > 0; },
    login: function (name, merge) {
      var acct = parse(rd(ACCT + name));
      if (merge) {
        var g = parse(rd(GUEST));
        g.favP.forEach(function (x) { if (acct.favP.indexOf(x) < 0) acct.favP.push(x); });
        g.favH.forEach(function (x) { if (acct.favH.indexOf(x) < 0) acct.favH.push(x); });
        var ids = {}; acct.records.forEach(function (r) { ids[r.id] = 1; });
        g.records.forEach(function (r) { if (!ids[r.id]) { acct.records.push(r); ids[r.id] = 1; } });
        acct.records.sort(function (a, b) { return b.time - a.time; });
        acct.seq = Math.max(acct.seq || 0, g.seq || 0);
        wr(ACCT + name, JSON.stringify(acct));
        rm(GUEST);
      }
      wr(SESSION, name); this.load();
    },
    logout: function () { rm(SESSION); this.load(); }
  };
  window.Store = S;
})();
