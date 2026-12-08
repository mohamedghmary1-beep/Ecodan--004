# Visual audit before polish

| Page | Header | Inline style blocks | Shared CSS and JS references |
|---|---|---:|---|
| contractor-submit.html | redirect | 0 | — |
| index.html | login | 1 | lang.js, cache-buster.js, mfa.js, design-system.css, apple-ui.css, login.css, mdceo-ui.css |
| pages/approvals.html | page heading | 1 | lang.js, cache-buster.js, auth-guard.js, notify.js, design-system.css, apple-ui.css, mdceo-ui.css, app-sidebar.css, app-sidebar.js |
| pages/contractor-submit.html | page heading | 1 | lang.js, cache-buster.js, auth-guard.js, notify.js, design-system.css, apple-ui.css, mdceo-ui.css, app-sidebar.css, app-sidebar.js |
| pages/engineer-review.html | redirect | 1 | lang.js, design-system.css, apple-ui.css, mdceo-ui.css |
| pages/excavation.html | page heading | 1 | lang.js, cache-buster.js, auth-guard.js, notify.js, design-system.css, apple-ui.css, mdceo-ui.css, app-sidebar.css, app-sidebar.js |
| pages/final-approval.html | redirect | 1 | lang.js, design-system.css, apple-ui.css, mdceo-ui.css |
| pages/general_by_activity.html | page heading | 1 | lang.js, cache-buster.js, auth-guard.js, notify.js, design-system.css, apple-ui.css, mdceo-ui.css, app-sidebar.css, app-sidebar.js |
| pages/home.html | page heading | 1 | lang.js, cache-buster.js, auth-guard.js, notify.js, design-system.css, apple-ui.css, mdceo-ui.css, app-sidebar.css, app-sidebar.js |
| pages/index.html | login | 1 | lang.js, cache-buster.js, mfa.js, design-system.css, apple-ui.css, login.css, mdceo-ui.css |
| pages/issue-risk-editor.html | page heading | 0 | lang.js, design-system.css, apple-ui.css, issue-risk-register.css, notify.js, auth-guard.js, register-core.js, issue-risk-editor.js, mdceo-ui.css, app-sidebar.css, app-sidebar.js |
| pages/issue-risk-register.html | page heading | 0 | lang.js, design-system.css, apple-ui.css, issue-risk-register.css, notify.js, auth-guard.js, register-core.js, register-inline-editor.css, register-inline-editor.js, issue-risk-register.js, register-schedule-import.js, mdceo-ui.css, print-frame.css, register-print-trim.css, app-sidebar.css, app-sidebar.js, register-integration.js |
| pages/performance-consolidated.html | report topbar | 3 | lang.js, cache-buster.js, auth-guard.js, notify.js, design-system.css, apple-ui.css, mdceo-ui.css, app-sidebar.css, app-sidebar.js |
| pages/performance.html | masthead | 0 | lang.js, cache-buster.js, auth-guard.js, notify.js, performance-dashboard.js, performance-dashboard.css, app-sidebar.css, app-sidebar.js |
| pages/permissions.html | page heading | 1 | lang.js, cache-buster.js, auth-guard.js, design-system.css, apple-ui.css, mdceo-ui.css, app-sidebar.css, app-sidebar.js |
| pages/requests-summary.html | report topbar | 2 | lang.js, cache-buster.js, auth-guard.js, notify.js, design-system.css, apple-ui.css, mdceo-ui.css, app-sidebar.css, app-sidebar.js |
| pages/settings.html | settings heading | 1 | lang.js, design-system.css, apple-ui.css, mdceo-ui.css, notify.js, auth-guard.js, account-settings.js, app-sidebar.css, app-sidebar.js |
| pages/summary.html | page heading | 1 | lang.js, cache-buster.js, auth-guard.js, notify.js, design-system.css, apple-ui.css, mdceo-ui.css, app-sidebar.css, app-sidebar.js |
| pages/task-list.html | page heading | 1 | lang.js, cache-buster.js, auth-guard.js, notify.js, design-system.css, apple-ui.css, task-cards.css, mdceo-ui.css, app-sidebar.css, app-sidebar.js, register-integration.js |
| pages/team_overview.html | page heading | 1 | lang.js, cache-buster.js, auth-guard.js, notify.js, design-system.css, apple-ui.css, mdceo-ui.css, app-sidebar.css, app-sidebar.js |
| pages/weekly_report.html | report topbar | 1 | lang.js, cache-buster.js, auth-guard.js, notify.js, design-system.css, apple-ui.css, mdceo-ui.css, register-report-print.css, register-report-print.js, app-sidebar.css, app-sidebar.js |
| pages/weekly_report_view.html | report topbar | 1 | lang.js, cache-buster.js, auth-guard.js, notify.js, design-system.css, apple-ui.css, mdceo-ui.css, app-sidebar.css, app-sidebar.js |
| pages/pages/approvals.html | redirect | 0 | — |
| pages/pages/contractor-submit.html | redirect | 0 | — |
| pages/pages/engineer-review.html | redirect | 0 | — |
| pages/pages/excavation.html | redirect | 0 | — |
| pages/pages/final-approval.html | redirect | 0 | — |
| pages/pages/general_by_activity.html | redirect | 0 | — |
| pages/pages/home.html | redirect | 0 | — |
| pages/pages/issue-risk-editor.html | redirect | 0 | — |
| pages/pages/issue-risk-register.html | redirect | 0 | — |
| pages/pages/performance.html | redirect | 0 | — |
| pages/pages/permissions.html | redirect | 0 | — |
| pages/pages/settings.html | redirect | 0 | — |
| pages/pages/summary.html | redirect | 0 | — |
| pages/pages/task-list.html | redirect | 0 | — |
| pages/pages/team_overview.html | redirect | 0 | — |
| pages/pages/weekly_report.html | redirect | 0 | — |
| pages/pages/weekly_report_view.html | redirect | 0 | — |

