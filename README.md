# IncidentHub – IT Incident Management System

IncidentHub is a simple full-stack **MERN** web application that lets IT teams report and track technical incidents such as server downtime, network issues, database errors and software failures.

> **Note:** This is a local demonstration project built for a technical assessment. It has **no authentication or user roles**. Anyone who can reach the app can view and change incidents.

![Dashboard](screenshots/dashboard.png)

---

## Features

**Core**
- Dashboard cards: **Total**, **Open**, **In Progress**, **Resolved** and **Critical Active** counts, calculated by MongoDB with an aggregation query
- Add a new incident (modal form)
- Edit an existing incident
- Delete an incident with a confirmation prompt
- Change an incident's status directly from the table
- Search incidents by title
- Filter incidents by status, priority and category
- Colored status and priority labels
- Client-side and server-side validation
- Loading, empty and error states
- Success and error messages
- Responsive layout (table becomes cards on small screens)

**Additional features**
- **Assigned To**: optional owner (person or team) for each incident
- **Incident details view**: click a title (or the eye icon) to see the full incident
- **Activity timeline**: changes are recorded automatically (created, status, priority, category, assignee, title/description edits)
- **Work notes**: add notes such as "Restarted the service" to an incident's timeline
- **Resolved date**: `resolvedAt` is set automatically when an incident is resolved, and cleared if it's reopened
- **Sorting**: newest, oldest, highest priority or recently updated
- **Server-side search, filtering and sorting** through query parameters; search waits 300 ms after you stop typing before it sends a request
- **Clear filters** button and "Showing X of Y incidents" counter
- **Export CSV**: download the incidents currently shown, to open in Excel or Google Sheets

**Interface details**
- Clean layout with the Inter font and one consistent set of colours, spacing and shadows (CSS variables in `index.css`)
- Stat cards show each status's share of all incidents with a thin bar; the Critical card turns red only when critical incidents are still active
- Category icons, assignee initials, priority badges with a coloured dot, and status dropdowns styled as badges
- Toast-style success and error messages (top-right, close automatically after 4 seconds)
- Incident reference numbers (e.g. `INC-0FF2E1`, from the last 6 characters of the MongoDB id)
- Character counters on the title and description fields
- Keyboard focus rings on all controls

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite, plain CSS, Axios, Lucide React icons, Inter font (Google Fonts) |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas with Mongoose |
| Config | dotenv (environment variables) |

---

## Application Architecture

```text
┌──────────────────────┐   HTTP (JSON)   ┌──────────────────────┐   Mongoose   ┌───────────────┐
│  React (Vite)        │ ──────────────► │  Express REST API    │ ───────────► │ MongoDB Atlas │
│  localhost:5173      │ ◄────────────── │  localhost:5000      │ ◄─────────── │  incidents    │
└──────────────────────┘     Axios       └──────────────────────┘              └───────────────┘
```

**Request flow (example: adding an incident)**

1. User fills the form in `IncidentForm.jsx` → client validation runs.
2. `App.jsx` calls `createIncident()` in `services/api.js` (Axios `POST /api/incidents`).
3. `routes/incidentRoutes.js` sends the request to `createIncident` in `controllers/incidentController.js`.
4. The controller validates the data and saves it with the `Incident` model (`models/Incident.js`).
5. The controller also adds an entry to the incident's activity timeline, then MongoDB saves the document (with `_id`, `createdAt`, `updatedAt`). The API returns it with status `201`.
6. React reloads the list (`GET /api/incidents?…filters`) and the counts (`GET /api/incidents/stats`), so the page always shows what's in MongoDB.

### Folder Structure

