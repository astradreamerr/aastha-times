const ISSUE_BASE = 1

let issueCounter = ISSUE_BASE

export function buildDailyEdition(articles) {
  const used = new Set()
  const take = (n, pred = () => true) => {
    const out = articles.filter((a) => !used.has(a) && pred(a)).slice(0, n)
    out.forEach((a) => used.add(a))
    return out
  }
  const takeWithPhoto = (n) => {
    const withPhoto = take(n, (a) => a.image)
    return withPhoto.length < n ? [...withPhoto, ...take(n - withPhoto.length)] : withPhoto
  }

  const leadStory = takeWithPhoto(1)[0] || null

  const sectionLeader = (categories) => {
    const items = take(6, (a) => categories.includes(a.category))
    return items.find((a) => a.image) || items[0] || null
  }

  const markets = sectionLeader(['markets'])
  const ai = sectionLeader(['ai'])
  const india = sectionLeader(['india'])
  const startups = sectionLeader(['startups'])
  const geopolitics = sectionLeader(['macro'])

  const dailyIdea = {
    title: 'Daily Idea',
    body: 'A placeholder for the daily idea. Replace with generated insight.',
    generatedAt: new Date().toISOString(),
  }

  issueCounter += 1

  return {
    leadStory,
    markets,
    ai,
    india,
    startups,
    geopolitics,
    dailyIdea,
    generatedAt: new Date().toISOString(),
    issueNumber: issueCounter,
  }
}
