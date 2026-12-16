# Responsive Layout Prompt Series

Prompts derived from the screenshot PDF (desktop 1280x800 light/dark, plus the Responsive Audit captures at
phone portrait 390x844, phone landscape 844x390, tablet portrait 768x1024, tablet landscape 1024x768).
Paste **Prompt 0** first in a session, then run the section prompts one at a time.

Stack: Angular (standalone components, `apps/web/src/app`), SCSS (`apps/web/src/styles.scss`), NestJS API. Shell lives in
`apps/web/src/app/layout/main-layout.component.ts`; pages in `apps/web/src/app/pages/*`.

---

## Prompt 0 - Global context and rules (use first)

```
You are fixing responsive layout issues in the Angular app in apps/web (VetClinic). Target viewports:
320x568, 390x844, 844x390 (phone landscape), 768x1024, 1024x768, 1280x800, 1440x900, 1920x1080.
Both light and dark themes must work.

Observed in the screenshots:
- At 768-1024px the left sidebar stays fully expanded and squeezes content; at 390px content is cramped and
  tables/forms are clipped.
- In phone landscape (844x390) the page content collapses into a tiny strip with large empty space; the
  header, sidebar and content do not use the available width, and vertical space is wasted.
- Empty states (e.g. "No patients", "No clients") are centered in a tiny area.

Rules:
1. Mobile-first SCSS with shared breakpoints (sm 576, md 768, lg 1024, xl 1280). Define them once as SCSS
   variables/mixins in styles.scss and reuse them.
2. Use flex/grid, min-width:0, minmax(), clamp(), rem units and dvh (not fixed px widths/heights or 100vh).
3. No horizontal page scroll at any width. Wide tables scroll inside their own container (overflow-x:auto) or
   collapse to stacked cards below 768px.
4. Touch targets >= 44x44px on touch widths. Keep text >= 14px.
5. Do not change business logic, routes, or API calls. Keep existing theme tokens/CSS variables.
6. After each change, verify with Playwright screenshots at the viewports above in light and dark modes and
   list any remaining overflow.
First, inspect main-layout.component.ts and styles.scss and summarize the current breakpoint approach. Do not edit yet.
```

---

## Prompt 1 - App shell: sidebar, header, content (Global)

```
Section: App shell (apps/web/src/app/layout/main-layout.component.ts).
Screenshots show a persistent left nav (Dashboard, Appointments, Clients, Patients, Tasks, Messages, Invoices,
Clinic Settings), a top bar with clinic name "Springfield Vet Clinic", icons and a user chip, and a footer logo.
Problems: sidebar is always expanded on tablet and phone, header items crowd/truncate on 390px, content area gets
a small width in phone landscape.
Fix:
- >=1024px: persistent sidebar. 768-1023px: collapsed icon rail (or overlay drawer). <768px: off-canvas drawer
  opened by a hamburger button, with backdrop, focus trap, Esc to close, closes on navigation.
- Header: collapse secondary icons into an overflow menu under 576px; truncate clinic name with ellipsis.
- Main content: flex:1; min-width:0; padding via clamp(); scroll only the content region.
- Phone landscape (height <500px): reduce header height, hide footer logo, avoid sticky elements consuming >25% height.
Acceptance: no horizontal scroll and content fills the width at all listed viewports, both themes.
```

---

## Prompt 2 - Dashboard

```
Section: Dashboard (apps/web/src/app/pages/dashboard).
Screenshots: three KPI cards (Total Patients, Appointments Today, Pending Invoices/Revenue), a "Today's
Appointments" panel and a "Recent Patients" panel side by side on desktop; stacked single column and very tall on
phone portrait; tiny and scattered in phone landscape.
Fix: CSS grid with repeat(auto-fit, minmax(220px, 1fr)) for KPI cards; two-column panels at >=1024px, one column
below; in phone landscape use 2 columns for KPIs. Make list rows wrap, truncate long names, keep status badges
visible. Cap card heights and avoid empty vertical gaps.
Acceptance: all six viewports look balanced, no clipped text, no overflow.
```

---

## Prompt 3 - Patient Directory (Patients list)

```
Section: Patients list (apps/web/src/app/pages/patients).
Screenshots: toolbar with search box, filter select and "Add Patient" button; a data table; centered empty state
"No patients" with a button.
Problems: toolbar items overflow at 390px, the table is clipped, the empty state is crammed in phone landscape.
Fix: toolbar wraps (search full width on phone, buttons stack or become icon-only); table becomes stacked cards
(label/value pairs) under 768px or scrolls inside a wrapper with a sticky first column; pagination controls wrap
and center; empty state uses min-height with comfortable padding that scales.
Acceptance: usable at all viewports in light and dark, no horizontal page scroll.
```

---

## Prompt 4 - Clients list and Client Details

```
Section: Clients list and Client Details (apps/web/src/app/pages/clients and pages/clients/tabs).
Screenshots: Clients table with search and Add button; Client Details has an avatar+name header with action
buttons ("Edit", etc.), a horizontal tab bar (Client Info, Patients, Financial, Appointments, Tasks, Reminders,
Forms, Boarding, Messaging) and tab content: info cards grid (Contact Information, Personal Details,
Identification, Emergency Contact), patient cards, Financial summary cards + invoice table, appointments table.
Fix:
- Header: avatar/name stack with actions wrapping under the name below 576px.
- Tab bar: single-line horizontal scroll with scroll-snap and fade edge indicators (no wrapping onto several rows,
  no clipped labels), active tab scrolled into view.
- Info cards: grid auto-fit minmax(260px, 1fr).
- Financial summary cards: 1 column on phone, 2 on tablet, 3-4 on desktop.
- Tables in Financial and Appointments tabs: inner horizontal scroll or card layout under 768px.
Acceptance: all tabs usable at 390x844 and 844x390; no overlap of tabs and content.
```

