import { PageH1Text } from "@/components/site/PageH1Text";
import { withPageSeo } from "@/lib/page-seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Handshake,
  Landmark,
  BrainCircuit,
  ClipboardList,
  GraduationCap,
  HeartPulse,
  Quote,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { maulidahImage } from "@/lib/team-images";
const maulidah = maulidahImage.src;
import { andianiImage } from "@/lib/team-images";
const andiani = andianiImage.src;
import { ekaImage } from "@/lib/team-images";
const eka = ekaImage.src;
import { mamluatulImage } from "@/lib/team-images";
const mamluatul = mamluatulImage.src;
import { hildaImage } from "@/lib/team-images";
const hilda = hildaImage.src;
import { trinoviaImage } from "@/lib/team-images";
const trinovia = trinoviaImage.src;
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_URL, canonicalLink, ogUrl } from "@/lib/seo";



export const Route = createFileRoute("/")({
  head: () => withPageSeo("/", {
    meta: [
      { name: "business-profile-verification", content: "PXvKSy9hqcTV1VjE2QF10w4lk9h9G01yrlqr6q89W2M" },
      { title: "Talenta Mulia — Konsultasi Psikologi & Human Capital Sidoarjo, Jawa Timur" },
      {
        name: "description",
        content:
          "Pusat konsultasi psikologi & human capital terintegrasi di Sidoarjo, Jawa Timur: assessment, executive coaching, konsultasi mutu layanan kesehatan, pelatihan, dan program persiapan pensiun.",
      },
      {
        property: "og:title",
        content: "Talenta Mulia — Konsultasi Psikologi & Human Capital Sidoarjo, Jawa Timur",
      },
      {
        property: "og:description",
        content:
          "Pusat konsultasi psikologi & human capital terintegrasi di Sidoarjo, Jawa Timur untuk individu, organisasi, dan institusi.",
      },
      { property: "og:type", content: "website" },
      ogUrl("/"),
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [canonicalLink("/")],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: "Talenta Mulia",
          legalName: "PT Talenta Mulia Indonesia",
          description:
            "Pusat konsultasi psikologi dan human capital terintegrasi di Sidoarjo, Jawa Timur.",
          url: SITE_URL,
          telephone: "+62 821 3299 0498",
          email: "info@talentamulia.co.id",
          address: {
            "@type": "PostalAddress",
            streetAddress: "Jl. Gadung No. 05, RT 003 RW 010, Margomulyo, Wage",
            addressLocality: "Kec. Taman, Kab. Sidoarjo",
            addressRegion: "Jawa Timur",
            postalCode: "61257",
            addressCountry: "ID",
          },
          areaServed: "Indonesia",
          openingHoursSpecification: [
            {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
              opens: "09:00",
              closes: "16:00",
            },
          ],
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: "Talenta Mulia",
          legalName: "PT Talenta Mulia Indonesia",
          url: SITE_URL,
          founder: { "@id": `${SITE_URL}/#founder` },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          "@id": `${SITE_URL}/#founder`,
          name: "Maulidah Muflichah",
          honorificSuffix: "M.Psi., Psikolog., CHt.",
          jobTitle: "Founder & Psikolog",
          worksFor: { "@id": `${SITE_URL}/#organization` },
        }),
      },
    ],
  }),
  component: Beranda,
});

const MARQUEE =
  "Korporat · Manufaktur · Rumah Sakit · BUMN · Pemerintah · Sekolah · Universitas · Bank · Asuransi · Keluarga";

const SEKTOR = ["Rumah Sakit", "BUMN", "Manufaktur", "Perbankan", "Pemerintah", "Universitas"];

const STATS = [
  {
    value: "6",
    label: "Profesional Senior",
    note: "Psikolog • Dokter • Executive Coach • Konsultan Organisasi",
  },
  { value: "45+", label: "Tahun Pengalaman Profesional" },
  { value: "80+", label: "Seminar, Workshop & Pelatihan" },
  { value: "20+", label: "Institusi Pendidikan, Rumah Sakit & Organisasi" },
  { value: "1000+", label: "Jam Executive Coaching" },
  { value: "3", label: "Buku ISBN Nasional" },
];

const KEPERCAYAAN = [
  { icon: HeartPulse, label: "Rumah Sakit & Fasilitas Kesehatan" },
  { icon: Building2, label: "Korporasi & Industri" },
  { icon: GraduationCap, label: "Universitas & Pendidikan" },
  { icon: Landmark, label: "Pemerintah & BUMN" },
  { icon: Handshake, label: "Organisasi Profesi" },
];


