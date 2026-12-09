export default function ArticleCard({ article, onToggle, isSaved }) {
  const categoryLabel = {
    ai: 'Artificial Intelligence & Technology',
    markets: 'Global Markets & Economy',
    india: 'Indian Business & Finance',
    startups: 'Startups & Venture Capital',
    macro: 'Geopolitics',
    'personal-finance': 'Personal Wealth & Investing',
  }[article.category] || 'All sections'

  const published = new Date(article.publishedAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
  const saved = isSaved(article.id)

  return (
    <article className="article-card">
      <div className="article-card-body">
        {article.image && (
          <div className="article-card-image">
            <img src={article.image} alt={article.title} loading="lazy" />
          </div>
        )}
        <div className="article-card-meta">
          <span className="tag tag-neutral">{categoryLabel}</span>
          <time className="article-card-time">{published}</time>
        </div>
        <h3 className="article-card-title">{article.title}</h3>
        {article.summary && <p className="article-card-summary">{article.summary}</p>}
        <div className="article-card-footer">
          <span className="article-card-source">{article.source}</span>
          <a href={article.url} target="_blank" rel="noopener noreferrer" className="article-card-link">Original source &rarr;</a>
          <button type="button" className={`save-btn ${saved ? 'saved' : ''}`} onClick={() => onToggle(article.id)} aria-pressed={saved}>
            {saved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>
    </article>
  )
}
