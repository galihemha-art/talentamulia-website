import { createFileRoute } from "@tanstack/react-router";
import { PaymentResult } from "@/components/site/PaymentResult";
import { paymentHead } from "@/lib/payment-ui";
export const Route = createFileRoute("/pembayaran/gagal")({
  validateSearch: (search: Record<string, unknown>): { order_id?: string } =>
    typeof search["order_id"] === "string" ? { order_id: search["order_id"] } : {},
  head: () =>
    paymentHead(
      "Periksa Pembayaran",
      "Periksa pembayaran yang belum selesai dan hubungi Talenta Mulia.",
    ),
  component: () => <PaymentResult orderId={Route.useSearch().order_id ?? ""} />,
});
