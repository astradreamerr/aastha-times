export default function TopBriefing({ articles, _readingList, _onToggle, newArticleIds, markAsRead }) {
  const lead = articles[0]
  const rest = articles.slice(1, 5)

  const countFor = (id) => (id ? String(id).length * 7 + 11 : 10)
  const isNew = (id) => newArticleIds?.has(id)

  return (
    <section className="top-briefing">
      {/* Free to Read Box */}
      <div className="free-box">
        <div className="free-line">These top stories are free to read.</div>
        <div className="free-underline" aria-hidden="true"></div>
      </div>

      {lead && (
        <article className="lead-package" onMouseEnter={() => markAsRead?.(lead.id)}>
          <div className="lead-text">
            <span className="lead-kicker">Analysis</span>
            <h2 className="lead-headline">
              {lead.title}
              {isNew(lead.id) && <span className="new-tag" aria-label="New article">New</span>}
            </h2>
            {lead.summary && <p className="lead-summary">{lead.summary}</p>}
            <div className="lead-count">
              <span className="speech-bubble">{countFor(lead.id)}</span>
              {countFor(lead.id)} comments
            </div>
            <hr className="lead-hairline" />
            <div className="lead-mini-stories">
              {rest.slice(0, 2).map((article) => (
                <div key={article.id} className="lead-mini" onMouseEnter={() => markAsRead?.(article.id)}>
                  <h3 className="lead-mini-headline">
                    {article.title}
                    {isNew(article.id) && <span className="new-tag" aria-label="New article">New</span>}
                  </h3>
                </div>
              ))}
            </div>
          </div>
          <div className="lead-image">
            {lead.image ? (
              <>
                <img src={lead.image} alt={lead.title} loading="lazy" />
                <div className="lead-image-credit">{lead.source}</div>
              </>
            ) : (
              <span className="img-placeholder">{lead.source}</span>
            )}
          </div>
        </article>
      )}

      {/* Headline-only row */}
      <div className="headline-row">
        {rest.slice(2, 4).map((article) => (
          <div key={article.id} className="headline-col" onMouseEnter={() => markAsRead?.(article.id)}>
            <h3 className="headline-only">
              {article.title}
              {isNew(article.id) && <span className="new-tag" aria-label="New article">New</span>}
            </h3>
          </div>
        ))}
      </div>

      {/* Showing top stories */}
      <div className="showing-stories">
        <span>Showing top stories.</span>
        <a href="#" className="refresh-link" onClick={(e) => { e.preventDefault(); if (typeof window !== 'undefined') window.scrollTo(0, 0); }}>
          Refresh
        </a>
      </div>
    </section>
  )
}
