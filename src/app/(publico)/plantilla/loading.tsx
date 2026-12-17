import {
  PantallaCarga,
  Silueta,
  SiluetaPestanas,
  SiluetaTitulo,
} from "@/components/siluetas";

/** Mientras llega la plantilla: tarjetas de jugador con su foto. */
export default function CargandoPlantilla() {
  return (
    <PantallaCarga>
      <SiluetaPestanas />
      <SiluetaTitulo />
      <div className="flex flex-col gap-2">
        <Silueta className="h-4 w-24" />
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 rounded-xl border bg-card px-4 py-3">
            <Silueta className="aspect-4/5 w-24 shrink-0 rounded-lg lg:w-28" />
            <div className="flex flex-1 flex-col gap-2">
              <Silueta className="h-5 w-3/5" />
              <Silueta className="h-3 w-2/5" />
            </div>
          </div>
        ))}
      </div>
    </PantallaCarga>
  );
}
