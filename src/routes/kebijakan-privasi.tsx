import { PageH1Text } from "@/components/site/PageH1Text";
import { PRIVACY_POLICY_SECTIONS } from "@/data/policies";
import { withPageSeo } from "@/lib/page-seo";
import { canonicalLink, ogUrl } from "@/lib/seo";
import { breadcrumbSchema, jsonLd } from "@/lib/structured-data";
import { createFileRoute, Link } from "@tanstack/react-router";

const TITLE = "Kebijakan Privasi | Talenta Mulia";
const DESC =
  "Kebijakan privasi Talenta Mulia: data pemesan dan peserta yang dikumpulkan, tujuan pemrosesan, kerahasiaan hasil layanan sesuai Kode Etik Psikologi Indonesia, pihak ketiga, dan hak Anda menurut UU PDP.";

export const Route = createFileRoute("/kebijakan-privasi")({
  head: () =>
    withPageSeo("/kebijakan-privasi", {
      meta: [
        { title: TITLE },
        { name: "description", content: DESC },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESC },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ogUrl("/kebijakan-privasi"),
      ],
      links: [canonicalLink("/kebijakan-privasi")],
      scripts: [
        jsonLd(breadcrumbSchema([{ name: "Kebijakan Privasi", path: "/kebijakan-privasi" }])),
      ],
    }),
  component: Page,
});

function Page() {
  return (
    <section className="mx-auto max-w-3xl px-5 py-20 md:py-28">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link to="/" className="hover:text-brand-blue">
          Beranda
        </Link>
        <span className="mx-2">&gt;</span>
        <span className="text-primary">Kebijakan Privasi</span>
      </nav>

      <h1 className="mt-6 font-heading text-3xl font-bold text-primary md:text-4xl">
        <PageH1Text>Kebijakan Privasi Talenta Mulia</PageH1Text>
      </h1>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        PT Talenta Mulia Indonesia menghormati privasi setiap klien individu maupun organisasi.
        Halaman ini menjelaskan data apa yang kami kumpulkan, bagaimana kami menggunakannya, dan
        hak Anda atas data tersebut.
      </p>

      <div className="mt-10 space-y-8">
        {PRIVACY_POLICY_SECTIONS.map((s) => (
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
        Pertanyaan tentang kebijakan ini?{" "}
        <Link to="/kontak" className="font-medium text-brand-blue hover:underline">
          Hubungi kami
        </Link>
        . Lihat juga{" "}
        <Link to="/kebijakan-layanan" className="font-medium text-brand-blue hover:underline">
          Kebijakan Layanan
        </Link>
        .
      </p>
    </section>
  );
}
