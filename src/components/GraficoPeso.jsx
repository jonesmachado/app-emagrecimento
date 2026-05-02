export default function GraficoPeso({ dados }) {
  if (dados.length < 2) return (
    <p style={{ fontSize: 13, color: '#9ca3af', textAlign: 'center', padding: '16px 0' }}>
      Registre pelo menos 2 dias para ver o gráfico.
    </p>
  )

  const W = 300
  const H = 100
  const pad = 10

  const valores = dados.map(d => parseFloat(d.peso))
  const min = Math.min(...valores)
  const max = Math.max(...valores)
  const range = max - min || 1

  const pontos = dados.map((d, i) => {
    const x = pad + (i / (dados.length - 1)) * (W - pad * 2)
    const y = H - pad - ((parseFloat(d.peso) - min) / range) * (H - pad * 2)
    return { x, y, valor: d.peso, data: d.data }
  })

  const path = pontos.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 100 }}>
      <polyline
        fill="none"
        stroke="#4f46e5"
        strokeWidth="2"
        points={pontos.map(p => `${p.x},${p.y}`).join(' ')}
      />
      {pontos.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={3} fill="#4f46e5" />
          {(i === 0 || i === pontos.length - 1) && (
            <text x={p.x} y={p.y - 6} fontSize={9} textAnchor="middle" fill="#6b7280">
              {p.peso}kg
            </text>
          )}
        </g>
      ))}
    </svg>
  )
}
