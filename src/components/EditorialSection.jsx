import { timeAgo, articleDate } from '../utils/time'

export default function EditorialSection({ label, items }) {
  if (!items || items.length === 0) return null
  const [lead, ...rest] = items
  return (
    <section className="editorial-section">
      <h2 className="fp-section-title">{label}</h2>
      <div className="editorial-lead">
        <h3 className="story-headline">{lead.title}</h3>
        {lead.summary && <p className="story-summary">{lead.summary}</p>}
        <div className="story-meta">
          <span>{lead.source}</span>
          <span>{timeAgo(articleDate(lead))}</span>
        </div>
      </div>
      <ul className="editorial-list">
        {rest.map((a) => (
          <li key={a.id || a.url}>
            <a href={a.url} target="_blank" rel="noopener noreferrer">{a.title}</a>
            <span className="editorial-meta">{a.source} · {timeAgo(articleDate(a))}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
