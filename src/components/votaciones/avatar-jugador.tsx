import { FotoJugador } from "@/components/plantilla/foto-jugador";
import { cn } from "@/lib/utils";

/**
 * La cara de un jugador en las votaciones: su foto, o su dorsal si no tiene
 * (no todos dan su permiso para publicarla). El tamaño va en className.
 */
export function AvatarJugador({
  foto,
  dorsal,
  tamanos,
  className,
}: {
  foto: string | null;
  dorsal: number;
  /** El atributo sizes de la foto: qué ancho ocupa en la pantalla. */
  tamanos: string;
  className?: string;
}) {
  if (foto) {
    return <FotoJugador ruta={foto} tamanos={tamanos} className={className} />;
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center bg-gradient-to-br from-[#8a1c2b] to-[#6e1520] font-display font-black text-white tabular-nums",
        className,
      )}
    >
      {dorsal}
    </div>
  );
}