const ALASAN = [
  {
    icon: ShieldCheck,
    title: "Praktik Beretika & Rahasia",
    text: "Setiap data dan sesi dijaga sesuai kode etik psikologi serta standar kerahasiaan profesional.",
  },
  {
    icon: BrainCircuit,
    title: "Berbasis Bukti Ilmiah",
    text: "Metode dan alat ukur kami bersumber dari riset psikologi dan praktik klinis yang teruji.",
  },
  {
    icon: Users,
    title: "Tim Multidisiplin",
    text: "Psikolog, dokter, executive coach, dan praktisi human capital bekerja dalam satu tim.",
  },
  {
    icon: TrendingUp,
    title: "Dampak Terukur",
    text: "Program dirancang dengan indikator keberhasilan yang jelas dan laporan evaluasi berkala.",
  },
];

const LAYANAN = [
  { icon: ClipboardList, title: "Assessment Psikologi", to: "/layanan/asesmen-psikologi", text: "Seleksi, promosi, dan pemetaan potensi dengan alat ukur tervalidasi." },
  { icon: Target, title: "Executive Coaching", to: "/layanan/executive-coaching", text: "Pendampingan personal bagi pemimpin untuk tumbuh lebih efektif." },
  { icon: Sparkles, title: "Pengembangan Kepemimpinan", to: "/layanan/pelatihan-kepemimpinan", text: "Program berjenjang untuk membangun pipeline pemimpin masa depan." },
  { icon: HeartPulse, title: "Kesejahteraan Karyawan", to: "/layanan/kesejahteraan-karyawan", text: "Layanan konseling dan program well-being di tempat kerja." },
  { icon: Stethoscope, title: "Konsultasi Kesehatan", to: "/kesehatan", text: "Konsultasi mutu layanan, akreditasi, dan tata kelola klinis untuk institusi kesehatan." },
  { icon: GraduationCap, title: "Pelatihan & Seminar", to: "/pelatihan", text: "Workshop tematik yang aplikatif untuk tim dan komunitas Anda." },
];

const ORGANISASI = [
  "Assessment center & rekrutmen berbasis kompetensi",
  "Pemetaan talenta dan succession planning",
  "Program kesejahteraan mental karyawan",
  "Pelatihan kepemimpinan & budaya organisasi",
  "Konsultasi human capital dan manajemen perubahan",
];

const INDIVIDU = [
  "Konseling individu, pasangan, dan keluarga",
  "Tes minat bakat pelajar dan mahasiswa",
  "Pendampingan karier dan pengembangan diri",
  "Konsultasi tumbuh kembang anak & remaja",
];

const STEPS = [
  { no: "01", title: "Konsultasi Awal", text: "Kami mendengar kebutuhan, konteks, dan tujuan Anda." },
  { no: "02", title: "Desain Program", text: "Menyusun rancangan intervensi yang sesuai dan terukur." },
  { no: "03", title: "Pelaksanaan", text: "Implementasi oleh tim profesional secara online maupun tatap muka." },
  { no: "04", title: "Evaluasi & Tindak Lanjut", text: "Laporan hasil, rekomendasi, dan pendampingan lanjutan." },
];

const TESTIMONI = [
  {
    quote:
      "Proses assessment berjalan rapi dan hasilnya benar-benar membantu kami mengambil keputusan promosi dengan lebih objektif.",
    name: "HR Director",
    role: "Perusahaan Manufaktur Nasional",
  },
  {
    quote:
      "Pendampingan tim Talenta Mulia meningkatkan kualitas komunikasi antar unit dan menurunkan tingkat kelelahan kerja staf kami.",
    name: "Direktur Rumah Sakit",
    role: "Rumah Sakit Swasta, Jawa Timur",
  },
  {
    quote:
      "Program kepemimpinannya praktis dan relevan. Para manajer kami langsung menerapkannya di lapangan.",
    name: "Head of Talent",
    role: "Institusi Keuangan",
  },
];

const FAQ = [
  {
    q: "Apakah layanan tersedia secara online?",
    a: "Ya, sesi dapat dilakukan secara daring maupun tatap muka di kantor kami di Sidoarjo.",
  },
  {
    q: "Bagaimana kerahasiaan data klien dijaga?",
    a: "Seluruh data dikelola sesuai kode etik psikologi dan hanya diakses oleh profesional terkait.",
  },
  {
    q: "Berapa lama proses assessment korporat?",
    a: "Umumnya 1–3 minggu, tergantung jumlah peserta dan kedalaman laporan yang dibutuhkan.",
  },
  {
    q: "Apakah melayani organisasi di luar Jawa Timur?",
    a: "Ya, kami melayani klien di seluruh Indonesia melalui skema daring maupun kunjungan.",
  },
  {
    q: "Bagaimana cara memulai kerja sama?",
    a: "Hubungi kami untuk konsultasi awal gratis, lalu kami kirimkan proposal sesuai kebutuhan Anda.",
  },
];

