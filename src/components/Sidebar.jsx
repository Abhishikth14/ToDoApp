import { CATEGORIES, SMART_VIEWS } from '../constants';

export default function Sidebar({ view, filters, onView, onFilter, counts }) {
  return (
    <aside className="sidebar surface">
      <p className="eyebrow">Smart lists</p>
      <nav aria-label="Task views">
        {SMART_VIEWS.map((item) => (
          <button
            className={view === item.id ? 'nav-item active' : 'nav-item'}
            key={item.id}
            onClick={() => onView(item.id)}
          >
            <span>{item.label}</span>
            <strong>{counts[item.id] ?? 0}</strong>
          </button>
        ))}
      </nav>
      <p className="eyebrow filter-title">Filter</p>
      <label>
        Category
        <select value={filters.category} onChange={(event) => onFilter('category', event.target.value)}>
          <option value="all">All categories</option>
          {CATEGORIES.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </label>
      <label>
        Priority
        <select value={filters.priority} onChange={(event) => onFilter('priority', event.target.value)}>
          <option value="all">Every priority</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </label>
    </aside>
  );
}

