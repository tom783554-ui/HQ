export type FpsSample = {
  fps: number;
  dpr: number;
};

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const nextDpr = (fps: number, current: number) => {
  if (fps < 40) return clamp(current - 0.1, 0.75, 1.5);
  if (fps > 55) return clamp(current + 0.05, 0.75, 1.5);
  return clamp(current, 0.75, 1.5);
};
