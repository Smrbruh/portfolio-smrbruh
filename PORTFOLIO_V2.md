# SMRBRUH Portfolio V2

## Run locally

Run `npm ci` and `npm run dev` in the Desktop checkout. Open `http://localhost:3000`. Run `npm run build` and `npm start` to preview the static export. Production hosting is unchanged pending owner review.

## Design and content

A narrow identity column shares the first viewport with the whale. Graphite, warm white, and a muted sage accent carry across the editorial pages. A localized scrim preserves contrast around the introduction while retaining the brighter crest and spray to the right. The dock leaves the center of the viewport to the content. On mobile the stage moves lower, and the dock uses a home icon with a translated accessible name. IBM Plex Mono is bundled by Fontsource. Its Latin and Cyrillic subsets include the Kazakh letters and the diaeresis in DärisAI. Arrows can use the system monospace fallback.

The English routes cover `/`, `/work`, nine project case studies, `/research`, `/resources`, `/lab`, `/about`, `/now`, `/music`, `/uses`, `/notes`, `/cv`, and `/contact`. Russian and Kazakh are complete static editions under `/ru` and `/kk` with language-appropriate content. The two lab demos retain their standalone routes and English UI. The dock can switch language while preserving the current page. Server markup carries the local language on the portfolio shell, and hydration updates the document root. Route metadata provides self-canonicals, alternate languages and Open Graph labels. The sitemap includes indexable portfolio pages.

All copy, project evidence and resources come from typed content modules under `src/lib/portfolio`. The project archive and resource catalogue use searchable client controls with server-rendered entries. Case studies use repository screenshots and technical evidence. Native dialog handles screenshot enlargement, and the web CV prints without navigation. See [Content audit](docs/content-audit.md) for substantiation and omitted items.

## PixelWhale

The homepage plays the original animation asset from [DeepSeek Harness at 841f76d3c51966375ebed9b25512ebce4ac02079](https://github.com/deepseek-ai/deepseek-harness/tree/841f76d3c51966375ebed9b25512ebce4ac02079/packages/client/ui-brand-official). The package declares MIT, the pinned guidelines address brand presentation, and the reviewed package notices and WebP metadata disclose no separate atlas terms. The unmodified image is 189,208 bytes. Its SHA-256 is `6ab7c778b7085b0248525bd5640933eee2891c836ba33129a1bd6bbae80eaf63`.

The standalone React adapter uses Canvas 2D at the original 192 × 108 cell geometry and 137-frame, 5.7-second sequence with a nominal 24 FPS draw ceiling. Dot spacing, radius, per-frame opacity and transitions follow the upstream renderer. Responsive position, exposure and scale affect the containing artwork without modifying its frames. The homepage sets a 2.8-second rest between cycles and uses a local image URL, a 1.5 DPR ceiling, and a 2.6-million backing-pixel budget. A short-lived worker decodes the atlas and transfers only the red and green channel data. Browsers without the worker path use a Canvas 2D decoder. It sleeps during the rest, freezes under manual pause, and suspends rendering for hidden tabs and offscreen canvases. Reduced motion selects a still from the same atlas, with explicit opt-in available.

`/lab/pixel-whale` exposes manual click playback, repeat, pause, frame seeking, opacity and idle controls. `/lab/dots` remains the original procedural orca experiment and mounts its own renderer only on that route. The project uses no Harness workspace packages, theme code, logos, or code-lettering mode. See [Third-party notices](THIRD_PARTY_NOTICES.md) for attribution and the copy of the upstream MIT notice included with the export.

## Liquid Glass

The site dock uses independent neutral refractive surfaces, a spring-driven selection lens, pointer capture and a reversible Index panel. The shared root layout keeps the dock mounted across portfolio routes. The controls at /lab/glass use the site's default preset. See [Liquid Glass 2.0](docs/liquid-glass.md) for the optics, interactions and browser limitations.