---

## Prompt 5 - Patient Details and tab content

```
Section: Patient Details (apps/web/src/app/pages/patients/tabs/patient-*.component.ts).
Screenshots: patient header (name e.g. "Luna", species/breed, owner link, status chips, action buttons), a
route-based tab bar (Medical History, Vaccinations, Prescriptions, Appointments, Boarding, Tasks, Estimates,
Forms, Invoices, Labs, Reminders), and a filter/search toolbar above data tables.
Problems: the long tab bar and header chips overflow on tablet/phone; tables with 6+ columns clip, notably
Appointments and Prescriptions.
Fix: header becomes a stacked block under 768px with chips wrapping; tab bar scrolls horizontally with snap;
toolbars wrap; tables get a shared responsive wrapper (overflow-x:auto, sticky first column, min column widths) or
card rows under 640px. Extract the table/toolbar styles into a shared SCSS partial and reuse them across tabs
instead of per-component duplicates.
Acceptance: each tab verified at 390x844, 768x1024, 1024x768, 844x390 in both themes.
```

---

## Prompt 6 - Add/Edit dialogs (Boarding, Tasks, Estimates, Forms, Invoices, Labs, Reminders, Messaging, Patient, Client, User Settings)

```
Section: Modal dialogs (*-dialog.component.ts in pages/patients/tabs, pages/clients/tabs, layout/user-settings-dialog).
Screenshots: centered modals ("Add Boarding Reservation", "Add Task", "Add Estimate", "Add Form", "Add Invoice",
"Add Lab Report", "Send Reminder", "New Message") with two-column form rows and Cancel/Save buttons, over a dimmed
backdrop. In dark mode the inputs have low contrast against the dialog surface.
Problems: fixed-width dialogs overflow at 390px and in phone landscape (844x390) the footer buttons fall below the
fold; two-column rows do not collapse.
Fix:
- Dialog width: min(92vw, 640px); max-height: 90dvh; header and footer fixed, body scrolls (overflow-y:auto).
- Phone portrait: full-screen sheet; form rows become one column; buttons full width and stacked with primary first.
- Phone landscape: keep body scrolling, compact paddings, footer always visible (sticky).
- Respect safe-area insets; keep dark-mode input borders/labels at AA contrast.
Apply via a shared dialog stylesheet/mixin rather than editing each dialog separately.
Acceptance: every dialog reachable and submit button visible at all viewports, both themes.
```

---

## Prompt 7 - Appointments (calendar)

```
Section: Appointments (apps/web/src/app/pages/appointments).
Screenshots: a mini month calendar plus filters on the left, and a day/week/month schedule grid with hourly rows
on the right (title like "Thursday, December 11", view toggle Day/Week/Month, "New Appointment" button).
Problems: on phone portrait the schedule is a very narrow column with empty hour rows; in phone landscape and
tablet the mini calendar and grid fight for width.
Fix: >=1024px two columns (calendar 280-320px, grid flexible); <1024px mini calendar collapses into a toggleable
panel/date-picker above the grid; the schedule grid is full width with horizontal scroll for Week view and a
single-day agenda list on phones; view toggle becomes a segmented control that wraps; sticky time gutter; rows
min-height 48px. Use dvh for the grid height so it scrolls inside the page instead of overflowing.
Acceptance: Day/Week/Month usable at all six viewports.
```

---

## Prompt 8 - Tasks & Reminders, Messages, Invoices & Billing

```
Sections: Tasks & Reminders (pages/tasks), Messages (pages/messages), Invoices & Billing (pages/invoices).
Screenshots:
- Tasks: header with filters and "New Task" button; table with title, priority/status pills, due date, actions.
- Messages: two-pane layout (conversation list with unread badges | thread with compose box) and a "Last week's
  checkup" style header with action buttons.
- Invoices: three revenue summary cards ($10,000.00 / $2,100.00 / $8,000.00 style), filters, and an invoice
  table with colored status pills and links.
Fix:
- Tasks/Invoices: toolbar wraps; summary cards use auto-fit grid; tables scroll inside wrapper or become cards
  <768px; status pills never wrap mid-word (white-space:nowrap).
- Messages: master-detail pattern - under 768px show the conversation list OR the thread (back button), never both;
  compose box sticks to the bottom using dvh and accounts for the on-screen keyboard; message bubbles max-width 85%.
Acceptance: verified at all viewports and both themes; no clipped actions.
```

---

## Prompt 9 - Clinic Settings / User Settings

```
Section: Clinic Settings and User Settings (apps/web/src/app/pages/settings and settings/tabs).
Screenshots: tab bar (Profile, Clinic, Special Features...), a mostly empty card with a small "Add"/"Save" action,
large unused area.
Fix: constrain content to max-width ~960px and center; tabs scroll horizontally on small screens; forms use
one column <768px and two columns above; action buttons right-aligned on desktop and full width on phone.
Empty/placeholder areas shrink with content instead of stretching to fill height.
Acceptance: clean at all viewports, light and dark.
```

---

## Prompt 10 - Auth/login and global polish (final pass)

```
Section: Auth (pages/auth) and final cross-app QA.
1. Make the login/registration card min(92vw, 420px), vertically centered with min-height:100dvh and scrollable
   in phone landscape.
2. Run a Playwright sweep over every route at: 320x568, 390x844, 844x390, 768x1024, 1024x768, 1280x800,
   1440x900, 1920x1080 in light and dark. Programmatically assert document.documentElement.scrollWidth <=
   window.innerWidth for each, and screenshot failures.
3. Fix remaining issues, consolidating duplicated media queries into the shared breakpoint mixins.
4. Output a table: route | viewport | theme | status | remaining issues. Do not touch business logic.
```
