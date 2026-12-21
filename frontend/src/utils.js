// Small helper functions shared by several components

// Converts a value like "In Progress" into a CSS class name like "in-progress"
export const toClassName = (value) => value.toLowerCase().replace(/\s+/g, '-');

// Formats a date like "21 Dec 2026, 11:40 am"
export const formatDate = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Only the date part, e.g. "21 Dec 2026"
export const formatDay = (date) =>
  new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

// Only the time part, e.g. "11:40 am"
export const formatTime = (date) =>
  new Date(date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

// "Priya Sharma" -> "PS", "Network Team" -> "NT", "infra" -> "I"
export const getInitials = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');

// Downloads the given incidents as a CSV file (opens in Excel / Google Sheets)
export const exportToCsv = (incidents) => {
  const headers = ['Title', 'Description', 'Category', 'Priority', 'Status', 'Assigned To', 'Created', 'Updated', 'Resolved'];

  // Wrap every value in quotes and double any quotes inside it (CSV rule)
  const cell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;

  const rows = incidents.map((i) =>
    [
      i.title,
      i.description,
      i.category,
      i.priority,
      i.status,
      i.assignedTo || '',
      formatDate(i.createdAt),
      formatDate(i.updatedAt),
      i.resolvedAt ? formatDate(i.resolvedAt) : '',
    ]
      .map(cell)
      .join(',')
  );

  const csv = [headers.map(cell).join(','), ...rows].join('\r\n');

  // "\uFEFF" makes Excel read the file as UTF-8
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `incidents-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};
