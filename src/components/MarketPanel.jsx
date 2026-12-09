import { useEffect, useState } from 'react'

export default function MarketPanel() {
  const [data, setData] = useState([])
  const [status, setStatus] = useState('loading')
  useEffect(() => {
    fetch('/api/markets')
      .then((r) => r.json())
      .then((d) => {
        setData(d.data || [])
        setStatus('ok')
      })
      .catch(() => setStatus('unavailable'))
  }, [])

  if (status !== 'ok' || data.length === 0) return null

  return (
    <section className="market-strip" aria-label="Markets snapshot">
      <span className="market-strip-title">Markets Snapshot</span>
      <ul className="market-strip-list">
        {data.map((m) => (
          <li key={m.label} className="market-strip-item">
            <span className="market-strip-symbol">{m.label}</span>
            <span className="market-strip-price">{m.price}</span>
            <span className={m.isUp ? 'up' : 'down'}>{m.changePercent}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}