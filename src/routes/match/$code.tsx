import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Copy, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { ExcerptPlayer } from "@/components/excerpt-player";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { buildMatchQuestions, type MatchQuestion, type MatchStyle } from "@/lib/game";
import { MUSIC_STYLES, parseStyle, styleInfo } from "@/lib/music-styles";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/match/$code")({
  head: () => ({ meta: [
    { title: "Salon multijoueur — Blindissimo" },
    { name: "description", content: "Salon de blind test multijoueur jusqu'à 8 participants." },
    { property: "og:title", content: "Salon multijoueur — Blindissimo" },
    { property: "og:description", content: "Rejoignez ce salon de blind test multijoueur." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: MatchPage,
});

type Player = { user_id: string; username: string; score: number; answers: Record<string, string>; finished_at: string | null; ready: boolean };

function MatchPage() {
  const { code } = Route.useParams();
  const { user, ready } = useAuth();
  const qc = useQueryClient();
  const join = useQuery({
    queryKey: ["match-join", code, user?.id],
    enabled: !!user,
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("join_match", { _code: code });
      if (error) throw error;
      return data;
    },
  });
  const matchId = join.data;
  const match = useQuery({
    queryKey: ["match", matchId],
    enabled: !!matchId,
    refetchInterval: (q) => (q.state.data?.match.status === "finished" ? (q.state.data.match.next_code ? false : 3000) : 1500),
    queryFn: async () => {
      const [m, p] = await Promise.all([
        supabase.from("matches").select("*").eq("id", matchId!).single(),
        supabase.from("match_players").select("user_id, username, score, answers, finished_at, ready").eq("match_id", matchId!).order("joined_at"),
      ]);
      if (m.error) throw m.error;
      if (p.error) throw p.error;
      return { match: m.data, players: (p.data ?? []) as unknown as Player[] };
    },
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["match", matchId] });

  let body: React.ReactNode;
  if (!ready) body = null;
  else if (!user) body = <p className="text-muted-foreground"><Link to="/connexion" className="text-primary underline">Connectez-vous</Link> pour rejoindre ce match.</p>;
  else if (join.error) body = <p className="text-muted-foreground">{(join.error as Error).message.includes("complet") ? "Ce match est complet (8 joueurs)." : (join.error as Error).message.includes("commencé") ? "Ce match a déjà commencé." : "Match introuvable."} <Link to="/match" className="text-primary underline">Retour</Link></p>;
  else if (!match.data) body = <Loader2 className="mx-auto animate-spin" />;
  else {
    const { match: m, players } = match.data;
    const me = players.find((p) => p.user_id === user.id);
    const questions = m.questions as unknown as MatchQuestion[];
    const isHost = m.host_id === user.id;
    if (m.status === "lobby") body = <Lobby code={m.code} players={players} isHost={isHost} isPublic={m.is_public} matchId={m.id} onChange={refresh} />;
    else if (m.status === "finished" || (m.mode === "async" && me?.finished_at)) body = <Ranking players={players} finished={m.status === "finished"} matchId={m.id} style={m.style as MatchStyle} nextCode={m.next_code} />;
    else {
      const index = m.mode === "live" ? m.current_index : Object.keys(me?.answers ?? {}).length;
      body = <Round key={index} matchId={m.id} live={m.mode === "live"} isHost={isHost} index={index} q={questions[index]!} myAnswer={me?.answers[String(index)]} answered={players.filter((p) => p.answers[String(index)] !== undefined).length} total={players.length} score={me?.score ?? 0} onChange={refresh} />;
    }
  }
  const label = match.data ? (match.data.match.style === "random" ? "Aléatoire" : styleInfo(parseStyle(match.data.match.style))?.label) : "";
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 pb-10 sm:px-6">
        <Link to="/match" className="mb-3 inline-flex min-h-11 items-center text-sm text-primary">← Matchs</Link>
        <h1 className="mb-5 font-display text-2xl font-extrabold sm:text-3xl">{match.data?.match.name ? <span className="block break-words">{match.data.match.name}</span> : "Match"} <span className="text-primary">{code}</span>{label && <span className="block text-base font-normal text-muted-foreground">{label} · {match.data?.match.mode === "live" ? "En direct" : "Chacun à son rythme"} · {match.data?.match.is_public ? "Salon public" : "Salon privé"}</span>}</h1>
        {body}
      </main>
    </div>
  );
}

