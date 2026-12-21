# Testing Checklist – IncidentHub

This file lists only tests that were actually run. Anything not yet run is in **Pending manual checks** at the bottom.

## Test environment (initial development run, 21 Dec 2026)

| Item | Value |
|------|-------|
| OS | Windows 11 |
| Node.js | v22.11.0 |
| Database | Temporary local MongoDB (via `mongodb-memory-server`, test-only, **not** MongoDB Atlas) |
| Backend | `server.js` started with `MONGO_URI=mongodb://127.0.0.1:27999/incidenthub` |
| Frontend | Vite dev server, driven by automated scripts in headless Microsoft Edge (Playwright) |
| Test scripts | Throwaway scripts outside the repository, not part of the project |

Result legend: ✅ Passed · ❌ Failed · ⬜ Not yet tested

---

> **Round 1** (sections 1–4) tested the first version of the app. **Round 2** (sections 5–8) was run after the new features were added: the 32 Round 1 API tests were run again against the new code, and the UI was retested with a new script, because the UI had changed.

## 1. Backend API tests (automated HTTP requests)

| # | Test | Expected | Result |
|---|------|----------|--------|
| 1 | `GET /api/health` | 200 | ✅ |
| 2 | `GET /api/incidents` on empty database | 200, `[]` | ✅ |
| 3 | `POST` valid incident | 201, record returned | ✅ |
| 4 | `POST` without status | status defaults to `Open` | ✅ |
| 5 | `POST` title with surrounding spaces | title saved trimmed | ✅ |
| 6 | `POST` response contains `_id`, `createdAt`, `updatedAt` | present | ✅ |
| 7 | `POST` with explicit status `In Progress` | 201, status saved | ✅ |
| 8 | `POST` empty title | 400, "Title cannot be empty" | ✅ |
| 9 | `POST` whitespace-only title and description | 400, 2 errors | ✅ |
| 10 | `POST` invalid category, priority and status | 400, 3 errors | ✅ |
| 11 | `POST` empty body `{}` | 400, 4 "required" errors | ✅ |
| 12 | `POST` title as a number | 400 | ✅ |
| 13 | `POST` title longer than 100 characters | 400 (schema validation) | ✅ |
| 14 | `POST` malformed JSON | 400, "Invalid JSON in request body" | ✅ |
| 15 | `GET /api/incidents/:id` valid id | 200, correct record | ✅ |
| 16 | `GET` invalid id (`abc123`) | 400, "Invalid incident ID" | ✅ |
| 17 | `GET` 12-character id (`aaaaaaaaaaaa`) | 400 | ✅ |
| 18 | `GET` well-formed but non-existent id | 404 | ✅ |
| 19 | `PUT` full update | 200, all fields changed | ✅ |
| 20 | `PUT` changes `updatedAt` | `updatedAt` ≠ `createdAt` | ✅ |
| 21 | `PUT` status only | 200, other fields unchanged | ✅ |
| 22 | `PUT` invalid status (`Done`) | 400 | ✅ |
| 23 | `PUT` empty title | 400 | ✅ |
| 24 | `PUT` with only unknown fields | 400, "No valid fields provided" | ✅ |
| 25 | `PUT` invalid id | 400 | ✅ |
| 26 | `PUT` non-existent id | 404 | ✅ |
| 27 | `GET` list order | newest first | ✅ |
| 28 | `DELETE` existing incident | 200 | ✅ |
| 29 | `DELETE` same incident again | 404 | ✅ |
| 30 | `DELETE` invalid id | 400 | ✅ |
| 31 | `GET` after delete | deleted record gone | ✅ |
| 32 | Unknown route `GET /api/unknown` | 404 | ✅ |

**Result: 32 / 32 passed**

## 2. Server startup and persistence

| # | Test | Expected | Result |
|---|------|----------|--------|
| 33 | Start server with `MONGO_URI` empty | Clear error message, process exits | ✅ |
| 34 | Start server with unreachable database | "MongoDB connection error", process exits | ✅ |
| 35 | Stop and restart backend, then `GET /api/incidents` | Previously saved record still returned | ✅ |

## 3. Frontend UI tests (automated, headless Microsoft Edge) – first version

> These tests ran against the first UI, where search and filters ran in the browser. Section 7 is the current UI test.

