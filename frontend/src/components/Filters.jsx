import { Search, X } from 'lucide-react';
import { STATUSES, PRIORITIES, CATEGORIES, SORT_OPTIONS } from '../constants';

// Toolbar with search box, filter dropdowns, sort and a clear button.
// "filters" holds the current values; "onChange" updates one value.
function Filters({ filters, onChange, onClear }) {
  const hasActiveFilters = filters.search || filters.status || filters.priority || filters.category;

  return (
    <div className="toolbar">
      <div className="search-box">
        <Search size={17} />
        <input
          type="text"
          placeholder="Search incidents by title..."
          value={filters.search}
          onChange={(e) => onChange('search', e.target.value)}
        />
      </div>

      <div className="toolbar-filters">
        <select value={filters.status} onChange={(e) => onChange('status', e.target.value)} aria-label="Filter by status">
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select value={filters.priority} onChange={(e) => onChange('priority', e.target.value)} aria-label="Filter by priority">
          <option value="">All Priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <select value={filters.category} onChange={(e) => onChange('category', e.target.value)} aria-label="Filter by category">
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select value={filters.sort} onChange={(e) => onChange('sort', e.target.value)} aria-label="Sort incidents">
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>

        {hasActiveFilters && (
          <button className="btn btn-ghost" onClick={onClear}>
            <X size={16} /> Clear
          </button>
        )}
      </div>
    </div>
  );
}

export default Filters;
