/**
 * Owner-approved policy text for the service and privacy pages. Both pages and
 * the tests read from this file so the published rules stay in one place.
 */

export type PolicySection = {
  heading: string;
  paragraphs: string[];
  points?: string[];
};

export const SERVICE_POLICY_SECTIONS: PolicySection[] = [
  {
    heading: "1. Konfirmasi jadwal",
    paragraphs: [
      "Jadwal ditetapkan setelah pembayaran berhasil, melalui WhatsApp admin, maksimal 1×24 jam kerja.",
    ],
  },
  {
    heading: "2. Reschedule",
    paragraphs: [
      "Klien dapat mengubah jadwal maksimal 1 kali tanpa biaya bila diajukan paling lambat 24 jam sebelum sesi. Perubahan kurang dari 24 jam dianggap pembatalan mendadak.",
    ],
  },
  {
    heading: "3. Pembatalan oleh klien",
    paragraphs: ["Besaran refund mengikuti waktu pembatalan disampaikan:"],
    points: [
      "Sebelum jadwal ditetapkan: refund 100% dikurangi biaya transaksi payment gateway.",
      "Lebih dari 24 jam sebelum sesi: refund 50% atau jadwal ulang penuh (pilih salah satu).",
      "Kurang dari 24 jam sebelum sesi atau tidak hadir: tidak ada refund.",
    ],
  },
  {
    heading: "4. Pembatalan oleh Talenta Mulia",
    paragraphs: [
      "Bila psikolog berhalangan, klien dapat memilih jadwal pengganti atau refund 100%.",
    ],
  },
  {
    heading: "5. Keterlambatan",
    paragraphs: ["Sesi tetap berakhir sesuai jadwal; waktu yang terlewat tidak diganti."],
  },
  {
    heading: "6. Sesi online",
    paragraphs: [
      "Sesi online dilakukan melalui Zoom atau Google Meet. Tautan dikirim admin setelah jadwal disepakati. Klien bertanggung jawab atas koneksi internet dan tempat yang tenang serta privat.",
    ],
  },
  {
    heading: "7. Layanan tes/asesmen",
    paragraphs: ["Setelah tes dimulai, biaya tidak dapat dikembalikan."],
  },
  {
    heading: "8. Proses refund",
    paragraphs: [
      "Ajukan via WhatsApp +62 821-3299-0498 atau email psikolog.bundalia@gmail.com dengan menyebutkan nomor pesanan. Refund diproses maksimal 14 hari kerja ke metode pembayaran asal atau rekening atas nama pemesan.",
    ],
  },
  {
    heading: "9. Klien perusahaan",
    paragraphs: [
      "Ketentuan pembatalan dan pembayaran mengikuti penawaran/perjanjian kerja sama.",
    ],
  },
  {
    heading: "10. Batas layanan",
    paragraphs: [
      "Talenta Mulia tidak memberikan pemeriksaan atau pengobatan medis. Bila diperlukan, kami merujuk ke fasilitas kesehatan. Dalam kondisi darurat, segera hubungi IGD terdekat atau layanan darurat 112/119.",
    ],
  },
];

