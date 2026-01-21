# HQ

A production-ready single-page HQ workspace demo built with Next.js, TailwindCSS, and react-three-fiber.

## Install & Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import into Vercel.
3. Use the default Next.js settings.
4. Deploy.

## Performance Notes

- The scene uses a lightweight geodesic dome, tesseract core, Möbius ribbon, and portal loops.
- Adaptive DPR clamps between 0.75 and 1.5 based on FPS sampling.
- If WebGL is unavailable, the UI automatically falls back to a 2D panel grid and slider timeline.
