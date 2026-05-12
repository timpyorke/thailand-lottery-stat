export function BootSplash() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      color: 'var(--ink)',
      display: 'grid',
      placeItems: 'center',
    }}>
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
        padding: '32px 44px',
        border: '1px solid var(--line)',
        background: 'var(--panel)',
        borderRadius: 12,
        minWidth: 260,
      }}>
        <div className="spinner" />
        <div className="mono" style={{ fontSize: 11, letterSpacing: '0.14em', color: 'var(--ink-mute)', textTransform: 'uppercase' }}>
          Loading draws…
        </div>
        <div className="mono" style={{ fontSize: 10, color: 'var(--ink-mute)' }}>
          Seeding local database
        </div>
      </div>
      <style>{`
        .spinner {
          width: 22px; height: 22px;
          border: 2px solid rgba(217,170,90,0.22);
          border-top-color: var(--gold);
          border-radius: 50%;
          animation: spin 0.9s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
