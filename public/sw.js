// Service worker del Atlético Trelle: solo para los avisos en el móvil.
// No guarda nada en caché (la app no funciona sin internet, a propósito):
// recibe los avisos y, al tocar uno, abre la página que toca.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (evento) => evento.waitUntil(self.clients.claim()));

self.addEventListener("push", (evento) => {
  let datos = {};
  try {
    datos = evento.data ? evento.data.json() : {};
  } catch {
    datos = { cuerpo: evento.data ? evento.data.text() : "" };
  }

  evento.waitUntil(
    self.registration.showNotification(datos.titulo || "Atlético Trelle", {
      body: datos.cuerpo || "",
      icon: "/iconos/icono-192.png",
      lang: "es",
      // Avisos con la misma etiqueta se sustituyen en vez de amontonarse.
      tag: datos.etiqueta || undefined,
      data: { url: datos.url || "/" },
    }),
  );
});

self.addEventListener("notificationclick", (evento) => {
  evento.notification.close();
  // Solo páginas de la propia app.
  const ruta = evento.notification.data && evento.notification.data.url;
  const destino = new URL(
    typeof ruta === "string" && ruta.startsWith("/") && !ruta.startsWith("//") ? ruta : "/",
    self.location.origin,
  ).href;

  evento.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((ventanas) => {
      const abierta = ventanas.find((ventana) => ventana.url.startsWith(self.location.origin));
      if (abierta) {
        return abierta.navigate(destino).then((ventana) => (ventana || abierta).focus());
      }
      return self.clients.openWindow(destino);
    }),
  );
});
