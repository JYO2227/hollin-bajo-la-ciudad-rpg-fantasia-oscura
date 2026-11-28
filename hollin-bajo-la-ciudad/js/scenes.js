(function (H) {
  'use strict';

  H.createScenes = function (api) {
    function S() { return api.state(); }

    return {
      celda: {
        t: function () {
          var s = S();
          return 'Despiertas con la boca llena de hollín. La celda no tiene puerta, solo una reja ' +
            (s.f.reja ? 'abierta' : 'entreabierta') +
            ' y un nombre rayado que ya no lees como propio.';
        },
        o: function () {
          var s = S();
          var a = [];

          a.push({
            t: 'Salir por la reja',
            f: function () { s.f.reja = 1; api.go('pasillo', 4); }
          });

          if (!s.f.suelo) {
            a.push({
              t: 'Palpar el suelo',
              f: function () {
                s.f.suelo = 1;
                if (H.addItem(s, 'pan duro')) {
                  api.say('Bajo una piedra suelta: <b>pan duro</b>. Sabe a encierro.', 'good');
                } else {
                  api.say('Solo polvo y una raíz que se deshace al tocarla.');
                }
                H.sane(s, -2);
              }
            });
          }

          if (!s.f.eco) {
            a.push({
              t: 'Escuchar tras la pared',
              f: function () {
                s.f.eco = 1;
                api.say('Del otro lado responden con tu respiración, medio segundo tarde.', 'mad');
                H.sane(s, -5);
              }
            });
          }

          if (!s.f.dormir) {
            a.push({
              t: 'Volver a dormir un momento',
              f: function () {
                s.f.dormir = 1;
                H.heal(s, 2);
                H.feed(s, 6);
                H.sane(s, 7);
                api.say('Duermes sin sueños. Despiertas con menos frío y más hambre.', 'good');
              }
            });
          }
          return a;
        }
      },

      pasillo: {
        t: function () {
          return S().f.rata
            ? 'El pasillo ya no respira con dientes. Aun así, la piedra conserva el calor de algo que te siguió hasta aquí.'
            : 'El pasillo baja. A la izquierda huele a cocina; a la derecha, a papel húmedo. Delante, algo respira con demasiados dientes.';
        },
        o: function () {
          var s = S();
          var a = [];

          a.push({ t: 'Entrar en la cocina', f: function () { api.go('cocina', 4); } });
          a.push({ t: 'Bajar a la biblioteca', f: function () { api.go('biblioteca', 6); } });
          a.push({ t: 'Seguir el goteo hacia la alcantarilla', f: function () { api.go('alcantarilla', 7); } });
          a.push({ t: 'Volver a la celda', f: function () { api.go('celda', 4); } });

          if (!s.f.rata) {
            a.push({
              t: 'Ahuyentar a la rata gigante',
              f: function () {
                s.f.rata = 1;
                api.fight('rata', function () {
                  api.say('Revuelves el nido y sacas una <b>daga</b> con la empuñadura mordida.', 'good');
                  H.addItem(s, 'daga');
                  api.go('cocina', 5);
                }, function () { api.go('pasillo', 5); });
              }
            });
          }
          return a;
        }
      },

      cocina: {
        t: function () {
          return 'La cocina guarda un calor antiguo. En la olla queda una película de caldo; en la despensa, algo que pudo ser pan.';
        },
        o: function () {
          var s = S();
          var a = [];

          if (!s.f.pan) {
            a.push({
              t: 'Registrar la despensa',
              f: function () {
                s.f.pan = 1;
                H.addItem(s, 'pan duro');
                api.say('Encuentras <b>pan duro</b>. Lo guardas sin mirarlo mucho.', 'good');
              }
            });
          }

          if (!s.f.caldo) {
            a.push({
              t: 'Beber el caldo frío de la olla',
              f: function () {
                s.f.caldo = 1;
                H.heal(s, 3);
                H.feed(s, -25);
                api.say('Sabe a hierro y a algo parecido a la paciencia. Recuperas 3 de vida.', 'good');
              }
            });
          }

          a.push({ t: 'Volver al pasillo', f: function () { api.go('pasillo', 4); } });
          a.push({ t: 'Bajar por la trampilla a la cripta', f: function () { api.go('cripta', 8); } });
          return a;
        }
      },

      biblioteca: {
        t: function () {
          return 'Los estantes están llenos de libros sin páginas. Al fondo, un monje sin lengua copia tus movimientos con la precisión de quien lleva años esperando.';
        },
        o: function () {
          var s = S();
          var a = [];

          if (!s.f.diario) {
            a.push({
              t: 'Leer el diario del monje',
              f: function () {
                s.f.diario = 1;
                H.addItem(s, 'diario del monje');
                H.sane(s, -7);
                api.say('La última línea dice: <i>«Cuando el Guardián pregunte tu nombre, responde con el suyo.»</i>', 'mad');
              }
            });
          }

          if (!s.f.monje) {
            a.push({
              t: 'Enfrentar al monje sin lengua',
              f: function () {
                s.f.monje = 1;
                api.fight('monje', function () {
                  api.say('El monje cae sin hacer ruido. Bajo su lengua cortada hallas una <b>llave de hueso</b>.', 'good');
                  H.addItem(s, 'llave de hueso');
                  api.go('cripta', 7);
                }, function () { api.go('biblioteca', 5); });
              }
            });
          }

          a.push({ t: 'Volver al pasillo', f: function () { api.go('pasillo', 5); } });
          a.push({ t: 'Ir a la cripta por la escalera', f: function () { api.go('cripta', 7); } });
          return a;
        }
      },

      alcantarilla: {
        t: function () {
          return 'El agua te llega a los tobillos y se aparta como si te conociera. En el desagüe grande, algo te observa con la paciencia del hambre.';
        },
        o: function () {
          var s = S();
          var a = [];

          if (!s.f.agua) {
            a.push({
              t: 'Buscar entre el agua sucia',
              f: function () {
                s.f.agua = 1;
                if (H.addItem(s, 'llave de hueso')) {
                  api.say('Tus dedos cierran sobre una <b>llave de hueso</b>. El agua se da por vencida.', 'good');
                } else {
                  api.say('Solo encuentra una moneda derretida y un diente que no es tuyo.');
                }
                H.sane(s, -3);
              }
            });
          }

          if (!s.f.hambriento) {
            a.push({
              t: 'Darle el pan duro al Hambriento',
              disabled: !H.has(s, 'pan duro'),
              hint: H.has(s, 'pan duro') ? 'Pierdes el pan duro.' : 'Necesitas pan duro.',
              f: function () {
                H.removeItem(s, 'pan duro');
                s.f.hambriento = 1;
                H.sane(s, -8);
                api.say('Muerde el pan, no a ti. Se aparta, agradecido y todavía hambriento.', 'good');
              }
            });

            a.push({
              t: 'Enfrentar al Hambriento',
              f: function () {
                s.f.hambriento = 1;
                api.fight('hambriento', function () {
                  api.say('El Hambriento se queda quieto. Pero algo se levanta más abajo.', 'good');
                  api.go('umbral', 8);
                }, function () { api.go('alcantarilla', 6); });
              }
            });
          }

          a.push({ t: 'Subir al pasillo', f: function () { api.go('pasillo', 6); } });
          return a;
        }
      },

      cripta: {
        t: function () {
          return 'La cripta huele a cera apagada. Hay nombres escritos hasta en el techo, y todos están demasiado cerca del tuyo.';
        },
        o: function () {
          var s = S();
          var a = [];

          if (!s.f.nombres) {
            a.push({
              t: 'Leer los nombres de la pared',
              f: function () {
                s.f.nombres = 1;
                H.sane(s, -9);
                api.say('Todos los nombres son el tuyo. Menos uno, repetido mil veces: el del Guardián.', 'mad');
              }
            });
          }

          a.push({ t: 'Pasar al Umbral', f: function () { api.go('umbral', 6); } });
          a.push({ t: 'Subir a la cocina', f: function () { api.go('cocina', 7); } });
          return a;
        }
      },

      umbral: {
        t: function () {
          var s = S();
          return s.f.llaveUsada
            ? 'La puerta está abierta. Detrás no hay luz: hay una ciudad que recuerda haberte esperado.'
            : 'El Umbral es una boca de piedra. El Guardián sostiene una pregunta entre las manos, esperando que se la contestes.';
        },
        o: function () {
          var s = S();
          var a = [];

          if (s.f.llaveUsada) {
            a.push({
              t: 'Cruzar la puerta abierta',
              f: function () {
                api.finish(
                  s.f.nombres ? 'El nombre prestado' : 'La ciudad respira',
                  s.f.nombres
                    ? 'Cruzas pronunciando el nombre del Guardián. La piedra te deja pasar como a uno de los suyos, y durante un instante te alegras de ello.'
                    : 'Sales a la ciudad con las manos vacías y el hollín pegado a los dientes. Nadie te pregunta de dónde vienes.'
                );
              }
            });
            return a;
          }

          if (H.has(s, 'llave de hueso')) {
            a.push({
              t: 'Usar la llave de hueso (evitas la pelea)',
              f: function () {
                s.f.llaveUsada = 1;
                api.say('La llave encaja con un sonido de hueso que se acomoda. La puerta cede.', 'good');
              }
            });
          }

          a.push({
            t: 'Enfrentar al Guardián del Umbral',
            f: function () {
              api.fight('guardian', function () {
                if (s.f.nombres && H.has(s, 'diario del monje')) {
                  api.finish(
                    'El nombre prestado',
                    'Cuando el Guardián te pregunta tu nombre, le das el suyo. Se arrodilla. La puerta se abre hacia una ciudad que te conoce, y por primera vez no te importa.'
                  );
                } else {
                  api.finish(
                    'La ciudad respira',
                    'El Guardián cae. Detrás de él amanece una ciudad que no recuerda haberte perdido. Tú tampoco recuerdas haber vuelto.'
                  );
                }
              }, function () { api.go('cripta', 7); });
            }
          });

          if (s.f.diario || s.f.nombres) {
            a.push({
              t: 'Susurrar el nombre que no es tuyo',
              f: function () {
                H.sane(s, -18);
                api.say('El nombre se te escapa antes de que puedas defenderte. El Umbral lo repite con tu voz.', 'mad');
                if (!api.checkEnd()) {
                  api.finish(
                    'Hollín te reconoce',
                    'No hay pelea. La piedra se abre y te guarda entre sus nombres. Desde entonces, cuando alguien baja, eres la voz que susurra desde la pared.'
                  );
                }
              }
            });
          }

          a.push({ t: 'Volver a la cripta', f: function () { api.go('cripta', 6); } });
          return a;
        }
      }
    };
  };
})(window.HOLLIN || (window.HOLLIN = {}));
