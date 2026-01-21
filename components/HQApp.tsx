'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { LayoutDashboard, Layers, RefreshCcw, Settings2 } from 'lucide-react';
import PanelGrid2D from './PanelGrid2D';
import { panelRegistry, roomProfiles } from './PanelRegistry';
import { loadSettings, saveSettings } from '@/lib/storage';
import { solvePanelLayout } from '@/lib/domeLayout';
import { isWebGLAvailable } from '@/lib/webgl';
import type { PanelDefinition } from '@/lib/types';
import PortalDrawer from './PortalDrawer';
import PanelCard from './PanelCard';

const DomeScene = dynamic(() => import('./DomeScene'), { ssr: false });

export default function HQApp() {
  const [room, setRoom] = useState(0);
  const [timeline, setTimeline] = useState(0.5);
  const [prefer2d, setPrefer2d] = useState(false);
  const [enabledPanels, setEnabledPanels] = useState<string[]>([]);
  const [placements, setPlacements] = useState<Record<string, string>>({});
  const [editPanels, setEditPanels] = useState(false);
  const [portal, setPortal] = useState<'inbox' | 'calendar' | 'calls' | null>(null);
  const [panelFocus, setPanelFocus] = useState<PanelDefinition | null>(null);
  const [fps, setFps] = useState(60);
  const [sceneKey, setSceneKey] = useState(0);
  const [webglOk, setWebglOk] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const settings = loadSettings();
    setRoom(settings.lastRoom);
    setTimeline(settings.timeline);
    setPrefer2d(settings.prefer2d);
    setEnabledPanels(settings.enabledPanels.length ? settings.enabledPanels : panelRegistry.map((panel) => panel.id));
  }, []);

  useEffect(() => {
    setWebglOk(isWebGLAvailable());
    const timer = window.setTimeout(() => setLoading(false), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    saveSettings({
      enabledPanels,
      lastRoom: room,
      timeline,
      prefer2d
    });
  }, [enabledPanels, room, timeline, prefer2d]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.code === 'Space') {
        event.preventDefault();
        setSceneKey((prev) => prev + 1);
      }
      if (event.key >= '1' && event.key <= '8') {
        setRoom(Number(event.key) - 1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const activePanels = useMemo(() => {
    const roomPanelIds = roomProfiles[room]?.panelIds ?? [];
    const enabledSet = new Set(enabledPanels);
    const sorted = panelRegistry
      .filter((panel) => enabledSet.has(panel.id))
      .sort((a, b) => a.priority - b.priority);
    const inRoom = sorted.filter((panel) => roomPanelIds.includes(panel.id));
    const extras = sorted.filter((panel) => !roomPanelIds.includes(panel.id));
    return [...inRoom, ...extras].slice(0, 12);
  }, [enabledPanels, room]);

  useEffect(() => {
    setPlacements((prev) => solvePanelLayout(activePanels.map((panel) => panel.id), prev));
  }, [activePanels]);

  const handleTogglePanel = (panelId: string) => {
    setEnabledPanels((prev) =>
      prev.includes(panelId) ? prev.filter((id) => id !== panelId) : [...prev, panelId]
    );
  };

  const is2dMode = prefer2d || !webglOk;

  return (
    <div
      className="relative h-screen w-screen overflow-hidden"
      onTouchStart={(event) => {
        const touch = event.touches[0];
        if (touch.clientX > window.innerWidth - 30) {
          const startX = touch.clientX;
          const handleMove = (moveEvent: TouchEvent) => {
            const delta = (startX - moveEvent.touches[0].clientX) / 200;
            setTimeline((value) => Math.min(1, Math.max(0, value + delta)));
          };
          const handleEnd = () => {
            window.removeEventListener('touchmove', handleMove);
            window.removeEventListener('touchend', handleEnd);
          };
          window.addEventListener('touchmove', handleMove);
          window.addEventListener('touchend', handleEnd);
        }
      }}
    >
      {loading && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-ink/80">
          <div className="flex flex-col items-center gap-3 text-xs uppercase tracking-[0.3em] text-cyan-200">
            <div className="h-12 w-12 animate-spin rounded-full border-2 border-cyan-300/40 border-t-cyan-300" />
            Loading HQ
          </div>
        </div>
      )}

      {!is2dMode && (
        <DomeScene
          key={sceneKey}
          panels={activePanels}
          placements={placements}
          timeline={timeline}
          room={room}
          onRoomChange={setRoom}
          onTimelineChange={setTimeline}
          onPortalOpen={setPortal}
          onPanelFocus={setPanelFocus}
          onFps={setFps}
        />
      )}

      {is2dMode && (
        <div className="relative z-10 flex h-full flex-col gap-6 overflow-y-auto px-6 pb-24 pt-20">
          <div className="flex items-center gap-3 overflow-x-auto">
            {roomProfiles.map((profile) => (
              <button
                key={profile.id}
                onClick={() => setRoom(profile.id)}
                className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[0.2em] ${
                  room === profile.id
                    ? 'border-cyan-400 bg-cyan-400/20 text-cyan-100'
                    : 'border-white/10 text-slate-400'
                }`}
              >
                {profile.title}
              </button>
            ))}
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900/40 p-4">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.3em] text-slate-300">
              <span>Timeline</span>
              <span>{Math.round(timeline * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(timeline * 100)}
              onChange={(event) => setTimeline(Number(event.target.value) / 100)}
              className="mt-3 w-full"
            />
            <div className="mt-2 flex justify-between text-[10px] uppercase text-slate-400">
              <span>Past</span>
              <span>Now</span>
              <span>Future</span>
            </div>
          </div>
          <PanelGrid2D panels={activePanels} timeline={timeline} />
          <div className="flex gap-3">
            {(['inbox', 'calendar', 'calls'] as const).map((item) => (
              <button
                key={item}
                onClick={() => setPortal(item)}
                className="flex-1 rounded-2xl border border-white/10 bg-slate-900/50 px-4 py-3 text-xs uppercase tracking-[0.2em] text-slate-300"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="absolute left-4 top-4 z-30 flex items-center gap-2">
        <button
          className={`rounded-full border px-3 py-2 text-xs ${editPanels ? 'border-cyan-400 text-cyan-200' : 'border-white/10 text-slate-300'}`}
          onClick={() => setEditPanels((prev) => !prev)}
        >
          <Settings2 className="h-4 w-4" />
        </button>
        <button
          className={`rounded-full border px-3 py-2 text-xs ${prefer2d ? 'border-cyan-400 text-cyan-200' : 'border-white/10 text-slate-300'}`}
          onClick={() => setPrefer2d((prev) => !prev)}
        >
          <Layers className="h-4 w-4" />
        </button>
        <button
          className="rounded-full border border-white/10 px-3 py-2 text-xs text-slate-300"
          onClick={() => setSceneKey((prev) => prev + 1)}
        >
          <RefreshCcw className="h-4 w-4" />
        </button>
        <div className="rounded-full border border-white/10 px-3 py-2 text-[10px] uppercase tracking-[0.2em] text-slate-300">
          FPS {Math.round(fps)}
        </div>
      </div>

      {editPanels && (
        <div className="absolute right-4 top-16 z-30 w-64 rounded-2xl border border-white/10 bg-slate-950/80 p-4 text-xs text-slate-200">
          <div className="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-slate-400">
            <LayoutDashboard className="h-4 w-4" /> Panels
          </div>
          <div className="space-y-2">
            {panelRegistry.map((panel) => (
              <label key={panel.id} className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="text-cyan-300">{panel.icon}</span>
                  {panel.title}
                </span>
                <input
                  type="checkbox"
                  checked={enabledPanels.includes(panel.id)}
                  onChange={() => handleTogglePanel(panel.id)}
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {panelFocus && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/70 p-6">
          <div className="relative w-full max-w-lg">
            <button
              onClick={() => setPanelFocus(null)}
              className="absolute right-0 top-0 rounded-full border border-white/10 p-2 text-slate-200"
            >
              ✕
            </button>
            <PanelCard panel={panelFocus} timeline={timeline} />
          </div>
        </div>
      )}

      <PortalDrawer open={portal !== null} portal={portal ?? 'inbox'} onClose={() => setPortal(null)} />
    </div>
  );
}
