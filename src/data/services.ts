export type ServiceCategory = "individu" | "anak_remaja";

export type Service = {
  slug: string;
  nama: string;
  kategori: ServiceCategory;
  deskripsi: string;
  harga: number;
  checkoutEnabled: boolean;
};

export const SERVICES = [
  {
    slug: "konsultasi-psikologi",
    nama: "Konsultasi Psikologi",
    kategori: "individu",
    deskripsi: "Sesi 60 menit bersama psikolog, tatap muka atau online (Zoom/Google Meet)",
    harga: 300000,
    checkoutEnabled: true,
  },
  {
    slug: "asesmen-tumbuh-kembang",
    nama: "Asesmen Tumbuh Kembang Anak",
    kategori: "individu",
    deskripsi: "Observasi dan asesmen perkembangan anak, disertai umpan balik untuk orang tua",
    harga: 350000,
    checkoutEnabled: true,
  },
  {
    slug: "tes-iq-tk-sd",
    nama: "Tes IQ TK–SD",
    kategori: "anak_remaja",
    deskripsi: "Pengukuran kemampuan intelektual anak usia TK–SD",
    harga: 500000,
    checkoutEnabled: true,
  },
  {
    slug: "tes-iq-smp-sma",
    nama: "Tes IQ SMP–SMA",
    kategori: "anak_remaja",
    deskripsi: "Pengukuran kemampuan intelektual remaja",
    harga: 500000,
    checkoutEnabled: true,
  },
  {
    slug: "tes-iq-minat-bakat-kepribadian",
    nama: "Tes IQ, Minat Bakat & Kepribadian SMP–SMA",
    kategori: "anak_remaja",
    deskripsi: "Paket lengkap untuk membantu pilihan jurusan dan rencana studi",
    harga: 650000,
    checkoutEnabled: true,
  },
] as const satisfies readonly Service[];

export const CORPORATE_PSIKOTES = [
  { peserta: "1–50 orang", hargaPerOrang: 650000 },
  { peserta: "51–100 orang", hargaPerOrang: 450000 },
] as const;

export const CORPORATE_PSIKOTES_WAWANCARA = [
  { level: "Staff", hargaPerOrang: 500000 },
  { level: "Koordinator", hargaPerOrang: 600000 },
  { level: "Manager", hargaPerOrang: 700000 },
] as const;

export function formatServicePrice(harga: number): string {
  return `Rp${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(harga)}`;
}
