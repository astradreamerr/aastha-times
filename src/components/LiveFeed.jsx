import { useState } from 'react'

export default function LiveFeed({ articles, readingList, onToggle, newArticleIds, markAsRead }) {
  const isSaved = (id) => readingList.has(id)
  const isNew = (id) => newArticleIds.has(id)
  const [timeStr] = useState(() => new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }))

  if (articles.length === 0) {
    return (
      <section className="live-feed-block">
        <div className="live-header">
          <span className="live-dot" aria-hidden="true"></span>
          <span className="live-label">Live</span>
          <span className="live-timestamp">{timeStr}</span>
        </div>
        <p className="empty-state">No articles match your search and filters.</p>
      </section>
    )
  }

  return (
    <section className="live-feed-block">
      <div className="live-header">
        <span className="live-dot" aria-hidden="true"></span>
        <span className="live-label">Live</span>
        <span className="live-timestamp">{timeStr}</span>
      </div>
      <div className="feed-list">
        {articles.slice(0, 6).map((article) => (
          <article key={article.id} className="live-item" onMouseEnter={() => markAsRead(article.id)}>
            <h3 className="live-headline">
              {article.title}
              {isNew(article.id) && <span className="new-tag" aria-label="New article">New</span>}
            </h3>
            <div className="live-meta">
              <span className="article-card-source">{article.source}</span>
              <a href={article.url} target="_blank" rel="noopener noreferrer" className="article-card-link">Source &rarr;</a>
              <button type="button" className={`save-btn-small ${isSaved(article.id) ? 'saved' : ''}`} onClick={() => onToggle(article.id)} aria-pressed={isSaved(article.id)}>
                {isSaved(article.id) ? 'Saved' : 'Save'}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
