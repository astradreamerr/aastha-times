import { MARKETS } from '../data/markets'

export default function MarketsSection({ markets = MARKETS }) {
  return (
    <section className="markets-ticker">
      {markets.map((m) => {
        const isUp = !m.change.startsWith('-')
        return (
          <span key={m.label} className="market-tile">
            <span className="market-symbol">{m.label}</span>
            <span className="market-value">{m.value}</span>
            <span className={`market-change ${isUp ? 'up' : 'down'}`}>{m.change} {m.changePct}</span>
          </span>
        )
      })}
    </section>
  )
}
