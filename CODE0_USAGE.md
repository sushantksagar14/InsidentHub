# Code0 Usage Log

This file documents my experience using the **Code0 VS Code extension** (`frigga.code0`, v2.3.5) during development of IncidentHub. My main areas were **frontend development** and **database integration**.

> Each activity includes the development goal, prompt, suggestions, changes and independent verification. Pending sections will be updated after completing the respective Code0 activity.

---

## Summary

| # | Area | Activity | Date | Files affected | Outcome |
|---|------|----------|------|----------------|---------|
| 0 | Setup | First attempt to use Code0 | 21 Dec 2026 | – | Failed: GitHub Copilot CLI not installed |
| 1 | Database integration | Schema validation (Mongoose model) | Pending | Incident.js | Pending verification |
| 2 | Database integration | MongoDB Atlas connection and queries | Pending | db.js, incidentController.js | Pending verification |
| 3 | Frontend development | Form validation and UI debugging | Pending | IncidentForm.jsx, index.css | Pending verification |
| 4 | Frontend development | API integration (Axios ↔ Express) | Pending | api.js, App.jsx | Pending verification |
| 5 | Testing (optional) | Application testing | Pending | Frontend and backend | Pending verification |

---

## Setup log

### 21 Dec 2026: First attempt (failed)

| Item | Detail |
|------|--------|
| Session title | "how to push code on github" |
| Attempts | 2 prompts, at 12:57 pm and 12:58 pm IST |
| Result | Both failed because GitHub Copilot CLI was unavailable. |

Error shown by Code0:

```text
GitHub Copilot CLI is not installed, or it is not on this machine's PATH.

CodeZero uses the official Copilot SDK with the Copilot CLI already installed and
signed in on this machine. Install Copilot CLI, sign in, and confirm
`copilot --version` works in a terminal before retrying.
```

**Cause:** Code0 requires GitHub Copilot CLI to be installed and authenticated before processing development requests.

**Fix applied:**

Pending installation and authentication of GitHub Copilot CLI. The proposed resolution is to install the CLI, sign in using GitHub, verify the installation and restart VS Code.

---

## Activity 1: Database Integration – Schema Validation

**Date:** Pending

**Goal:**

Review the Mongoose schema to ensure that incident records contain valid information and maintain consistency within the MongoDB database.

**File(s):** `backend/models/Incident.js`

**Prompt given to Code0:**

```text
Review my Incident Mongoose schema and check whether required
fields, enum validation, default values and timestamps are
implemented correctly. Suggest improvements while keeping
the schema simple and easy to maintain.
```

**Code0 suggestion (summary):**

Pending Code0 response. The expected review areas include:

- Required title and description fields.
- Enum validation for category, priority and status.
- Default status for newly created incidents.
- Removing unnecessary whitespace from input values.
- Automatic creation and update timestamps.

**Changes I made:**

Pending review. Any necessary schema improvements will be implemented after reviewing the recommendations.

**Independent verification:**

- Create an incident with valid information.
- Attempt to submit an incident with an empty title.
- Send an invalid priority through the API.
- Verify the stored document in MongoDB Atlas.
- Check the creation and update timestamps.

**Outcome:**

Pending verification. The objective is to prevent invalid incident records and improve database consistency.

---

## Activity 2: Database Integration – Atlas Connection and Queries

**Date:** Pending

**Goal:**

Ensure that the Node.js backend connects correctly with MongoDB Atlas and performs database operations reliably.

**File(s):** `backend/config/db.js`, `backend/controllers/incidentController.js`

**Prompt given to Code0:**

```text
Review my MongoDB Atlas connection configuration and
incident controller. Check database connectivity,
environment variables, CRUD operations and error handling.
Suggest simple improvements without exposing database
credentials.
```

**Code0 suggestion (summary):**

Pending Code0 response. The expected review areas include:

- Using environment variables for the MongoDB URI.
- Handling database connection failures.
- Using async/await for database operations.
- Handling invalid or nonexistent incident IDs.
- Improving search and filtering queries.
- Preventing database credential exposure.

**Changes I made:**

Pending review. Database connection settings and controller logic will be updated if necessary.

**Independent verification:**

- Start the backend server and check the MongoDB connection message.
- Create an incident through the frontend.
- Verify the document in MongoDB Atlas Data Explorer.
- Update and delete an incident.
- Refresh the application to verify data persistence.

