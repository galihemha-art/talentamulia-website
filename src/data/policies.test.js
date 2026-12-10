import { describe, expect, test } from "bun:test";
import { PRIVACY_POLICY_SECTIONS, SERVICE_POLICY_SECTIONS } from "./policies";

const text = (sections) =>
  sections.map((section) => [section.heading, ...section.paragraphs, ...(section.points ?? [])].join(" ")).join("\n");

const serviceText = text(SERVICE_POLICY_SECTIONS);
const privacyText = text(PRIVACY_POLICY_SECTIONS);

const section = (sections, start) => {
  const found = sections.find((item) => item.heading.startsWith(start));
  if (!found) throw new Error(`Bagian kebijakan tidak ditemukan: ${start}`);
  return found;
};

describe("kebijakan layanan", () => {
  test("reschedule maksimal 1 kali tanpa biaya bila diajukan paling lambat 24 jam sebelum sesi", () => {
    const reschedule = section(SERVICE_POLICY_SECTIONS, "2. Reschedule");
    expect(reschedule.paragraphs.join(" ")).toContain("maksimal 1 kali tanpa biaya");
    expect(reschedule.paragraphs.join(" ")).toContain("paling lambat 24 jam sebelum sesi");
  });

  test("refund pembatalan klien: 100% sebelum jadwal, 50% lebih dari 24 jam, 0% kurang dari 24 jam", () => {
    const points = section(SERVICE_POLICY_SECTIONS, "3. Pembatalan oleh klien").points;
    expect(points).toHaveLength(3);
    expect(points[0]).toContain("refund 100%");
    expect(points[0]).toContain("Sebelum jadwal ditetapkan");
    expect(points[1]).toContain("refund 50%");
    expect(points[1]).toContain("Lebih dari 24 jam sebelum sesi");
    expect(points[2]).toContain("tidak ada refund");
  });

  test("pembatalan oleh Talenta Mulia memberi jadwal pengganti atau refund 100%", () => {
    expect(section(SERVICE_POLICY_SECTIONS, "4. Pembatalan oleh Talenta Mulia").paragraphs.join(" ")).toContain(
      "jadwal pengganti atau refund 100%",
    );
  });

  test("sesi online memakai Zoom atau Google Meet", () => {
    const sesi = section(SERVICE_POLICY_SECTIONS, "6. Sesi online").paragraphs.join(" ");
    expect(sesi).toContain("Zoom");
    expect(sesi).toContain("Google Meet");
  });

  test("refund diproses maksimal 14 hari kerja ke metode pembayaran asal", () => {
    expect(section(SERVICE_POLICY_SECTIONS, "8. Proses refund").paragraphs.join(" ")).toContain("maksimal 14 hari kerja");
  });

  test("biaya tes tidak kembali setelah tes dimulai", () => {
    expect(section(SERVICE_POLICY_SECTIONS, "7. Layanan tes/asesmen").paragraphs.join(" ")).toContain(
      "Setelah tes dimulai, biaya tidak dapat dikembalikan",
    );
  });

  test("tidak ada klaim pemeriksaan atau pengobatan medis", () => {
    expect(section(SERVICE_POLICY_SECTIONS, "10. Batas layanan").paragraphs.join(" ")).toContain(
      "tidak memberikan pemeriksaan atau pengobatan medis",
    );
  });

  test("sepuluh bagian kebijakan layanan dengan judul unik", () => {
    expect(SERVICE_POLICY_SECTIONS).toHaveLength(10);
    expect(new Set(SERVICE_POLICY_SECTIONS.map((item) => item.heading)).size).toBe(10);
  });

  test("tidak ada placeholder yang tersisa", () => {
    expect(serviceText).not.toContain("[ISI");
  });
});

describe("kebijakan privasi", () => {
  test("nomor kartu tidak disimpan karena pembayaran diproses Midtrans", () => {
    expect(section(PRIVACY_POLICY_SECTIONS, "2. Data yang dikumpulkan").paragraphs.join(" ")).toContain(
      "Kami tidak menyimpan nomor kartu",
    );
  });

  test("hasil layanan rahasia sesuai Kode Etik Psikologi Indonesia", () => {
    expect(section(PRIVACY_POLICY_SECTIONS, "4. Kerahasiaan hasil layanan").paragraphs.join(" ")).toContain(
      "Kode Etik Psikologi Indonesia",
    );
  });

  test("data tidak dijual ke pihak lain", () => {
    expect(section(PRIVACY_POLICY_SECTIONS, "6. Berbagi data").paragraphs.join(" ")).toContain(
      "Data tidak dijual ke pihak lain",
    );
  });

  test("hak pemilik data merujuk UU No. 27 Tahun 2022", () => {
    expect(section(PRIVACY_POLICY_SECTIONS, "8. Hak Anda").paragraphs.join(" ")).toContain(
      "UU No. 27 Tahun 2022",
    );
  });

  test("data anak diproses atas persetujuan orang tua/wali", () => {
    expect(section(PRIVACY_POLICY_SECTIONS, "5. Data kesehatan dan anak").paragraphs.join(" ")).toContain(
      "persetujuan orang tua/wali",
    );
  });

  test("kontak privasi memakai email dan WhatsApp pemilik", () => {
    expect(privacyText).toContain("psikolog.bundalia@gmail.com");
    expect(privacyText).toContain("+62 821-3299-0498");
  });

  test("tidak ada placeholder yang tersisa", () => {
    expect(privacyText).not.toContain("[ISI");
  });
});
