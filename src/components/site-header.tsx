import { Link } from "@tanstack/react-router";
import { Music } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
      <Link to="/" className="flex items-center gap-2 font-display text-2xl font-extrabold text-primary">
        <Music className="size-6" aria-hidden /> Classico Quizz
      </Link>
      <nav className="flex gap-5 text-sm text-muted-foreground">
        <Link to="/" className="hover:text-foreground" activeProps={{ className: "text-foreground" }} activeOptions={{ exact: true }}>Niveaux</Link>
        <Link to="/classement" search={{ niveau: 1 }} className="hover:text-foreground" activeProps={{ className: "text-foreground" }}>Classement</Link>
      </nav>
    </header>
  );
}
