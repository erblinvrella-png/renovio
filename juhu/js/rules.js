/* The rules of the app, without any screen code.
   Every function takes the saved state `s`. Times are milliseconds, days are local days. */
(function (root, make) {
  var node = typeof module !== 'undefined' && module.exports;
  var api = make(node ? require('./config.js') : root.JUHU_CONFIG);
  if (node) module.exports = api; else root.Rules = api;
})(typeof window !== 'undefined' ? window : globalThis, function (CFG) {
  'use strict';
  var MIN = 60000;

  function fresh() {
    return {
      v: 1, lang: null, me: null, ageLock: null,
      day: '', sent: 0, swipes: [], likes: [], matches: {}, chats: {}, unread: {},
      blocked: [], gone: [], reports: [], proUntil: 0, boostAt: 0,
      filters: { show: ['w', 'm', 'x'], min: CFG.minAge, max: 60, km: 100, common: false }
    };
  }

  /* ---------- days ---------- */
  var two = function (n) { return (n < 10 ? '0' : '') + n; };
  function isoDay(d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }
  function dayOf(now) { return isoDay(new Date(now)); }
  function plusDays(now, n) { var d = new Date(now); d.setDate(d.getDate() + n); return d.getTime(); }
  function untilMidnight(now) { var d = new Date(now); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() - now; }

  /* ---------- Pro ---------- */
  function isPro(s, now) { return now < s.proUntil; }
  function startPro(s, now) { s.proUntil = plusDays(Math.max(now, s.proUntil), CFG.proDays); return s.proUntil; }

  /* ---------- sending matches ---------- */
  function usedToday(s, now) { return s.day === dayOf(now) ? s.sent : 0; }
  function left(s, now) { return isPro(s, now) ? Infinity : Math.max(0, CFG.freePerDay - usedToday(s, now)); }
  function swipe(s, id) { return s.swipes.filter(function (x) { return x.id === id; })[0]; }
  function away(s, id) { return s.blocked.indexOf(id) > -1 || s.gone.indexOf(id) > -1; }
  function without(list, id) { return list.filter(function (x) { return x !== id; }); }

  function send(s, id, now) {
    var before = swipe(s, id);
    if (s.matches[id] || (before && before.dir === 'send')) return 'already';
    if (left(s, now) < 1) return 'limit';
    s.sent = usedToday(s, now) + 1; s.day = dayOf(now);
    if (before) s.swipes.splice(s.swipes.indexOf(before), 1);
    s.swipes.push({ id: id, dir: 'send', at: now });
    if (s.likes.indexOf(id) < 0) return 'sent';
    s.likes = without(s.likes, id);
    s.matches[id] = { at: now };
    return 'match';
  }
  function pass(s, id, now) { if (!swipe(s, id)) s.swipes.push({ id: id, dir: 'pass', at: now }); }
  function accept(s, id, now) {
    var x = swipe(s, id);
    if (!x || x.dir !== 'send' || s.matches[id] || away(s, id)) return false;
    s.matches[id] = { at: now };
    return true;
  }
  function undo(s, now) {
    if (!isPro(s, now)) return { ok: false, why: 'pro' };
    var last = s.swipes[s.swipes.length - 1];
    if (!last) return { ok: false, why: 'none' };
    if (s.matches[last.id]) return { ok: false, why: 'match' };
    s.swipes.pop();
    if (last.dir === 'send' && s.sent > 0 && dayOf(last.at) === s.day) s.sent--;
    return { ok: true, id: last.id };
  }

  /* ---------- adults only ---------- */
  function ageOn(birth, now) {
    var b = birth.split('-').map(Number), d = new Date(now);
    var had = d.getMonth() + 1 > b[1] || (d.getMonth() + 1 === b[1] && d.getDate() >= b[2]);
    return d.getFullYear() - b[0] - (had ? 0 : 1);
  }
  function checkBirth(d, m, y, now) {
    var no = { ok: false, why: 'invalid' };
    if (![d, m, y].every(function (x) { return /^\d+$/.test(String(x).trim()); }) || !/^\d{4}$/.test(String(y).trim())) return no;
    d = +d; m = +m; y = +y;
    var date = new Date(y, m - 1, d);
    if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d || date.getTime() > now) return no;
    var birth = isoDay(date), age = ageOn(birth, now);
    if (age > 110) return no;
    if (age < CFG.minAge) return { ok: false, why: 'young', from: isoDay(new Date(y + CFG.minAge, m - 1, d)) };
    return { ok: true, age: age, birth: birth };
  }

  /* ---------- who you see ---------- */
  function shared(mine, theirs) { return (theirs || []).filter(function (t) { return (mine || []).indexOf(t) > -1; }); }
  function deck(s, people) {
    var f = s.filters, mine = s.me && s.me.tags;
    return people.filter(function (p) {
      return !swipe(s, p.id) && !s.matches[p.id] && !away(s, p.id) &&
        f.show.indexOf(p.g) > -1 && p.age >= f.min && p.age <= f.max && p.km <= f.km &&
        (!f.common || shared(mine, p.tags).length > 0);
    });
  }
  function resetDeck(s) { s.swipes = s.swipes.filter(function (x) { return s.matches[x.id]; }); }

  /* ---------- safety ---------- */
  function drop(s, id) { s.likes = without(s.likes, id); delete s.matches[id]; delete s.chats[id]; delete s.unread[id]; }
  function block(s, id) { if (s.blocked.indexOf(id) < 0) s.blocked.push(id); drop(s, id); }
  function unmatch(s, id) { if (s.gone.indexOf(id) < 0) s.gone.push(id); drop(s, id); }
  function report(s, id, why, now) { s.reports.push({ id: id, why: why, at: now }); block(s, id); }

  /* ---------- being shown first ---------- */
  function nextBoost(s) { return s.boostAt ? plusDays(s.boostAt, CFG.boostEveryDays) : 0; }
  function boostLeft(s, now) { return s.boostAt ? Math.max(0, s.boostAt + CFG.boostMinutes * MIN - now) : 0; }
  function boost(s, now) {
    if (!isPro(s, now)) return { ok: false, why: 'pro' };
    if (now < nextBoost(s)) return { ok: false, why: 'wait' };
    s.boostAt = now;
    return { ok: true };
  }

  /* ---------- chat ---------- */
  function say(s, id, from, text, now) {
    text = Array.from(String(text || '').trim()).slice(0, CFG.maxMessage).join('');
    if (!text || !s.matches[id]) return false;
    (s.chats[id] = s.chats[id] || []).push({ from: from, text: text, at: now });
    if (from === 'them') s.unread[id] = (s.unread[id] || 0) + 1;
    return true;
  }
  function read(s, id) { delete s.unread[id]; }
  function inbox(s) {
    var all = Object.keys(s.matches), talking = function (id) { return s.chats[id] && s.chats[id].length; };
    var talks = all.filter(talking).map(function (id) {
      return { id: id, last: s.chats[id][s.chats[id].length - 1], unread: s.unread[id] || 0 };
    }).sort(function (a, b) { return b.last.at - a.last.at; });
    return {
      fresh: all.filter(function (id) { return !talking(id); }).sort(function (a, b) { return s.matches[b].at - s.matches[a].at; }),
      talks: talks,
      unread: talks.reduce(function (n, t) { return n + t.unread; }, 0)
    };
  }

  /* ---------- two colours make a third ----------
     Takes the hue between the two (in OKLCH, so blue and yellow really give green)
     at a fixed depth that white text can sit on. */
  function hue(hex) {
    var c = [1, 3, 5].map(function (i) { var v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    var l = Math.cbrt(0.4122214708 * c[0] + 0.5363325363 * c[1] + 0.0514459929 * c[2]);
    var m = Math.cbrt(0.2119034982 * c[0] + 0.6806995451 * c[1] + 0.1073969566 * c[2]);
    var k = Math.cbrt(0.0883024619 * c[0] + 0.2817188376 * c[1] + 0.6299787005 * c[2]);
    return Math.atan2(0.0259040371 * l + 0.7827717662 * m - 0.808675766 * k, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * k);
  }
  function channels(L, C, h) {
    var a = C * Math.cos(h), b = C * Math.sin(h);
    var l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3), m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3), k = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * k, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * k, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * k];
  }
  function mix(a, b) {
    var ha = hue(a), hb = hue(b), x = Math.cos(ha) + Math.cos(hb), y = Math.sin(ha) + Math.sin(hb);
    var h = Math.abs(x) + Math.abs(y) < 1e-6 ? (ha + hb) / 2 : Math.atan2(y, x), C = 0.22, c;
    do { c = channels(0.53, C, h); C -= 0.005; } while (C > 0 && c.some(function (v) { return v < -0.001 || v > 1.001; }));
    return '#' + c.map(function (v) {
      v = Math.min(1, Math.max(0, v)); v = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
      return ('0' + Math.round(v * 255).toString(16)).slice(-2);
    }).join('').toUpperCase();
  }

  return {
    fresh: fresh, left: left, send: send, pass: pass, accept: accept, undo: undo, untilMidnight: untilMidnight, dayOf: dayOf,
    isPro: isPro, startPro: startPro, checkBirth: checkBirth, ageOn: ageOn, shared: shared, deck: deck, resetDeck: resetDeck,
    block: block, unmatch: unmatch, report: report, boost: boost, boostLeft: boostLeft, nextBoost: nextBoost, say: say, read: read, inbox: inbox, mix: mix
  };
});
