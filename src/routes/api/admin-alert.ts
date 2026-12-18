import { createFileRoute } from "@tanstack/react-router";
import { adminFromToken, alertSummary } from "@/lib/admin.server";

function readCookie(header: string | null, name: string) {
  for (const part of (header ?? "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

/** Usado pelo service worker quando chega uma notificação: devolve o resumo só ao admin. */
export const Route = createFileRoute("/api/admin-alert")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const headers = { "Cache-Control": "no-store" };
        try {
          const email = await adminFromToken(
            readCookie(request.headers.get("cookie"), "esp_admin"),
          );
          if (!email) return Response.json({ admin: false }, { headers });
          return Response.json(await alertSummary(), { headers });
        } catch {
          return Response.json({ admin: false }, { status: 500, headers });
        }
      },
    },
  },
});
