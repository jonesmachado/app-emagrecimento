import { useEffect, useState } from 'react';
import { Plus, UserRound } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function UsersPanel() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'operator', companyId: user.companyId || '' });
  const [notice, setNotice] = useState('');

  async function load() {
    const query = user.role === 'admin' && form.companyId ? `?companyId=${form.companyId}` : '';
    setUsers(await api(`/api/company/users${query}`));
    if (user.role === 'admin') setCompanies(await api('/api/admin/companies'));
  }

  useEffect(() => { load().catch(() => {}); }, [form.companyId]);

  async function submit(event) {
    event.preventDefault();
    await api('/api/company/users', { method: 'POST', body: JSON.stringify(form) });
    setForm({ ...form, name: '', email: '', password: '' });
    setNotice('Usuário criado.');
    load();
  }

  return (
    <div>
      <header className="page-head">
        <div>
          <h1>Usuários da empresa</h1>
          <p>Controle operadores e gestores por cliente.</p>
        </div>
      </header>
      {notice && <div className="alert">{notice}</div>}
      <form className="inline-form users-form" onSubmit={submit}>
        {user.role === 'admin' && (
          <select value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })} required>
            <option value="">Empresa</option>
            {companies.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}
          </select>
        )}
        <input placeholder="Nome" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input placeholder="Senha" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="operator">Operador</option>
          <option value="manager">Gestor</option>
        </select>
        <button className="primary"><Plus size={16} /> Criar</button>
      </form>
      <div className="table">
        {users.map((item) => (
          <div className="table-row" key={item.id}>
            <UserRound size={18} />
            <strong>{item.name}</strong>
            <span>{item.email}</span>
            <span>{item.role}</span>
            <span className={item.active ? 'pill ok' : 'pill warn'}>{item.active ? 'Ativo' : 'Inativo'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
