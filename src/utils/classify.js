const RULES = [
  { key: 'ai', words: ['ai', 'artificial', 'model', 'openai', 'chip', 'software'] },
  { key: 'markets', words: ['market', 'index', 'stock', 'bond', 'yield', 'dollar'] },
  { key: 'india', words: ['india', 'rbi', 'rupee', 'mumbai', 'delhi'] },
  { key: 'startups', words: ['startup', 'venture', 'funding', 'seed', 'series'] },
  { key: 'macro', words: ['geopolit', 'trade', 'tariff', 'war', 'policy'] },
  { key: 'personal-finance', words: ['savings', 'mortgage', 'pension', 'wealth', 'invest'] },
]
export function classifyArticle(article) {
  const text = `${article.title || ''} ${article.summary || ''}`.toLowerCase()
  for (const r of RULES) {
    if (r.words.some((w) => text.includes(w))) return r.key
  }
  return article.category
}
