import { useState } from 'react'
import { salvarHorarioRefeicao } from '../services/api'

const REFEICOES = [
  { tipo: 'cafe',   label: 'Café da manhã'  },
  { tipo: 'almoco', label: 'Almoço'         },
  { tipo: 'lanche', label: 'Lanche da tarde' },
  { tipo: 'jantar', label: 'Jantar'         },
]

export default function ConfigHorarios({ session, horariosIniciais, onHorariosChange, onVoltar }) {
  const userId = session?.user?.id
  const [horarios, setHorarios] = useState(horariosIniciais)
  const [salvando, setSalvando] = useState(false)
  const [feedback, setFeedback] = useState('')

  async function handleSalvar(e) {
    e.preventDefault()
    setSalvando(true)
    setFeedback('')
    try {
      await Promise.all(
        REFEICOES.map(r => salvarHorarioRefeicao(r.tipo, horarios[r.tipo]))
      )
      onHorariosChange(horarios)
      setFeedback('Horários salvos com sucesso!')
    } catch (error) {
      console.log('erro ao salvar horários:', error)
      setFeedback('Erro ao salvar. Tente novamente.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div style={s.page}>
      <header style={s.header}>
        <button onClick={onVoltar} style={s.btnVoltar}>← Voltar</button>
        <h1 style={s.titulo}>Horários das Refeições</h1>
      </header>

      <main style={s.main}>
        <div style={s.card}>
          <form onSubmit={handleSalvar}>
            {REFEICOES.map(r => (
              <div key={r.tipo} style={s.linha}>
                <label style={s.label}>{r.label}</label>
                <input
                  type="time"
                  value={horarios[r.tipo]}
                  onChange={e => setHorarios(prev => ({ ...prev, [r.tipo]: e.target.value }))}
                  style={s.input}
                />
              </div>
            ))}

            {feedback && (
              <p style={{ ...s.feedback, color: feedback.includes('Erro') ? '#dc2626' : '#16a34a' }}>
                {feedback}
              </p>
            )}

            <button type="submit" disabled={salvando} style={s.btnSalvar}>
              {salvando ? 'Salvando...' : 'Salvar Horários'}
            </button>
          </form>
        </div>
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
    alignItems: 'center',
    gap: 16,
  },
  btnVoltar: {
    background: 'rgba(255,255,255,0.2)',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    padding: '8px 14px',
    cursor: 'pointer',
    fontSize: 14,
    flexShrink: 0,
  },
  titulo: {
    margin: 0,
    fontSize: 18,
    fontWeight: 'bold',
  },
  main: {
    padding: 16,
    maxWidth: 480,
    margin: '0 auto',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
    marginTop: 16,
  },
  carregando: {
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 14,
  },
  linha: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 0',
    borderBottom: '1px solid #f3f4f6',
  },
  label: {
    fontSize: 15,
    color: '#111',
    fontWeight: '500',
  },
  input: {
    padding: '8px 12px',
    fontSize: 15,
    border: '1px solid #d1d5db',
    borderRadius: 8,
    outline: 'none',
    width: 120,
    textAlign: 'center',
  },
  feedback: {
    fontSize: 14,
    margin: '16px 0 0',
    textAlign: 'center',
  },
  btnSalvar: {
    width: '100%',
    marginTop: 20,
    padding: '12px 0',
    backgroundColor: '#4f46e5',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: 15,
  },
}
