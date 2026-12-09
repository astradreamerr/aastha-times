import { useState, useMemo } from 'react'
import { timeAgo, articleDate } from '../utils/time'

export default function SavedView({ articles, readingList, onToggle }) {
  const [q, setQ] = useState('')
  const saved = useMemo(() => articles.filter((a) => readingList.has(a.id)), [articles, readingList])
  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    if (!query) return saved
    return saved.filter((a) => a.title.toLowerCase().includes(query) || (a.summary || '').toLowerCase().includes(query))
  }, [saved, q])

  return (
    <section className="saved-view">
      <h1 className="saved-title">Saved Articles</h1>
      <input type="search" placeholder="Search saved…" value={q} onChange={(e) => setQ(e.target.value)} className="input" />
      {filtered.length === 0 ? (
        <p className="empty-state">No saved articles.</p>
      ) : (
        <ul className="saved-list">
          {filtered.map((a) => (
            <li key={a.id || a.url} className="saved-item">
              <a href={a.url} target="_blank" rel="noopener noreferrer">{a.title}</a>
              <div className="story-meta">
                <span>{a.source}</span>
                <span>{timeAgo(articleDate(a))}</span>
                <button type="button" onClick={() => onToggle(a.id)}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
