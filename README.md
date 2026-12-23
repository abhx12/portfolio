# J R Abhishek · The Domino Effect

A frontend-only React, TypeScript and Vite portfolio. All fonts, geometry and the public résumé are served locally.

## Local setup in Windows PowerShell

Use Node 22.19 or a compatible release with npm. From a clean checkout run

```powershell
Set-Location E:\portfolio
npm.cmd ci
npm.cmd run dev
```

Open the local URL printed by Vite. The browser tests expect port 5173 and Google Chrome. Leave the development server running and use a second PowerShell window for the following commands.

```powershell
Set-Location E:\portfolio
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

The build runs TypeScript checks and writes the static website to `dist`. The preview command serves that directory locally.

## Editing

- Edit `src/data.ts` for identity, biography, interests, skill categories and projects. Each project row contains the display name, repository URL, category, description and technology list in that order. The four rows correspond to the four formations in `src/paths.ts`.
- Update `index.html` alongside changes to the owner, role or social profiles. The name sculpture uses hand-authored strokes in `src/paths.ts`.
- Edit `src/main.tsx` for the chapter components and navigation, and `src/style.css` for typography and responsive framing.
- Keep private documents outside the site. Only place a properly redacted PDF at `public/resume/JR-Abhishek-Resume.pdf`. Verify extracted text and links before replacing it. The included PDF retains the other résumé content, including academic details, as requested.

## How the scene works

Native scroll position maps to a fractional chapter number, with extra space for taller mobile sections. Lenis smooths desktop movement and GSAP ScrollTrigger masks the text. Simple view skips the scene, and reduced motion starts in Simple view.

Each stroke or branch is a Catmull-Rom spline sampled by arc length. A tile stores a position, tangent heading, scale, lane and start time. In `src/Scene.tsx` the renderer shifts to the bottom forward edge, rotates about the local X axis and offsets back to the box centre. Scrolling backwards evaluates the same function at an earlier time. The chain is choreographed, so branches and crossings can overlap and do not simulate rigid-body collisions. The football and circuit discoveries run on a separate clock.

One instanced mesh shares rounded geometry and a procedural pip texture. The camera follows an independent spline with varying elevation, zoom and pointer parallax. The scene loads separately, renders on demand and skips distant tiles. Mobile uses a two-line sculpture, wider spacing and a smaller shadow map.

## Verification and limits

- `check.mjs` captures Chrome screenshots in the ignored `checks` directory at 1920×1080, 1440×900, 1366×768, 1024×768, 768×1024, 430×932, 390×844 and 360×800. It also visits chapters in reverse order and checks the Simple view and reduced-motion paths.
- `actions.mjs` exercises navigation, skill selection, keyboard and button project controls, PDF download, preview, return to top and the mobile menu. It prints project targets for review. Inspect the browser logs and screenshots as well as the exit status.
- Local checks included Chrome with software WebGL, simulated unavailable WebGL and a separate PDF text and link comparison. No physical phone, Safari, Firefox or sustained GPU frame-rate benchmark was used. The lazy 3D bundle exceeds Vite's default chunk warning threshold. No suitable verified project screenshots were included. The supplied palette guided the design because a separate green domino reference image was unavailable.

## Vercel deployment

Only proceed when ready to publish. Import the project repository into Vercel, select the Vite preset and use the folder containing package.json as the root. Set the install command to `npm ci`, build command to `npm run build` and output directory to `dist`. No environment variables or server functions are required. Check the public PDF and contact information before clicking Deploy. Verify the preview and download links on the resulting URL.

See [Vercel's Vite guide](https://vercel.com/docs/frameworks/frontend/vite).
