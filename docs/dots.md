# Procedural DOTS

The isolated study lives at `/lab/dots`. Run `npm ci` and `npm run dev` from the checkout, then open `http://localhost:3000/lab/dots`. The static export also includes the route. The playground opens as the head breaks the surface. **Restart** returns to calm water at 0 seconds. Scrubbing pauses playback, and a tap, click, or Escape exits Presentation mode.

## Rendering decision

| Approach | Tradeoff |
| --- | --- |
| Full-resolution procedural 3D software rendering | Explicit projection and occlusion, but most of the pixels would be discarded by halftone sampling. |
| WebGL geometry and an offscreen halftone pass | Excellent fit for high resolutions, with additional shader, driver, context-restoration, and fallback paths. |
| Canvas 2D with a small explicit 3D depth/luminance buffer | The dot lattice sets the real workload. Typed-array rasterization provides occlusion and lighting, and Canvas presents the generated dots without a GPU-specific code path. |

The third path combines procedural 3D geometry with software rendering at lattice resolution. It keeps the number of shaded samples bounded and works without a WebGL context. The renderer can trade detail for throughput.

Geometry → articulated pose → perspective projection and directional lighting → depth, coverage and luminance → stable screen-space dots → water and spray compositing → Canvas 2D.

The main surface is a loft through longitudinal anatomical stations. Swept foils overlap the skin at concealed roots. Tail and fin movement uses the same posed skeleton as the skin, and painted regions follow the body coordinates. A periodic Hermite trajectory controls the 16-second breach. Pitch and roll carry the orca from its ascent into a headfirst reentry. Water contact is evaluated in world space so a fin, the torso, and each droplet cross the surface independently.

The software depth buffer stores inverse camera distance and interpolates lit albedo and water clearance at each surviving sample. High and Balanced take four coverage samples per lattice cell. Water contributes a separate luminance layer with perspective, local bow displacement, and expanding contact rings. Seeded ballistic droplets deposit energy on nearby lattice cells and test against the resolved whale depth. A cached, antialiased stamp atlas maps luminance to dot radius, silver tone, and opacity. Cell locations and grain are fixed for a given viewport and spacing. No rendering assets are fetched.

The scheduler advances from RAF timestamps. Auto starts at Balanced and uses rolling measurements with hysteresis to change tier. Low targets a 30 FPS schedule and uses one depth sample per dot. Each tier bounds backing pixels, DPR, and lattice density. The viewport observer, page visibility subscription, reduced-motion listener, and canvas-context listeners are disposed with the component. Reduced motion renders the breach at 6.35 seconds. A CSS dot field serves as the fallback if Canvas 2D is unavailable or lost.

## Reusing the scene

Mount the client component inside a positioned container with a defined height. Keep foreground content above it. The default mode is decorative, excluded from the accessibility tree, and ignores pointer events.

```tsx
import { DotsScene } from "@/components/dots/DotsScene";

<section style={{ position: "relative", isolation: "isolate", minHeight: "36rem" }}>
  <DotsScene
    background="transparent"
    intensity={0.65}
    subjectPosition={{ x: 0.66, y: 0.49 }}
    settings={{ quality: "auto", spacing: 3.4 }}
  />
  <div style={{ position: "relative" }}>{/* Portfolio content */}</div>
</section>
```

`subjectPosition` is a normalized screen-space camera anchor. `intensity` scales the luminance of the whole scene. Playground mode can supply a play state, a seek command with a revision number, and a frame-statistics callback. Background mode honors reduced motion by default. The playground supports explicit opt-in playback.

## Verification

- `npm run lint`, `npm run typecheck`, `npm test` (12 tests), `npm audit`, and `npm run build` passed. The exported route is static and the audit reported zero vulnerabilities.
- Automated Chrome QA exercised all controls, presentation exit, 1280 × 800 and 390 × 844 viewports, reduced motion, real offscreen scrolling, simulated page hiding and canvas context loss, and a real App Router navigation to check unmount. The lab emitted no console errors or cross-origin requests.
- A paused frame rendered byte-for-byte identically after scrubbing away and back. The 0.00- and 16.00-second canvas images also matched byte-for-byte. The mathematical tests cover seam velocity, geometry, articulation, depth, water projection, ballistic spray, grid stability, quality selection, and scheduling cleanup.

### Intel N100 measurement

The Next.js static export ran in visible Chrome 158 on Windows with Intel UHD Graphics at 1280 × 800 CSS pixels and device pixel ratio 1. Each mode ran for about 16.1 seconds after a short warmup, with the controls open. FPS and the 95th-percentile frame interval come from successive Canvas 2D image submissions. The CPU column averages the playground's render-time readings, which time scene preparation through Canvas submission. These measurements do not include display refresh or GPU completion latency.

| Setting | Mean submitted FPS | 95th-percentile interval | Mean CPU render time |
| --- | ---: | ---: | ---: |
| Adaptive (settled on Low) | 32.5 | 38.4 ms | 13.2 ms |
| Forced Low | 31.1 | 40.1 ms | 15.7 ms |
| Forced High | 47.9 | 39.5 ms | 19.2 ms |

## Limitations

- The camera and orca trajectory are authored. The water model approximates swell, waterline attenuation, and contact wakes. It does not simulate refraction or a physical fluid volume.
- The far pectoral fin and one fluke can be hidden by the viewing angle at the apex. Both flukes are easier to see during reentry.
- Resizing, dot-spacing changes, and adaptive tier transitions resample the lattice. Fixed-quality playback preserves the lattice through the entire loop. Dense grids and large high-DPR views cost more on the CPU.
- Forced High fell short of 60 FPS on the N100. Faster desktop hardware and other browser engines were outside the measurement.

## Changed files

- `src/app/lab/dots/page.tsx`
- `src/components/dots/DotsScene.tsx`, `DotsPlayground.tsx`, `DotsControls.tsx`, `scene.module.css`, `playground.module.css`
- `src/lib/dots/animation.ts`, `geometry.ts`, `halftone.ts`, `lighting.ts`, `particles.ts`, `playback.ts`, `projection.ts`, `quality.ts`, `raster.ts`, `renderer.ts`, `types.ts`, `water.ts`
- `tests/dots-animation.test.ts`, `dots-geometry.test.ts`, `dots-rendering.test.ts`
- `docs/dots.md`
