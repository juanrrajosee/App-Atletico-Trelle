"use client";

import { useState, useTransition } from "react";
import type { EstadoPorra } from "@/app/(publico)/partidos/porra/acciones";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

/**
 * Para el administrador: quitar un apodo de la clasificación (por ejemplo,
 * si es ofensivo). Esa persona deja de salir hasta que elija otro.
 */
export function QuitarApodo({
  apodo,
  accion,
}: {
  apodo: string;
  accion: (apodo: string) => Promise<EstadoPorra>;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pendiente, empezar] = useTransition();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" className="h-8 px-2 text-xs text-destructive">
          Quitar
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Quitar el apodo «{apodo}»?</AlertDialogTitle>
          <AlertDialogDescription>
            Deja de salir en la clasificación. Sus apuestas se guardan, y vuelve a salir si elige
            otro apodo.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel className="h-11">Cancelar</AlertDialogCancel>
          <Button
            variant="destructive"
            className="h-11"
            disabled={pendiente}
            onClick={() =>
              empezar(async () => {
                const resultado = await accion(apodo);
                setError(resultado.error);
              })
            }
          >
            {pendiente ? "Quitando…" : "Quitar"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
