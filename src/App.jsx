import { useState, useEffect } from 'react'
import Login from './pages/Login'
import Home from './pages/Home'
import ConfigHorarios from './pages/ConfigHorarios'
import { getSession, getHorariosRefeicao } from './services/api'

const HORARIOS_PADRAO = { cafe: '07:00', almoco: '12:00', lanche: '15:00', jantar: '19:00' }

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [pagina, setPagina] = useState('home')
  const [horarios, setHorarios] = useState(HORARIOS_PADRAO)

  useEffect(() => {
    getSession().then(s => {
      setSession(s)
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    if (!session?.user?.id) return
    getHorariosRefeicao(session.user.id)
      .then(rows => {
        setHorarios(prev => {
          const atualizado = { ...prev }
          rows.forEach(r => { atualizado[r.tipo_refeicao] = r.horario.slice(0, 5) })
          return atualizado
        })
      })
      .catch(() => {})
  }, [session?.user?.id])

  if (loading) return null

  if (!session) return <Login onLogin={() => getSession().then(setSession)} />

  if (pagina === 'config-horarios') {
    return (
      <ConfigHorarios
        session={session}
        horariosIniciais={horarios}
        onHorariosChange={setHorarios}
        onVoltar={() => setPagina('home')}
      />
    )
  }

  return (
    <Home
      session={session}
      horarios={horarios}
      onLogout={() => setSession(null)}
      onNavegar={setPagina}
    />
  )
}
