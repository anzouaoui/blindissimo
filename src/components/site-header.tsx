import { Link } from "@tanstack/react-router";
import { Music } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export function SiteHeader() {
  const { user, username } = useAuth();
  return (
    <header className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-6">
      <Link to="/" className="flex shrink-0 items-center gap-2 font-display text-2xl font-extrabold text-primary">
        <Music className="size-6" aria-hidden /> Classico Quizz
      </Link>
      <nav className="flex items-center gap-5 text-sm text-muted-foreground">
        <Link to="/" className="hover:text-foreground" activeProps={{ className: "text-foreground" }} activeOptions={{ exact: true }}>Niveaux</Link>
        <Link to="/classement" search={{ niveau: 1 }} className="hover:text-foreground" activeProps={{ className: "text-foreground" }}>Classement</Link>
        {user ? (
          <>
            <span className="hidden text-foreground sm:inline">{username}</span>
            <button className="hover:text-foreground" onClick={() => supabase.auth.signOut()}>Déconnexion</button>
          </>
        ) : (
          <Link to="/connexion" className="rounded-md bg-primary px-3 py-1.5 font-medium text-primary-foreground">Connexion</Link>
        )}
      </nav>
    </header>
  );
}
