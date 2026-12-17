import { BloqueGranate, PantallaCarga, Silueta, SiluetaLista } from "@/components/siluetas";

/** Mientras llega la ficha de un jugador: la cabecera granate y sus números. */
export default function CargandoJugador() {
  return (
    <PantallaCarga>
      <Silueta className="h-5 w-24" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_3fr] lg:items-start">
        <BloqueGranate className="flex-row gap-4 rounded-2xl p-5">
          <div className="flex flex-1 flex-col gap-3">
            <Silueta className="h-16 w-20" />
            <Silueta className="h-8 w-4/5" />
            <Silueta className="h-4 w-1/2" />
          </div>
          <Silueta className="mt-12 aspect-[3/4] w-28 shrink-0 rounded-xl lg:w-36" />
        </BloqueGranate>
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 6 }, (_, i) => (
              <Silueta key={i} className="h-20 rounded-xl" />
            ))}
          </div>
          <SiluetaLista filas={3} />
        </div>
      </div>
    </PantallaCarga>
  );
}
