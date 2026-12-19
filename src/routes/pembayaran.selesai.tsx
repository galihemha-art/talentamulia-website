import { createFileRoute } from "@tanstack/react-router";
import { PaymentResult } from "@/components/site/PaymentResult";
import { paymentHead } from "@/lib/payment-ui";
export const Route = createFileRoute("/pembayaran/selesai")({
  validateSearch: (search: Record<string, unknown>): { order_id?: string } =>
    typeof search["order_id"] === "string" ? { order_id: search["order_id"] } : {},
  head: () =>
    paymentHead(
      "Status Pembayaran",
      "Periksa status pesanan dan pembayaran layanan Talenta Mulia.",
    ),
  component: () => <PaymentResult orderId={Route.useSearch().order_id ?? ""} />,
});
