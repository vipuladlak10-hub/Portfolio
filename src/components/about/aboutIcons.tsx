import {
  Code2,
  Compass,
  Cpu,
  Database,
  GraduationCap,
  Layers,
  LayoutGrid,
  MapPin,
  Server,
  Sparkles,
  Terminal,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import type { AboutIconKey } from '@/types/portfolio';

const ICON_MAP: Record<AboutIconKey, LucideIcon> = {
  graduation: GraduationCap,
  'map-pin': MapPin,
  compass: Compass,
  code: Code2,
  server: Server,
  sparkles: Sparkles,
  layout: LayoutGrid,
  terminal: Terminal,
  cpu: Cpu,
  layers: Layers,
  workflow: Workflow,
  database: Database,
};

interface AboutIconProps {
  name: AboutIconKey;
  className?: string;
}

export function AboutIcon({ name, className = 'h-4 w-4' }: AboutIconProps) {
  const Icon = ICON_MAP[name];
  return <Icon className={className} aria-hidden="true" />;
}
