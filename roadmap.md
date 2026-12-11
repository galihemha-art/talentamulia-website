# Roadmap — Legalitas PT Talenta Mulia Indonesia (preview only, jangan publish)

- [x] A. Identitas, alamat, footer, legalitas, timeline
- [x] B. Hapus klaim "satu-satunya"
- [x] C. Layanan kesehatan
- [x] D. Layanan menunggu izin & wording konseling
- [x] E. Tim
- [x] F. Formulir, Kebijakan Privasi, Syarat & Ketentuan
- [ ] Menunggu dari pemilik: placeholder [ISI] & item [KONFIRMASI] (lihat ringkasan chat)

## RISWAY
- [x] Landing /risway mandiri, fitur, pratinjau interaktif, paket, FAQ, formulir WhatsApp, SEO, dan verifikasi; tanpa publish.

- [x] Formulir demo "Jadwalkan Demo Gratis via Meeting Online" (validasi + WhatsApp, tanpa backend).
- [ ] Chatbot AI di /risway: tombol chat melayang menggantikan WhatsApp float, Lovable AI, pesan pembuka + 4 tombol cepat, system prompt RISWAY.

## Gambar WebP
- [x] Ganti logo dan foto dengan varian WebP responsif, hapus gambar lama yang tidak dipakai, dan verifikasi tanpa perubahan tampilan.

## GA4 — pelacakan saja, tanpa publish
- [x] Pasang gtag langsung untuk G-V78VEQ6RQV, tanpa GTM atau page_view manual; banner persetujuan dan tanpa data pribadi dalam event khusus.
- [x] Uji klik WhatsApp, telepon, Buka di Maps dan formulir; jangan emit generate_lead untuk handoff WhatsApp. Enam tes lulus; antrean gtag, consent/withdrawal, Kontak/RISWAY dan tampilan HP diverifikasi; penerimaan di Google belum diuji.
- [ ] Pengaturan key events dan tautan Search Console: menunggu akses administrasi GA4 (koneksi yang tersedia hanya Measurement ID).
- Peta profil bisnis, Google Sheet dan UTM eksternal: di luar scope terakhir (tracking saja), tidak diubah.

## SEO artikel — lima poin, tanpa publish
- [x] Pagination Semua Artikel, 24 per halaman, validasi halaman dan pengecualian slug lama.
- [x] Sitemap lengkap dengan pagination WordPress dan modified per artikel.
- [x] 404 slug tidak dikenal dan noindex layanan segera hadir.
- [x] Konsolidasi psikolog online: konten sumber, metadata, 301 dan tautan internal.
- [x] Metadata online/offline dan tautan ke halaman psikolog online; 10 tes lulus, pagination/FAQ/tautan diuji, sitemap 402 artikel dari 403 post (1 redirect), 31 layanan/industri/program HTTP 200; tanpa publish.

## MASTER TASK SEO/GEO 54 halaman (preview only, JANGAN publish)
- [x] Audit 54 halaman: semua 200, 1 H1, title/desc/canonical unik
- [x] Konfigurasi terpusat metadata (page-seo.ts) + og:image terpusat (page-og.ts + public/og/)
- [x] 54 gambar hero/og unik dari aset existing (tanpa generate AI)
- [x] H1 unik & SEO title/description unik per halaman (terverifikasi 54/54)
- [x] Internal linking & CTA (sudah ada dari pekerjaan sebelumnya, tidak diubah)
- [x] Structured data (sudah ada, tidak diubah; tanpa rating/review palsu)
- [x] Validasi: typecheck bersih, 54 URL 200, og:image 54/54 unik & valid, laporan di Files
- CATATAN: gelar "Distinguished Fellow" Dr. Andiani TETAP disembunyikan sesuai instruksi pemilik sebelumnya (menimpa poin I brief)

## Redirect 301 artikel gabung (preview only, JANGAN publish)
- [x] Daftar terpusat ARTICLE_MERGE_REDIRECTS di src/lib/seo-route-rules.ts (slug lama -> alamat tujuan), aturan legacyConsultationTarget tidak diubah.
- [x] beforeLoad artikel.$slug.tsx melempar 301 setelah pengecekan legacy; redirect berantai ditolak (tujuan tidak boleh ikut dialihkan).
- [x] 9 slug gabung: 3 ke artikel rumah tangga Sidoarjo (G02), 6 ke artikel konseling pernikahan online (G01); kedua tujuan artikel existing.
- [x] Validasi: 14 tes lulus, typecheck bersih, 9 slug lama 301 ke tujuan benar, 2 tujuan 200, artikel lain 200, legacy 301 tetap jalan; tanpa publish.

