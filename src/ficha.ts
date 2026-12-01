import { capaPorId, porId, rangoLegible } from "./datos";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function fichaVacia(contenedor: HTMLElement) {
  contenedor.innerHTML = `<div class="ficha-vacia">
    <p>Tocá un punto o una barra para abrir su ficha.</p>
    <p class="nota">Cada ficha muestra qué pasó, cómo se cruza con las otras capas y qué se discute sobre ese hecho.</p>
  </div>`;
}

export function mostrarFicha(contenedor: HTMLElement, id: string, alNavegar: (id: string) => void) {
  const e = porId.get(id);
  if (!e) return fichaVacia(contenedor);
  const capa = capaPorId.get(e.capa)!;

  const cruces = e.cruces
    .map((c) => porId.get(c))
    .filter((c) => c !== undefined)
    .map((c) => {
      const cc = capaPorId.get(c.capa)!;
      return `<button class="cruce" data-ir="${c.id}" style="--color:${cc.color}">
        <span class="punto"></span>${esc(c.titulo)}<span class="cruce-capa">${esc(cc.nombre)}</span></button>`;
    })
    .join("");

  const fuentes = e.fuentes.length
    ? `<ol class="fuentes">${e.fuentes
        .map((f) => `<li>${f.url ? `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.cita)}</a>` : esc(f.cita)}</li>`)
        .join("")}</ol>`
    : `<p class="pendiente">Fuentes pendientes de carga.</p>`;

  contenedor.innerHTML = `
    <div class="ficha-cabecera">
      <span class="insignia" style="--color:${capa.color}">${esc(capa.nombre)}</span>
      <span class="fecha">${esc(rangoLegible(e))}</span>
      ${e.estado === "revisado" ? "" : `<span class="estado" title="Contenido en revisión: todavía no fue verificado contra fuentes">Borrador</span>`}
    </div>
    <h2>${esc(e.titulo)}</h2>
    <p class="resumen">${esc(e.resumen)}</p>
    ${cruces ? `<h3>Cruces con otras capas</h3><div class="cruces">${cruces}</div>` : ""}
    ${e.debates.length ? `<h3>Lecturas en debate</h3><ul class="debates">${e.debates.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>` : ""}
    <h3>Fuentes</h3>${fuentes}
    ${e.etiquetas?.length ? `<div class="etiquetas">${e.etiquetas.map((t) => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
  `;

  contenedor.querySelectorAll<HTMLButtonElement>("[data-ir]").forEach((b) =>
    b.addEventListener("click", () => alNavegar(b.dataset.ir!)),
  );
}