const HERO_PROFILS = [
  { img: maulidah, srcSet: maulidahImage.srcSet, name: "Maulidah Muflichah, M.Psi., Psikolog., CHt.", badge: "Founder · Psikolog" },
  { img: eka, srcSet: ekaImage.srcSet, name: "Eka Rachmawaty, M.M., PCC", badge: "Mitra · Konsultan Kepemimpinan & Organisasi" },
  { img: hilda, srcSet: hildaImage.srcSet, name: "Hilda Rosa Ainiyah, S.Psi., M.Psi., Psikolog", badge: "Mitra · Psikolog Klinis" },
  { img: mamluatul, srcSet: mamluatulImage.srcSet, name: "Mamluatul Khoiriyah, M.Psi., Psikolog", badge: "Mitra · Psikolog – Konseling, SEFT & Parenting" },
];

const TOKOH_SENTRAL = [
  { img: andiani, srcSet: andianiImage.srcSet, name: "Dr. dr. Hj. Andiani, M.Kes.", fellow: false },
  { img: trinovia, srcSet: trinoviaImage.srcSet, name: "Dr. Tri Novia, S.Kep., Ners., MM., M.I.Kom", fellow: true },
];

function Beranda() {
  return (
    <>
      {/* Hero */}
      <section className="bg-hero-sky">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 lg:grid-cols-2 lg:py-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-hero-navy/20 bg-background px-4 py-1.5 text-xs font-semibold tracking-wide text-hero-navy">
              Pusat Konsultasi Terintegrasi
            </span>
            <h1 className="mt-5 font-sans text-3xl font-extrabold leading-[1.15] tracking-tight text-hero-navy sm:text-4xl md:text-5xl"><PageH1Text>
              Konsultan Psikologi dan Human Capital untuk Individu dan Organisasi
            </PageH1Text></h1>
            <p className="mt-5 max-w-xl text-base font-medium leading-relaxed text-foreground md:text-lg">
              Talenta Mulia adalah biro psikologi yang melayani konsultasi psikologi, asesmen karyawan dan psikotes seleksi, training SDM, serta edukasi parenting dan pendampingan sekolah. Layanan tersedia secara tatap muka di Sidoarjo dan online ke seluruh Indonesia.
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
              Didampingi oleh psikolog M.Psi. dan Psikolog, Talenta Mulia menggabungkan ilmu psikologi dengan pendekatan yang sesuai kebutuhan keluarga, sekolah, dan perusahaan.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                to="/kontak"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-hero-navy px-6 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Buat Janji Konsultasi <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/solusi-korporat"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-hero-navy/30 bg-background px-6 py-3 text-sm font-semibold text-hero-navy transition-colors hover:bg-secondary"
              >
                Ajukan Penawaran Layanan Korporat
              </Link>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {[
                { title: "Konsultasi Psikologi", desc: "Individu, pasangan, dan keluarga, tatap muka atau online." },
                { title: "Asesmen dan Psikotes Karyawan", desc: "Seleksi, pemetaan posisi, pengembangan SDM." },
                { title: "Training dan Parenting", desc: "Untuk guru, orang tua, dan lingkungan sekolah." },
              ].map((c) => (
                <article key={c.title} className="rounded-2xl border border-hero-navy/10 bg-background p-4 shadow-soft">
                  <h3 className="text-sm font-bold text-hero-navy">{c.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{c.desc}</p>
                </article>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-brand-gradient opacity-15 blur-2xl" />
            <div className="grid grid-cols-2 gap-4 sm:gap-5">
              {HERO_PROFILS.map((p, i) => (
                <figure
                  key={p.name}
                  className={`group relative overflow-hidden rounded-3xl bg-background shadow-soft ${
                    i % 2 === 1 ? "lg:mt-8" : ""
                  }`}
                >
                  <img
                    src={p.img}
                    srcSet={p.srcSet}
                    sizes="(min-width: 1024px) 288px, (min-width: 640px) 256px, 314px"
                    loading={i === 0 ? "eager" : "lazy"}
                    alt={`${p.name} — ${p.badge} Talenta Mulia`}
                    width={480}
                    height={600}
                    fetchPriority={i === 0 ? "high" : undefined}
                    decoding="async"
                    className="h-56 w-full object-cover object-top sm:h-64 lg:h-72"
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/90 to-transparent p-3 pt-10">
                    <span className="inline-flex rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-semibold text-primary">
                      {p.badge}
                    </span>
                    <span className="mt-1.5 block text-xs font-medium text-primary-foreground">
                      {p.name}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Principal Experts */}
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
          <h2 className="text-center text-3xl font-extrabold tracking-tight text-primary md:text-4xl">
            Principal Experts
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-base leading-relaxed text-muted-foreground">
            Mitra Talenta Mulia untuk konsultasi organisasi, pelatihan, dan transformasi layanan
            kesehatan.
          </p>
          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            {TOKOH_SENTRAL.map((t) => (
              <figure
                key={t.name}
                className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft"
              >
                <img
                  src={t.img}
                  srcSet={t.srcSet}
                  sizes="(min-width: 768px) 420px, 100vw"
                  alt={`${t.name} — mitra Talenta Mulia`}
                  width={720}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  className="h-80 w-full object-cover object-top md:h-[26rem]"
                />
                <figcaption className="p-6 text-center">
                  <p className="text-lg font-bold text-primary">{t.name}</p>
                  <span className="mt-2 inline-flex rounded-full border border-brand-blue px-3 py-1 text-xs font-semibold text-brand-blue">
                    Mitra
                  </span>
                  {t.fellow && (
                    <span className="ml-2 mt-2 inline-flex rounded-full bg-brand-gradient px-3 py-1 text-xs font-semibold text-white">
                      Distinguished Fellow, Talenta Mulia
                    </span>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              to="/tokoh-sentral"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Lihat Profil Lengkap <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="overflow-hidden border-y border-border bg-primary py-3.5">
        <div className="marquee-track flex w-max gap-10 whitespace-nowrap text-sm font-medium text-primary-foreground/80">
          {[0, 1].map((i) => (
            <span key={i} className="flex gap-10 pr-10">
              <span>Melayani: {MARQUEE}</span>
              <span>Melayani: {MARQUEE}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Sektor */}
      <section className="mx-auto max-w-7xl px-5 py-14 text-center">
        <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Dipercaya institusi di berbagai sektor
        </h2>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {SEKTOR.map((s) => (
            <span
              key={s}
              className="rounded-full border border-border bg-secondary px-5 py-2 text-sm font-medium text-primary"
            >
              {s}
            </span>
          ))}
        </div>
      </section>

      {/* Statistik */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <div className="rounded-3xl bg-surface-soft p-8 md:p-12">
          <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-primary md:text-4xl">
            Tim multidisiplin yang bisa Anda percaya.
          </h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Psikolog, executive coach, dokter, dan pemimpin kesehatan — dalam satu praktik
            konsultasi terintegrasi.
          </p>
          <dl className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {STATS.map((stat) => (
              <div key={stat.label} className="rounded-2xl bg-background p-6 shadow-soft">
                <dt className="text-4xl font-extrabold text-gradient-brand">{stat.value}</dt>
                <dd className="mt-2 text-sm font-semibold text-primary">{stat.label}</dd>
                {stat.note ? (
                  <dd className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {stat.note}
                  </dd>
                ) : null}
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Dipercaya */}
      <section className="mx-auto max-w-7xl px-5 py-8">
        <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Dipercaya oleh Profesional dari Berbagai Institusi
        </h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {KEPERCAYAAN.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3"
            >
              <Icon className="h-4 w-4 shrink-0 text-primary/70" />
              <span className="text-xs font-medium leading-snug text-primary/80">{label}</span>
            </div>
          ))}
        </div>
      </section>



      {/* Alasan */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <h2 className="text-3xl font-bold tracking-tight text-primary md:text-4xl">
          Alasan organisasi memilih Talenta Mulia
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ALASAN.map(({ icon: Icon, title, text }) => (
            <article
              key={title}
              className="rounded-2xl border border-border bg-card p-6 transition-shadow hover:shadow-soft"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-secondary text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-base font-semibold text-primary">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Layanan */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <h2 className="text-3xl font-bold tracking-tight text-primary md:text-4xl">Layanan Kami</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {LAYANAN.map(({ icon: Icon, title, text, to }) => (
            <SiteLink
              key={title}
              to={to}
              className="group block rounded-2xl border border-border bg-card p-7 transition-all hover:-translate-y-1 hover:shadow-soft"
            >
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-gradient text-white">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-primary">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue">
                Selengkapnya <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </SiteLink>
          ))}
        </div>
      </section>

      {/* Kami Melayani */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <h2 className="text-3xl font-bold tracking-tight text-primary md:text-4xl">Kami Melayani</h2>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {[
            { title: "Organisasi", items: ORGANISASI, to: "/solusi-korporat", cta: "Lihat Solusi Korporat" },
            { title: "Individu & Keluarga", items: INDIVIDU, to: "/layanan-individu", cta: "Lihat Layanan Individu" },
          ].map((col) => (
            <div key={col.title} className="rounded-3xl border border-border bg-card p-8 md:p-10">
              <h3 className="text-2xl font-bold text-primary">{col.title}</h3>
              <ul className="mt-6 space-y-3">
                {col.items.map((item) => (
                  <li key={item} className="flex gap-3 text-sm text-muted-foreground">
                    <BadgeCheck className="mt-0.5 h-4.5 w-4.5 shrink-0 text-brand-blue" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                to={col.to}
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                {col.cta} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-col items-start gap-4 rounded-3xl border border-border bg-surface-soft p-8 md:flex-row md:items-center md:justify-between">
          <p className="text-lg font-semibold text-primary">
            Ingin berkonsultasi dari mana saja? Tersedia konsultasi psikolog online.
          </p>
          <Link
            to="/konsultasi-psikolog-online"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:border-brand-blue hover:text-brand-blue"
          >
            Konsultasi Psikolog Online <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Cara Kerja */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <h2 className="text-3xl font-bold tracking-tight text-primary md:text-4xl">Cara Kerja Kami</h2>
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <li key={step.no} className="rounded-2xl bg-surface-soft p-7">
              <span className="font-wordmark text-3xl text-gradient-brand">{step.no}</span>
              <h3 className="mt-3 text-base font-semibold text-primary">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Testimoni */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <h2 className="text-3xl font-bold tracking-tight text-primary md:text-4xl">
          Apa kata klien kami
        </h2>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {TESTIMONI.map((t) => (
            <figure key={t.name} className="rounded-2xl border border-border bg-card p-7">
              <Quote className="h-7 w-7 text-brand-blue" />
              <blockquote className="mt-4 text-sm leading-relaxed text-foreground/85">
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-6 text-sm">
                <span className="block font-semibold text-primary">{t.name}</span>
                <span className="block text-muted-foreground">{t.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <h2 className="text-3xl font-bold tracking-tight text-primary md:text-4xl">
          Pertanyaan yang sering diajukan
        </h2>
        <div className="mt-8 divide-y divide-border rounded-3xl border border-border bg-card">
          {FAQ.map((item) => (
            <details key={item.q} className="group px-7 py-5">
              <summary className="cursor-pointer list-none text-sm font-semibold text-primary marker:hidden">
                {item.q}
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
        <Link
          to="/faq"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-blue"
        >
          Lihat semua FAQ <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
          {/* Korporat */}
          <div className="rounded-3xl bg-primary px-8 py-12 text-primary-foreground md:px-12">
            <span className="inline-flex rounded-full border border-primary-foreground/25 px-4 py-1.5 text-xs font-semibold tracking-wide">
              Untuk Organisasi
            </span>
            <h2 className="mt-6 max-w-xl text-3xl font-bold tracking-tight md:text-4xl">
              Siap menguatkan tim & organisasi Anda?
            </h2>
            <p className="mt-4 max-w-lg text-sm text-primary-foreground/75">
              Diskusikan kebutuhan assessment, coaching, pelatihan, dan wellness karyawan bersama tim
              konsultan kami.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/kontak"
                className="inline-flex items-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                Minta Proposal Corporate <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/kontak"
                className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/35 px-6 py-3 text-sm font-semibold transition-colors hover:bg-primary-foreground/10"
              >
                Book Discovery Meeting
              </Link>
              <Link
                to="/kontak"
                className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-6 py-3 text-sm font-semibold transition-colors hover:bg-primary-foreground/20"
              >
                Download Company Profile <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Individu */}
          <div className="flex flex-col justify-between rounded-3xl border border-border bg-card px-8 py-12 shadow-soft md:px-10">
            <div>
              <span className="inline-flex rounded-full border border-border bg-secondary px-4 py-1.5 text-xs font-semibold tracking-wide text-primary">
                Untuk Individu & Keluarga
              </span>
              <h2 className="mt-6 text-2xl font-bold tracking-tight text-primary md:text-3xl">
                Butuh pendampingan personal?
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Konseling, tes minat bakat, parenting, hingga pendampingan remaja — tersedia daring
                maupun tatap muka di Sidoarjo.
              </p>
            </div>
            <Link
              to="/kontak"
              className="mt-8 inline-flex items-center gap-2 self-start rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Jadwalkan Konsultasi <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

    </>
  );
}
