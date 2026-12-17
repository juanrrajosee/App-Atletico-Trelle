import { PantallaCarga, Silueta } from "@/components/siluetas";

/** Mientras llega una noticia: la foto, el título y unos párrafos. */
export default function CargandoNoticia() {
  return (
    <PantallaCarga className="pagina-estrecha">
      <Silueta className="h-5 w-24" />
      <Silueta className="aspect-video rounded-xl" />
      <div className="flex flex-col gap-2">
        <Silueta className="h-4 w-28" />
        <Silueta className="h-8 w-11/12" />
        <Silueta className="h-8 w-3/5" />
      </div>
      <div className="flex flex-col gap-2">
        {["w-full", "w-full", "w-11/12", "w-full", "w-4/5"].map((ancho, i) => (
          <Silueta key={i} className={`h-4 ${ancho}`} />
        ))}
      </div>
    </PantallaCarga>
  );
}
