import {
  BloqueGranate,
  PantallaCarga,
  Silueta,
  SiluetaPestanas,
  SiluetaTitulo,
} from "@/components/siluetas";

/**
 * Mientras llega la clasificación: la tarjeta de cómo va el Trelle y la
 * tabla, fila a fila.
 */
export default function CargandoClasificacion() {
  return (
    <PantallaCarga>
      <SiluetaPestanas />
      <SiluetaTitulo conSelector />
      <div className="flex flex-col gap-3 lg:max-w-3xl">
        <BloqueGranate className="gap-4 rounded-2xl p-5">
          <Silueta className="h-6 w-40" />
          <div className="grid grid-cols-2 gap-3">
            <Silueta className="h-24 rounded-xl" />
            <Silueta className="h-24 rounded-xl" />
          </div>
          <Silueta className="h-4 w-4/5" />
          <Silueta className="h-4 w-3/5" />
        </BloqueGranate>
        <div className="divide-y overflow-hidden rounded-xl border bg-card">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="flex items-center gap-3 px-3 py-3">
              <Silueta className="h-4 w-4" />
              <Silueta className="size-5 rounded-full" />
              <Silueta className="h-4 flex-1" />
              <Silueta className="h-4 w-24" />
            </div>
          ))}
        </div>
      </div>
    </PantallaCarga>
  );
}
