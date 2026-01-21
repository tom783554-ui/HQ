import type { ReactNode } from 'react';

export type PanelComponentProps = {
  timeline: number;
  compact?: boolean;
};

export type PanelDefinition = {
  id: string;
  title: string;
  icon: ReactNode;
  defaultRoom: number;
  priority: number;
  component: (props: PanelComponentProps) => ReactNode;
};

export type RoomProfile = {
  id: number;
  title: string;
  panelIds: string[];
};

export type PanelPlacement = {
  panelId: string;
  anchorId: string;
};

export type DomeAnchor = {
  id: string;
  position: [number, number, number];
  normal: [number, number, number];
};
