import { z } from "zod";

const text = (max = 120) => z.string().trim().min(1, "Wajib diisi").max(max);
const optionalText = (max = 120) => z.string().trim().max(max).default("");
const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9 ()-]{8,20}$/, "Nomor WhatsApp tidak valid");
export const checkoutSchema = z.object({
  service_slug: text(100),
  customer_name: text(),
  customer_phone: phone,
  customer_email: z.string().trim().email().max(254),
  participant_name: optionalText(),
  participant_age: optionalText(40),
  time_pref: z.enum(["Pagi", "Siang", "Sore"]),
  session_mode: z.enum(["tatap_muka", "zoom", "gmeet"]),
  note: optionalText(300),
  consent: z.literal(true, {
    errorMap: () => ({ message: "Setujui Kebijakan Layanan dan Privasi" }),
  }),
});
export const quoteSchema = z.object({
  company_name: text(200),
  pic_name: text(),
  pic_title: optionalText(),
  phone,
  email: z.string().trim().email().max(254),
  service_type: z.enum(["Psikotes", "Psikotes + Wawancara"]),
  job_level: z.enum(["Staff", "Koordinator", "Manager", "Campuran"]),
  participant_count: z.coerce.number().int().min(1).max(100000),
  target_date: z
    .string()
    .trim()
    .refine(
      (v) => !v || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))),
      "Tanggal tidak valid",
    )
    .default(""),
  notes: optionalText(2000),
  consent: z.literal(true),
});
export const orderIdSchema = z.string().regex(/^TM-\d{8}-[A-Z0-9]{5}$/);
export const notificationSchema = z
  .object({
    order_id: orderIdSchema,
    status_code: z.string().regex(/^\d{3}$/),
    gross_amount: z.string().regex(/^\d+(\.\d{1,2})?$/),
    signature_key: z.string().regex(/^[a-fA-F0-9]{128}$/),
  })
  .passthrough();
export type PaymentStatus = "pending" | "paid" | "failed" | "expired" | "refunded" | "cancelled";
export function mapMidtransStatus(status: string, fraud?: string): PaymentStatus {
  if (status === "settlement" || (status === "capture" && fraud === "accept")) return "paid";
  if (["deny", "cancel"].includes(status)) return "failed";
  if (status === "expire") return "expired";
  if (["refund", "partial_refund"].includes(status)) return "refunded";
  return "pending";
}
export function preservePaymentStatus(
  current: PaymentStatus,
  incoming: PaymentStatus,
): PaymentStatus {
  if (current === "refunded" || (current === "paid" && incoming !== "refunded")) return current;
  if (["failed", "expired", "cancelled"].includes(current) && incoming === "pending")
    return current;
  return incoming;
}
export function needsParticipantAge(category: string, slug: string) {
  return category === "anak_remaja" || slug === "asesmen-tumbuh-kembang";
}
export function rupiahAmount(value: string): number | null {
  if (!/^\d+(\.0{1,2})?$/.test(value)) return null;
  const amount = Number(value);
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
}
export function createOrderId(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let suffix = "";
  while (suffix.length < 5) {
    for (const byte of crypto.getRandomValues(new Uint8Array(8))) {
      if (byte < 252 && suffix.length < 5) suffix += alphabet[byte % 36];
    }
  }
  return `TM-${part("year")}${part("month")}${part("day")}-${suffix}`;
}
