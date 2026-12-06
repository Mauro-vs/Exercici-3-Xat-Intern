export default function Logo({ size = 28, withName = false }) {
  return (
    <span className="logo">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" className="logo-bg" />
        <path
          className="logo-bubble"
          d="M9 11.5A3.5 3.5 0 0 1 12.5 8h7a3.5 3.5 0 0 1 3.5 3.5v4a3.5 3.5 0 0 1-3.5 3.5H15l-4 3.5v-3.8a3.5 3.5 0 0 1-2-3.2z"
        />
      </svg>
      {withName && <span className="logo-name">xarra</span>}
    </span>
  );
}
