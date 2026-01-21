'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls, Stars } from '@react-three/drei';
import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { domeAnchors } from '@/lib/domeLayout';
import type { PanelDefinition } from '@/lib/types';
import PanelCard from './PanelCard';
import { clamp, nextDpr } from '@/lib/fps';

const useMobiusGeometry = () => {
  return useMemo(() => {
    const segments = 80;
    const widthSegments = 12;
    const radius = 4.2;
    const width = 0.6;
    const vertices: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= segments; i++) {
      const t = (i / segments) * Math.PI * 2;
      const cos = Math.cos(t);
      const sin = Math.sin(t);
      const twist = t / 2;
      const dx = Math.cos(twist) * width;
      const dy = Math.sin(twist) * width;

      for (let j = 0; j <= widthSegments; j++) {
        const v = (j / widthSegments - 0.5) * 2;
        const px = (radius + dx * v) * cos;
        const py = dy * v;
        const pz = (radius + dx * v) * sin;
        vertices.push(px, py, pz);
      }
    }

    const row = widthSegments + 1;
    for (let i = 0; i < segments; i++) {
      for (let j = 0; j < widthSegments; j++) {
        const a = i * row + j;
        const b = a + row;
        const c = b + 1;
        const d = a + 1;
        indices.push(a, b, d, b, c, d);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setIndex(indices);
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.computeVertexNormals();
    return geometry;
  }, []);
};

const FpsMonitor = ({ onSample }: { onSample: (fps: number) => void }) => {
  const last = useRef(performance.now());
  const frames = useRef(0);

  useFrame(() => {
    const now = performance.now();
    frames.current += 1;
    if (now - last.current > 1000) {
      const fps = (frames.current * 1000) / (now - last.current);
      onSample(fps);
      frames.current = 0;
      last.current = now;
    }
  });

  return null;
};

const CameraRig = ({ target }: { target: THREE.Vector3 }) => {
  const { camera } = useThree();
  useFrame(() => {
    camera.position.lerp(target, 0.08);
    camera.lookAt(0, 0, 0);
  });
  return null;
};

const TesseractCore = ({
  room,
  onSelect
}: {
  room: number;
  onSelect: (room: number) => void;
}) => {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y = state.clock.elapsedTime * 0.2;
      group.current.rotation.x = state.clock.elapsedTime * 0.15;
    }
  });

  return (
    <group ref={group} position={[0, 0, 0]}>
      {Array.from({ length: 8 }).map((_, idx) => {
        const x = idx % 2 === 0 ? -0.8 : 0.8;
        const y = idx < 4 ? 0.8 : -0.8;
        const z = idx % 4 < 2 ? -0.8 : 0.8;
        return (
          <mesh
            key={idx}
            position={[x, y, z]}
            onClick={() => onSelect(idx)}
            scale={room === idx ? 1.2 : 1}
          >
            <boxGeometry args={[0.7, 0.7, 0.7]} />
            <meshStandardMaterial
              color={room === idx ? '#5cc8ff' : '#1f2937'}
              emissive={room === idx ? '#1d4ed8' : '#0b1120'}
              metalness={0.4}
              roughness={0.3}
            />
          </mesh>
        );
      })}
    </group>
  );
};

const MobiusTimeline = ({
  timeline,
  onChange
}: {
  timeline: number;
  onChange: (value: number) => void;
}) => {
  const geometry = useMobiusGeometry();
  const markerRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (!markerRef.current) return;
    const t = timeline * Math.PI * 2;
    markerRef.current.position.set(Math.cos(t) * 4.2, 0, Math.sin(t) * 4.2);
  });

  return (
    <group position={[0, -1.4, 0]}>
      <mesh geometry={geometry} rotation={[0, 0, 0]}>
        <meshStandardMaterial color="#1e293b" emissive="#0ea5e9" emissiveIntensity={0.2} />
      </mesh>
      <mesh ref={markerRef}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#a5f3fc" emissive="#38bdf8" emissiveIntensity={0.8} />
      </mesh>
      <Html position={[0, 0.6, 0]} center>
        <div className="rounded-full border border-white/10 bg-slate-900/60 px-3 py-1 text-[10px] uppercase tracking-[0.3em] text-slate-200">
          Past · Now · Future
        </div>
      </Html>
      <mesh
        position={[0, -0.2, 0]}
        onPointerDown={(event) => {
          event.stopPropagation();
          const startX = event.clientX;
          const handleMove = (moveEvent: PointerEvent) => {
            const delta = (moveEvent.clientX - startX) / 300;
            onChange(clamp(timeline + delta, 0, 1));
          };
          const handleUp = () => {
            window.removeEventListener('pointermove', handleMove);
            window.removeEventListener('pointerup', handleUp);
          };
          window.addEventListener('pointermove', handleMove);
          window.addEventListener('pointerup', handleUp);
        }}
      >
        <torusGeometry args={[4.2, 0.2, 8, 64]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </group>
  );
};

