import { queryOptions } from "@tanstack/react-query";
import { checkoutServiceFn, orderStatusFn, paymentModeFn } from "./payments.functions";
import { notFound } from "@tanstack/react-router";
export const paymentModeOptions = () => queryOptions({
  queryKey: ["payment-mode"],
  queryFn: () => paymentModeFn(),
  staleTime: 0,
});
export const checkoutOptions = (slug: string) =>
  queryOptions({
    queryKey: ["checkout-service", slug],
    queryFn: async () => {
      const service = await checkoutServiceFn({ data: { slug } });
      if (!service) throw notFound();
      return service;
    },
    staleTime: 0,
  });
export const orderOptions = (orderId: string) =>
  queryOptions({
    queryKey: ["order-status", orderId],
    queryFn: () => orderStatusFn({ data: { order_id: orderId } }),
    staleTime: 0,
  });
export function paymentHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | Talenta Mulia` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | Talenta Mulia` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  };
}
type Snap = {
  pay: (
    token: string,
    callbacks: {
      onSuccess: () => void;
      onPending: () => void;
      onError: () => void;
      onClose: () => void;
    },
  ) => void;
};
declare global {
  interface Window {
    snap?: Snap;
  }
}
export async function loadSnap(clientKey: string, production: boolean) {
  if (window.snap) return window.snap;
  const src = `${production ? "https://app.midtrans.com" : "https://app.sandbox.midtrans.com"}/snap/snap.js`;
  await new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.dataset["clientKey"] = clientKey;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error("Jendela Midtrans belum dapat dimuat. Coba lagi."));
    };
    document.head.appendChild(script);
  });
  if (!window.snap) throw new Error("Jendela pembayaran belum tersedia.");
  return window.snap;
}
