import { EDITION_SECTIONS } from '../data/articles'

export default function DailyEdition({ articles, readingList, onToggle }) {
  const isSaved = (id) => readingList.has(id)

  return (
    <section className="daily-edition">
      <div className="feed-kicker">Daily Edition</div>
      <h1 className="edition-heading">Today&rsquo;s Edition</h1>
      <p className="edition-intro">Curated sections with summaries, key takeaways and analysis.</p>

      {EDITION_SECTIONS.map((section, sectionIdx) => {
        const sectionArticles = articles.filter((a) => section.categories.includes(a.category)).slice(0, section.maxArticles)
        if (sectionArticles.length === 0) return null

        // Alternating packages for sections with 2 articles
        if (sectionArticles.length === 2) {
          const isImageRight = sectionIdx % 2 === 0
          return (
            <div key={section.key} className={`alt-package ${isImageRight ? 'image-right' : 'image-left'}`}>
              <div className="alt-text">
                <span className="tag">{section.label}</span>
                <h3 className="alt-headline">{sectionArticles[0].title}</h3>
                <p className="alt-summary">{sectionArticles[0].summary}</p>
                <div className="alt-count">
                  <span className="speech-bubble">0</span>
                  Comments
                </div>
                <h4 className="alt-mini-headline">{sectionArticles[1].title}</h4>
              </div>
              <div className="alt-image">
                {sectionArticles[0].image ? (
                  <img src={sectionArticles[0].image} alt={sectionArticles[0].title} loading="lazy" />
                ) : (
                  <div className="alt-image-placeholder">Image</div>
                )}
              </div>
            </div>
          )
        }

        // Single article sections
        if (sectionArticles.length === 1) {
          const article = sectionArticles[0]
          return (
            <div key={section.key} className="edition-section">
              <h3 className="edition-section-title">{section.label}</h3>
              <p className="edition-section-desc">{section.description}</p>
              <article key={article.id} className="article-card">
                <div className="article-card-body">
                  <div className="article-card-meta">
                    <span className="tag tag-neutral">{article.category}</span>
                    <time className="article-card-time">
                      {new Date(article.publishedAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </time>
                  </div>
                  <h3 className="article-card-title">{article.title}</h3>
                  <p className="article-card-summary">{article.summary}</p>
                  <div className="article-card-footer">
                    <span className="article-card-source">{article.source}</span>
                    <a href={article.url} target="_blank" rel="noopener noreferrer" className="article-card-link">Original source &rarr;</a>
                    <button type="button" className={`save-btn ${isSaved(article.id) ? 'saved' : ''}`} onClick={() => onToggle(article.id)} aria-pressed={isSaved(article.id)}>
                      {isSaved(article.id) ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </div>
              </article>
              {article.keyTakeaways && article.keyTakeaways.length > 0 && (
                <div className="edition-takeaways">
                  <strong>Key takeaways</strong>
                  <ul>
                    {article.keyTakeaways.map((takeaway, i) => (
                      <li key={i}>{takeaway}</li>
                    ))}
                  </ul>
                </div>
              )}
              {article.analysis && (
                <div className="edition-analysis">
                  <strong>Analysis</strong>
                  <p>{article.analysis}</p>
                </div>
              )}
            </div>
          )
        }

        return null
      })}

      {/* Card Grid */}
      <div className="card-grid">
        {articles.slice(0, 9).map((article) => (
          <div key={article.id} className="card-grid-item">
            <h3 className="card-grid-headline">{article.title}</h3>
            <p className="card-grid-summary">{article.summary}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
