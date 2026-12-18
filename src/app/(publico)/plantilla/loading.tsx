import { PantallaCarga, Silueta, SiluetaPestanas, SiluetaTitulo } from "@/components/siluetas";

/** Mientras llega la plantilla: una fila de fotos por línea. */
export default function CargandoPlantilla() {
  return (
    <PantallaCarga>
      <SiluetaPestanas />
      <SiluetaTitulo />
      {[0, 1].map((linea) => (
        <div key={linea} className="flex flex-col gap-3">
          <Silueta className="h-4 w-28" />
          <div className="-mx-4 flex items-center justify-center gap-3 overflow-hidden px-4 lg:mx-0">
            <Silueta className="aspect-4/5 w-[58%] shrink-0 scale-[0.84] rounded-2xl opacity-60 sm:w-[38%] lg:w-[19%]" />
            <Silueta className="aspect-4/5 w-[58%] shrink-0 rounded-2xl sm:w-[38%] lg:w-[19%]" />
            <Silueta className="aspect-4/5 w-[58%] shrink-0 scale-[0.84] rounded-2xl opacity-60 sm:w-[38%] lg:w-[19%]" />
          </div>
        </div>
      ))}
    </PantallaCarga>
  );
}
