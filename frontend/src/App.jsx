import { useCallback, useEffect, useRef, useState } from 'react';
import { ShieldAlert, Plus, CheckCircle2, XCircle, RefreshCw, Download, X } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Filters from './components/Filters';
import IncidentTable from './components/IncidentTable';
import IncidentForm from './components/IncidentForm';
import IncidentDetails from './components/IncidentDetails';
import {
  getIncidents,
  getIncidentStats,
  createIncident,
  updateIncident,
  deleteIncident,
  getErrorMessage,
} from './services/api';
import { exportToCsv } from './utils';

const EMPTY_FILTERS = { search: '', status: '', priority: '', category: '', sort: 'newest' };
const EMPTY_STATS = { total: 0, open: 0, inProgress: 0, resolved: 0, criticalActive: 0 };

function App() {
  // Data from the backend
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(true); // true only for the first load
  const [loadError, setLoadError] = useState('');

  // Search, filters and sort (sent to the backend as query parameters)
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  // The search text is sent 300 ms after the user stops typing (fewer API calls)
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Modals
  const [showForm, setShowForm] = useState(false);
  const [editingIncident, setEditingIncident] = useState(null); // null = adding
  const [viewingId, setViewingId] = useState(null); // id shown in the details modal

  // Success / error message shown at the top of the page
  const [message, setMessage] = useState(null);
  const showMessage = (type, text) => setMessage({ type, text });

  // Hide the message automatically after 4 seconds
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  // Debounce the search text
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search), 300);
    return () => clearTimeout(timer);
  }, [filters.search]);

  // Each request gets a number. If an older request finishes after a newer
  // one (e.g. while typing fast), its result is ignored.
  const requestCounter = useRef(0);

  // Load incidents from the backend using the current search/filters/sort
  const loadIncidents = useCallback(async () => {
    const requestId = ++requestCounter.current;
    setLoadError('');
    try {
      const res = await getIncidents({
        search: debouncedSearch,
        status: filters.status,
        priority: filters.priority,
        category: filters.category,
        sort: filters.sort,
      });
      if (requestId === requestCounter.current) setIncidents(res.data);
    } catch (error) {
      if (requestId === requestCounter.current) setLoadError(getErrorMessage(error));
    } finally {
      if (requestId === requestCounter.current) setLoading(false);
    }
  }, [debouncedSearch, filters.status, filters.priority, filters.category, filters.sort]);

  // Load dashboard counts (always for ALL incidents, not affected by filters)
  const loadStats = useCallback(async () => {
    try {
      const res = await getIncidentStats();
      setStats(res.data);
    } catch {
      // The table already shows the connection error, so nothing else to do here
    }
  }, []);

  // Reload the list whenever a filter changes
  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  // Load the counts once on page load
  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // After any change we reload both, so the page always shows what is in MongoDB
  const refreshAll = () => {
    loadIncidents();
    loadStats();
  };

  // ---------- Filter handlers ----------
  const handleFilterChange = (name, value) => setFilters((prev) => ({ ...prev, [name]: value }));
  const clearFilters = () => setFilters((prev) => ({ ...EMPTY_FILTERS, sort: prev.sort }));
  const hasFilters = Boolean(filters.search || filters.status || filters.priority || filters.category);

  // ---------- Modal handlers ----------
  const openAddForm = () => {
    setEditingIncident(null);
    setShowForm(true);
  };

  const openEditForm = (incident) => {
    setViewingId(null); // close details if it was open
    setEditingIncident(incident);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingIncident(null);
  };

  // ---------- CRUD handlers ----------

  // Called by IncidentForm. Returns true if saved, false if it failed.
  const handleSave = async (formData) => {
    try {
      if (editingIncident) {
        await updateIncident(editingIncident._id, formData);
        showMessage('success', 'Incident updated successfully');
      } else {
        await createIncident(formData);
        showMessage('success', 'Incident added successfully');
      }
      closeForm();
      refreshAll();
      return true;
    } catch (error) {
      showMessage('error', getErrorMessage(error));
      return false;
    }
  };

  const handleDelete = async (incident) => {
    const confirmed = window.confirm(`Delete incident "${incident.title}"? This cannot be undone.`);
    if (!confirmed) return;

    try {
      await deleteIncident(incident._id);
      showMessage('success', 'Incident deleted successfully');
      refreshAll();
    } catch (error) {
      showMessage('error', getErrorMessage(error));
    }
  };

  const handleStatusChange = async (incident, newStatus) => {
    try {
      await updateIncident(incident._id, { status: newStatus });
      showMessage('success', `Status changed to "${newStatus}"`);
      refreshAll();
    } catch (error) {
      showMessage('error', getErrorMessage(error));
    }
  };

  const handleExport = () => {
    exportToCsv(incidents);
    showMessage('success', `Exported ${incidents.length} incident(s) to CSV`);
  };

  return (
    <div className="app">
      <header className="header">
        <div className="container header-inner">
          <div className="brand">
            <span className="brand-mark">
              <ShieldAlert size={20} />
            </span>
            <div>
              <h1>IncidentHub</h1>
              <p>IT Incident Management</p>
            </div>
          </div>
          <span className="env-pill">
            <span className="env-dot" /> Local demo
          </span>
        </div>
      </header>

      {/* Floating success / error message */}
      {message && (
        <div className={`alert alert-${message.type}`} role="alert">
          {message.type === 'success' ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
          <span>{message.text}</span>
          <button className="alert-close" onClick={() => setMessage(null)} aria-label="Dismiss">
            <X size={14} />
          </button>
        </div>
      )}

      <main className="container">
        <div className="page-head">
          <div>
            <h2>Incident Overview</h2>
            <p>Track, prioritise and resolve IT incidents across your infrastructure.</p>
          </div>
          <button className="btn btn-primary" onClick={openAddForm}>
            <Plus size={18} /> Report Incident
          </button>
        </div>

        <Dashboard stats={stats} />

        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>All Incidents</h3>
              {!loading && !loadError && (
                <p className="result-count">
                  Showing {incidents.length} of {stats.total} incident{stats.total === 1 ? '' : 's'}
                </p>
              )}
            </div>
            <button
              className="btn btn-secondary"
              onClick={handleExport}
              disabled={incidents.length === 0}
              title="Download the shown incidents as CSV"
            >
              <Download size={16} /> Export CSV
            </button>
          </div>

          <Filters filters={filters} onChange={handleFilterChange} onClear={clearFilters} />

          {loadError ? (
            <div className="table-message error">
              <XCircle size={40} />
              <p>{loadError}</p>
              <button className="btn btn-secondary" onClick={refreshAll}>
                <RefreshCw size={16} /> Try Again
              </button>
            </div>
          ) : (
            <IncidentTable
              incidents={incidents}
              loading={loading}
              hasFilters={hasFilters}
              onView={(incident) => setViewingId(incident._id)}
              onEdit={openEditForm}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
            />
          )}
        </section>
      </main>

      <footer className="footer">
        <div className="container">IncidentHub · Local demonstration without authentication</div>
      </footer>

      {showForm && (
        <IncidentForm incident={editingIncident} onSubmit={handleSave} onClose={closeForm} />
      )}

      {viewingId && (
        <IncidentDetails
          incidentId={viewingId}
          onClose={() => setViewingId(null)}
          onEdit={openEditForm}
          onNoteAdded={loadIncidents}
        />
      )}
    </div>
  );
}

export default App;
