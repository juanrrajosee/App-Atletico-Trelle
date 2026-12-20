# App Atlético Trelle

Aplicación del Atlético Trelle para todo el pueblo: calendario y resultados, plantilla y estadísticas de los jugadores, votaciones de la afición, noticias, historia del club y tienda.

## Sobre el proyecto

Cualquiera puede abrir la aplicación y ver cuándo juega el equipo, cómo quedó el último partido o quién está en la plantilla, sin registrarse. La cuenta sirve para participar: cada aficionado vota una vez por categoría en cada partido (MVP, mejor suplente, jugador con más compromiso) y con esas votaciones se hacen los rankings de la temporada.

## Funcionalidades

| | Estado |
|---|---|
| Inicio con el próximo partido y el último resultado | Hecho |
| Plantilla pública (sin datos de salud) y su gestión por el administrador | Hecho |
| Cuentas de aficionado: registro con email confirmado o con Google, y recuperación de contraseña | Hecho |
| Calendario y resultados, con la edición del partido (resultado, alineación y estadísticas) | Hecho |
| Clasificación de la liga, copiada a mano de la FGF | Hecho |
| Votaciones por partido y rankings por categoría | Hecho |
| Porra del resultado de los partidos de liga, con clasificación por apodos | Hecho |
| Estadísticas de la temporada: balance del equipo, clasificaciones y ficha de cada jugador | Hecho |
| Noticias, con borradores, y su escritura por el administrador | Hecho |
| El club: historia, la de Trelle, directiva, cuerpo técnico y contacto, y su edición por el administrador | Hecho |
| Tienda con varias fotos por producto: pedir presupuesto por WhatsApp o por teléfono | Hecho |
| Panel de gestión del administrador con lo que falta por hacer | Hecho |
| Mi cuenta: cambiar la contraseña, salir y borrar la cuenta | Hecho |
| Política de privacidad y aviso legal (borrador, por revisar) | Hecho |
| Importación de los datos de la FGF | Pendiente de su autorización |

## Tecnologías

| Capa | Herramienta |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Estilos | Tailwind CSS + shadcn/ui, con los colores del club (ver abajo) |
| Base de datos | Supabase (PostgreSQL) |
| Autenticación | Supabase Auth |
| Almacenamiento | Supabase Storage (fotos de la tienda) |
| Despliegue | Vercel |

## Roles

- **Aficionado** — cualquiera que se crea una cuenta. Ve lo mismo que sin cuenta y, además, vota después de cada partido.
- **Administrador** — gestiona los datos del club: la plantilla, los partidos (calendario, resultados y alineaciones), las noticias, la sección del club y la tienda.

Sin cuenta se puede consultar todo lo público. La base de datos lo impone con Row Level Security: el público solo lee, y únicamente el administrador escribe.

### Cuentas de usuario

**Crear una cuenta.** Cualquiera se registra desde la aplicación (*Entrar → Crear cuenta*): con email y contraseña (mínimo 8 caracteres), que hay que confirmar desde el enlace que llega por email, o con *Continuar con Google* si está activado. Toda cuenta nueva es de aficionado.

**Hacer administrador a una cuenta.** Se hace por SQL, desde el *SQL Editor* del panel de Supabase, nunca desde la aplicación (así nadie puede concederse a sí mismo más permisos):

```sql
update perfiles set rol = 'administrador'
where id = (select id from auth.users where email = 'correo@ejemplo.com');
```

**Contraseña olvidada.** Desde *Entrar → ¿Has olvidado tu contraseña?* llega un enlace por email para elegir una nueva.

**Mi cuenta.** Con la sesión iniciada, *Mi cuenta* (arriba a la derecha) enseña el email y deja cambiar la contraseña, salir y **borrar la cuenta**. Al borrarla desaparecen la cuenta y el perfil; los votos siguen contando en los resultados, pero sin dueño. Una cuenta de administrador no se puede borrar desde la aplicación, para no dejar el club sin nadie que lo gestione.

**En local**, los emails no salen a internet: los recoge Mailpit en `http://127.0.0.1:54324`, donde se pueden abrir los enlaces.

### Plantilla

La plantilla se ve en **una fila de fotos por línea**, como en el campo con nuestra portería abajo: delanteros, centrocampistas, defensas y, abajo del todo, porteros, que se pasa con el dedo y **da la vuelta sin fin**: después del último vuelve el primero. El jugador del centro va delante y en grande; los de los lados, más pequeños y apagados. Cada tarjeta lleva la foto (o, sin foto, el dorsal en grande sobre granate), el dorsal y el nombre; el administrador ve además si está lesionado o sancionado. En el ordenador hay flechas a los lados. Con uno o dos jugadores en una línea, se quedan quietos (`src/components/plantilla/carrusel-jugadores.tsx`; para dar la vuelta, la fila se pinta tres veces y siempre se vuelve a la del medio, y las copias no las leen los lectores de pantalla).

Tocar a un jugador abre **su ficha**, solo con lo suyo; para ver a otro, se vuelve atrás y se desliza. El título de cada línea lleva a la **página de la línea** (`/plantilla/posicion/delanteros`...): todos los de esa línea con la foto en grande, uno debajo de otro; cada uno lleva a su ficha. Los jugadores de baja, que solo ve el administrador, siguen en su lista al final de la plantilla.

El administrador da de alta a cada jugador desde *Equipo → Plantilla → Añadir*: nombre, apellidos, **apodo** (opcional), dorsal, posición y estado. Si tiene apodo, la aplicación le llama así en todas partes (plantilla, partidos, votaciones y estadísticas), con el nombre completo debajo en la plantilla y en su ficha. El dorsal no se puede repetir entre los que están en la plantilla. El estado (lesionado, sancionado) solo lo ve el administrador: es un dato de salud y no se publica.

Cada jugador puede tener una **foto** (opcional), que se sube desde su formulario. Es una imagen de una persona, así que solo se sube la de quien ha dado su permiso para publicarla (y, si es menor, el de su padre, madre o tutor); quitarla es igual de fácil. Se reduce en el móvil a 640 píxeles por el lado largo antes de subirla, y se guarda en el bucket público `jugadores`. En la lista ocupa el hueco del dorsal (que pasa a una chapa en la esquina) y en su ficha va junto al nombre; sin foto, todo se ve como antes.

### Partidos

El administrador lo hace todo desde la propia aplicación, en *Partidos*:

1. **Añadir el partido** al calendario (*Añadir*): rival, fecha y hora, en casa o fuera y, si se quiere, el campo y la competición. Las horas se escriben y se muestran siempre en hora de España.
2. **Poner el resultado** cuando se ha jugado (*Editar partido*): el estado pasa a *Jugado* y se piden los goles. Un partido que aún no ha empezado no puede estar jugado. Si se aplaza, se marca como *Aplazado*.
3. **Registrar la alineación** (*Alineación y estadísticas*): cada jugador como titular, suplente o no convocado y, de los convocados, los minutos, los goles y las tarjetas (las asistencias no se apuntan: no hay forma fiable de saberlas). Se guarda entera de una vez.

