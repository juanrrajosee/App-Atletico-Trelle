import {
  PantallaCarga,
  Silueta,
  SiluetaPartido,
  SiluetaPestanas,
  SiluetaTitulo,
} from "@/components/siluetas";

/** Mientras llega el calendario: las pestañas, el título y los partidos. */
export default function CargandoPartidos() {
  return (
    <PantallaCarga>
      <SiluetaPestanas />
      <SiluetaTitulo conSelector />
      <div className="flex flex-col gap-3 lg:max-w-3xl">
        <Silueta className="h-4 w-32" />
        {[0, 1, 2, 3].map((i) => (
          <SiluetaPartido key={i} />
        ))}
      </div>
    </PantallaCarga>
  );
}
