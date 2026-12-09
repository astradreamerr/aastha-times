export default function SearchFilters({ query, setQuery, categories, category, setCategory }) {
  return (
    <div className="search-filters">
      <form className="search-form" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="news-search" className="search-label">Search headlines</label>
        <input
          id="news-search"
          className="input"
          type="search"
          placeholder="Search headlines and summaries…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoComplete="off"
        />
      </form>
      <div className="filter-pills">
        {categories.map((cat) => (
          <button
            key={cat.key}
            type="button"
            className={`filter-pill ${category === cat.key ? 'active' : ''}`}
            onClick={() => setCategory(cat.key)}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </div>
  )
}
