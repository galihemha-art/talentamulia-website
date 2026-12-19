import { describe, expect, test } from "bun:test";
import { CORPORATE_PSIKOTES, CORPORATE_PSIKOTES_WAWANCARA, SERVICES, formatServicePrice } from "./services";

const bySlug = (slug) => {
  const service = SERVICES.find((item) => item.slug === slug);
  if (!service) throw new Error(`Layanan tidak ditemukan: ${slug}`);
  return service;
};

describe("tarif layanan individu dan anak/remaja", () => {
  test("Konsultasi Psikologi berharga Rp300.000 untuk sesi 60 menit", () => {
    const service = bySlug("konsultasi-psikologi");
    expect(service.harga).toBe(300000);
    expect(service.kategori).toBe("individu");
    expect(service.deskripsi).toContain("60 menit");
    expect(service.checkoutEnabled).toBe(true);
  });

  test("Asesmen Tumbuh Kembang Anak berharga Rp350.000", () => {
    const service = bySlug("asesmen-tumbuh-kembang");
    expect(service.harga).toBe(350000);
    expect(service.kategori).toBe("individu");
    expect(service.checkoutEnabled).toBe(true);
  });

  test("Tes IQ TK–SD berharga Rp500.000", () => {
    const service = bySlug("tes-iq-tk-sd");
    expect(service.harga).toBe(500000);
    expect(service.kategori).toBe("anak_remaja");
    expect(service.checkoutEnabled).toBe(true);
  });

  test("Tes IQ SMP–SMA berharga Rp500.000", () => {
    const service = bySlug("tes-iq-smp-sma");
    expect(service.harga).toBe(500000);
    expect(service.kategori).toBe("anak_remaja");
    expect(service.checkoutEnabled).toBe(true);
  });

  test("Tes IQ, Minat Bakat & Kepribadian SMP–SMA berharga Rp650.000", () => {
    const service = bySlug("tes-iq-minat-bakat-kepribadian");
    expect(service.harga).toBe(650000);
    expect(service.kategori).toBe("anak_remaja");
    expect(service.checkoutEnabled).toBe(true);
  });

  test("daftar hanya memiliki lima layanan dengan slug unik", () => {
    expect(SERVICES).toHaveLength(5);
    expect(new Set(SERVICES.map((service) => service.slug)).size).toBe(5);
  });

  test("format harga memakai Rupiah tanpa spasi setelah Rp", () => {
    expect(formatServicePrice(300000)).toBe("Rp300.000");
    expect(formatServicePrice(650000)).toBe("Rp650.000");
  });
});

describe("tarif psikotes industri", () => {
  test("psikotes karyawan/kandidat: 1–50 orang Rp650.000 dan 51–100 orang Rp450.000 per orang", () => {
    expect(CORPORATE_PSIKOTES).toEqual([
      { peserta: "1–50 orang", hargaPerOrang: 650000 },
      { peserta: "51–100 orang", hargaPerOrang: 450000 },
    ]);
  });

  test("psikotes lengkap + wawancara: Staff Rp500.000, Koordinator Rp600.000, Manager Rp700.000 per orang", () => {
    expect(CORPORATE_PSIKOTES_WAWANCARA).toEqual([
      { level: "Staff", hargaPerOrang: 500000 },
      { level: "Koordinator", hargaPerOrang: 600000 },
      { level: "Manager", hargaPerOrang: 700000 },
    ]);
  });
});
