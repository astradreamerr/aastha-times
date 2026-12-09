import { useState, useCallback, useEffect, useMemo, useRef } from 'react'
import { CATEGORIES, EDITION_SECTIONS } from './data/articles'
import './App.css'
import './extras.css'
import { classifyArticle } from './utils/classify'

import Masthead from './components/Masthead'
import SavedView from './components/SavedView'
import Footer from './components/Footer'
import ReadingView from './components/ReadingView'
import LeadStory from './components/LeadStory'
import MarketPanel from './components/MarketPanel'
import MobileNav from './components/MobileNav'
import ThemeToggle from './ThemeToggle'

const STORAGE_KEY = 'aastha-times-reading-list'
const OLD_STORAGE_KEY = 'daily-intelligence-reading-list'
const EDITION_NUMBER = 1

const CATEGORY_LABELS = Object.fromEntries(CATEGORIES.map((c) => [c.key, c.label]))

// Short, section-style labels for the editorial sections on the front page.
const SECTION_LABELS = {
  markets: 'Global Markets',
  india: 'India',
  ai: 'AI',
  startups: 'Startups',
  macro: 'Geopolitics',
  'personal-finance': 'Wealth',
}

// Words that show up everywhere and say nothing. Kept out of "Related".
const STOPWORDS = new Set(
  (
    'about above after again against also among another because been before being below between both ' +
    'could does doing down during each from further have having here into just like more most much only ' +
    'other over said says same should some such than that their them then there these they this those ' +
    'through under until very want was were what when where which while who whom will with would your ' +
    'amid new now off out per via why how can may might must our all any are for has had her his its not ' +
    'one two use used using you year years today week first last back make made say get gets got news ' +
    'live latest report reports reportedly update updates'
  ).split(' ')
)

/* ---------- helpers ---------- */

function saveReadingList(ids) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]))
  } catch {
    /* storage unavailable */
  }
}

function loadReadingList() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return new Set(JSON.parse(raw))
    const oldRaw = localStorage.getItem(OLD_STORAGE_KEY)
    if (oldRaw) {
      const oldSet = new Set(JSON.parse(oldRaw))
      saveReadingList(oldSet)
      localStorage.removeItem(OLD_STORAGE_KEY)
      return oldSet
    }
    return new Set()
  } catch {
    return new Set()
  }
}

async function fetchArticles() {
  const res = await fetch('/api/articles')
  if (!res.ok) throw new Error(`Server responded ${res.status}`)
  return res.json()
}

