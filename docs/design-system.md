# DK.Dev engineering studio

This refinement builds on the published portfolio at `aeb08d9`. It keeps the original hero copy, typography, navigation, engineering accents, section order, and project collection.

## Theme and layout

The dark theme uses navy (`#060c18`), panel navy (`#111f32`), and cyan (`#4adaef`). The light theme uses cool off-white (`#f2f8fc`), white panels, and dark teal (`#086d83`). Platform and AI accents still apply to either theme. Theme and accent selections retain the existing local storage keys. Space Grotesk and Inter are bundled with the app.

The hero stays split on large screens and stacks at 860px. The site uses the existing content width and responsive gutters. LinkedIn has a text label next to GitHub and email.

## Atom artwork

A Canvas 2D renderer projects three tilted orbits, a single shaded blue nucleus, and separately paced electrons. Tapered rings and depth layering put the distant arcs behind the nucleus and the foreground arcs in front. It is decorative artwork. The canvas resolution follows its CSS size and caps device-pixel scaling at 2×.

On the illustration, drag with a mouse or use Arrow keys to rotate and Home to reset. The adjacent buttons cycle the existing site accent, pause the orbit motion, and reset the view. The orbit clock stops while paused, offscreen, in a hidden tab, or behind a dialog. A reduced-motion preference starts from a static pose and allows deliberate keyboard or pointer rotation. The previous startup overlay was removed so the page is usable immediately.

## Project collection

The featured and full collections retain their order and pagination. Cards use two columns above 768px and one column below, with a consistent 16:9 cover area, full summaries, available roles and evidence, and a named project button. Images use containment so text in the existing covers remains visible. Search combines with the existing category filters. Card width remains stable on hover and keyboard focus.

Case studies retain their existing public links and `?project=<slug>#projects` format. MultiVision compatibility results state both individual trial totals and the combined scope of the checks. The AI Stack VM video uses its poster and native video controls with preload disabled. Resume preview, a new-tab PDF link, and direct download point to the same PDF.

## Local preview

```powershell
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1 --port 4186 --strictPort
```

Open `http://127.0.0.1:4186/`.
