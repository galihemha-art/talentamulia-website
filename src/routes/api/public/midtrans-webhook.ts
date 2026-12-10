import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/api/public/midtrans-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleMidtransWebhook } = await import("@/lib/payments.server");
        return handleMidtransWebhook(request);
      },
    },
  },
});
