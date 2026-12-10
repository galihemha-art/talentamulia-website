import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PaymentConsent, PaymentField, fieldClass } from "@/components/site/PaymentFields";
import { consultationSchema } from "@/lib/consultation-rules";
import { submitConsultationFn } from "@/lib/consultation.functions";
import { paymentHead } from "@/lib/payment-ui";
import { trackConsultationConversion } from "@/lib/google-ads";

export const Route = createFileRoute("/jadwal-konsultasi")({
  head: () =>
    paymentHead(
      "Minta Jadwal Konsultasi Psikologi",
      "Minta jadwal konsultasi psikologi 60 menit dengan psikolog Talenta Mulia, tatap muka di Sidoarjo atau online.",
    ),
  component: ConsultationPage,
});

function ConsultationPage() {
  const hydrated = useHydrated();
  const submit = useServerFn(submitConsultationFn);
  const mutation = useMutation({ mutationFn: submit });
  const [error, setError] = useState("");
  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const parsed = consultationSchema.safeParse({ ...Object.fromEntries(form), consent: form.get("consent") === "on" });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Periksa data Anda.");
      return;
    }
    try {
      await mutation.mutateAsync({ data: parsed.data });
      trackConsultationConversion();
    } catch {
      setError("Permintaan belum tersimpan. Coba lagi atau hubungi kami via WhatsApp.");
    }
  }
  return (
    <main className="mx-auto max-w-3xl px-5 py-14 md:py-20">
      <Link to="/tarif" className="text-sm font-semibold text-brand-blue">
        ← Lihat tarif
      </Link>
      <h1 className="mt-5 text-3xl font-bold text-primary md:text-4xl">Minta Jadwal Konsultasi Psikologi</h1>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        Konsultasi psikologi 60 menit, Rp300.000, tatap muka di Sidoarjo atau online lewat Zoom atau Google Meet.
        Isi data singkat di bawah, admin kami akan menghubungi Anda via WhatsApp untuk menyepakati jadwal.
      </p>
      {mutation.isSuccess ? (
        <div className="mt-9 rounded-2xl border border-border bg-secondary/40 p-8">
          <p role="status" className="text-lg leading-relaxed text-primary">
            Terima kasih. Permintaan jadwal Anda sudah kami terima.
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            Admin akan menghubungi Anda via WhatsApp untuk menyepakati jadwal sesi.
          </p>
          <Link to="/" className="mt-6 inline-block font-semibold text-brand-blue">
            Kembali ke beranda
          </Link>
        </div>
      ) : (
        <form method="post" className="mt-9 space-y-5 rounded-2xl border border-border bg-card p-5 md:p-8" onSubmit={send}>
          <fieldset className="space-y-5" disabled={!hydrated || mutation.isPending}>
            <legend className="sr-only">Data permintaan jadwal</legend>
            <PaymentField name="name" label="Nama" required />
            <div className="grid gap-5 sm:grid-cols-2">
              <PaymentField name="phone" label="No. WhatsApp" type="tel" required maxLength={20} />
              <PaymentField name="email" label="Email (opsional)" type="email" maxLength={254} />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <PaymentField name="time_pref" label="Preferensi waktu" required>
                <select className={fieldClass} name="time_pref" required defaultValue="">
                  <option value="" disabled>Pilih waktu</option>
                  <option value="Pagi">Pagi</option>
                  <option value="Siang">Siang</option>
                  <option value="Sore">Sore</option>
                </select>
              </PaymentField>
              <PaymentField name="session_mode" label="Mode sesi" required>
                <select className={fieldClass} name="session_mode" required defaultValue="">
                  <option value="" disabled>Pilih mode</option>
                  <option value="tatap_muka">Tatap muka (Sidoarjo)</option>
                  <option value="zoom">Online via Zoom</option>
                  <option value="gmeet">Online via Google Meet</option>
                </select>
              </PaymentField>
            </div>
            <PaymentField name="preferred_date" label="Tanggal yang diinginkan (opsional)" type="date" />
            <p className="text-sm text-muted-foreground">
              Tidak perlu menuliskan keluhan di sini. Anda bisa menceritakannya langsung kepada psikolog saat sesi.
            </p>
            <PaymentConsent />
          </fieldset>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" className="w-full rounded-full" disabled={!hydrated || mutation.isPending}>
            {mutation.isPending ? "Mengirim permintaan…" : "Kirim Permintaan Jadwal"}
          </Button>
        </form>
      )}
    </main>
  );
}