function Lobby({ code, players, isHost, isPublic, matchId, onChange }: { code: string; players: Player[]; isHost: boolean; isPublic: boolean; matchId: string; onChange: () => void }) {
  const start = useMutation({
    mutationFn: async () => { const { error } = await supabase.rpc("start_match", { _match: matchId }); if (error) throw error; },
    onSuccess: onChange, onError: () => toast.error("Le match n'a pas pu démarrer."),
  });
  const waiting = players.filter((p) => !p.ready).length;
  const copy = (text: string, label: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => toast.success(`${label} copié`)).catch(() => toast.message(text));
    } else {
      toast.message(text);
    }
  };
  return (
    <div className="grid gap-4 rounded-lg border border-border bg-card/70 p-4 sm:p-6">
      <p className="text-muted-foreground">{isPublic ? "Ce salon est visible par tous les joueurs connectés. Vous pouvez aussi partager son code" : "Partagez le code"} <strong className="text-primary">{code}</strong> ou son lien.</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <Button variant="outline" className="h-11" onClick={() => copy(code, "Code")}><Copy className="size-4" /> Copier le code</Button>
        <Button variant="outline" className="h-11" onClick={() => copy(window.location.href, "Lien")}><Copy className="size-4" /> Copier le lien</Button>
      </div>
      <div>
        <p className="mb-2 text-sm text-muted-foreground">Joueurs ({players.length} / 8)</p>
        <ul className="grid grid-cols-2 gap-2">{players.map((p) => <li key={p.user_id} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-md px-3 py-2 ${p.ready ? "bg-secondary" : "border border-dashed border-border text-muted-foreground"}`}><span className="truncate">{p.username}</span><span className={`text-xs ${p.ready ? "text-success" : ""}`}>{p.ready ? "Prêt" : "En attente…"}</span></li>)}</ul>
      </div>
      {isHost ? <>
        {waiting > 0 && <p className="text-center text-sm text-muted-foreground">Encore {waiting} joueur{waiting > 1 ? "s" : ""} à attendre.</p>}
        <Button className="h-12" onClick={() => start.mutate()} disabled={start.isPending || waiting > 0}>{waiting > 0 ? "En attente des joueurs" : "Tout le monde est prêt : lancer"}</Button>
      </>
        : <p className="text-center text-sm text-muted-foreground">En attente du lancement par l'organisateur…</p>}
    </div>
  );
}

function Round({ matchId, live, isHost, index, q, myAnswer, answered, total, score, onChange }: { matchId: string; live: boolean; isHost: boolean; index: number; q: MatchQuestion; myAnswer?: string | undefined; answered: number; total: number; score: number; onChange: () => void }) {
  const [picked, setPicked] = useState<string | null>(myAnswer ?? null);
  const answer = useMutation({
    mutationFn: async (c: string) => { const { error } = await supabase.rpc("submit_answer", { _match: matchId, _index: index, _choice: c }); if (error) throw error; },
    onSuccess: onChange, onError: () => { setPicked(null); toast.error("Réponse non enregistrée."); },
  });
  const next = useMutation({
    mutationFn: async () => { const { error } = await supabase.rpc("next_question", { _match: matchId }); if (error) throw error; },
    onSuccess: onChange,
  });
  const everyone = answered >= total;
  // En direct, l'organisateur passe automatiquement à la suite quand tout le monde a répondu.
  useEffect(() => {
    if (!live || !isHost || !everyone) return;
    const t = setTimeout(() => next.mutate(), 3000);
    return () => clearTimeout(t);
  }, [live, isHost, everyone]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-sm text-muted-foreground">
        <span>Extrait {index + 1} / 20 · Niveau {q.level}</span>
        <span>Score : <strong className="text-primary">{score}</strong></span>
      </div>
      <p className="mb-4 text-center text-sm text-muted-foreground">{styleInfo(q.style)?.label} — {styleInfo(q.style)?.prompt}</p>
      <ExcerptPlayer piece={q} />
      <div className="mt-5 grid gap-2 sm:grid-cols-2 sm:gap-3">
        {q.choices.map((c) => {
          const state = picked ? (c === q.composer ? "border-success bg-success/20" : c === picked ? "border-destructive bg-destructive/20" : "opacity-60") : "hover:border-primary";
          return <Button key={c} variant="outline" disabled={!!picked} onClick={() => { setPicked(c); answer.mutate(c); }}
            className={`h-auto min-h-12 min-w-0 justify-start whitespace-normal rounded-lg border border-border bg-card px-4 py-3 text-left font-display text-lg leading-snug disabled:opacity-100 ${state}`}>{c}</Button>;
        })}
      </div>
      {picked && (
        <div className="mt-4 flex flex-col items-center gap-3 text-center" aria-live="polite">
          <p className="text-muted-foreground">{picked === q.composer ? "Bravo !" : "Raté…"} C'était <em className="text-foreground">{q.title}</em> — <strong className="text-primary">{q.composer}</strong>.</p>
          {live ? (
            <>
              <p className="text-sm text-muted-foreground">{answered} / {total} ont répondu</p>
              {isHost && <Button className="h-12 w-full sm:w-auto" onClick={() => next.mutate()} disabled={next.isPending}>{index < 19 ? "Extrait suivant" : "Voir le classement"}</Button>}
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}

function Ranking({ players, finished, matchId, style, nextCode }: { players: Player[]; finished: boolean; matchId: string; style: MatchStyle; nextCode: string | null }) {
  const navigate = useNavigate();
  const rematch = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("rematch", { _match: matchId, _questions: buildMatchQuestions(style, MUSIC_STYLES.map((s) => s.id)) });
      if (error) throw error;
      return data;
    },
    onSuccess: (c) => navigate({ to: "/match/$code", params: { code: c } }),
    onError: () => toast.error("La revanche n'a pas pu être lancée."),
  });
  const sorted = [...players].sort((a, b) => b.score - a.score);
  const waiting = players.filter((p) => !p.finished_at).length;
  return (
    <div className="rounded-lg border border-border bg-card/70 p-4 sm:p-6">
      <h2 className="mb-1 font-display text-2xl font-bold">{finished ? "Classement final" : "Classement provisoire"}</h2>
      {!finished && <p className="mb-3 text-sm text-muted-foreground">Vous avez terminé. Encore {waiting} joueur{waiting > 1 ? "s" : ""} en cours…</p>}
      <ol className="mt-3 grid gap-2">
        {sorted.map((p, i) => (
          <li key={p.user_id} className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-2 rounded-md bg-secondary px-3 py-2">
            <span className="font-display text-lg font-bold text-primary">{i + 1}</span>
            <span className="truncate">{p.username}{!p.finished_at && !finished ? " (en cours)" : ""}</span>
            <strong>{p.score} / 20</strong>
          </li>
        ))}
      </ol>
      {finished && (nextCode
        ? <Button asChild className="mt-5 h-12 w-full"><Link to="/match/$code" params={{ code: nextCode }}>Rejoindre la revanche</Link></Button>
        : <Button className="mt-5 h-12 w-full" onClick={() => rematch.mutate()} disabled={rematch.isPending}>Rejouer avec les mêmes joueurs</Button>)}
      <Button asChild variant="outline" className="mt-2 h-12 w-full"><Link to="/match">Nouveau match</Link></Button>
    </div>
  );
}
