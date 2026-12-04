import { useEffect, useRef, useState } from "react";
import { Pause, Play, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { findPreview } from "@/lib/preview";

export function ExcerptPlayer({ piece }: { piece: { query: string; dz?: number; strict?: boolean } }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [url, setUrl] = useState<string | null | undefined>(undefined);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let alive = true;
    findPreview(piece).then((u) => alive && setUrl(u)).catch(() => alive && setUrl(null));
    return () => { alive = false; };
  }, [piece]);

  // L'extrait démarre dès qu'il est chargé. Si le navigateur bloque la lecture
  // automatique, le bouton reste disponible.
  useEffect(() => {
    if (!url) return;
    audio.current?.play().catch(() => {});
  }, [url]);

  return (
    <div className="flex min-h-32 flex-col items-center justify-center gap-4 rounded-lg border border-border bg-card/70 p-4 text-center sm:min-h-48 sm:p-8">
      {url === undefined ? (
        <Loader2 className="size-16 animate-spin text-primary" aria-label="Chargement de l'extrait" />
      ) : url === null ? (
        <p className="text-muted-foreground">Extrait indisponible pour ce morceau — tentez votre chance !</p>
      ) : (
        <>
          <audio
            ref={audio}
            src={url}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 30))}
          />
          <Button
            onClick={() => { if (playing) audio.current?.pause(); else audio.current?.play().catch(() => toast.error("Impossible de lancer l'extrait.")); }}
            className="size-16 shrink-0 rounded-full p-0 motion-safe:transition-transform motion-safe:hover:scale-105 sm:size-24 [&_svg]:size-7 sm:[&_svg]:size-10"
            aria-label={playing ? "Pause" : "Écouter l'extrait"}
          >
            {playing ? <Pause className="size-10" /> : <Play className="ml-1 size-10" />}
          </Button>
          <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-primary transition-all" style={{ width: `${progress * 100}%` }} />
          </div>
        </>
      )}
    </div>
  );
}

