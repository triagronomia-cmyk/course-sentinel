import { useEffect, useState } from 'react';

const ALL_MODULES = [
  { id: 'dollarspot', label: 'DollarSpot', url: 'https://' + 'dollarspot' + '.triagronomia.com' },
  { id: 'course', label: 'CourseSentinel', url: 'https://' + 'course' + '.triagronomia.com' },
  { id: 'nutri', label: 'NutriSentinel', url: 'https://' + 'nutri' + '.triagronomia.com' },
  { id: 'turf', label: 'TurfGuard', url: 'https://' + 'turf' + '.triagronomia.com' },
];

const DASHBOARD_URL = ['https:', '', 'www.triagronomia.com', 'dashboard'].join('/');

export function SuiteBar({ active }: { active: 'dollarspot' | 'course' | 'nutri' | 'turf' }) {
  const [allowed, setAllowed] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('tria_moduli');
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {}
    return [active];
  });

  useEffect(() => {
    fetch('/api/auth/sso', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.moduli) && data.moduli.length > 0) {
          setAllowed(data.moduli);
          try {
            localStorage.setItem('tria_moduli', JSON.stringify(data.moduli));
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  const visibleModules = ALL_MODULES.filter((m) => allowed.includes(m.id));

  const handleBackToDashboard = () => {
    window.location.assign(DASHBOARD_URL);
  };

  return (
    <div
      style={{
        background: 'linear-gradient(90deg, #0B0F0D 0%, #1B4332 50%, #0B0F0D 100%)',
        borderBottom: '1px solid rgba(212, 175, 55, 0.35)',
        color: '#F8FAFC',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '12px',
        position: 'sticky',
        top: 0,
        zIndex: 9999,
      }}
    >
      <div
        style={{
          maxWidth: '1400px',
          margin: '0 auto',
          padding: '7px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <a
          href={DASHBOARD_URL}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', color: '#D4AF37', fontWeight: 700 }}
        >
          <img
            src={['https:', '', 'www.triagronomia.com', 'logo-completo.png'].join('/')}
            alt="Triagronomia"
            style={{ height: '22px', width: 'auto', objectFit: 'contain' }}
          />
        </a>

        <nav style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {visibleModules.map((m) => {
            const isActive = m.id === active;
            return (
              <a
                key={m.id}
                href={m.url}
                style={{
                  padding: '4px 11px',
                  borderRadius: '6px',
                  textDecoration: 'none',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? '#0B0F0D' : '#E2E8F0',
                  background: isActive ? '#D4AF37' : 'rgba(255, 255, 255, 0.08)',
                  border: isActive ? '1px solid #D4AF37' : '1px solid rgba(255, 255, 255, 0.14)',
                  transition: 'all 0.15s ease',
                }}
              >
                {m.label}
              </a>
            );
          })}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <a
            href={DASHBOARD_URL}
            style={{
              padding: '4px 10px',
              borderRadius: '6px',
              textDecoration: 'none',
              color: '#D4AF37',
              border: '1px solid rgba(212, 175, 55, 0.45)',
              fontWeight: 600,
            }}
          >
            Area Clienti
          </a>
          <button
            type="button"
            onClick={handleBackToDashboard}
            style={{
              padding: '4px 10px',
              borderRadius: '6px',
              background: 'rgba(220, 38, 38, 0.18)',
              border: '1px solid rgba(248, 113, 113, 0.45)',
              color: '#FCA5A5',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Esci
          </button>
        </div>
      </div>
    </div>
  );
}
