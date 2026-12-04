import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { LEVEL_NAMES } from "@/lib/pieces";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Classico Quizz — Blind test de musique classique" },
      { name: "description", content: "Écoutez un extrait et trouvez le compositeur parmi 4 propositions. 10 niveaux, du très simple à l'expert." },
      { property: "og:title", content: "Classico Quizz" },
      { property: "og:description", content: "Le blind test de musique classique : 10 niveaux, 200 morceaux." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 pb-10 sm:px-6 sm:pb-20">
        <section className="py-6 text-center sm:py-12">
          <p className="text-sm uppercase tracking-[0.3em] text-primary">Blind test</p>
          <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight sm:text-5xl md:text-7xl">
            Qui a composé <em className="text-primary">ce chef-d'œuvre</em> ?
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground sm:mt-6 sm:text-lg">
            Écoutez l'extrait, choisissez le compositeur parmi quatre. 20 morceaux par niveau, du très simple à l'expert.
          </p>
        </section>
        <ol className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {LEVEL_NAMES.map((name, i) => (
            <li key={name}>
              <Link
                to="/jouer/$level"
                params={{ level: String(i + 1) }}
                className="group flex h-full min-w-0 flex-col rounded-lg border border-border bg-card/70 p-4 transition motion-safe:hover:-translate-y-1 hover:border-primary sm:p-5"
              >
                <span className="font-display text-4xl font-extrabold text-primary">{i + 1}</span>
                <span className="mt-2 font-medium">{name}</span>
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
