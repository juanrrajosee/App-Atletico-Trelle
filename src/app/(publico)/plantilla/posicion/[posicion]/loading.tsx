import { PantallaCarga, Silueta } from "@/components/siluetas";

/** Mientras llega una línea: tarjetas con la foto en grande. */
export default function CargandoLinea() {
  return (
    <PantallaCarga className="pagina-estrecha">
      <Silueta className="h-5 w-24" />
      <div className="flex flex-col gap-2">
        <Silueta className="h-7 w-40" />
        <Silueta className="h-4 w-24" />
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-4 rounded-xl border bg-card px-4 py-3">
          <Silueta className="aspect-4/5 w-32 shrink-0 rounded-lg lg:w-40" />
          <div className="flex flex-1 flex-col gap-2">
            <Silueta className="h-5 w-3/5" />
            <Silueta className="h-3 w-2/5" />
          </div>
        </div>
      ))}
    </PantallaCarga>
  );
}
