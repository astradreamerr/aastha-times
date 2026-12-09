export default function ReadingList({ articles, readingList, onToggle }) {
  const saved = articles.filter((a) => readingList.has(a.id))

  return (
    <aside className="reading-list-block">
      <h2 className="reading-list-heading">My Reading List</h2>
      <div className="reading-list-rule" aria-hidden="true"></div>
      {saved.length === 0 ? (
        <p className="empty-state">No saved articles yet.</p>
      ) : (
        <ul className="reading-list-items">
          {saved.map((article) => (
            <li key={article.id} className="reading-list-item">
              <a href={article.url} target="_blank" rel="noopener noreferrer" className="reading-list-title">{article.title}</a>
              <button type="button" className={`save-btn-small ${isSaved(article.id) ? 'saved' : ''}`} onClick={() => onToggle(article.id)} aria-pressed={isSaved(article.id)}>
                {isSaved(article.id) ? 'Saved' : 'Save'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  )

  function isSaved(id) {
    return readingList.has(id)
  }
}
