import Parser from 'file:///Users/aastharajwade/Desktop/my-personal-newspaper/node_modules/rss-parser/index.js'

const parser = new Parser({ customFields: { item: [['media:content','media:content',{keepArray:true}],['media:thumbnail','media:thumbnail',{keepArray:true}],['content:encoded','content:encoded']] } })

const feeds = [
 "https://www.theverge.com/rss/index.xml",
 "https://www.techcrunch.com/feed/",
 "https://www.theverge.com/rss/ai-artificial-intelligence.xml",
 "https://www.reuters.com/business/finance/rss",
 "https://feeds.a.dj.com/rss/RSSMarketsMain.xml",
 "https://www.ft.com/rss/markets",
 "https://www.bbc.co.uk/news/world/rss.xml",
 "https://www.aljazeera.com/xml/rss/all.xml",
 "https://www.theguardian.com/world/rss",
 "https://www.npr.org/rss/rss.php?id=1004",
 "https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms",
 "https://www.livemint.com/rss/markets",
 "https://www.thehindubusinessline.com/news/economy/feeder/default.rss",
 "https://techcrunch.com/startups/feed/",
 "https://news.ycombinator.com/rss",
 "https://www.reuters.com/business/personal-finance/rss",
 "https://www.npr.org/rss/rss.php?id=1019",
]

function extractImage(item){
  if (item.image?.url) return item.image.url
  if (typeof item.image === 'string' && item.image) return item.image
  const enc = item.enclosure || (Array.isArray(item.enclosures)?item.enclosures[0]:null)
  if (enc?.url && /image/i.test(enc.type||enc.url||'')) return enc.url
  if (enc?.url && /\.(jpe?g|png|gif|webp|avif)(\?|$)/i.test(enc.url)) return enc.url
  const mediaContent = item['media:content']
  const mc = Array.isArray(mediaContent)?mediaContent[0]:mediaContent
  if (mc?.$?.url) return mc.$.url
  if (mc?.url) return mc.url
  const mediaThumb = item['media:thumbnail']
  const mt = Array.isArray(mediaThumb)?mediaThumb[0]:mediaThumb
  if (mt?.$?.url) return mt.$.url
  if (mt?.url) return mt.url
  const html = item['content:encoded']||item.content||item.description||item.summary||''
  const m = String(html).match(/<img[^>]+src=["']([^"']+)["']/i)
  if (m) return m[1]
  return null
}

for (const url of feeds){
  try{
    const f = await parser.parseURL(url)
    const items = (f.items||[]).slice(0,12)
    const withImg = items.filter(i=>extractImage(i))
    const example = withImg[0]?extractImage(withImg[0]):null
    console.log(`${url} | items=${items.length} | withImg=${withImg.length} | rate=${items.length?Math.round(withImg.length/items.length*100):0}% | example=${example}`)
  }catch(e){
    console.log(`${url} | ERROR ${e.message}`)
  }
}
