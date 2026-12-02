import { anioDecimal, capas, eventos, periodos, RANGO_TOTAL } from "./datos";
import type { Evento } from "./tipos";

export { RANGO_TOTAL };
const SPAN_MIN = 2;
const colEtiqueta = (w: number) => (w < 600 ? 92 : 132);
const MARGEN_DER = 16;
const ALTO_EJE = 28;
const FILA_EVENTO = 22;
const FILA_ACTOR = 28;

export interface Estado {
  visibles: Set<string>;
  vista: [number, number];
  seleccionado: string | null;
  /** Eventos del recorrido activo; null = vista normal. */
  resaltados: Set<string> | null;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function crearLinea(svg: SVGSVGElement, estado: Estado, alSeleccionar: (id: string) => void) {
  const ancho = () => svg.clientWidth || 800;
  let COL_ETIQUETA = colEtiqueta(ancho());
  const x = (anio: number) => {
    const [a, b] = estado.vista;
    return COL_ETIQUETA + ((anio - a) / (b - a)) * (ancho() - COL_ETIQUETA - MARGEN_DER);
  };
  const anioEn = (px: number) => {
    const [a, b] = estado.vista;
    return a + ((px - COL_ETIQUETA) / (ancho() - COL_ETIQUETA - MARGEN_DER)) * (b - a);
  };

  const claseRecorrido = (id: string) =>
    !estado.resaltados ? "" : estado.resaltados.has(id) ? " resaltado" : " atenuado";

  function dibujar() {
    const W = ancho();
    COL_ETIQUETA = colEtiqueta(W);
    const [v0, v1] = estado.vista;
    let y = ALTO_EJE;
    let cuerpo = "";

    for (const capa of capas.filter((c) => estado.visibles.has(c.id))) {
      const top = y;
      let contenido = "";
      let alto: number;

      if (capa.id === "actores") {
        const actores = eventos.filter((e) => e.capa === "actores");
        const filas = Math.max(1, ...actores.map((a) => (a.fila ?? 0) + 1));
        for (const a of actores) {
          const xa = Math.max(x(anioDecimal(a.fecha, "inicio")), COL_ETIQUETA);
          const xb = Math.min(x(anioDecimal(a.fecha_fin ?? a.fecha, "inicio")), W - MARGEN_DER);
          if (xb <= COL_ETIQUETA || xa >= W - MARGEN_DER) continue;
          const fy = top + 10 + (a.fila ?? 0) * FILA_ACTOR;
          const w = Math.max(xb - xa, 4);
          const sel = estado.seleccionado === a.id;
          const etiqueta = recortar(a.titulo, w - 10);
          contenido += `<g class="ev${claseRecorrido(a.id)}" data-id="${a.id}" tabindex="0" role="button" aria-label="${esc(a.titulo)}">
            <rect x="${xa}" y="${fy}" width="${w}" height="22" rx="4" fill="${capa.color}" fill-opacity="${sel ? 0.35 : 0.16}" stroke="${capa.color}" stroke-width="${sel ? 2 : 0.75}"/>
            ${etiqueta ? `<text x="${xa + 6}" y="${fy + 15}" class="txt-barra" fill="${capa.color}">${esc(etiqueta)}</text>` : ""}
          </g>`;
        }
        alto = 18 + filas * FILA_ACTOR;
      } else {
        for (const p of periodos.filter((p) => p.capa === capa.id)) {
          const xa = Math.max(x(anioDecimal(p.inicio, "inicio")), COL_ETIQUETA);
          const xb = Math.min(x(anioDecimal(p.fin, "inicio")), W - MARGEN_DER);
          if (xb <= xa) continue;
          const etiqueta = recortar(p.nombre, xb - xa - 10);
          contenido += `<g class="periodo"><title>${esc(p.nombre)}</title>
            <rect x="${xa}" y="${top + 8}" width="${xb - xa}" height="18" rx="3" fill="${capa.color}" fill-opacity="0.12"/>
            ${etiqueta ? `<text x="${xa + 5}" y="${top + 21}" class="txt-periodo" fill="${capa.color}">${esc(etiqueta)}</text>` : ""}
          </g>`;
        }
        const { svg: puntos, filas } = dibujarEventos(eventos.filter((e) => e.capa === capa.id), capa.color, top + 44);
        contenido += puntos;
        alto = 36 + filas * FILA_EVENTO + 6;
      }

      const [l1, l2] = partirEtiqueta(capa.nombre);
      cuerpo += `<line x1="0" x2="${W}" y1="${top}" y2="${top}" class="divisor"/>
        <text x="4" y="${top + alto / 2 + (l2 ? -2 : 4)}" class="txt-capa">${esc(l1)}</text>
        ${l2 ? `<text x="4" y="${top + alto / 2 + 13}" class="txt-capa-2">${esc(l2)}</text>` : ""}
        ${contenido}`;
      y += alto;
    }

    let eje = "";
    const span = v1 - v0;
    const paso = span > 45 ? 10 : span > 18 ? 5 : span > 7 ? 2 : 1;
    for (let a = Math.ceil(v0 / paso) * paso; a <= v1; a += paso) {
      const xa = x(a);
      if (xa < COL_ETIQUETA - 1) continue;
      eje += `<line x1="${xa}" x2="${xa}" y1="${ALTO_EJE - 6}" y2="${y}" class="grilla"/>
        <text x="${xa}" y="16" text-anchor="middle" class="txt-eje">${a}</text>`;
    }

    svg.setAttribute("viewBox", `0 0 ${W} ${y + 4}`);
    svg.setAttribute("height", String(y + 4));
    svg.classList.toggle("con-recorrido", estado.resaltados !== null);
    svg.innerHTML = `${eje}<g>${cuerpo}</g>`;
  }

  function dibujarEventos(lista: Evento[], color: string, yBase: number) {
    const W = ancho();
    const items = lista
      .map((e) => ({ e, px: x(anioDecimal(e.fecha)) }))
      .filter((i) => i.px >= COL_ETIQUETA - 6 && i.px <= W - MARGEN_DER + 6)
      .sort((a, b) => a.px - b.px);
    // Cada evento ocupa su punto más el ancho de su etiqueta; se ubica en la primera fila libre.
    // Si ninguna de las MAX_FILAS está libre, va a la que se libera antes y la etiqueta se recorta.
    const MAX_FILAS = 3;
    const finFila: number[] = [];
    const ubicados = items.map((i) => {
      const deseado = Math.min(i.e.titulo.length * 6.4 + 18, 190);
      let f = finFila.findIndex((fin) => i.px - fin > 8);
      if (f === -1 && finFila.length < MAX_FILAS) f = finFila.length;
      if (f === -1) f = finFila.indexOf(Math.min(...finFila));
      finFila[f] = i.px + deseado;
      return { ...i, fila: f };
    });
    let svgOut = "";
    const finEtiqueta: number[] = [];
    ubicados.forEach((u, k) => {
      const sig = ubicados.slice(k + 1).find((o) => o.fila === u.fila);
      const libreDer = (sig ? sig.px : W - MARGEN_DER) - u.px - 14;
      const libreIzq = u.px - Math.max(finEtiqueta[u.fila] ?? COL_ETIQUETA, COL_ETIQUETA) - 14;
      // Si a la derecha no entra y a la izquierda hay más lugar, la etiqueta va a la izquierda.
      const aIzq = libreDer < 60 && libreIzq > libreDer;
      const etiqueta = recortar(u.e.titulo, aIzq ? libreIzq : libreDer);
      finEtiqueta[u.fila] = aIzq || !etiqueta ? u.px + 8 : u.px + 14 + etiqueta.length * 6.4;
      const cy = yBase + u.fila * FILA_EVENTO;
      const sel = estado.seleccionado === u.e.id;
      const tx = aIzq ? `x="${u.px - 11}" text-anchor="end"` : `x="${u.px + 11}"`;
      svgOut += `<g class="ev${claseRecorrido(u.e.id)}" data-id="${u.e.id}" tabindex="0" role="button" aria-label="${esc(u.e.titulo)}">
        <title>${esc(u.e.titulo)}</title>
        <circle cx="${u.px}" cy="${cy}" r="${sel ? 8 : 6}" fill="${sel ? color : "var(--fondo)"}" stroke="${color}" stroke-width="2"/>
        ${etiqueta ? `<text ${tx} y="${cy + 4}" class="txt-evento">${esc(etiqueta)}</text>` : ""}
      </g>`;
    });
    return { svg: svgOut, filas: Math.max(1, finFila.length) };
  }

  function zoom(factor: number, centro: number) {
    const [a, b] = estado.vista;
    let span = Math.min(Math.max((b - a) * factor, SPAN_MIN), RANGO_TOTAL[1] - RANGO_TOTAL[0]);
    const prop = (centro - a) / (b - a);
    mover(centro - prop * span, span);
  }

  function mover(inicio: number, span = estado.vista[1] - estado.vista[0]) {
    const ini = Math.min(Math.max(inicio, RANGO_TOTAL[0]), RANGO_TOTAL[1] - span);
    estado.vista = [ini, ini + span];
    dibujar();
  }

  // Interacción: rueda, arrastre, pellizco y clic.
  const punteros = new Map<number, number>();
  let arrastre: { px: number; vista: [number, number]; movido: boolean } | null = null;
  let pellizco: { dist: number; vista: [number, number] } | null = null;

  svg.addEventListener("wheel", (ev) => {
    ev.preventDefault();
    const r = svg.getBoundingClientRect();
    zoom(Math.exp(ev.deltaY * 0.0015), anioEn(ev.clientX - r.left));
  }, { passive: false });

  svg.addEventListener("pointerdown", (ev) => {
    punteros.set(ev.pointerId, ev.clientX);
    if (punteros.size === 1) arrastre = { px: ev.clientX, vista: [...estado.vista], movido: false };
    if (punteros.size === 2) {
      const [p1, p2] = [...punteros.values()];
      pellizco = { dist: Math.abs(p1 - p2), vista: [...estado.vista] };
      arrastre = null;
    }
  });

  svg.addEventListener("pointermove", (ev) => {
    if (!punteros.has(ev.pointerId)) return;
    punteros.set(ev.pointerId, ev.clientX);
    const anchoUtil = ancho() - COL_ETIQUETA - MARGEN_DER;
    if (pellizco && punteros.size === 2) {
      const [p1, p2] = [...punteros.values()];
      const r = svg.getBoundingClientRect();
      estado.vista = [...pellizco.vista];
      zoom(pellizco.dist / Math.max(Math.abs(p1 - p2), 1), anioEn((p1 + p2) / 2 - r.left));
    } else if (arrastre) {
      const dx = ev.clientX - arrastre.px;
      if (Math.abs(dx) > 4 && !arrastre.movido) {
        arrastre.movido = true;
        svg.setPointerCapture(ev.pointerId);
        svg.classList.add("arrastrando");
      }
      if (arrastre.movido) {
        const span = arrastre.vista[1] - arrastre.vista[0];
        mover(arrastre.vista[0] - (dx / anchoUtil) * span, span);
      }
    }
  });

  const soltar = (ev: PointerEvent) => {
    punteros.delete(ev.pointerId);
    if (punteros.size < 2) pellizco = null;
    if (arrastre && !arrastre.movido && ev.type === "pointerup") {
      const g = (ev.target as Element).closest<SVGGElement>(".ev");
      if (g?.dataset.id) alSeleccionar(g.dataset.id);
    }
    if (punteros.size === 0) {
      arrastre = null;
      svg.classList.remove("arrastrando");
    }
  };
  svg.addEventListener("pointerup", soltar);
  svg.addEventListener("pointercancel", soltar);

  svg.addEventListener("keydown", (ev) => {
    const g = (ev.target as Element).closest<SVGGElement>(".ev");
    if (g?.dataset.id && (ev.key === "Enter" || ev.key === " ")) {
      ev.preventDefault();
      alSeleccionar(g.dataset.id);
    }
  });

  new ResizeObserver(() => dibujar()).observe(svg);

  return {
    dibujar,
    zoomCentro: (factor: number) => zoom(factor, (estado.vista[0] + estado.vista[1]) / 2),
    verTodo: () => { estado.vista = [...RANGO_TOTAL]; dibujar(); },
    /** Muestra de inicio a fin (años decimales), con medio año de margen antes y el año final completo. */
    irA: (inicio: number, fin: number) => mover(inicio - 0.5, Math.min(Math.max(fin - inicio + 1.5, SPAN_MIN), RANGO_TOTAL[1] - RANGO_TOTAL[0])),
    enfocar: (id: string) => {
      const e = eventos.find((ev) => ev.id === id);
      if (!e) return;
      const a = anioDecimal(e.fecha);
      const [v0, v1] = estado.vista;
      if (a < v0 || a > v1) mover(a - (v1 - v0) / 2);
      else dibujar();
    },
  };
}

function recortar(texto: string, anchoPx: number): string {
  const porCaracter = 6.4;
  if (anchoPx < 40) return "";
  const max = Math.floor(anchoPx / porCaracter);
  return texto.length <= max ? texto : texto.slice(0, Math.max(max - 1, 3)).trimEnd() + "…";
}

function partirEtiqueta(nombre: string): [string, string] {
  const i = nombre.indexOf(" y ");
  return i > 0 ? [nombre.slice(0, i), nombre.slice(i + 1)] : [nombre, ""];
}
