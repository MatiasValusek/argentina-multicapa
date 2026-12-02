export interface Capa {
  id: string;
  nombre: string;
  color: string;
  descripcion: string;
}

export interface Fuente {
  /** Cita completa, por ejemplo: Romero, L. A. (2012). Breve historia contemporánea de la Argentina. FCE. */
  cita: string;
  url?: string;
  tipo?: "primaria" | "secundaria" | "datos" | "audiovisual";
}

export interface Evento {
  id: string;
  capa: string;
  /** AAAA, AAAA-MM o AAAA-MM-DD */
  fecha: string;
  fecha_fin?: string;
  /** Solo capa actores: fila donde se dibuja la barra (0, 1, …) */
  fila?: number;
  titulo: string;
  resumen: string;
  cruces: string[];
  debates: string[];
  fuentes: Fuente[];
  etiquetas?: string[];
  estado?: "borrador" | "revisado";
}

/** Tema transversal: resalta en todas las capas los eventos con alguna de sus etiquetas. */
export interface Recorrido {
  id: string;
  nombre: string;
  etiquetas: string[];
}

/** Tramo de la historia con botón de salto en la cabecera. Las etapas definen también el rango total de la línea. */
export interface Etapa {
  id: string;
  nombre: string;
  /** AAAA, AAAA-MM o AAAA-MM-DD */
  inicio: string;
  fin: string;
}

export interface Periodo {
  capa: string;
  inicio: string;
  fin: string;
  nombre: string;
}
