'use client';

import { X } from 'lucide-react';

const demoContent: Record<string, { title: string; items: string[] }> = {
  inbox: {
    title: 'Inbox Surface',
    items: ['Nova intro', 'Action items', 'Hiring loop', 'Ops alert']
  },
  calendar: {
    title: 'Calendar Surface',
    items: ['09:30 Orbit standup', '11:00 Client run', '14:00 Design lab']
  },
  calls: {
    title: 'Calls Surface',
    items: ['Lumen check-in', 'Atlas kickoff', 'Support sync']
  }
};

export default function PortalDrawer({
  open,
  onClose,
  portal
}: {
  open: boolean;
  onClose: () => void;
  portal: 'inbox' | 'calendar' | 'calls';
}) {
  const content = demoContent[portal];
  return (
    <div
      className={`fixed inset-0 z-40 transition ${open ? 'pointer-events-auto' : 'pointer-events-none'}`}
    >
      <div
        className={`absolute inset-0 bg-black/40 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />
      <div
        className={`absolute right-0 top-0 h-full w-full max-w-sm transform bg-slate-950/90 p-6 text-slate-100 shadow-2xl backdrop-blur-lg transition-transform ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
        onTouchStart={(event) => {
          const startY = event.touches[0].clientY;
          const handleMove = (moveEvent: TouchEvent) => {
            if (moveEvent.touches[0].clientY - startY > 120) {
              onClose();
            }
          };
          const handleEnd = () => {
            window.removeEventListener('touchmove', handleMove);
            window.removeEventListener('touchend', handleEnd);
          };
          window.addEventListener('touchmove', handleMove);
          window.addEventListener('touchend', handleEnd);
        }}
      >
        <div className="flex items-center justify-between">
          <div className="text-lg font-semibold">{content.title}</div>
          <button
            className="rounded-full border border-white/10 p-2 text-slate-200"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-6 space-y-3 text-sm text-slate-200">
          {content.items.map((item) => (
            <div key={item} className="rounded-lg border border-white/10 bg-white/5 p-3">
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
