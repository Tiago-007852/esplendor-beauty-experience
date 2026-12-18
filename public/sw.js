/* Esplendor – service worker das notificações do painel admin */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

function whenLabel(date, time) {
  try {
    const d = new Date(date + "T12:00:00");
    return (
      d.toLocaleDateString("pt-PT", { weekday: "long", day: "numeric", month: "long" }) +
      ", " +
      time
    );
  } catch {
    return date + " " + time;
  }
}

self.addEventListener("push", (event) => {
  event.waitUntil(
    (async () => {
      let body = "Tem um novo pedido de visita. Toque para abrir o painel.";
      try {
        const r = await fetch("/api/admin-alert", { credentials: "include", cache: "no-store" });
        const d = await r.json();
        if (d && d.admin) {
          const parts = [];
          if (d.latest) parts.push(d.latest.name + " — " + whenLabel(d.latest.date, d.latest.time));
          if (d.pending > 0)
            parts.push(d.pending === 1 ? "1 pedido pendente" : d.pending + " pedidos pendentes");
          if (parts.length) body = parts.join(" · ");
        }
      } catch {
        /* sem rede: mensagem genérica */
      }
      const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      wins.forEach((c) => c.postMessage({ type: "esplendor-booking" }));
      await self.registration.showNotification("Esplendor – novo agendamento", {
        body,
        icon: "/apple-touch-icon.png",
        badge: "/apple-touch-icon.png",
        tag: "esplendor-booking",
        renotify: true,
        data: { url: "/admin" },
      });
    })(),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/admin";
  event.waitUntil(
    (async () => {
      const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const c of wins) {
        if (new URL(c.url).pathname.startsWith("/admin") && "focus" in c) return c.focus();
      }
      for (const c of wins) {
        if ("navigate" in c) {
          await c.navigate(url);
          return c.focus();
        }
      }
      return self.clients.openWindow(url);
    })(),
  );
});
