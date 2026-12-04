# Campus ERP modernization audit

## Completed in this pass

- Restored the Next.js, TypeScript, Tailwind, PostCSS, and package-script configuration needed for reproducible builds.
- Verified the live development stylesheet at `http://localhost:3001`: Tailwind directives are expanded and the login page receives compiled CSS.
- Added skip links, focusable main landmarks, active-page semantics, dynamic route titles, Escape-to-close behavior, and visible focus indicators across the role layouts.
- Added forced-colors support and accessible live-region behavior for custom toasts.
- Made clickable cards keyboard-operable with Enter and Space.
- Updated root metadata to identify Amarjeet Education Society.
- Scoped the admin institution selector to metrics, students, batches, faculty, pending fees, and low-attendance records.
- Connected student and parent dashboard headline records to existing campus data, including linked gate-pass and student records.
- Replaced the login page's non-interactive password-recovery text with an accessible action.

## Verified

- `npm run typecheck` passes.
- `npm run build` passes.
- The build delegates linting to the standalone ESLint script because Next 14's embedded runner is incompatible with ESLint 10.
- All 13 application routes compile and generate successfully, including the branded `/icon.svg` asset.
- `npm run lint -- --quiet` passes with no errors after restoring the flat ESLint configuration.
- Development smoke checks return HTTP 200 for `/`, `/auth/login`, every role dashboard, and `/gate/scan`.
- The login and admin dashboard visual pass now shares the restrained blue accent, card radius, shadow, hover, and focus treatment used by the role screens.

## Existing functionality preserved

- Existing role routes and route guards.
- Existing institutional selector and query-string context.
- Existing student registration, fee, hostel, attendance, gate-pass, and approval interactions.
- Existing API/client contracts and seeded campus data model.

## Remaining work

- Full visual modernization of every role dashboard and table.
- Browser-level keyboard, screen-reader, contrast, zoom, and responsive testing.
- Screenshot capture for major updated screens.
- Replace remaining role-dashboard presentation fixtures with API-backed records where the current data layer supports them.
- Add automated accessibility and interaction tests.

## Known limitation

The current gate-pass record model does not include a `collegeId`, so gate-pass filtering cannot safely be added at college scope without changing the data contract. The existing role and student scoping remains in place.
