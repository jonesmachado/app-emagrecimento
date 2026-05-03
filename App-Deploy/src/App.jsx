import { useState } from 'react';
import { Building2, LayoutDashboard, LogOut, ShieldCheck, Users } from 'lucide-react';
import { useAuth } from './context/AuthContext.jsx';
import Login from './components/Login.jsx';
import Dashboard from './components/Dashboard.jsx';
import AdminPanel from './components/AdminPanel.jsx';
import UsersPanel from './components/UsersPanel.jsx';

export default function App() {
  const { user, logout } = useAuth();
  const [view, setView] = useState('dashboard');

  if (!user) return <Login />;

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">F</div>
          <div>
            <strong>FleetTrack</strong>
            <span>SaaS</span>
          </div>
        </div>

        <button className={view === 'dashboard' ? 'nav active' : 'nav'} onClick={() => setView('dashboard')}>
          <LayoutDashboard size={18} /> Dashboard
        </button>
        <button className={view === 'users' ? 'nav active' : 'nav'} onClick={() => setView('users')}>
          <Users size={18} /> Usuários
        </button>
        {user.role === 'admin' && (
          <button className={view === 'admin' ? 'nav active' : 'nav'} onClick={() => setView('admin')}>
            <ShieldCheck size={18} /> Admin SaaS
          </button>
        )}

        <div className="account">
          <Building2 size={18} />
          <div>
            <strong>{user.name}</strong>
            <span>{user.companyName || 'Administrador geral'}</span>
          </div>
        </div>
        <button className="logout" onClick={logout}>
          <LogOut size={18} /> Sair
        </button>
      </aside>

      <main className="content">
        {view === 'dashboard' && <Dashboard />}
        {view === 'users' && <UsersPanel />}
        {view === 'admin' && <AdminPanel />}
      </main>
    </div>
  );
}