## Landing page statis Rekrut Tepat (preview only, JANGAN publish tanpa persetujuan pemilik)
- [x] public/rekrut-tepat/index.html — salinan byte-identik dari file pemilik (md5 sama), tidak diubah sama sekali.
- [x] public/rekrut-tepat/logo.jpg + public/rekrut-tepat/bu-lia.jpg — nama file persis seperti dipanggil HTML.
- [x] Route /rekrut-tepat mengarah ke halaman statis dengan window.location.replace("/rekrut-tepat/index.html").
- [x] Validasi: halaman final 200, logo & foto Bu Lia termuat, 0 resource 404, tanpa console error baru (peringatan ikon sama dengan /siap-sd); tidak menyentuh halaman lain.

## Landing page statis Ayah Hadir & Detox Gadget (preview only, JANGAN publish tanpa persetujuan pemilik)
- [x] public/ayah-hadir/index.html + public/detox-gadget/index.html — salinan byte-identik dari file pemilik (md5 sama), tidak diubah sama sekali.
- [x] logo.jpg + bu-lia.jpg di kedua folder — nama file persis seperti dipanggil HTML.
- [x] Route /ayah-hadir dan /detox-gadget mengarah ke halaman statis masing-masing dengan window.location.replace.
- [x] Validasi: kedua halaman 200, judul & H1 benar, logo & foto Bu Lia termuat, 0 resource 404, tanpa console error baru (peringatan ikon sama dengan /siap-sd); tidak menyentuh halaman lain.

## SSR artikel saat WordPress tidak tersedia
- [x] /artikel/:slug mengembalikan 503, Retry-After: 120 dan Cache-Control: no-store saat CMS gagal atau circuit breaker terbuka; artikel valid 200, slug kosong 404, redirect 301 tetap.
- [x] Uji entry SSR src/server.ts dengan fetch WordPress tiruan dan reset breaker antar-tes; 4 tes SSR dan 32 tes keseluruhan lulus.

## Halaman Tarif dan Kebijakan
- [x] Data lima layanan dan harga korporat, hero, tabs, alur, FAQ, tombol WhatsApp, metadata, sitemap, dan menu Tarif desktop/mobile.
- [x] Tombol checkout dan penawaran mengikuti permintaan terbaru: halaman pembayaran dan formulir penawaran.
- [x] /kebijakan-layanan: teks final dari lampiran pemilik.
- [x] /kebijakan-privasi: teks final dari lampiran pemilik.
- [x] 41 tes lulus; seluruh harga diuji, semua rute 200, desktop/mobile, tabs, anchor, FAQ, WhatsApp, metadata dan sitemap diverifikasi; tanpa error browser/resource; belum publish.

## Pembayaran Midtrans — scope ketat, tanpa publish
- [x] Pemeriksaan status mencocokkan nomor/jumlah langsung ke Midtrans saat notifikasi terlambat; pesanan TM-20261210-BJBKS tampil Pembayaran diterima di pratinjau; 16 tes server lulus.
- [x] Tabel layanan, pesanan, penawaran privat dan harga dari server.
- [x] Checkout, pemuatan Snap, webhook tervalidasi dan status pembayaran minimal; tes server memakai penyedia tiruan.
- [x] Form penawaran tersimpan dan dikonfirmasi di Cloud, tanpa notifikasi otomatis atau dashboard admin.
- [x] 81 tes lulus; formulir desktop/ponsel, harga, usia wajib, status pesanan dan akses privat diperiksa.
- [ ] Uji transaksi dan notifikasi Midtrans sebenarnya: pemilik mengonfirmasi dan memperbarui kunci Sandbox; autentikasi berhasil (HTTP 200, transaksi pemeriksaan tidak ditemukan). Uji pembayaran penuh dan notifikasi masih menunggu konfigurasi webhook setelah publikasi disetujui.
- [x] Pemeriksaan aman webhook: diagnostik bertanda tangan dan skrip tersedia; 12 tes server serta pemeriksaan HTTP lokal lulus tanpa membuat atau mengubah pesanan.
- [ ] Jalankan skrip pada situs publik setelah publikasi disetujui; verifikasi pengiriman nyata dari Midtrans dengan notifikasi transaksi Sandbox terpisah, bukan hasil diagnostik.

