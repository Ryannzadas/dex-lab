// Ao ativar uma nova versão do Service Worker, recarrega as abas abertas
// para não continuar exibindo o bundle antigo guardado em cache.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ("navigate" in client) {
          client.navigate(client.url).catch(() => {});
        }
      }
    }),
  );
});

// Aviso no celular do dono (tentativa de entrar no painel).
self.addEventListener("push", (event) => {
  const d = event.data ? event.data.json() : {};
  event.waitUntil(self.registration.showNotification(d.titulo || "Dex Lab", { body: d.corpo || "", icon: "/pwa-192x192.png", data: { url: d.url || "/" } }));
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(event.notification.data?.url || "/"));
});
