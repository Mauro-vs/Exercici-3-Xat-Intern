export default function StatCard({ label, value, hint, highlight = false }) {
  return (
    <div className={`stat-card${highlight ? ' highlight' : ''}`}>
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {hint && <span className="stat-hint">{hint}</span>}
    </div>
  );
}
