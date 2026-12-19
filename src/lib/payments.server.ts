import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import type { Json } from "@/integrations/supabase/types";
import {
  checkoutSchema,
  quoteSchema,
  createOrderId,
  mapMidtransStatus,
  needsParticipantAge,
  notificationSchema,
  rupiahAmount,
} from "./payment-rules";

export function paymentConfig() {
  const production = process.env["MIDTRANS_IS_PRODUCTION"] === "true";
  return {
    production,
    serverKey: process.env["MIDTRANS_SERVER_KEY"] ?? "",
    clientKey: process.env["MIDTRANS_CLIENT_KEY"] ?? "",
    signatureKey: process.env["MIDTRANS_SIGNATURE_KEY"] ?? "",
    snapHost: production ? "https://app.midtrans.com" : "https://app.sandbox.midtrans.com",
    apiHost: production ? "https://api.midtrans.com" : "https://api.sandbox.midtrans.com",
  };
}
async function db() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}
export async function getCheckoutService(slug: string) {
  const client = await db();
  const { data, error } = await client
    .from("services")
    .select("slug,name,category,price,active,checkout_enabled")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error("Layanan belum dapat dimuat. Coba lagi.");
  if (!data?.active || !data.checkout_enabled) return null;
  const config = paymentConfig();
  return {
    slug: data.slug,
    name: data.name,
    category: data.category,
    price: data.price,
    production: config.production,
    ready: Boolean(config.serverKey && config.clientKey),
    clientKey: config.clientKey,
  };
}
export async function createTransaction(input: z.infer<typeof checkoutSchema>) {
  const data = checkoutSchema.parse(input);
  const service = await getCheckoutService(data.service_slug);
  if (!service) throw new Error("Layanan ini tidak tersedia untuk pembayaran.");
  if (needsParticipantAge(service.category, service.slug) && !data.participant_age)
    throw new Error("Usia/kelas peserta wajib diisi.");
  const config = paymentConfig();
  if (!config.serverKey || !config.clientKey)
    throw new Error("Pembayaran online belum aktif. Hubungi kami via WhatsApp.");
  const client = await db();
  const { consent: _consent, ...fields } = data;
  let orderId = "";
  for (let attempt = 0; attempt < 4; attempt++) {
    orderId = createOrderId();
    const { error } = await client
      .from("orders")
      .insert({ ...fields, order_id: orderId, amount: service.price });
    if (!error) break;
    if (error.code !== "23505" || attempt === 3)
      throw new Error("Pesanan belum dapat disimpan. Coba lagi.");
  }
  try {
    const response = await fetch(`${config.snapHost}/snap/v1/transactions`, {
      method: "POST",
      signal: AbortSignal.timeout(20000),
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Basic ${btoa(config.serverKey + ":")}`,
      },
      body: JSON.stringify({
        transaction_details: { order_id: orderId, gross_amount: service.price },
        item_details: [
          { id: service.slug, price: service.price, quantity: 1, name: service.name.slice(0, 50) },
        ],
        customer_details: {
          first_name: data.customer_name,
          email: data.customer_email,
          phone: data.customer_phone,
        },
        callbacks: { finish: "https://talentamulia.co.id/pembayaran/selesai" },
        expiry: { unit: "hours", duration: 24 },
      }),
    });
    if (!response.ok) {
      console.warn("Midtrans transaction request rejected", response.status);
      throw new Error("Midtrans belum dapat memproses pembayaran. Coba lagi atau hubungi kami.");
    }
    const result = z.object({ token: z.string().min(1) }).parse(await response.json());
    const { error } = await client
      .from("orders")
      .update({ snap_token: result.token, updated_at: new Date().toISOString() })
      .eq("order_id", orderId);
    if (error)
      throw new Error("Token pembayaran belum dapat disimpan. Hubungi kami sebelum mencoba lagi.");
    return { token: result.token, order_id: orderId };
  } catch {
    // Leave uncertain network outcomes pending; do not report a charge as failed without provider confirmation.
    throw new Error("Pembayaran belum dapat dibuka. Coba lagi atau hubungi kami via WhatsApp.");
  }
}
const providerStatusSchema = z
  .object({
    order_id: z.string(),
    gross_amount: z.string(),
    transaction_status: z.enum([
      "pending",
      "capture",
      "settlement",
      "deny",
      "cancel",
      "expire",
      "refund",
      "partial_refund",
      "authorize",
    ]),
    fraud_status: z.string().optional(),
    payment_type: z.string().optional(),
    transaction_id: z.string().optional(),
  })
  .passthrough();
// Both verified confirmation paths finalize through the same paid-only, atomic email claim.
async function finalizePayment(client: Awaited<ReturnType<typeof db>>, update: {
  p_order_id: string; p_amount: number; p_status: string; p_payment_type: string;
  p_transaction_id: string; p_notification: Json;
}) {
  const result = await client.rpc("apply_midtrans_status", update);
  if (!result.error) {
    const { notifyOrderPaidOnce } = await import("./notify.server");
    await notifyOrderPaidOnce(update.p_order_id);
  }
  return result;
}
export async function handleMidtransWebhook(request: Request): Promise<Response> {
  const config = paymentConfig();
  if (!config.serverKey) {
    console.error("Midtrans webhook rejected: MIDTRANS_SERVER_KEY is empty");
    return Response.json({ error: "Pembayaran belum dikonfigurasi" }, { status: 503 });
  }
  const raw = await request.text();
  if (raw.length > 65536) return new Response("Payload too large", { status: 413 });
  let data: z.infer<typeof notificationSchema>;
  try {
    data = notificationSchema.parse(JSON.parse(raw));
  } catch {
    return new Response("Invalid notification", { status: 400 });
  }
  const signatureMatches = (key: string) => {
    const expected = createHash("sha512")
      .update(data.order_id + data.status_code + data.gross_amount + key)
      .digest();
    const actual = Buffer.from(data.signature_key, "hex");
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  };
  // Never log signatures or anything derived from secret values.
  const valid =
    signatureMatches(config.signatureKey || config.serverKey) ||
    (!config.production && Boolean(config.signatureKey) && signatureMatches(config.serverKey));
  if (!valid) {
    // Presence flags only; no secret values or derived data.
    console.error("Midtrans webhook rejected 403: signature mismatch", {
      order_id: data.order_id,
      production: config.production,
      server_key_set: Boolean(config.serverKey),
      signature_key_set: Boolean(config.signatureKey),
    });
    return new Response("Invalid signature", { status: 403 });
  }
  // A signed, reserved diagnostic message exercises delivery without touching orders.
  if (new URL(request.url).searchParams.get("sandbox_check") === "1") {
    if (config.production) {
      console.error("Midtrans webhook rejected 403: sandbox check in production");
      return new Response("Sandbox check disabled", { status: 403 });
    }
    if (
      data.order_id !== "TM-00000000-PROBE" ||
      data.status_code !== "200" ||
      data.gross_amount !== "0.00"
    ) return new Response("Invalid sandbox check", { status: 400 });
    console.info("Midtrans sandbox webhook diagnostic accepted (no transaction)");
    return Response.json(
      { ok: true, mode: "sandbox", diagnostic: true, payment_updated: false },
      { headers: { "Cache-Control": "no-store" } },
    );
  }
  try {
    const response = await fetch(
      `${config.apiHost}/v2/${encodeURIComponent(data.order_id)}/status`,
      {
        headers: {
          Authorization: `Basic ${btoa(config.serverKey + ":")}`,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(15000),
      },
    );
    if (!response.ok) return new Response("Provider verification unavailable", { status: 502 });
    const confirmed = providerStatusSchema.parse(await response.json());
    const amount = rupiahAmount(confirmed.gross_amount);
    if (
      confirmed.order_id !== data.order_id ||
      amount === null ||
      amount !== rupiahAmount(data.gross_amount)
    )
      return new Response("Amount mismatch", { status: 409 });
    const client = await db();
    const { data: order, error: orderError } = await client
      .from("orders")
      .select("amount")
      .eq("order_id", data.order_id)
      .maybeSingle();
    if (orderError) return new Response("Order unavailable", { status: 503 });
    if (!order || order.amount !== amount) return new Response("Order mismatch", { status: 409 });
    // Remove signature: the raw provider fields are retained, never secret-derived signatures.
    const { signature_key: _signature, ...notification } = data;
    const { error } = await finalizePayment(client, {
      p_order_id: data.order_id,
      p_amount: amount,
      p_status: mapMidtransStatus(confirmed.transaction_status, confirmed.fraud_status),
      p_payment_type: confirmed.payment_type ?? "",
      p_transaction_id: confirmed.transaction_id ?? "",
      p_notification: JSON.parse(JSON.stringify(notification)),
    });
    if (error) return new Response("Update unavailable", { status: 503 });
    // Email failures are logged inside and never change the response to Midtrans.
    console.info("Midtrans verified notification applied", {
      mode: config.production ? "production" : "sandbox",
    });
    return Response.json({ ok: true });
  } catch {
    return new Response("Verification unavailable", { status: 502 });
  }
}
export async function getOrderStatus(orderId: string) {
  const client = await db();
  let { data, error } = await client
    .from("orders")
    .select("status,amount,services(name)")
    .eq("order_id", orderId)
    .maybeSingle();
  if (error) throw new Error("Status pembayaran belum dapat dimuat.");
  if (!data) return null;
  // Reconcile a pending order when delivery of the provider webhook is delayed.
  if (data.status === "pending") {
    const config = paymentConfig();
    if (config.serverKey) {
      try {
        const response = await fetch(`${config.apiHost}/v2/${encodeURIComponent(orderId)}/status`, {
          headers: { Authorization: `Basic ${btoa(config.serverKey + ":")}`, Accept: "application/json" },
          signal: AbortSignal.timeout(15000),
        });
        if (response.ok) {
          const confirmed = providerStatusSchema.parse(await response.json());
          const amount = rupiahAmount(confirmed.gross_amount);
          if (confirmed.order_id === orderId && amount === data.amount) {
            const { error: updateError } = await finalizePayment(client, {
              p_order_id: orderId,
              p_amount: amount,
              p_status: mapMidtransStatus(confirmed.transaction_status, confirmed.fraud_status),
              p_payment_type: confirmed.payment_type ?? "",
              p_transaction_id: confirmed.transaction_id ?? "",
              p_notification: {
                source: "status_check",
                order_id: confirmed.order_id,
                transaction_status: confirmed.transaction_status,
                gross_amount: confirmed.gross_amount,
              },
            });
            if (!updateError) {
              const refreshed = await client.from("orders")
                .select("status,amount,services(name)").eq("order_id", orderId).maybeSingle();
              if (!refreshed.error && refreshed.data) data = refreshed.data;
            }
          }
        }
      } catch {
        // Provider failure is not evidence of failure or payment success.
        console.warn("Midtrans order status verification unavailable");
      }
    }
  }
  return {
    status: data.status,
    amount: data.amount,
    service_name: data.services?.name ?? "Layanan Talenta Mulia",
  };
}
export async function submitQuote(input: z.infer<typeof quoteSchema>) {
  const { consent: _consent, target_date, ...data } = quoteSchema.parse(input);
  const client = await db();
  const row = { ...data, target_date: target_date || null };
  const { error } = await client.from("quote_requests").insert(row);
  if (error)
    throw new Error("Permintaan belum tersimpan. Coba lagi atau hubungi kami via WhatsApp.");
  const { notifyQuote } = await import("./notify.server");
  await notifyQuote({ ...row, pic_title: row.pic_title ?? null, notes: row.notes ?? null });
  return { ok: true };
}
