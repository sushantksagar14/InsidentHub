// Allowed values (must match the backend model in backend/models/Incident.js)
export const CATEGORIES = ['Server', 'Network', 'Database', 'Security', 'Application', 'Other'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const STATUSES = ['Open', 'In Progress', 'Resolved'];

// Sort options shown in the toolbar (value is sent to the backend)
export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'priority', label: 'Highest priority' },
  { value: 'updated', label: 'Recently updated' },
];
