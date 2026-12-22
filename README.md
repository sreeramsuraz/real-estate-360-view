# Avara Builders • Atelier

This is a static React and Vite project. Use Node 22.12+ or Node 24 and npm. The production site opens at Home. The separate standalone HTML review file opens at The Horizon. Close the tour to explore Properties and use Home to view the full site.

```sh
npm ci
npm run dev
```

To rebuild and review the production package, run these commands in the same folder.

```sh
npm run build
npm run preview
```

## Design

The design uses midnight blue, champagne and warm ivory with locally bundled Cormorant Garamond headings. Edit premium.css for the website and tour/journey.css for the interactive views. Header navigation, property filters, room comparisons and the contact flow use the same local sample data.


Only deploy the contents of dist to a static HTTP host. The site uses hash routing.

## Review

Run npm test after building with Microsoft Edge installed. This exercises the production preview at 11 widths with Playwright. Run node optional-check.cjs for an isolated Vite fixture with temporary plan tabs, contact actions and a sample file download. The WhatsApp navigation is intercepted. No live CRM integration is configured. Use node capture.cjs after for desktop and mobile page captures. Historical review screenshots and reference sheets remain in the original archive. The earlier check.cjs and review.cjs target the superseded interface.

## Publishing checklist

The brand, residential concepts and imagery are provisional. Replace with client-approved copy and images before publication. Built-in image generation prompts are in prompts.txt and studies.txt. public contains sky, room, garden, facade, walk and terrace WebP files and 820px variants with the -sm suffix. Use matching names and update descriptions in inventory.ts. Confirm brand, title, logo, favicon, privacy copy and disclosures.

In inventory.ts set contact.email or contact.whatsapp (international digits only, takes precedence), phone, address, map (directions URL), embed (approved map iframe URL) and socials. Without a recipient the form prepares a local draft. Verify the handoff on the actual sales accounts.

Populate projects with verified records and brochure paths. Add supplements by project ID with specifications (label/value pairs including configurations, areas and amenities), plans (floor or master plan labels mapped to image paths), progress, location and disclosure. Set project image selections in Gallery. Supply approved stats and milestones. Leadership, reviews, approvals and delivery history were not supplied. Keep these claims off the site until verified.


## Properties

Use #/properties and #/properties/:propertySlug. The three demonstration homes illustrate apartment concepts only. Replace inventory in inventory.ts with approved records before publishing. Each project ID resolves to its existing project record. Standalone properties can omit project and supply location, type and status directly. Keep construction status separate from availability. Enter area in square feet and supply only applicable verified specs. The first three featured homes appear on the homepage.

Use at least three distinct photo keys per record, with .webp, -sm.webp and -card.webp variants in public. The dining concept is public/grove-close.webp, created using the built-in image tool with property-prompt.txt. Floor plans take a label and image src. Add approved amenities, directions, map embed, tour, video, interactivePlan and brochure only when available. Update concept disclosures when replacing demonstration inventory. No enquiry is sent without a configured recipient.

After npm run build, run node property-test.cjs for the current sample data. Run node density-audit.cjs density-review for layout measurements in Edge. For 3D verification see MOTION.md.

## Virtual tour update

Open the site with npm ci and npm run dev, or run npm run preview to serve an existing dist build. Use the localhost URL printed by Vite. Publish the contents of dist on a static HTTP host.

- The homepage opens Properties directly with Find a home. Virtual tour opens the selected development. The Grove uses a three-scene photo tour with swipe, controls and optional playback.
- On Properties the top Virtual tour opens the Horizon tower selector. The card buttons are shortcuts to sample plans. Terrace Home opens B–801 and Sunset Home opens B–802. Use the top breadcrumbs to change level, building or home.
- Start at #/tour/horizon. Click a building, then a floor band, then a home in the 3D plan. The matching buttons support touch and keyboards. The model supports rotation, zoom, camera reset and a 2D fallback. Select the balcony for an illustrative terrace image.
- A sample deep link is #/tour/horizon/B/8/2. Compare holds up to three choices in session storage. Share copies the current route, so share from a deployed website. Local file and localhost URLs only work on the same device.
- Schedule a visit carries the example unit into the existing contact draft. Add verified sales contact details in inventory.ts to enable the existing WhatsApp or email handoff. This form does not reserve a unit.

### Concept content and replacement

All exterior imagery under tour/ is generated for this demonstration. The sample is unrelated to MK One inventory. The tower view uses SVG selection areas over two WebP images. The 3D floor and unit views use a Three.js orthographic camera and instanced geometry. There is no third-party tour embed, live availability API, 360° interior capture or floor-specific view photography.

The three towers, thirteen selectable floors, four homes per floor, orientations, measurements and two mirrored layouts are illustrative and repeat across levels. Before publication obtain approved elevations, the master plan, floor-specific home schedules, dimensions and balcony views. Update tour/data.ts for tower shapes, facade pixel bands, routes and sample homes, tour/geometry.ts and tour/Plans.tsx for the actual layouts and selectable volumes, and tour/Tour.tsx for room dimensions, counts and view images. Update the home mapping in tour/Launch.tsx and inventory.ts together. Keep the concept disclosure until verified.

