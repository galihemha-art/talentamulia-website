import { PageH1Text } from "@/components/site/PageH1Text";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ErrorComponent, NotFoundComponent } from "@/components/site/RouteBoundaries";
import { paymentModeOptions } from "@/lib/payment-ui";
import { bookingWhatsAppUrl } from "@/lib/booking-whatsapp";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CORPORATE_PSIKOTES,
  CORPORATE_PSIKOTES_WAWANCARA,
  SERVICES,
  formatServicePrice,
  type Service,
  type ServiceCategory,
} from "@/data/services";
import { trackWhatsAppHandoff } from "@/lib/google-analytics";
import { withPageSeo } from "@/lib/page-seo";
import { canonicalLink, ogUrl } from "@/lib/seo";
import { breadcrumbSchema, faqSchema, jsonLd, webPageSchema } from "@/lib/structured-data";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDown,
  Building2,
  CalendarCheck,
  Check,
  ClipboardList,
  CreditCard,
  FileText,
  MapPin,
  MessageCircle,
} from "lucide-react";

const WHATSAPP_URL = "https://wa.me/6282132990498";


export const Route = createFileRoute("/tarif")({
  loader: ({ context }) => context.queryClient.ensureQueryData(paymentModeOptions()),
  errorComponent: ErrorComponent,
  notFoundComponent: NotFoundComponent,
  head: () =>
    withPageSeo("/tarif", {
      meta: [
        { title: "Tarif Layanan Psikologi | Talenta Mulia Sidoarjo" },
        {
          name: "description",
          content:
            "Lihat tarif konsultasi psikologi, asesmen tumbuh kembang, tes IQ, minat bakat, dan psikotes karyawan Talenta Mulia di Sidoarjo.",
        },
        { property: "og:title", content: "Tarif Layanan Psikologi | Talenta Mulia Sidoarjo" },
        {
          property: "og:description",
          content:
            "Lihat tarif konsultasi psikologi, asesmen tumbuh kembang, tes IQ, minat bakat, dan psikotes karyawan Talenta Mulia di Sidoarjo.",
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ogUrl("/tarif"),
      ],
      links: [canonicalLink("/tarif")],
      scripts: [
        jsonLd(
          webPageSchema({
            name: "Tarif Layanan Psikologi Talenta Mulia",
            description:
              "Daftar tarif konsultasi psikologi, asesmen, tes IQ, minat bakat, dan psikotes industri.",
            path: "/tarif",
          }),
        ),
        jsonLd(breadcrumbSchema([{ name: "Tarif", path: "/tarif" }])),
        jsonLd(faqSchema(FAQ)),
      ],
    }),
  component: TarifPage,
});

const ALUR = [
  {
    icon: ClipboardList,
    title: "Pilih layanan",
    text: "Pilih layanan dan isi data singkat.",
  },
  {
    icon: CreditCard,
    title: "Bayar online",
    text: "Bayar online lewat Virtual Account bank, QRIS, e-wallet, atau kartu.",
  },
  {
    icon: CalendarCheck,
    title: "Konfirmasi jadwal",
    text: "Tim kami menghubungi Anda via WhatsApp maksimal 1×24 jam kerja.",
  },
  {
    icon: MapPin,
    title: "Ikuti sesi",
    text: "Sesi tatap muka di Jl. Gadung No. 5, Margomulyo, Wage, Taman, Sidoarjo, atau online melalui Zoom/Google Meet.",
  },
];

const FAQ = [
  {
    q: "Apakah harga sudah termasuk laporan hasil?",
    a: "Ya. Setiap layanan tes dan asesmen sudah termasuk laporan hasil tertulis.",
  },
  {
    q: "Kapan jadwal sesi ditentukan?",
    a: "Setelah pembayaran berhasil, admin menghubungi Anda untuk memilih jadwal yang tersedia.",
  },
  {
    q: "Bisakah ganti jadwal?",
    a: "Bisa, paling lambat 24 jam sebelum sesi. Lihat Kebijakan Layanan.",
  },
  {
    q: "Bisakah sesi dilakukan online?",
    a: "Bisa. Konsultasi dapat dilakukan online melalui Zoom atau Google Meet. Tautan sesi dikirim admin setelah jadwal disepakati.",
  },
  {
    q: "Metode pembayaran apa saja?",
    a: "Virtual Account bank, QRIS, e-wallet, dan kartu kredit/debit melalui Midtrans.",
  },
  {
    q: "Perusahaan bisa minta invoice?",
    a: "Bisa. Ajukan lewat Minta Penawaran, kami kirim penawaran dan tautan pembayaran/invoice resmi.",
  },
];

function ServiceCards({ kategori }: { kategori: ServiceCategory }) {
  const services = SERVICES.filter((service) => service.kategori === kategori);

  return (
    <div className={`grid gap-5 ${kategori === "individu" ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3"}`}>
      {services.map((service) => (
        <ServiceCard key={service.slug} service={service} />
      ))}
    </div>
  );
}

function ServiceCard({ service }: { service: Service }) {
  const { data: { production } } = useSuspenseQuery(paymentModeOptions());
  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-soft">
      <h3 className="text-xl font-bold text-primary">{service.nama}</h3>
      <p className="mt-3 leading-relaxed text-muted-foreground">{service.deskripsi}</p>
      {service.slug !== "konsultasi-psikologi" && (
        <p className="mt-4 flex items-start gap-2 text-sm font-medium text-brand-blue">
          <FileText className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Termasuk laporan hasil tertulis
        </p>
      )}
      <p className="mt-6 font-heading text-3xl font-bold text-primary">
        {formatServicePrice(service.harga)}
      </p>
      <div className="mt-auto pt-6">
        <Button asChild size="lg" className="w-full rounded-full">
          {production ? <Link to="/checkout/$slug" params={{ slug: service.slug }}>
            <CreditCard aria-hidden="true" /> Pesan &amp; Bayar
          </Link> : <a href={bookingWhatsAppUrl(service.nama)} target="_blank" rel="noopener noreferrer">
            <MessageCircle aria-hidden="true" /> Pesan via WhatsApp
          </a>}
        </Button>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          {production ? "Isi data pemesanan dan lanjutkan ke Midtrans" : "Hubungi kami untuk pemesanan layanan"}
        </p>
      </div>
    </article>
  );
}