export const PRIVACY_POLICY_SECTIONS: PolicySection[] = [
  {
    heading: "Pengukuran kunjungan dengan Google Analytics",
    paragraphs: [
      "Jika Anda mengizinkan Analytics, Google menerima data kunjungan halaman, informasi perangkat dan klik WhatsApp, telepon, serta peta untuk mengukur penggunaan situs. Cookie Analytics dapat mengenali kunjungan berikutnya. Event khusus kami tidak memuat nama, email, nomor WhatsApp, nama organisasi atau isi pesan formulir. Pelacakan ini tidak digunakan untuk personalisasi iklan. Analytics tidak dimuat sebelum persetujuan, dan Global Privacy Control mengesampingkan izin sebelumnya. Gunakan tombol Pengaturan privasi (ikon perisai) untuk menolak atau menarik persetujuan kapan saja; penarikan menghentikan pengukuran berikutnya. Persetujuan formulir terpisah dari persetujuan Analytics. Pilihan dan waktu persetujuan disimpan di browser.",
    ],
  },
  {
    heading: "Pengukuran iklan dengan Google Ads",
    paragraphs: [
      "Jika Anda mengizinkan pengukuran iklan, situs memuat tag Google Ads yang memakai cookie untuk mencatat apakah kunjungan dari iklan kami berakhir dengan permintaan jadwal konsultasi yang terkirim. Google menerima informasi klik iklan, halaman dan perangkat, serta tanda bahwa formulir terkirim. Nama, email, nomor WhatsApp, isi formulir dan keluhan tidak pernah dikirim ke Google. Data ini dipakai untuk mengukur dan mengoptimalkan iklan kami, bukan untuk personalisasi iklan, remarketing atau pencocokan data pelanggan. Tag tidak dimuat sebelum persetujuan, persetujuan ini terpisah dari Analytics, dan Global Privacy Control mengesampingkan izin sebelumnya. Anda dapat menarik persetujuan kapan saja lewat tombol Pengaturan privasi; penarikan menghentikan pengukuran berikutnya. Kebijakan Google: https://business.safety.google/privacy/.",
    ],
  },
  {
    heading: "1. Pengendali data dan kontak",
    paragraphs: [
      "Pengendali data pribadi adalah Biro Psikologi Talenta Mulia (PT Talenta Mulia Indonesia), Jl. Gadung No. 5, Margomulyo, Wage, Taman, Sidoarjo, Jawa Timur. Email: psikolog.bundalia@gmail.com. WhatsApp: +62 821-3299-0498.",
    ],
  },
  {
    heading: "2. Data yang dikumpulkan",
    paragraphs: [
      "Identitas dan kontak pemesan, data peserta (nama, usia/kelas), catatan pemesanan, mode sesi, dan data transaksi dari Midtrans. Kami tidak menyimpan nomor kartu; pembayaran diproses oleh Midtrans.",
    ],
  },
  {
    heading: "3. Tujuan pemrosesan",
    paragraphs: [
      "Memproses pesanan, menjadwalkan dan memberikan layanan, mengirim konfirmasi, serta memenuhi kewajiban hukum dan perpajakan.",
    ],
  },
  {
    heading: "4. Kerahasiaan hasil layanan",
    paragraphs: [
      "Hasil konsultasi, tes, dan asesmen bersifat rahasia sesuai Kode Etik Psikologi Indonesia, dan hanya diberikan kepada klien (atau orang tua/wali untuk anak, atau perusahaan pemesan untuk psikotes industri sesuai persetujuan peserta).",
    ],
  },
  {
    heading: "5. Data kesehatan dan anak",
    paragraphs: [
      "Data kesehatan dan hasil layanan psikologi termasuk data pribadi yang bersifat spesifik dan hanya diproses dengan persetujuan eksplisit Anda, untuk keperluan layanan. Data anak diproses atas persetujuan orang tua/wali. Mohon tidak menulis data kesehatan atau identitas anak di formulir situs.",
    ],
  },
  {
    heading: "6. Berbagi data",
    paragraphs: [
      "Hanya dengan pemroses yang diperlukan: Midtrans, penyedia email/WhatsApp, Zoom/Google Meet untuk sesi online, dan penyedia hosting. Data tidak dijual ke pihak lain.",
    ],
  },
  {
    heading: "7. Penyimpanan dan keamanan",
    paragraphs: [
      "Data disimpan di server terenkripsi dengan akses terbatas. Data transaksi disimpan sesuai kewajiban hukum; data layanan disimpan selama diperlukan untuk tujuan di atas.",
    ],
  },
  {
    heading: "8. Hak Anda",
    paragraphs: [
      "Sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi, Anda berhak mengakses, memperbaiki, meminta penghapusan, dan menarik persetujuan. Ajukan permintaan melalui psikolog.bundalia@gmail.com.",
    ],
  },
  {
    heading: "9. Pemberitahuan insiden kebocoran data",
    paragraphs: [
      "Jika terjadi kegagalan pelindungan data pribadi, kami akan memberitahukan secara tertulis kepada pemilik data yang terdampak dan pihak berwenang sesuai ketentuan peraturan perundang-undangan yang berlaku, termasuk data yang terdampak, waktu dan cara kejadian, serta langkah penanganannya.",
    ],
  },
];
