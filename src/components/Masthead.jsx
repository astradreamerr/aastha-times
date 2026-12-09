import { useState, useEffect } from 'react'

export default function Masthead({ editionNumber, lastRefresh, onRefresh, isRefreshing, readingCount, _apiStatus, _feedResults, refreshError, connected, categories, category, setCategory, query, setQuery, onSearch, sseConnected, timeAgo, view, onHome, onSaved }) {
  const [today] = useState(() => new Date())
  const dateStr = today.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
  const [markets, setMarkets] = useState([])

  useEffect(() => {
    async function fetchMarkets() {
      try {
        const res = await fetch('/api/markets')
        if (res.ok) {
          const data = await res.json()
          setMarkets(data.data || [])
        }
      } catch {
        // Silently fail, markets ticker will be empty
      }
    }
    fetchMarkets()
    const interval = setInterval(fetchMarkets, 60000)
    return () => clearInterval(interval)
  }, [])

  const [searchOpen, setSearchOpen] = useState(false)

  const handleSearchChange = (e) => {
    setQuery(e.target.value)
    if (onSearch) onSearch(e.target.value)
  }

  const handleToggleSearch = () => {
    setSearchOpen(!searchOpen)
    if (!searchOpen && onSearch) onSearch('')
  }

  return (
    <>
      {/* Utility Row */}
      <div className="utility-row">
        <div className="utility-left">
          <div className="utility-search" onClick={handleToggleSearch} role="button" tabIndex={0}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="2" fill="none" />
              <line x1="15" y1="15" x2="19" y2="19" stroke="currentColor" strokeWidth="2" />
            </svg>
            Search
          </div>
          <div className="utility-date">{dateStr} · Issue {editionNumber}</div>
          <a href="#" className="utility-todays-paper">Today's Paper</a>
        </div>

        <div className="utility-center">
          {categories.map((cat) => (
            <a
              key={cat.key}
              href="#"
              className={`utility-category ${category === cat.key ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault()
                setCategory(cat.key)
              }}
            >
              {cat.label}
            </a>
          ))}
        </div>

        <div className="utility-right">
          <div className="utility-nav">
            <button
              type="button"
              className={`utility-nav-link${view === 'home' ? ' active' : ''}`}
              onClick={onHome}
            >
              Home
            </button>
            <button
              type="button"
              className={`utility-nav-link${view === 'saved' ? ' active' : ''}`}
              onClick={onSaved}
            >
              Saved{readingCount > 0 ? ` (${readingCount})` : ''}
            </button>
          </div>
          <button
            type="button"
            className="btn-refresh"
            onClick={onRefresh}
            disabled={isRefreshing}
          >
            {isRefreshing ? (
              <>
                <span className="spinner" aria-hidden="true"></span>
                Refreshing…
              </>
            ) : (
              'REFRESH'
            )}
          </button>
          {connected && (
            <div className="utility-updated">
              Updated {timeAgo} {sseConnected && <span className="live-indicator" aria-label="Live updates connected">●</span>}
            </div>
          )}
        </div>
      </div>

      {/* Masthead */}
      <header className="masthead">
        <h1 className="masthead-title">The Aastha Times</h1>
      </header>

      {/* Main Nav */}
      <nav className="main-nav">
        <ul className="nav-list">
          {categories.map((cat) => (
            <li
              key={cat.key}
              className={`nav-item ${category === cat.key ? 'active' : ''}`}
              onClick={() => setCategory(cat.key)}
              role="button"
              tabIndex={0}
            >
              {cat.label} <span className="chevron">›</span>
            </li>
          ))}
        </ul>
        <hr className="nav-double-rule" />
      </nav>

      {/* Markets Ticker */}
      <div className="markets-ticker">
        {markets.map((m) => (
          <span key={m.label} className="market-tile">
            <span className="market-symbol">{m.label}</span>
            <span className="market-value">{m.price}</span>
            <span className={`market-change ${m.isUp ? 'up' : 'down'}`}>{m.change} {m.changePercent}</span>
          </span>
        ))}
      </div>

      {/* Search (conditionally shown) */}
      {searchOpen && (
        <div className="masthead-search">
          <label htmlFor="masthead-search" className="search-label">Search</label>
          <input
            id="masthead-search"
            className="input"
            type="search"
            placeholder="Search headlines…"
            value={query}
            onChange={handleSearchChange}
            autoComplete="off"
            autoFocus
          />
        </div>
      )}

      {refreshError && (
        <p className="masthead-error">Refresh failed: {refreshError}</p>
      )}
      {!connected && lastRefresh === null && (
        <p className="masthead-line">
          Start the server (&ldquo;npm run dev&rdquo;) to fetch real RSS articles. No sample headlines are presented as real news until a feed connects.
        </p>
      )}
    </>
  )
}