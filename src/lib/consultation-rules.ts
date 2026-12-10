import { z } from "zod";
import { ADMIN_EMAIL, ADMIN_ORDERS_URL, SESSION_MODE_LABELS } from "./notify-rules";

export const CONSULTATION_STATUSES = ["baru", "dihubungi", "terjadwal", "batal"] as const;

/** Consultation scheduling request: contact details and preferences only, never complaints or personal stories. */
export const consultationSchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{8,20}$/, "Nomor WhatsApp tidak valid"),
  email: z
    .string()
    .trim()
    .max(254)
    .refine((v) => !v || z.string().email().safeParse(v).success, "Email tidak valid")
    .default(""),
  time_pref: z.enum(["Pagi", "Siang", "Sore"], { errorMap: () => ({ message: "Pilih preferensi waktu" }) }),
  session_mode: z.enum(["tatap_muka", "zoom", "gmeet"], { errorMap: () => ({ message: "Pilih mode sesi" }) }),
  preferred_date: z
    .string()
    .trim()
    .refine((v) => !v || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))), "Tanggal tidak valid")
    .default(""),
  consent: z.literal(true, { errorMap: () => ({ message: "Setujui Kebijakan Layanan dan Privasi" }) }),
});

export interface ConsultationRow {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  time_pref: string;
  session_mode: string;
  preferred_date: string | null;
}

const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function buildConsultationEmail(r: ConsultationRow) {
  const fields: [string, unknown][] = [
    ["Nama", r.name],
    ["WhatsApp", r.phone],
    ["Email", r.email],
    ["Preferensi waktu", r.time_pref],
    ["Mode sesi", SESSION_MODE_LABELS[r.session_mode] ?? r.session_mode],
    ["Tanggal diinginkan", r.preferred_date],
  ];
  const rows = fields
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;font-weight:bold">${esc(k)}</td><td>${esc(v || "-")}</td></tr>`)
    .join("");
  return {
    to: ADMIN_EMAIL,
    subject: `Permintaan jadwal konsultasi – ${r.name}`,
    text: `${fields.map(([k, v]) => `${k}: ${v || "-"}`).join("\n")}\n\nKelola: ${ADMIN_ORDERS_URL}?tab=konsultasi`,
    html: `<div style="font-family:Arial,sans-serif;color:#1B4A6B;line-height:1.6;max-width:560px"><p>Permintaan jadwal konsultasi baru.</p><table style="border-collapse:collapse">${rows}</table><p><a href="${ADMIN_ORDERS_URL}?tab=konsultasi">Buka halaman admin</a></p></div>`,
  };
}
