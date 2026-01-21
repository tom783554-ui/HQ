'use client';

import PanelCard from './PanelCard';
import type { PanelDefinition } from '@/lib/types';

export default function PanelGrid2D({
  panels,
  timeline
}: {
  panels: PanelDefinition[];
  timeline: number;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {panels.map((panel) => (
        <PanelCard key={panel.id} panel={panel} timeline={timeline} compact />
      ))}
    </div>
  );
}
