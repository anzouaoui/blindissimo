import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { SiteHeader } from "@/components/site-header";
import { supabase } from "@/integrations/supabase/client";
import { LEVEL_NAMES } from "@/lib/pieces";
import { Button } from "@/components/ui/button";

type Row = { player_name: string; score: number; is_me: boolean };

const boardQuery = (level: number) =>
  queryOptions({
    queryKey: ["scores", level],
    queryFn: async (): Promise<Row[]> => {
      const { data, error } = await supabase.rpc("leaderboard", { _level: level });
      if (error) throw error;
      return data ?? [];
    },
  });

export const Route = createFileRoute("/classement")({
  validateSearch: (s: Record<string, unknown>) => {
    const n = Number(s["niveau"]);
    return { niveau: Number.isInteger(n) && n >= 1 && n <= 10 ? n : 1 };
  },
  loaderDeps: ({ search }) => ({ niveau: search.niveau }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(boardQuery(deps.niveau)),
  head: () => ({
    meta: [
      { title: "Classement — Classico Quizz" },
      { name: "description", content: "Le classement des meilleurs mélomanes, niveau par niveau." },
      { property: "og:title", content: "Classement — Classico Quizz" },
      { property: "og:description", content: "Le classement des meilleurs mélomanes, niveau par niveau." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Board,
  errorComponent: () => <div className="p-10 text-center">Le classement n'a pas pu se charger.</div>,
  notFoundComponent: () => <div className="p-10 text-center">Introuvable.</div>,
});

function Board() {
  const { niveau } = Route.useSearch();
  const { data } = useSuspenseQuery(boardQuery(niveau));
  const { user } = useAuth();
  const { data: mine } = useQuery({ ...boardQuery(niveau), queryKey: ["scores", niveau, user?.id ?? "anon"], enabled: !!user });
  const rows = mine ?? data;
  const myRank = rows.findIndex((r) => r.is_me);

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 pb-10 sm:px-6 sm:pb-20">
        <h1 className="text-center font-display text-3xl font-extrabold sm:text-5xl">Classement</h1>
        <div className="mt-5 grid grid-cols-5 justify-center gap-2 sm:mt-8 sm:flex">
          {LEVEL_NAMES.map((n, i) => (
            <Button asChild key={n} variant={niveau === i + 1 ? "default" : "outline"} className="h-11 min-w-0 px-0 sm:w-11"><Link to="/classement" search={{ niveau: i + 1 }} aria-label={`Niveau ${i + 1} : ${n}`} aria-current={niveau === i + 1 ? "page" : undefined}>
              {i + 1}
            </Link></Button>
          ))}
        </div>
        <p className="mt-4 text-center text-muted-foreground">Niveau {niveau} · {LEVEL_NAMES[niveau - 1]}</p>
        {myRank >= 0 && (
          <p className="mt-4 rounded-lg border border-primary bg-primary/10 p-4 text-center">
            Vous êtes <strong className="text-primary">{myRank + 1}<sup>{myRank === 0 ? "er" : "e"}</sup></strong> sur {rows.length} joueurs
          </p>
        )}
        {rows.length === 0 ? (
          <p className="mt-10 text-center text-muted-foreground">
            Aucun score pour l'instant. <Link to="/jouer/$level" params={{ level: String(niveau) }} className="text-primary underline">Soyez le premier !</Link>
          </p>
        ) : (
          <ol className="mt-6 divide-y divide-border rounded-xl border border-border bg-card/70">
            {rows.slice(0, 50).map((r, i) => (
              <li key={r.player_name + i} className={`grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-2 px-3 py-3 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:px-5 ${i === myRank ? "bg-primary/10" : ""}`}>
                <span className="font-display text-xl text-primary">{i + 1}</span>
                <span className="truncate">{r.player_name}</span>
                <span className="font-semibold">{r.score} / 20</span>
              </li>
            ))}
          </ol>
        )}
      </main>
    </div>
  );
}
