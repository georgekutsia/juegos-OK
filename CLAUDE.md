# Relevo entre agentes — juegos-OK

Lee `AGENTS.md` antes de modificar juegos. Este archivo resume el estado al cambiar entre Claude y Codex.

## Estado actual (31-12-2026, último relevo de Claude a Codex)

- Todo está registrado y subido a `main` (último commit `dce576e`). Solo este archivo y `AGENTS.md` pueden tener cambios locales de relevo.
- **Base de datos de dinosaurios** (`src/data/dinoDataBase.js`, `dinoDataEsp.js`, `dinoDataGer.js`): 50 dinosaurios. Longitud y altura en mm, peso en g, valores desconocidos en `null`.
  - `alimentacion`: `carnivoro` / `herbivoro` / `omnivoro` (33 herbívoros, 15 carnívoros, 2 omnívoros).
  - `medios`: lista de formas de moverse (`caminar`, `nadar`, `volar`). Todos caminan; `spinosaurus` también nada; `microraptor` también vuela (planeaba).
  - `cuellilargo`: `true` en 11 (brachiosaurus, diplodocus, apatosaurus, argentinosaurus, plateosaurus, mamenchisaurus, camarasaurus, patagotitan, dreadnoughtus, saltasaurus, amargasaurus).
  - Esp/Ger traducen `medios` y añaden `imagenReal` / `imagenAnimada` (`public/img/dinosaurs/`, 100 JPEG con fondo crema). En alemán se corrigió la clave `cuadrupedo`.
- **Juego Cuenta dinosaurios** (`src/components/games/dino-count-game/`, datos en `src/data/dinoCountGameData.js`), ruta `/puzzles/contar/cuenta-dinosaurios/{facil|medio|dificil}`:
  - Objetivo: contar los cuellilargos. Máximo elegible 5/10/15/20/30, tiempo a la vista 1,5/2,5/3,5 s, cinco tandas.
  - Fácil: solo cuellilargos que aparecen y desaparecen en seis huecos. Medio: además otros dinosaurios, entre cuellilargos−2 y cuellilargos+2 (mínimo 1). Difícil: la misma mezcla cruzando de derecha a izquierda; los dibujos que miran a la derecha se voltean (lista `facingRight` en los datos).
  - Usa recortes con fondo transparente en `public/img/games/dino-count/*.webp` (50 archivos, 1,3 MB), generados a partir de las imágenes animadas. No hay imagen de Okina vestida de dinosaurio; la victoria muestra un braquiosaurio con confeti.
  - Textos en `esp.jsx` / `ger.jsx` con prefijo `dinoCount`.
- **Catálogos de categorías** (`AddSubtractGameComponent.jsx` + `addSubtractGame.css`): sin panel blanco, título grande siempre arriba. Sumas y restas y Contar usan la clase `add-subtract-game__mode-picker--stacked` (título, imagen y botones apilados; antes se llamaba `--with-combine`). Multiplicaciones y divisiones sigue con el diseño horizontal antiguo.
- En `PuzzleGameScreen.jsx`, "Contar" va antes que "Sumas y restas".

## Qué hacer a continuación

1. Comprueba `git status` antes de editar. No regeneres las imágenes de dinosaurios ni rehagas la base de datos.
2. Posibles ajustes pendientes que el usuario podría pedir: igualar las tarjetas de Multiplicaciones y divisiones al diseño apilado; que en fácil los dinosaurios se queden en pantalla en vez de desaparecer; revisar el contraste del título sobre el fondo de la pantalla.
3. Antes de registrar cambios: `npx eslint` de los archivos tocados y `npm run build`. Para la base de datos, comprueba que existen las 100 rutas de imagen. Revisa visualmente en vertical y horizontal los cambios de interfaz.
4. Haz commit y push solo cuando el usuario lo pida.

## Protocolo de relevo

- Cuando el usuario diga "vengo de codex", Claude lee este archivo antes de hacer nada.
- Cuando diga "cambio a codex", Claude actualiza este archivo. Codex, al terminar, debería dejarlo también al día para Claude.
