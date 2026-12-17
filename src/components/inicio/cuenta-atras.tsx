"use client";

import { useEffect, useState } from "react";
import { calcularCuentaAtras, type CuentaAtras as Cuenta } from "@/lib/cuenta-atras";

/**
 * Lo que falta para el partido, en tres cajas (días, horas, minutos), como
 * un marcador. Se actualiza sola cada pocos segundos; durante el partido
 * dice que se está jugando.
 */
export function CuentaAtras({ inicio }: { inicio: string }) {
  // En el servidor y al hidratar, la misma hora: luego se pone al día.
  const [ahora, setAhora] = useState<Date | null>(null);

  useEffect(() => {
    const actualizar = () => setAhora(new Date());
    actualizar();
    const reloj = window.setInterval(actualizar, 15_000);
    return () => window.clearInterval(reloj);
  }, []);

  if (!ahora) {
    // Sin parpadeos: el hueco ya tiene su alto antes de saber la hora.
    return <div className="h-[4.5rem]" aria-hidden />;
  }

  const cuenta: Cuenta = calcularCuentaAtras(inicio, ahora);

  if (cuenta.estado !== "falta") {
    return (
      <p className="flex h-[4.5rem] items-center justify-center gap-2 rounded-xl bg-white/10 text-lg font-bold">
        {cuenta.estado === "jugando" ? (
          <>
            <span className="relative flex size-3" aria-hidden>
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-white/70 motion-reduce:animate-none" />
              <span className="relative inline-flex size-3 rounded-full bg-white" />
            </span>
            ¡Se está jugando!
          </>
        ) : (
          "Partido terminado"
        )}
      </p>
    );
  }

  const cajas = [
    { valor: cuenta.dias, nombre: cuenta.dias === 1 ? "día" : "días" },
    { valor: cuenta.horas, nombre: cuenta.horas === 1 ? "hora" : "horas" },
    { valor: cuenta.minutos, nombre: "min" },
  ];

  return (
    <div
      role="timer"
      aria-label={`Faltan ${cuenta.dias} días, ${cuenta.horas} horas y ${cuenta.minutos} minutos`}
      className="grid grid-cols-3 gap-2"
    >
      {cajas.map(({ valor, nombre }) => (
        <div
          key={nombre}
          aria-hidden
          className="flex h-[4.5rem] flex-col items-center justify-center rounded-xl bg-white/12"
        >
          <span className="font-display text-3xl leading-none font-black tabular-nums">
            {String(valor).padStart(2, "0")}
          </span>
          <span className="mt-1 text-xs tracking-wide text-white/75 uppercase">{nombre}</span>
        </div>
      ))}
    </div>
  );
}
