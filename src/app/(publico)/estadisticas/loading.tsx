import {
  PantallaCarga,
  Silueta,
  SiluetaPestanas,
  SiluetaPodio,
  SiluetaTitulo,
} from "@/components/siluetas";

/** Mientras llegan las estadísticas: el balance del equipo y un podio. */
export default function CargandoEstadisticas() {
  return (
    <PantallaCarga>
      <SiluetaPestanas />
      <SiluetaTitulo conSelector />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_3fr] lg:items-start">
        <div className="flex flex-col gap-2">
          <Silueta className="h-4 w-32" />
          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border bg-border">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="flex flex-col items-center gap-2 bg-card px-2 py-3">
                <Silueta className="h-3 w-14" />
                <Silueta className="h-8 w-10" />
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <Silueta className="h-6 w-28" />
          <SiluetaPodio />
        </div>
      </div>
    </PantallaCarga>
  );
}
