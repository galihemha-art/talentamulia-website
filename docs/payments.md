# Pembayaran Midtrans — mode uji

Lingkup: pembayaran layanan, status pesanan, permintaan penawaran. Tidak ada notifikasi email/WhatsApp otomatis atau dashboard admin.

## Pengaturan pemilik

- Server Key dan Client Key mode Sandbox tersimpan aman. Client Key adalah kunci publik untuk Snap; aplikasi menerimanya melalui konfigurasi checkout, dengan nama pengaturan `MIDTRANS_CLIENT_KEY` karena formulir rahasia tidak menerima awalan `VITE_`.
- `MIDTRANS_IS_PRODUCTION=false`: mode uji. Jangan mengganti ke `true` tanpa mengganti kedua kunci dengan pasangan mode live dan melakukan pemeriksaan ulang.
- `MIDTRANS_SIGNATURE_KEY` dapat diisi jika Midtrans memberi kunci verifikasi terpisah. Jika belum diisi, verifikasi memakai Server Key sesuai dokumentasi Midtrans. Pada mode uji saja, tersedia fallback Server Key jika kunci terpisah tidak cocok. Tidak ada nilai kunci atau hasil turunan kunci yang dicatat.
- Setelah pemilik menyetujui publikasi, isi Midtrans → Settings → Configuration → Payment Notification URL dengan `https://project--3d9ec9b3-bcb6-448f-8e0f-d4e8bf37a9f6.lovable.app/api/public/midtrans-webhook`. URL proyek tetap menghindari pengalihan domain apex ke www.
- Finish URL: `https://talentamulia.co.id/pembayaran/selesai`.
- Belum diterbitkan otomatis. Callback Midtrans ke situs publik memerlukan publikasi terlebih dahulu.

## Membaca permintaan

Buka Cloud melalui More → Database. `quote_requests` menyimpan penawaran; `orders` menyimpan pesanan; `services` menyimpan harga resmi dan ketersediaan pembayaran. Pengunjung tidak memiliki akses langsung ke ketiganya. Pemilik menindaklanjuti penawaran secara manual maksimal dua hari kerja, dan mengonfirmasi jadwal melalui WhatsApp.

## Keamanan dan status

Harga transaksi diambil dari `services`, bukan formulir. Webhook memeriksa SHA-512, meminta ulang status ke Midtrans, mencocokkan nomor dan jumlah, lalu mengunci pesanan saat memperbarui status. Hasil onSuccess Snap tidak menjadi bukti pembayaran. Status publik hanya berisi status, nama layanan, dan jumlah; tidak ada nama pelanggan, kontak, atau token. Signature dihapus sebelum menyimpan notifikasi, agar nilai turunan kunci tidak disimpan. Halaman transaksi tidak diindeks. Formulir dinonaktifkan sebelum siap di browser dan memakai POST agar data pribadi tidak masuk URL.

## Pemeriksaan aman setelah publikasi

Jalankan `python3 scripts/check-midtrans-sandbox.py` dari lingkungan aman yang sudah memiliki `MIDTRANS_SERVER_KEY` dan `MIDTRANS_IS_PRODUCTION=false`. Jangan tempel kunci di chat atau argumen perintah. Tujuan bawaan adalah alamat publik `https://talenta-mulia-hub.lovable.app`; skrip tidak mengikuti pengalihan.

Pemeriksaan mengirim dua pesan ke webhook yang sama: tanda tangan salah harus ditolak 403; pesan diagnostik bertanda tangan benar harus diterima 200. Pesan khusus memakai nomor `TM-00000000-PROBE`, jumlah nol, dan `?sandbox_check=1`. Pemeriksaan tidak membuat transaksi, tidak menghubungi API transaksi Midtrans, tidak membaca/menulis pesanan, tidak mengirim notifikasi ke pelanggan, dan ditolak dalam mode Production.

Hasil lulus membuktikan keterjangkauan webhook dan verifikasi tanda tangan, **bukan** bahwa Midtrans telah mengirim notifikasi atau pembayaran selesai. Untuk bukti pengiriman sesungguhnya tanpa pembayaran nyata, gunakan transaksi Sandbox yang sudah ada dan kirim ulang notifikasinya dari Midtrans bila tersedia. Pastikan hasil pengiriman HTTP 200 di Midtrans dan log situs `Midtrans verified notification applied` dengan mode `sandbox`. Log diagnostik memakai nama berbeda dan tidak dihitung sebagai notifikasi pembayaran. Pemeriksaan ujung-ke-ujung menunggu publikasi dan notifikasi Sandbox tersebut; jangan buat transaksi Production.
