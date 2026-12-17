import type { EstadoPorra } from "@/app/(publico)/partidos/porra/acciones";
import type { FilaPorra } from "@/app/(publico)/partidos/porra/datos";
import { cn } from "@/lib/utils";
import { QuitarApodo } from "./quitar-apodo";

/**
 * La clasificación de la porra: puesto, apodo y puntos, y debajo del apodo
 * los resultados clavados y los aciertos. Empatados a puntos y a exactos,
 * mismo puesto.
 */
export function TablaPorra({
  filas,
  miApodo,
  quitar,
}: {
  filas: FilaPorra[];
  miApodo: string | null;
  /** Solo para el administrador: quitar un apodo. */
  quitar: ((apodo: string) => Promise<EstadoPorra>) | null;
}) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <table className="w-full text-sm">
        <caption className="sr-only">Clasificación de la porra</caption>
        <thead className="border-b text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="w-10 py-2 pr-1 pl-3 text-left font-medium">
              #
            </th>
            <th scope="col" className="px-2 py-2 text-left font-medium">
              Apodo
            </th>
            <th scope="col" className="py-2 pr-4 pl-2 text-right font-semibold text-foreground">
              Puntos
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {filas.map((fila) => {
            const puesto =
              filas.findIndex((otra) => otra.puntos === fila.puntos && otra.exactos === fila.exactos) + 1;
            const mia = fila.apodo === miApodo;
            return (
              <tr
                key={fila.apodo}
                aria-current={mia ? "true" : undefined}
                className={cn(mia && "bg-acento/8")}
              >
                <td className="py-2.5 pr-1 pl-3 align-top tabular-nums">{puesto}</td>
                <th scope="row" className="px-2 py-2.5 text-left font-normal">
                  <span className="flex items-start justify-between gap-2">
                    <span className="flex min-w-0 flex-col">
                      <span className={cn("font-medium break-words", mia && "font-bold text-acento")}>
                        {fila.apodo}
                        {mia && <span className="sr-only"> (tú)</span>}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {fila.exactos === 1 ? "1 exacto" : `${fila.exactos} exactos`} ·{" "}
                        {fila.aciertos} de {fila.pronosticos} acertadas
                      </span>
                    </span>
                    {quitar && !mia && <QuitarApodo apodo={fila.apodo} accion={quitar} />}
                  </span>
                </th>
                <td className="py-2.5 pr-4 pl-2 text-right align-top font-display text-lg leading-tight font-black text-titulo tabular-nums">
                  {fila.puntos}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