const PortalLoops = ({ onOpen }: { onOpen: (portal: 'inbox' | 'calendar' | 'calls') => void }) => {
  const portals: Array<{ id: 'inbox' | 'calendar' | 'calls'; position: [number, number, number]; color: string }> = [
    { id: 'inbox', position: [2.8, 0.4, -2.2], color: '#38bdf8' },
    { id: 'calendar', position: [-3, 0.2, -1.6], color: '#f472b6' },
    { id: 'calls', position: [0, 0.1, 3.2], color: '#facc15' }
  ];

  return (
    <group>
      {portals.map((portal) => (
        <mesh
          key={portal.id}
          position={portal.position}
          onClick={() => onOpen(portal.id)}
        >
          <torusKnotGeometry args={[0.6, 0.15, 64, 8]} />
          <meshStandardMaterial color={portal.color} emissive={portal.color} emissiveIntensity={0.5} />
        </mesh>
      ))}
    </group>
  );
};

const PanelFace = ({
  panel,
  anchorId,
  timeline,
  onLongPress
}: {
  panel: PanelDefinition;
  anchorId?: string;
  timeline: number;
  onLongPress: (panel: PanelDefinition) => void;
}) => {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const anchor = domeAnchors.find((item) => item.id === anchorId);
  if (!anchor) return null;
  const position = new THREE.Vector3(...anchor.position).multiplyScalar(0.9);
  const normal = new THREE.Vector3(...anchor.normal);
  const rotation = new THREE.Euler().setFromVector3(normal.clone().multiplyScalar(0.6));

  return (
    <group position={[position.x, position.y, position.z]} rotation={[rotation.x, rotation.y, rotation.z]}>
      <mesh
        onPointerDown={(event) => {
          event.stopPropagation();
          timeoutRef.current = setTimeout(() => onLongPress(panel), 500);
        }}
        onPointerUp={() => {
          if (timeoutRef.current) clearTimeout(timeoutRef.current);
        }}
      >
        <planeGeometry args={[1.4, 1]} />
        <meshBasicMaterial transparent opacity={0.05} />
      </mesh>
      <Html center transform distanceFactor={6}>
        <PanelCard panel={panel} timeline={timeline} compact />
      </Html>
    </group>
  );
};

const PanelFaces = ({
  panels,
  placements,
  timeline,
  onLongPress
}: {
  panels: PanelDefinition[];
  placements: Record<string, string>;
  timeline: number;
  onLongPress: (panel: PanelDefinition) => void;
}) => (
  <group>
    {panels.map((panel) => (
      <PanelFace
        key={panel.id}
        panel={panel}
        anchorId={placements[panel.id]}
        timeline={timeline}
        onLongPress={onLongPress}
      />
    ))}
  </group>
);

export default function DomeScene({
  panels,
  placements,
  timeline,
  room,
  onRoomChange,
  onTimelineChange,
  onPortalOpen,
  onPanelFocus,
  onFps
}: {
  panels: PanelDefinition[];
  placements: Record<string, string>;
  timeline: number;
  room: number;
  onRoomChange: (room: number) => void;
  onTimelineChange: (value: number) => void;
  onPortalOpen: (portal: 'inbox' | 'calendar' | 'calls') => void;
  onPanelFocus: (panel: PanelDefinition) => void;
  onFps: (fps: number) => void;
}) {
  const [dpr, setDpr] = useState(1);
  const [target] = useState(() => new THREE.Vector3(0, 1.5, 8));

  return (
    <Canvas
      camera={{ position: [0, 1.5, 8], fov: 50 }}
      dpr={dpr}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      className="h-full w-full"
    >
      <color attach="background" args={['#05060c']} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 4]} intensity={0.8} />
      <Stars radius={60} depth={30} count={600} factor={2} saturation={0} />

      <mesh>
        <icosahedronGeometry args={[5.2, 0]} />
        <meshStandardMaterial color="#0f172a" wireframe transparent opacity={0.35} />
      </mesh>

      <PanelFaces
        panels={panels}
        placements={placements}
        timeline={timeline}
        onLongPress={onPanelFocus}
      />

      <TesseractCore room={room} onSelect={onRoomChange} />
      <MobiusTimeline timeline={timeline} onChange={onTimelineChange} />
      <PortalLoops onOpen={onPortalOpen} />

      <OrbitControls enablePan enableZoom enableRotate />
      <CameraRig target={target} />
      <FpsMonitor
        onSample={(fps) => {
          onFps(fps);
          setDpr((current) => nextDpr(fps, current));
        }}
      />
    </Canvas>
  );
}
