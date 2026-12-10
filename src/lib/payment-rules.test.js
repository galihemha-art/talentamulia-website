import { describe, expect, test } from "bun:test";
import {
  checkoutSchema,
  quoteSchema,
  createOrderId,
  mapMidtransStatus,
  preservePaymentStatus,
  needsParticipantAge,
  rupiahAmount,
} from "./payment-rules";
const input = {
  service_slug: "konsultasi-psikologi",
  customer_name: "Uji Pembayaran",
  customer_phone: "081234567890",
  customer_email: "payment-test@example.com",
  time_pref: "Pagi",
  session_mode: "zoom",
  consent: true,
};
describe("aturan pembayaran pemilik", () => {
  test("consent wajib, catatan maksimal 300 karakter, harga browser dibuang", () => {
    expect(checkoutSchema.parse({ ...input, amount: 1 })).not.toHaveProperty("amount");
    expect(checkoutSchema.safeParse({ ...input, consent: false }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...input, note: "x".repeat(300) }).success).toBe(true);
    expect(checkoutSchema.safeParse({ ...input, note: "x".repeat(301) }).success).toBe(false);
  });
  test("mode sesi hanya tatap muka, Zoom, Google Meet", () => {
    for (const session_mode of ["tatap_muka", "zoom", "gmeet"])
      expect(checkoutSchema.safeParse({ ...input, session_mode }).success).toBe(true);
    expect(checkoutSchema.safeParse({ ...input, session_mode: "whatsapp" }).success).toBe(false);
  });
  test("usia wajib untuk anak/remaja dan asesmen perkembangan", () => {
    expect(needsParticipantAge("anak_remaja", "tes-iq-tk-sd")).toBe(true);
    expect(needsParticipantAge("individu", "asesmen-tumbuh-kembang")).toBe(true);
    expect(needsParticipantAge("individu", "konsultasi-psikologi")).toBe(false);
  });
  test("order TM tanggal Jakarta dan 5 karakter acak", () => {
    const id = createOrderId(new Date("2026-12-10T18:00:00Z"));
    expect(id).toMatch(/^TM-20261211-[A-Z0-9]{5}$/);
    expect(new Set(Array.from({ length: 100 }, () => createOrderId())).size).toBe(100);
  });
  test.each([
    ["settlement", "", "paid"],
    ["capture", "accept", "paid"],
    ["capture", "challenge", "pending"],
    ["pending", "", "pending"],
    ["deny", "", "failed"],
    ["cancel", "", "failed"],
    ["expire", "", "expired"],
    ["refund", "", "refunded"],
    ["partial_refund", "", "refunded"],
  ])("status %s %s menjadi %s", (status, fraud, expected) =>
    expect(mapMidtransStatus(status, fraud)).toBe(expected),
  );
  test("notifikasi berulang tidak menurunkan paid atau refund", () => {
    expect(preservePaymentStatus("paid", "pending")).toBe("paid");
    expect(preservePaymentStatus("paid", "failed")).toBe("paid");
    expect(preservePaymentStatus("paid", "refunded")).toBe("refunded");
    expect(preservePaymentStatus("refunded", "paid")).toBe("refunded");
    expect(preservePaymentStatus("expired", "pending")).toBe("expired");
  });
  test("rupiah integer tidak menerima pembulatan pecahan", () => {
    expect(rupiahAmount("300000.00")).toBe(300000);
    expect(rupiahAmount("300000")).toBe(300000);
    expect(rupiahAmount("300000.50")).toBeNull();
    expect(rupiahAmount("-300000")).toBeNull();
  });
  test("penawaran memerlukan identitas, jenis layanan dan jumlah peserta positif", () => {
    const quote = {
      company_name: "Perusahaan Uji",
      pic_name: "PIC Uji",
      phone: "081234567890",
      email: "quote-test@example.com",
      service_type: "Psikotes",
      job_level: "Campuran",
      participant_count: "25",
      consent: true,
    };
    expect(quoteSchema.parse(quote).participant_count).toBe(25);
    expect(quoteSchema.safeParse({ ...quote, participant_count: 0 }).success).toBe(false);
    expect(quoteSchema.safeParse({ ...quote, email: "salah" }).success).toBe(false);
    expect(quoteSchema.safeParse({ ...quote, service_type: "Lainnya" }).success).toBe(false);
  });
});