La base de datos cuida de que todo cuadre: un partido jugado tiene siempre los dos goles y uno sin jugar ninguno; los goles de los jugadores no pueden pasar de los del equipo (pueden quedarse por debajo, por ejemplo con un gol en propia puerta del rival); y a un partido con alineación no se le puede quitar el resultado: antes hay que borrarla (dejando a todos como no convocados).

Borrar un partido borra también su alineación y sus estadísticas.

#### Escudos de los rivales

Los partidos, el marcador del inicio, la clasificación y las imágenes al compartir llevan el escudo de cada rival. Están en `src/assets/escudos/` (PNG con el fondo quitado, cuadrados) y se eligen por el nombre: `src/lib/escudos-rivales.ts` busca una palabra que distinga al equipo («cenlle», «barra de mino»...) sin mirar tildes, mayúsculas ni puntos, así que vale para «C.D. CENLLE» de la federación y para «C.D. Cenlle» del partido. Si un rival no tiene escudo, sale uno genérico. Para añadir uno: la imagen en esa carpeta, una línea en `escudos-rivales.ts` y otra en `src/components/escudo-rival.tsx` (los tests comprueban que cada uno tenga su imagen). Están los trece de la liga y el Maside F.C. (Copa).

#### Calendario en el móvil

En *Partidos*, el desplegable *Los partidos en tu calendario* suscribe al calendario con todos los partidos (`/calendario.ics`): *Suscribirme* (iPhone y Mac, con `webcal://`), *Google Calendar* (Android; si en el móvil no se abre, se hace una vez desde un ordenador) o *Copiar el enlace* para otra aplicación. Los cambios de hora, los aplazamientos y los resultados llegan solos, cuando el calendario vuelve a mirar (pide hacerlo cada 6 horas; cada aplicación decide). Cada partido sin jugar tiene además el botón *Añadir a mi calendario* (`/partidos/[id]/calendario.ics`). Cada partido dura dos horas en el calendario; los jugados llevan el resultado en el título y los aplazados salen como provisionales. El archivo lo genera `src/lib/calendario.ts` (con tests).

#### Clasificación

*Partidos* tiene dos pestañas: *Calendario* (los próximos partidos y los resultados) y *Clasificación* (`/partidos/clasificacion`), con la tabla de la liga: posición, equipo, puntos, jugados, ganados, empatados y perdidos, los últimos resultados (G, E o P, del más antiguo al más reciente, como los da la federación) y, si algún equipo la tiene, la sanción en puntos. Encima de la tabla, una tarjeta con cómo va el Atlético Trelle: su puesto, sus puntos y partidos, la zona en la que está (o *Líder*), a cuántos puntos tiene al líder, al de justo encima y al de justo debajo, y sus últimos resultados (`resumenTrelle()` en `src/lib/clasificacion.ts`, con tests). En la tabla, el Atlético Trelle va destacado, y la franja de color de la federación se enseña en los colores del club con su leyenda (*Ascenso*, *Promoción*, *Descenso*). Debajo, la fecha de la última actualización y la fuente. Se puede ver la de temporadas anteriores con las flechas, si se guardó.

No se calcula con nuestros partidos (solo tenemos los del Trelle): se copia de la web de la FGF después de cada jornada, una fila por equipo y temporada, en la tabla `clasificacion` (migración `0031_clasificacion.sql`). Cualquiera la lee y solo el administrador la cambia. La base de datos comprueba que no se repitan posiciones ni equipos en una temporada, que ganados, empatados y perdidos sumen los jugados y que los últimos resultados sean solo G, E o P. El administrador la actualiza desde la propia aplicación, con el botón *Editar clasificación* (`/partidos/clasificacion/editar`): una tarjeta por equipo, en el orden de la federación (se mueve con las flechas, o con *Ordenar por puntos* para empezar), donde se escriben los ganados, empatados, perdidos y la sanción; los puntos y los partidos jugados salen solos. Los últimos resultados se marcan tocando cada hueco (G, E, P o nada) y la franja de color se elige en una lista. Se guarda entera de una vez con `guardar_clasificacion()` (migración `0033_guardar_clasificacion.sql`), que sustituye la de la temporada en una sola transacción y calcula ella misma los puntos y los jugados.

### Diseño

Los colores son los del club, el granate y el blanco de la equipación roxibranca: granate oscuro (`#6e1520`) para los títulos y las portadas, granate (`#8a1c2b`) para la acción principal y lo que está activo, y blanco y grises cálidos para lo demás. Los tokens están en `src/app/globals.css`:

- **Letra:** Inter en toda la aplicación. Los titulares grandes, en su peso más grueso (900), en mayúsculas y con las letras muy juntas (`titular`).
- **Formas:** botones, etiquetas y pestañas son píldoras; las tarjetas y los campos tienen esquinas de 10 px y los bloques grandes de 28 px.
- **Plano:** líneas finas en lugar de sombras; solo lo que flota (un aviso, una tarjeta al pasar el ratón) lleva una sombra suave.
- **Portadas** (`fondo-portada`): los dos granates de la camiseta en diagonal, con el texto en blanco; invierten solos los colores de lo que llevan dentro.
- **Resultados y estados:** victoria en granate, empate en gris y derrota con borde, siempre con su letra o su palabra. Las tarjetas amarillas y rojas de las actas se pintan de su color.
- **Cabecera:** blanca y fija arriba; en el ordenador, las secciones son píldoras y la activa va en granate.

### Votaciones

Después de cada partido, la afición vota en tres categorías:

| Categoría | A quién se puede votar |
|---|---|
| MVP del partido | A los que jugaron |
| Mejor suplente | A los suplentes que salieron al campo |
| Jugador con más compromiso | A todos los convocados |

