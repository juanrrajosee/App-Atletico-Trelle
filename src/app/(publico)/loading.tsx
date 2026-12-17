import { PantallaCarga, SiluetaLista, SiluetaTitulo } from "@/components/siluetas";

/**
 * Lo que se ve mientras llega una pantalla que no tiene su propia silueta:
 * la cabecera y la barra de abajo siguen en su sitio, y en medio, un título
 * y una lista.
 */
export default function Cargando() {
  return (
    <PantallaCarga>
      <SiluetaTitulo />
      <SiluetaLista filas={5} />
    </PantallaCarga>
  );
}
