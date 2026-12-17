/**
 * Qué escudo le toca a cada rival. El nombre no se escribe siempre igual
 * ("C.D. Cenlle", "CD CENLLE", "Cenlle"...), así que se busca una palabra
 * que lo distinga: si el nombre la lleva, es ese equipo.
 *
 * Las imágenes están en src/assets/escudos, con el nombre de aquí más
 * ".png". Para añadir un equipo: la imagen allí, una línea aquí y otra en
 * components/escudo-rival.tsx.
 */
export const ESCUDOS_RIVALES = [
  { escudo: "amoeiro", claves: ["amoeiro"] },
  { escudo: "arrabaldo", claves: ["arrabaldo"] },
  { escudo: "barra-de-mino", claves: ["barra de mino"] },
  { escudo: "cea", claves: ["cea"] },
  { escudo: "cenlle", claves: ["cenlle"] },
  { escudo: "coles", claves: ["coles"] },
  { escudo: "maside", claves: ["maside"] },
  { escudo: "os-chaos", claves: ["chaos"] },
  { escudo: "palmes", claves: ["palmes"] },
  { escudo: "ribadavia", claves: ["ribadavia"] },
  { escudo: "ribeira-sacra", claves: ["ribeira sacra"] },
  { escudo: "salamonde", claves: ["salamonde"] },
  { escudo: "trives", claves: ["trives"] },
] as const;

export type NombreEscudo = (typeof ESCUDOS_RIVALES)[number]["escudo"];

/** "C.D. Barra de Miño" → "c d barra de mino": sin tildes ni signos. */
function normalizar(nombre: string) {
  return nombre
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * El escudo del rival, o null si no lo tenemos. Las claves tienen que ir
 * como palabras enteras: "cea" no vale para "Ceares".
 */
export function escudoRival(nombre: string): NombreEscudo | null {
  const palabras = ` ${normalizar(nombre)} `;
  for (const { escudo, claves } of ESCUDOS_RIVALES) {
    if (claves.some((clave) => palabras.includes(` ${clave} `))) {
      return escudo;
    }
  }
  return null;
}
