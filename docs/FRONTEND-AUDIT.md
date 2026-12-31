# Hoploop UI audit

31 December 2026 · Public trip planning and diary · Chrome

| Dimension | Score | Evidence |
| --- | --- | --- |
| Accessibility | 3/4 | Focus returns after Escape. Touch tests check 44px targets for pins, days and ratings. |
| Performance | 3/4 | The compressed entry script fell from 154.96 to 126.59 kB. |
| Theming | 3/4 | The main palette, control shapes and spacing are shared. Some specialized surfaces retain local values. |
| Responsive design | 3/4 | Spanish and English flows across 320–1366 CSS pixels, plus touch emulation at 320px. |
| Implementation integrity | 4/4 | The same traveler, itinerary and journal persist across screen changes. Optional discoveries preserve progress. |
| **Total** | **16/20** | **Good** |

## Implementation integrity

Pass for the reviewed flows. The itinerary stays available before any quest. The chapter, walking link, expedition and personal note keep their distinct roles. Physical devices, real-world network timing and full WCAG conformance remain unverified.

## Findings and changes

- P1 resolved. The fixed host badge could overlap controls on narrow screens. After its removal, the public build no longer grants it script or style exceptions. Check the deployed headers and console whenever hosting settings change.
- P2 resolved. The map used to shrink button targets with the SVG view box. RouteMap now measures the viewport and plots 44px buttons in CSS pixels. The duration selector wraps at 400px. Ratings have a separate clear control at the narrowest widths.
- P2 resolved. Visit progress could appear below several screens of optional material. CityJourney now places it beside the journal link and above the day picker. Compact navigation shows the step number.
- P2 resolved. The browser previously parsed all screens at startup. App loads five screen modules on demand. The worker receives a build-time list of fingerprints to keep first visits to those screens available offline after installation. The entire offline bundle is still downloaded.
- P3 open. Some component-specific colors, radii and type sizes are literals. Consolidate only values with identical meaning as those components change.

## Detector and motion

The source layout scan returned no findings. The changed-file design scan flagged 55 type sizes, 48 colors and 26 radii against the initial documented scale. The guide now includes the recurring values. The two inset-edge warnings in src/ui/site.css concern the primary button bevel and the dialogue shadow. Both retain the established game styling.

An independent review of normal and reduced-motion chest captures at 1000 × 760 found the same final state. The lid, gem and glint finish in 260, 420 and 460ms. The entrance leaves text and actions stationary. Capture samples cannot establish frame rate on a phone.

## Recommended actions

1. P2 · Adapt. Check coarse touch and focus with Safari on a physical iPhone and Chrome on a physical Android device, especially with larger text and an open keyboard.
2. P3 · Optimize. Measure initial loading on a slow connection and compare real interaction times before changing the offline asset policy.
3. P3 · Extract. Review remaining repeated style values when editing their owning components. Preserve meaningful differences between choices, primary actions and map controls.
