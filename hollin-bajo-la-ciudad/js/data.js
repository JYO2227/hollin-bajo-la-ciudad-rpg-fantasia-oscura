(function (H) {
  'use strict';

  H.SCENES_IDS = ['celda', 'pasillo', 'cocina', 'biblioteca', 'alcantarilla', 'cripta', 'umbral'];

  H.LIMB = {
    ad: 'brazo derecho',
    ai: 'brazo izquierdo',
    pd: 'pierna derecha',
    pi: 'pierna izquierda'
  };

  H.MAD = [
    'Las paredes respiran contigo, medio segundo tarde.',
    'Alguien susurra tu nombre. No lo recuerdas, pero sabes que es el tuyo.',
    'Tus manos ya no te parecen tuyas.',
    'Cuentas tus dedos. Siempre salen de más.',
    'El hollín se acomoda en tus cicatrices como si conociera el camino.'
  ];

  H.ENEMIGOS = {
    rata: { n: 'La rata gigante', hp: 8, dmg: [1, 3], miedo: 2 },
    monje: { n: 'El monje sin lengua', hp: 14, dmg: [2, 5], miedo: 4 },
    hambriento: { n: 'El Hambriento', hp: 20, dmg: [3, 6], miedo: 6 },
    guardian: { n: 'El Guardián del Umbral', hp: 24, dmg: [4, 7], miedo: 8 }
  };

  H.ITEMS = {
    'pan duro': 'Pan duro: −35 de hambre al comerlo.',
    daga: 'Daga: más daño si te queda al menos un brazo.',
    'llave de hueso': 'Llave de hueso: abre el Umbral sin pelear.',
    'diario del monje': 'Diario: guarda la última palabra del monje.'
  };
})(window.HOLLIN || (window.HOLLIN = {}));