## Shared CSS

- shared/app-sidebar.css
- shared/apple-ui.css
- shared/design-system.css
- shared/issue-risk-register.css
- shared/login.css
- shared/mdceo-ui.css
- shared/performance-dashboard.css
- shared/print-frame.css
- shared/register-inline-editor.css
- shared/register-integration.css
- shared/register-print-sheet.css
- shared/register-print-trim.css
- shared/register-report-print.css
- shared/task-cards.css

## Typography and components

- Font-family values: "Inter","Segoe UI",Roboto,Arial,sans-serif!important, 'Cairo', 'Tajawal', sans-serif !important, 'IBM Plex Mono', monospace !important, 'Segoe UI', system-ui, -apple-system, sans-serif, 'Segoe UI', system-ui, sans-serif, 'Segoe UI',system-ui,-apple-system,sans-serif, 'Segoe UI',system-ui,sans-serif, 'Tajawal', 'Cairo', 'Segoe UI', system-ui, -apple-system, sans-serif !important, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Tajawal', sans-serif !important, Arial,'Segoe UI',sans-serif!important, Arial,sans-serif, Inter, system-ui, sans-serif, inherit, inherit !important, var(--app-font), var(--app-font) !important
- Common sizes: [('12px', 115), ('13px', 97), ('11px', 94), ('14px', 70), ('15px', 26), ('8px', 24), ('16px', 24), ('10px', 22), ('9px', 20), ('20px', 16), ('19px', 16), ('17px', 14), ('18px', 14), ('26px', 13), ('22px', 12), ('21px', 10), ('24px', 9), ('7px', 9), ('28px', 7), ('25px', 6)]
- Radius values: [('8px', 84), ('6px', 53), ('12px', 46), ('999px', 43), ('10px', 37), ('20px', 17), ('14px', 15), ('7px', 12), ('16px', 11), ('9px', 9), ('4px', 7), ('18px', 7), ('2px', 5), ('5px', 4), ('30px', 4), ('13px', 4), ('24px', 3), ('15px', 2), ('99px', 1), ('22px', 1)]
- Several shared layers set card shadows, button weights and borders, input heights, and header/table colors. Per-page styles repeat these controls and switch between centered legacy report headers, generic headers, and the newer dashboard masthead.
- Layout wrappers use different widths and padding. The sidebar uses 140px and 56px rails.

