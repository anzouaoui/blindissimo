import { Link } from "@tanstack/react-router";
import { UserRound } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  const { user, username } = useAuth();
  return (
    <header className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 px-4 py-4 sm:flex sm:justify-between sm:gap-4 sm:px-6 sm:py-6">
      <Link to="/" className="flex min-w-0 items-center gap-2 font-display text-xl font-extrabold text-primary sm:text-2xl">
        <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-md border border-primary/40 bg-secondary font-sans text-lg font-black leading-none text-primary sm:size-9 sm:text-xl">B</span><span className="truncate">Blindissimo</span>
      </Link>
      <nav aria-label="Navigation principale" className="col-span-2 row-start-2 grid grid-cols-3 gap-2 border-b border-border pb-3 text-sm text-muted-foreground sm:flex sm:border-0 sm:pb-0">
        <Button asChild variant="ghost" className="h-11 sm:h-9"><Link to="/" activeProps={{ className: "bg-muted text-foreground" }} activeOptions={{ exact: true }}>Niveaux</Link></Button>
        <Button asChild variant="ghost" className="h-11 sm:h-9"><Link to="/classement" search={{ niveau: 1 }} activeProps={{ className: "bg-muted text-foreground" }}>Classement</Link></Button>
        <Button asChild variant="ghost" className="h-11 sm:h-9"><Link to="/match" activeProps={{ className: "bg-muted text-foreground" }}>Match</Link></Button>
      </nav>
      <div className="col-start-2 row-start-1 shrink-0">
        {user ? (
          <>
            <Button asChild variant="outline" className="h-11 w-11 p-0 sm:h-9 sm:w-auto sm:px-3"><Link to="/profil" aria-label="Mon profil" title={username ?? "Mon profil"} activeProps={{ className: "border-primary" }}>
              <UserRound className="size-4 shrink-0" aria-hidden />
              <span className="hidden max-w-32 truncate sm:block">{username ?? "Mon profil"}</span>
            </Link></Button>
          </>
        ) : (
          <Button asChild className="h-11 px-3 sm:h-9"><Link to="/connexion">Connexion</Link></Button>
        )}
      </div>
    </header>
  );
}