**Outcome:**

Pending verification. The objective is to establish reliable communication between the backend and MongoDB Atlas.

---

## Activity 3: Frontend Development – Form Validation and UI Debugging

**Date:** Pending

**Goal:**

Improve the incident form by ensuring that users enter valid information and receive clear feedback when incorrect data is submitted.

**File(s):** `frontend/src/components/IncidentForm.jsx`, `frontend/src/index.css`

**Prompt given to Code0:**

```text
Review my React incident form and identify potential
validation and UI issues. Check empty fields, dropdown
values, form submission and responsive design. Suggest
improvements without changing the existing UI theme.
```

**Code0 suggestion (summary):**

Pending Code0 response. The expected review areas include:

- Preventing empty form submissions.
- Validating title and description fields.
- Displaying meaningful error messages.
- Disabling the submit button during API requests.
- Maintaining consistent spacing and alignment.
- Improving responsiveness on smaller screens.

**Changes I made:**

Pending review. Necessary validation and UI improvements will be implemented without changing the overall application design.

**Independent verification:**

- Submit the form with empty required fields.
- Create an incident using valid information.
- Edit an existing incident.
- Check validation messages.
- Test the interface using browser responsive mode.

**Outcome:**

Pending verification. The objective is to improve usability and prevent invalid form submissions.

---

## Activity 4: Frontend Development – API Integration

**Date:** Pending

**Goal:**

Review the communication between the React frontend and Express backend to ensure that CRUD operations work correctly.

**File(s):** `frontend/src/services/api.js`, `frontend/src/App.jsx`, `frontend/src/components/IncidentDetails.jsx`

**Prompt given to Code0:**

```text
Review my Axios API integration in the React frontend.
Check whether create, read, update and delete requests
are handled correctly. Also review loading states,
error handling and dashboard updates after API operations.
Keep the implementation simple.
```

**Code0 suggestion (summary):**

Pending Code0 response. The expected review areas include:

- Correct Axios base URL configuration.
- Proper asynchronous API request handling.
- Displaying errors when the backend is unavailable.
- Refreshing incident data after CRUD operations.
- Updating dashboard statistics.
- Handling loading and empty states.

**Changes I made:**

Pending review. API integration and state management will be improved if any issues are identified.

**Independent verification:**

- Create a new incident.
- Update the status of an existing incident.
- Delete an incident.
- Verify that dashboard counts update correctly.
- Inspect API responses using the browser Network tab.
- Temporarily stop the backend to test error handling.

**Outcome:**

Pending verification. The objective is to ensure consistent communication between the frontend and backend.

---

## Activity 5 (optional): Application Testing

**Date:** Pending

**Goal:**

Identify potential bugs and verify that the major application workflows function correctly before submitting the project.

**File(s):** `frontend/src/App.jsx`, `backend/controllers/incidentController.js`, `TESTING.md`

**Prompt given to Code0:**

```text
Review my complete IncidentHub MERN application and
suggest test cases for CRUD operations, form validation,
search, filtering, dashboard statistics and MongoDB
data persistence. Identify potential bugs and explain
how to verify the application manually.
```

**Code0 suggestion (summary):**

Pending Code0 response. The proposed testing areas include:

- Creating incidents with valid and invalid inputs.
- Updating incident details and status.
- Deleting existing incidents.
- Searching incidents by title.
- Filtering incidents by priority and status.
- Checking dashboard statistics.
- Handling invalid API requests.
- Verifying database persistence.

**Changes I made:**

Pending review. Any identified bugs will be corrected and documented in the testing report.

**Independent verification:**

- Perform all major CRUD operations.
- Test search and filter functionality.
- Verify records in MongoDB Atlas.
- Check application behavior after refreshing.
- Test invalid inputs and API errors.
- Record actual test results in TESTING.md.

**Outcome:**

Pending verification. The objective is to improve application reliability before final submission.

---

## Reflection

The initial experience with Code0 highlighted the importance
of configuring development tools and their dependencies
correctly.

The selected development activities focus on practical
areas of full-stack development, including MongoDB
integration, schema validation, React form handling,
REST API communication and application testing.

AI-assisted development can help identify potential bugs,
improve code quality and reduce development time. However,
it is important to independently review, understand and
test every recommendation before implementing it.

The final reflection will be updated after completing
the Code0 activities and verifying their results.