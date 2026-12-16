# CloudiSchool — School Management front end

A front-end-only School Management System (students, parents, admissions, classes,
subjects, teachers, timetable, attendance, homework, exams, marks, fees, challans,
payments, scholarships, library, transport) built with plain HTML, CSS and JavaScript.

## Tech
- No frameworks, no build step, no server. Opens by double-clicking `index.html`.
- Data is seeded demo data saved to `localStorage` — it lives only in the browser you use.
- Google Fonts (Fraunces + Inter) load from a CDN; the app still works offline without them.

## Run
Open `index.html` in any modern browser. Use the role selector (admin / teacher /
student / parent) to see which modules each role can access. "Reset demo data" on the
dashboard restores the original seed.

## Structure
- `index.html` — app shell (sidebar, topbar, content root)
- `css/style.css` — design tokens and all styling (mobile-first, responsive)
- `js/data.js` — localStorage store + demo seed
- `js/ui.js` — DOM helpers, CRUD table, form modal, confirm dialog, toasts
- `js/app.js` — router, navigation, roles, dashboard
- `js/modules/` — one file per module group (people, academics, finance, operations)

## Notes
- All figures are clearly demo data, not real school records.
- To connect a real backend later, replace the `DB`/`Store` calls in `js/ui.js`
  and the module files with `fetch()` calls to a REST API.