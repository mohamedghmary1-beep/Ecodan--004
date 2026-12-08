# Language and direction audit

Baseline e664538.

The active locale is stored as portalLang. The old root update was already language-aware, but Approvals, Contractor Submit, Permissions and Team Overview forced direction:rtl on body. The Final Approval alias opens Approvals, so English inherited RTL regardless of the document root. The register and shared report helpers also forced LTR in parts of Arabic pages.

## HTML before and after

| Page | Before lang | Before dir | Mismatch | Finding | After static lang/dir |
|---|---|---|---|---|---|
| 404.html | en | — | — | Static default | en / ltr |
| contractor-submit.html | en | — | — | Static default | en / ltr |
| index.html | en | — | — | Container direction differs | en / ltr |
| pages/_backup/performance.old.html | en | ltr | — | Archived | en / ltr |
| pages/approvals.html | en | — | Yes | Body forces RTL in both languages | en / ltr |
| pages/contractor-submit.html | ar | — | Yes | Body forces RTL in both languages | en / ltr |
| pages/engineer-review.html | en | — | — | Static default | en / ltr |
| pages/excavation.html | ar | rtl | — | Static default | en / ltr |
| pages/final-approval.html | en | — | — | Static default | en / ltr |
| pages/general_by_activity.html | ar | rtl | — | Static default | en / ltr |
| pages/home.html | en | — | — | Static default | en / ltr |
| pages/index.html | en | — | — | Static default | en / ltr |
| pages/issue-risk-editor.html | en | ltr | — | Static default | en / ltr |
| pages/issue-risk-register.html | en | ltr | — | Static default | en / ltr |
| pages/pages/approvals.html | en | — | — | Static default | en / ltr |
| pages/pages/contractor-submit.html | en | — | — | Static default | en / ltr |
| pages/pages/engineer-review.html | en | — | — | Static default | en / ltr |
| pages/pages/excavation.html | en | — | — | Static default | en / ltr |
| pages/pages/final-approval.html | en | — | — | Static default | en / ltr |
| pages/pages/general_by_activity.html | en | — | — | Static default | en / ltr |
| pages/pages/home.html | en | — | — | Static default | en / ltr |
| pages/pages/issue-risk-editor.html | en | — | — | Static default | en / ltr |
| pages/pages/issue-risk-register.html | en | — | — | Static default | en / ltr |
| pages/pages/performance.html | en | — | — | Static default | en / ltr |
| pages/pages/permissions.html | en | — | — | Static default | en / ltr |
| pages/pages/settings.html | en | — | — | Static default | en / ltr |
| pages/pages/summary.html | en | — | — | Static default | en / ltr |
| pages/pages/task-list.html | en | — | — | Static default | en / ltr |
| pages/pages/team_overview.html | en | — | — | Static default | en / ltr |
| pages/pages/weekly_report.html | en | — | — | Static default | en / ltr |
| pages/pages/weekly_report_view.html | en | — | — | Static default | en / ltr |
| pages/performance-consolidated.html | en | ltr | — | Static default | en / ltr |
| pages/performance.html | en | ltr | — | Static default | en / ltr |
| pages/permissions.html | ar | — | Yes | Body forces RTL in both languages | en / ltr |
| pages/requests-summary.html | en | ltr | — | Static default | en / ltr |
| pages/settings.html | en | ltr | — | Static default | en / ltr |
| pages/summary.html | ar | rtl | — | Static default | en / ltr |
| pages/task-list.html | en | — | — | Static default | en / ltr |
| pages/team_overview.html | en | — | Yes | Body forces RTL in both languages | en / ltr |
| pages/weekly_report.html | ar | rtl | — | Static default | en / ltr |
| pages/weekly_report_view.html | ar | rtl | — | Static default | en / ltr |

For the active pages, en/ltr is only the fallback markup. The same blocking language script is loaded before page styles and applies a stored Arabic choice before first paint. No live page contains an explicit en/ar or LTR/RTL override on a body or descendant. The archive and its legacy language dependency remain untouched.

## Declaration counters

| CSS property or function | Before | After |
|---|---:|---:|
| border-left | 5 | 0 |
| border-right | 4 | 0 |
| border-right-color | 2 | 0 |
| direction | 8 | 2 |
| left | 23 | 0 |
| margin-left | 2 | 0 |
| margin-right | 3 | 0 |
| padding-left | 2 | 0 |
| padding-right | 2 | 0 |
| right | 22 | 0 |
| text-align | 24 | 0 |
| translatex | 3 | 4 |

These counters include active shared CSS and inline styles, excluding the archive. Logical alignment uses the inherited document direction. Horizontal CSS transforms that remain are multiplied by the shared direction sign. Vertical effects do not need mirroring.

