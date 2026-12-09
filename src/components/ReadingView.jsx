import { useEffect, useState } from 'react'
import { timeAgo, articleDate } from '../utils/time'

export default function ReadingView({ article, related, onBack }) {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement
      const scrolled = el.scrollTop
      const height = el.scrollHeight - el.clientHeight
      setProgress(height > 0 ? Math.min(100, (scrolled / height) * 100) : 0)
    }
    window.addEventListener('scroll', onScroll)
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  if (!article) return null
  return (
    <article className="reading-view">
      <div className="reading-progress" style={{ width: `${progress}%` }} />
      <button type="button" onClick={onBack}>Back</button>
      <h1 className="reading-title">{article.title}</h1>
      <div className="story-meta">
        <span>{article.source}</span>
        <span>{timeAgo(articleDate(article))}</span>
      </div>
      {article.summary && <p className="reading-body">{article.summary}</p>}
      <a href={article.url} target="_blank" rel="noopener noreferrer">Read original</a>
      {related && related.length > 0 && (
        <div className="reading-related">
          <h2>Related</h2>
          <ul>
            {related.map((r) => (
              <li key={r.id || r.url}>
                <a href={r.url} target="_blank" rel="noopener noreferrer">{r.title}</a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  )
}
