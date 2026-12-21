import { useEffect, useState } from 'react';
import { X, Pencil, MessageSquare, Activity } from 'lucide-react';
import { getIncidentById, addIncidentNote, getErrorMessage } from '../services/api';
import { toClassName, formatDate, formatDay, formatTime } from '../utils';

// Modal that shows one incident in full, its activity timeline,
// and a small form to add a work note.
function IncidentDetails({ incidentId, onClose, onEdit, onNoteAdded }) {
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  // Load the full incident (with timeline) from GET /api/incidents/:id
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getIncidentById(incidentId);
        setIncident(res.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [incidentId]);

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!note.trim()) {
      setNoteError('Note cannot be empty');
      return;
    }

    setSavingNote(true);
    try {
      const res = await addIncidentNote(incidentId, note.trim());
      setIncident(res.data); // response contains the updated timeline
      setNote('');
      setNoteError('');
      onNoteAdded();
    } catch (err) {
      setNoteError(getErrorMessage(err));
    } finally {
      setSavingNote(false);
    }
  };

  // Newest activity first
  const timeline = incident ? [...(incident.activity || [])].reverse() : [];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>Incident Details</h2>
            <p className="modal-subtitle">
              Reference <span className="ref">INC-{incidentId.slice(-6).toUpperCase()}</span>
            </p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {loading && (
            <div className="table-message">
              <div className="spinner" />
              <p>Loading details...</p>
            </div>
          )}

          {!loading && error && <div className="alert alert-error">{error}</div>}

          {!loading && incident && (
            <>
              <h3 className="details-title">{incident.title}</h3>
              <div className="details-badges">
                <span className={`badge status-${toClassName(incident.status)}`}>{incident.status}</span>
                <span className={`badge priority-${toClassName(incident.priority)}`}>{incident.priority}</span>
                <span className="badge category">{incident.category}</span>
              </div>

              <p className="details-description">{incident.description}</p>

              <dl className="details-grid">
                <div>
                  <dt>Assigned To</dt>
                  <dd>{incident.assignedTo || 'Unassigned'}</dd>
                </div>
                <div>
                  <dt>Created</dt>
                  <dd>
                    <span className="date">{formatDay(incident.createdAt)}</span>
                    <span className="time">{formatTime(incident.createdAt)}</span>
                  </dd>
                </div>
                <div>
                  <dt>Last Updated</dt>
                  <dd>
                    <span className="date">{formatDay(incident.updatedAt)}</span>
                    <span className="time">{formatTime(incident.updatedAt)}</span>
                  </dd>
                </div>
                <div>
                  <dt>Resolved</dt>
                  <dd>
                    {incident.resolvedAt ? (
                      <>
                        <span className="date">{formatDay(incident.resolvedAt)}</span>
                        <span className="time">{formatTime(incident.resolvedAt)}</span>
                      </>
                    ) : (
                      'Not resolved yet'
                    )}
                  </dd>
                </div>
              </dl>

              <h4 className="section-title">
                <Activity size={16} /> Activity Timeline
              </h4>

              <form className="note-form" onSubmit={handleAddNote} noValidate>
                <textarea
                  rows={2}
                  placeholder="Add a work note, e.g. 'Restarted the service, monitoring for 30 minutes'"
                  value={note}
                  onChange={(e) => {
                    setNote(e.target.value);
                    setNoteError('');
                  }}
                  maxLength={500}
                  aria-label="Work note"
                />
                <button type="submit" className="btn btn-primary" disabled={savingNote}>
                  <MessageSquare size={16} /> {savingNote ? 'Adding...' : 'Add Note'}
                </button>
              </form>
              {noteError && <p className="field-error">{noteError}</p>}

              {timeline.length === 0 ? (
                <p className="muted timeline-empty">No activity recorded yet.</p>
              ) : (
                <ul className="timeline">
                  {timeline.map((item) => (
                    <li key={item._id} className={`timeline-item ${item.type}`}>
                      <p className="timeline-message">
                        {item.type === 'note' && <strong>Note: </strong>}
                        {item.message}
                      </p>
                      <p className="timeline-date">{formatDate(item.createdAt)}</p>
                    </li>
                  ))}
                </ul>
              )}

              <div className="modal-actions">
                <button className="btn btn-secondary" onClick={onClose}>
                  Close
                </button>
                <button className="btn btn-primary" onClick={() => onEdit(incident)}>
                  <Pencil size={16} /> Edit Incident
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default IncidentDetails;
