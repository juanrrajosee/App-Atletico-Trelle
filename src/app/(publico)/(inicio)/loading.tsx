import {
  BloqueGranate,
  PantallaCarga,
  Silueta,
  SiluetaPartido,
} from "@/components/siluetas";

/**
 * Mientras llega el inicio: el partido en granate de lado a lado (los
 * escudos, el marcador, la cuenta atrás y los botones), la racha y la
 * primera noticia.
 */
export default function CargandoInicio() {
  return (
    <PantallaCarga>
      <BloqueGranate className="-mx-4 -mt-6 px-5 pt-6 pb-7 lg:mx-0 lg:mt-0 lg:rounded-2xl lg:px-10 lg:py-8">
        <div className="flex items-center justify-between">
          <Silueta className="h-6 w-32 rounded-full" />
          <Silueta className="h-3 w-20" />
        </div>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          {[0, 1, 2].map((i) =>
            i === 1 ? (
              <Silueta key={i} className="h-10 w-20" />
            ) : (
              <div key={i} className="flex flex-col items-center gap-2">
                <Silueta className="size-16 rounded-full" />
                <Silueta className="h-4 w-24" />
              </div>
            ),
          )}
        </div>
        <div className="flex flex-col items-center gap-2">
          <Silueta className="h-4 w-48" />
          <Silueta className="h-4 w-36" />
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[0, 1, 2].map((i) => (
            <Silueta key={i} className="h-20 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Silueta className="h-12 rounded-full" />
          <Silueta className="h-12 rounded-full" />
        </div>
      </BloqueGranate>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-3">
          <Silueta className="h-6 w-36" />
          <SiluetaPartido />
        </div>
        <div className="flex flex-col gap-3">
          <Silueta className="h-6 w-40" />
          <div className="overflow-hidden rounded-2xl border bg-card">
            <Silueta className="aspect-video rounded-none" />
            <div className="flex flex-col gap-2 p-4">
              <Silueta className="h-3 w-24" />
              <Silueta className="h-5 w-4/5" />
              <Silueta className="h-4 w-full" />
            </div>
          </div>
        </div>
      </div>
    </PantallaCarga>
  );
}
