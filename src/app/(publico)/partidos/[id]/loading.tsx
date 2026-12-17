import { PantallaCarga, Silueta } from "@/components/siluetas";

/** Mientras llega un partido: el marcador, la fecha y el campo. */
export default function CargandoPartido() {
  return (
    <PantallaCarga className="pagina-estrecha">
      <Silueta className="h-5 w-24" />
      <div className="flex flex-col gap-4 rounded-xl border bg-card px-4 py-5">
        <Silueta className="mx-auto h-4 w-40" />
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
      </div>
      <div className="flex flex-col gap-2">
        <Silueta className="h-4 w-52" />
        <Silueta className="h-4 w-40" />
      </div>
      <Silueta className="h-11 rounded-md" />
    </PantallaCarga>
  );
}
