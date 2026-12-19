import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminDataFn, updateConsultationStatusFn, updateQuoteStatusFn, updateScheduleFn } from "@/lib/admin.functions";
import { CONSULTATION_STATUSES } from "@/lib/consultation-rules";
import { SESSION_MODE_LABELS, toWhatsAppNumber } from "@/lib/notify-rules";
import { formatServicePrice } from "@/data/services";

const STATUS_LABELS: Record<string, string> = {
  pending: "Menunggu", paid: "Dibayar", failed: "Gagal", expired: "Kedaluwarsa", refunded: "Dikembalikan", cancelled: "Dibatalkan",
};

export const Route = createFileRoute("/_authenticated/admin/pesanan")({
  validateSearch: (s: Record<string, unknown>): { status?: string | undefined; tab?: string | undefined } => ({
    ...(typeof s["status"] === "string" && s["status"] ? { status: s["status"] } : {}),
    ...(s["tab"] === "penawaran" || s["tab"] === "konsultasi" ? { tab: s["tab"] } : {}),
  }),
  head: () => ({ meta: [{ title: "Admin Pesanan – Talenta Mulia" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: AdminPage,
});

const fmtDate = (v: string) => new Date(v).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });
const selectCls = "rounded-md border border-border bg-background px-2 py-1 text-sm";

function AdminPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const qc = useQueryClient();
  const fetchData = useServerFn(adminDataFn);
  const key = ["admin-data", search.status ?? ""];
  const query = useQuery({ queryKey: key, queryFn: () => fetchData({ data: { status: search.status } }) });
  const saveSchedule = useServerFn(updateScheduleFn);
  const saveQuote = useServerFn(updateQuoteStatusFn);
  const schedule = useMutation({ mutationFn: saveSchedule, onSettled: () => qc.invalidateQueries({ queryKey: ["admin-data"] }) });
  const quote = useMutation({ mutationFn: saveQuote, onSettled: () => qc.invalidateQueries({ queryKey: ["admin-data"] }) });
  const saveConsultation = useServerFn(updateConsultationStatusFn);
  const consult = useMutation({ mutationFn: saveConsultation, onSettled: () => qc.invalidateQueries({ queryKey: ["admin-data"] }) });

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  if (query.isPending) return <p className="px-5 py-16 text-center">Memuat…</p>;
  if (query.isError) return <p className="px-5 py-16 text-center">Data belum dapat dimuat. Muat ulang halaman.</p>;
  if (!query.data.allowed)
    return (
      <section className="mx-auto max-w-md px-5 py-16 text-center">
        <h1 className="text-3xl font-bold text-primary">Akses ditolak</h1>
        <p className="mt-4 text-muted-foreground">Akun ini tidak memiliki akses ke halaman admin.</p>
        <Button onClick={signOut} variant="outline" className="mt-6 rounded-full">Keluar</Button>
      </section>
    );
  const { orders, quotes, consultations } = query.data;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-primary">Admin Pesanan</h1>
        <Button onClick={signOut} variant="outline" className="rounded-full">Keluar</Button>
      </div>
      <Tabs value={search.tab ?? "pesanan"} onValueChange={(v) => void navigate({ to: ".", search: (p) => ({ ...p, tab: v === "penawaran" || v === "konsultasi" ? v : undefined }) })} className="mt-6">
        <TabsList>
          <TabsTrigger value="pesanan">Pesanan</TabsTrigger>
          <TabsTrigger value="penawaran">Penawaran</TabsTrigger>
          <TabsTrigger value="konsultasi">Jadwal Konsultasi</TabsTrigger>
        </TabsList>
        <TabsContent value="pesanan">
          <label className="mt-4 flex items-center gap-2 text-sm">
            Filter status
            <select className={selectCls} value={search.status ?? ""} onChange={(e) => void navigate({ to: ".", search: (p) => ({ ...p, status: e.target.value || undefined }) })}>
              <option value="">Semua</option>
              {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <div className="mt-4 overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="bg-secondary/50"><tr>{["Tanggal", "Pesanan", "Layanan", "Jumlah", "Status", "Klien", "Peserta", "Waktu / mode", "Jadwal", ""].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr></thead>
              <tbody>
                {orders.length === 0 && <tr><td colSpan={10} className="px-3 py-6 text-center text-muted-foreground">Belum ada pesanan.</td></tr>}
                {orders.map((o) => {
                  const wa = toWhatsAppNumber(o.customer_phone);
                  return (
                    <tr key={o.order_id} className="border-t border-border align-top">
                      <td className="px-3 py-2 whitespace-nowrap">{fmtDate(o.created_at)}</td>
                      <td className="px-3 py-2 font-semibold">{o.order_id}</td>
                      <td className="px-3 py-2">{o.service_name}</td>
                      <td className="px-3 py-2 whitespace-nowrap">{formatServicePrice(o.amount)}</td>
                      <td className="px-3 py-2">{STATUS_LABELS[o.status] ?? o.status}</td>
                      <td className="px-3 py-2">{o.customer_name}<br /><span className="text-muted-foreground">{o.customer_phone}<br />{o.customer_email}</span></td>
                      <td className="px-3 py-2">{o.participant_name || "-"}{o.participant_age ? ` (${o.participant_age})` : ""}</td>
                      <td className="px-3 py-2">{o.time_pref} · {SESSION_MODE_LABELS[o.session_mode] ?? o.session_mode}</td>
                      <td className="px-3 py-2">
                        <select aria-label={`Jadwal ${o.order_id}`} className={selectCls} value={o.schedule_status} disabled={schedule.isPending}
                          onChange={(e) => schedule.mutate({ data: { order_id: o.order_id, schedule_status: e.target.value as "belum" | "terjadwal" | "selesai" } })}>
                          <option value="belum">Belum</option><option value="terjadwal">Terjadwal</option><option value="selesai">Selesai</option>
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        {wa && <Button asChild size="sm" className="rounded-full"><a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></Button>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </TabsContent>
        <TabsContent value="penawaran">
          <div className="mt-4 overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="bg-secondary/50"><tr>{["Tanggal", "Perusahaan", "PIC", "Kontak", "Layanan", "Level", "Peserta", "Target", "Catatan", "Status"].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr></thead>
              <tbody>
                {quotes.length === 0 && <tr><td colSpan={10} className="px-3 py-6 text-center text-muted-foreground">Belum ada permintaan penawaran.</td></tr>}
                {quotes.map((q) => (
                  <tr key={q.id} className="border-t border-border align-top">
                    <td className="px-3 py-2 whitespace-nowrap">{fmtDate(q.created_at)}</td>
                    <td className="px-3 py-2 font-semibold">{q.company_name}</td>
                    <td className="px-3 py-2">{q.pic_name}{q.pic_title ? <><br /><span className="text-muted-foreground">{q.pic_title}</span></> : null}</td>
                    <td className="px-3 py-2">{q.phone}<br /><span className="text-muted-foreground">{q.email}</span></td>
                    <td className="px-3 py-2">{q.service_type}</td>
                    <td className="px-3 py-2">{q.job_level}</td>
                    <td className="px-3 py-2">{q.participant_count}</td>
                    <td className="px-3 py-2">{q.target_date ?? "-"}</td>
                    <td className="max-w-xs px-3 py-2">{q.notes || "-"}</td>
                    <td className="px-3 py-2">
                      <select aria-label={`Status ${q.company_name}`} className={selectCls} value={q.status} disabled={quote.isPending}
                        onChange={(e) => quote.mutate({ data: { id: q.id, status: e.target.value as "baru" | "ditawarkan" | "deal" | "batal" } })}>
                        <option value="baru">Baru</option><option value="ditawarkan">Ditawarkan</option><option value="deal">Deal</option><option value="batal">Batal</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>
        <TabsContent value="konsultasi">
          <div className="mt-4 overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-secondary/50"><tr>{["Tanggal", "Nama", "Kontak", "Waktu / mode", "Tanggal diinginkan", "Status", ""].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr></thead>
              <tbody>
                {consultations.length === 0 && <tr><td colSpan={7} className="px-3 py-6 text-center text-muted-foreground">Belum ada permintaan jadwal.</td></tr>}
                {consultations.map((c) => {
                  const wa = toWhatsAppNumber(c.phone);
                  return (
                    <tr key={c.id} className="border-t border-border align-top">
                      <td className="px-3 py-2 whitespace-nowrap">{fmtDate(c.created_at)}</td>
                      <td className="px-3 py-2 font-semibold">{c.name}</td>
                      <td className="px-3 py-2">{c.phone}{c.email ? <><br /><span className="text-muted-foreground">{c.email}</span></> : null}</td>
                      <td className="px-3 py-2">{c.time_pref} · {SESSION_MODE_LABELS[c.session_mode] ?? c.session_mode}</td>
                      <td className="px-3 py-2">{c.preferred_date ?? "-"}</td>
                      <td className="px-3 py-2">
                        <select aria-label={`Status ${c.name}`} className={selectCls} value={c.status} disabled={consult.isPending}
                          onChange={(e) => consult.mutate({ data: { id: c.id, status: e.target.value as (typeof CONSULTATION_STATUSES)[number] } })}>
                          <option value="baru">Baru</option><option value="dihubungi">Dihubungi</option><option value="terjadwal">Terjadwal</option><option value="batal">Batal</option>
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        {wa ? <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-blue underline">WhatsApp</a> : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>
    </section>
  );
}
