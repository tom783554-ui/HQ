'use client';

import {
  BarChart3,
  Bell,
  CalendarDays,
  CheckCircle2,
  Coins,
  Cpu,
  Inbox,
  ListTodo,
  Timer,
  Users
} from 'lucide-react';
import type { PanelDefinition, RoomProfile } from '@/lib/types';

const spark = (values: number[]) => (
  <div className="flex h-10 items-end gap-1">
    {values.map((value, index) => (
      <div
        key={`${value}-${index}`}
        className="w-2 rounded-full bg-gradient-to-t from-cyan-400/60 to-indigo-400/80"
        style={{ height: `${value * 100}%` }}
      />
    ))}
  </div>
);

const trendValues = (timeline: number) => {
  const base = [0.2, 0.5, 0.3, 0.7, 0.4, 0.65, 0.5];
  return base.map((val, idx) => Math.min(0.95, val + timeline * (idx % 2 ? 0.2 : -0.1)));
};

export const panelRegistry: PanelDefinition[] = [
  {
    id: 'money',
    title: 'Money Today',
    icon: <Coins className="h-4 w-4" />,
    defaultRoom: 0,
    priority: 1,
    component: ({ timeline }) => (
      <div className="flex flex-col gap-2">
        <div className="text-2xl font-semibold text-emerald-200">${(12400 + timeline * 2400).toFixed(0)}</div>
        <div className="text-xs text-slate-300">Net flow</div>
        {spark(trendValues(timeline))}
      </div>
    )
  },
  {
    id: 'pipeline',
    title: 'Cash Pipeline',
    icon: <BarChart3 className="h-4 w-4" />,
    defaultRoom: 1,
    priority: 2,
    component: ({ timeline }) => (
      <div className="flex flex-col gap-2">
        <div className="text-sm text-slate-200">Top gigs</div>
        {['Atlas build', 'Pulse sprint', 'Delta audit'].map((item, idx) => (
          <div key={item} className="flex items-center justify-between text-xs text-slate-300">
            <span>{item}</span>
            <span className="text-cyan-200">${Math.round(4 + timeline * 4 + idx * 2)}k</span>
          </div>
        ))}
      </div>
    )
  },
  {
    id: 'build',
    title: 'Build Status',
    icon: <CheckCircle2 className="h-4 w-4" />,
    defaultRoom: 2,
    priority: 3,
    component: ({ timeline }) => (
      <div className="flex flex-col gap-2">
        <div className="text-sm text-emerald-200">M3DView Tasks</div>
        <div className="text-xs text-slate-300">{Math.round(14 + timeline * 6)} of 24 done</div>
        {spark([0.2, 0.4, 0.5 + timeline * 0.4, 0.7, 0.6])}
      </div>
    )
  },
  {
    id: 'leads',
    title: 'Leads',
    icon: <Users className="h-4 w-4" />,
    defaultRoom: 3,
    priority: 4,
    component: ({ timeline }) => (
      <div className="flex flex-col gap-2 text-xs">
        <div className="flex justify-between text-slate-200"><span>Inbound</span><span>{Math.round(18 + timeline * 6)}</span></div>
        <div className="flex justify-between text-slate-200"><span>Warm</span><span>{Math.round(7 + timeline * 4)}</span></div>
        <div className="flex justify-between text-slate-200"><span>Closed</span><span className="text-emerald-200">{Math.round(2 + timeline * 2)}</span></div>
      </div>
    )
  },
  {
    id: 'calendar',
    title: 'Calendar',
    icon: <CalendarDays className="h-4 w-4" />,
    defaultRoom: 4,
    priority: 5,
    component: ({ timeline }) => (
      <div className="space-y-2 text-xs text-slate-200">
        {['Standup', 'Design Sync', 'Client Review'].map((item, idx) => (
          <div key={item} className="flex items-center justify-between">
            <span>{item}</span>
            <span className="text-cyan-200">{Math.round(9 + idx * 2 + timeline * 2)}:{idx % 2 ? '30' : '00'}</span>
          </div>
        ))}
      </div>
    )
  },
  {
    id: 'inbox',
    title: 'Inbox',
    icon: <Inbox className="h-4 w-4" />,
    defaultRoom: 5,
    priority: 6,
    component: ({ timeline }) => (
      <div className="space-y-1 text-xs text-slate-300">
        {['Jetstream follow-up', 'Budget confirm', 'QA summary'].map((item, idx) => (
          <div key={item} className="flex items-center justify-between">
            <span>{item}</span>
            <span className="text-emerald-200">{Math.round(1 + timeline * 3 + idx)}h</span>
          </div>
        ))}
      </div>
    )
  },
  {
    id: 'focus',
    title: 'Focus Timer',
    icon: <Timer className="h-4 w-4" />,
    defaultRoom: 6,
    priority: 7,
    component: ({ timeline }) => (
      <div className="flex flex-col gap-2">
        <div className="text-xl text-amber-200">{Math.round(25 - timeline * 10)}m</div>
        <div className="text-xs text-slate-300">Deep work block</div>
      </div>
    )
  },
  {
    id: 'notes',
    title: 'Notes',
    icon: <ListTodo className="h-4 w-4" />,
    defaultRoom: 7,
    priority: 8,
    component: () => (
      <ul className="space-y-1 text-xs text-slate-300">
        <li>• Follow up on Atlas</li>
        <li>• Prep Q3 roadmap</li>
        <li>• Ship HQ demo</li>
      </ul>
    )
  },
  {
    id: 'system',
    title: 'System Health',
    icon: <Cpu className="h-4 w-4" />,
    defaultRoom: 0,
    priority: 9,
    component: ({ timeline }) => (
      <div className="space-y-1 text-xs text-slate-300">
        <div className="flex justify-between"><span>FPS</span><span>{Math.round(48 + timeline * 8)}</span></div>
        <div className="flex justify-between"><span>DPR</span><span>{(1 + timeline * 0.3).toFixed(2)}</span></div>
        <div className="flex justify-between"><span>Net</span><span>{timeline > 0.5 ? 'Fast' : 'Medium'}</span></div>
      </div>
    )
  },
  {
    id: 'today',
    title: 'Today',
    icon: <Bell className="h-4 w-4" />,
    defaultRoom: 1,
    priority: 10,
    component: ({ timeline }) => (
      <div className="space-y-1 text-xs text-slate-300">
        {['Prototype review', 'Deploy patch', 'Client check-in'].map((item, idx) => (
          <div key={item} className="flex items-center justify-between">
            <span>{item}</span>
            <span className="text-amber-200">{Math.round(10 + idx + timeline * 3)}:{idx % 2 ? '45' : '15'}</span>
          </div>
        ))}
      </div>
    )
  }
];

export const roomProfiles: RoomProfile[] = [
  {
    id: 0,
    title: 'Money Orbit',
    panelIds: ['money', 'system', 'pipeline', 'today']
  },
  {
    id: 1,
    title: 'Growth Room',
    panelIds: ['pipeline', 'leads', 'today', 'money']
  },
  {
    id: 2,
    title: 'Build Bay',
    panelIds: ['build', 'notes', 'focus', 'system']
  },
  {
    id: 3,
    title: 'Sales Dock',
    panelIds: ['leads', 'pipeline', 'calendar', 'inbox']
  },
  {
    id: 4,
    title: 'Scheduler',
    panelIds: ['calendar', 'today', 'focus', 'notes']
  },
  {
    id: 5,
    title: 'Comms',
    panelIds: ['inbox', 'calendar', 'leads', 'notes']
  },
  {
    id: 6,
    title: 'Deep Work',
    panelIds: ['focus', 'notes', 'build', 'today']
  },
  {
    id: 7,
    title: 'Command',
    panelIds: ['system', 'money', 'build', 'calendar']
  }
];
