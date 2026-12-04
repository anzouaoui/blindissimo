import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { parseStyle, styleSearch, styleInfo, styleLevelNames } from "@/lib/music-styles";
import { StyleSelector } from "@/components/style-selector";

export const Route = createFileRoute("/")({
  validateSearch: styleSearch,
  head: () => ({
    meta: [
      { title: "Blindissimo — Blind test classique, K-pop, génériques et chanson française" },
      { name: "description", content: "Jouez au blind test classique, K-pop, génériques et chanson française : dix niveaux de vingt extraits par catégorie." },
      { property: "og:title", content: "Blindissimo" },
      { property: "og:description", content: "Blind test classique, K-pop, génériques et chanson française : dix niveaux de vingt extraits par catégorie." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const style = parseStyle(Route.useSearch().style);
  const navigate = useNavigate();
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 pb-10 sm:px-6 sm:pb-20">
        <section className="py-6 text-center sm:py-12">
          <p className="text-sm uppercase tracking-[0.3em] text-primary">Blind test</p>
          <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight sm:text-5xl md:text-7xl">
            Blind<em className="text-primary">issimo</em>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground sm:mt-6 sm:text-lg">
            {styleInfo(style)?.prompt}
          </p>
        </section>
        <div className="mx-auto mb-6 max-w-lg"><StyleSelector value={style} onChange={(next) => navigate({ to: "/", search: { style: next } })} /></div>
        <h2 className="mb-4 font-display text-2xl font-bold">{styleInfo(style)?.label}</h2>
        <ol className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {styleLevelNames(style).map((name, i) => (
            <li key={name}>
              <Link
                to="/jouer/$level"
                params={{ level: String(i + 1) }}
                search={{ style }}
                className="group flex h-full min-w-0 flex-col rounded-lg border border-border bg-card/70 p-4 transition motion-safe:hover:-translate-y-1 hover:border-primary sm:p-5"
              >
                <span className="font-display text-4xl font-extrabold text-primary">{i + 1}</span>
                <span className="mt-2 font-medium">{name}</span>
                <span className="mt-1 text-sm text-muted-foreground">20 extraits</span>
                <span className="mt-1 flex gap-0.5" aria-label={`Difficulté ${i + 1} sur 10`}>
                  {Array.from({ length: 10 }, (_, k) => (
                    <span key={k} className={`h-1 flex-1 rounded-full ${k <= i ? "bg-primary" : "bg-muted"}`} />
                  ))}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </main>
    </div>
  );
}
