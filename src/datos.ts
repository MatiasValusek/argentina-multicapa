import type { Capa, Evento, Periodo, Recorrido } from "./tipos";
import capasJson from "../data/capas.json";
import periodosJson from "../data/periodos.json";
import recorridosJson from "../data/recorridos.json";

const archivos = import.meta.glob<Evento[]>("../data/eventos/*.json", { eager: true, import: "default" });

export const capas = capasJson as Capa[];
export const periodos = periodosJson as Periodo[];
export const eventos: Evento[] = Object.values(archivos).flat();
export const porId = new Map(eventos.map((e) => [e.id, e]));
export const capaPorId = new Map(capas.map((c) => [c.id, c]));
export const recorridos = recorridosJson as Recorrido[];

/** Ids de los eventos que tienen alguna etiqueta del recorrido. */
export function eventosDeRecorrido(id: string): Set<string> {
  const r = recorridos.find((x) => x.id === id);
  if (!r) return new Set();
  return new Set(eventos.filter((e) => e.etiquetas?.some((t) => r.etiquetas.includes(t))).map((e) => e.id));
}

const DIAS_MES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/**
 * Convierte "AAAA", "AAAA-MM" o "AAAA-MM-DD" en año decimal.
 * modo "inicio": el comienzo del período indicado (para barras).
 * modo "medio": el centro del período (para eventos con fecha imprecisa).
 */
export function anioDecimal(fecha: string, modo: "inicio" | "medio" = "medio"): number {
  const [a, m, d] = fecha.split("-").map(Number);
  if (!m) return a + (modo === "medio" ? 0.5 : 0);
  const diaInicioMes = DIAS_MES.slice(0, m - 1).reduce((s, x) => s + x, 0);
  if (!d) return a + (diaInicioMes + (modo === "medio" ? DIAS_MES[m - 1] / 2 : 0)) / 365;
  return a + (diaInicioMes + d - 1) / 365;
}

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

export function fechaLegible(fecha: string): string {
  const [a, m, d] = fecha.split("-").map(Number);
  if (!m) return String(a);
  if (!d) return `${MESES[m - 1]} de ${a}`.replace(/^./, (c) => c.toUpperCase());
  return `${d} de ${MESES[m - 1]} de ${a}`;
}

export function rangoLegible(e: Evento): string {
  return e.fecha_fin ? `${fechaLegible(e.fecha)} – ${fechaLegible(e.fecha_fin)}` : fechaLegible(e.fecha);
}