| # | Test | Expected | Result |
|---|------|----------|--------|
| 36 | Page load | Existing database record shown in table | ✅ |
| 37 | Dashboard counts on load | Match database (Total 1, Resolved 1) | ✅ |
| 38 | Submit empty Add form | "Title is required" and "Description is required" shown | ✅ |
| 39 | Submit whitespace-only title | Rejected on client | ✅ |
| 40 | Cancel button | Modal closes | ✅ |
| 41 | Add incident | Success message shown, row added | ✅ |
| 42 | Default status in form | `Open` | ✅ |
| 43 | Add 4 incidents | Total = 5; Open 3, In Progress 1, Resolved 1 | ✅ |
| 44 | Table order | Newest first | ✅ |
| 45 | Success message | Hides automatically after ~4 seconds | ✅ |
| 46 | Search "vpn" | Case-insensitive, 1 matching row | ✅ |
| 47 | Search with no match | "No incidents match your search or filters." | ✅ |
| 48 | Dashboard during search | Counts unchanged (show all records) | ✅ |
| 49 | Filter Status = Open | 3 rows | ✅ |
| 50 | Filter Status = Open + Priority = Critical | 1 row | ✅ |
| 51 | Reset filters to All | All 5 rows | ✅ |
| 52 | Edit button | Modal opens pre-filled with the incident's values | ✅ |
| 53 | Save edit | Success message; new title and priority shown | ✅ |
| 54 | Change status from table dropdown | Saved; dashboard counts update | ✅ |
| 55 | Delete, then Cancel in confirmation | Incident not deleted | ✅ |
| 56 | Confirmation dialog text | Shows the incident title | ✅ |
| 57 | Delete, then OK | Row removed; Total updated; success message | ✅ |
| 58 | Reload page | Changes persisted (loaded from MongoDB) | ✅ |
| 59 | Backend returns a validation error | Error message from server shown in red alert | ✅ |
| 60 | Backend unreachable | "Cannot reach the server..." with **Try Again** button | ✅ |
| 61 | Click Try Again after backend is back | Data loads | ✅ |
| 62 | Loading state (slow API) | "Loading incidents..." spinner shown | ✅ |
| 63 | Empty database | "No incidents yet..." message; all counts 0 | ✅ |
| 64 | Mobile width 390px | No horizontal page scroll; rows shown as cards | ✅ |
| 65 | Browser console | No unexpected errors | ✅ |