### Verification

After building, run node tour-test.cjs, node property-test.cjs and npm test. The suites default to Edge or accept BROWSER_PATH pointing to Chromium. The tour test uses local enquiry draft mode and should be run with the supplied sample data and no sales recipient.

## Horizon design update

The illustrated towers are direct selection targets. Click or tap a building, or tab to a tower and press Enter. The overview displays three unlabelled buildings. Floor selection shows only the chosen tower. Use the arrows or the Tower menu to switch, or go back to the overview. The single facade uses one shared concept design for all three towers. The selected tower ID determines the apartment code and enquiry details.

The Horizon tour styles are in tour/tour.css and tour/journey.css. The 3D floor finishes, lighting and furniture are generated locally with Three.js and canvas textures. Edit tour/geometry.ts for room fittings and tour/finishes.ts for materials, rugs and surface detail. The 2D view uses the same geometry with simplified finishes. These are illustrative cutaways with sample dimensions.

## Walkthrough and 360° tower view

Run `npm ci` and `npm run dev` from the extracted folder. Use the URL Vite prints and append `#/tour/horizon` for the tower selector, or `#/tour/horizon/B/8/1` to try a 2 BHK unit directly. The included dist folder is the production build and can be served over HTTP.

- Open **360° tower view** on the tower or floor screen. Drag to orbit, pinch or use the zoom controls, or choose **Auto orbit**. On the overview, select a building in the model to open its floor selector. The selected tower also has a separate orbit view.
- Select an apartment and choose **Walk through this home**. After the front door opens, the guided visit begins automatically. Choose a room or drag to take control. With reduced motion or Skip entry, select Guided walk to begin. Use Pause and Resume as needed.
- Drag to look around. Tap the floor, hold the on-screen walking button, or use W/A/S/D to move. Left and right arrows turn the camera. Close the viewer or press Escape to return.
- The interactive views require WebGL 2. Hardware acceleration is recommended. The original image selectors and 2D plans remain available without WebGL.

The 360° model uses the supplied elevation as a façade texture. Other elevations, the setting and the furnished interiors are illustrative. There are no measured scans or panoramic photographs of the built property. Use verified project assets before presenting these views as actual site conditions.

The viewer lives in tour/Visit.tsx. The exterior, home and movement logic are in tour/estate.ts, tour/home.ts and tour/route.ts. After changing a layout, run `node route-test.cjs` to check clearance and step continuity. After building, run `node tour-test.cjs` and `node visit-test.cjs` to check the tour in a browser. The browser tests use Edge by default or accept BROWSER_PATH.

## Movement and compass

- Choosing a floor animates the elevation towards that level. Choosing a home moves the 3D camera to the corresponding unit or frames the same area in 2D. The N/E/S/W compass rotates as you turn. North is the top of the unrotated plan. Apartment facing describes the direction looking out of the entrance. The visitor faces the opposite direction while walking in.
- The entrance animation starts in the corridor. The lever turns, the numbered apartment door swings inward and the camera moves through. Use Skip entry or the circular arrow beside Guided walk to replay. System reduced motion skips automatic arrival sequences. Drag, tap to walk, select a room, or use keyboard controls.
- The walkthrough uses locally rendered geometry, adaptive resolution and static shadow maps on accelerated graphics. Browser performance varies. Enable hardware acceleration for WebGL 2. The furnished 2D plans remain accessible without 3D support.
- The compass is relative to the sample design. Replace the concept orientation with the survey bearing and verify entrance directions per unit before external use. The interior is a model and the exterior is a visualisation. Neither is evidence of an existing building or view. The sample inventory includes north- and south-facing entrances.
- Run node journey-test.cjs after building for a north-facing apartment, entrance replay, skip, compass rotation and return. Use node route-test.cjs for navigation clearance and node visit-test.cjs for touch controls. The default test browser is Microsoft Edge. Set BROWSER_PATH to a local Chromium executable if needed.

## Continuous arrival

The tour starts with all three buildings and isolates the selected tower. The floor selector prepares the floor view while you look at the elevation. After selecting a level, the view moves directly into the measured band and blends into the rendered plan. Selecting an apartment projects its centre from the current camera and frames it while the destination becomes visible. The new canvas stays mounted after navigation. The exterior is still an illustrated elevation. The transition to the cutaway uses aligned layers and a crossfade.

The first-person tour uses room-to-room navigation with turns, pauses and doors that swing open as you approach. Skip entry or turn on reduced motion for manual exploration. The compass shows design orientation. Dwell and turn timing are in tour/Visit.tsx, the doors are in tour/RoomDoors.ts and material generation is in tour/finishes.ts. Run node continuity-test.cjs after building to check canvas retention and the guided handoff in A–801. The separate HTML demo opens directly at the tour. Close it to browse properties, then use Home to view the new introduction.
To generate a fresh standalone preview from the project root after npm ci, run node export-preview.mjs. This writes AvaraAtelier.html in the same folder.
