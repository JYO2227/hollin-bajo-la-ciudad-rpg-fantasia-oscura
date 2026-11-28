(function (H) {
  'use strict';

  var S = null;
  var T = 0;
  var mode = 'scene';
  var scenes = null;
  var combat = null;
  var builder = null;

  var api = {
    state: function () { return S; },
    tick: function () { T++; },
    say: function (text, cls) { H.ui.say(text, cls); },
    clear: function () { H.ui.clear(); },
    hud: function () { H.ui.hud(S); },
    save: function () { H.save(S); },
    go: go,
    finish: finish,
    checkEnd: checkEnd,
    setMode: function (m) { mode = m; },
    getMode: function () { return mode; },
    setChoices: function (fn) {
      builder = fn;
      renderChoices();
    },
    refresh: renderChoices,
    fight: function (key, onWin, onFlee) {
      return combat.fight(key, onWin, onFlee);
    },
    sane: function (n) { H.sane(S, n); },
    feed: function (n) { H.feed(S, n); }
  };

  function ensureReady() {
    if (!scenes) scenes = H.createScenes(api);
    if (!combat) combat = H.createCombat(api);
  }

  function renderChoices() {
    if (!builder || S.over) return;
    var opts = builder().filter(Boolean);

    if (mode === 'scene' && H.has(S, 'pan duro') && S.ham > 20) {
      opts.push({
        t: 'Comer el pan duro (−35 hambre)',
        f: function () {
          H.removeItem(S, 'pan duro');
          H.feed(S, -35);
          H.ui.say('Mastica despacio. Sabe a polvo y a casi nada, pero tu estómago calla.', 'good');
        }
      });
    }

    H.ui.choices(opts, act);
  }

  function act(o) {
    var t0 = T;
    var m0 = mode;
    try {
      o.f();
    } catch (err) {
      if (window.console) console.error(err);
      H.ui.say('El hilo se rompe un instante. Vuelves a intentarlo.', 'bad');
    }

    H.ui.hud(S);
    var ended = checkEnd();

    if (!ended) {
      H.save(S);
      if (T === t0 && mode === m0) {
        renderChoices();
        H.ui.reveal();
      }
    }
  }

  function go(id, cost) {
    T++;
    id = scenes[id] ? id : 'celda';
    cost = cost == null ? 4 : cost;

    S.sc = id;
    mode = 'scene';
    H.feed(S, cost);
    H.ui.clear();

    if (S.ham >= 100) {
      H.harm(S, 2, 'Muerto de hambre, con la boca llena de tierra.');
      H.ui.say('El hambre te muerde por dentro. Pierdes <b>2</b> de vida.', 'bad');
    }

    H.ui.say(scenes[id].t());
    if (S.men < 40 && Math.random() < 0.6) H.ui.say(H.pick(H.MAD), 'mad');

    builder = function () { return scenes[id].o(); };
    H.ui.hud(S);

    if (!checkEnd()) {
      renderChoices();
      H.ui.reveal();
    }
    H.save(S);
  }

  function checkEnd() {
    if (S.over) return true;

    if (S.hp <= 0) {
      finish('Mueres', 'Tu cuerpo cede. ' + (S.cause || 'Hollín te guarda con los demás.'));
      return true;
    }

    if (S.men <= 0) {
      finish(
        'Te rompes',
        'Dejas de distinguir la piedra de la carne. Sonríes, y desde entonces caminas por los pasillos como una voz más. Hollín te ha ganado.'
      );
      return true;
    }
    return false;
  }

  function finish(title, text) {
    S.over = 1;
    S.ending = title;
    mode = 'ending';
    builder = null;
    T++;
    H.clearSave();

    H.ui.ending(title, text);
    H.ui.hud(S);
    H.ui.choices([{ t: 'Despertar de nuevo', f: function () { init(true); } }], act);
    H.ui.reveal();
  }

  function init(forceNew) {
    ensureReady();
    var saved = forceNew ? null : H.load();
    S = saved || H.newState();
    T = 0;
    mode = 'scene';
    builder = null;

    H.ui.clear();
    go(S.sc || 'celda', 0);
    if (saved) H.ui.say('Retomas el hilo donde lo dejaste. La ciudad no ha cambiado.', 'good');
    H.save(S);
  }

  H.engine = {
    init: init,
    go: go,
    finish: finish,
    checkEnd: checkEnd,
    api: api,
    newGame: function () { init(true); }
  };
})(window.HOLLIN || (window.HOLLIN = {}));
