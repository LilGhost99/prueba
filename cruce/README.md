# Nico

App para aprender comercio exterior un poco cada día. Es un proyecto de LilGhost Studio. Antes se llamaba Cruce.

El nombre viene del NICO, el Número de Identificación Comercial: los dos dígitos que van después de la fracción arancelaria.

- Curso México: 10 unidades, 70 lecciones y 28 productos para clasificar
- Curso Estados Unidos, en inglés: 12 unidades y 84 lecciones
- Repaso espaciado, casos, racha diaria y respaldo del avance
- Funciona sin internet después de la primera visita

Es HTML, CSS y JavaScript, sin instalación. El contenido está en `js/curso-mx.js`, `js/curso-1.js` y `js/curso-2.js`.

La mascota es una imagen por pose, en `img/nico-<pose>.webp` (480 × 480, fondo transparente).

Al publicar cambios, sube `V` en `sw.js` y los `?v=` de `index.html` al mismo número. La clave `cruce:v1` guarda el avance de los usuarios: no la cambies.

Es material de estudio. Los códigos arancelarios del curso México todavía no se revisan uno por uno contra la tarifa vigente.
