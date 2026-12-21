import { ClipboardList, CircleDot, Timer, CheckCircle2, Flame } from 'lucide-react';

// Shows the summary cards. The numbers come from GET /api/incidents/stats,
// which counts the records in MongoDB (nothing is hardcoded).
function Dashboard({ stats }) {
  // Percentage of all incidents, used for the small bar under each status card
  const percent = (count) => (stats.total ? Math.round((count / stats.total) * 100) : 0);
  const active = stats.open + stats.inProgress;

  const cards = [
    {
      label: 'Total Incidents',
      value: stats.total,
      hint: `${active} active`,
      icon: ClipboardList,
      className: 'total',
    },
    {
      label: 'Open',
      value: stats.open,
      hint: `${percent(stats.open)}% of total`,
      bar: percent(stats.open),
      icon: CircleDot,
      className: 'open',
    },
    {
      label: 'In Progress',
      value: stats.inProgress,
      hint: `${percent(stats.inProgress)}% of total`,
      bar: percent(stats.inProgress),
      icon: Timer,
      className: 'in-progress',
    },
    {
      label: 'Resolved',
      value: stats.resolved,
      hint: `${percent(stats.resolved)}% of total`,
      bar: percent(stats.resolved),
      icon: CheckCircle2,
      className: 'resolved',
    },
    {
      label: 'Critical Active',
      value: stats.criticalActive,
      hint: stats.criticalActive > 0 ? 'Needs attention' : 'All clear',
      icon: Flame,
      className: `critical ${stats.criticalActive > 0 ? 'alerting' : ''}`,
    },
  ];

  return (
    <section className="stats">
      {cards.map(({ label, value, hint, bar, icon: Icon, className }) => (
        <div key={label} className={`stat-card ${className}`}>
          <div className="stat-top">
            <p className="stat-label">{label}</p>
            <span className="stat-icon">
              <Icon size={16} />
            </span>
          </div>
          <p className="stat-value">{value}</p>
          <p className="stat-hint">{hint}</p>
          {bar !== undefined && (
            <div className="stat-bar">
              <span style={{ width: `${bar}%` }} />
            </div>
          )}
        </div>
      ))}
    </section>
  );
}

export default Dashboard;
