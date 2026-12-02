import "./estilos.css";
import { capas, eventosDeRecorrido, porId, recorridos } from "./datos";
import { crearLinea, RANGO_TOTAL, type Estado } from "./linea";
import { fichaVacia, mostrarFicha } from "./ficha";

const estado: Estado = {
  visibles: new Set(capas.map((c) => c.id)),
  vista: [...RANGO_TOTAL],
  seleccionado: null,
  resaltados: null,
};

const svg = document.querySelector<SVGSVGElement>("#linea")!;
const ficha = document.querySelector<HTMLElement>("#ficha")!;
const contCapas = document.querySelector<HTMLElement>("#capas")!;

const linea = crearLinea(svg, estado, seleccionar);

function seleccionar(id: string) {
  const e = porId.get(id);
  if (!e) return;
  if (!estado.visibles.has(e.capa)) {
    estado.visibles.add(e.capa);
    sincronizarBotones();
  }
  estado.seleccionado = id;
  history.replaceState(null, "", `#${id}`);
  mostrarFicha(ficha, id, seleccionar);
  linea.enfocar(id);
  if (window.matchMedia("(max-width: 900px)").matches) ficha.scrollIntoView({ behavior: "smooth", block: "start" });
}

contCapas.innerHTML = capas
  .map((c) => `<button class="capa" data-capa="${c.id}" aria-pressed="true" style="--color:${c.color}" title="${c.descripcion}"><span class="punto"></span>${c.nombre}</button>`)
  .join("");

function sincronizarBotones() {
  contCapas.querySelectorAll<HTMLButtonElement>(".capa").forEach((b) => {
    b.setAttribute("aria-pressed", String(estado.visibles.has(b.dataset.capa!)));
  });
}

contCapas.addEventListener("click", (ev) => {
  const b = (ev.target as Element).closest<HTMLButtonElement>(".capa");
  if (!b) return;
  const id = b.dataset.capa!;
  if (estado.visibles.has(id)) {
    if (estado.visibles.size === 1) return;
    estado.visibles.delete(id);
  } else estado.visibles.add(id);
  sincronizarBotones();
  linea.dibujar();
});

const selRecorrido = document.querySelector<HTMLSelectElement>("#recorrido")!;
const cuentaRecorrido = document.querySelector<HTMLElement>("#recorrido-cuenta")!;
for (const r of recorridos) selRecorrido.add(new Option(r.nombre, r.id));

selRecorrido.addEventListener("change", () => {
  const id = selRecorrido.value;
  estado.resaltados = id ? eventosDeRecorrido(id) : null;
  const n = estado.resaltados?.size ?? 0;
  cuentaRecorrido.textContent = id ? `${n} ${n === 1 ? "hecho" : "hechos"}` : "";
  linea.dibujar();
});

document.querySelector("#zoom-mas")!.addEventListener("click", () => linea.zoomCentro(0.7));
document.querySelector("#zoom-menos")!.addEventListener("click", () => linea.zoomCentro(1 / 0.7));
document.querySelector("#zoom-reset")!.addEventListener("click", () => linea.verTodo());

/**
 * Ids que ya no existen → id que los reemplaza, para que los enlaces compartidos (/#id) sigan andando.
 * Al borrar o renombrar un evento, agregar su id acá (ver CONTRIBUTING.md).
 */
const IDS_VIEJOS: Record<string, string> = {
  peron: "elecciones-1946",
  justo: "justo-1932",
  uriburu: "golpe-1930",
  "ortiz-castillo": "golpe-1943",
};

const pedido = decodeURIComponent(location.hash.slice(1));
// seleccionar() reemplaza el hash por el id nuevo.
const inicial = Object.hasOwn(IDS_VIEJOS, pedido) ? IDS_VIEJOS[pedido] : pedido;
if (inicial && porId.has(inicial)) seleccionar(inicial);
else {
  fichaVacia(ficha);
  linea.dibujar();
}
