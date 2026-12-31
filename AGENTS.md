# Preferencias del proyecto

- En juegos que pidan respuestas numéricas, ofrecer botones en pantalla del 0 al 9, borrar la última cifra y Enter. En móvil deben evitar que se abra el teclado del teléfono y caber en la pantalla visible, tanto en vertical como en horizontal. Mantener también el uso del teclado físico.
- Validar las respuestas correctas nada más teclear, sin esperar a Enter. Enter puede comprobar las otras respuestas. Reutilizar el patrón del teclado de `AddSubtractGameComponent.jsx` al crear los siguientes juegos de sumas, restas, multiplicación y división.
- Mantener las escenas o pistas encima de la operación y sus controles.
- Cada juego disponible debe tener una URL propia en `src/data/gameRoutes.js`, enlazada desde su catálogo y resuelta en `GameScreen.jsx`. Mantener el acceso directo, la recarga y la navegación Atrás/Adelante; no abrir juegos únicamente mediante estado local del catálogo.

# Relevo

- Al empezar, lee `CLAUDE.md`: contiene el estado y los pasos pendientes del último relevo entre Claude y Codex. Al terminar, actualízalo para el siguiente agente.
