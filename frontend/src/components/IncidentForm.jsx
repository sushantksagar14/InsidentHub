import { useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORIES, PRIORITIES, STATUSES } from '../constants';

const emptyForm = {
  title: '',
  description: '',
  category: 'Server',
  priority: 'Medium',
  status: 'Open',
  assignedTo: '',
};

// Modal form used for both "Add Incident" and "Edit Incident".
// If an incident is passed in, the form is filled with its values (edit mode).
function IncidentForm({ incident, onSubmit, onClose }) {
  const isEdit = Boolean(incident);

  const [form, setForm] = useState(
    isEdit
      ? {
          title: incident.title,
          description: incident.description,
          category: incident.category,
          priority: incident.priority,
          status: incident.status,
          assignedTo: incident.assignedTo || '',
        }
      : emptyForm
  );
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: '' }); // clear the error while typing
  };

  // Simple client-side validation (the backend validates again)
  const validate = () => {
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = 'Title is required';
    else if (form.title.trim().length > 100) newErrors.title = 'Title must be 100 characters or less';
    if (!form.description.trim()) newErrors.description = 'Description is required';
    else if (form.description.trim().length > 1000)
      newErrors.description = 'Description must be 1000 characters or less';
    if (form.assignedTo.trim().length > 50) newErrors.assignedTo = 'Assigned To must be 50 characters or less';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSaving(true);
    const success = await onSubmit({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      assignedTo: form.assignedTo.trim(),
    });
    // If saving failed, keep the modal open so the user can fix the problem
    if (!success) setSaving(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      {/* stopPropagation so clicking inside the modal does not close it */}
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{isEdit ? 'Edit Incident' : 'Report New Incident'}</h2>
            <p className="modal-subtitle">
              {isEdit ? 'Update the details of this incident.' : 'Describe the issue so the team can start working on it.'}
            </p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <form className="modal-body" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="title">
              Title <span className="required">*</span>
              <span className="char-count">{form.title.length}/100</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Production server not responding"
              maxLength={100}
            />
            {errors.title && <p className="field-error">{errors.title}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="description">
              Description <span className="required">*</span>
              <span className="char-count">{form.description.length}/1000</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the issue, affected systems and impact"
              maxLength={1000}
            />
            {errors.description && <p className="field-error">{errors.description}</p>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">Category</label>
              <select id="category" name="category" value={form.category} onChange={handleChange}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="priority">Priority</label>
              <select id="priority" name="priority" value={form.priority} onChange={handleChange}>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select id="status" name="status" value={form.status} onChange={handleChange}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="assignedTo">Assigned To (optional)</label>
            <input
              id="assignedTo"
              name="assignedTo"
              type="text"
              value={form.assignedTo}
              onChange={handleChange}
              placeholder="e.g. Network Team or Priya Sharma"
              maxLength={50}
            />
            {errors.assignedTo && <p className="field-error">{errors.assignedTo}</p>}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default IncidentForm;
