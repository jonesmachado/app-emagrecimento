import { useState, useEffect } from 'react'
import GraficoPeso from './GraficoPeso'
import { getPesos, salvarPeso } from '../services/api'

function dataHoje() {
  const d = new Date()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

export default function ControlePeso({ userId }) {
  const [pesos, setPesos] = useState([])
  const [valor, setValor] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    getPesos(userId).then(setPesos).catch(() => {})
  }, [userId])

  const pesoHoje = pesos.find(p => p.data === dataHoje())

  async function handleSalvar(e) {
    e.preventDefault()
    const num = parseFloat(valor.replace(',', '.'))
    if (!num || num < 20 || num > 300) {
      setErro('Peso inválido')
      return
    }
    setErro('')
    setSalvando(true)
    try {
      await salvarPeso(userId, dataHoje(), num)
      const atualizado = await getPesos(userId)
      setPesos(atualizado)
      setValor('')
    } catch {
      setErro('Erro ao salvar')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div style={s.card}>
      <h2 style={s.titulo}>Controle de Peso</h2>

      <form onSubmit={handleSalvar} style={s.form}>
        <input
          type="number"
          step="0.1"
          min="20"
          max="300"
          placeholder={pesoHoje?.peso != null ? `Hoje: ${pesoHoje.peso} kg` : 'Ex: 72.5'}
          value={valor}
          onChange={e => setValor(e.target.value)}
          style={s.input}
        />
        <button type="submit" disabled={salvando} style={s.btn}>
          {salvando ? '...' : 'Salvar'}
        </button>
      </form>

      {erro && <p style={s.erro}>{erro}</p>}

      <GraficoPeso dados={pesos} />

      {pesos.length > 0 && (
        <div style={s.historico}>
          {[...pesos].reverse().slice(0, 7).map(p => (
            <div key={p.data} style={s.linha}>
              <span style={s.dataTexto}>
                {new Date(p.data + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
              </span>
              <span style={s.pesoTexto}>{p.peso} kg</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const s = {
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
  },
  titulo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    margin: '0 0 12px',
  },
  form: {
    display: 'flex',
    gap: 8,
    marginBottom: 8,
  },
  input: {
    flex: 1,
    padding: '8px 12px',
    fontSize: 15,
    border: '1px solid #d1d5db',
    borderRadius: 8,
    outline: 'none',
  },
  btn: {
    padding: '8px 16px',
    backgroundColor: '#4f46e5',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: 14,
  },
  erro: { color: '#dc2626', fontSize: 13, margin: '4px 0 0' },
  historico: {
    marginTop: 12,
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  linha: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '6px 0',
    borderBottom: '1px solid #f3f4f6',
    fontSize: 14,
  },
  dataTexto: { color: '#6b7280' },
  pesoTexto: { fontWeight: '600', color: '#111' },
}