- **Cuándo:** la votación se abre en cuanto el partido está jugado y tiene la alineación registrada, y dura 24 horas desde que se registró la alineación por primera vez (corregirla después no la alarga). Un partido de hace más de 7 días no abre votación aunque se le registre ahora la alineación, para que meter partidos antiguos no abra votaciones de golpe.
- **Sin votación en las goleadas:** si el Atlético Trelle pierde por **4 goles o más** de diferencia, ese partido no tiene votación (migración `0030_sin_votacion_en_goleadas.sql`): nadie puede votar, ni siquiera saltándose la aplicación, y la ficha del partido dice que no hay votación. Se sabe en cuanto se pone el resultado, sin esperar a la alineación, y da igual jugar en casa o fuera. Si un partido ya tenía votos y luego su resultado se corrige a una goleada, esos votos no cuentan en el ranking. El número (4) está en la función `diferencia_sin_votacion()` de la base de datos: para cambiarlo basta con otra migración que la sustituya.
- **Quién:** cualquiera con cuenta, un voto por categoría y partido, que no se puede cambiar. Sin cuenta, la ficha del partido invita a entrar y, al hacerlo, se vuelve al partido.
- **Aviso en el inicio:** mientras la votación está abierta, el inicio lleva una tarjeta grande en los granates del club con el resultado, la competición, quién marcó, las tres categorías, hasta cuándo se puede votar y el botón *Votar ahora*, que lleva a la votación del partido. La página *Votaciones* enseña la misma tarjeta; el panel de *Gestión*, un aviso pequeño.
- **Votar:** paso a paso, una categoría cada vez (*Paso 1 de 3*), con las fotos de los candidatos en cuadrícula (o su dorsal, si no tienen foto). Se toca a uno, se confirma con *Votar a…* y se pasa a la siguiente; arriba, una barra con las categorías ya votadas. Al acabar, *¡Gracias por votar!* con los tres votados. Si no salió ningún suplente, ese paso no aparece.
- **Resultados:** mientras está abierta nadie ve cómo va. Al cerrarse, la ficha del partido enseña, por categoría, el ganador con su foto (con empate, ganan todos los empatados) y todos los votados con sus votos, su porcentaje y una barra.
- **El sobre del inicio:** durante las 24 horas siguientes al cierre, el inicio enseña un sobre cerrado con el escudo como sello. Al tocarlo, la solapa se abre y sale el podio: el MVP arriba y en medio, el mejor suplente a la izquierda un poco más abajo y el jugador con más compromiso a la derecha, más abajo todavía, cada uno con su foto, su nombre y sus votos; los empatados comparten escalón. Debajo, *Más información de las votaciones* lleva a los resultados del partido. Quien ya lo abrió lo ve abierto las siguientes veces (se recuerda en el navegador), y quien pide reducir el movimiento lo ve sin animaciones. Si nadie votó, no sale.
- **Ranking:** en *Votaciones*, por temporada (del 1 de julio al 30 de junio) y categoría: cuántas veces ha ganado cada jugador y, para desempatar, cuántos votos suma.
- **Privacidad:** nadie, tampoco el administrador, puede ver a quién ha votado cada cuenta: solo se publican los totales. Si se borra una cuenta, sus votos siguen contando, ya sin dueño.

Todas estas reglas las impone la base de datos, no solo la pantalla.

### Porra

En *Partidos → Porra* (`/partidos/porra`), los aficionados con cuenta adivinan el resultado de los **partidos de liga** (los de Copa no tienen porra). Para jugar se elige un **apodo** la primera vez, aceptando que salga en la clasificación: es lo único que se publica (ni el nombre ni el email). Después se cambia en *Mi cuenta*, **una vez cada 7 días** (elegirlo la primera vez no cuenta). No se puede usar un apodo que parezca del club: que contenga «Atlético Trelle» (o «At. Trelle»), «admin», «oficial» o «moderador», con o sin tildes, espacios o puntos («Pepe de Trelle» sí vale). Estos límites están en la base de datos (migración `0037_limites_apodo.sql`): el apodo solo se cambia con `guardar_apodo_porra()`, no tocando la tabla. Se puede apostar en los tres próximos partidos con los botones − y + de cada equipo; una vez guardada, la apuesta se queda resumida en una línea (los escudos y el resultado) con el botón *Editar*. Se puede cambiar hasta **5 minutos antes** de la hora del partido (migración `0036_porra_cierre.sql`). **3 puntos** por el resultado exacto y **1** por acertar quién gana o el empate. La clasificación de la temporada ordena por puntos y, con empate, por resultados clavados (los empatados en las dos cosas comparten puesto); debajo de cada apodo salen sus exactos y sus aciertos.

En la página de cada partido de liga hay un apartado *La porra*: mientras está abierta, cuántos han apostado y la apuesta de quien mira; desde que se cierra, cómo se repartieron (victoria, empate o derrota); ya jugado, quién lo clavó y los puntos de quien mira. En el inicio, el próximo partido de liga lleva el botón rojo *Haz tu porra*.

Todas las reglas están en la base de datos (migración `0035_porra.sql`): tablas `apodos_porra` y `pronosticos` con RLS (cada cuenta solo ve lo suyo), `guardar_apodo_porra()` y `guardar_pronostico()` con mensajes claros, y `resumen_porra()` y `clasificacion_porra()`, que publican solo totales y apodos. El administrador puede **quitar un apodo** desde la clasificación (por ejemplo, si es ofensivo): esa cuenta deja de salir y no puede elegir otro hasta 7 días después (sus apuestas se guardan). Al borrar una cuenta se borran su apodo y sus apuestas. Las mismas reglas, para la pantalla, en `src/lib/porra.ts` (con tests).

### Estadísticas

Salen solas de los resultados y de las alineaciones que registra el administrador; no hay que meter nada más. Van por temporada (del 1 de julio al 30 de junio), y en cada pantalla se puede pasar a las anteriores, desde la 2023/24.

- **Récords de la temporada** (debajo del balance): la mayor goleada, la racha más larga sin perder y la de victorias seguidas (con *y sigue* si sigue viva), las porterías a cero, lo que más ha marcado un jugador en un partido, los hat-tricks y quién lleva más minutos. Salen solos de los resultados y las alineaciones (`src/lib/records.ts`, con tests) y solo aparecen los que tienen algo que contar.
- **Estadísticas:** el balance del equipo (partidos, victorias, empates, derrotas y goles) y las clasificaciones de goleadores, minutos, partidos jugados y tarjetas. En cada una (menos en las tarjetas), los tres primeros suben a un podio con su foto: el primero en medio y más alto, con la copa; el segundo a la izquierda y el tercero a la derecha, con aros de oro, plata y bronce (los empatados comparten medalla y escalón). El resto sigue en lista con una foto pequeña. Quien no ha dado permiso para su foto sale con su dorsal. El ranking de las votaciones usa el mismo podio.
- **Ficha de cada jugador:** sus convocatorias, partidos jugados, titularidades, minutos, goles y tarjetas; lo que ha ganado en las votaciones, como medallas (MVP, mejor suplente y compromiso, con las veces); un gráfico **partido a partido** (una barra por partido con los minutos que jugó sobre el hueco de un partido entero, más clara si salió de suplente, una bolita dorada por gol encima y el escudo del rival debajo; con muchos partidos se desplaza de lado y empieza por los últimos; cada barra lleva a su partido), y la lista de sus partidos, que tiene los mismos datos en texto.
- **Porteros:** en su ficha no salen los goles (es muy raro que marquen), sino los **goles encajados** y los **minutos por gol encajado** (sus minutos entre los goles que le han marcado, redondeado; sin goles encajados, una raya). En la lista de sus partidos, cuántos encajó en cada uno, o *portería a cero*; en el gráfico, las bolitas (grises) son los goles encajados.

