'use client';

import type { PanelDefinition } from '@/lib/types';

export default function PanelCard({
  panel,
  timeline,
  compact
}: {
  panel: PanelDefinition;
  timeline: number;
  compact?: boolean;
}) {
  return (
    <div
      className={`glass-card rounded-2xl p-3 text-slate-100 shadow-glass ${
        compact ? 'w-full' : 'min-w-[160px]'
      }`}
    >
      <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-slate-300">
        <span className="text-cyan-300">{panel.icon}</span>
        <span>{panel.title}</span>
      </div>
      <div className="mt-3">{panel.component({ timeline, compact })}</div>
    </div>
  );
}
