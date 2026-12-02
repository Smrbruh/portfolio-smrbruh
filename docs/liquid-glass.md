# Liquid Glass 2.0

The persistent site dock and `/lab/glass` use the same component and the owner-selected preset. The lab has controls for every listed setting. Reset restores this preset, selects Home and resumes the whale.

| Material | Value | Motion and geometry | Value |
| --- | ---: | --- | ---: |
| Thickness | 30 | Stiffness | 272 |
| Refraction | 1.14 | Damping | 17 |
| Curvature | 2.4 | Stretch | 0.76 |
| Specular | 0.78 | Trailing delay | 0.61 |
| Blur | 0.3 | Metaball | 0.39 |
| | | Desktop width | 680 px |
| | | Desktop height | 82 px |

Mobile width fits the viewport and the height caps at 62 px. The desktop capsule floats 28 px above the bottom. The dark portfolio, its language editions and the separate animation labs retain their established layouts. The home animation now uses an icon-only play/pause control with localized accessible names. PixelWhale's artist credit remains in its lab and the upstream notices.

## Optics

The rim height is a convex squircle profile `h = t(1 − u^p)^(1/p)`. Its analytic slope gives the surface-normal tilt. A single approximate air-to-glass Snell refraction and a thickness-scaled lateral travel estimate provide the displacement. A rounded-rectangle distance field points the vectors inward and gives the menu its own corner geometry. Normals also set the strength of a directional silver highlight and a reflected inner rim.

The outer capsule, inner lens and Index panel each own their SVG backdrop. `feImage` supplies the neutral red/green displacement and a separate light texture. `feDisplacementMap` uses CSS-pixel scale and `feComponentTransfer` exposes independent specular intensity. The application shapes and clips only decorative surfaces. Labels and icons are siblings painted above them. The model treats each refractive volume as a single rounded surface. [Technical reference](https://kube.io/blog/liquid-glass-css-svg/).

Map sizes use 4 CSS-pixel buckets, half-DPR steps up to 1.5 and about 210,000 samples per texture. A 32-entry cache holds encoded textures. Workers prepare uncached textures with a Canvas 2D fallback. The SVG bounds continue to use the element's actual CSS dimensions. Resize and density changes trigger regeneration when a bucket changes. The moving lens transforms a fixed-size texture with the body, so physics frames reuse the same two maps.

## Motion and interaction

The lens integrates left and right boundaries plus the resting width with a unit-mass damped spring and substeps no larger than 1/240 s. A velocity-aware direction estimate biases stiffness toward the leading boundary and away from the trailing one. Targets change without resetting momentum. Excess edge separation and center speed widen the lens. Reciprocal vertical scale approximately conserves its projected area, with bounds to keep it inside the capsule and a small extra compression at pointer-down.

A short tapered Bézier meniscus follows the moving edge to suggest a connection across tab gaps. The Index panel uses an independent spring for progress, scale and rise, with a narrowing Bézier neck near the Index button. The panel's labels move and fade without scaling. Hover adds a restrained attraction and changes the lens reflection position. After the springs reach equilibrium, the controller cancels further frame scheduling.

A seven-pixel horizontal threshold separates a drag from a click. Once the threshold is crossed the dock captures the pointer, previews the nearest item and commits it on release. Cancellation restores the committed choice. Vertical touch pans can still scroll the page. Index supports Tab, keyboard opening, Escape with focus restoration and outside-click dismissal. Reduced motion snaps lens and panel position. The controller suspends its clock when the document is hidden.

The root Next.js layout owns the dock. The layer stays mounted during client navigation, including language switches. Route state drives `aria-current`; pending or drag-preview selections are visual until navigation commits. Secondary destinations select Index. Full-screen lab routes own their own controls.

## Browser limits

Chromium is the verified SVG-backdrop engine. Selecting another engine or a browser without URL-backed backdrop filters gives the same neutral capsule and animated shape with a modest standard blur where available. Reduced transparency disables the filters. The texture follows the lens transform during fast deformation, so its highlights approximate the stretched optical geometry between rest states.
