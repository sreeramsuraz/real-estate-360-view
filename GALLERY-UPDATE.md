# Gallery and tour entry update

## Pages and navigation

Open the site with npm ci followed by npm run dev. Visit #/gallery or use Gallery in the main navigation. The project detail pages retain their original smaller galleries.

The Terrace Home and The Sunset Home now use the shared Horizon entry point on Home and Properties. The existing Launch component receives the project ID without a specific flat. It resolves the route using the same base value as the tour. The browser still records the originating page, query and scroll position.

Choose Tower B, Floor 8 and the first home to reach B–801. The direct link #/tour/horizon/B/8/1 remains valid. Property detail shortcuts, The Grove photo tour, the building showcase and the walkthrough code are unchanged.

## Design and motion

The courtyard opens the Gallery. The seven design stages use the existing architectural study images and project views. On large screens, the study remains in place while normal scrolling advances the sequence. Each stage also works as a button. Smaller displays and reduced-motion layouts use manual selection.

GSAP and ScrollTrigger handle entrance timing, gentle desktop parallax and section reveals. SVG strokes trace the structural lines. CSS masks reveal the study images. Filter changes ease the collection height and refresh scroll positions. Reduced-motion mode skips the movement. The native fullscreen dialog supports arrow keys, Escape, touch swipes and labelled controls. It follows the filtered selection when opened from the collection.

## Files

| File | Change |
| --- | --- |
| GalleryPage.tsx | New Gallery route components, design stages, collection, showcases, viewer and contact closing |
| gallery.css | Scoped typography, layouts, transitions, breakpoints and motion preferences |
| main.tsx | Mount the new page at the existing gallery route |
| Properties.tsx | Remove the flat shortcut on the shared listing card |
| README.md | Correct the entry route documentation |
| gallery-test.cjs | New Gallery, touch, navigation and browser history tests |
| regression.cjs | Update selectors for the new grid and viewer |
| tour-test.cjs | Enter the tower, floor and home before the B–801 enquiry test |
| motion-check.cjs and optional-check.cjs | Support BROWSER_PATH with the existing Edge default |
| GALLERY-UPDATE.md | Scope and verification notes |
| dist/ | Rebuilt production output |

No new runtime dependencies were added. The original images, tour source, models and inventory are unchanged.

## Verification

The production build passed TypeScript and Vite. Vite reported the existing large JavaScript bundle and dependency module directive warnings. Run npm run build before testing. Set BROWSER_PATH to a Chromium executable if Edge is unavailable.

- npm test runs the site regression suite with width checks from 320 to 1920 pixels.
- node gallery-test.cjs checks 390, 768, 1280 and 1440 pixel layouts, images, filters, design stages, viewer interaction, browser errors and desktop and mobile card links.
- node tour-test.cjs and node property-test.cjs check the tour, listings, filters, comparisons and enquiry flow.
- node route-test.cjs, node visit-test.cjs, node journey-test.cjs and node continuity-test.cjs cover route clearance, mobile orbit, room controls and walkthrough transitions.
- node motion-check.cjs and node optional-check.cjs exercise the existing home animation and optional local fixtures.

Testing used headless Chromium with emulated touch and software WebGL. Physical phones, Safari and Firefox were not tested. The Gallery uses the supplied concept images. The seven stages are an illustration of the design process, not a dated construction record.

All ten checks listed above passed. The final Gallery test reported no browser errors. Eight repeated tablet swipe-and-close checks and three phone swipe, next, previous and close checks also passed after the touch fix.
