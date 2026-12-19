import { describe, expect, test } from "bun:test";
import { buildConsultationEmail, consultationSchema } from "./consultation-rules";

const valid = { name: "Budi", phone: "0812 3456 7890", time_pref: "Pagi", session_mode: "zoom", consent: true };

describe("consultation request", () => {
  test("accepts contact details with optional email and date empty", () => {
    expect(consultationSchema.safeParse({ ...valid, email: "", preferred_date: "" }).success).toBe(true);
  });
  test("requires consent and a WhatsApp number", () => {
    expect(consultationSchema.safeParse({ ...valid, consent: false }).success).toBe(false);
    expect(consultationSchema.safeParse({ ...valid, phone: "abc" }).success).toBe(false);
  });
  test("drops fields outside the form, such as complaints", () => {
    const r = consultationSchema.parse({ ...valid, keluhan: "rahasia" });
    expect("keluhan" in r).toBe(false);
  });
  test("admin email goes to the owner with the requester's name in the subject", () => {
    const mail = buildConsultationEmail({ id: "x", name: "Budi", phone: "0812", email: null, time_pref: "Pagi", session_mode: "zoom", preferred_date: null });
    expect(mail.to).toBe("psikolog.bundalia@gmail.com");
    expect(mail.subject).toBe("Permintaan jadwal konsultasi – Budi");
  });
});
