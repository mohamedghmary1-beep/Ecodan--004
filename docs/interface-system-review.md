
# Interface system review

The interface keeps the existing ECODAN identity, route map, and Supabase authorization flow. The shared shell adds a permission-filtered command dialog, compact detail breadcrumbs, an appearance selector, sticky translucent headers, and a bottom-sheet navigation drawer on small screens. The previous lightweight navigation animation remains in use. Native cross-document snapshots were disabled in the earlier speed patch after they delayed navigation.

## Tokens and cleanup

| Area | Before | After |
|---|---|---|
| Font families | Inter and Cairo, system fallback | Same families, antialiasing and Inter cv11/ss01, tighter titles and tabular data |
| Literal palette colors in theme.css | 21 | 26 |
| Literal hex colors outside theme.css in active shared CSS | 0 | 0 |
| Background and cards | #f3f7ff, 14px | #f5f7fb, 16px |
| Dark surfaces | No shared mode | #0b1220 page, #111a2e cards, #e6edf8 text, #8fa3c4 muted, #4c8dff accent |
| Control geometry | Mixed legacy overrides | 40px controls, 10px radii, 36px icon controls and 44px mobile targets |
| Motion | 80/140ms navigation plus older page and hero animations | Same navigation timing, 120/160ms shared interactions, removed redundant header/hero/task animations |

Removed unused section-chip rules and competing typography/control defaults in apple-ui.css, the old decorative Performance masthead art, and replaced the Tasks filter highlight with the shared segmented thumb. No files were deleted. Existing page-specific form, chart and print styles remain where they serve domain workflows. Legacy colors embedded in chart and widget JavaScript are separate from the CSS count, as recorded in ui-polish-audit.md. Print-only headings and document layouts remain available.

## Browser validation

- 228 local-fixture screenshots across 17 application pages and both login URLs, at 1440px, 1024px, and 390px, with English and Arabic in light and dark modes.
- The final screenshot passes recorded no local 404s, JavaScript errors, or horizontal page overflow. Weekly Report's offscreen print staging was moved outside the RTL scroll extent.
- Chrome interaction checks passed for Ctrl+K, fuzzy matching, search navigation, restricted search results, Escape, appearance persistence, system preference changes, print theme restoration, mobile drawer, toast count, and modal focus.
- The route suite passed 2,664 checks. Register core tests passed.
- Profiles and protected data are still revalidated. Only a presentation preference is stored for first paint. Protected pages are eligible for intent prefetch, not prerender. Existing language loading remains early so document direction is available before rendering.
- Live Supabase sessions, uploads, and production deployment were outside the local fixture validation.

## Warm navigation sample

Chrome DevTools Protocol and the same local fixture server were used for this sample. The authorized-frame marker is the second frame after the guard reveals the page. Browser paint entries are separate and can occur later in headless Chrome.

| Hop | Earlier speed-patch authorized frame | Current authorized frame | Current FCP | Current CLS |
|---|---:|---:|---:|---:|
| Dashboard → Performance | 275ms | 153ms | 422ms | 0.017 |
| Performance → Tasks | 195ms | 242ms | 846ms | 0 |
| Tasks → Weekly Report | 179ms | 269ms | 898ms | 0 |

The earlier figures are from navigation-speed-report.md, not a controlled pre-theme Lighthouse run. This sample did not reach 150ms on all hops. Warm JS/CSS network transfers remained zero for all three destinations. No comparable Lighthouse before/after scores were recorded.

