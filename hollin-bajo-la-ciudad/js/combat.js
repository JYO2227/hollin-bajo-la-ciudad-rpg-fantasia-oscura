(function (H) {
  'use strict';

  var TARGETS = [
    ['c', 'Apuntar a la cabeza (difícil, golpe fuerte)'],
    ['t', 'Apuntar al torso'],
    ['b', 'Apuntar a los brazos (reduce su daño)'],
    ['p', 'Apuntar a las piernas (no podrá perseguirte)']
  ];

  var PROBS = {
    c: [0.50, 2.0],
    t: [0.85, 1.0],
    b: [0.65, 0.6],
    p: [0.65, 0.6],
    m: [0.60, 0.6]
  };

  H.createCombat = function (api) {
    function fight(key, onWin, onFlee) {
      var src = H.ENEMIGOS[key] || H.ENEMIGOS.rata;
      var E = {
        n: src.n,
        hp: src.hp,
        dmg: src.dmg.slice(),
        miedo: src.miedo,
        cojo: 0,
        manco: 0
      };
      var saidLegless = false;

      api.tick();
      api.setMode('combat');
      api.clear();
      api.say('<b>' + E.n + '</b> se te echa encima. El aire se vuelve más delgado.', 'bad');
      if (H.legs(api.state()) === 0) {
        saidLegless = true;
        api.say('Sin piernas, no puedes huir. Solo queda morder o morir.', 'bad');
      }
      api.hud();
      api.save();
      api.setChoices(build);

      function build() {
        var S = api.state();
        var opts = [];

        if (H.arms(S) > 0) {
          TARGETS.forEach(function (entry) {
            opts.push({ t: entry[1], f: makeAttack(entry[0]) });
          });
        } else {
          opts.push({ t: 'Morderle, ya que no tienes manos', f: makeAttack('m') });
        }

        if (H.legs(S) > 0) opts.push({ t: 'Huir', f: flee });
        else if (!saidLegless) {
          saidLegless = true;
          api.say('Sin piernas, no puedes huir.', 'bad');
        }
        return opts;
      }

      function makeAttack(k) {
        return function () { attack(k); };
      }

      function attack(k) {
        api.tick();
        var S = api.state();
        H.feed(S, 2);
        H.sane(S, -1);

        var armed = H.has(S, 'daga') && H.arms(S) > 0;
        var base = armed ? H.rand(4, 7) : H.rand(1, 3);
        if (H.arms(S) === 1) base = Math.ceil(base * 0.6);
        var prob = PROBS[k][0];
        var mult = PROBS[k][1];

        if (Math.random() > prob) {
          H.sane(S, -1);
          api.say(k === 'c'
            ? 'La cabeza se aparta. Tu puño solo encuentra aire.'
            : 'Fallaste. El golpe se pierde en la oscuridad.', 'bad');
        } else {
          var dmg = Math.max(1, Math.round(base * mult));
          if (k === 'c' && Math.random() < 0.2) {
            dmg = Math.round(dmg * 1.5);
            api.say('¡Cráneo! El golpe suena a campana rota.', 'good');
          }
          E.hp = Math.max(0, E.hp - dmg);
          api.say('Le infliges <b>' + dmg + '</b> de daño.', 'good');

          if (k === 'b' && !E.manco) {
            E.manco = 1;
            api.say('Le cuelga un brazo. Ahora golpea más débil.', 'good');
          }
          if (k === 'p' && !E.cojo) {
            E.cojo = 1;
            api.say('Le falla una pierna. Ya no te persigue igual.', 'good');
          }
        }

        api.hud();
        api.save();
        if (api.checkEnd()) return;
        if (E.hp <= 0) { victory(); return; }

        enemyTurn();
        if (!api.checkEnd()) api.refresh();
      }

      function enemyTurn() {
        var S = api.state();
        var dmg = H.rand(E.dmg[0], E.dmg[1]);
        if (E.manco) dmg = Math.max(1, Math.ceil(dmg * 0.5));
        if (E.cojo) dmg = Math.max(1, Math.ceil(dmg * 0.8));

        var piernas = H.legs(S);
        var esquivar = piernas === 2 ? 0.22 : piernas === 1 ? 0.1 : 0;

        if (Math.random() < esquivar) {
          api.say('Te apartas a tiempo. Las uñas pasan por donde estaba tu cara.', 'good');
          H.sane(S, -1);
        } else {
          H.harm(S, dmg, 'Despedazado por ' + E.n.toLowerCase() + '.');
          H.sane(S, -Math.max(1, Math.round(E.miedo / 2)));
          api.say('<b>' + E.n + '</b> te alcanza: ' + dmg + ' de daño.', 'bad');

          if (dmg >= 5 && Math.random() < 0.12) {
            var vivos = H.aliveLimbs(S);
            if (vivos.length) {
              var perdido = H.loseLimb(S, H.pick(vivos));
              api.say('Pierdes <b>' + perdido + '</b>. El dolor se vuelve un pensamiento más.', 'bad');
            }
          }
        }

        H.feed(S, 1);
        api.hud();
        api.save();
      }

      function flee() {
        api.tick();
        var S = api.state();
        H.feed(S, 2);
        H.sane(S, -1);

        var prob = E.cojo ? 1 : 0.25 + 0.18 * (H.legs(S) - 1);
        if (Math.random() < prob) {
          api.say('Te arrastras entre sombras y pierdes a ' + E.n.toLowerCase() + ' de vista.', 'good');
          api.setMode('scene');
          api.save();
          if (typeof onFlee === 'function') onFlee();
          else api.go(S.sc, 0);
          return;
        }

        api.say('Intentas huir, pero te bloquea el paso.', 'bad');
        enemyTurn();
        if (!api.checkEnd()) api.refresh();
      }

      function victory() {
        api.say('<b>' + E.n + '</b> se deshace. Por un momento, el hollín tiene forma de alivio.', 'good');
        api.setMode('scene');
        api.save();
        if (typeof onWin === 'function') onWin();
        else api.go(api.state().sc, 0);
      }
    }

    return { fight: fight };
  };
})(window.HOLLIN || (window.HOLLIN = {}));
