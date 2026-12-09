import { useState } from 'react'
import { timeAgo, articleDate } from '../utils/time'

export default function LeadStory({ article, ui, heroMode }) {
  const [failed, setFailed] = useState(false)
  if (!article) return null
  const saved = ui.readingList.has(article.id)
  const showImage = article.image && !failed && !heroMode

  return (
    <article className="lead-story">
      {showImage && (
        <figure className="lead-photo">
          <img
            src={article.image}
            alt={article.title}
            onError={() => setFailed(true)}
          />
        </figure>
      )}
      <div className="lead-copy">
        <div className="lead-kicker">{article.category ? article.category.replace('-', ' ') : 'Top Story'}</div>
        <h1 className="lead-headline">
          <button
            type="button"
            className="lead-headline-btn"
            onClick={() => ui.openReading(article)}
          >
            {article.title}
          </button>
        </h1>
        {article.summary && <p className="lead-deck">{article.summary}</p>}
        <div className="story-meta">
          {article.source && <span>{article.source}</span>}
          {timeAgo(articleDate(article)) && <span>{timeAgo(articleDate(article))}</span>}
          <button
            type="button"
            className={`save-btn-small${saved ? ' saved' : ''}`}
            onClick={() => ui.onToggle(article.id)}
          >
            {saved ? 'Saved' : 'Save'}
          </button>
          <a href={article.url} target="_blank" rel="noopener noreferrer">Read original</a>
        </div>
      </div>
    </article>
  )
}