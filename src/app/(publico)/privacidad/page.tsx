import type { Metadata } from "next";
import Link from "next/link";
import { Apartado, DatosTitular, PaginaLegal } from "@/components/pagina-legal";
import { cargarClub } from "../club/datos";

export const metadata: Metadata = {
  title: "Política de privacidad",
};

export default async function PaginaPrivacidad() {
  const club = await cargarClub();
  const email = club.email_privacidad;

  return (
    <PaginaLegal titulo="Política de privacidad" actualizada="17 de diciembre de 2026">
      <p>
        Esta aplicación es del club y la puede usar cualquiera sin cuenta. Aquí
        se explica qué datos personales trata, para qué y qué derechos tienes.
      </p>

      <Apartado titulo="Quién es el responsable">
        <DatosTitular club={club} />
      </Apartado>

      <Apartado titulo="Qué datos tratamos">
        <ul>
          <li>
            <strong>Si usas la aplicación sin cuenta</strong>, ninguno que te
            identifique: no usamos cookies de análisis ni de publicidad. Sí
            contamos las visitas con Vercel Web Analytics, que no usa cookies,
            no te sigue de un día para otro y solo da al club totales (páginas
            vistas, país, navegador y tipo de dispositivo). No se cuentan las
            pantallas de entrar, de tu cuenta ni de gestión.
          </li>
          <li>
            <strong>Si creas una cuenta</strong>: tu email y tu contraseña
            (guardada cifrada: nadie puede leerla). Si entras con Google,
            Google nos da tu email y tu nombre.
          </li>
          <li>
            <strong>Tus votos</strong>: a quién votas en cada partido. Solo se
            publican los totales; nadie, tampoco el club, puede ver a quién
            has votado tú.
          </li>
          <li>
            <strong>Si juegas a la porra</strong>: el apodo que eliges y el
            resultado que apuestas en cada partido. En la clasificación solo
            salen tu apodo y tus puntos; nadie más ve tus apuestas, y de cada
            partido solo se publica cuántos apostaron, cómo se repartieron y
            los apodos de quienes clavaron el resultado.
          </li>
          <li>
            <strong>Si activas los avisos en el móvil</strong> (con cuenta o
            sin ella): la dirección que da tu navegador para mandarte avisos,
            dos claves para cifrarlos y de qué los quieres. No guardamos tu
            nombre ni tu email, ni lo relacionamos con tu cuenta.
          </li>
          <li>
            <strong>Una cookie de sesión</strong>, imprescindible para que
            sigas dentro de tu cuenta.
          </li>
          <li>
            <strong>Al entrar, crear una cuenta o pedir el email para
            recuperar la contraseña</strong>: una huella cifrada de tu
            dirección IP y de tu email (no la dirección ni el email tal cual),
            para frenar a quien intente adivinar contraseñas. Se borra al día
            siguiente.
          </li>
          <li>
            <strong>De los jugadores, de la directiva y del cuerpo técnico</strong>:
            nombre, dorsal, posición, estadísticas de los partidos y cargo,
            que el club publica con su conformidad. De los jugadores, también su
            foto, solo si la ha autorizado (si es menor de edad, su padre,
            madre o tutor). No se publica ningún dato de salud (por ejemplo,
            si un jugador está lesionado).
          </li>
        </ul>
      </Apartado>

      <Apartado titulo="Para qué y con qué base legal">
        <ul>
          <li>
            Gestionar tu cuenta y que puedas votar, porque lo pides al crearla
            (artículo 6.1.b del RGPD).
          </li>
          <li>
            Publicar los resultados y los rankings de las votaciones, siempre
            como totales, sin identificar a nadie.
          </li>
          <li>
            Publicar la plantilla, las estadísticas, las fotos de los
            jugadores, la directiva y el cuerpo técnico, con el consentimiento
            de cada persona
            (artículo 6.1.a del RGPD). Se puede retirar cuando se quiera, y
            la foto se quita.
          </li>
          <li>
            Que juegues a la porra y publicar tu apodo y tus puntos en su
            clasificación, porque lo aceptas expresamente al elegir el apodo
            (artículo 6.1.a del RGPD). Si dejas de querer salir, cambia el
            apodo o borra tu cuenta.
          </li>
          <li>
            Mandarte los avisos que has pedido, porque los activas tú
            (artículo 6.1.a del RGPD). Los quitas cuando quieras en la página
            Avisos o desde los ajustes del móvil.
          </li>
          <li>
            Proteger las cuentas frente a quien intente adivinar contraseñas o
            abusar del envío de emails, por interés legítimo (artículo 6.1.f
            del RGPD).
          </li>
        </ul>
      </Apartado>

      <Apartado titulo="Cuánto tiempo">
        <p>
          Tus datos se guardan mientras tengas la cuenta. Si la borras, tus
          votos siguen contando en los resultados, pero ya sin ninguna
          relación contigo; tu apodo y tus apuestas de la porra, en cambio,
          se borran. Las huellas de los intentos de entrar se borran al
          día siguiente. Los datos de los avisos, hasta que los quites (o tu
          navegador deje de aceptarlos: entonces se borran solos).
        </p>
      </Apartado>

      <Apartado titulo="Quién más los trata">
        <p>
          No vendemos ni cedemos tus datos a nadie. Para funcionar, la
          aplicación usa estos proveedores, que los tratan por encargo del
          club:
        </p>
        <ul>
          <li>Supabase: base de datos, cuentas y fotos de la tienda.</li>
          <li>Vercel: alojamiento de la aplicación y contador de visitas.</li>
          <li>
            El servicio de avisos de tu navegador (Google, Mozilla, Apple o
            Microsoft, según cuál uses): lleva los avisos hasta tu móvil. Van
            cifrados: no pueden leerlos.
          </li>
          <li>
            Google (Gmail): envía, desde la cuenta de correo del club, los
            emails de confirmación y de cambio de contraseña.
          </li>
        </ul>
        <p>
          Si entras con Google, Google trata tus datos según su propia
          política. Algunos de estos proveedores son de Estados Unidos: en ese
          caso los datos salen de la Unión Europea con las garantías que exige
          el RGPD (el Marco de Privacidad de Datos UE-EE. UU. o cláusulas
          contractuales tipo).
        </p>
      </Apartado>

      <Apartado titulo="Tus derechos">
        <p>
          Puedes pedir acceder a tus datos, corregirlos, borrarlos, oponerte a
          su uso, limitarlo o llevártelos
          {email ? (
            <>
              , escribiendo a{" "}
              <a href={`mailto:${email}`} className="underline underline-offset-4">
                {email}
              </a>
            </>
          ) : (
            " escribiendo al club"
          )}
          . También puedes borrar tu cuenta tú mismo desde{" "}
          <Link href="/cuenta" className="underline underline-offset-4">
            Mi cuenta
          </Link>
          .
        </p>
        <p>
          Si crees que no se han respetado tus derechos, puedes reclamar ante
          la Agencia Española de Protección de Datos (
          <a
            href="https://www.aepd.es"
            className="underline underline-offset-4"
            target="_blank"
            rel="noopener noreferrer"
          >
            aepd.es
          </a>
          ).
        </p>
      </Apartado>

      <Apartado titulo="Menores">
        <p>Para crear una cuenta hay que tener 14 años o más.</p>
      </Apartado>

      <Apartado titulo="Cookies">
        <p>
          Solo se usa la cookie de sesión, que es técnica e imprescindible
          para mantener abierta tu cuenta. Por eso no hace falta aceptarla. No
          hay cookies de análisis ni de publicidad.
        </p>
      </Apartado>
    </PaginaLegal>
  );
}
