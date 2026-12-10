import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PaymentConsent, PaymentField, fieldClass } from "@/components/site/PaymentFields";
import { ErrorComponent, NotFoundComponent } from "@/components/site/RouteBoundaries";
import { checkoutSchema, needsParticipantAge } from "@/lib/payment-rules";
import { createTransactionFn } from "@/lib/payments.functions";
import { checkoutOptions, loadSnap, paymentHead } from "@/lib/payment-ui";
import { formatServicePrice } from "@/data/services";
import { bookingWhatsAppUrl } from "@/lib/booking-whatsapp";
export const Route = createFileRoute("/checkout/$slug")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(checkoutOptions(params.slug)),
  head: () =>
    paymentHead(
      "Pemesanan Layanan",
      "Isi data pemesanan layanan psikologi Talenta Mulia dan lanjutkan pembayaran melalui Midtrans.",
    ),
  errorComponent: ErrorComponent,
  notFoundComponent: NotFoundComponent,
  pendingComponent: () => (
    <p className="px-5 py-20 text-center" role="status">
      Memuat layanan…
    </p>
  ),
  component: CheckoutPage,
});
function CheckoutPage() {
  const hydrated = useHydrated();
  const { slug } = Route.useParams();
  const { data: service } = useSuspenseQuery(checkoutOptions(slug));
  const navigate = Route.useNavigate();
  const create = useServerFn(createTransactionFn);
  const mutation = useMutation({ mutationFn: create });
  const [error, setError] = useState("");
  const [opening, setOpening] = useState(false);
  const [resume, setResume] = useState<{ token: string; order_id: string } | null>(null);
  const ageRequired = needsParticipantAge(service.category, slug);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setOpening(true);
    const form = new FormData(event.currentTarget);
    const parsed = checkoutSchema.safeParse({
      ...Object.fromEntries(form),
      service_slug: slug,
      consent: form.get("consent") === "on",
    });
    if (!resume && !parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Periksa data pemesanan.");
      setOpening(false);
      return;
    }
    if (!resume && parsed.success && ageRequired && !parsed.data.participant_age) {
      setError("Usia/kelas peserta wajib diisi.");
      setOpening(false);
      return;
    }
    try {
      // Load Snap first, so a failed script does not create an unpayable order.
      const snap = await loadSnap(service.clientKey, service.production);
      const order =
        resume ?? (parsed.success ? await mutation.mutateAsync({ data: parsed.data }) : null);
      if (!order) throw new Error("Periksa data pemesanan.");
      setResume(order);
      snap.pay(order.token, {
        onSuccess: () => {
          void navigate({ to: "/pembayaran/selesai", search: { order_id: order.order_id } });
        },
        onPending: () => {
          void navigate({ to: "/pembayaran/selesai", search: { order_id: order.order_id } });
        },
        onError: () => {
          void navigate({ to: "/pembayaran/gagal", search: { order_id: order.order_id } });
        },
        onClose: () => {
          setOpening(false);
        },
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Pembayaran belum dapat dibuka.");
      setOpening(false);
    }
  }
  if (!service.production) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-16 md:py-24">
        <Link to="/tarif" className="text-sm font-semibold text-brand-blue">← Kembali ke tarif</Link>
        <section className="mt-6 rounded-2xl border border-border bg-card p-6 text-center md:p-10">
          <h1 className="text-3xl font-bold text-primary">Pembayaran online segera hadir</h1>
          <h2 className="mt-5 text-xl font-semibold text-primary">{service.name}</h2>
          <p className="mt-3 text-muted-foreground">Silakan pesan layanan melalui WhatsApp.</p>
          <Button asChild size="lg" className="mt-7 rounded-full">
            <a href={bookingWhatsAppUrl(service.name)} target="_blank" rel="noopener noreferrer">Pesan via WhatsApp</a>
          </Button>
        </section>
      </main>
    );
  }
  return (
    <main className="mx-auto max-w-5xl px-5 py-14 md:py-20">
      <Link to="/tarif" className="text-sm font-semibold text-brand-blue">
        ← Kembali ke tarif
      </Link>
      <h1 className="mt-5 text-3xl font-bold text-primary md:text-4xl">Pemesanan Layanan</h1>
      <p className="mt-3 text-muted-foreground">
        Isi data singkat. Jadwal sesi dikonfirmasi admin setelah pembayaran.
      </p>
      <div className="mt-9 grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <aside className="rounded-2xl border border-border bg-secondary/40 p-6">
          <h2 className="text-xl font-bold text-primary">{service.name}</h2>
          <p className="mt-5 text-3xl font-bold text-primary">
            {formatServicePrice(service.price)}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Pembayaran diproses melalui Midtrans. Batas pembayaran 24 jam.
          </p>
          {!service.production && (
            <p className="mt-4 rounded-lg border border-border bg-background p-3 text-sm font-semibold text-primary">
              Mode uji — jangan gunakan pembayaran nyata.
            </p>
          )}
        </aside>
        <form
          method="post"
          onSubmit={submit}
          className="space-y-5 rounded-2xl border border-border bg-card p-5 md:p-8"
        >
          {!service.ready && (
            <p role="status" className="rounded-xl bg-secondary p-4 text-sm text-primary">
              Pembayaran online belum aktif. Silakan hubungi kami via WhatsApp.
            </p>
          )}
          <fieldset
            disabled={!hydrated || opening || Boolean(resume)}
            className="space-y-5 disabled:opacity-70"
          >
            <legend className="sr-only">Data pemesanan</legend>
            <PaymentField name="customer_name" label="Nama pemesan" required />
            <PaymentField
              name="customer_phone"
              label="No. WhatsApp"
              type="tel"
              required
              maxLength={20}
            />
            <PaymentField
              name="customer_email"
              label="Email"
              type="email"
              required
              maxLength={254}
            />
            <PaymentField name="participant_name" label="Nama peserta (jika berbeda)" />
            <PaymentField
              name="participant_age"
              label="Usia/kelas peserta"
              required={ageRequired}
              maxLength={40}
            />
            <PaymentField name="time_pref" label="Preferensi waktu" required>
              <select name="time_pref" className={fieldClass} required defaultValue="">
                <option value="" disabled>
                  Pilih waktu
                </option>
                {["Pagi", "Siang", "Sore"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </PaymentField>
            <PaymentField name="session_mode" label="Mode sesi" required>
              <select name="session_mode" className={fieldClass} required defaultValue="">
                <option value="" disabled>
                  Pilih mode sesi
                </option>
                <option value="tatap_muka">Tatap muka</option>
                <option value="zoom">Online via Zoom</option>
                <option value="gmeet">Online via Google Meet</option>
              </select>
            </PaymentField>
            <PaymentField name="note" label="Catatan singkat">
              <textarea
                name="note"
                className={fieldClass}
                rows={3}
                maxLength={300}
                placeholder="Tidak perlu menuliskan detail keluhan"
              />
            </PaymentField>
            <p className="text-xs text-muted-foreground">
              Maksimal 300 karakter. Jangan tuliskan informasi sensitif.
            </p>
            <PaymentConsent />
          </fieldset>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {resume && (
            <p className="text-sm text-muted-foreground">
              Pesanan {resume.order_id} sudah dibuat. Lanjutkan pembayaran untuk pesanan yang sama.
            </p>
          )}
          <Button
            className="w-full rounded-full"
            size="lg"
            type="submit"
            disabled={!hydrated || !service.ready || opening}
          >
            {opening
              ? "Membuka pembayaran…"
              : `${resume ? "Lanjutkan pembayaran" : "Bayar"} ${formatServicePrice(service.price)}`}
          </Button>
          <p className="text-center text-sm">
            <a
              className="text-brand-blue underline"
              href="https://wa.me/6282132990498"
              target="_blank"
              rel="noopener noreferrer"
            >
              Hubungi kami via WhatsApp
            </a>
          </p>
        </form>
      </div>
    </main>
  );
}
