(function (H) {
  'use strict';

  var KEY = 'hollin.save.v1';

  function clamp(v, min, max) {
    v = Number(v);
    if (!isFinite(v)) v = min;
    return Math.max(min, Math.min(max, v));
  }

  H.rand = function (a, b) {
    return a + Math.floor(Math.random() * (b - a + 1));
  };

  H.pick = function (arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  };

  H.newState = function () {
    return {
      hp: 20,
      max: 20,
      ham: 10,
      men: 100,
      l: { ad: 1, ai: 1, pd: 1, pi: 1 },
      inv: [],
      f: {},
      sc: 'celda',
      over: 0,
      cause: '',
      ending: ''
    };
  };

  H.arms = function (S) { return S.l.ad + S.l.ai; };
  H.legs = function (S) { return S.l.pd + S.l.pi; };
  H.has = function (S, item) { return S.inv.indexOf(item) !== -1; };

  H.addItem = function (S, item) {
    if (H.has(S, item)) return false;
    S.inv.push(item);
    return true;
  };

  H.removeItem = function (S, item) {
    var i = S.inv.indexOf(item);
    if (i === -1) return false;
    S.inv.splice(i, 1);
    return true;
  };

  H.sane = function (S, n) { S.men = clamp(S.men + n, 0, 100); };
  H.feed = function (S, n) { S.ham = clamp(S.ham + n, 0, 100); };
  H.heal = function (S, n) { S.hp = clamp(S.hp + n, 0, S.max); };

  H.harm = function (S, n, cause) {
    S.hp = clamp(S.hp - n, 0, S.max);
    if (cause) S.cause = cause;
  };

  H.aliveLimbs = function (S) {
    return Object.keys(H.LIMB).filter(function (k) { return S.l[k]; });
  };

  H.loseLimb = function (S, key) {
    if (!S.l[key]) return null;
    S.l[key] = 0;
    H.sane(S, -9);
    return H.LIMB[key];
  };

  H.save = function (S) {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) { /* modo privado */ }
  };

  H.load = function () {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || typeof data !== 'object' || data.over) return null;

      var fresh = H.newState();
      var S = {};
      Object.keys(fresh).forEach(function (k) { S[k] = fresh[k]; });
      Object.keys(data).forEach(function (k) { if (k in fresh) S[k] = data[k]; });

      S.l = Object.assign({}, fresh.l, data.l || {});
      S.inv = Array.isArray(data.inv)
        ? data.inv.filter(function (x) { return typeof x === 'string' && H.ITEMS[x]; })
        : [];
      S.f = (data.f && typeof data.f === 'object') ? data.f : {};
      S.max = clamp(data.max || 20, 1, 999);
      S.hp = clamp(data.hp, 0, S.max);
      S.ham = clamp(data.ham, 0, 100);
      S.men = clamp(data.men, 0, 100);
      S.sc = H.SCENES_IDS.indexOf(data.sc) !== -1 ? data.sc : 'celda';
      S.over = 0;
      S.cause = '';
      S.ending = '';
      return S;
    } catch (_) {
      return null;
    }
  };

  H.clearSave = function () {
    try { localStorage.removeItem(KEY); } catch (_) { /* nada que borrar */ }
  };
})(window.HOLLIN || (window.HOLLIN = {}));
