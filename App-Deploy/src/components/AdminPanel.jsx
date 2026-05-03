import { useEffect, useState } from 'react';
import { Building2, Plus } from 'lucide-react';
import { api } from '../services/api.js';

export default function AdminPanel() {
  const [companies, setCompanies] = useState([]);
  const [form, setForm] = useState({ name: '', document: '' });
  const [notice, setNotice] = useState('');

  async function load() {
    setCompanies(await api('/api/admin/companies'));
  }

  useEffect(() => { load(); }, []);

  async function submit(event) {
    event.preventDefault();
    await api('/api/admin/companies', { method: 'POST', body: JSON.stringify(form) });
    setForm({ name: '', document: '' });
    setNotice('Cliente criado.');
    load();
  }

  return (
    <div>
      <header className="page-head">
        <div>
          <h1>Painel admin</h1>
          <p>Gerencie clientes, volume de usuários e veículos por empresa.</p>
        </div>
      </header>
      {notice && <div className="alert">{notice}</div>}
      <form className="inline-form" onSubmit={submit}>
        <input placeholder="Nome da empresa" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Documento" value={form.document} onChange={(e) => setForm({ ...form, document: e.target.value })} />
        <button className="primary"><Plus size={16} /> Criar cliente</button>
      </form>
      <div className="table">
        {companies.map((company) => (
          <div className="table-row" key={company.id}>
            <Building2 size={18} />
            <strong>{company.name}</strong>
            <span>{company.document || 'Sem documento'}</span>
            <span>{company.users} usuários</span>
            <span>{company.vehicles} veículos</span>
            <span className={company.active ? 'pill ok' : 'pill warn'}>{company.active ? 'Ativo' : 'Inativo'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
