import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";
import { ESCUDOS_RIVALES, escudoRival } from "@/lib/escudos-rivales";

/**
 * Lo común de las imágenes que salen al compartir un enlace (WhatsApp,
 * Telegram, redes): el tamaño, las fuentes del club, el escudo y el fondo
 * con los dos granates de la camiseta.
 */

export const TAMANO_IMAGEN = { width: 1200, height: 630 };

export const GRANATE = "#6e1520";
export const GRANATE_CLARO = "#801b29";

const carpeta = join(process.cwd(), "src/assets");

// No dependen de la petición: se leen una vez.
const [interMedium, interBlack, escudo] = await Promise.all([
  readFile(join(carpeta, "fuentes/Inter-Medium.ttf")),
  readFile(join(carpeta, "fuentes/Inter-Black.ttf")),
  readFile(join(carpeta, "escudo.png")),
]);

export const FUENTES = [
  { name: "Inter", data: interMedium, weight: 500 as const, style: "normal" as const },
  { name: "Inter", data: interBlack, weight: 900 as const, style: "normal" as const },
];

/** El escudo, para meterlo en la imagen sin pedirlo por la red. */
export const ESCUDO = `data:image/png;base64,${escudo.toString("base64")}`;

// Los de los rivales, igual. Son pocos y pequeños: se leen todos de una vez.
// (next.config.ts se encarga de que la carpeta llegue al servidor.)
const ESCUDOS_RIVALES_DATOS = new Map(
  await Promise.all(
    ESCUDOS_RIVALES.map(async ({ escudo: nombre }) => {
      const imagen = await readFile(join(carpeta, "escudos", `${nombre}.png`));
      return [nombre, `data:image/png;base64,${imagen.toString("base64")}`] as const;
    }),
  ),
);

/** El escudo de un rival, listo para la imagen, o null si no lo tenemos. */
export function datosEscudoRival(nombre: string) {
  const escudo = escudoRival(nombre);
  return escudo ? (ESCUDOS_RIVALES_DATOS.get(escudo) ?? null) : null;
}

/** El fondo de todas: los dos granates en diagonal, el texto en blanco. */
export function Marco({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: "48px 64px",
        color: "#ffffff",
        fontFamily: "Inter",
        fontWeight: 500,
        backgroundImage: `linear-gradient(110deg, ${GRANATE} 58%, ${GRANATE_CLARO} 58%)`,
      }}
    >
      {children}
    </div>
  );
}

/** El escudo del club en un círculo blanco. */
export function Escudo({ tamano }: { tamano: number }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: tamano,
        height: tamano,
        borderRadius: tamano,
        background: "#ffffff",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ESCUDO} width={tamano * 0.9} height={tamano * 0.9} alt="" />
    </div>
  );
}

/**
 * El escudo del rival en un círculo blanco, como el del club. Si no lo
 * tenemos, uno genérico del mismo tamaño, para que los dos lados queden
 * iguales.
 */
export function EscudoRival({ nombre, tamano }: { nombre: string; tamano: number }) {
  const datos = datosEscudoRival(nombre);
  if (datos) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: tamano,
          height: tamano,
          borderRadius: tamano,
          background: "#ffffff",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={datos} width={tamano * 0.72} height={tamano * 0.72} alt="" />
      </div>
    );
  }
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: tamano,
        height: tamano,
        borderRadius: tamano,
        background: "rgba(255,255,255,0.15)",
      }}
    >
      <svg width={tamano * 0.45} height={tamano * 0.45} viewBox="0 0 24 24" fill="none">
        <path
          d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"
          stroke="rgba(255,255,255,0.85)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/** La línea de abajo: el nombre de la web. */
export function Pie() {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontSize: 24,
        color: "rgba(255,255,255,0.75)",
      }}
    >
      <span>#FamiliaRoxibranca</span>
      <span>Atlético Trelle</span>
    </div>
  );
}