Los goles encajados se apuntan en la alineación, por portero y partido (migración `0032_goles_encajados.sql`): así cuadran también cuando se cambia el portero a mitad de partido. Entre todos no pueden pasar de los goles del rival. Al aplicar la migración, en los partidos ya registrados en los que jugó un solo portero se le apuntaron todos los goles del rival; si jugaron dos, hay que ponerlos a mano en *Alineación y estadísticas*.

Solo cuentan los partidos jugados. Un jugador está *convocado* si figura en la alineación, y ha *jugado* si fue titular o salió desde el banquillo. Los jugadores dados de baja conservan su historial.

### Noticias

El administrador las escribe desde *Noticias → Nueva*: título, un resumen opcional (para la lista y para la vista previa al compartir el enlace; si no hay, se usa el principio del texto) y el texto, con los párrafos separados por una línea en blanco. Puede llevar una **foto de portada** opcional: como en la tienda, se reduce en el móvil antes de subirla y se guarda en el bucket público `noticias` (migración `0023_fotos_noticias.sql`), donde solo el administrador sube y borra. Sale arriba en la noticia, en la destacada, como miniatura en las listas y en la vista previa al compartir el enlace. Al cambiarla, quitarla o borrar la noticia, la anterior se borra.

Una noticia se guarda como *borrador* (solo la ve el administrador) o *publicada*. Al publicarla se le pone la fecha de ese momento, que no cambia aunque se edite después. En *Noticias*, la más reciente sale destacada arriba; el inicio enseña las tres últimas publicadas.

### El club

La sección *Club* enseña la historia del club, la de Trelle, la directiva, el cuerpo técnico y el contacto (teléfono y email que se pueden pulsar, y el campo). El administrador lo rellena todo desde la propia sección: *Editar historia y contacto* para los textos y el contacto, y *Añadir* (o tocar a una persona) para la directiva y para el cuerpo técnico, con su cargo y su posición en la lista. Lo que no se ha escrito no sale.

La directiva y el cuerpo técnico (entrenador, delegado…) son dos listas iguales, cada una con su tabla (`directiva` y `cuerpo_tecnico`, esta desde la migración `0027_cuerpo_tecnico.sql`): cualquiera las lee y solo el administrador las cambia. Son datos de personas que se publican: se añade solo a quien esté de acuerdo.

### Tienda

Dentro de *Club*, en la pestaña *Tienda*. Los productos no se compran en la aplicación: cada uno tiene los botones *Por WhatsApp* (con un mensaje ya escrito: «Hola, me interesa … ¿Me podéis dar presupuesto?») y *Llamar*, los dos al teléfono del club que se pone en *Club → Editar historia y contacto*. Sin ese teléfono no salen los botones.

El administrador añade productos desde *Tienda → Añadir*: fotos (hasta 6), nombre, descripción, precio orientativo (opcional; si no se pone, no se enseña), posición en la tienda y si se ve. Un producto agotado se puede ocultar en vez de borrarlo.

Las fotos se hacen o se eligen desde el móvil (se pueden elegir varias de golpe) y **se reducen en el propio móvil** (1600 píxeles por el lado largo, en JPEG) antes de subirlas, así cada una pesa unos cientos de KB en lugar de varios MB. Un producto puede tener **hasta 6**. En el formulario se ven como una tira de miniaturas: con las flechas se cambia su orden, con la cruz se quita una, y **la primera es la portada** (la de la lista de la tienda y la que sale al compartir el enlace). En la página del producto el público ve una galería que se desliza con el dedo, con flechas, contador y miniaturas; en la lista, la portada lleva un aviso con cuántas fotos tiene. Las rutas de las fotos, en orden, están en la columna `fotos` de `productos` (migración `0029_fotos_producto.sql`; la columna antigua `foto` queda en desuso y se quitará en una migración posterior). Se guardan en el bucket público `productos` de Supabase Storage, que crea la migración `0018_tienda.sql`: cualquiera ve las fotos, pero solo el administrador las sube y las borra. Las fotos nuevas de un envío no pueden pesar más de 3,4 MB en total (Vercel no deja pasar más de 4,5 MB por petición): se avisa al elegirlas, y el servidor lo vuelve a comprobar. El servidor tampoco se fía del navegador: solo acepta rutas que ya sean del producto, comprueba el contenido de cada foto nueva y, al cambiar las fotos, quitar una o borrar el producto, borra de Storage las que sobran.

### Gestión

El administrador ve *Gestión* en la cabecera. Lleva a un panel con atajos para añadir un partido, una noticia o un producto, la votación abierta si la hay, y lo pendiente: partidos cuya hora ya pasó y siguen sin resultado, partidos jugados sin alineación (sin ella no hay votación ni estadísticas), lo que falta en la sección del club y lo que está sin publicar. Cada aviso lleva a donde se arregla.

#### Copia de seguridad

El plan gratuito de Supabase no hace copias automáticas (*Database → Backups* lo avisa), así que *Gestión* tiene un botón **Descargar copia**. Baja un único archivo `.sql` (`/administracion/copia`, solo para el administrador) con los datos de las tablas del club: jugadores, partidos, estadísticas de los partidos, noticias, directiva, cuerpo técnico, tienda, la clasificación de la liga y la información del club. **No** lleva las fotos (solo su ruta: hay que guardar los originales aparte), ni las cuentas de los aficionados ni sus votos. Lleva datos personales, incluido el estado de salud de los jugadores: se guarda en un sitio privado y no se comparte. Conviene bajar una después de cada partido, o al menos una vez al mes.

Para restaurarla en un proyecto de Supabase con las migraciones ya aplicadas (`npx supabase db push`), se pega entera en el *SQL Editor* y se pulsa *Run*. Va en una transacción (si algo falla, no se cambia nada), y si una fila ya existe no se toca, así que se puede ejecutar encima de datos que ya estén. Los textos con comillas, barras o saltos de línea viajan escapados (`src/lib/copia.ts`, con tests). Se probó la ida y vuelta: copia, vaciar las tablas, restaurar con el archivo, y las ocho tablas quedan idénticas.

### Privacidad y aviso legal

