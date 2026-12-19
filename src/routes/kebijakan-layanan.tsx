import { PageH1Text } from "@/components/site/PageH1Text";
import { SERVICE_POLICY_SECTIONS } from "@/data/policies";
import { withPageSeo } from "@/lib/page-seo";
import { canonicalLink, ogUrl } from "@/lib/seo";
import { breadcrumbSchema, jsonLd } from "@/lib/structured-data";
import { createFileRoute, Link } from "@tanstack/react-router";

const TITLE = "Kebijakan Layanan | Talenta Mulia";
const DESC =
  "Aturan jadwal, reschedule, pembatalan, dan refund layanan Talenta Mulia: batas 24 jam sebelum sesi, besaran refund, sesi online Zoom/Google Meet, dan proses refund maksimal 14 hari kerja.";

export const Route = createFileRoute("/kebijakan-layanan")({
  head: () =>
    withPageSeo("/kebijakan-layanan", {
      meta: [
        { title: TITLE },
        { name: "description", content: DESC },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESC },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ogUrl("/kebijakan-layanan"),
      ],
      links: [canonicalLink("/kebijakan-layanan")],
      scripts: [jsonLd(breadcrumbSchema([{ name: "Kebijakan Layanan", path: "/kebijakan-layanan" }]))],
    }),
  component: KebijakanLayananPage,
});

function KebijakanLayananPage() {
  return (
    <section className="mx-auto max-w-3xl px-5 py-20 md:py-28">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link to="/" className="hover:text-brand-blue">Beranda</Link>
        <span className="mx-2">&gt;</span>
        <span className="text-primary">Kebijakan Layanan</span>
      </nav>

      <h1 className="mt-6 font-heading text-3xl font-bold text-primary md:text-4xl">
        <PageH1Text>Kebijakan Layanan Talenta Mulia</PageH1Text>
      </h1>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        Kebijakan ini berlaku untuk pemesanan dan pelaksanaan layanan Talenta Mulia: penjadwalan,
        perubahan jadwal, pembatalan, refund, dan pelaksanaan sesi.
      </p>

      <div className="mt-10 space-y-8">
        {SERVICE_POLICY_SECTIONS.map((s) => (
          <div key={s.heading}>
            <h2 className="font-heading text-lg font-semibold text-primary">{s.heading}</h2>
            {s.paragraphs.map((p) => (
              <p key={p} className="mt-2 leading-relaxed text-muted-foreground">
                {p}
              </p>
            ))}
            {s.points ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground">
                {s.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}
      </div>

      <p className="mt-12 text-sm text-muted-foreground">
        Pertanyaan tentang pemesanan?{" "}
        <Link to="/kontak" className="font-medium text-brand-blue hover:underline">
          Hubungi kami
        </Link>
        . Lihat juga{" "}
        <Link to="/kebijakan-privasi" className="font-medium text-brand-blue hover:underline">
          Kebijakan Privasi
        </Link>
        {" "}dan{" "}
        <Link to="/syarat-ketentuan" className="font-medium text-brand-blue hover:underline">
          Syarat &amp; Ketentuan
        </Link>
        .
      </p>
    </section>
  );
}
