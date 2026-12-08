# Navigation speed measurements

Measured on 2026-12-07 using Chrome DevTools Protocol, Performance Timeline paint entries, and Resource Timing. The baseline was copied before edits. Both versions ran from the same localhost fixture server at 1440 × 900 with the same auth/data responses, fonts, and CDN bundles. These are single-pass measurements and do not represent live Supabase or Internet latency.

The cold runs cleared the browser HTTP cache before each link. The warm runs visited all targets first and focused each target link before clicking to exercise intent prefetch. The localhost server did not gzip assets. Request cells show network transfers / total resource entries, including the HTML navigation. Version checks scheduled after the measurement window are excluded.

## Click to paint

The first-contentful-paint (FCP) entry and the first frame after fresh authorization are different signals. The authorized frame is the second animation-frame callback after the guard reveals the page. A dash means headless Chrome did not report that paint entry during the observation window. LCP is relative to start of the destination navigation, excluding any delay before navigation.

| Route | Cache | Click → FCP ms | Click → authorized frame ms | LCP ms | CLS |
|---|---|---:|---:|---:|---:|
| Dashboard → Performance | cold | 639 → 266 | 513 → 413 | 1372 → 708 | 0.011 → 0.037 |
| Dashboard → Performance | warm | 1069 → 289 | 339 → 275 | 896 → 288 | 0.011 → 0.037 |
| Performance → Requests (Tasks) | cold | — → 1302 | 441 → 1161 | — → 1536 | 0.000 → 0.000 |
| Performance → Requests (Tasks) | warm | — → 454 | 290 → 195 | — → 452 | 0.000 → 0.000 |
| Requests → Reports | cold | — → 629 | 675 → 617 | — → 628 | 0.000 → 0.001 |
| Requests → Reports | warm | — → 430 | 549 → 179 | — → 428 | 0.000 → 0.000 |

## Payload and requests

JavaScript/CSS payload counts external resource body bytes. Several inline scripts moved from HTML to deferred files, so the external payload column alone does not measure the full change in page weight. Warm JavaScript/CSS transfer was 71,109 → 0 bytes on each measured destination. Intent-prefetch requests can appear as separate source-page entries without transferring a second copy to the destination.

| Page | External JS/CSS bytes before → after | Cold requests before → after | Warm requests before → after |
|---|---:|---:|---:|
| Dashboard | 483,676 → 501,686 | 22 / 22 → 23 / 23 | 5 / 21 → 1 / 24 |
| Performance | 696,375 → 716,046 | 22 / 22 → 23 / 23 | 5 / 21 → 1 / 24 |
| Requests (Tasks) | 1,367,420 → 612,548 | 27 / 27 → 26 / 26 | 5 / 26 → 1 / 27 |
| Reports | 705,056 → 583,467 | 27 / 27 → 27 / 27 | 5 / 26 → 1 / 28 |

Dashboard direct entry after the patch recorded FCP/LCP of 1,476/1,524 ms cold and 304/336 ms warm. Chrome did not record those baseline entries in this run. Dashboard CLS was 0.000 → 0.002 cold and 0.000 → 0.001 warm.

The 150 ms warm target was not met. Warm authorized paint improved on all three measured hops, while cold Tasks was slower in this single pass even with substantially less JavaScript. Fresh authentication, stylesheet/application rendering, and above-the-fold charts remain on the relevant critical paths. A live normal-connection timing was not measured.

## Browser checks

- Chrome opened all 17 app pages with the local fixture without captured errors or local 404s. Reduced motion and the on-demand Weekly Report chart rendering also passed.
- Firefox verified intent prefetch, an unprevented native click, and visible content after Back navigation.
- The route suite passed 706 checks. Register core tests passed.

## Authorization and loading choices

- Protected destinations use prefetch only. Fresh session, profile, optional register permission, and MFA checks still gate protected rendering. No cached profile or permission grants are used as authority or displayed before revalidation.
- Role and optional register-permission lookups run concurrently once the session exists. Existing page data dependencies were preserved; queries that wait for authorization still wait.
- Tasks, Requests Analytics, and Weekly Report reuse their loading UI and 200 ms progress threshold. Performance renders KPIs eagerly and initializes Company and Overall Progress charts near the viewport or before printing.
- The attempted native cross-document snapshots were removed after the intermediate Chrome measurements showed a regression. Navigation uses ordinary links, with a best-effort 80 ms fade-out and a 140 ms arrival effect. There is no click timer or animation-end gate.
