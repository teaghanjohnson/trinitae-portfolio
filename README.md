# Trinitae Designs — landing page

Next.js app (App Router). The interactive pieces (3D logo, spiral rings,
cursor trail) are still the original vanilla-JS/GSAP/Three.js scripts,
loaded as plain `<script>` tags via `next/script` — they weren't rewritten
as React, just wrapped so the project gets Next's dev server, build, and
deploy story.

## Run it

    npm install
    npm run dev

Then open http://localhost:3000.

    npm run build && npm start   # production build

## Files
- app/layout.js      — root layout; loads GSAP/Three.js/opentype.js from CDN
                        (beforeInteractive) and the three custom scripts
                        below (afterInteractive, so they run after React
                        hydration and don't fight it over the DOM)
- app/page.js         — the page markup (nav, logo container, spiral layer)
- app/globals.css     — page styling (formerly styles.css)
- public/logo3d-landing.js — 3D "Trinitae Designs" script logo + click transition
- public/logo3d-spiral.js  — the 3 rings of 12 project cards (revealed on click)
- public/cursor-trail.js   — shooting-star cursor trail
- public/photos/           — project card images (resized/compressed)
- public/assets/logo_3d.glb — logo model (spare asset)

Clicking the logo reveals the three rings; drag a ring's vertical band to spin it.
The libraries (GSAP, Three.js, opentype.js) load from a CDN, so you need to be online.
