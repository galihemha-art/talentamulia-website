import { PageH1Text } from "@/components/site/PageH1Text";
import { withPageSeo } from "@/lib/page-seo";
import { canonicalLink, ogUrl } from "@/lib/seo";
import { breadcrumbSchema, jsonLd } from "@/lib/structured-data";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/kebijakan-layanan")({
  head: () =>
    withPageSeo("/kebijakan-layanan", {
      meta: [
        { title: "Kebijakan Layanan | PT Talenta Mulia Indonesia" },
        {
          name: "description",
          content: "Kebijakan pemesanan, pembayaran, penjadwalan, dan pelaksanaan layanan PT Talenta Mulia Indonesia.",
        },
        { property: "og:title", content: "Kebijakan Layanan | PT Talenta Mulia Indonesia" },
        {
          property: "og:description",
          content: "Kebijakan pemesanan, pembayaran, penjadwalan, dan pelaksanaan layanan PT Talenta Mulia Indonesia.",
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "robots", content: "noindex, follow" },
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
        [ISI: teks Kebijakan Layanan dari pemilik; lampiran brief berhenti sebelum bagian ini.]
      </p>
      <p className="mt-12 text-sm text-muted-foreground">
        Sementara itu, Anda dapat membaca{" "}
        <Link to="/syarat-ketentuan" className="font-medium text-brand-blue hover:underline">Syarat &amp; Ketentuan</Link>
        {" "}atau{" "}
        <Link to="/kontak" className="font-medium text-brand-blue hover:underline">menghubungi kami</Link>.
      </p>
    </section>
  );
}
