import { CloudLightning, Crosshair, Feather, Flame, HeartCrack, Mountain, Signpost, Sunrise, Waves, Wind } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { MoodId } from "@/types/gita";

const ICONS: Record<MoodId, LucideIcon> = {
  stress: Wind,
  gussa: Flame,
  darr: CloudLightning,
  dukh: HeartCrack,
  motivation: Sunrise,
  confusion: Signpost,
  focus: Crosshair,
  failure: Mountain,
  overthinking: Waves,
  shanti: Feather,
};

export function MoodIcon({ mood, size = 20, className = "" }: { mood: MoodId; size?: number; className?: string }) {
  const Icon = ICONS[mood];
  return <Icon size={size} strokeWidth={1.7} className={className} aria-hidden />;
}