Las páginas *Privacidad* y *Aviso legal* se enlazan en el pie de todas las pantallas y en el registro. Explican qué datos personales trata la aplicación, para qué, quién más los trata (Supabase, Vercel, Google —que envía los correos desde la cuenta de Gmail del club— y, si se usa, el acceso con Google) y cómo ejercer los derechos. Como responsable aparecen los datos legales del club (nombre, CIF, domicilio y email de privacidad), que se editan en *Club → Editar historia y contacto*; se cargaron con los de su ficha en la FGF.

Los textos son un **borrador** redactado para esta aplicación: antes de abrirla al público conviene que los revise alguien que conozca la normativa de protección de datos.

### Seguridad

- **Base de datos**: todas las tablas tienen Row Level Security; los tests de `supabase/tests/` comprueban qué puede leer y cambiar cada uno (sin cuenta, aficionado y administrador).
- **Contador de visitas**: Vercel Web Analytics (`src/components/visitas.tsx`), sin cookies. Solo cuenta las páginas públicas y sin lo que va detrás de la dirección (`?…` y `#…`); no cuenta entrar, la cuenta ni la gestión (`src/lib/visitas.ts`, con tests). Carga el script desde la propia dirección de la web (`/_vercel/insights/script.js`), así que la Content-Security-Policy no necesita permitir ningún servidor más. Los números se ven en el panel de Vercel → *Analytics*, y hay que activarlo allí una vez (*Enable*). La *Privacidad* lo menciona.
- **Funciones de la base de datos**: las que usan los disparadores (`gestionar_nuevo_usuario`, `marcar_actualizacion`, `comprobar_resultado_con_alineacion`) no se pueden ejecutar desde la API (migración 0028). Las que sí se llaman desde fuera lo hacen a propósito: `es_administrador` (la usan las reglas de RLS), los resultados públicos de las votaciones, los límites de intentos, y, solo con cuenta, votar, guardar la alineación y borrar la cuenta. Todas las `security definer` fijan su `search_path`. El *Security Advisor* de Supabase lista las `security definer` como avisos y la vista `jugadores_publicos` como error: es lo esperado, y los tests de `supabase/tests/18_funciones_internas.sql` fijan cuáles son.
- **Dependencias**: `npm audit --omit=dev` sin vulnerabilidades. Dependabot (`.github/dependabot.yml`) abre cada lunes un pull request con las actualizaciones pequeñas; las de versión mayor se hacen a mano.
- **Servidor**: el navegador nunca habla con Supabase; todo pasa por el servidor de la aplicación. Next.js rechaza los formularios (Server Actions) que llegan desde otra web.
- **Límites de intentos** (`src/lib/limites.ts` y migración 0025): entrar, crear una cuenta y pedir el email para recuperar la contraseña tienen un tope por dirección IP y, en entrar y recuperar, también por email:

  | Acción | Por email | Por IP |
  | --- | --- | --- |
  | Contraseñas equivocadas al entrar | 10 cada 15 minutos | 30 cada 15 minutos |
  | Crear una cuenta | — | 10 por hora |
  | Email para recuperar la contraseña | 3 por hora | 10 por hora |

  Al pasarse, la aplicación dice que se espere unos minutos (aunque la contraseña sea la buena). Supabase tiene sus propios límites, pero ve la dirección del servidor de la aplicación, no la de cada persona; estos usan la dirección real. Se guarda solo una huella de la IP y del email, en el esquema `privado`, que la API no publica, y se borra al día siguiente. La huella es un HMAC-SHA256 con el secreto `LIMITES_SECRETO` (variable de entorno solo del servidor, `src/lib/huella.ts`): así nadie puede calcular desde fuera la huella de un email o una IP y apuntar intentos a nombre de otro llamando directamente a la base de datos. Sin la variable, los límites funcionan igual con un SHA-256 simple, pero con ese hueco. Los límites se cambian en la función `privado.limite_de()`. Si la base de datos aún no tiene la migración, no se bloquea a nadie.
- **Validación de lo que se escribe**: cada formulario se valida en el servidor (con zod, en los `validacion.ts`), y la base de datos repite las mismas reglas (longitudes, formatos, máximos), así que nada se guarda sin cumplirlas aunque llegue sin pasar por la aplicación. Además:
  - las fotos se comprueban por su contenido, no solo por el tipo que dice el navegador (`src/lib/fotos.ts`);
  - la página a la que se vuelve después de entrar (`?siguiente=`) tiene que ser de la propia aplicación (`src/lib/rutas.ts`): un enlace no puede llevar a otra web tras entrar;
  - los ids de las direcciones se comprueban antes de buscarlos (`src/lib/ids.ts`);
  - React escapa todo el texto que se enseña, y la aplicación nunca pinta HTML escrito por alguien.
- **Cabeceras de seguridad** (`src/lib/seguridad.ts`), en todas las respuestas:
  - *Content-Security-Policy*, que pone `src/proxy.ts` con un nonce nuevo en cada petición: solo se ejecutan los scripts de la propia aplicación, así que un script colado en un texto no funciona; las imágenes solo pueden venir de la aplicación y de Supabase; los formularios solo van a la aplicación (y a Supabase y Google para entrar con Google), y nadie puede meter la aplicación en un iframe. Por el nonce, todas las páginas se generan en cada petición (`connection()` en `src/app/layout.tsx`).
  - *X-Frame-Options*, *X-Content-Type-Options*, *Referrer-Policy*, *Permissions-Policy* (sin cámara, micrófono ni ubicación), *Strict-Transport-Security* y *Cross-Origin-Opener-Policy*, en `next.config.ts`, que además quita la cabecera *X-Powered-By*.

  Si algún día se añade algo de fuera (un vídeo de YouTube, estadísticas de visitas…), hay que permitirlo en la Content-Security-Policy o el navegador lo bloqueará.

### Avisos en el móvil

Cualquiera, con cuenta o sin ella, puede activar avisos en su móvil (página *Avisos*, enlazada en el pie, o la invitación que sale en el inicio hasta que se activan o se cierra). Hay cuatro tipos, y cada uno elige cuáles quiere:

| Aviso | Cuándo | Al tocarlo |
|---|---|---|
| Votación abierta | Al registrarse la alineación (se abre la votación) | La votación del partido |
| Ganadores | Al cerrarse la votación, si alguien votó | El inicio, con el sobre |
| Noticia nueva | Al publicarse (las programadas, a su hora) | La noticia |
| Recordatorio | En las 4 horas antes de cada partido | El partido |

