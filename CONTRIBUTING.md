# Cómo sumar contenido

## Flujo de trabajo

1. Creá una rama: `git checkout -b eventos/decada-del-60`.
2. Editá o agregá eventos en `data/eventos/*.json`.
3. Corré `npm run validar` y corregí los errores.
4. Abrí un pull request. La otra persona lo revisa antes de mezclarlo en `main`.

Regla de oro: **nadie marca como `revisado` un evento que cargó él mismo.** Siempre lo revisa la otra persona.

## Formato de un evento

```json
{
  "id": "voto-femenino",
  "capa": "sociedad",
  "fecha": "1947-09-23",
  "titulo": "Voto femenino",
  "resumen": "La Ley 13.010 consagra el sufragio de las mujeres.",
  "cruces": ["eva-peron", "votantes-1951"],
  "debates": [
    "¿Conquista de décadas de lucha sufragista o concesión del peronismo?"
  ],
  "fuentes": [
    { "cita": "Autor, A. (año). Título. Editorial.", "tipo": "secundaria", "url": "https://..." }
  ],
  "etiquetas": ["derechos políticos", "mujeres"],
  "estado": "borrador"
}
```

| Campo | Obligatorio | Qué va |
| --- | --- | --- |
| `id` | sí | Minúsculas, números y guiones. Único en todo el proyecto. Evitá cambiarlo una vez publicado: rompe los enlaces. Si hay que borrarlo o renombrarlo, ver "Ids borrados o renombrados". |
| `capa` | sí | `mundo`, `politica`, `economia`, `sociedad`, `territorio` o `actores` (ver `data/capas.json`). |
| `fecha` | sí | `AAAA`, `AAAA-MM` o `AAAA-MM-DD`. Usá solo la precisión que de verdad conocés. |
| `fecha_fin` | no | Para procesos y para actores (barras). |
| `fila` | no | Solo en actores: fila de la barra (0, 1, …) para que no se superpongan. |
| `titulo` | sí | Corto, que se lea en la línea (idealmente menos de 30 caracteres). |
| `resumen` | sí | 1 a 3 oraciones. Qué pasó, sin adjetivos valorativos. |
| `cruces` | sí | Ids de eventos de **otras capas** relacionados. Es lo que hace multicapa al proyecto. |
| `debates` | recomendado | Las interpretaciones en disputa, cada una en su ítem. Atribuidas a autores o corrientes cuando se pueda. |
| `fuentes` | para `revisado` | Al menos una. Ver criterios abajo. |
| `etiquetas` | recomendado | Solo nombres de la lista cerrada de `data/etiquetas.json` (ver abajo). |
| `estado` | sí | `borrador` o `revisado`. |

## Etiquetas

Las etiquetas marcan temas que cruzan capas (mujeres, pueblos originarios, violencia política…) y alimentan los recorridos del selector. Para que no se dispersen en variantes (`golpe de Estado` / `golpes de Estado`, `sindicatos` / `movimiento obrero`), usan una **lista cerrada**: `data/etiquetas.json`, con nombre y descripción de cada una.

- Usá solo nombres de esa lista, escritos igual (mayúsculas y tildes incluidas). Si un evento usa otra, `npm run validar` falla.
- Elegí de 1 a 4 por evento, las que lo describen de verdad, no todas las que podrían rozarlo.
- `violencia política` va en todo hecho de violencia o persecución por motivos políticos, de cualquier signo: golpes, bombardeos, masacres, asesinatos políticos, represión.
- ¿Falta un tema? Agregalo a `data/etiquetas.json` con su descripción en el mismo pull request, y aplicalo a todos los eventos que correspondan, no solo al nuevo. El validador avisa si una etiqueta de la lista no la usa ningún evento.
- Los recorridos (`data/recorridos.json`) agrupan etiquetas de esa misma lista.

## Ids borrados o renombrados

Cada evento tiene un enlace propio (`/#id`) que puede estar compartido en redes, apuntes o trabajos. Si borrás un evento o le cambiás el `id`:

1. Agregá el id viejo al mapa `IDS_VIEJOS` de `src/main.ts`, apuntando al evento que mejor lo reemplace (el renombrado, o el más cercano si se borró). Ejemplo: `peron: "elecciones-1946"`.
2. No reutilices nunca un id viejo para otro evento.
3. Revisá que el destino exista: si después se borra ese evento, actualizá también el mapa.

Así, quien abra un enlace viejo ve la ficha nueva y la barra de direcciones pasa al id actual.

## Criterios editoriales

**Hechos y lecturas separados.** El `resumen` cuenta lo que pasó y es verificable. Las valoraciones van en `debates`, presentadas como posturas de alguien, nunca como la voz del proyecto.

**Sin filtros, pero con fuentes.** Incluir lo incómodo de cada período, de cualquier signo político: represión, fraude, censura, violencia contra pueblos originarios, derechos conquistados y derechos quitados. La vara es la misma para todos los gobiernos.

**Cifras con origen.** Toda cifra (muertos, inflación, votos) lleva su fuente. Si hay estimaciones distintas, se muestra el rango y quién sostiene cada una.

**Fuentes preferidas,** en este orden:
1. Primarias: leyes y decretos (InfoLEG, Boletín Oficial), diarios de sesiones, documentos de archivo (AGN), datos oficiales (INDEC, BCRA).
2. Historiografía académica: libros y artículos con referato, publicaciones de universidades nacionales y del CONICET.
3. Divulgación seria, solo como complemento.

Wikipedia sirve como punto de partida, no como fuente citada.

**Cuidado con las fechas.** Una ley tiene fecha de sanción y de promulgación: aclarar cuál se usa en el resumen.

## Agregar una capa nueva

Sumá la capa en `data/capas.json`, creá `data/eventos/<id>.json` y, si hace falta, agregá sus períodos en `data/periodos.json`. El código las toma solo.