## Perbaikan email pembayaran Sandbox — scope ketat
- [x] Satukan finalisasi terverifikasi webhook dan pemeriksaan status; await email dan log respons Resend, tetap idempoten.
- [x] 98 tes lulus; pesanan TM-20261210-MN0ML settlement di simulator BCA, webhook lokal 200 setelah dua respons Resend 200, kedua email delivered; pengulangan tidak mengirim ulang. Pengujian situs publik menunggu persetujuan publikasi.

## Pemesanan WhatsApp selama Sandbox dan publikasi
- [x] Tarif dan checkout memakai pesan WhatsApp yang sama selama mode bukan Production.
- [x] Pulihkan ikatan konfigurasi Lovable Cloud sebelum publikasi.
- [x] Kelima kartu Tarif dan checkout diuji di browser; 100 tes lulus; pemeriksaan keamanan dasar tanpa temuan.
- [x] Publikasi Lovable selesai untuk commit cf618f4.
- [x] Pemilik memilih mengarahkan domain ke Lovable, bukan memperbarui Vercel. Pemeriksaan domain utama dan www mengonfirmasi DNS sesuai Lovable dan kepemilikan terverifikasi.
- [ ] Penyelesaian domain utama dan www menunggu proses otomatis Lovable (status setting_up); setelah connected, periksa versi publik dan akses admin. Tidak ada perubahan DNS tambahan yang diperlukan berdasarkan pemeriksaan terakhir.

## Webhook Midtrans 403 di situs publik
- [x] Log alasan 403 tanpa nilai rahasia; publikasi ulang; konfigurasi server publik lengkap (pesan uji bertanda tangan 200).
- [ ] Notifikasi asli Midtrans (pesanan uji TM-20261210-CUHDL, settlement) masih 403: tanda tangan Midtrans tidak cocok dengan MIDTRANS_SERVER_KEY tersimpan. Menunggu pemilik memastikan Server Key merchant M143243406 di dashboard Sandbox.

## Midtrans Sandbox — notifikasi di situs publik (10 Dec 2026)
- [x] Penyebab 403: Midtrans menandatangani notifikasi dengan Signature Secret Key, bukan Server Key. Kunci itu kini tersimpan sebagai MIDTRANS_SIGNATURE_KEY dan dipakai verifikasi.
- [x] Webhook publik menerima notifikasi bertanda tangan benar (200, order jadi paid, email terkirim) dan menolak tanda tangan salah (403).
- [ ] Notifikasi asli dari Midtrans untuk transaksi Sandbox yang dibayar di simulator: belum terkonfirmasi; pesanan uji baru tidak muncul di API status penyedia.

## Kampanye iklan pertama (10 Dec 2026)
- [x] Brief: Konsultasi Psikologi dewasa, area Sidoarjo & Surabaya, sekitar Rp50.000/hari (sementara).
- [x] Formulir "Minta Jadwal Konsultasi" di /jadwal-konsultasi: tersimpan, email ke admin, tab Jadwal Konsultasi di admin; diuji di preview.
- [ ] Terbitkan /jadwal-konsultasi (menunggu persetujuan pemilik).
- [x] Riset pesaing; saluran Google Search; akun Google Ads "Talenta Mulia" dibuat; kata kunci & halaman tujuan /jadwal-konsultasi disetujui.
- [x] Teks iklan disetujui pemilik.
- [x] Situs diterbitkan 11 Des 2026; formulir + pencatatan iklan diuji di situs publik.
- [x] Pengukuran: konversi "formulir jadwal terkirim" di Google Ads + tag di situs dengan izin iklan terpisah (diuji di preview; perlu terbit).
- [x] Kampanye Search dibuat dalam status jeda (ID 24626112421).
- [x] Kampanye aktif (diaktifkan pemilik di Google Ads, 11 Des 2026).
