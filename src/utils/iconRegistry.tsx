import React from 'react';
import {
  Activity,
  BarChart3,
  Bug,
  CheckCircle2,
  Cloud,
  Code2,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  Globe,
  HardDrive,
  Laptop,
  Layers,
  LineChart,
  MonitorCog,
  Network,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Workflow,
  Wrench,
} from 'lucide-react';
import type { AccentColor } from '../types/portfolio';

export interface IconOption {
  name: string;
  label: string;
  component: React.ComponentType<{ className?: string }>;
}

export const ICON_OPTIONS: IconOption[] = [
  { name: 'code-2', label: 'Code', component: Code2 },
  { name: 'terminal', label: 'Terminal', component: Terminal },
  { name: 'globe', label: 'Web Globe', component: Globe },
  { name: 'laptop', label: 'Laptop', component: Laptop },
  { name: 'layers', label: 'Layers', component: Layers },
  { name: 'database', label: 'Database', component: Database },
  { name: 'server', label: 'Server', component: Server },
  { name: 'network', label: 'Network', component: Network },
  { name: 'monitor-cog', label: 'IT Support', component: MonitorCog },
  { name: 'wrench', label: 'Maintenance', component: Wrench },
  { name: 'hard-drive', label: 'Hardware', component: HardDrive },
  { name: 'cpu', label: 'System CPU', component: Cpu },
  { name: 'bar-chart-3', label: 'Data Chart', component: BarChart3 },
  { name: 'line-chart', label: 'Analytics', component: LineChart },
  { name: 'activity', label: 'Telemetry', component: Activity },
  { name: 'shield-check', label: 'QA Shield', component: ShieldCheck },
  { name: 'bug', label: 'QA Bug', component: Bug },
  { name: 'check-circle-2', label: 'Verified', component: CheckCircle2 },
  { name: 'git-branch', label: 'Git / CI', component: GitBranch },
  { name: 'workflow', label: 'Workflow', component: Workflow },
  { name: 'cloud', label: 'Cloud', component: Cloud },
  { name: 'file-code-2', label: 'Script', component: FileCode2 },
  { name: 'sparkles', label: 'AI / Craft', component: Sparkles },
];

export function renderDynamicIcon(iconName: string, className = 'w-5 h-5'): React.ReactNode {
  const found = ICON_OPTIONS.find((item) => item.name === iconName);
  const IconComponent = found ? found.component : Code2;
  return <IconComponent className={className} />;
}

export const ACCENT_STYLE_MAP: Record<
  AccentColor,
  {
    badge: string;
    iconBg: string;
    borderHover: string;
    glow: string;
    dot: string;
  }
> = {
  emerald: {
    badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
    iconBg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    borderHover: 'hover:border-emerald-500/40',
    glow: 'from-emerald-500/15 via-transparent to-transparent',
    dot: 'bg-emerald-400',
  },
  sky: {
    badge: 'bg-sky-500/10 text-sky-300 border-sky-500/25',
    iconBg: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    borderHover: 'hover:border-sky-500/40',
    glow: 'from-sky-500/15 via-transparent to-transparent',
    dot: 'bg-sky-400',
  },
  indigo: {
    badge: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/25',
    iconBg: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
    borderHover: 'hover:border-indigo-500/40',
    glow: 'from-indigo-500/15 via-transparent to-transparent',
    dot: 'bg-indigo-400',
  },
  amber: {
    badge: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
    iconBg: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    borderHover: 'hover:border-amber-500/40',
    glow: 'from-amber-500/15 via-transparent to-transparent',
    dot: 'bg-amber-400',
  },
  violet: {
    badge: 'bg-violet-500/10 text-violet-300 border-violet-500/25',
    iconBg: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
    borderHover: 'hover:border-violet-500/40',
    glow: 'from-violet-500/15 via-transparent to-transparent',
    dot: 'bg-violet-400',
  },
  cyan: {
    badge: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/25',
    iconBg: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
    borderHover: 'hover:border-cyan-500/40',
    glow: 'from-cyan-500/15 via-transparent to-transparent',
    dot: 'bg-cyan-400',
  },
};
