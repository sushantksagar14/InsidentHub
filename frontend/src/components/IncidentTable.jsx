import {
  Pencil,
  Trash2,
  Inbox,
  Eye,
  SearchX,
  Server,
  Wifi,
  Database,
  Lock,
  AppWindow,
  Boxes,
} from 'lucide-react';
import { STATUSES } from '../constants';
import { toClassName, formatDay, formatTime, getInitials } from '../utils';

// One icon per category
const CATEGORY_ICONS = {
  Server: Server,
  Network: Wifi,
  Database: Database,
  Security: Lock,
  Application: AppWindow,
  Other: Boxes,
};

// Displays the list of incidents with view, edit, delete and quick status change.
function IncidentTable({ incidents, loading, hasFilters, onView, onEdit, onDelete, onStatusChange }) {
  if (loading) {
    return (
      <div className="table-message">
        <div className="spinner" />
        <p>Loading incidents...</p>
      </div>
    );
  }

  if (incidents.length === 0) {
    return (
      <div className="table-message">
        <div className="empty-icon">{hasFilters ? <SearchX size={26} /> : <Inbox size={26} />}</div>
        <p className="empty-title">{hasFilters ? 'No results' : 'No incidents yet'}</p>
        <p>
          {hasFilters
            ? 'No incidents match your search or filters.'
            : 'No incidents yet. Click "Report Incident" to report the first one.'}
        </p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="incident-table">
        <thead>
          <tr>
            <th>Incident</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Assigned To</th>
            <th>Created</th>
            <th>Updated</th>
            <th className="th-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {incidents.map((incident) => {
            const CategoryIcon = CATEGORY_ICONS[incident.category] || Boxes;
            return (
              <tr key={incident._id}>
                <td data-label="Incident">
                  <button className="link-btn incident-title" onClick={() => onView(incident)}>
                    {incident.title}
                  </button>
                  <p className="incident-desc">{incident.description}</p>
                </td>
                <td data-label="Category">
                  <span className="category">
                    <CategoryIcon size={15} />
                    {incident.category}
                  </span>
                </td>
                <td data-label="Priority">
                  <span className={`badge priority-${toClassName(incident.priority)}`}>
                    {incident.priority}
                  </span>
                </td>
                <td data-label="Status">
                  <select
                    className={`status-select status-${toClassName(incident.status)}`}
                    value={incident.status}
                    onChange={(e) => onStatusChange(incident, e.target.value)}
                    aria-label="Change status"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td data-label="Assigned To">
                  {incident.assignedTo ? (
                    <span className="assignee">
                      <span className="avatar">{getInitials(incident.assignedTo)}</span>
                      {incident.assignedTo}
                    </span>
                  ) : (
                    <span className="muted">Unassigned</span>
                  )}
                </td>
                <td data-label="Created">
                  <span className="datetime">
                    <span className="date">{formatDay(incident.createdAt)}</span>
                    <span className="time">{formatTime(incident.createdAt)}</span>
                  </span>
                </td>
                <td data-label="Updated">
                  <span className="datetime">
                    <span className="date">{formatDay(incident.updatedAt)}</span>
                    <span className="time">{formatTime(incident.updatedAt)}</span>
                  </span>
                </td>
                <td data-label="Actions">
                  <div className="actions">
                    <button className="icon-btn view" onClick={() => onView(incident)} title="View details" aria-label="View details">
                      <Eye size={16} />
                    </button>
                    <button className="icon-btn edit" onClick={() => onEdit(incident)} title="Edit" aria-label="Edit">
                      <Pencil size={16} />
                    </button>
                    <button className="icon-btn delete" onClick={() => onDelete(incident)} title="Delete" aria-label="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default IncidentTable;
