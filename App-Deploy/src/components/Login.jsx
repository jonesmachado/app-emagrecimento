import { useState } from 'react';
import { Car, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('admin@fleettrack.local');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <section className="login-panel">
        <div className="login-visual">
          <div className="pulse-car"><Car size={44} /></div>
          <h1>FleetTrack</h1>
          <p>Operação veicular em tempo real, multiempresa e pronta para Traccar.</p>
        </div>
        <form className="login-form" onSubmit={submit}>
          <h2>Entrar</h2>
          <label>
            <span>Email</span>
            <div className="field"><Mail size={18} /><input value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          </label>
          <label>
            <span>Senha</span>
            <div className="field"><Lock size={18} /><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          </label>
          {error && <div className="alert error">{error}</div>}
          <button className="primary" disabled={loading}>{loading ? 'Entrando...' : 'Acessar sistema'}</button>
        </form>
      </section>
    </div>
  );
}
