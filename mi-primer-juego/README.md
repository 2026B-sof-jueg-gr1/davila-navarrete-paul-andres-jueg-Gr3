# Crónicas sin publicar

Un periodista que no puede decir su nombre trabajó veinte años en la sección de crónica roja. Guardó copias de las historias
que el editor nunca le dejó publicar, y ahora las cuenta una por una. Se presenta la primera vez que se abre el juego
(la presentación se puede volver a ver desde la pantalla de niveles) y abre cada caso desde su escritorio.

Es una antología de historias de terror ecuatorianas originales contada como juego de rompecabezas, hecha con Phaser 3.
Cada caso es una historia distinta, con su propio asesino, su ciudad y cinco niveles. El asesino se desliza en línea
recta hasta chocar con algo, y si choca con una víctima, la elimina. Una pequeña cinemática abre cada nivel y cuenta
esa parte de la historia; al terminar cada caso, un epílogo cuenta cómo terminó.

## Casos

- **Caso 1 · Quito · El Sargento de la Central.** Un policía corrupto, al que en el barrio llamaban el Sargento, mataba
  a estudiantes borrachos alrededor de la Universidad Central, con el cuchillo que le regaló su papá de niño antes de
  abandonarlo. Chantajeaba a los dueños de los locales para que se fueran y le dejaran a los chicos. Los casos se
  archivaban como "se fueron de farra". Final: el Sargento sigue libre, aunque no han aparecido nuevas víctimas.
  Todos los escenarios están en esa zona: un local de shawarmas frente a la Central, calles solitarias, un bar,
  el campus de noche y la calle de la universidad en fiestas de Quito, con la chiva.
- **Caso 2 · Ibarra · Las cruces del río Tahuando.** Un grupo de Ibarra que hacía cortos y películas con la esperanza de vivir del cine iba a grabar
  su película de terror en otra casa, pero el mismo día el dueño les quedó mal. Buscando otra locación llegan a la casa de Don Efraín, a orillas del río Tahuando, donde el patio está lleno de cruces.
  Él los va matando uno a uno, guiado por la cabeza de su hermano Aurelio, a quien mató en 1994 y con quien todavía habla. Final: a Don Efraín se lo llevó la policía por
  robar ganado y nunca se supo que fue él.
  Escenarios: las orillas del río Tahuando, la fogata con puntas caseras, el patio de las cruces bajo la lluvia, el
  trapiche viejo y la casa con el altar de Aurelio.

## Reglas

- Los niveles se abren uno a uno desde la pantalla de niveles, y cerrar un caso abre el siguiente.
- Elimina a todas las víctimas sin pasarte del límite de movimientos; si se acaban, el nivel se reinicia.
- Luego aparece el último sobreviviente: tienes pocos movimientos para alcanzarlo (se muestran en pantalla).
- Al alcanzarlo, detén la aguja en la zona verde 3 veces seguidas.
- Si escapa, el nivel cuenta como superado, pero con menos puntos.
- Las víctimas sin notas musicales están sobrias: si el asesino se para a su lado, huyen en línea recta.
- En el caso 2, presiona Espacio y la cabeza de Aurelio marca los siguientes 5 pasos de la mejor ruta (3 usos por nivel).

## Controles

Flechas o WASD para moverte, Z para deshacer, R para reiniciar, Esc para volver a la pantalla de niveles.
Durante una cinemática: Espacio, Enter o un toque pasan a la siguiente toma; Esc la salta (no se repite al reintentar).
En pantallas táctiles: desliza para moverte y toca para atacar.

## Cómo correrlo

Abre `index.html` con Live Server (VS Code). Se necesita internet para cargar Phaser y las fuentes.

## Estructura

- `js/config.js`: constantes, niveles, temas de los escenarios y casos
- `js/story.js`: el guion de cada cinemática (tomas de cámara y subtítulos), fácil de editar
- `js/textures.js`: gráficos dibujados por código, incluidos los personajes (Don Efraín y el Sargento son sprites del autor, convertidos a píxeles)
- `js/sfx.js`: sonidos sintetizados con Web Audio
- `js/ui.js`: interfaz compartida y el fondo de Quito de noche
- `js/scenes/`: menú, opciones, ayuda, niveles, juego, cinemáticas, presentación del periodista y resultados
