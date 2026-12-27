# Bienvenida a Okinaland

El título de inicio pasa a «¡Bienvenidos a Okinaland!» (`welcome`); en alemán, «Willkommen in Okinaland!». Se añade `welcomeOkinalandImage` en ambos idiomas como descripción alternativa.

La imagen aportada por el usuario se ha procesado mediante la herramienta integrada de imágenes para retirar el fondo, manteniendo la composición de Okina y las letras de OKINA LAND. PNG transparente conservado en `Okina-avatar/Okinaland-bienvenida-sin-fondo.png` (1451 × 1084). Recurso conectado a `WelcomeScreen.jsx`: `public/img/okina/okinaland-welcome.webp` (640 × 478, 49.256 bytes), colocado inmediatamente después del título y optimizado con Canvas conservando el alfa.

El tamaño de la imagen y de las tarjetas de categoría se adapta al espacio. En móviles de poca altura, las cinco categorías se distribuyen en dos filas. Se evita que las descripciones ocultas generen scroll; se muestran al pasar el puntero o enfocar con teclado. La barra usa `border-box` para que su relleno no ensanche la página móvil.

19 comprobaciones correctas: título exacto, posición de la imagen, descripciones en español y alemán, cinco categorías y sus nombres visibles, navegación, transparencia y ausencia de errores JavaScript. Capturas revisadas en 1280 × 800, 390 × 844, 844 × 390, 320 × 568 y 667 × 375. Sin scroll horizontal ni vertical en reposo en estas vistas. Resultados en `docs/qa/okinaland-welcome/`.

`npm run build`: correcto. El aviso previo de tamaño del paquete JavaScript permanece. `npm run lint`: conserva 25 errores y 8 advertencias previos en otros componentes; ESLint del componente modificado pasa. Verificación local en Chrome, sin despliegue.

## Prompt de edición

Use case: background-extraction. Edit target: ONLY the single attached image with the girl Okina among 3D letters spelling OKINA LAND. Remove ONLY the flat pale mint/aqua background everywhere, including the gaps inside letters O, A and D and all empty spaces between character and letters. Return actual transparent alpha PNG with no backdrop and no floor shadow. Preserve the exact supplied composition, exact girl, face, clothing, shoes, pose standing on the black A, every letter, colours, dimensions, orientation and placement. Do not redesign or reinterpret the girl or lettering. Letter arrangement must remain identical to the attachment: upper area O K I N A, bottom area L A N D, with the girl reaching up toward N and standing on the central A. Preserve visible exact text OKINA LAND and existing 3D highlights, materials and edges. Do not add, remove, move, duplicate or replace any letter or object. Keep the complete artwork in frame with no cropped letters or shoes. The only allowed change is replacing the mint background with genuine transparency, not white, not black, not a checkerboard graphic.