## Distinct legacy CSS hex colors (455)

`#000`, `#00000004`, `#00000008`, `#0000000d`, `#00000012`, `#00000015`, `#0021c5`, `#002bff`, `#002bff24`, `#00338803`, `#005bb5`, `#0066cc`, `#0071e3`, `#0071e355`, `#0077ed`, `#007fff`, `#007fff1a`, `#007fff33`, `#007fff44`, `#007fff55`, `#00824a`, `#008748`, `#047857`, `#059669`, `#065f46`, `#07111bbf`, `#07865d`, `#079e71`, `#08378a`, `#0939ee`, `#0b2057`, `#0b2a6f`, `#0b3689`, `#0d368a`, `#0d47a1`, `#0d9668`, `#0ea5e9`, `#0f172a`, `#0f1b33`, `#0f2447`, `#0f3d99`, `#10151dbb`, `#101820`, `#10234f`, `#102d68`, `#1032b9`, `#103484`, `#103b82`, `#1048b8`, `#10b981`, `#11a982`, `#123d83`, `#123d91`, `#12469d`, `#14213d`, `#14213d38`, `#14213d66`, `#153f87`, `#15803d`, `#163e80`, `#166534`, `#16803c`, `#16a34a`, `#16ac76`, `#16ae6b`, `#16af39`, `#17284a08`, `#17284a12`, `#172b4d`, `#172f68`, `#173d7a08`, `#173d7a0a`, `#173d7a13`, `#173d83`, `#173f7f`, `#17418d`, `#174caa`, `#182b55`, `#18345f`, `#183d7a0a`, `#193c7806`, `#193c7808`, `#193c7810`, `#193c7815`, `#193c7826`, `#19a15f`, `#1a48a509`, `#1a56c4`, `#1a56c4df`, `#1a56db`, `#1b56b01a`, `#1b5fa8`, `#1c3558`, `#1d1d1f`, `#1d4ed8`, `#1d6b3c`, `#1e293b`, `#1e2a4a`, `#1e3a8a`, `#1e40af`, `#1e40af1a`, `#1e7b3a`, `#1fa971`, `#20ad79`, `#213b68`, `#222a38`, `#22c55e`, `#23c995`, `#243b75`, `#244f9e`, `#245599`, `#248a3d`, `#254bcf`, `#2563eb`, `#26457d`, `#2860b7`, `#2866c9`, `#2875f5`, `#294c7d`, `#29a9e0`, `#2c57a2`, `#2dceb9`, `#2f7bf5`, `#315fc5`, `#3184fa`, `#334155`, `#374151`, `#38577e`, `#3a67af`, `#3b4bb8`, `#3b82f6`, `#3f4f78`, `#424b5d`, `#42618f`, `#4338ca`, `#475569`, `#47cfac`, `#48658f`, `#496389`, `#4c5fd5`, `#4cb8ff`, `#4f46e5`, `#5040ec`, `#515155`, `#51607c`, `#52627e`, `#526784`, `#52688f`, `#52719f`, `#596273`, `#596579`, `#5b6a85`, `#5b6b8a`, `#5b7297`, `#5b7aa3`, `#5c6c88`, `#5c79ae`, `#5d6472`, `#5e72e4`, `#60a5fa`, `#617796`, `#626a79`, `#62779c`, `#6366f1`, `#637ba3`, `#64748b`, `#647895`, `#6557d9`, `#657491`, `#657699`, `#667fa5`, `#6a7d9d`, `#6b21a8`, `#6b2fa0`, `#6b7a96`, `#6b7a99`, `#6b7b96`, `#6c80a4`, `#6d28d9`, `#6e6e73`, `#6e7e98`, `#6ee7b7`, `#707887`, `#72829e`, `#72aaff`, `#7587a7`, `#7a1c2e`, `#7b89a3`, `#7c3aed`, `#7c8ba6`, `#7c8ead`, `#7dbcf7`, `#7f1226`, `#7f1d1d`, `#8050e8`, `#80bff1`, `#83c9fc`, `#854d0e`, `#86868b`, `#8a5a00`, `#8b5cf6`, `#8bb9df`, `#91dd57`, `#92400e`, `#93c5fd`, `#94a3b8`, `#94c629`, `#991b1b`, `#9bbde5`, `#9ca3af`, `#9dbaff`, `#9fb4dc`, `#a16207`, `#a301ff50`, `#a31d33`, `#a3223a`, `#a3e4b0`, `#a42624`, `#a43a4b`, `#a7f3d0`, `#a9c3f5`, `#a9c8e5`, `#adc6ff`, `#b0cafb6b`, `#b0d4f1`, `#b1efd6`, `#b42318`, `#b42332`, `#b45309`, `#b46b00`, `#b5dcc3`, `#b75c12`, `#b8cde3`, `#b91c1c`, `#bbf7d0`, `#bdd9ff`, `#bfd6ff`, `#bfdbfe`, `#c0202b`, `#c0344d`, `#c2410c`, `#c7d2e8`, `#c7d5ef`, `#c8f0e5`, `#c93432`, `#c9d7ef`, `#c9d8f5`, `#c9d9ec`, `#cbd5e1`, `#cbd7ee`, `#cbd8ef`, `#cbd9f3`, `#cbdcff`, `#cdddf9`, `#ce7406`, `#cfd8e6`, `#cfe3ff`, `#d1fae5`, `#d2d2d7`, `#d2e1fc`, `#d2e3ff`, `#d5dce8`, `#d6405a`, `#d6e3fb`, `#d6e4f2`, `#d8e0ea`, `#d8e5ff`, `#d8e6fb`, `#d97706`, `#d9b8f1`, `#d9e5ff`, `#d9f7ed`, `#dbe3f0`, `#dbe6f8`, `#dbeafe`, `#dc2626`, `#dc3345`, `#dce5f4`, `#dce5f5`, `#dce5f7`, `#dce6f2`, `#dce6f6`, `#dce7f7`, `#dce7fb`, `#dce7ff`, `#dce8ff`, `#dceffc`, `#dcfce7`, `#deccff`, `#df9410`, `#dfe8f1`, `#e09a14`, `#e0e7ff`, `#e0e9f7`, `#e0e9f8`, `#e0ebff`, `#e1e9f8`, `#e1eaf5`, `#e2d5ff`, `#e2e8f0`, `#e2eafa`, `#e2eafb`, `#e2ebfb`, `#e2ebfd`, `#e2edffeb`, `#e3e8f0`, `#e3edff`, `#e44159`, `#e44e62`, `#e4e8ef`, `#e4ecfa`, `#e4ecfc`, `#e53935`, `#e5e5e7`, `#e5e7eb`, `#e5e7ed`, `#e6ebf5`, `#e6edfc`, `#e7edfa`, `#e8bf74`, `#e8eaf0`, `#e8eef7`, `#e8efff`, `#e8f0ff`, `#e8f2ff`, `#e9ae41`, `#e9e9ed`, `#e9f1ff`, `#e9f6ee`, `#e9f7ef`, `#e9faf3`, `#eaf1ff`, `#eaf2fb`, `#eaf2fc`, `#eaf2ff`, `#eaf4ff`, `#ebbf72`, `#eceef2`, `#ecfdf5`, `#ede9fe`, `#ededf0`, `#edf3fe`, `#edf3ff`, `#edf4ff`, `#edf5ff`, `#eee5ff`, `#eef1fe`, `#eef2f7`, `#eef2ff`, `#eef3ff`, `#eef4ff`, `#ef4444`, `#eff0f3`, `#eff4ff`, `#eff6ff`, `#f0b4bf`, `#f0f0f3`, `#f0f5ff`, `#f0fdf4`, `#f1b4be`, `#f1d38f`, `#f1f5f9`, `#f1f5ff`, `#f1f6ff`, `#f2c9c6`, `#f2f6fd`, `#f2f6ff`, `#f2f7ff`, `#f2f8ff`, `#f2fcf8`, `#f3e8ff`, `#f3edff`, `#f3f5f8`, `#f3f7fd`, `#f3f7ff`, `#f3f8ff`, `#f4e4b8`, `#f4f1ff`, `#f4f7fc`, `#f4f7ff`, `#f4f8ff`, `#f59e0b`, `#f5a33b`, `#f5a742`, `#f5b9c4`, `#f5f5f7`, `#f5f5f7e8`, `#f5f7fb`, `#f5f7fc`, `#f5f8ff`, `#f5f9fd`, `#f5f9ff`, `#f6f9fc`, `#f6f9fe`, `#f6f9ff`, `#f7c5a0`, `#f7f9fd`, `#f7faff`, `#f87171`, `#f8f5ff`, `#f8f9fb`, `#f8fafc`, `#f8fafd`, `#f8faff`, `#f8fbff`, `#f9fbff`, `#fafbfc`, `#fafcff`, `#fb6340`, `#fca5a5`, `#fcfdfe`, `#fcfdff`, `#fde3da`, `#fde68a`, `#fdecef`, `#fecaca`, `#fee2e2`, `#fef08a`, `#fef2f2`, `#fef3c7`, `#fef9c3`, `#ffa63d`, `#ffc3cc`, `#ffc5cc`, `#ffd7dc`, `#ffe1a0`, `#ffe3e7`, `#ffe4bd`, `#fff`, `#fff0d1`, `#fff0ef`, `#fff0f1`, `#fff1f2`, `#fff5df`, `#fff5f6`, `#fff6f7`, `#fff7e4`, `#fff9ef`, `#fffbeb`, `#fffcf4`, `#ffffff`, `#ffffff1f`, `#ffffff24`, `#ffffff25`, `#ffffff29`, `#ffffff40`, `#ffffff50`, `#ffffff8c`, `#ffffffb3`, `#ffffffb8`, `#ffffffd9`, `#ffffffdd`, `#ffffffec`, `#ffffffed`, `#fffffff2`

