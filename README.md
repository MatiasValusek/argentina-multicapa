# Argentina multicapa

Línea de tiempo interactiva de la historia argentina, organizada en **capas paralelas**: mundo, política, economía, sociedad y derechos, y actores. La idea es ver cómo se cruzan los procesos, no solo cuándo pasaron las cosas.

Tres principios guían el proyecto:

1. **Multicapa.** Cada hecho vive en una capa, pero se conecta con las demás mediante *cruces*.
2. **Sin filtros.** No elegimos una versión oficial: cada ficha muestra las *lecturas en debate* y lo que suele quedar afuera de los relatos (violencia estatal, pueblos originarios, libertades restringidas).
3. **Profesional.** Todo lo que se publica como `revisado` tiene fuentes citadas. Lo demás se muestra como borrador.

> Estado actual: prototipo del tramo 1930–1955, con 36 eventos en borrador y sin fuentes cargadas todavía.

## Cómo correrlo

Requiere Node 20 o más nuevo.

```bash
npm install
npm run dev        # servidor local en http://localhost:5173
npm run validar    # revisa los datos (ids, cruces, fechas, fuentes)
npm run build      # valida, chequea tipos y genera /dist
```

## Estructura

```
data/
  capas.json            # definición de las capas (nombre, color)
  periodos.json         # bandas de fondo de cada capa (regímenes, modelos económicos)
  eventos/
    mundo.json          # contexto internacional
    politica.json
    economia.json
    sociedad.json
    actores.json        # personas, dibujadas como barras con fecha y fecha_fin
src/
  main.ts               # arranque, botones de capas y zoom
  linea.ts              # dibujo de la línea de tiempo (SVG), zoom y arrastre
  ficha.ts              # panel lateral con la ficha del evento
  datos.ts              # carga de JSON y utilidades de fechas
  tipos.ts              # tipos de datos
scripts/validar.mjs     # validador de datos, corre antes de cada build
docs/                   # guía editorial y hoja de ruta
```

El contenido está separado del código: para sumar historia **no hace falta programar**, solo editar los JSON de `data/`. Ver [CONTRIBUTING.md](CONTRIBUTING.md).

Cada evento tiene su propio enlace: `/#voto-femenino` abre directamente esa ficha.
