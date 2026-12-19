import { test, expect } from "bun:test";
import { toWhatsAppNumber, buildPaidEmails, buildQuoteEmail, isAdminEmail } from "./notify-rules.ts";

const order = { order_id: "TM-20261210-ABCDE", amount: 300000, customer_name: "Sari", customer_phone: "0812-3456-7890",
  customer_email: "sari@example.com", participant_name: "Budi", participant_age: "8 tahun", time_pref: "Pagi",
  session_mode: "zoom", service_name: "Konsultasi Psikologi" };

test("nomor WhatsApp diubah ke format 62", () => {
  expect(toWhatsAppNumber("0812-3456-7890")).toBe("6281234567890");
  expect(toWhatsAppNumber("+62 812 3456 7890")).toBe("6281234567890");
  expect(toWhatsAppNumber("812 3456 7890")).toBe("6281234567890");
  expect(toWhatsAppNumber("123")).toBeNull();
});
test("hanya email admin yang diizinkan", () => {
  expect(isAdminEmail("Psikolog.Bundalia@gmail.com")).toBe(true);
  expect(isAdminEmail("lain@gmail.com")).toBe(false);
});
test("email klien memakai subjek dan isi yang ditentukan", () => {
  const { client } = buildPaidEmails(order);
  expect(client.to).toBe("sari@example.com");
  expect(client.subject).toBe("Pembayaran diterima – Konsultasi Psikologi – TM-20261210-ABCDE");
  expect(client.text).toBe("Halo Sari, terima kasih. Pembayaran Anda untuk Konsultasi Psikologi sebesar Rp300.000 sudah kami terima. Admin kami akan menghubungi Anda via WhatsApp dalam 1×24 jam kerja untuk menjadwalkan sesi (online via Zoom). Pertanyaan: WhatsApp +62 821-3299-0498. Salam, Biro Psikologi Talenta Mulia.");
});
test("email admin berisi data pesanan tanpa catatan klien", () => {
  const { admin } = buildPaidEmails({ ...order, note: "RAHASIA KELUHAN" });
  expect(admin.to).toBe("psikolog.bundalia@gmail.com");
  expect(admin.subject).toBe("Pesanan baru dibayar – TM-20261210-ABCDE");
  for (const v of ["Konsultasi Psikologi", "Rp300.000", "Sari", "0812-3456-7890", "sari@example.com", "Budi", "8 tahun", "Pagi", "online via Zoom", "/admin/pesanan"])
    expect(admin.text).toContain(v);
  expect(admin.text + admin.html).not.toContain("RAHASIA");
});
test("email penawaran ke admin berisi semua field", () => {
  const m = buildQuoteEmail({ company_name: "PT Maju", pic_name: "Dewi", pic_title: "HRD", phone: "0811", email: "d@maju.id",
    service_type: "Psikotes", job_level: "Staff", participant_count: 25, target_date: "2027-01-15", notes: "<b>x</b>" });
  expect(m.to).toBe("psikolog.bundalia@gmail.com");
  expect(m.subject).toBe("Permintaan penawaran psikotes – PT Maju");
  for (const v of ["PT Maju", "Dewi", "HRD", "0811", "d@maju.id", "Psikotes", "Staff", "25", "2027-01-15"]) expect(m.text).toContain(v);
  expect(m.html).not.toContain("<b>x</b>");
});
