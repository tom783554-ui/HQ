import * as THREE from 'three';
import type { DomeAnchor } from './types';

const createAnchors = (): DomeAnchor[] => {
  const geometry = new THREE.IcosahedronGeometry(5, 0);
  const position = geometry.getAttribute('position');
  const anchors: DomeAnchor[] = [];
  for (let i = 0; i < position.count; i += 3) {
    const v1 = new THREE.Vector3().fromBufferAttribute(position, i);
    const v2 = new THREE.Vector3().fromBufferAttribute(position, i + 1);
    const v3 = new THREE.Vector3().fromBufferAttribute(position, i + 2);
    const center = new THREE.Vector3()
      .add(v1)
      .add(v2)
      .add(v3)
      .divideScalar(3);
    if (center.y < 0) continue;
    const normal = center.clone().normalize();
    anchors.push({
      id: `face-${anchors.length}`,
      position: [center.x, center.y, center.z],
      normal: [normal.x, normal.y, normal.z]
    });
  }
  return anchors;
};

export const domeAnchors = createAnchors();

export const solvePanelLayout = (
  panelIds: string[],
  previous: Record<string, string> = {}
) => {
  const placements: Record<string, string> = { ...previous };
  const availableAnchors = domeAnchors.map((anchor) => anchor.id);

  const used = new Set(Object.values(placements));
  const freeAnchors = availableAnchors.filter((anchor) => !used.has(anchor));

  panelIds.forEach((panelId) => {
    if (!placements[panelId]) {
      placements[panelId] = freeAnchors.shift() ?? availableAnchors[0];
    }
  });

  Object.keys(placements).forEach((panelId) => {
    if (!panelIds.includes(panelId)) {
      delete placements[panelId];
    }
  });

  return placements;
};
