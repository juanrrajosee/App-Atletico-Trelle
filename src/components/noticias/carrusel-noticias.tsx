import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Carrusel } from "@/components/carrusel";
import { Escudo } from "@/components/escudo";
import { resumenDe, type Noticia } from "@/lib/noticias";
import { FechaNoticia } from "./lista-noticias";
import { FotoNoticia } from "./foto-noticia";

/**
 * Las últimas noticias del inicio, en tarjetas que se pasan con el dedo:
 * la foto en grande, la fecha, el título y el resumen. La que no tiene foto
 * lleva el escudo sobre los granates del club.
 */
export function CarruselNoticias({ noticias }: { noticias: Noticia[] }) {
  return (
    <Carrusel etiqueta="Últimas noticias">
      {noticias.map((noticia) => (
        <Link
          key={noticia.id}
          href={`/noticias/${noticia.id}`}
          className="flex w-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm active:opacity-90"
        >
          {noticia.foto ? (
            <FotoNoticia
              ruta={noticia.foto}
              tamanos="(min-width: 1024px) 420px, 85vw"
              className="aspect-video"
            />
          ) : (
            <div className="fondo-portada flex aspect-video items-center justify-center">
              <Escudo tamano={72} decorativo />
            </div>
          )}
          <span className="flex flex-1 flex-col gap-1.5 p-4">
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              <FechaNoticia noticia={noticia} />
            </span>
            <span className="line-clamp-2 text-lg leading-tight font-bold tracking-tight text-titulo">
              {noticia.titulo}
            </span>
            <span className="line-clamp-2 text-sm text-muted-foreground">
              {resumenDe(noticia)}
            </span>
            <span className="mt-auto flex items-center gap-1 pt-1 text-sm font-medium">
              Leer
              <ChevronRight className="size-4" aria-hidden />
            </span>
          </span>
        </Link>
      ))}
    </Carrusel>
  );
}