function timeAgo(dateStr) {
  if (!dateStr) return ''
  const time = new Date(dateStr).getTime()
  if (Number.isNaN(time)) return ''
  const minutes = Math.floor((Date.now() - time) / 60000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  const days = Math.floor(hours / 24)
  return `${days} day${days > 1 ? 's' : ''} ago`
}

// Different feeds name the date field differently, so check the usual suspects.
const articleDate = (a) => a.publishedAt || a.pubDate || a.isoDate || a.date || a.timestamp || null

const keyOf = (a) => a.id || a.url
const hasImage = (article) => typeof article.image === 'string' && article.image.trim() !== ''

// Drop empty items and anything that shows up twice (same link or same headline).
function dedupe(list) {
  const seen = new Set()
  return list.filter((a) => {
    if (!a || typeof a.title !== 'string' || !a.title.trim()) return false
    const urlKey = (a.url || '').toLowerCase().trim()
    const titleKey = a.title.toLowerCase().replace(/[^a-z0-9]/g, '')
    if ((urlKey && seen.has(urlKey)) || seen.has(titleKey)) return false
    if (urlKey) seen.add(urlKey)
    seen.add(titleKey)
    return true
  })
}

// The meaningful words in a piece of text (each word counted once).
function wordsOf(text) {
  const out = new Set()
  const matches = (text || '').toLowerCase().match(/[a-z][a-z'’-]{3,}/g) || []
  for (const w of matches) {
    const word = w.replace(/['’]s$/, '')
    if (word.length >= 4 && !STOPWORDS.has(word)) out.add(word)
  }
  return out
}

// Other stories that share at least two meaningful words with this one.
function relatedTo(article, unique, wordSets, limit = 3) {
  const mine = wordSets.get(article)
  if (!mine || mine.size === 0) return []
  return unique
    .filter((a) => a !== article)
    .map((a) => {
      const theirs = wordSets.get(a)
      let score = 0
      if (theirs) for (const w of mine) if (theirs.has(w)) score++
      return { a, score }
    })
    .filter((x) => x.score >= 2)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit)
    .map((x) => x.a)
}

/* ---------- small components ---------- */

// Renders nothing at all if there is no image or the image fails to load,
// so you never see an empty grey box.
function Photo({ article, ratio = '3 / 2', eager = false }) {
  const [failed, setFailed] = useState(false)
  if (!article.image || failed) return null
  return (
    <figure className="photo" style={{ aspectRatio: ratio }}>
      <img
        src={article.image}
        alt={article.title}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        onError={() => setFailed(true)}
      />
    </figure>
  )
}

function Story({ article, ui, variant = '', image = false, summary = false, save = false, eager = false }) {
  const id = keyOf(article)
  const isNew = ui.newArticleIds.has(article.id)
  const saved = ui.readingList.has(article.id)
  const open = ui.openId === id
  const when = timeAgo(articleDate(article))
  const related = open ? ui.related(article) : []

  return (
    <article className={`story${variant ? ` story--${variant}` : ''}${open ? ' is-open' : ''}`}>
      {image && <Photo article={article} eager={eager} />}
      <div className="story-body">
        <div className="story-kicker">{CATEGORY_LABELS[article.category] || article.category}</div>
        <h3 className="story-headline">
          <button
            type="button"
            className="story-toggle"
            aria-expanded={open}
            onClick={() => {
              ui.setOpenId(open ? null : id)
              ui.markAsRead(article.id)
            }}
          >
            {article.title}
          </button>
          {isNew && <span className="new-tag">New</span>}
        </h3>
        {summary && article.summary && <p className="story-summary">{article.summary}</p>}

        <div className={`peek${open ? ' open' : ''}`}>
          <div className="peek-inner">
            {!summary && article.summary && <p className="story-summary">{article.summary}</p>}
            {!image && <Photo article={article} ratio="16 / 9" />}
            <a
              className="peek-link"
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => ui.markAsRead(article.id)}
            >
              Read the full story
            </a>
            <button type="button" className="tool-btn" onClick={() => ui.openReading(article)}>Reading mode</button>
            {related.length > 0 && (
              <div className="peek-related">
                <span className="peek-related-label">Related</span>
                <ul>
                  {related.map((r) => (
                    <li key={keyOf(r)}>
                      <a href={r.url} target="_blank" rel="noopener noreferrer">
                        {r.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="story-meta">
          {article.source && <span>{article.source}</span>}
          {when && <span>{when}</span>}
          {save && (
            <button
              type="button"
              className={`save-btn-small${saved ? ' saved' : ''}`}
              onClick={() => ui.onToggle(article.id)}
            >
              {saved ? 'Saved' : 'Save'}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

/* ---------- app ---------- */

export default function App() {
  const [query, setQuery] = useState('')
  const [view, setView] = useState('home')
  const [readingArticle, setReadingArticle] = useState(null)
  const [category, setCategory] = useState('all')
  const [openId, setOpenId] = useState(null)
  const [readingList, setReadingList] = useState(loadReadingList)
  const [articles, setArticles] = useState([])
  const [apiStatus, setApiStatus] = useState('idle')
  const [connected, setConnected] = useState(false)
  const [feedResults, setFeedResults] = useState([])
  const [refreshError, setRefreshError] = useState(null)
  const [lastRefresh, setLastRefresh] = useState(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [newArticleIds, setNewArticleIds] = useState(new Set())
  const [sseConnected, setSseConnected] = useState(false)
  const [, setTick] = useState(0)
  const articlesRef = useRef([])

  useEffect(() => {
    articlesRef.current = articles
  }, [articles])

  // Live updates from the server
  useEffect(() => {
    const es = new EventSource('/api/stream')

    es.addEventListener('connected', () => setSseConnected(true))

    es.addEventListener('articles', (event) => {
      let data
      try {
        data = JSON.parse(event.data)
      } catch {
        return
      }
      if (!data.articles || data.articles.length === 0) return

      const existing = new Set(articlesRef.current.map((a) => a.url))
      const fresh = data.articles.filter((a) => !existing.has(a.url))
      if (fresh.length > 0) {
        setNewArticleIds((prev) => new Set([...prev, ...fresh.map((a) => a.id)]))
        setArticles((prev) => [...fresh, ...prev].slice(0, 200))
      }
      setLastRefresh(data.timestamp)
      setConnected(true)
      setApiStatus('fetched')
    })

    es.onerror = () => setSseConnected(false)

    return () => es.close()
  }, [])

  // Re-render every minute so "5 min ago" stays accurate
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 60000)
    return () => clearInterval(t)
  }, [])

  const load = async () => {
    setApiStatus('fetching')
    try {
      const data = await fetchArticles()
      setArticles((data.articles || []).map((a) => ({ ...a, category: classifyArticle(a) })))
      setConnected(!!data.connected)
      setFeedResults(data.feedResults || [])
      setApiStatus(data.status || 'idle')
      if (data.lastFetched) setLastRefresh(data.lastFetched)
      setRefreshError(null)
    } catch (err) {
      setApiStatus('error')
      setConnected(false)
      setRefreshError(err.message || String(err))
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleRefresh = async () => {
    setIsRefreshing(true)
    setRefreshError(null)
    try {
      const res = await fetch('/api/refresh', { method: 'POST' })
      if (!res.ok) throw new Error(`Server responded ${res.status}`)
      const data = await res.json()
      setArticles((data.articles || []).map((a) => ({ ...a, category: classifyArticle(a) })))
      setConnected(data.status === 'fetched')
      setFeedResults(data.feedResults || [])
      setApiStatus(data.status || 'idle')
      setLastRefresh(data.lastFetched || new Date().toISOString())
    } catch (err) {
      setRefreshError(err.message || String(err))
      setConnected(false)
      setApiStatus('error')
    } finally {
      setIsRefreshing(false)
    }
  }

  const toggleReading = useCallback((id) => {
    setReadingList((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      saveReadingList(next)
      return next
    })
  }, [])

  const markAsRead = useCallback((id) => {
    setNewArticleIds((prev) => {
      if (!prev.has(id)) return prev
      const next = new Set(prev)
      next.delete(id)
      return next
    })
  }, [])

  /* ---------- derived data ---------- */

  const unique = useMemo(() => dedupe(articles), [articles])

  // Meaningful words for every story, used by Related.
  const wordSets = useMemo(
    () => new Map(unique.map((a) => [a, wordsOf(`${a.title} ${a.summary || ''}`)])),
    [unique]
  )

  const related = useCallback((a) => relatedTo(a, unique, wordSets), [unique, wordSets])

  const isFiltered = query.trim() !== '' || category !== 'all'

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return unique.filter((a) => {
      const matchText =
        q === '' ||
        a.title.toLowerCase().includes(q) ||
        (a.summary || '').toLowerCase().includes(q)
      const matchCategory = category === 'all' || a.category === category
      return matchText && matchCategory
    })
  }, [unique, query, category])

  // Splits the stories across the front page so nothing appears twice.
  const layout = useMemo(() => {
    const used = new Set()
    const take = (n, pred = () => true) => {
      const out = unique.filter((a) => !used.has(a) && pred(a)).slice(0, n)
      out.forEach((a) => used.add(a))
      return out
    }
    // Prefer stories with photos, fall back to any story.
    const takeWithPhoto = (n) => {
      const withPhoto = take(n, hasImage)
      return withPhoto.length < n ? [...withPhoto, ...take(n - withPhoto.length)] : withPhoto
    }

    // Keep the hero package tied to one image-led story when a photo is available.
    const lead = takeWithPhoto(1)[0]
    const heroImageStory = hasImage(lead || {}) ? lead : null

    const sections = EDITION_SECTIONS.filter((s) => s.key !== 'lead')
      .map((s) => {
        const available = unique.filter((a) => !used.has(a) && s.categories.includes(a.category))
        if (available.length === 0) return null
        const leadItem = available.find(hasImage) || available[0]
        used.add(leadItem)
        const supportingItems = take(4, (a) => s.categories.includes(a.category) && !hasImage(a))
        return {
          ...s,
          label: SECTION_LABELS[s.key] || s.label,
          lead: leadItem,
          supporting: supportingItems,
        }
      })
      .filter(Boolean)
    const sideLead = takeWithPhoto(1)[0] || null
    const supporting = take(4, (a) => !hasImage(a))
    if (supporting.length < 4) supporting.push(...take(4 - supporting.length))
    const latest = take(8)

    return { lead, heroImageStory, sideLead, supporting, sections, latest }
  }, [unique])

  /* ---------- keyboard ---------- */

  useEffect(() => {
    const focusSearch = () => {
      const find = () => document.querySelector('input[type="search"], input[placeholder*="earch" i]')
      const input = find()
      if (input) {
        input.focus()
        return
      }
      document.querySelector('.utility-search')?.click()
      setTimeout(() => find()?.focus(), 60)
    }

    const moveFocus = (dir) => {
      const items = Array.from(document.querySelectorAll('.story-toggle'))
      if (items.length === 0) return
      const i = items.indexOf(document.activeElement)
      const next =
        i === -1
          ? dir > 0
            ? 0
            : items.length - 1
          : Math.min(items.length - 1, Math.max(0, i + dir))
      items[next].focus({ preventScroll: true })
      items[next].scrollIntoView({ block: 'center', behavior: 'smooth' })
    }

    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const tag = (e.target.tagName || '').toLowerCase()
      const typing = tag === 'input' || tag === 'textarea' || e.target.isContentEditable

      if (e.key === 'Escape') {
        setOpenId(null)
        if (typing) e.target.blur()
        return
      }
      if (typing) return

      switch (e.key) {
        case 'j':
          moveFocus(1)
          break
        case 'k':
          moveFocus(-1)
          break
        case '/':
          e.preventDefault()
          focusSearch()
          break
        case 'd':
          document.querySelector('.theme-toggle')?.click()
          break
        default:
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const ui = {
    readingList,
    onToggle: toggleReading,
    newArticleIds,
    markAsRead,
    openId,
    setOpenId,
    openReading: setReadingArticle,
    related,
  }

  let resultsHeading
  if (query.trim()) resultsHeading = `Results for \u201C${query.trim()}\u201D`
  else resultsHeading = CATEGORY_LABELS[category] || category

  /* ---------- render ---------- */

  return (
    <>
      <ThemeToggle />
      <Masthead
        editionNumber={EDITION_NUMBER}
        lastRefresh={lastRefresh}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        readingCount={readingList.size}
        apiStatus={apiStatus}
        connected={connected}
        feedResults={feedResults}
        refreshError={refreshError}
        categories={CATEGORIES}
        category={category}
        setCategory={setCategory}
        query={query}
        setQuery={setQuery}
        sseConnected={sseConnected}
        timeAgo={timeAgo(lastRefresh)}
        view={view}
        onHome={() => {
          setView('home')
          setQuery('')
          setCategory('all')
        }}
        onSaved={() => setView('saved')}
      />

      <MobileNav
        onNavigate={(v) => setView(v)}
        onSaved={() => setView('saved')}
        onTheme={() => document.querySelector('.theme-toggle')?.click()}
      />

      {apiStatus === 'fetching' && unique.length === 0 && (
        <p className="loading-state" role="status">Loading the latest edition…</p>
      )}
      {apiStatus === 'error' && unique.length === 0 && (
        <p className="loading-state" role="status">
          Can’t reach the news server. Check that it’s running on port 3000, then refresh.
        </p>
      )}

      {view !== 'saved' && (isFiltered ? (
        <main className="front-page">
          <section className="fp-results">
            <h2 className="fp-section-title">{resultsHeading}</h2>
            {filtered.length === 0 ? (
              <p className="loading-state">No stories match.</p>
            ) : (
              filtered.map((a) => (
                <Story key={keyOf(a)} article={a} ui={ui} variant="row" image summary save />
              ))
            )}
          </section>
        </main>
      ) : unique.length > 0 ? (
        <main className="front-page">
          {/* Hero package pairs the lead with its photo and a secondary visual story. */}
          <section className="hero" aria-labelledby="hero-heading">
            <h2 id="hero-heading" className="visually-hidden">Today's Lead Story</h2>
            <div className="hero-grid">
              <div className="hero-primary">
                <div className={`hero-primary-feature${layout.heroImageStory ? ' has-photo' : ' no-photo'}`}>
                  <div className="hero-copy">
                    {layout.lead && <LeadStory article={layout.lead} ui={ui} heroMode />}
                  </div>

                  {layout.heroImageStory && (
                    <figure className="hero-photo">
                      <img
                        src={layout.heroImageStory.image}
                        alt={layout.heroImageStory.title}
                        loading="eager"
                        fetchPriority="high"
                      />
                    </figure>
                  )}

                  {layout.supporting.slice(0, 2).length > 0 && (
                    <div className="hero-primary-support">
                      <h3 className="hero-rail-title">More Top Stories</h3>
                      <div className="hero-primary-supporting">
                        {layout.supporting.slice(0, 2).map((article) => (
                          <Story key={keyOf(article)} article={article} ui={ui} variant="rail" />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <aside className="hero-rail" aria-label="More headlines">
                {layout.sideLead && (
                  <Story
                    article={layout.sideLead}
                    ui={ui}
                    variant="rail-feature"
                    image={hasImage(layout.sideLead)}
                    eager
                    summary
                  />
                )}
                {layout.supporting.slice(2).length > 0 && (
                  <div className="hero-rail-stories">
                    {layout.supporting.slice(2).map((article) => (
                      <Story key={keyOf(article)} article={article} ui={ui} variant="rail" />
                    ))}
                  </div>
                )}
              </aside>
            </div>
          </section>

          {/* MARKET SNAPSHOT - compact strip under hero */}
          <MarketPanel />

          {/* EDITORIAL SECTIONS: Each with lead article + supporting cluster */}
          {layout.sections.map((section) => (
            <section key={section.key} className="fp-section">
              <header className="fp-section-header">
                <h2 className="fp-section-title">{section.label}</h2>
              </header>
              <div className="section-grid">
                {/* Section lead with image */}
                {section.lead && (
                  <article className="section-lead">
                    <Story
                      article={section.lead}
                      ui={ui}
                      variant="section-lead"
                      image
                      summary
                    />
                  </article>
                )}
                {/* Supporting stories rail */}
                {section.supporting.length > 0 && (
                  <div className="section-rail">
                    <ul className="section-list">
                      {section.supporting.map((a) => (
                        <li key={keyOf(a)}>
                          <Story article={a} ui={ui} variant="rail" />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          ))}

          {/* LATEST DEVELOPMENTS RAIL */}
          {layout.latest.length > 0 && (
            <section className="latest-rail">
              <h2 className="fp-section-title">Latest Developments</h2>
              <ul className="latest-list">
                {layout.latest.map((a) => (
                  <li key={keyOf(a)}>
                    <a href={a.url} target="_blank" rel="noopener noreferrer">{a.title}</a>
                    <span className="latest-meta">
                      {a.source && <span>{a.source}</span>}
                      {timeAgo(articleDate(a)) && <span>{timeAgo(articleDate(a))}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </main>
      ) : null)}

      {readingArticle ? (
        <ReadingView
          article={readingArticle}
          related={related(readingArticle)}
          onBack={() => setReadingArticle(null)}
        />
      ) : view === 'saved' ? (
        <SavedView articles={articles} readingList={readingList} onToggle={toggleReading} />
      ) : null}

      <Footer />
    </>
  )
}