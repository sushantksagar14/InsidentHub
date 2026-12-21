# Code0 Usage Log

This file documents how I used the **Code0 VS Code extension** (`frigga.code0`, v2.3.5) during development of IncidentHub. My main areas were **frontend development** and **database integration**.

> Each activity records the real prompt I gave Code0, what it suggested, what I changed, and how I checked the result myself. Sections that are still empty have not been done yet.

---

## Summary

| # | Area | Activity | Date | Files affected | Outcome |
|---|------|----------|------|----------------|---------|
| 0 | Setup | First attempt to use Code0 | 21 Dec 2026 | – | Failed: GitHub Copilot CLI not installed (see Setup log) |
| 1 | Database integration | Schema validation (Mongoose model) | | | |
| 2 | Database integration | MongoDB Atlas connection and queries | | | |
| 3 | Frontend development | Form validation and UI debugging | | | |
| 4 | Frontend development | API integration (Axios ↔ Express) | | | |
| 5 | Testing (optional) | Application testing | | | |

---

## Setup log

### 21 Dec 2026: First attempt (failed)

| Item | Detail |
|------|--------|
| Session title | "how to push code on github" |
| Attempts | 2 prompts, at 12:57 pm and 12:58 pm IST |
| Result | Both failed with the error below. Code0 gave no answer. |

Error shown by Code0:

```text
GitHub Copilot CLI is not installed, or it is not on this machine's PATH.

CodeZero uses the official Copilot SDK with the Copilot CLI already installed and
signed in on this machine. Install Copilot CLI, sign in, and confirm
`copilot --version` works in a terminal before retrying.
```

**Cause:** Code0 runs on top of the GitHub Copilot CLI, which was not installed. Running `copilot --version` printed `GitHub Copilot CLI was not found`.

**Fix applied:**
<!-- Write what you actually did, e.g. installed Copilot CLI, signed in with GitHub, and the output of `copilot --version` -->


---

## Activity 1: Database Integration – Schema Validation

**Date:**

**Goal:**
<!-- e.g. review the Incident Mongoose schema: required fields, enums, defaults, timestamps, activity sub-documents -->

**File(s):** `backend/models/Incident.js`

**Prompt given to Code0:**
```text

```

**Code0 suggestion (summary):**


**Changes I made:**
<!-- What did you accept, modify, or reject, and why? "No change needed" is a valid result. -->


**Independent verification:**
<!-- e.g. POST with an invalid category returned 400; checked the saved document in Atlas → Browse Collections -->


**Outcome:**


---

## Activity 2: Database Integration – Atlas Connection and Queries

**Date:**

**Goal:**
<!-- e.g. check the connection setup and error handling, the search/filter query, and the stats aggregation -->

**File(s):** `backend/config/db.js`, `backend/controllers/incidentController.js`, `backend/.env` (never paste the real connection string into Code0 or this file)

**Prompt given to Code0:**
```text

```

**Code0 suggestion (summary):**


**Changes I made:**


**Independent verification:**
<!-- e.g. "MongoDB connected" in the terminal; created an incident in the UI and saw it in Atlas; /api/incidents/stats matched the Atlas document count -->


**Outcome:**


---

## Activity 3: Frontend Development – Form Validation and UI Debugging

**Date:**

**Goal:**
<!-- e.g. review client-side validation in the incident form, or fix a UI issue you noticed -->

**File(s):** `frontend/src/components/IncidentForm.jsx`, `frontend/src/index.css`

**Prompt given to Code0:**
```text

```

**Code0 suggestion (summary):**


**Changes I made:**


**Independent verification:**
<!-- e.g. submitted an empty form in the browser and saw the error messages; checked mobile view in DevTools -->


**Outcome:**


---

## Activity 4: Frontend Development – API Integration

**Date:**

**Goal:**
<!-- e.g. review how the React app calls the backend and handles errors and loading states -->

**File(s):** `frontend/src/services/api.js`, `frontend/src/App.jsx`, `frontend/src/components/IncidentDetails.jsx`

**Prompt given to Code0:**
```text

```

**Code0 suggestion (summary):**


**Changes I made:**


**Independent verification:**
<!-- e.g. stopped the backend and checked the "Cannot reach the server" message; checked requests in the DevTools Network tab -->


**Outcome:**


---

## Activity 5 (optional): Application Testing

**Date:**

**Goal:**


**File(s):**


**Prompt given to Code0:**
```text

```

**Code0 suggestion (summary):**


**Changes I made:**


**Independent verification:**


**Outcome:**


---

## Reflection

<!-- Where was Code0 helpful? Where were its suggestions wrong or unnecessary? What did you learn? -->
