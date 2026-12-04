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
      <main className="mx-auto max-w-5xl px-6 pb-20">
        <section className="py-12 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-primary">Blind test</p>
          <h1 className="mt-4 font-display text-5xl font-extrabold leading-tight md:text-7xl">
            Qui a composé <em className="text-primary">ce chef-d'œuvre</em> ?
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
            Écoutez l'extrait, choisissez le compositeur parmi quatre. 20 morceaux par niveau, du très simple à l'expert.
          </p>
        </section>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {LEVEL_NAMES.map((name, i) => (
            <li key={name}>
              <Link
                to="/jouer/$level"
                params={{ level: String(i + 1) }}
                className="group flex h-full flex-col rounded-lg border border-border bg-card/70 p-5 transition hover:-translate-y-1 hover:border-primary"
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
