import express from 'express'
import { createServer as createViteServer } from 'vite'
import Parser from 'rss-parser'
import YahooFinance from 'yahoo-finance2'
import path from 'path'
import { fileURLToPath } from 'url'
import { buildDailyEdition } from './services/editionService.js'
import { FETCH_CONFIG, SOURCES } from './src/config/sources.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const parser = new Parser({
  customFields: {
    item: [
      ['media:content', 'media:content', { keepArray: true }],
      ['media:thumbnail', 'media:thumbnail', { keepArray: true }],
      ['media:group', 'media:group'],
      ['enclosure', 'enclosure'],
      ['content:encoded', 'content:encoded'],
    ],
  },
})
// yahoo-finance2 v4 requires an instance; suppress the one-time survey notice.
const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] })

const PORT = Number(process.env.PORT) || 3000
const IS_PROD = process.env.NODE_ENV === 'production'

// ---- Process-level safety nets: one failed request must never kill the server ----
process.on('unhandledRejection', (reason) => {
  console.error('[unhandledRejection]', reason instanceof Error ? reason.stack || reason.message : reason)
})
process.on('uncaughtException', (err) => {
  console.error('[uncaughtException]', err instanceof Error ? err.stack || err.message : err)
})

// Reject a promise if it does not settle within `ms` milliseconds.
function withTimeout(promise, ms, label = 'request') {
  let timer
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}

// Market ticker configuration
const MARKET_SYMBOLS = [
  { symbol: '^NSEI', label: 'NIFTY 50' },
  { symbol: '^BSESN', label: 'SENSEX' },
  { symbol: '^GSPC', label: 'S&P 500' },
  { symbol: '^IXIC', label: 'NASDAQ' },
  { symbol: '^DJI', label: 'DOW' },
  { symbol: '^FTSE', label: 'FTSE 100' },
  { symbol: '^N225', label: 'NIKKEI 225' },
  { symbol: 'GC=F', label: 'GOLD' },
  { symbol: 'CL=F', label: 'CRUDE OIL' },
  { symbol: 'USDINR=X', label: 'USD/INR' },
  { symbol: 'BTC-USD', label: 'BTC' },
]

const MARKET_CACHE_TTL = 45 * 1000 // 45 seconds
const MARKET_REQUEST_TIMEOUT = 8 * 1000 // 8 seconds per symbol
let marketCache = { data: null, timestamp: 0 }
// Remember the last good quote per label so a transient failure keeps real numbers.
const lastGoodMarket = new Map()

async function fetchMarketData() {
  const now = Date.now()
  if (marketCache.data && now - marketCache.timestamp < MARKET_CACHE_TTL) {
    return marketCache.data
  }

  const results = []
  for (const { symbol, label } of MARKET_SYMBOLS) {
    try {
      const quote = await withTimeout(yahooFinance.quote(symbol), MARKET_REQUEST_TIMEOUT, `quote ${symbol}`)
      const price = quote.regularMarketPrice ?? quote.ask ?? quote.bid ?? 0
      const change = quote.regularMarketChange ?? 0
      const changePercent = quote.regularMarketChangePercent ?? 0
      const entry = {
        label,
        price: typeof price === 'number' ? price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—',
        change: typeof change === 'number' ? (change >= 0 ? '+' : '') + change.toFixed(2) : '—',
        changePercent: typeof changePercent === 'number' ? (changePercent >= 0 ? '+' : '') + changePercent.toFixed(2) + '%' : '—',
        isUp: change >= 0,
      }
      lastGoodMarket.set(label, entry)
      results.push(entry)
    } catch (err) {
      console.error(`[markets] ${label} (${symbol}) failed:`, err.message)
      // Fall back to the last good value for this symbol, if we have one.
      results.push(lastGoodMarket.get(label) || { label, price: '—', change: '—', changePercent: '—', isUp: true })
    }
  }

  marketCache = { data: results, timestamp: now }
  return results
}

// SSE clients
const sseClients = new Set()

function addSseClient(res) {
  sseClients.add(res)
  res.on('close', () => sseClients.delete(res))
}

function broadcastSse(event, data) {
  const message = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
  for (const client of sseClients) {
    try {
      client.write(message)
    } catch {
      sseClients.delete(client)
    }
  }
}