```text
IncidentHub/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx       # Statistic cards
│   │   │   ├── Filters.jsx         # Search, filters, sort, clear, export
│   │   │   ├── IncidentForm.jsx    # Add / Edit modal with validation
│   │   │   ├── IncidentDetails.jsx # Details modal, activity timeline, notes
│   │   │   └── IncidentTable.jsx   # Table, status dropdown, view/edit/delete
│   │   ├── services/
│   │   │   └── api.js              # Axios calls to the backend
│   │   ├── App.jsx                 # Main page: state, data loading, handlers
│   │   ├── constants.js            # Allowed categories / priorities / statuses / sort options
│   │   ├── utils.js                # Date formatting, CSS class helper, CSV export
│   │   ├── main.jsx                # React entry point
│   │   └── index.css               # All styles
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── backend/
│   ├── config/db.js                # MongoDB connection
│   ├── models/Incident.js          # Mongoose schema
│   ├── controllers/incidentController.js  # CRUD logic + validation
│   ├── routes/incidentRoutes.js    # URL → controller mapping
│   ├── server.js                   # Express app, middleware, error handler
│   ├── .env.example
│   └── package.json
├── screenshots/
├── README.md
├── TESTING.md
├── CODE0_USAGE.md
└── .gitignore
```

### Incident Data Model

| Field | Type | Rules |
|-------|------|-------|
| `_id` | ObjectId | Created by MongoDB |
| `title` | String | Required, trimmed, max 100 chars |
| `description` | String | Required, trimmed, max 1000 chars |
| `category` | String | `Server`, `Network`, `Database`, `Security`, `Application`, `Other` |
| `priority` | String | `Low`, `Medium`, `High`, `Critical` |
| `status` | String | `Open`, `In Progress`, `Resolved` (default `Open`) |
| `assignedTo` | String | Optional, trimmed, max 50 chars (empty = unassigned) |
| `resolvedAt` | Date | Set automatically when status becomes `Resolved`, otherwise `null` |
| `activity` | Array | Timeline entries: `{ type: 'system' \| 'note', message, createdAt }` |
| `createdAt` | Date | Added automatically (Mongoose timestamps) |
| `updatedAt` | Date | Updated automatically (Mongoose timestamps) |

Incidents created before these fields existed still work: Mongoose fills in the defaults when they're read.

---

## Installation

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer (developed with v22)
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/IncidentHub.git
cd IncidentHub
```

### 2. Install dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

## MongoDB Configuration

1. Log in to **MongoDB Atlas** and create a free **M0** cluster.
2. **Database Access** → *Add New Database User* → choose a username and password.
3. **Network Access** → *Add IP Address* → *Add Current IP Address* (or `0.0.0.0/0` for testing only).
4. **Database** → *Connect* → *Drivers* → copy the connection string. It looks like:
   ```text
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. In the `backend/` folder, copy `.env.example` to `.env`:
   ```bash
   # macOS / Linux / Git Bash
   cp .env.example .env
   # Windows Command Prompt
   copy .env.example .env
   ```
6. Open `backend/.env` and paste your connection string. Add the database name `incidenthub` before the `?`:
   ```env
   MONGO_URI=mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/incidenthub?retryWrites=true&w=majority
   PORT=5000
   ```

> `.env` is listed in `.gitignore`, so your credentials are **never uploaded to GitHub**. If your password contains special characters (`@ : / ? #`), URL-encode them (e.g. `@` → `%40`).

---

## Running the Application

Open **two terminals**.

**Terminal 1 – Backend**

```bash
cd backend
npm run dev      # auto-restarts on file changes (or: npm start)
```

Expected output:

```text
MongoDB connected: cluster0-shard-...mongodb.net
Server running on http://localhost:5000
```

**Terminal 2 – Frontend**

```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

> The frontend calls `http://localhost:5000/api` by default. To use a different backend URL, create `frontend/.env` with `VITE_API_URL=...` (see `frontend/.env.example`).

**Production build of the frontend**

```bash
cd frontend
npm run build    # output in frontend/dist
```

---

