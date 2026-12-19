import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PaymentConsent, PaymentField, fieldClass } from "@/components/site/PaymentFields";
import { quoteSchema } from "@/lib/payment-rules";
import { submitQuoteFn } from "@/lib/payments.functions";
import { paymentHead } from "@/lib/payment-ui";
export const Route = createFileRoute("/penawaran")({
  head: () =>
    paymentHead(
      "Permintaan Penawaran Korporat",
      "Ajukan penawaran psikotes karyawan dan wawancara untuk kebutuhan perusahaan Anda.",
    ),
  component: QuotePage,
});
function QuotePage() {
  const hydrated = useHydrated();
  const submit = useServerFn(submitQuoteFn);
  const mutation = useMutation({ mutationFn: submit });
  const [error, setError] = useState("");
  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const parsed = quoteSchema.safeParse({
      ...Object.fromEntries(form),
      consent: form.get("consent") === "on",
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Periksa data perusahaan.");
      return;
    }
    try {
      await mutation.mutateAsync({ data: parsed.data });
    } catch {
      setError("Permintaan belum tersimpan. Coba lagi atau hubungi kami via WhatsApp.");
    }
  }
  return (
    <main className="mx-auto max-w-3xl px-5 py-14 md:py-20">
      <Link to="/tarif" className="text-sm font-semibold text-brand-blue">
        ← Kembali ke tarif
      </Link>
      <h1 className="mt-5 text-3xl font-bold text-primary md:text-4xl">
        Ajukan Penawaran Layanan Korporat
      </h1>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        Sampaikan kebutuhan psikotes perusahaan Anda. Tim kami menyiapkan penawaran sesuai jumlah
        peserta dan ruang lingkup layanan.
      </p>
      {mutation.isSuccess ? (
        <div className="mt-9 rounded-2xl border border-border bg-secondary/40 p-8">
          <p role="status" className="text-lg leading-relaxed text-primary">
            Terima kasih. Tim kami akan mengirim penawaran ke email Anda maksimal 2 hari kerja.
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            Permintaan Anda telah tersimpan. Penawaran ditindaklanjuti manual oleh tim kami.
          </p>
          <Link to="/tarif" className="mt-6 inline-block font-semibold text-brand-blue">
            Kembali ke tarif
          </Link>
        </div>
      ) : (
        <form
          method="post"
          className="mt-9 space-y-5 rounded-2xl border border-border bg-card p-5 md:p-8"
          onSubmit={send}
        >
          <fieldset className="space-y-5" disabled={!hydrated || mutation.isPending}>
            <legend className="sr-only">Kebutuhan perusahaan</legend>
            <PaymentField name="company_name" label="Nama perusahaan" required maxLength={200} />
            <div className="grid gap-5 sm:grid-cols-2">
              <PaymentField name="pic_name" label="Nama PIC" required />
              <PaymentField name="pic_title" label="Jabatan" />
            </div>
            <PaymentField name="phone" label="No. WhatsApp" type="tel" required maxLength={20} />
            <PaymentField name="email" label="Email kantor" type="email" required maxLength={254} />
            <PaymentField name="service_type" label="Jenis layanan" required>
              <select className={fieldClass} name="service_type" required defaultValue="">
                <option value="" disabled>
                  Pilih layanan
                </option>
                <option>Psikotes</option>
                <option>Psikotes + Wawancara</option>
              </select>
            </PaymentField>
            <PaymentField name="job_level" label="Level jabatan">
              <select name="job_level" className={fieldClass} defaultValue="Campuran">
                {["Staff", "Koordinator", "Manager", "Campuran"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </PaymentField>
            <PaymentField name="participant_count" label="Perkiraan jumlah peserta" required>
              <input
                className={fieldClass}
                name="participant_count"
                type="number"
                min={1}
                max={100000}
                required
              />
            </PaymentField>
            <PaymentField name="target_date" label="Target waktu pelaksanaan" type="date" />
            <PaymentField name="notes" label="Kebutuhan khusus">
              <textarea className={fieldClass} name="notes" rows={4} maxLength={2000} />
            </PaymentField>
            <PaymentConsent />
          </fieldset>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button
            type="submit"
            size="lg"
            className="w-full rounded-full"
            disabled={!hydrated || mutation.isPending}
          >
            {mutation.isPending ? "Mengirim permintaan…" : "Kirim Permintaan Penawaran"}
          </Button>
          <p className="text-center text-sm">
            <a
              href="https://wa.me/6282132990498"
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-blue underline"
            >
              Tanya via WhatsApp
            </a>
          </p>
        </form>
      )}
    </main>
  );
}
