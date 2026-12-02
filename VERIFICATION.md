# Portfolio V2 verification

Tested the local `feat/portfolio-v2` checkout at `C:/Users/sayni/Desktop/portfolio-smrbruh` with Node.js 24.15.0, npm 12.0.2, Next.js 16.5.0, and Chrome 158.0.8127.37.

## Project checks

| Check | Result |
| --- | --- |
| `npm run lint` | Passed |
| `npm run typecheck` | Passed |
| `npm test` | 20 passed, including the 12 procedural DOTS tests, 5 existing optical tests, and 3 PixelWhale tests |
| `npm audit` | Zero vulnerabilities reported |
| `npm run build` | Passed, with 63 indexable portfolio pages and two standalone labs |

## Chromium

- The static export returned HTTP 200 for all 65 public routes, the sitemap listed the 63 indexable pages with language alternates, and an unknown route returned 404. Checked canonical URL, viewport overflow, and localized document copy.
- Exercised navigation, active work state, the dock's keyboard open and Escape focus return, EN/RU/KK route switching, project filtering, subject and format filtering, screenshot enlargement, and email clipboard copying. No console errors were reported in the final run.
- Exercised homepage pause/resume, a reduced-motion still, real offscreen scrolling, simulated document hiding, and single-canvas cleanup during client navigation. The isolated PixelWhale lab also passed click triggering and frame seeking. In a DPR-3 phone viewport, Chromium started two workers and used a 585 by 1266 backing canvas for a 390 by 844 CSS-pixel scene. Disabling Worker preserved the canvas, refraction and DPR cap. Both runs made local requests only.
- Captured and reviewed viewport and full-page screenshots at 1920 × 1080, 1440 × 900, 1366 × 768, and 390 × 844. Captured multiple animated phases on the homepage and created a local print-proof of the web CV.
- The pinned upstream renderer and the adapted canvas matched byte-for-byte at frames 11, 21, 40, 47, 70, and 89. The test used Chrome at 1100 × 900 and DPR 1 with matching sizing and ink, plus a deterministic upstream time probe. The main page uses stronger exposure and distinct placement.
- Optical verification kept the same dock and specular image while toggling SVG displacement scale from 36 to 0 over a high-frequency stripe fixture. In the 390 × 71 crop, 1,241 pixels changed by more than four 8-bit levels in at least one color channel. Chromium's reduced-transparency mode cleared the SVG filter.

## Intel N100 performance

Measured the production export on Windows with Intel N100 and UHD Graphics, using headless Chrome with both documents reporting visible at DPR 1. One roughly 16.15-second sample per viewport followed a short warmup. Active FPS excludes the scheduled loop rest. Canvas submission time includes JavaScript drawing through its Canvas 2D calls and excludes GPU completion. Local loads were unthrottled.

| Metric | 1440 × 900 | 390 × 844 emulation |
| --- | ---: | ---: |
| Active submitted FPS | 20.0 | 20.0 |
| Whole-window FPS including the rest | 13.1 | 13.0 |
| P95 active frame interval | 52.6 ms | 57.3 ms |
| Mean active CPU draw time | 1.69 ms | 2.61 ms |
| LCP | 540 ms | 200 ms |
| CLS | 0.00036 | 0.00752 |
| Load event | 443 ms | 227 ms |
| JS heap at sample start → end | 10.86 → 11.05 MiB | 10.94 → 11.07 MiB |

The initial load fetched eight JavaScript files totaling 149,534 compressed bytes and 488,933 decoded bytes, including the dynamically loaded renderer. The separate WebP atlas is 189,208 bytes. The worker transfers around 5.70 MiB of decoded channel data while mounted. The heap readings include the measurement probe and exclude graphics allocations. The nominal upstream draw ceiling is 24 FPS. This version retains its time sampling and avoids continuous work during the idle delay.

## Lighthouse 13.6.0

Production homepage, desktop and default simulated mobile profiles on the N100.

| Profile | Performance | Accessibility | Best practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| Desktop | 100 | 100 | 100 | 100 |
| Mobile | 86 | 100 | 100 | 100 |

Moving atlas decoding and optical map preparation to workers raised the observed mobile performance score from 79 to 86 and cut simulated total blocking time from 936 ms to 541 ms. The mobile trace is dominated by framework startup and document work after that change. It still falls short of the 95 performance goal. The unthrottled browser measurements above describe a separate load test.

## Known limits

- SVG backdrop refraction was verified in Chrome. Other engines are provided the tinted blur surface where the browser supports standard backdrop filters. The exact Safari and Firefox output was outside this test run.
- The framing changes by viewport and can crop the outer spray at narrow widths. Home uses stronger overall exposure than the original upstream presentation.
- WebP decoding falls back to Canvas 2D when the worker path is unavailable. The original frame rate cap and 2.8-second homepage rest remain in effect.
- The print proof was a single A4 page. The public export contains the web CV and print control.
- See [Content audit](docs/content-audit.md) for unverified evidence and the LinkedIn automated-request limitation.
