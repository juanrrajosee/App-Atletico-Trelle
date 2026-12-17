import {
  PantallaCarga,
  Silueta,
  SiluetaPestanas,
  SiluetaPodio,
} from "@/components/siluetas";

/** Mientras llegan las votaciones: el título, la explicación y el ranking. */
export default function CargandoVotaciones() {
  return (
    <PantallaCarga>
      <SiluetaPestanas />
      <div className="flex flex-col gap-2">
        <Silueta className="h-7 w-36" />
        <Silueta className="h-4 w-full max-w-xl" />
        <Silueta className="h-4 w-3/4 max-w-md" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
        <SiluetaPodio filas={1} />
        <div className="hidden lg:block">
          <SiluetaPodio filas={1} />
        </div>
        <div className="hidden lg:block">
          <SiluetaPodio filas={1} />
        </div>
      </div>
    </PantallaCarga>
  );
}