**Cómo funciona.** El navegador da una dirección y unas claves para mandarle avisos (*Web Push*), que se guardan sin nombre ni email en el esquema `privado` de Supabase (migración `0034_avisos.sql`): la API no lo enseña, cada navegador solo puede tocar su propia suscripción y solo se aceptan direcciones de los servicios de avisos de Chrome, Firefox, Safari y Edge. Una **tarea programada de Supabase** (`pg_cron` + `pg_net`) llama cada 10 minutos a `/api/avisos` con el secreto de los avisos; la aplicación mira qué toca avisar (`src/lib/avisos-envio.ts`), apunta cada aviso como enviado antes de mandarlo (así nunca se manda dos veces) y lo manda con `web-push` a quien lo quiera. Las suscripciones que el navegador ya no acepta se borran solas. El *service worker* (`public/sw.js`) solo recibe los avisos y abre la página al tocarlos: no guarda nada en caché. En el **iPhone** solo funcionan con la app instalada en la pantalla de inicio (iOS 16.4 o posterior); la página *Avisos* lo explica.

**Ponerlos en marcha (una vez).**

1. Aplicar la migración `0034` en Supabase (crea las tablas y el secreto de los avisos).
2. En la app, *Gestión → Avisos en el móvil → Crear las claves*. Se crean en tu navegador: copia `NEXT_PUBLIC_VAPID_PUBLIC_KEY` y `VAPID_PRIVATE_KEY` en Vercel → *Settings → Environment Variables*.
3. En Supabase → *SQL Editor*, el SQL de configuración de los avisos: activa `pg_cron` y `pg_net`, programa la llamada cada 10 minutos y, al final, enseña el secreto. Cópialo en Vercel como `AVISOS_SECRETO`.
4. En Vercel, *Deployments → el último → Redeploy* (la clave pública se mete en la app al compilar).
5. Activa los avisos en tu móvil y, en *Gestión → Avisos en el móvil*, mándate uno de prueba. Ahí también se ve si falta algo y cuánta gente tiene cada aviso.

Si cambias las claves, quien ya tuviera los avisos tiene que volver a activarlos. Para ver si la tarea programada llega bien: `select status_code, content::text from net._http_response order by created desc limit 5;` (tiene que salir 200).

### Al compartir un enlace

Al pegar un enlace en WhatsApp (o en Telegram, redes...) sale una vista previa con imagen, generada por la propia app en los granates del club (`next/og`, con Inter de `src/assets/fuentes/`, licencia OFL):

- **Un partido** (`/partidos/[id]`): los dos equipos con su escudo, el resultado (o la hora y el campo si aún no se ha jugado, o *Aplazado*), quién marcó y, con la votación cerrada, el MVP de la afición. El título de la vista previa lleva el resultado («Atlético Trelle 11-0 C.D. Palmes»).
- **La clasificación** (`/partidos/clasificacion`): la tabla de la temporada, con los escudos y el Trelle destacado.
- **Cualquier otra página**: el escudo y el nombre del club (`src/app/opengraph-image.tsx`). Las noticias y los productos con foto usan su foto; sin foto, esta.

La dirección completa de las imágenes sale de `VERCEL_PROJECT_PRODUCTION_URL`, que pone Vercel (en el ordenador, `localhost:3000`). WhatsApp guarda la vista previa de cada enlace un tiempo: si se comparte antes del resultado, puede seguir enseñando la de antes. El escudo original es de 150 píxeles: con uno de más resolución, las imágenes saldrían más nítidas.

### Inicio

Lo primero que se ve, de lado a lado en el móvil y en los granates del club, es **el partido**: el próximo, con la fecha, el campo, una cuenta atrás (días, horas y minutos, que se actualiza sola y durante el partido dice *¡Se está jugando!*) y los botones *Ver partido* y *Añadir al calendario* (blancos) y, si es de liga, *Haz tu porra* (rojo). Durante los dos días siguientes a un partido, ese hueco lo ocupa su resultado, con quién marcó. Mientras su votación está abierta, y mientras sale el sobre con el podio de los ganadores, el resultado ya se ve ahí: entonces **no se repite en ningún otro sitio** (ni arriba ni en «Último resultado»), y arriba va el próximo partido o, si no hay ninguno apuntado, la portada del club. Cuando termina todo eso, vuelve a salir el último resultado (`src/lib/inicio.ts`, con tests). Sin partidos, sale la portada del club. Debajo: los avisos de votación, la invitación a activar los avisos, el sobre con el podio, el partido que no esté arriba (próximo o último resultado), la racha y las noticias.

Las **últimas cinco noticias** van en un carrusel que se pasa con el dedo (`src/components/carrusel.tsx`, con el desplazamiento del propio navegador): cada tarjeta lleva la foto en grande (o el escudo sobre los granates, si no tiene), la fecha, el título y el resumen, y la siguiente asoma por la derecha. Debajo, un punto por noticia: el de la que se ve va alargado, y tocar uno lleva a esa. Con una sola noticia no hay puntos.

### Pantallas de carga

Mientras llega una página, en vez de quedarse en blanco, sale su silueta: bloques grises que laten con la forma de lo que va a aparecer (el partido en granate del inicio, la tarjeta y la tabla de la clasificación, los podios de estadísticas y votaciones, las fotos de la plantilla, la ficha de un jugador, la foto y el texto de una noticia...). Son los `loading.tsx` de cada sección, hechos con las piezas de `src/components/siluetas.tsx`; las páginas sin silueta propia usan la general (un título y una lista). Los lectores de pantalla oyen «Cargando…», y quien pide reducir el movimiento las ve quietas.

### Navegación

La barra de abajo tiene *Inicio*, *Partidos*, *Noticias*, *Equipo* y *Club*. *Partidos* reúne con pestañas el calendario y la clasificación, *Equipo* la plantilla, las estadísticas y las votaciones, y *Club* la información del club y la tienda. En un móvil caben cómodamente cinco secciones, así que lo que venga se agrupa igual.

**Instalarla en el móvil.** La web lleva la ficha de una app instalable (`src/app/manifest.ts`, que Next sirve en `/manifest.webmanifest`) y los iconos con el escudo en `public/iconos/` (192, 512 y uno adaptable de 512). En Android, Chrome ofrece *Instalar aplicación*; en el iPhone, desde Safari, *Compartir → Añadir a pantalla de inicio*. Se abre a pantalla completa, con su nombre y el escudo, sin la barra del navegador. No funciona sin internet ni manda notificaciones. Un enlace abierto desde WhatsApp u otra app se abre en su navegador interno, que no deja instalarla: hay que abrirlo en Safari o en Chrome. La app instalada guarda su propia sesión, aparte de la del navegador. El escudo original es de 150 píxeles; con uno de más resolución, los iconos grandes saldrían más nítidos.

### Datos de la Federación Galega de Fútbol (FGF)

