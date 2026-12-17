import { PantallaCarga, Silueta, SiluetaTitulo } from "@/components/siluetas";

/** Mientras llegan las noticias: la última en grande y las demás en lista. */
export default function CargandoNoticias() {
  return (
    <PantallaCarga className="pagina-estrecha">
      <SiluetaTitulo />
      <div className="overflow-hidden rounded-2xl border bg-card">
        <Silueta className="aspect-video rounded-none" />
        <div className="flex flex-col gap-2 p-5">
          <Silueta className="h-3 w-28" />
          <Silueta className="h-7 w-4/5" />
          <Silueta className="h-4 w-full" />
        </div>
      </div>
      <div className="divide-y overflow-hidden rounded-xl border bg-card">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3">
            <Silueta className="size-20 shrink-0 rounded-lg" />
            <div className="flex flex-1 flex-col gap-2">
              <Silueta className="h-3 w-20" />
              <Silueta className="h-4 w-4/5" />
              <Silueta className="h-3 w-full" />
            </div>
          </div>
        ))}
      </div>
    </PantallaCarga>
  );
}
