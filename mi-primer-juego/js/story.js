// Crónicas sin publicar: los guiones de las cinemáticas que abren cada nivel ("caso-nivel").
// Cada toma mueve la cámara del nivel (de fondo) y pone a actuar a los personajes delante.
//   at:    a dónde mira la cámara: 'board', 'killer', 'victims', 'sober', 'final', 'lovers' o 'decor:X'
//   zoom:  acercamiento (1 = tablero completo)
//   tag:   rótulo de lugar y hora en la barra de arriba
//   text:  narración (subtítulo); face/who: retrato y nombre de quien habla; fx: 'whisper' (aparición)
//   clear: true limpia a los personajes de la toma anterior
//   cast:  personajes u objetos que entran: { id, tex, x, y, scale, flip, from, delay, dur, run }
//          from: 'left' | 'right' (entran caminando), 'fade', 'rise' (salen del suelo), 'drop' (caen), 'spin'
//   do:    acciones con retraso opcional (delay, ms): walk/run (x), exit (dir), face (dir), turn, say (text),
//          shake, jump, fall, notes, hearts, juggle, float, glow, loom, sharpen, smoke,
//          photo, flash, lightning, blackout, rain, rec (grabación), sepia (recuerdo),
//          dark (fondo oscuro detrás de la escena), push (acercamiento lento a un objeto)
//   hold:  tiempo mínimo de la toma (ms), para que se vean las acciones largas
// El piso de la escena está a la altura de los pies de los personajes; "y" sirve para objetos que flotan.
const STORY = {
    // ---------- Presentación: el periodista sin nombre ----------
    intro: [
        { at: 'board', zoom: 1, tag: 'UN LUGAR QUE NO PUEDO DECIR  ·  PASADA LA MEDIANOCHE',
          text: 'Una sala a oscuras. Un escritorio, un micrófono encendido y alguien que prefiere no mostrar la cara.',
          cast: [{ id: 'desk', tex: 'newsDesk', x: 400, scale: 1.6, from: 'fade', dur: 1400 }],
          do: [{ a: 'dark' }, { id: 'desk', a: 'push' }], hold: 3600 },
        { at: 'board', zoom: 1, face: 'reporter', who: 'El periodista',
          text: '"Buenas noches. No puedo decirles mi nombre. Créanme: es mejor para todos que no lo sepan."',
          do: [{ id: 'desk', a: 'say', text: 'Sin nombres. Así funciona esto.', delay: 900, dur: 2400 }] },
        { at: 'board', zoom: 1, face: 'reporter', who: 'El periodista',
          text: '"Trabajé veinte años en la sección de crónica roja. Vi cosas que nunca salieron en el periódico."',
          cast: [{ id: 'folders', tex: 'csFolders', x: 120, scale: 1.6, from: 'drop', delay: 400 }] },
        { at: 'board', zoom: 1, face: 'reporter', who: 'El periodista',
          text: '"Cada vez que llevaba una de estas historias, el editor la guardaba en un cajón. Siempre la misma respuesta."',
          cast: [{ id: 'stamp', tex: 'csStamp', x: 400, y: 330, scale: 1.2, from: 'spin', delay: 900, dur: 500, depth: 10 }],
          do: [{ a: 'flash', delay: 1350 }], hold: 3400 },
        { at: 'board', zoom: 1, face: 'reporter', who: 'El periodista',
          text: '"Pero yo guardé copias. Todas. Las que eran demasiado feas, demasiado raras... o demasiado ciertas."',
          do: [{ id: 'stamp', a: 'exit', dir: 'right', run: true }] },
        { at: 'board', zoom: 1, face: 'reporter', who: 'El periodista',
          text: '"Esta noche se las voy a contar, una por una. Ustedes decidan si debieron publicarse."',
          do: [{ id: 'desk', a: 'glow', color: 'red', size: 2.4, dy: 0.7 }, { a: 'blackout', delay: 1600 }], hold: 3000 }
    ],

    // ---------- Caso 1 · Quito: el Sargento de la Central ----------
    '1-1': [
        { at: 'board', zoom: 1, tag: 'CRÓNICA SIN PUBLICAR N.º 1', face: 'reporter', who: 'El periodista',
          text: '"La primera pasó en Quito, alrededor de la Universidad Central. El editor la leyó y me dijo: con la policía no se mete nadie."',
          cast: [
              { id: 'desk', tex: 'newsDesk', x: 400, scale: 1.6, from: 'fade' },
              { id: 'folders', tex: 'csFolders', x: 120, scale: 1.4, from: 'drop', delay: 300 }
          ],
          do: [{ a: 'dark' }, { id: 'desk', a: 'push' }] },
        { at: 'board', zoom: 1, face: 'reporter', who: 'El periodista',
          text: '"Tampoco puedo decirles el nombre de él. En el barrio le decían el Sargento."' },
        { at: 'board', zoom: 1, face: 'reporter', who: 'El periodista',
          text: '"Mataba con un cuchillo. El mismo que le regaló su papá cuando era niño, antes de irse de la casa y abandonarlo."' },
        { at: 'board', zoom: 1, clear: true, tag: 'QUITO  ·  FRENTE A LA UNIVERSIDAD CENTRAL  ·  2:07 AM',
          text: 'Cada fin de semana los estudiantes salen de farra por la Central. Y cada fin de semana, una patrulla da vueltas por las mismas calles.',
          cast: [
              { id: 'spit', tex: 'ffShawarma', x: 130, scale: 2, from: 'fade' },
              { id: 'sgto', tex: 'cop', x: 300, from: 'left', dur: 2600 }
          ],
          do: [{ id: 'spit', a: 'glow', color: 'warm', size: 1.2, dy: 0.5 }, { id: 'sgto', a: 'siren', delay: 200 }], hold: 3600 },
        { at: 'victims', zoom: 1.5,
          text: 'Esa noche, tres chicos se comían unos shawarmas después de la farra. Ninguno podía caminar derecho.',
          cast: [
              { id: 'a', tex: 'victimA', x: 520, from: 'right' },
              { id: 'b', tex: 'victimB', x: 610, from: 'right', delay: 200 },
              { id: 'c', tex: 'victimC', x: 700, from: 'right', delay: 400 }
          ],
          do: [
              { id: 'a', a: 'notes', delay: 1700 }, { id: 'b', a: 'notes', delay: 1800 }, { id: 'c', a: 'notes', delay: 1900 },
              { id: 'b', a: 'say', text: '¡Uno más y nos vamos!', delay: 2000 },
              { id: 'sgto', a: 'walk', x: 400, delay: 3000 },
              { id: 'sgto', a: 'say', text: 'Documentos, jóvenes.', delay: 3900 }
          ], hold: 5600 },
        { at: 'decor:G', zoom: 1.6,
          text: 'Al dueño del local lo tenía amenazado: o cerraba, se iba a su casa y dejaba a los chicos adentro, o le clausuraba el negocio.',
          do: [
              { id: 'sgto', a: 'walk', x: 230, face: 'left' },
              { id: 'sgto', a: 'say', text: 'Váyase a su casa, veci. Yo cierro.', delay: 1300, dur: 2400 }
          ], hold: 4400 },
        { at: 'killer', zoom: 1.9, face: 'cop', who: 'El Sargento', text: '"Tranquilos. Mañana no se van a acordar de nada. Y nadie se va a acordar de ustedes."',
          do: [
              { a: 'blackout', delay: 600 },
              { id: 'sgto', a: 'loom', delay: 1000 },
              { id: 'a', a: 'jump', delay: 1200 }, { id: 'b', a: 'shake', delay: 1200 }, { id: 'c', a: 'jump', delay: 1300 }
          ], hold: 2800 }
    ],
    '1-2': [
        { at: 'board', zoom: 1, tag: 'CALLES DE LA UNIVERSIDAD CENTRAL  ·  11:50 PM', clear: true,
          text: 'Los desaparecidos ya eran cuatro. En la estación, el caso se archivó como siempre: "se fueron de farra y no volvieron".',
          cast: [
              { id: 'l1', tex: 'stLamp', x: 140, scale: 2, from: 'fade' },
              { id: 'd', tex: 'victimD', x: 480, from: 'left' },
              { id: 'e', tex: 'victimE', x: 570, from: 'left', delay: 200 }
          ],
          do: [
              { id: 'l1', a: 'glow', color: 'warm', size: 1.3, dx: 30, dy: 0.85 },
              { a: 'rain' },
              { id: 'e', a: 'say', text: '¿Supiste de los de Derecho?', delay: 2200 }, { id: 'd', a: 'shake', delay: 3400 }
          ], hold: 4400 },
        { at: 'decor:S', zoom: 1.7,
          text: 'A esa hora ya no pasan buses. Solo la patrulla, despacio, con las luces apagadas.',
          cast: [
              { id: 'stop', tex: 'stBusStop', x: 690, scale: 2, from: 'fade' },
              { id: 'sgto', tex: 'cop', x: 690, from: 'fade', delay: 900, flip: true }
          ],
          do: [{ id: 'd', a: 'face', dir: 'right', delay: 1400 }, { id: 'e', a: 'face', dir: 'right', delay: 1500 }], hold: 3400 },
        { at: 'victims', zoom: 1.4,
          text: 'Más allá, otros dos seguían con una botella en la vereda, celebrando el fin de los exámenes.',
          cast: [
              { id: 'f', tex: 'victimF', x: 250, from: 'left' },
              { id: 'g', tex: 'victimG', x: 340, from: 'left', delay: 300 }
          ],
          do: [
              { id: 'f', a: 'notes', delay: 1300 }, { id: 'g', a: 'notes', delay: 1400 },
              { id: 'g', a: 'say', text: '¡Salud por los exámenes!', delay: 1600 }
          ] },
        { at: 'killer', zoom: 1.9, face: 'cop', who: 'El Sargento', text: '"¿Tomando en la vía pública? Eso se paga, muchachos."',
          do: [
              { id: 'sgto', a: 'walk', x: 600, face: 'left' }, { id: 'sgto', a: 'siren', delay: 700 },
              { id: 'sgto', a: 'loom', delay: 900 }, { a: 'lightning', delay: 1000 },
              { id: 'd', a: 'jump', delay: 1100 }, { id: 'e', a: 'jump', delay: 1200 }, { id: 'f', a: 'shake', delay: 1200 }
          ], hold: 2600 }
    ],
    '1-3': [
        { at: 'board', zoom: 1, tag: 'UN BAR A DOS CUADRAS DE LA CENTRAL  ·  3:30 AM', clear: true,
          text: 'El bar de la esquina nunca cierra a la hora. Los estudiantes lo saben. El Sargento también.',
          cast: [
              { id: 'counter', tex: 'brCounter', x: 140, scale: 2, from: 'fade' },
              { id: 'taps', tex: 'brTaps', x: 268, scale: 2, from: 'fade' },
              { id: 'a', tex: 'victimA', x: 440, from: 'right' },
              { id: 'b', tex: 'victimB', x: 530, from: 'right', delay: 250 }
          ],
          do: [{ id: 'a', a: 'notes', delay: 1500 }, { id: 'b', a: 'notes', delay: 1600 }, { id: 'b', a: 'say', text: '¡Otra jarra, porfa!', delay: 1800 }] },
        { at: 'decor:Q', zoom: 1.7,
          text: 'Al dueño del bar le cobraba vacuna. Esa noche le ordenó salir por la puerta de atrás y dejar a los chicos adentro.',
          cast: [{ id: 'sgto', tex: 'cop', x: 330, from: 'left', dur: 1400 }],
          do: [{ id: 'sgto', a: 'face', dir: 'left', delay: 1500 }, { id: 'sgto', a: 'say', text: 'Váyase por atrás. Y usted no vio nada.', delay: 1700, dur: 2400 }],
          hold: 4400 },
        { at: 'victims', zoom: 1.4,
          text: 'Olía a cerveza derramada y a cigarrillo. Nadie escuchó la puerta. Nadie escuchó las botas.',
          cast: [
              { id: 'juke', tex: 'brJukebox', x: 700, scale: 2, from: 'fade' },
              { id: 'c', tex: 'victimC', x: 620, from: 'right' }
          ],
          do: [
              { id: 'juke', a: 'glow', color: 'red', size: 1, dy: 0.6 },
              { id: 'c', a: 'notes', delay: 1300 },
              { a: 'blackout', delay: 2000 },
              { id: 'c', a: 'say', text: '¿Quién apagó la luz?', delay: 2600 }
          ], hold: 4200 },
        { at: 'lovers', zoom: 1.9,
          text: 'En el baño, dos de ellos estaban demasiado ocupados el uno con el otro como para darse cuenta de nada.',
          cast: [
              { id: 'g', tex: 'finalGirl', x: 540, from: 'fade' },
              { id: 'h', tex: 'victimH', x: 590, from: 'fade', flip: true }
          ],
          do: [{ id: 'g', a: 'hearts', delay: 400 }, { id: 'h', a: 'hearts', delay: 500 }] },
        { at: 'killer', zoom: 1.9, face: 'cop', who: 'El Sargento', text: '"Ya cerramos, jóvenes. Para ustedes, se cerró todo."',
          cast: [{ id: 'sgto', tex: 'cop', x: 360, from: 'fade' }],
          do: [
              { id: 'sgto', a: 'loom', delay: 300 },
              { id: 'a', a: 'jump', delay: 600 }, { id: 'b', a: 'shake', delay: 600 }, { id: 'c', a: 'jump', delay: 700 }
          ], hold: 2800 }
    ],
    '1-4': [
        { at: 'board', zoom: 1, tag: 'UNIVERSIDAD CENTRAL  ·  EL CAMPUS  ·  4:30 AM', clear: true,
          text: 'Después de la farra, algunos se metían al campus a dormir la borrachera en las bancas. Total, ¿quién iba a revisar?',
          cast: [
              { id: 'statue', tex: 'ucStatue', x: 400, scale: 2, from: 'fade' },
              { id: 'a', tex: 'victimA', x: 200, from: 'left' },
              { id: 'b', tex: 'victimB', x: 280, from: 'left', delay: 200 }
          ],
          do: [{ id: 'a', a: 'notes', delay: 1500 }, { id: 'b', a: 'notes', delay: 1600 }, { id: 'b', a: 'say', text: 'Aquí nadie nos ve...', delay: 1800 }] },
        { at: 'victims', zoom: 1.4,
          text: 'La niebla bajó del Pichincha. Los faroles del campus apenas alumbraban.',
          cast: [
              { id: 'c', tex: 'victimC', x: 560, from: 'right' },
              { id: 'd', tex: 'victimD', x: 640, from: 'right', delay: 200 },
              { id: 'h', tex: 'victimH', x: 720, from: 'right', delay: 400 }
          ],
          do: [{ id: 'c', a: 'notes', delay: 1500 }, { id: 'd', a: 'notes', delay: 1600 }, { id: 'h', a: 'notes', delay: 1700 }] },
        { at: 'killer', zoom: 1.9, face: 'cop', who: 'El Sargento', text: '"Aquí no se puede estar, jóvenes. Acompáñenme."',
          cast: [{ id: 'sgto', tex: 'cop', x: 420, from: 'fade' }],
          do: [
              { id: 'sgto', a: 'siren', delay: 200 }, { id: 'sgto', a: 'loom', delay: 500 },
              { id: 'b', a: 'jump', delay: 800 }, { id: 'c', a: 'jump', delay: 850 }, { id: 'd', a: 'shake', delay: 900 }
          ], hold: 2600 }
    ],
    '1-5': [
        { at: 'board', zoom: 1, tag: 'CRÓNICA SIN PUBLICAR N.º 1  ·  EL BORRADOR', clear: true, face: 'reporter', who: 'El periodista',
          text: '"Yo tenía fotos de la patrulla. El editor las vio, se puso pálido y guardó todo en un cajón. Esa misma semana, el Sargento volvió a salir."',
          cast: [{ id: 'paper', tex: 'csNews', x: 400, y: 420, scale: 1.2, from: 'spin', dur: 1100 }], hold: 4000 },
        { at: 'decor:C', zoom: 1.6, clear: true, tag: 'FIESTAS DE QUITO  ·  LA CALLE DE LA UNIVERSIDAD',
          text: 'En fiestas de Quito, la chiva pasó por la calle de la universidad. Canelazo, banda, música a todo volumen y nadie sobrio.',
          cast: [
              { id: 'chiva', tex: 'chiva', x: 470, scale: 2, from: 'left', dur: 2200 },
              { id: 'canelazo', tex: 'stCanelazo', x: 120, scale: 2, from: 'fade' }
          ],
          do: [{ id: 'chiva', a: 'glow', color: 'warm', size: 1.6, dy: 0.5, delay: 2200 }, { id: 'canelazo', a: 'smoke', delay: 600 }], hold: 4000 },
        { at: 'victims', zoom: 1.4,
          text: 'Cinco estudiantes se bajaron de la chiva a seguir la farra en la calle.',
          cast: [
              { id: 'e', tex: 'victimE', x: 300, from: 'fade' },
              { id: 'f', tex: 'victimF', x: 380, from: 'fade', delay: 150 },
              { id: 'g', tex: 'victimG', x: 560, from: 'fade', delay: 300 },
              { id: 'i', tex: 'victimI', x: 640, from: 'fade', delay: 450 }
          ],
          do: [
              { id: 'e', a: 'notes', delay: 700 }, { id: 'f', a: 'notes', delay: 800 }, { id: 'g', a: 'notes', delay: 900 }, { id: 'i', a: 'notes', delay: 1000 },
              { id: 'f', a: 'say', text: '¡Que viva Quito!', delay: 1300 }
          ], hold: 3600 },
        { at: 'killer', zoom: 1.9, face: 'cop', who: 'El Sargento',
          text: '"Este cuchillo me lo dio mi papá antes de largarse. Es lo único que me dejó. Se acabó la fiesta, jóvenes."',
          cast: [{ id: 'sgto', tex: 'cop', x: 470, from: 'fade' }],
          do: [
              { id: 'sgto', a: 'siren' },
              { id: 'sgto', a: 'loom', delay: 700 },
              { id: 'e', a: 'jump', delay: 1000 }, { id: 'f', a: 'jump', delay: 1050 }, { id: 'i', a: 'shake', delay: 1100 }
          ], hold: 2800 }
    ],

    // Cómo terminó la historia del Sargento
    '1-5-fin': [
        { at: 'board', zoom: 1, clear: true, tag: 'CÓMO TERMINÓ', face: 'reporter', who: 'El periodista',
          text: '"Al Sargento nunca lo investigaron. Sigue libre. Sigue de uniforme."',
          cast: [{ id: 'desk', tex: 'newsDesk', x: 400, scale: 1.6, from: 'fade' }],
          do: [{ a: 'dark' }, { id: 'desk', a: 'push' }] },
        { at: 'board', zoom: 1, face: 'reporter', who: 'El periodista',
          text: '"Desde esas fiestas no han aparecido nuevas víctimas. Nadie sabe por qué. Yo no me confío."' },
        { at: 'board', zoom: 1, clear: true, tag: 'QUITO  ·  FRENTE A LA UNIVERSIDAD CENTRAL  ·  HOY',
          text: 'Cada fin de semana los estudiantes siguen saliendo de farra por la Central. Y una patrulla sigue dando vueltas por las mismas calles.',
          cast: [
              { id: 'lamp', tex: 'stLamp', x: 620, scale: 2, from: 'fade' },
              { id: 'sgto', tex: 'cop', x: 400, from: 'left', dur: 2600 }
          ],
          do: [
              { id: 'lamp', a: 'glow', color: 'warm', size: 1.3, dx: 30, dy: 0.85 },
              { id: 'sgto', a: 'siren', delay: 300 }, { id: 'sgto', a: 'face', dir: 'right', delay: 2700 },
              { a: 'blackout', delay: 3600 }
          ], hold: 4800 }
    ],

    // ---------- Caso 2 · Ibarra: las cruces del río Tahuando ----------
    '2-1': [
        { at: 'board', zoom: 1, tag: 'CRÓNICA SIN PUBLICAR N.º 2', face: 'reporter', who: 'El periodista',
          text: '"Esta me la mandaron a archivar el mismo día que la entregué. Ibarra, a orillas del río Tahuando. Unos chicos que soñaban con vivir del cine y nunca volvieron."',
          cast: [
              { id: 'desk', tex: 'newsDesk', x: 400, scale: 1.6, from: 'fade' },
              { id: 'folders', tex: 'csFolders', x: 120, scale: 1.4, from: 'drop', delay: 300 }
          ],
          do: [{ a: 'dark' }, { id: 'desk', a: 'push' }] },
        { at: 'board', zoom: 1, clear: true, tag: 'IBARRA  ·  ORILLAS DEL RÍO TAHUANDO  ·  11:40 PM',
          text: 'Un grupo de Ibarra que hacía cortos con lo poco que tenía, soñando con algún día vivir del cine. Tenían otra casa conseguida para grabar su película de terror, con permiso del dueño y todo.',
          cast: [
              { id: 'dir', tex: 'crewDirector', x: 330, from: 'left' },
              { id: 'prod', tex: 'crewProducer', x: 430, from: 'right' }
          ],
          do: [
              { id: 'prod', a: 'say', text: 'El dueño nos quedó mal...', delay: 1600 },
              { id: 'dir', a: 'jump', delay: 3000 },
              { id: 'dir', a: 'say', text: '¿Hoy? ¡¿El mismo día?!', delay: 3200 }
          ], hold: 4800 },
        { at: 'board', zoom: 1, clear: true,
          text: 'Les quedaron mal el mismo día del rodaje. Con todo el equipo cargado en la furgoneta, salieron a buscar otra locación esa misma noche. Siguieron el río Tahuando hasta las afueras.',
          cast: [{ id: 'van', tex: 'ibVan', x: 330, scale: 2, from: 'left', dur: 2400 }], hold: 3800 },
        { at: 'decor:K', zoom: 1.8,
          text: 'La única luz en kilómetros venía de una casa sola a la orilla del Tahuando. Un señor con un farol salió a recibirlos.',
          cast: [
              { id: 'scout', tex: 'crewScout', x: 470, from: 'fade' },
              { id: 'cam', tex: 'crewCamera', x: 545, from: 'fade', delay: 200 },
              { id: 'sound', tex: 'crewSound', x: 615, from: 'fade', delay: 400 },
              { id: 'efrain', tex: 'efrain', x: 720, from: 'right', delay: 1400, dur: 1400, flip: true }
          ],
          do: [
              { id: 'cam', a: 'say', text: '¿Hola? ¿Hay alguien?', delay: 900 },
              { id: 'efrain', a: 'glow', color: 'warm', dx: -20, dy: 0.45, delay: 2900 },
              { id: 'scout', a: 'face', dir: 'right', delay: 2900 }
          ], hold: 4400 },
        { at: 'decor:U', zoom: 1.6,
          text: 'En su patio: decenas de cruces de madera. Sin nombres. Sin fechas. Los de locaciones empezaron a tomar fotos.',
          cast: [
              { id: 'x1', tex: 'ibCrossA', x: 120, scale: 1.8, from: 'rise' },
              { id: 'x2', tex: 'ibCrossB', x: 220, scale: 1.8, from: 'rise', delay: 250 },
              { id: 'x3', tex: 'ibCrossC', x: 320, scale: 1.8, from: 'rise', delay: 500 }
          ],
          do: [
              { id: 'scout', a: 'face', dir: 'left', delay: 900 },
              { id: 'scout', a: 'say', text: '¡Perfecto! ¡Es perfecto!', delay: 1000 },
              { id: 'scout', a: 'photo', delay: 2200 }, { id: 'cam', a: 'face', dir: 'left', delay: 2300 }
          ], hold: 3600 },
        { at: 'killer', zoom: 1.9, face: 'efrain', who: 'Don Efraín', text: '"Graben nomás lo que quieran, mijitos. Por aquí nunca viene nadie."',
          do: [{ id: 'efrain', a: 'walk', x: 680, face: 'left' }, { id: 'efrain', a: 'say', text: 'Pasen, pasen...', delay: 900 }] },
        { at: 'board', zoom: 1.2,
          text: 'Estaban demasiado ocupados bajando el equipo, armando luces y ensayando escenas como para fijarse en lo que hacía Don Efraín.',
          cast: [
              { id: 'tripod', tex: 'ibTripod', x: 430, scale: 1.8, from: 'drop' },
              { id: 'light', tex: 'ibLightStand', x: 330, scale: 1.8, from: 'drop', delay: 300 }
          ],
          do: [
              { id: 'light', a: 'glow', color: 'warm', size: 1.2, dy: 0.85, delay: 700 },
              { id: 'scout', a: 'walk', x: 380, delay: 200 }, { id: 'cam', a: 'walk', x: 480, delay: 400 },
              { id: 'sound', a: 'say', text: '¡Pásenme ese cable!', delay: 1200 },
              { id: 'efrain', a: 'walk', x: 760, delay: 600 }, { id: 'efrain', a: 'face', dir: 'left', delay: 1500 },
              { id: 'efrain', a: 'sharpen', delay: 1800 }
          ], hold: 4800 },
        { at: 'killer', zoom: 2.1, face: 'brotherHead', who: 'Aurelio', fx: 'whisper', text: '"Vieron las cruces, Efraín. Van a hablar."',
          cast: [{ id: 'head', tex: 'brotherHead', x: 740, y: 300, scale: 1, from: 'fade' }],
          do: [{ id: 'head', a: 'float', delay: 500 }, { id: 'head', a: 'glow', color: 'cold', size: 1, dy: 0.5 }, { id: 'efrain', a: 'face', dir: 'right', delay: 600 }] }
    ],
    '2-2': [
        { at: 'board', zoom: 1, tag: 'LA SEGUNDA NOCHE  ·  JUNTO AL RÍO TAHUANDO', clear: true,
          text: 'El resto del grupo llegó para empezar a grabar: esta película iba a ser la que por fin los sacara adelante. Don Efraín prendió una fogata junto al río Tahuando.',
          cast: [
              { id: 'fire', tex: 'cmFire', x: 400, scale: 2.2, from: 'fade' },
              { id: 'efrain', tex: 'efrain', x: 520, from: 'right', delay: 300 }
          ],
          do: [{ id: 'fire', a: 'glow', color: 'warm', size: 2, dy: 0.4 }], hold: 3400 },
        { at: 'decor:D', zoom: 1.9,
          text: 'Y destapó sus puntas caseras: trago de caña sacado de su propio alambique. Quema hasta el fondo.',
          cast: [{ id: 'jugs', tex: 'ibJugs', x: 610, scale: 1.8, from: 'drop' }],
          do: [{ id: 'efrain', a: 'face', dir: 'left', delay: 700 }, { id: 'efrain', a: 'say', text: '¡Salud, mijitos!', delay: 900 }], hold: 3200 },
        { at: 'victims', zoom: 1.4,
          text: 'Casi todos tomaron. Música, risas y el Tahuando rugiendo en la oscuridad. Nadie preguntó por los de locaciones.',
          cast: [
              { id: 'actor', tex: 'crewActor', x: 120, from: 'left' },
              { id: 'cam', tex: 'crewCamera', x: 200, from: 'left', delay: 200 },
              { id: 'gaffer', tex: 'crewGaffer', x: 280, from: 'left', delay: 400 }
          ],
          do: [
              { id: 'actor', a: 'notes', delay: 1500 }, { id: 'cam', a: 'notes', delay: 1600 }, { id: 'gaffer', a: 'notes', delay: 1700 },
              { id: 'actor', a: 'say', text: '¡Otra puntita!', delay: 2000 }
          ], hold: 3800 },
        { at: 'sober', zoom: 1.6,
          text: 'Pero unos pocos no tomaron. Vieron la tierra recién removida junto a las cruces... y el lodo en sus botas.',
          cast: [
              { id: 'prod', tex: 'crewProducer', x: 690, from: 'right' },
              { id: 'sound', tex: 'crewSound', x: 760, from: 'right', delay: 200 }
          ],
          do: [
              { id: 'prod', a: 'face', dir: 'left', delay: 1300 },
              { id: 'prod', a: 'say', text: '¿Y los de locaciones?', delay: 1400 },
              { id: 'sound', a: 'shake', delay: 2600 }
          ], hold: 4000 },
        { at: 'killer', zoom: 2.1, face: 'brotherHead', who: 'Aurelio', fx: 'whisper', text: '"Los sanos van a correr, ñaño. Haz que corran hacia ti."',
          cast: [{ id: 'head', tex: 'brotherHead', x: 520, y: 290, scale: 1, from: 'fade' }],
          do: [{ id: 'head', a: 'float', delay: 500 }, { id: 'head', a: 'glow', color: 'cold', size: 1, dy: 0.5 }, { id: 'efrain', a: 'face', dir: 'right' }] }
    ],
    '2-3': [
        { at: 'board', zoom: 1, tag: 'EL TERCER DÍA  ·  LLUVIA', clear: true,
          text: 'Nadie lograba comunicarse con los desaparecidos. El director siguió grabando igual: "Seguro se fueron a sus casas. No podemos parar ahora".',
          cast: [
              { id: 'dir', tex: 'crewDirector', x: 300, from: 'left' },
              { id: 'clap', tex: 'crewClapper', x: 390, from: 'left', delay: 250 }
          ],
          do: [{ a: 'rain' }, { id: 'dir', a: 'say', text: '¡Seguimos grabando!', delay: 1700 }] },
        { at: 'decor:M', zoom: 1.8,
          text: 'Pusieron la cámara entre las cruces. La mejor toma de todo el corto.',
          cast: [
              { id: 'x1', tex: 'ibCrossA', x: 110, scale: 1.8, from: 'rise' },
              { id: 'x2', tex: 'ibCrossC', x: 200, scale: 1.8, from: 'rise', delay: 200 },
              { id: 'tripod', tex: 'ibTripod', x: 510, scale: 1.8, from: 'fade' },
              { id: 'cam', tex: 'crewCamera', x: 580, from: 'right', delay: 300 }
          ],
          do: [{ id: 'clap', a: 'say', text: 'Escena 4, toma 1. ¡Acción!', delay: 1600 }, { id: 'dir', a: 'face', dir: 'left', delay: 1500 }], hold: 3600 },
        { at: 'decor:W', zoom: 1.8,
          text: 'Entonces el sonidista lo escuchó en sus audífonos: la voz de un hombre dentro de la casa. Pero Don Efraín vive solo.',
          cast: [{ id: 'sound', tex: 'crewSound', x: 690, from: 'right' }],
          do: [
              { a: 'lightning', delay: 1200 },
              { id: 'sound', a: 'jump', delay: 1500 },
              { id: 'sound', a: 'say', text: '¿Con quién habla?', delay: 1900 }
          ], hold: 3800 },
        { at: 'decor:K', zoom: 1.8, clear: true,
          text: 'En la lavandería de piedra, Don Efraín afilaba su machete como le enseñó su papá. A él y a su hermano.',
          cast: [
              { id: 'sink', tex: 'ydSink', x: 280, scale: 2, from: 'fade' },
              { id: 'efrain', tex: 'efrain', x: 400, from: 'fade', delay: 300, flip: true }
          ],
          do: [{ a: 'rain' }, { id: 'efrain', a: 'sharpen', delay: 800 }], hold: 3200 },
        { at: 'killer', zoom: 2.1, face: 'brotherHead', who: 'Aurelio', fx: 'whisper', text: '"Treinta años bajo estas cruces, Efraín. Dame compañía."',
          cast: [{ id: 'head', tex: 'brotherHead', x: 520, y: 300, scale: 1, from: 'fade' }],
          do: [
              { id: 'head', a: 'float', delay: 500 }, { id: 'head', a: 'glow', color: 'cold', size: 1, dy: 0.5 },
              { a: 'lightning', delay: 1200 }, { id: 'efrain', a: 'face', dir: 'right', delay: 300 }
          ] }
    ],
    '2-4': [
        { at: 'board', zoom: 1, tag: 'LA TERCERA NOCHE  ·  EL TRAPICHE', clear: true,
          text: 'La creciente del Tahuando se llevó el camino. Los sobrevivientes se escondieron en el trapiche viejo, donde Don Efraín destila sus puntas.',
          cast: [
              { id: 'still', tex: 'tpStill', x: 160, scale: 2, from: 'fade' },
              { id: 'makeup', tex: 'crewMakeup', x: 420, from: 'right', run: true },
              { id: 'gaffer', tex: 'crewGaffer', x: 510, from: 'right', run: true, delay: 200 },
              { id: 'scout', tex: 'crewScout', x: 600, from: 'right', run: true, delay: 400 }
          ],
          do: [
              { id: 'still', a: 'glow', color: 'warm', size: 1.4, dy: 0.3 },
              { a: 'lightning', delay: 1800 },
              { id: 'makeup', a: 'shake', delay: 2000 }, { id: 'scout', a: 'shake', delay: 2000 }
          ], hold: 3600 },
        { at: 'decor:M', zoom: 1.9,
          text: 'Entre los costales encontraron la cámara de los de locaciones. Casi sin batería. Todavía grabando.',
          cast: [{ id: 'tripod', tex: 'ibTripod', x: 700, scale: 1.8, from: 'fade' }],
          do: [
              { id: 'gaffer', a: 'walk', x: 630, delay: 400 },
              { id: 'gaffer', a: 'say', text: '¡Todavía está grabando!', delay: 1600 }
          ], hold: 3400 },
        { at: 'victims', zoom: 1.4, clear: true,
          text: 'El video mostraba a Don Efraín de noche, riéndose, hablándole a algo sobre una mesa. Y lo que estaba sobre la mesa le contestaba.',
          cast: [
              { id: 'table', tex: 'shTable', x: 470, scale: 2, from: 'fade' },
              { id: 'head', tex: 'brotherHead', x: 470, y: 360, scale: 0.9, from: 'fade', delay: 300 },
              { id: 'efrain', tex: 'efrain', x: 330, from: 'fade', delay: 300 }
          ],
          do: [
              { a: 'rec' },
              { id: 'efrain', a: 'say', text: 'Jejeje... ¿verdad, ñaño?', delay: 1200 },
              { id: 'head', a: 'say', text: 'Verdad, Efraín.', delay: 3000 }
          ], hold: 4800 },
        { at: 'killer', zoom: 1.9, face: 'efrain', who: 'Don Efraín', text: '"No tengan miedo, mijitos. Mi ñaño solo quiere conocerlos."',
          clear: true,
          cast: [
              { id: 'makeup', tex: 'crewMakeup', x: 170, from: 'fade' },
              { id: 'scout', tex: 'crewScout', x: 640, from: 'fade' },
              { id: 'efrain', tex: 'efrain', x: 400, from: 'fade' }
          ],
          do: [
              { id: 'efrain', a: 'loom', delay: 200 },
              { id: 'makeup', a: 'jump', delay: 600 }, { id: 'scout', a: 'jump', delay: 650 },
              { id: 'makeup', a: 'shake', delay: 1100 }, { id: 'scout', a: 'shake', delay: 1100 }
          ] }
    ],
    '2-5': [
        { at: 'board', zoom: 1, tag: 'LA CASA JUNTO AL RÍO TAHUANDO', clear: true,
          text: 'Los últimos del equipo corrieron hacia la casa. Olía a cera de vela, a tierra húmeda y a trago de caña.',
          cast: [
              { id: 'dir', tex: 'crewDirector', x: 220, from: 'left', run: true },
              { id: 'prod', tex: 'crewProducer', x: 300, from: 'left', run: true, delay: 200 },
              { id: 'dani', tex: 'finalGirl', x: 380, from: 'left', run: true, delay: 400 }
          ],
          do: [{ id: 'dani', a: 'say', text: '¡Cierren la puerta!', delay: 1600 }] },
        { at: 'decor:A', zoom: 2,
          text: 'En el altar, entre velas y un rosario: la cabeza de Aurelio, el hermano mayor de Don Efraín.',
          cast: [
              { id: 'altar', tex: 'shAltar', x: 590, scale: 2.2, from: 'fade' },
              { id: 'head', tex: 'brotherHead', x: 590, y: 418, scale: 0.75, from: 'fade', delay: 600 }
          ],
          do: [
              { id: 'altar', a: 'glow', color: 'warm', size: 1.6, dy: 0.6 },
              { id: 'dani', a: 'jump', delay: 1300 }, { id: 'prod', a: 'jump', delay: 1350 },
              { id: 'dir', a: 'say', text: '¡¿Qué es eso?!', delay: 1500 }
          ], hold: 3400 },
        { at: 'decor:A', zoom: 2.2, clear: true,
          text: 'En 1994 pelearon por un pedazo de tierra a la orilla del Tahuando. Ganó Efraín. Enterró el cuerpo bajo la primera cruz y se quedó con la cabeza.',
          cast: [
              { id: 'efrain', tex: 'efrain', x: 300, from: 'left', dur: 1600 },
              { id: 'x1', tex: 'ibCrossA', x: 480, scale: 2, from: 'rise', delay: 1800 }
          ],
          do: [{ a: 'sepia' }, { a: 'flash', delay: 1500 }, { id: 'efrain', a: 'face', dir: 'right', delay: 1700 }], hold: 4400 },
        { at: 'decor:A', zoom: 2.3, clear: true, face: 'brotherHead', who: 'Aurelio', fx: 'whisper',
          text: '"Termina, ñaño. Después volvemos a ser solo los dos. Como siempre."',
          cast: [
              { id: 'altar', tex: 'shAltar', x: 560, scale: 2.2, from: 'fade' },
              { id: 'head', tex: 'brotherHead', x: 560, y: 418, scale: 0.75, from: 'fade' },
              { id: 'dani', tex: 'finalGirl', x: 260, from: 'fade' }
          ],
          do: [{ id: 'altar', a: 'glow', color: 'warm', size: 1.6, dy: 0.6 }, { id: 'head', a: 'glow', color: 'cold', size: 0.9, dy: 0.5 }, { id: 'dani', a: 'shake', loop: true }] },
        { at: 'killer', zoom: 1.9, face: 'efrain', text: 'Don Efraín sonrió. Su hermano siempre daba buenos consejos.',
          cast: [{ id: 'efrain', tex: 'efrain', x: 400, from: 'fade' }],
          do: [{ id: 'efrain', a: 'loom', delay: 200 }, { id: 'dani', a: 'jump', delay: 700 }], hold: 2600 }
    ],

    // Cómo terminó la historia de Don Efraín
    '2-5-fin': [
        { at: 'board', zoom: 1, clear: true, tag: 'CÓMO TERMINÓ', face: 'reporter', who: 'El periodista',
          text: '"A Don Efraín se lo llevó la policía unos meses después. No por los chicos: por robarse unas reses de la hacienda vecina."',
          cast: [{ id: 'desk', tex: 'newsDesk', x: 400, scale: 1.6, from: 'fade' }],
          do: [{ a: 'dark' }, { id: 'desk', a: 'push' }] },
        { at: 'board', zoom: 1, face: 'reporter', who: 'El periodista',
          text: '"Lo encerraron por abigeato y nadie le preguntó nada más. Nunca se supo que fue él quien mató a esos chicos."' },
        { at: 'board', zoom: 1, clear: true, tag: 'ORILLAS DEL RÍO TAHUANDO  ·  HOY',
          text: 'La casa sigue sola junto al río Tahuando. Las cruces siguen en el patio. Nadie se acerca.',
          cast: [
              { id: 'house', tex: 'ibHouse', x: 560, scale: 2.4, from: 'fade' },
              { id: 'x1', tex: 'ibCrossA', x: 120, scale: 1.8, from: 'rise', delay: 400 },
              { id: 'x2', tex: 'ibCrossB', x: 220, scale: 1.8, from: 'rise', delay: 650 },
              { id: 'x3', tex: 'ibCrossC', x: 320, scale: 1.8, from: 'rise', delay: 900 }
          ],
          do: [{ a: 'rain' }, { a: 'lightning', delay: 2400 }], hold: 4400 },
        { at: 'board', zoom: 1, face: 'brotherHead', who: 'Aurelio', fx: 'whisper',
          text: '"¿Y ahora quién me va a hacer compañía, ñaño?"',
          cast: [{ id: 'head', tex: 'brotherHead', x: 560, y: 300, scale: 1, from: 'fade' }],
          do: [{ id: 'head', a: 'float', delay: 500 }, { id: 'head', a: 'glow', color: 'cold', size: 1, dy: 0.5 }] }
    ]
};