The archived Performance backup was excluded.

## After the polish

The active CSS declarations use 21 literal hex palette tokens, all in theme.css. Screen type uses Inter and Cairo. The legacy physical units in print styles keep dense reports within their paper layout. Archived backups were excluded. Existing scripted colors listed below remain where legacy canvas rendering, generated report markup, or widget styles still specify their own presentation.

- pages/performance-consolidated.html: #059669, #0891b2, #0b2a6f, #16a34a, #1d4ed8, #1e293b, #1e40af, #22c55e, #2563eb, #3b82f6, #475569, #4b5563, #60a5fa, #6d28d9, #7c3aed, #93c5fd, #cbd5e1, #d97706, #db2777, #dbeafe, #dc2626, #dcfce7, #ede9fe, #f59e0b, #fef3c7, #fff
- pages/requests-summary.html: #059669, #0891b2, #16a34a, #1e40af, #4b5563, #64748b, #7c3aed, #94a3b8, #d97706, #db2777, #dc2626
- pages/summary.html: #10b981, #2563eb, #3b82f6, #8b5cf6, #94a3b8, #f59e0b
- pages/weekly_report.html: #10b981, #1e40af, #334155, #ef4444, #f1f5f9, #f59e0b
- pages/weekly_report_view.html: #10b981, #1e40af, #ef4444, #f59e0b
- shared/issue-risk-register.js: #002bff, #007fff, #10b981, #1e40af, #7c3aed, #edf1f8, #edf2fb, #ef4768, #f1f4fa, #ffb21b, #fff
- shared/register-inline-editor.js: #b42318
