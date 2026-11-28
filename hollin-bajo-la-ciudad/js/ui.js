(function (H) {
  'use strict';

  function $(id) { return document.getElementById(id); }

  function reduceMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function bar(label, key, value, max) {
    var v = Math.max(0, Math.min(max, value));
    return '<div class="bar"><span>' + label + '</span>' +
      '<progress class="bar-' + key + '" max="' + max + '" value="' + v +
      '" aria-label="' + label + '"></progress></div>';
  }

  H.ui = {
    escape: escapeHtml,

    clear: function () {
      $('log').innerHTML = '';
    },

    say: function (text, cls) {
      var p = document.createElement('p');
      p.innerHTML = text;
      if (cls) p.className = cls;
      $('log').appendChild(p);
    },

    hud: function (S) {
      var limbs = Object.keys(H.LIMB).map(function (k) {
        return '<span class="' + (S.l[k] ? '' : 'lost') + '">' + H.LIMB[k] + '</span>';
      }).join('');

      var inv = S.inv.length
        ? '<div class="inv">Llevas: ' + S.inv.map(escapeHtml).join(', ') + '</div>'
        : '';

      $('hud').innerHTML =
        bar('Vida', 'vida', S.hp, S.max) +
        bar('Hambre', 'hambre', S.ham, 100) +
        bar('Mente', 'mente', S.men, 100) +
        '<div class="limbs">' + limbs + '</div>' + inv;
    },

    choices: function (options, pick) {
      var c = $('ch');
      c.innerHTML = '';
      options.forEach(function (o, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.disabled = !!o.disabled;
        if (o.hint) b.title = o.hint;

        var num = document.createElement('span');
        num.className = 'num';
        num.setAttribute('aria-hidden', 'true');
        num.textContent = String(i + 1);

        var label = document.createElement('span');
        label.textContent = o.t;

        b.appendChild(num);
        b.appendChild(label);
        if (!b.disabled) b.onclick = function () { pick(o); };
        c.appendChild(b);
      });
    },

    ending: function (title, text) {
      $('log').innerHTML = '';
      var h = document.createElement('h2');
      h.textContent = title;
      $('log').appendChild(h);
      H.ui.say(text);
    },

    reveal: function () {
      var panel = $('panel');
      if (!panel) return;
      if (panel.getBoundingClientRect().top < 8) {
        panel.scrollIntoView({
          behavior: reduceMotion() ? 'auto' : 'smooth',
          block: 'start'
        });
      }
    }
  };
})(window.HOLLIN || (window.HOLLIN = {}));
