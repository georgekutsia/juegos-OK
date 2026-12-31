# Relevo para Claude — juegos-OK

Lee `AGENTS.md` antes de modificar juegos. Continúa desde el árbol de trabajo actual; hay cambios locales sin commit que pertenecen a solicitudes recientes del usuario.

## Estado actual

- `src/data/dinoDataBase.js` contiene 50 dinosaurios, empezando por los más conocidos. `src/data/dinoDataEsp.js` y `src/data/dinoDataGer.js` ofrecen los mismos registros traducidos. Todavía no se usan en ninguna pantalla ni juego, tal como pidió el usuario.
- Cada dinosaurio tiene `imagenReal` e `imagenAnimada` con rutas locales en `public/img/dinosaurs/`: 100 archivos JPEG en total, 640 × 640 y unos 4,47 MB en conjunto. `imagenReal` es una reconstrucción naturalista generada; `imagenAnimada` es una ilustración infantil estática, no una animación de vídeo. Revisar la anatomía antes de presentarlas como material científico exacto.
- Las fichas conservan los campos habituales de animales y añaden longitud, alimentación, grupo, periodo, edad y fuentes. Longitud y altura están en mm; peso, en g. Hay 41 pesos y 34 alturas estimados. Los valores desconocidos, incluida la velocidad, quedan en `null`. Las URLs de `fuente`, `fuentePeso` y `fuenteAltura` documentan el origen de las cifras.
- El juego Cuenta Pelotas tiene cambios locales sin commit en `FootballCountScene.jsx` y `footballCountGame.css`: cesta visual con capa trasera y delantera para que las pelotas entren detrás del borde, y pelotas algo mayores en pantallas anchas. Se revisó visualmente en vertical y horizontal.

## Qué hacer a continuación

1. Conserva los cambios locales; no regeneres las 100 imágenes ni rehagas la base de datos. Comprueba `git status` antes de editar.
2. Si el usuario pide ajustes, trabaja sobre estos archivos. No conectes todavía los dinosaurios a un juego: el usuario pidió solo preparar la lista y las imágenes.
3. Antes de registrar o subir cambios, comprueba que las 100 rutas de imagen existen, ejecuta `npx eslint src/data/dinoDataBase.js src/data/dinoDataEsp.js src/data/dinoDataGer.js` y `npm run build`. Estas comprobaciones pasaron en el último turno.
4. No hay commit ni push de estos cambios recientes. Hazlos cuando el usuario lo solicite.