## Remaining intentional exceptions

- The email, URL, date, datetime and number controls and the isolated numbers in analytics use LTR value order. Their position and text alignment follow their surrounding page.
- The MFA secret and numeric code remain LTR and centered. This preserves value order.
- Excavation pins use physical x/y coordinates relative to the supplied plan. Mirroring the x coordinate would move a pin to a different location.
- Chart.js canvas padding and DOMRect coordinates use physical coordinates by API design. The segmented control derives start-relative travel from its actual DOMRect before applying the direction multiplier.
- Chart.js legends and tooltips follow locale direction. Time and value axes retain the existing chronological and numeric order.
- Desktop notification popovers anchor to the sidebar inline edge. Mobile uses the available viewport width.

## Before: declaration inventory

| File | Line | Declaration or override |
|---|---:|---|
| index.html | 82 | right:24px |
| index.html | 86 | right:auto |
| index.html | 87 | left:24px |
| index.html | 242 | left:14px |
| index.html | 247 | left:auto |
| index.html | 248 | right:14px |
| index.html | 439 | <input type="email" dir="ltr" |
| index.html | 472 | <input type="email" dir="ltr" |
| pages/_backup/performance.old.html | 186 | text-align:left |
| pages/approvals.html | 68 | direction:rtl |
| pages/approvals.html | 129 | border-right:5px solid var(--warning) |
| pages/approvals.html | 132 | border-right-color:var(--success) |
| pages/approvals.html | 133 | border-right-color:var(--danger) |
| pages/approvals.html | 304 | border-right:5px solid var(--warning) |
| pages/contractor-submit.html | 70 | direction:rtl |
| pages/general_by_activity.html | 133 | left:20px |
| pages/general_by_activity.html | 136 | left:auto |
| pages/general_by_activity.html | 136 | right:20px |
| pages/general_by_activity.html | 177 | right:18px |
| pages/general_by_activity.html | 183 | right:auto |
| pages/general_by_activity.html | 183 | left:18px |
| pages/general_by_activity.html | 199 | padding-left:16px |
| pages/general_by_activity.html | 200 | padding-right:16px |
| pages/home.html | 126 | border-right:1px solid var(--border) |
| pages/home.html | 275 | border-left:5px solid var(--primary) |
| pages/home.html | 379 | margin-right:5px |
| pages/home.html | 419 | border-right:none |
| pages/home.html | 486 | text-align:right |
| pages/performance-consolidated.html | 152 | text-align:left |
| pages/permissions.html | 61 | direction:rtl |
| pages/permissions.html | 77 | text-align:right |
| pages/permissions.html | 77 | right:0 |
| pages/permissions.html | 91 | text-align:right !important |
| pages/requests-summary.html | 152 | text-align:left |
| pages/summary.html | 200 | left:20px |
| pages/summary.html | 204 | left:auto |
| pages/summary.html | 205 | right:20px |
| pages/summary.html | 219 | right:18px |
| pages/summary.html | 226 | right:auto |
| pages/summary.html | 227 | left:18px |
| pages/summary.html | 244 | padding-left:16px |
| pages/summary.html | 245 | padding-right:16px |
| pages/summary.html | 255 | left:0 |
| pages/summary.html | 256 | right:0 |
| pages/task-list.html | 575 | left:50% |
| pages/task-list.html | 576 | translateX(-50%) |
| pages/task-list.html | 796 | left:50% |
| pages/task-list.html | 828 | left:-9px |
| pages/team_overview.html | 70 | direction:rtl |
| pages/team_overview.html | 165 | text-align:right |
| pages/weekly_report.html | 141 | left:6px |
| pages/weekly_report.html | 185 | right:28px |
| pages/weekly_report.html | 262 | left:-99999px |
| pages/weekly_report.html | 305 | text-align:left |
| pages/weekly_report.html | 395 | left:auto |
| pages/weekly_report_view.html | 96 | text-align:right |
| pages/weekly_report_view.html | 146 | text-align:left |
| shared/issue-risk-register.css | 3 | direction:ltr!important |
| shared/issue-risk-register.css | 3 | text-align:left!important |
| shared/issue-risk-register.css | 5 | direction:ltr |
| shared/issue-risk-register.css | 5 | text-align:left |
| shared/issue-risk-register.css | 11 | margin-left:auto |
| shared/issue-risk-register.css | 26 | right:13px |
| shared/issue-risk-register.css | 30 | border-left:3px solid var(--blue-400) |
| shared/issue-risk-register.css | 33 | left:50% |
| shared/issue-risk-register.css | 33 | left:0 |
| shared/issue-risk-register.css | 33 | right:0 |
| shared/issue-risk-register.css | 34 | text-align:left |
| shared/issue-risk-register.css | 43 | text-align:left |
| shared/issue-risk-register.css | 52 | margin-right:auto |
| shared/issue-risk-register.css | 61 | margin-right:auto |
| shared/issue-risk-register.css | 61 | margin-left:10px |
| shared/issue-risk-register.css | 127 | text-align:left |
| shared/issue-risk-register.css | 160 | text-align:left!important |
| shared/issue-risk-register.css | 218 | border-left:3px solid var(--blue-400)!important |
| shared/issue-risk-register.css | 314 | right:14px |
| shared/issue-risk-register.css | 356 | right:8px |
| shared/issue-risk-register.css | 387 | border-left:2px solid var(--blue-400)!important |
| shared/login.css | 81 | right:24px |
| shared/login.css | 85 | right:auto |
| shared/login.css | 86 | left:24px |
| shared/login.css | 166 | right:24px |
| shared/login.css | 170 | right:auto |
| shared/login.css | 171 | left:24px |
| shared/page-transitions.css | 51 | translateX(-100%) |
| shared/page-transitions.css | 52 | translateX(380%) |
| shared/print-frame.css | 23 | direction:ltr!important |
| shared/print-frame.css | 30 | text-align:right!important |
| shared/register-inline-editor.css | 23 | text-align:left |
| shared/register-integration.css | 1 | direction:ltr |
| shared/register-integration.css | 1 | text-align:left |
| shared/register-integration.css | 6 | text-align:left |
| shared/register-print-sheet.css | 18 | text-align:right |
| shared/register-print-trim.css | 16 | text-align:left!important |
| shared/register-print-trim.css | 17 | text-align:left!important |
| shared/register-print-trim.css | 22 | text-align:left!important |
| shared/register-print-trim.css | 35 | border-left:1.6mm solid var(--red) |
| shared/register-print-trim.css | 40 | left:0 |
| shared/register-report-print.css | 31 | text-align:left |
| shared/register-report-print.css | 59 | left:50%!important |
| shared/register-report-print.css | 59 | right:auto!important |
| shared/register-report-print.css | 60 | left:0!important |
| shared/register-report-print.css | 60 | right:0!important |