function PriceTable({
  title,
  rows,
  firstColumn,
}: {
  title: string;
  rows: readonly { label: string; harga: string }[];
  firstColumn: string;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
      <h3 className="border-b border-border px-6 py-5 text-lg font-bold text-primary">{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[25rem] border-collapse text-left">
          <thead className="bg-secondary/60 text-sm text-primary">
            <tr>
              <th scope="col" className="px-6 py-4 font-semibold">{firstColumn}</th>
              <th scope="col" className="px-6 py-4 font-semibold">Tarif</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => (
              <tr key={row.label}>
                <th scope="row" className="px-6 py-4 font-medium text-foreground">{row.label}</th>
                <td className="px-6 py-4 font-semibold text-brand-blue">{row.harga}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function TarifPage() {
  return (
    <main>
      <section className="border-b border-border bg-secondary/40">
        <div className="mx-auto max-w-4xl px-5 py-20 text-center md:py-24">
          <h1 className="text-4xl font-extrabold tracking-tight text-primary md:text-5xl">
            <PageH1Text>Tarif Layanan Psikologi Talenta Mulia</PageH1Text>
          </h1>
          <p className="mx-auto mt-5 max-w-3xl text-lg leading-relaxed text-muted-foreground">
            Biaya jelas sejak awal. Pilih layanan, isi data pemesanan, lalu lanjutkan pembayaran melalui Midtrans. Jadwal dikonfirmasi tim kami.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="rounded-full px-7">
              <a href="#daftar-tarif">
                Lihat Tarif <ArrowDown aria-hidden="true" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full px-7">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={trackWhatsAppHandoff}
              >
                <MessageCircle aria-hidden="true" /> Tanya via WhatsApp
              </a>
            </Button>
          </div>
        </div>
      </section>

      <section id="daftar-tarif" className="scroll-mt-24 px-5 py-16 md:py-20" aria-labelledby="daftar-tarif-heading">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 id="daftar-tarif-heading" className="text-3xl font-bold text-primary">Daftar Tarif</h2>
            <p className="mt-3 text-muted-foreground">Pilih kategori layanan yang sesuai dengan kebutuhan Anda.</p>
          </div>

          <Tabs defaultValue="individu" className="mt-9">
            <TabsList className="grid h-auto w-full grid-cols-1 gap-1 rounded-2xl p-1.5 sm:grid-cols-3">
              <TabsTrigger value="individu" className="rounded-xl px-4 py-3">Individu</TabsTrigger>
              <TabsTrigger value="anak_remaja" className="rounded-xl px-4 py-3">Anak &amp; Remaja</TabsTrigger>
              <TabsTrigger value="industri" className="rounded-xl px-4 py-3">Psikotes Industri</TabsTrigger>
            </TabsList>
            <TabsContent value="individu" className="mt-7">
              <ServiceCards kategori="individu" />
            </TabsContent>
            <TabsContent value="anak_remaja" className="mt-7">
              <ServiceCards kategori="anak_remaja" />
            </TabsContent>
            <TabsContent value="industri" className="mt-7">
              <div className="grid gap-6 lg:grid-cols-2">
                <PriceTable
                  title="Psikotes karyawan/kandidat"
                  firstColumn="Jumlah peserta"
                  rows={CORPORATE_PSIKOTES.map((row) => ({
                    label: row.peserta,
                    harga: `${formatServicePrice(row.hargaPerOrang)}/orang`,
                  }))}
                />
                <PriceTable
                  title="Psikotes lengkap + wawancara"
                  firstColumn="Level jabatan"
                  rows={CORPORATE_PSIKOTES_WAWANCARA.map((row) => ({
                    label: row.level,
                    harga: `${formatServicePrice(row.hargaPerOrang)}/orang`,
                  }))}
                />
              </div>
              <div className="mt-6 rounded-2xl border border-border bg-secondary/40 p-6 text-center">
                <Building2 className="mx-auto h-7 w-7 text-brand-blue" aria-hidden="true" />
                <p className="mx-auto mt-3 max-w-3xl leading-relaxed text-muted-foreground">
                  Tarif dapat disesuaikan dengan kebutuhan dan ruang lingkup asesmen perusahaan. Lebih dari 100 peserta atau kebutuhan khusus? Hubungi kami.
                </p>
                <Button asChild size="lg" className="mt-5 rounded-full">
                  <Link to="/penawaran">
                    <ClipboardList aria-hidden="true" /> Minta Penawaran
                  </Link>
                </Button>
                <p className="mt-2 text-xs text-muted-foreground">Penawaran dikirim tim ke email Anda</p>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      <section className="border-y border-border bg-secondary/40 px-5 py-16 md:py-20" aria-labelledby="alur-layanan-heading">
        <div className="mx-auto max-w-6xl">
          <h2 id="alur-layanan-heading" className="text-center text-3xl font-bold text-primary">Alur Layanan</h2>
          <ol className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {ALUR.map((step, index) => {
              const Icon = step.icon;
              return (
                <li key={step.title} className="relative rounded-2xl border border-border bg-card p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-brand-blue">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-heading text-sm font-bold text-muted-foreground">0{index + 1}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-primary">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-16 md:py-20" aria-labelledby="faq-tarif-heading">
        <h2 id="faq-tarif-heading" className="text-center text-3xl font-bold text-primary">Pertanyaan tentang Tarif &amp; Pemesanan</h2>
        <Accordion type="single" collapsible defaultValue="faq-0" className="mt-8 rounded-2xl border border-border bg-card px-6">
          {FAQ.map((item, index) => (
            <AccordionItem key={item.q} value={`faq-${index}`}>
              <AccordionTrigger className="py-5 text-base font-semibold text-primary">{item.q}</AccordionTrigger>
              <AccordionContent className="leading-relaxed text-muted-foreground">
                {index === 2 ? (
                  <p>
                    Bisa, paling lambat 24 jam sebelum sesi.{" "}
                    <Link to="/kebijakan-layanan" className="font-semibold text-brand-blue underline underline-offset-4">
                      Lihat Kebijakan Layanan
                    </Link>
                    .
                  </p>
                ) : (
                  <p>{item.a}</p>
                )}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <div className="mt-10 rounded-2xl bg-secondary/50 p-5 text-center text-sm leading-relaxed text-muted-foreground">
          <p className="flex items-center justify-center gap-2 font-medium text-primary">
            <Check className="h-4 w-4 text-brand-blue" aria-hidden="true" /> Pembayaran diproses aman oleh Midtrans.
          </p>
          <p className="mt-2">
            Dengan melakukan pemesanan, Anda menyetujui{" "}
            <Link to="/kebijakan-layanan" className="font-semibold text-brand-blue underline underline-offset-4">Kebijakan Layanan</Link>
            {" "}dan{" "}
            <Link to="/kebijakan-privasi" className="font-semibold text-brand-blue underline underline-offset-4">Kebijakan Privasi</Link>
            {" "}kami.
          </p>
        </div>
      </section>
    </main>
  );
}