**Result: 30 / 30 passed** (#36–#65)

## 4. Build and dependency checks

| # | Test | Expected | Result |
|---|------|----------|--------|
| 66 | `npm run build` in `frontend/` | Builds without errors | ✅ |
| 67 | `npm audit` in `backend/` | 0 vulnerabilities (after upgrading Mongoose to 9.x) | ✅ |
| 68 | `npm install` in `frontend/` | 0 vulnerabilities reported | ✅ |


---

# Round 2 – After adding new features (21 Dec 2026)

Same environment as Round 1 (temporary local MongoDB, headless Microsoft Edge).

## 5. Regression: Round 1 API tests against the new code

| # | Test | Result |
|---|------|--------|
| 69 | All 32 tests from section 1 run again | ✅ 32 / 32 |

## 6. New backend features (automated HTTP requests)

| # | Test | Expected | Result |
|---|------|----------|--------|
| 70 | `GET /incidents/stats` on empty DB | All counts 0 | ✅ |
| 71 | `POST` with `assignedTo: "  Priya  "` | Saved trimmed as `Priya` | ✅ |
| 72 | `POST` creates activity entries | "created" + "Assigned to Priya" | ✅ |
| 73 | Activity entries | Have `createdAt` and `type: system` | ✅ |
| 74 | `resolvedAt` for an Open incident | `null` | ✅ |
| 75 | `POST` without `assignedTo` | Empty string | ✅ |
| 76 | `POST` with status Resolved | `resolvedAt` set | ✅ |
| 77 | `assignedTo` as a number | 400 | ✅ |
| 78 | `assignedTo` longer than 50 chars | 400 | ✅ |
| 79 | Stats after 4 incidents | `{ total 4, open 2, inProgress 1, resolved 1, criticalActive 1 }` | ✅ |
| 80 | List response | No `activity` / `priorityRank` fields | ✅ |
| 81 | `?search=vpn` | 1 result, case-insensitive | ✅ |
| 82 | `?search=(c++)` (regex characters) | 1 result, no server error | ✅ |
| 83 | `?search=.*` | Treated as literal text, 0 results | ✅ |
| 84 | `?status=Open` | 2 results | ✅ |
| 85 | `?status=Open&priority=Critical` | 1 result | ✅ |
| 86 | `?category=Server` | 1 result | ✅ |
| 87 | `?sort=priority` | Critical, High, Medium, Low | ✅ |
| 88 | `?sort=oldest` | First created first | ✅ |
| 89 | `?status=Closed&sort=random` | 400 with 2 errors | ✅ |
| 90 | `?status[$ne]=Open` (NoSQL injection attempt) | 400 | ✅ |
| 91 | `?search=a&search=b` (array) | 400 | ✅ |
| 92 | `PUT` status, priority, assignee, title | Each change logged in activity | ✅ |
| 93 | `PUT` with unchanged values | No new activity entry | ✅ |
| 94 | `PUT` status → Resolved | `resolvedAt` set | ✅ |
| 95 | `PUT` status → Open again | `resolvedAt` cleared | ✅ |
| 96 | `PUT` `assignedTo: ""` | Unassigned, "Incident unassigned" logged | ✅ |
| 97 | `PUT` description over 1000 chars | 400 (schema validation on save) | ✅ |
| 98 | `POST /:id/notes` | 201, `type: note`, text trimmed | ✅ |
| 99 | Empty note | 400 | ✅ |
| 100 | Note without `text` | 400 | ✅ |
| 101 | Note over 500 chars | 400 | ✅ |
| 102 | Note with invalid id | 400 | ✅ |
| 103 | Note for non-existent incident | 404 | ✅ |
| 104 | `GET /:id` | Includes full activity timeline | ✅ |
| 105 | Old-format record (inserted with mongosh, no `activity`/`assignedTo`) – `GET` | 200, defaults filled in | ✅ |
| 106 | Old-format record – `PUT` status | 200, change logged | ✅ |
| 107 | Old-format record – add note | 201 | ✅ |

**Result: 38 / 38 passed** (#70–#107)

## 7. Frontend UI tests – current version (automated, headless Microsoft Edge)

| # | Test | Expected | Result |
|---|------|----------|--------|
| 108 | Empty database | Empty message, all 5 cards show 0 | ✅ |
| 109 | Export button with no incidents | Disabled | ✅ |
| 110 | Add 5 incidents through the form | Cards: 5 / 2 / 2 / 1 / Critical Active 1 | ✅ |
| 111 | Assigned To column | Shows name, or "Unassigned" | ✅ |
| 112 | Result counter | "Showing 5 of 5 incidents" | ✅ |
| 113 | Search "VPN" | 1 row (server-side, debounced) | ✅ |
| 114 | Clear button | Appears when a filter/search is active | ✅ |
| 115 | Search with no match | "No incidents match..." message | ✅ |
| 116 | Counter during no-match search | "Showing 0 of 5 incidents" | ✅ |
| 117 | Clear button | Resets search and shows all rows | ✅ |
| 118 | Status In Progress + Priority High | 1 correct row | ✅ |
| 119 | Category Network | 1 correct row | ✅ |
| 120 | Sort by highest priority | Critical first, Low last | ✅ |
| 121 | Sort oldest first | First created incident at top | ✅ |
| 122 | Click title → details modal | Title, assignee, "Not resolved yet" shown | ✅ |
| 123 | Timeline in details | Created + assigned entries, newest first | ✅ |
| 124 | Add empty note | "Note cannot be empty" | ✅ |
| 125 | Add note | Appears at top of timeline | ✅ |
| 126 | After adding note | Note box cleared | ✅ |
| 127 | "Edit Incident" from details | Opens pre-filled form | ✅ |
| 128 | Change assignee and save | New assignee shown in table | ✅ |
| 129 | Resolve the Critical incident from table | Critical Active 0, Resolved 2 | ✅ |
| 130 | Timeline after changes | Status change + reassignment logged | ✅ |
| 131 | Resolved date in details | Shown after resolving | ✅ |
| 132 | Export CSV | File named `incidents-YYYY-MM-DD.csv` | ✅ |
| 133 | CSV content | Header + 5 rows | ✅ |
| 134 | CSV content | Contains assignee | ✅ |
| 135 | Delete with confirmation | Row removed, Total updated | ✅ |
| 136 | Reload page | Data persists | ✅ |
| 137 | Mobile 390px | No horizontal page overflow | ✅ |
| 138 | Mobile details modal | Fits screen width | ✅ |
| 139 | Browser console | No unexpected errors | ✅ |

**Result: 32 / 32 passed** (#108–#139). After the CSS fixes (timeline dots, mobile card layout), the full script was run again: 32 / 32 passed.

## 8. MongoDB Atlas connection (your own database)

| # | Test | Expected | Result |
|---|------|----------|--------|
| 140 | Start backend with your `backend/.env` | "MongoDB connected: ...mongodb.net" | ✅ |
| 141 | `GET /api/incidents` (read only) | 200, returned the 1 existing record | ✅ |

No test data was written to the Atlas database.

## 9. Build

| # | Test | Result |
|---|------|--------|
| 142 | `npm run build` in `frontend/` after the new features | ✅ |

---

# Round 3 – UI redesign (21 Dec 2026)

Layout and styling were redesigned; component behaviour was unchanged. Same environment as Round 2.

| # | Test | Result |
|---|------|--------|
| 143 | `npm run build` in `frontend/` | ✅ |
| 144 | Full current-version UI script (section 7, #108–#139) run again against the redesigned UI | ✅ 32 / 32 |
| 145 | Screenshots reviewed: dashboard, details modal, add form with validation errors, mobile table cards | ✅ |

Note: the test script was changed only where the page structure changed: the "Report Incident" button moved to the page heading, and the stat cards are now found by their label.

---

## Pending manual checks (not yet performed)

These still need to be done by hand. Fill in the result once tested.

| # | Test | Result |
|---|------|--------|
| P1 | ~~Connect backend to MongoDB Atlas~~ – done, see #140–#141 | ✅ |
| P2 | Create, edit and delete an incident and confirm the documents in Atlas → Browse Collections | ⬜ |
| P2b | Open your existing Atlas incident in the details view, add a note, and check the `activity` array in Atlas | ⬜ |
| P2c | Open the exported CSV in Excel | ⬜ |
| P3 | Manually click through the app in a normal (non-headless) browser | ⬜ |
| P4 | Try the app on a real phone or with browser DevTools device mode | ⬜ |
| P5 | Stop the backend while the frontend is open, then try an action → error message shown | ⬜ |
| P6 | Test the API manually with Postman or Thunder Client | ⬜ |
