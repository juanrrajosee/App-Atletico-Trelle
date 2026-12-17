import { PantallaCarga, Silueta, SiluetaPestanas } from "@/components/siluetas";

/** Mientras llega la porra: las reglas, una apuesta y la clasificación. */
export default function CargandoPorra() {
  return (
    <PantallaCarga>
      <SiluetaPestanas />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Silueta className="h-7 w-32" />
            <Silueta className="h-4 w-64" />
          </div>
          <Silueta className="h-28 rounded-xl" />
          <Silueta className="h-52 rounded-xl" />
        </div>
        <div className="flex flex-col gap-3">
          <Silueta className="h-6 w-44" />
          <Silueta className="h-64 rounded-xl" />
        </div>
      </div>
    </PantallaCarga>
  );
}