La web de la FGF publica el calendario, los resultados y las actas de los partidos del Trelle, pero su [aviso legal](https://www.futgal.es/pnfg/NNws_ShwNewDup?codigo=15023&cod_primaria=140&cod_secundaria=140) solo permite un uso particular: copiar o publicar sus contenidos requiere su autorización previa y por escrito. Además, la web oculta los marcadores a los programas que la leen. Por eso la aplicación no la importa: los datos se meten a mano, y la importación queda pendiente de pedirle permiso a la FGF.

## Puesta en marcha

Requisitos: Node.js 20 o superior y Docker (para levantar Supabase en local).

```bash
# Clonar el repositorio
git clone https://github.com/juanrrajosee/App-Atletico-Trelle.git
cd App-Atletico-Trelle

# Instalar dependencias (incluye la CLI de Supabase)
npm install

# Levantar Supabase en local; al terminar muestra la URL y las claves
npm run db:iniciar

# Configurar las variables de entorno con esos valores
cp .env.example .env.local

# Levantar el entorno de desarrollo
npm run dev
```

La aplicación queda disponible en `http://localhost:3000`. En desarrollo, ábrela con `localhost` y no con `127.0.0.1`: Next.js solo le sirve a `localhost` el JavaScript de las páginas, y con la otra dirección los botones que abren diálogos o cambian el formulario no responden.

### Variables de entorno

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

En local, las muestra `npm run db:iniciar` (o `npx supabase status`). En un proyecto remoto están en el panel de Supabase, en *Project Settings → API Keys*. La clave *publishable* es pública: los permisos los controla Row Level Security en la base de datos. La aplicación no usa la clave `service_role` / *secret*, que **nunca** debe subirse al repositorio ni exponerse en el cliente.

Para probar *Continuar con Google* en local: poner `enabled = true` en `[auth.external.google]` de `supabase/config.toml`, definir `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` y `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET` antes de `npm run db:iniciar`, y añadir `http://127.0.0.1:54321/auth/v1/callback` como URI autorizada en Google. Las credenciales **nunca** se suben al repositorio.

### Scripts

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | Comprobación de tipos (TypeScript) |
| `npm test` | Tests de la aplicación (`src/**/*.test.ts`, con el ejecutor de tests de Node): fotos (también el orden de las de un producto), copia de seguridad, límites, visitas, app instalable y ruta de vuelta tras entrar |
| `npm run db:iniciar` / `db:parar` | Arranca / para Supabase en local |
| `npm run db:reset` | Recrea la base de datos local aplicando todas las migraciones |
| `npm run db:test` | Tests de la base de datos (políticas RLS, reglas de los resultados, votaciones, estadísticas, noticias y sus fotos, club, tienda, apodos, borrado de cuentas, reglas de longitud y máximos, y límites de intentos) |
| `npm run db:tipos` | Genera `src/types/database.ts` a partir del esquema local |

## Publicar la aplicación

La aplicación se publica en dos servicios con plan gratuito suficiente para un club: **Supabase** (base de datos, cuentas y fotos) y **Vercel** (la aplicación web). Hay que hacerlo con las cuentas del club; ninguna clave se sube al repositorio.

### 1. Supabase

1. Crear una cuenta en [supabase.com](https://supabase.com) y un **proyecto nuevo** en una región de la Unión Europea (por ejemplo, *Central EU (Frankfurt)*). Guardar bien la contraseña de la base de datos.
2. **Crear la base de datos** desde este repositorio, con la CLI que ya instala `npm install`:
   ```bash
   npx supabase login
   npx supabase link --project-ref <referencia-del-proyecto>
   npx supabase db push
   ```
   La referencia es la parte de la dirección del proyecto: `https://<referencia>.supabase.co`. `db push` aplica todas las migraciones de `supabase/migrations/`: tablas, permisos (RLS), funciones, los buckets de fotos de la tienda, de las noticias y de los jugadores y los datos legales del club.
3. En *Authentication → URL Configuration*: la dirección pública de la aplicación (la de Vercel, paso 2) como *Site URL*, y esa misma dirección con `/**` en *Redirect URLs*.
4. En *Authentication → Emails*:
   - **Servidor de correo (SMTP)** propio. El que trae Supabase de serie solo envía a los miembros del proyecto, así que sin uno propio los aficionados no reciben los emails de confirmación ni de cambio de contraseña. Hay servicios con plan gratuito de sobra para este volumen. El club usa una cuenta de Gmail propia con la verificación en dos pasos activada y una *contraseña de aplicación* (la crea Google en *Cuenta → Seguridad → Contraseñas de aplicación*): host `smtp.gmail.com`, puerto `465`, y el mismo Gmail como usuario y como remitente. Gmail deja unos 500 correos al día, de sobra. La contraseña de aplicación solo se escribe en Supabase: nunca en el repositorio ni en un chat; si se filtra, se borra en Google y se crea otra. Si el volumen crece, conviene pasar a un servicio pensado para correo transaccional (por ejemplo Resend o Brevo) con un dominio propio.
   - **Plantillas**: copiar `supabase/templates/confirmacion.html` en *Confirm signup* y `supabase/templates/recuperacion.html` en *Reset password*, con los asuntos que figuran en `supabase/config.toml`.
5. En *Authentication → Sign In / Providers*: registro permitido y confirmación de email activada (así vienen por defecto).
6. **Google** (opcional): crear unas credenciales OAuth de tipo *aplicación web* en Google Cloud Console, con `https://<referencia>.supabase.co/auth/v1/callback` como URI de redirección autorizada, y pegar el *Client ID* y el *Client Secret* en el proveedor de Google de Supabase. El botón aparece solo en cuanto el proveedor está activado.
7. En *Project Settings → API Keys*, apuntar la **URL del proyecto** y la clave **publishable** para Vercel.

### 2. Vercel

1. Crear una cuenta en [vercel.com](https://vercel.com) entrando con GitHub.
2. *Add New → Project* e importar el repositorio `App-Atletico-Trelle`. Vercel reconoce que es Next.js; no hay que cambiar nada de la compilación.
3. En *Environment Variables*, añadir `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` con los valores del paso 1.7. Y `LIMITES_SECRETO`, con una cadena larga y aleatoria que inventas tú (por ejemplo, la que da `openssl rand -hex 32`, o la de un generador de contraseñas de 40 caracteres o más). Solo se escribe en Vercel; si se cambia, los límites empiezan de cero, sin más efecto.
4. *Deploy*. Vercel publica la rama principal del repositorio (`main`), así que el trabajo tiene que estar en ella. Al terminar da una dirección `https://<nombre>.vercel.app`, que es la que va en el paso 1.3. Más adelante se puede poner un dominio propio en *Settings → Domains* (y cambiarlo también en Supabase).
5. Opcional pero recomendable: en *Settings → Functions*, elegir una región europea (por ejemplo, Fráncfort) para que la aplicación esté cerca de la base de datos.
6. Recomendable: una regla del cortafuegos de Vercel que frene a quien mande muchos formularios de acceso seguidos, antes de que lleguen a la aplicación. En el proyecto, *Firewall → Configure → + New Rule*:
   - *If*: *Request Path* es una de `/acceso`, `/registro`, `/recuperar`, y *Method* es `POST`.
   - *Then*: *Rate Limit*, 20 peticiones cada 60 segundos, contando por *IP*, y la acción por defecto (responder 429).
   - *Review Changes → Publish*. En el plan gratuito cabe una regla de este tipo por proyecto.

Cada vez que se sube un cambio a `main`, Vercel vuelve a publicar la aplicación sola. Si el cambio trae migraciones nuevas, hay que aplicarlas también con `npx supabase db push`.

### 3. Antes de abrirla al público

1. Crear la cuenta del administrador desde la propia aplicación (*Entrar → Crear cuenta*) y hacerla administradora con el SQL de [Cuentas de usuario](#cuentas-de-usuario), desde el *SQL Editor* de Supabase.
2. Rellenar lo básico desde *Gestión*: el teléfono y la información del club, la directiva, la plantilla y el calendario.
3. Tener la conformidad de los jugadores y de la directiva para que salgan en la aplicación.
4. Revisar los textos de *Privacidad* y *Aviso legal*.
5. Probar de principio a fin con un móvil: crear una cuenta con un email de verdad (que llegue la confirmación), votar y borrar la cuenta.
6. Bajar una copia de seguridad desde *Gestión* y guardarla fuera de aquí (el plan gratuito de Supabase no hace copias).

## Estructura del proyecto

```
src/
├── app/                   # Rutas y páginas (App Router)
│   ├── (auth)/            # Entrar, crear cuenta, recuperar contraseña, Google
│   ├── (publico)/         # Parte pública: cabecera, navegación inferior y pie
│   │   ├── (inicio)/      # El inicio (en su grupo para tener su propia pantalla de carga)
│   │   ├── administracion/ # Panel de gestión (administrador)
│   │   ├── aviso-legal/   # Aviso legal
│   │   ├── club/          # Historia, directiva, cuerpo técnico, contacto y datos legales, y su edición (administrador)
│   │   ├── cuenta/        # Mi cuenta: contraseña, salir y borrar la cuenta
│   │   ├── estadisticas/  # Balance del equipo y clasificaciones de la temporada
│   │   ├── noticias/      # Noticias, y su escritura y publicación (administrador)
│   │   ├── partidos/      # Calendario y resultados, clasificación, porra, y alta, edición y alineación (administrador)
│   │   ├── plantilla/     # Plantilla y ficha de cada jugador con sus estadísticas y foto; alta, edición y baja (administrador)
│   │   ├── privacidad/    # Política de privacidad
│   │   ├── tienda/        # Productos y pedir presupuesto, y su gestión con fotos (administrador)
│   │   └── votaciones/    # Votar, resultados y ranking de la temporada
│   └── auth/              # Vuelta de los enlaces de email y de Google
├── components/
│   ├── estadisticas/      # Récords de la temporada
│   ├── noticias/          # Lista y carrusel de noticias
│   ├── partidos/          # Marcador, tarjeta, lista y etiqueta de los partidos
│   ├── porra/             # Apodo, apuesta con − y +, clasificación y quitar apodo
│   ├── plantilla/         # Carrusel por línea, tarjeta del jugador, dorsal, foto y etiqueta de estado
│   ├── tienda/            # Portada de un producto y galería de sus fotos
│   ├── ui/                # Componentes de shadcn/ui
│   ├── votaciones/        # Formulario de voto y aviso de votación abierta
│   ├── boton-borrar.tsx   # Botón de borrar con confirmación
│   ├── campo-formulario.tsx
│   ├── carrusel.tsx       # Tarjetas que se pasan con el dedo, con un punto por tarjeta
│   ├── clasificacion.tsx  # Lista de jugadores con podio, puestos (y empates)
│   ├── navegacion.tsx     # Secciones: abajo en el móvil, en la cabecera en el ordenador
│   ├── pagina-legal.tsx   # Piezas de las páginas de privacidad y aviso legal
│   ├── pestanas.tsx       # Pestañas de Equipo y de Club
│   ├── selector-temporada.tsx
│   ├── siluetas.tsx       # Piezas de las pantallas de carga
│   └── texto.tsx          # Texto escrito en la aplicación, en párrafos
├── lib/
│   ├── auth.ts            # Usuario actual y comprobación de administrador
│   ├── fechas.ts          # Fechas siempre en hora de España (y su paso a UTC)
│   ├── formularios.ts     # Estado común de los formularios
│   ├── fotos.ts           # Reducir una foto en el navegador antes de subirla, y comprobarla en el servidor
│   ├── fotos-producto.ts  # Varias fotos por producto: leer su orden y juntarlo con las que ya tiene (+ sus límites)
│   ├── ids.ts             # Comprobación de ids
│   ├── limites.ts         # Límites de intentos al entrar, registrarse y recuperar la contraseña
│   ├── noticias.ts        # Borrador o publicada, párrafos y resumen
│   ├── partidos.ts        # Estados, local y visitante, victoria, empate o derrota
│   ├── plantilla.ts       # Posiciones y estados: textos en español y colores
│   ├── rutas.ts           # A qué página volver después de entrar
│   ├── seguridad.ts       # Cabeceras de seguridad y Content-Security-Policy
│   ├── supabase/          # Clientes de Supabase y proveedores de acceso
│   ├── temporadas.ts      # Qué temporada es y cómo se llama
│   ├── textos.ts          # Singular y plural ("1 gol", "3 goles") y párrafos
│   ├── tienda.ts          # Precios, dirección de las fotos y enlaces de WhatsApp y teléfono
│   ├── utils.ts           # Función cn() que usan los componentes de shadcn/ui
│   └── votaciones.ts      # Categorías y candidatos de las votaciones
├── types/
│   └── database.ts        # Tipos generados desde el esquema (no editar a mano)
└── proxy.ts               # Refresca la sesión y pone la Content-Security-Policy en cada petición
supabase/
├── config.toml            # Configuración de Supabase en local
├── migrations/            # Esquema de la base de datos, en SQL numerado
├── templates/             # Emails de confirmación y recuperación, en español
└── tests/                 # Tests de la base de datos (pgTAP)
```

Las escrituras se hacen con Server Actions usando la sesión del usuario, así que todas pasan por Row Level Security. La alineación se guarda con la función `guardar_alineacion()` de la base de datos, que reemplaza la anterior en una sola transacción, y los votos con `votar()`.

## Estado

Beta completa, lista para publicarse siguiendo [Publicar la aplicación](#publicar-la-aplicación). Primera versión prevista para la temporada 2026/27.

## Licencia

Proyecto personal sin ánimo de lucro para uso del club.
