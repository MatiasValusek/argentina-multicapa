# Argentina multicapa

Línea de tiempo interactiva de la historia argentina en capas paralelas (mundo, política, economía, sociedad y derechos, territorio, actores). Publicada en https://argentina-multicapa.vercel.app; cada push a `main` redeploya solo en Vercel.

## Stack
Vite + TypeScript, sin frameworks. `npm run dev` (local), `npm run validar` (datos), `npm run build` (valida + tipos + build). Correr `npm run validar` después de tocar cualquier JSON.

## Dónde está cada cosa
- `data/capas.json`: capas (id, nombre, color). Orden = orden en pantalla.
- `data/periodos.json`: bandas de fondo por capa. En Política, un período por gobierno nacional (presidente o de facto) con sus fechas de asunción y salida.
- `data/eventos/<capa>.json`: un archivo por capa. Formato completo en `CONTRIBUTING.md`.
- `data/etiquetas.json`: lista cerrada de etiquetas. El validador falla si un evento usa otra.
- `data/etapas.json`: etapas de la historia (1930–1955 … 2001–2010). Junto con períodos y eventos definen el rango total de la línea (`RANGO_TOTAL` en `src/datos.ts`): no hay fechas fijas en el código. Para extender la línea, agregar una etapa.: temas del selector "Recorrido" (id, nombre, etiquetas). Resalta en todas las capas los eventos con esas etiquetas; el validador exige que cada etiqueta exista.
- `src/linea.ts` dibujo SVG y zoom · `src/ficha.ts` panel de ficha · `src/datos.ts` carga y fechas.

Para sumar una capa: agregarla en `capas.json`, crear `data/eventos/<id>.json`, sus períodos en `periodos.json`, y cruces de ida y vuelta con eventos de otras capas. No hace falta tocar código.

## Reglas editoriales (no negociables)
- `resumen` = hechos verificables, sin adjetivos valorativos. Las interpretaciones van en `debates`, atribuidas a autores o corrientes.
- Sin filtros: incluir lo incómodo de cada período, con la misma vara para todos los gobiernos.
- Toda cifra con fuente. Nunca inventar fuentes: si no hay una verificada, `fuentes: []` y `estado: "borrador"`.
- Nada pasa a `revisado` sin fuentes; lo revisa alguien distinto de quien lo cargó.
- Fechas con la precisión que de verdad se conoce (`AAAA`, `AAAA-MM` o `AAAA-MM-DD`).
- Capa Actores: personas y colectivos influyentes que **no** fueron presidentes. El criterio es la influencia, no el mérito: entran figuras controvertidas, con sus luces y sombras en `debates`. Los presidentes y jefes de gobierno de facto van como períodos de Política, no como actores. Cada actor lleva una etiqueta de tipo (`dirigencia política`, `sindical`, `cultura`, `ciencia`, `economía`, `derechos humanos`) y un `fila` que no se superponga con otras barras.
- Máximo 5 o 6 capas. Temas transversales (mujeres, pueblos originarios, violencia política) van como etiquetas, no como capas.

## Estado
La línea cubre 1930–2010; hay contenido solo en el tramo piloto 1930–1955 (54 eventos en borrador). Las etapas 1955–2010 están vacías hasta que se carguen. Seis capas: el tope está alcanzado; cultura y medios entraría solo reemplazando otra o como etiqueta. Ver `docs/hoja-de-ruta.md`.