## API Endpoints

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description | Success |
|--------|----------|-------------|---------|
| GET | `/incidents` | Get incidents (supports search, filters and sort, see below) | 200 |
| GET | `/incidents/stats` | Dashboard counts (aggregation) | 200 |
| GET | `/incidents/:id` | Get one incident, including its activity timeline | 200 |
| POST | `/incidents` | Create an incident | 201 |
| PUT | `/incidents/:id` | Update an incident (all or some fields); changes are logged | 200 |
| POST | `/incidents/:id/notes` | Add a work note (`{ "text": "..." }`) | 201 |
| DELETE | `/incidents/:id` | Delete an incident | 200 |
| GET | `/health` | Check the API is running | 200 |

**Query parameters for `GET /incidents`** (all optional)

| Parameter | Values | Example |
|-----------|--------|---------|
| `search` | Text, case-insensitive match on title | `?search=vpn` |
| `status` | `Open`, `In Progress`, `Resolved` | `?status=Open` |
| `priority` | `Low`, `Medium`, `High`, `Critical` | `?priority=Critical` |
| `category` | `Server`, `Network`, `Database`, `Security`, `Application`, `Other` | `?category=Network` |
| `sort` | `newest` (default), `oldest`, `priority`, `updated` | `?sort=priority` |

Invalid values return `400`. The list response leaves out the `activity` array to stay small; use `GET /incidents/:id` to get it.

**Example – stats response**

```json
{ "total": 5, "open": 2, "inProgress": 2, "resolved": 1, "criticalActive": 1 }
```

**Example request – create incident**

```http
POST /api/incidents
Content-Type: application/json

{
  "title": "Payment API returning 502 errors",
  "description": "Checkout fails intermittently with 502 Bad Gateway.",
  "category": "Application",
  "priority": "Critical"
}
```

**Example request – update status only**

```http
PUT /api/incidents/6650f1c2a1b2c3d4e5f6a7b8
Content-Type: application/json

{ "status": "Resolved" }
```

**Error responses**

| Status | When | Example body |
|--------|------|--------------|
| 400 | Validation failed | `{ "message": "Validation failed", "errors": ["Title cannot be empty"] }` |
| 400 | Invalid ID format | `{ "message": "Invalid incident ID" }` |
| 400 | Malformed JSON | `{ "message": "Invalid JSON in request body" }` |
| 404 | Incident not found / unknown route | `{ "message": "Incident not found" }` |
| 500 | Unexpected server or database error | `{ "message": "Something went wrong on the server" }` |

---

## Screenshots

| Dashboard | Incident details and timeline |
|-----------|-------------------------------|
| ![Dashboard](screenshots/dashboard.png) | ![Details](screenshots/incident-details.png) |

| Report incident form | Filter (Category = Network) |
|----------------------|-----------------------------|
| ![Form](screenshots/add-form.png) | ![Filter](screenshots/filter-category.png) |

| Mobile view |
|-------------|
| ![Mobile](screenshots/mobile.png) |

---

## Testing

See [TESTING.md](TESTING.md) for the full checklist of tests performed and their results, plus the manual checks that are still pending.

## Code0 Usage

The Code0 VS Code extension is used in two areas of this project:

1. **Database integration**: Mongoose schema validation, the MongoDB Atlas connection and queries
2. **Frontend development**: form validation, UI debugging and API integration

Each activity's prompt, Code0's suggestion, the changes made and how the result was independently checked are documented in [CODE0_USAGE.md](CODE0_USAGE.md), including setup issues.

---

## Known Limitations

- **No authentication or user roles.** This is a local demonstration and should not be exposed publicly as-is.
- No pagination: all matching incidents are returned at once. That's fine for a demo, but a large dataset would need `page`/`limit` parameters.
- Activity entries don't record *who* made the change, because there are no user accounts.
- Notes can't be edited or deleted after they're added.
- No edit locking: if two people edit the same field of an incident at the same time, the last save wins.
- Delete confirmation uses the browser's built-in `confirm()` dialog.
- No incident history or audit log (only `createdAt` / `updatedAt`).
- CORS is open to all origins for local development.
- No automated test suite is included in the repository. Testing was done with temporary scripts and is recorded in `TESTING.md`.
