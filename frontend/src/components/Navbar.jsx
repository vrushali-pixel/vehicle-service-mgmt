import { Link, useLocation } from 'react-router-dom';
import { Car, Wrench, Package, CreditCard, BarChart3 } from 'lucide-react';

const links = [
  { to: '/', icon: BarChart3, label: 'Dashboard' },
  { to: '/vehicles', icon: Car, label: 'Vehicles' },
  { to: '/components', icon: Package, label: 'Components' },
  { to: '/issues', icon: Wrench, label: 'Issues' },
  { to: '/payments', icon: CreditCard, label: 'Payments' },
];

export default function Navbar() {
  const { pathname } = useLocation();
  return (
    <nav style={{ background: '#1e293b', color: '#f8fafc', padding: '0 2rem', display: 'flex', alignItems: 'center', gap: '2rem', height: 60, boxShadow: '0 1px 4px rgba(0,0,0,0.3)', position: 'sticky', top: 0, zIndex: 100 }}>
      <span style={{ fontWeight: 700, fontSize: 18, color: '#38bdf8', whiteSpace: 'nowrap' }}>⚙ VehicleServ</span>
      <div style={{ display: 'flex', gap: '0.5rem', flex: 1 }}>
        {links.map(({ to, icon: Icon, label }) => (
          <Link key={to} to={to} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 8, textDecoration: 'none', fontSize: 14, fontWeight: 500, color: pathname === to ? '#38bdf8' : '#94a3b8', background: pathname === to ? 'rgba(56,189,248,0.1)' : 'transparent' }}>
            <Icon size={16} /> {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
