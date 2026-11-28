(function (H) {
  'use strict';

  function ready() {
    H.startAtmosphere(document.getElementById('c'));
    H.engine.init();

    var reset = document.getElementById('newGame');
    if (reset) {
      reset.addEventListener('click', function () {
        if (window.confirm('¿Empezar una partida nueva? Se borrará la partida guardada.')) {
          H.engine.newGame();
        }
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      var tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      var S = H.engine.api.state();

      if (S && S.over && (e.key === 'r' || e.key === 'R')) {
        H.engine.newGame();
        return;
      }

      if (/^[1-9]$/.test(e.key)) {
        var buttons = document.querySelectorAll('#ch button');
        var chosen = buttons[Number(e.key) - 1];
        if (chosen && !chosen.disabled) {
          e.preventDefault();
          chosen.click();
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ready);
  } else {
    ready();
  }
})(window.HOLLIN || (window.HOLLIN = {}));
