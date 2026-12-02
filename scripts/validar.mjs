// Valida los datos de /data antes de compilar.
// Errores: cortan el build. Avisos: se muestran pero no lo cortan.
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "data");
const leer = (p) => JSON.parse(readFileSync(join(raiz, p), "utf8"));

const errores = [];
const avisos = [];
const FECHA = /^\d{4}(-\d{2}(-\d{2})?)?$/;
const ESTADOS = ["borrador", "revisado"];

const capas = leer("capas.json");
const idsCapas = new Set(capas.map((c) => c.id));

const eventos = [];
for (const archivo of readdirSync(join(raiz, "eventos")).filter((f) => f.endsWith(".json"))) {
  for (const e of leer(join("eventos", archivo))) eventos.push({ ...e, _archivo: archivo });
}

const ids = new Map();
for (const e of eventos) {
  const donde = `${e._archivo} → ${e.id ?? "(sin id)"}`;
  for (const campo of ["id", "capa", "fecha", "titulo", "resumen"]) {
    if (!e[campo]) errores.push(`${donde}: falta el campo "${campo}"`);
  }
  if (e.id && !/^[a-z0-9-]+$/.test(e.id)) errores.push(`${donde}: el id solo puede tener minúsculas, números y guiones`);
  if (ids.has(e.id)) errores.push(`${donde}: id repetido (también está en ${ids.get(e.id)})`);
  ids.set(e.id, e._archivo);
  if (e.capa && !idsCapas.has(e.capa)) errores.push(`${donde}: la capa "${e.capa}" no existe en capas.json`);
  if (e.fecha && !FECHA.test(e.fecha)) errores.push(`${donde}: fecha "${e.fecha}" inválida (usar AAAA, AAAA-MM o AAAA-MM-DD)`);
  if (e.fecha_fin && !FECHA.test(e.fecha_fin)) errores.push(`${donde}: fecha_fin "${e.fecha_fin}" inválida`);
  if (e.fecha_fin && e.fecha_fin < e.fecha) errores.push(`${donde}: fecha_fin es anterior a fecha`);
  if (e.estado && !ESTADOS.includes(e.estado)) errores.push(`${donde}: estado debe ser ${ESTADOS.join(" o ")}`);
  if (!Array.isArray(e.debates) || e.debates.length === 0) avisos.push(`${donde}: no tiene lecturas en debate`);
  if (!Array.isArray(e.fuentes) || e.fuentes.length === 0) {
    if (e.estado === "revisado") errores.push(`${donde}: un evento "revisado" necesita al menos una fuente`);
    else avisos.push(`${donde}: sin fuentes todavía`);
  }
}

for (const e of eventos) {
  for (const c of e.cruces ?? []) {
    if (!ids.has(c)) errores.push(`${e._archivo} → ${e.id}: el cruce "${c}" no existe`);
    if (c === e.id) errores.push(`${e._archivo} → ${e.id}: un evento no puede cruzarse consigo mismo`);
  }
}

for (const p of leer("periodos.json")) {
  if (!idsCapas.has(p.capa)) errores.push(`periodos.json → ${p.nombre}: capa "${p.capa}" inexistente`);
  if (!FECHA.test(p.inicio) || !FECHA.test(p.fin)) errores.push(`periodos.json → ${p.nombre}: fechas inválidas`);
}

// Etiquetas: lista cerrada en etiquetas.json.
const etiquetas = new Set(leer("etiquetas.json").map((t) => t.nombre));
const usadas = new Set();
for (const e of eventos) {
  for (const t of e.etiquetas ?? []) {
    usadas.add(t);
    if (!etiquetas.has(t)) errores.push(`${e._archivo} → ${e.id}: la etiqueta "${t}" no está en etiquetas.json`);
  }
}
for (const t of etiquetas) if (!usadas.has(t)) avisos.push(`etiquetas.json → "${t}": ningún evento la usa`);

for (const r of leer("recorridos.json")) {
  if (!r.id || !r.nombre || !Array.isArray(r.etiquetas) || r.etiquetas.length === 0) {
    errores.push(`recorridos.json → ${r.id ?? "(sin id)"}: necesita id, nombre y al menos una etiqueta`);
    continue;
  }
  for (const t of r.etiquetas) {
    if (!etiquetas.has(t)) errores.push(`recorridos.json → ${r.id}: la etiqueta "${t}" no está en etiquetas.json`);
    else if (!usadas.has(t)) errores.push(`recorridos.json → ${r.id}: ningún evento tiene la etiqueta "${t}"`);
  }
}

for (const e of leer("etapas.json")) {
  const donde = `etapas.json → ${e.id ?? "(sin id)"}`;
  if (!e.id || !e.nombre) errores.push(`${donde}: necesita id y nombre`);
  if (!FECHA.test(e.inicio ?? "") || !FECHA.test(e.fin ?? "")) errores.push(`${donde}: fechas inválidas`);
  else if (e.fin <= e.inicio) errores.push(`${donde}: fin debe ser posterior a inicio`);
}

const borradores = eventos.filter((e) => e.estado !== "revisado").length;
console.log(`Eventos: ${eventos.length} (${eventos.length - borradores} revisados, ${borradores} en borrador)`);
if (avisos.length) console.log(`\nAvisos (${avisos.length}):\n  - ` + avisos.join("\n  - "));
if (errores.length) {
  console.error(`\nErrores (${errores.length}):\n  - ` + errores.join("\n  - "));
  process.exit(1);
}
console.log("\nDatos válidos.");
