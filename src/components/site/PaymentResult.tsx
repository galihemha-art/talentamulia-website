import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { orderOptions } from "@/lib/payment-ui";
import { formatServicePrice } from "@/data/services";
import { orderIdSchema } from "@/lib/payment-rules";
export function PaymentResult({ orderId }: { orderId: string }) {
  const valid = orderIdSchema.safeParse(orderId).success;
  const query = useQuery({ ...orderOptions(orderId), enabled: valid, refetchInterval: false });
  const data = query.data;
  const paid = data?.status === "paid";
  const title = paid
    ? "Pembayaran diterima"
    : data?.status === "pending"
      ? "Menunggu pembayaran"
      : data?.status === "refunded"
        ? "Pembayaran dikembalikan"
        : "Status pembayaran";
  const message = !valid
    ? "Nomor pesanan tidak tersedia atau tidak valid. Periksa nomor pesanan Anda."
    : query.isPending
      ? "Memuat status pembayaran…"
      : query.isError
        ? "Status belum dapat dimuat. Coba periksa kembali."
        : !data
          ? "Pesanan tidak ditemukan. Periksa nomor pesanan atau hubungi kami."
          : paid
            ? `Pembayaran Anda telah kami terima. Nomor pesanan: ${orderId}. Admin akan menghubungi Anda via WhatsApp untuk jadwal sesi.`
            : data.status === "pending"
              ? "Menunggu konfirmasi pembayaran dari Midtrans. Jika sudah membayar, klik Periksa status kembali; jangan melakukan pembayaran ulang."
              : data.status === "refunded"
                ? "Pembayaran telah dikembalikan. Hubungi kami untuk informasi refund."
                : "Pembayaran belum berhasil atau kedaluwarsa. Silakan coba lagi atau hubungi kami via WhatsApp.";
  return (
    <main className="mx-auto max-w-2xl px-5 py-16 md:py-24">
      <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-soft md:p-10">
        <h1 className="text-3xl font-bold text-primary">{title}</h1>
        <p role="status" className="mt-5 leading-relaxed text-muted-foreground">
          {message}
        </p>
        {valid && (
          <p className="mt-5 break-all text-sm font-semibold text-primary">
            Nomor pesanan: {orderId}
          </p>
        )}
        {data && (
          <div className="mt-6 rounded-xl bg-secondary/50 p-5">
            <p className="font-semibold text-primary">{data.service_name}</p>
            <p className="mt-2 text-xl font-bold text-primary">{formatServicePrice(data.amount)}</p>
          </div>
        )}
        <div className="mt-8 flex flex-col gap-3">
          {valid && (
            <Button
              onClick={() => {
                void query.refetch();
              }}
              disabled={query.isFetching}
              variant="outline"
              className="rounded-full"
            >
              {query.isFetching ? "Memeriksa…" : "Periksa status kembali"}
            </Button>
          )}
          <Button asChild className="rounded-full">
            <a href="https://wa.me/6282132990498" target="_blank" rel="noopener noreferrer">
              Hubungi kami via WhatsApp
            </a>
          </Button>
          <Link to="/tarif" className="text-sm font-semibold text-brand-blue">
            Kembali ke tarif
          </Link>
        </div>
        <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
          Status mengacu pada konfirmasi Midtrans, bukan pemberitahuan dari jendela pembayaran.
        </p>
      </div>
    </main>
  );
}
