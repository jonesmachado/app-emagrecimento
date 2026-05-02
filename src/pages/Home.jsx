import { useState, useEffect } from 'react'
import { logout, getProgresso, salvarProgresso, getPlanoAlimentar } from '../services/api'
import ControlePeso from '../components/ControlePeso'

const ORDEM_REFEICOES = ['cafe', 'almoco', 'lanche', 'jantar']

const tipoConfig = {
  cafe:   { titulo: 'Café da manhã',   horario: '07:00' },
  almoco: { titulo: 'Almoço',          horario: '12:00' },
  lanche: { titulo: 'Lanche da tarde', horario: '15:00' },
  jantar: { titulo: 'Jantar',          horario: '19:00' },
}

// compatibilidade com dados antigos que usam 'janta'
function normalizarTipo(tipo) {
  return tipo === 'janta' ? 'jantar' : tipo
}

const exerciciosBase = [
  { id: 1, nome: 'Caminhada', duracao: '30 min' },
  { id: 2, nome: 'Abdominais', duracao: '3 séries' },
  { id: 3, nome: 'Alongamento', duracao: '10 min' },
]

function dataHoje() {
  const d = new Date()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

export default function Home({ session, horarios, onLogout, onNavegar }) {
  const [agua, setAgua] = useState(false)
  const [treinos, setTreinos] = useState(exerciciosBase.map(e => ({ ...e, feito: false })))
  const [salvando, setSalvando] = useState(false)
  const [refeicoes, setRefeicoes] = useState([])

  const userId = session?.user?.id
  const email = session?.user?.email ?? ''
  const nome = email.split('@')[0]

  useEffect(() => {
    const timer = setTimeout(() => setAgua(true), 3000)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    getPlanoAlimentar(1).then(rows => {
      const agrupado = {}
      rows.forEach(r => {
        const tipo = normalizarTipo(r.tipo_refeicao)
        if (!agrupado[tipo]) agrupado[tipo] = []
        agrupado[tipo].push(r.descricao)
      })
      const lista = ORDEM_REFEICOES.map(tipo => ({
        id: tipo,
        titulo: tipoConfig[tipo].titulo,
        itens: agrupado[tipo] ?? [],
      }))
      setRefeicoes(lista)
    }).catch(() => {})
  }, [])

  useEffect(() => {
    async function carregarProgresso() {
      try {
        const rows = await getProgresso(userId, dataHoje())
        setTreinos(exerciciosBase.map(e => {
          const salvo = rows.find(r => r.exercicio_id === e.id)
          return { ...e, feito: salvo?.feito ?? false }
        }))
      } catch (_) {}
    }
    if (userId) carregarProgresso()
  }, [userId])

  async function handleLogout() {
    await logout()
    onLogout()
  }

  async function toggleTreino(id) {
    const novoFeito = !treinos.find(t => t.id === id).feito
    setTreinos(prev => prev.map(t => t.id === id ? { ...t, feito: novoFeito } : t))
    setSalvando(true)
    try {
      await salvarProgresso(userId, dataHoje(), id, novoFeito)
    } catch (_) {
      setTreinos(prev => prev.map(t => t.id === id ? { ...t, feito: !novoFeito } : t))
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div style={s.page}>

      {/* Header */}
      <header style={s.header}>
        <div>
          <p style={s.saudacao}>Olá, {nome}</p>
          <p style={s.data}>{new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => onNavegar('config-horarios')} style={s.sair}>Horários</button>
          <button onClick={handleLogout} style={s.sair}>Sair</button>
        </div>
      </header>

      {/* Notificação de água */}
      {agua && (
        <div style={s.notificacao}>
          <span>💧</span>
          <span>Hora de beber água! Mantenha-se hidratado.</span>
          <button onClick={() => setAgua(false)} style={s.fechar}>✕</button>
        </div>
      )}

      <main style={s.main}>

        {/* Plano alimentar */}
        <section>
          <h2 style={s.secaoTitulo}>Plano Alimentar</h2>
          <div style={s.grid}>
            {refeicoes.map(r => (
              <div key={r.id} style={s.card}>
                <div style={s.cardHeader}>
                  <strong>{r.titulo}</strong>
                  <span style={s.horario}>{horarios[r.id]}</span>
                </div>
                <ul style={s.lista}>
                  {r.itens.map((item, i) => (
                    <li key={i} style={s.item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Exercícios */}
        <section>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <h2 style={{ ...s.secaoTitulo, marginBottom: 0 }}>Exercícios de Hoje</h2>
            {salvando && <span style={{ fontSize: 12, color: '#6b7280' }}>Salvando...</span>}
          </div>
          <div style={s.cardSimples}>
            {treinos.map(t => (
              <div key={t.id} style={s.treino} onClick={() => toggleTreino(t.id)}>
                <div style={{ ...s.check, background: t.feito ? '#4f46e5' : '#e5e7eb' }}>
                  {t.feito && <span style={{ color: '#fff', fontSize: 12 }}>✓</span>}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ ...s.treinoNome, textDecoration: t.feito ? 'line-through' : 'none', color: t.feito ? '#9ca3af' : '#111' }}>{t.nome}</p>
                  <p style={s.treinoDuracao}>{t.duracao}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Controle de Peso */}
        <section>
          <ControlePeso userId={userId} />
        </section>

      </main>
    </div>
  )
}

const s = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
    fontFamily: 'sans-serif',
  },
  header: {
    backgroundColor: '#4f46e5',
    color: '#fff',
    padding: '16px 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  saudacao: { margin: 0, fontWeight: 'bold', fontSize: 18 },
  data: { margin: 0, fontSize: 13, opacity: 0.85, textTransform: 'capitalize' },
  sair: {
    background: 'rgba(255,255,255,0.2)',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    padding: '8px 14px',
    cursor: 'pointer',
    fontSize: 14,
  },
  notificacao: {
    backgroundColor: '#eff6ff',
    borderLeft: '4px solid #3b82f6',
    padding: '12px 16px',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    fontSize: 14,
    color: '#1e40af',
  },
  fechar: {
    marginLeft: 'auto',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#1e40af',
    fontSize: 16,
  },
  main: {
    padding: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 28,
    maxWidth: 700,
    margin: '0 auto',
  },
  secaoTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    marginTop: 0,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: 12,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  horario: {
    fontSize: 12,
    color: '#6b7280',
    backgroundColor: '#f3f4f6',
    padding: '2px 8px',
    borderRadius: 20,
  },
  lista: { margin: 0, padding: '0 0 0 16px' },
  item: { fontSize: 14, color: '#444', marginBottom: 4 },
  cardSimples: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: '4px 0',
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
  },
  treino: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '14px 16px',
    borderBottom: '1px solid #f3f4f6',
    cursor: 'pointer',
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: 6,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  treinoNome: { margin: 0, fontSize: 15, fontWeight: '500' },
  treinoDuracao: { margin: 0, fontSize: 13, color: '#6b7280' },
}