function stripHtml(html) {
  if (!html) return ''
  return String(html)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function toIso(dateStr) {
  if (!dateStr) return new Date().toISOString()
  const d = new Date(dateStr)
  return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString()
}

function extractImage(item) {
  // Direct image fields
  if (item.image?.url) return item.image.url
  if (typeof item.image === 'string' && item.image) return item.image
  // Enclosures
  const enc = item.enclosure || (Array.isArray(item.enclosures) ? item.enclosures[0] : null)
  if (enc?.url && /image/i.test(enc.type || enc.url || '')) return enc.url
  if (enc?.url && /\.(jpe?g|png|gif|webp|avif)(\?|$)/i.test(enc.url)) return enc.url
  // media:content / media:thumbnail
  const mediaContent = item['media:content'] || item.mediaContent || item['media:group']?.['media:content']
  const mc = Array.isArray(mediaContent) ? mediaContent[0] : mediaContent
  if (mc?.$?.url) return mc.$.url
  if (mc?.url) return mc.url
  const mediaThumb = item['media:thumbnail'] || item.mediaThumbnail
  const mt = Array.isArray(mediaThumb) ? mediaThumb[0] : mediaThumb
  if (mt?.$?.url) return mt.$.url
  if (mt?.url) return mt.url
  // itunes image
  if (item.itunes?.image) return item.itunes.image
  // Fall back: first img src in content/description HTML
  const html = item['content:encoded'] || item.content || item.description || item.summary || ''
  const m = String(html).match(/<img[^>]+src=["']([^"']+)["']/i)
  if (m) return m[1]
  return null
}

function articleFromItem(item, feed) {
  const url = item.link || item.id || item.guid || ''
  const rawSummary = stripHtml(item.summary || item.description || item.content || '')
  const lowerSummary = rawSummary.toLowerCase().trim()
  const isPlaceholder = lowerSummary === 'summary not provided by the source feed.' ||
    lowerSummary === 'summary not provided by the source feed' ||
    lowerSummary.startsWith('summary not provided')
  const hasRealSummary = rawSummary && rawSummary.length > 20 &&
    lowerSummary !== 'comments' &&
    !isPlaceholder
  const summary = hasRealSummary ? rawSummary.slice(0, 600) : ''
  return {
    id: item.guid || url || item.title,
    title: item.title || '(No title)',
    summary,
    source: feed.label,
    url,
    publishedAt: toIso(item.pubDate || item.isoDate || item['dc:date']),
    category: feed.key,
    image: extractImage(item),
  }
}

let state = {
  articles: [],
  lastFetched: null,
  status: 'idle',
  feedResults: [],
  error: null,
}

async function fetchFeed(feed) {
  const result = {
    key: feed.key,
    label: feed.label,
    url: feed.url,
    ok: false,
    count: 0,
    error: null,
    articles: [],
  }
  try {
    const feedData = await withTimeout(parser.parseURL(feed.url), FETCH_CONFIG.requestTimeoutMs, `feed ${feed.key}`)
    const items = (feedData.items || []).slice(0, FETCH_CONFIG.maxArticlesPerFeed)
    result.articles = items.map((item) => articleFromItem(item, feed))
    result.count = result.articles.length
    result.ok = true
  } catch (err) {
    result.error = err.message || String(err)
  }
  return result
}

async function fetchAllFeeds() {
  state.status = 'fetching'
  state.error = null
  const results = await Promise.all(SOURCES.map((feed) => fetchFeed(feed)))

  const articles = []
  const seen = new Set()
  for (const result of results) {
    for (const article of result.articles) {
      if (seen.has(article.url)) continue
      seen.add(article.url)
      articles.push(article)
    }
  }
  articles.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))

  const newArticles = articles.slice(0, FETCH_CONFIG.maxTotalArticles)

  // Keep serving the last good edition if every feed failed this round.
  if (newArticles.length === 0 && state.articles.length > 0) {
    state.status = 'stale'
    state.error = 'All feeds failed; serving the last good edition.'
    state.feedResults = results
    return { ...state, freshArticles: [] }
  }

  const previousUrls = new Set(state.articles.map(a => a.url))
  const freshArticles = newArticles.filter(a => !previousUrls.has(a.url))

  state.articles = newArticles
  state.lastFetched = new Date().toISOString()
  state.status = results.some((r) => r.ok) ? 'fetched' : 'error'
  state.error = state.status === 'error' ? 'All configured RSS feeds failed to load.' : null
  state.feedResults = results

  if (freshArticles.length > 0) {
    broadcastSse('articles', { articles: freshArticles, timestamp: state.lastFetched })
  }

  return { ...state, freshArticles }
}

fetchAllFeeds().catch((err) => {
  state.status = 'error'
  state.error = err.message || String(err)
})

setInterval(() => {
  fetchAllFeeds().catch(() => {})
}, FETCH_CONFIG.intervalMs)

const app = express()

app.use((_req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Headers', 'Content-Type')
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  if (_req.method === 'OPTIONS') return res.status(204).end()
  next()
})

app.get('/api/articles', (_req, res) => {
  res.json({
    articles: state.articles,
    lastFetched: state.lastFetched,
    status: state.status,
    feedResults: state.feedResults,
    connected: state.status === 'fetched',
    error: state.error,
  })
})

app.get('/api/stream', (_req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders()

  res.write(`event: connected\ndata: ${JSON.stringify({ timestamp: new Date().toISOString() })}\n\n`)

  addSseClient(res)
})

app.post('/api/refresh', express.json(), async (_req, res) => {
  try {
    const result = await fetchAllFeeds()
    res.json({ ok: true, connected: state.status === 'fetched', ...result })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message || String(err) })
  }
})

app.get('/api/markets', async (_req, res) => {
  try {
    const data = await fetchMarketData()
    res.json({ data, timestamp: new Date().toISOString() })
  } catch (err) {
    res.status(500).json({ error: err.message || String(err) })
  }
})

app.get('/api/edition/today', (_req, res) => {
  try {
    const edition = buildDailyEdition(state.articles || [])
    res.json(edition)
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to build edition' })
  }
})

if (IS_PROD) {
  app.use(express.static(path.join(__dirname, 'dist')))
  app.use((_req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'))
  })
} else {
  try {
    const viteServer = await createViteServer({ server: { middlewareMode: true } })
    app.use(viteServer.middlewares)
    app.use((_req, res) => {
      res.sendFile(path.join(__dirname, 'index.html'))
    })
  } catch (err) {
    console.error('[vite] middleware setup failed:', err.message)
    app.use((_req, res) => res.status(502).json({ error: 'Dev UI unavailable' }))
  }
}

// Catch-all error handler so a thrown error returns JSON instead of crashing.
app.use((err, _req, res, _next) => {
  console.error('[express]', err.message)
  if (res.headersSent) return
  res.status(500).json({ error: err.message || 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`The Aastha Times server running on http://localhost:${PORT}`)
})