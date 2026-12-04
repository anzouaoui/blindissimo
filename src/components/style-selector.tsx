import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MUSIC_STYLES, parseStyle, type MusicStyle } from "@/lib/music-styles";

export function StyleSelector({ value, onChange }: { value: MusicStyle; onChange: (style: MusicStyle) => void }) {
  return <Tabs value={value} onValueChange={(next) => onChange(parseStyle(next))}>
    <TabsList aria-label="Style musical" className="grid h-auto w-full grid-cols-2 gap-1 sm:grid-cols-4">
      {MUSIC_STYLES.map((s) => <TabsTrigger key={s.id} value={s.id} className="min-h-11 min-w-0 whitespace-normal px-1 text-center leading-snug">{s.shortLabel}</TabsTrigger>)}
    </TabsList>
  </Tabs>;
}