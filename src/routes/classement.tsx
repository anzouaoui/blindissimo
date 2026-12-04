import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { supabase } from "@/integrations/supabase/client";
import { LEVEL_NAMES } from "@/lib/pieces";

type Row = { player_name: string; score: number; created_at: string };

const boardQuery = (level: number) =>
  queryOptions({
    queryKey: ["scores", level],
    queryFn: async (): Promise<Row[]> => {
      const { data, error } = await supabase
        .from("scores").select("player_name, score, created_at")
        .eq("level", level).order("score", { ascending: false }).order("created_at").limit(1000);
      if (error) throw error;
      // best score per player
      const seen = new Set<string>();
      return (data ?? []).filter((r) => { const k = r.player_name.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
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
  const [me, setMe] = useState("");
  useEffect(() => { setMe((localStorage.getItem("classico-name") ?? "").toLowerCase()); }, []);
  const myRank = me ? data.findIndex((r) => r.player_name.toLowerCase() === me) : -1;

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 pb-20">
        <h1 className="text-center font-display text-5xl font-extrabold">Classement</h1>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {LEVEL_NAMES.map((n, i) => (
            <Link key={n} to="/classement" search={{ niveau: i + 1 }}
              className={`rounded-full border px-3 py-1 text-sm ${niveau === i + 1 ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground"}`}>
              {i + 1}
            </Link>
          ))}
        </div>
        <p className="mt-4 text-center text-muted-foreground">Niveau {niveau} · {LEVEL_NAMES[niveau - 1]}</p>
        {myRank >= 0 && (
          <p className="mt-4 rounded-lg border border-primary bg-primary/10 p-4 text-center">
            Vous êtes <strong className="text-primary">{myRank + 1}<sup>{myRank === 0 ? "er" : "e"}</sup></strong> sur {data.length} joueurs
          </p>
        )}
        {data.length === 0 ? (
          <p className="mt-10 text-center text-muted-foreground">
            Aucun score pour l'instant. <Link to="/jouer/$level" params={{ level: String(niveau) }} className="text-primary underline">Soyez le premier !</Link>
          </p>
        ) : (
          <ol className="mt-6 divide-y divide-border rounded-xl border border-border bg-card/70">
            {data.slice(0, 50).map((r, i) => (
              <li key={r.player_name + i} className={`grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center px-5 py-3 ${i === myRank ? "bg-primary/10" : ""}`}>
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
