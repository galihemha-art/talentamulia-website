import { formatServicePrice } from "@/data/services";

export const ADMIN_EMAIL = "psikolog.bundalia@gmail.com";
export const EMAIL_FROM = "Talenta Mulia <noreply@talentamulia.co.id>";
export const ADMIN_ORDERS_URL = "https://talentamulia.co.id/admin/pesanan";

export function isAdminEmail(email: unknown): boolean {
  return typeof email === "string" && email.trim().toLowerCase() === ADMIN_EMAIL;
}

/** Indonesian phone number to wa.me format (62…); null when it cannot be a valid number. */
export function toWhatsAppNumber(phone: string): string | null {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "62" + digits.slice(1);
  else if (digits.startsWith("8")) digits = "62" + digits;
  if (!digits.startsWith("62") || digits.length < 10 || digits.length > 15) return null;
  return digits;
}

export const SESSION_MODE_LABELS: Record<string, string> = {
  tatap_muka: "tatap muka",
  zoom: "online via Zoom",
  gmeet: "online via Google Meet",
};

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function wrap(rows: string) {
  return `<div style="font-family:Arial,sans-serif;color:#1B4A6B;line-height:1.6;max-width:560px">${rows}</div>`;
}
function table(fields: [string, unknown][]) {
  return `<table style="border-collapse:collapse">${fields
    .map(
      ([k, v]) =>
        `<tr><td style="padding:4px 12px 4px 0;font-weight:bold;vertical-align:top">${esc(k)}</td><td style="padding:4px 0">${esc(v || "-")}</td></tr>`,
    )
    .join("")}</table>`;
}

export interface PaidOrder {
  order_id: string;
  amount: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  participant_name: string | null;
  participant_age: string | null;
  time_pref: string;
  session_mode: string;
  service_name: string;
}

export function buildPaidEmails(o: PaidOrder) {
  const amount = formatServicePrice(o.amount);
  const mode = SESSION_MODE_LABELS[o.session_mode] ?? o.session_mode;
  const clientText = `Halo ${o.customer_name}, terima kasih. Pembayaran Anda untuk ${o.service_name} sebesar ${amount} sudah kami terima. Admin kami akan menghubungi Anda via WhatsApp dalam 1×24 jam kerja untuk menjadwalkan sesi (${mode}). Pertanyaan: WhatsApp +62 821-3299-0498. Salam, Biro Psikologi Talenta Mulia.`;
  const fields: [string, unknown][] = [
    ["Nomor pesanan", o.order_id],
    ["Layanan", o.service_name],
    ["Jumlah", amount],
    ["Nama", o.customer_name],
    ["WhatsApp", o.customer_phone],
    ["Email", o.customer_email],
    ["Peserta", o.participant_name],
    ["Usia/kelas", o.participant_age],
    ["Preferensi waktu", o.time_pref],
    ["Mode sesi", mode],
  ];
  return {
    client: {
      to: o.customer_email,
      subject: `Pembayaran diterima – ${o.service_name} – ${o.order_id}`,
      text: clientText,
      html: wrap(`<p>${esc(clientText)}</p>`),
    },
    admin: {
      to: ADMIN_EMAIL,
      subject: `Pesanan baru dibayar – ${o.order_id}`,
      text: `${fields.map(([k, v]) => `${k}: ${v || "-"}`).join("\n")}\n\nKelola pesanan: ${ADMIN_ORDERS_URL}`,
      html: wrap(
        `<p>Pesanan baru sudah dibayar.</p>${table(fields)}<p><a href="${ADMIN_ORDERS_URL}">Buka halaman admin pesanan</a></p>`,
      ),
    },
  };
}

export interface QuoteRow {
  company_name: string;
  pic_name: string;
  pic_title: string | null;
  phone: string;
  email: string;
  service_type: string;
  job_level: string;
  participant_count: number;
  target_date: string | null;
  notes: string | null;
}

export function buildQuoteEmail(q: QuoteRow) {
  const fields: [string, unknown][] = [
    ["Perusahaan", q.company_name],
    ["Nama PIC", q.pic_name],
    ["Jabatan PIC", q.pic_title],
    ["WhatsApp/Telepon", q.phone],
    ["Email", q.email],
    ["Jenis layanan", q.service_type],
    ["Level jabatan", q.job_level],
    ["Jumlah peserta", q.participant_count],
    ["Target tanggal", q.target_date],
    ["Catatan", q.notes],
  ];
  return {
    to: ADMIN_EMAIL,
    subject: `Permintaan penawaran psikotes – ${q.company_name}`,
    text: fields.map(([k, v]) => `${k}: ${v || "-"}`).join("\n"),
    html: wrap(`<p>Permintaan penawaran baru.</p>${table(fields)}<p><a href="${ADMIN_ORDERS_URL}">Buka halaman admin</a></p>`),
  };
}
