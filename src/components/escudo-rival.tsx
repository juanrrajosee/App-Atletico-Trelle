import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import amoeiro from "@/assets/escudos/amoeiro.png";
import arrabaldo from "@/assets/escudos/arrabaldo.png";
import barraDeMino from "@/assets/escudos/barra-de-mino.png";
import cea from "@/assets/escudos/cea.png";
import cenlle from "@/assets/escudos/cenlle.png";
import coles from "@/assets/escudos/coles.png";
import maside from "@/assets/escudos/maside.png";
import osChaos from "@/assets/escudos/os-chaos.png";
import palmes from "@/assets/escudos/palmes.png";
import ribadavia from "@/assets/escudos/ribadavia.png";
import ribeiraSacra from "@/assets/escudos/ribeira-sacra.png";
import salamonde from "@/assets/escudos/salamonde.png";
import trives from "@/assets/escudos/trives.png";
import { escudoRival, type NombreEscudo } from "@/lib/escudos-rivales";
import { cn } from "@/lib/utils";

const IMAGENES: Record<NombreEscudo, StaticImageData> = {
  amoeiro,
  arrabaldo,
  "barra-de-mino": barraDeMino,
  cea,
  cenlle,
  coles,
  maside,
  "os-chaos": osChaos,
  palmes,
  ribadavia,
  "ribeira-sacra": ribeiraSacra,
  salamonde,
  trives,
};

/**
 * El escudo de un rival, al lado de su nombre (por eso no lleva texto
 * alternativo). Si no lo tenemos, lo que se pase en `sinEscudo`.
 */
export function EscudoRival({
  nombre,
  tamano,
  className,
  sinEscudo = null,
}: {
  nombre: string;
  /** Ancho y alto en píxeles. */
  tamano: number;
  className?: string;
  sinEscudo?: ReactNode;
}) {
  const escudo = escudoRival(nombre);
  if (!escudo) {
    return sinEscudo;
  }
  return (
    <Image
      src={IMAGENES[escudo]}
      alt=""
      width={tamano}
      height={tamano}
      className={cn("shrink-0 object-contain", className)}
    />
  );
}