## After: matching declarations

| File | Line | Declaration or override |
|---|---:|---|
| pages/task-list.html | 576 | translateX(calc(-50% * var(--dir) |
| shared/app-sidebar.css | 440 | translateX(calc(-102% * var(--dir) |
| shared/page-transitions.css | 51 | translateX(calc(-100% * var(--dir) |
| shared/page-transitions.css | 52 | translateX(calc(380% * var(--dir) |
| shared/theme.css | 230 | direction: ltr |
| shared/theme.css | 237 | direction: ltr |

## Files changed

- 404.html
- contractor-submit.html
- index.html
- pages/approvals.html
- pages/contractor-submit.html
- pages/engineer-review.html
- pages/excavation.html
- pages/final-approval.html
- pages/general_by_activity.html
- pages/home.html
- pages/index.html
- pages/issue-risk-editor.html
- pages/issue-risk-register.html
- pages/pages/approvals.html
- pages/pages/contractor-submit.html
- pages/pages/engineer-review.html
- pages/pages/excavation.html
- pages/pages/final-approval.html
- pages/pages/general_by_activity.html
- pages/pages/home.html
- pages/pages/issue-risk-editor.html
- pages/pages/issue-risk-register.html
- pages/pages/performance.html
- pages/pages/permissions.html
- pages/pages/settings.html
- pages/pages/summary.html
- pages/pages/task-list.html
- pages/pages/team_overview.html
- pages/pages/weekly_report.html
- pages/pages/weekly_report_view.html
- pages/performance-consolidated.html
- pages/performance.html
- pages/permissions.html
- pages/requests-summary.html
- pages/settings.html
- pages/summary.html
- pages/task-list.html
- pages/team_overview.html
- pages/weekly_report.html
- pages/weekly_report_view.html
- shared/app-shell.js
- shared/app-sidebar.css
- shared/app-sidebar.js
- shared/auth-guard.js
- shared/chart-theme.js
- shared/components.css
- shared/issue-risk-register.css
- shared/lang.js
- shared/login.css
- shared/notify.js
- shared/page-scripts/approvals.js
- shared/page-scripts/performance-consolidated.js
- shared/page-scripts/requests-summary.js
- shared/page-scripts/weekly_report.js
- shared/page-transitions.css
- shared/print-frame.css
- shared/register-inline-editor.css
- shared/register-integration.css
- shared/register-integration.js
- shared/register-print-sheet.css
- shared/register-print-trim.css
- shared/register-report-print.css
- shared/theme.css
- tests/direction-browser.cjs
- docs/direction-audit.md
