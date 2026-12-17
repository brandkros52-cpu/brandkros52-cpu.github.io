/** 把站点配置落到 DOM 上：canonical / og:url / og:image / 备案号。
 *
 *  这些标签的值必须带**绝对地址**，而绝对地址取决于最终用哪个域名——
 *  在域名还没解析的今天，写死一个 sslip.io 的 IP 域名，等正式域名上线后
 *  每一条都要改。所以统一由这里按 `site.config.js` 生成：
 *  配了 domain 就用它，没配就用当前访问的 origin（永远是能打开的那个）。
 *
 *  注意：搜索引擎抓取时不一定执行 JS，所以 `og:title` / `og:description`
 *  这类**能静态写死**的标签仍然写在 index.html 里，这里只补"必须绝对地址"
 *  的那几个。
 */
import { SITE } from './site.config.js'

const origin = (SITE.appUrl || (SITE.domain ? `https://${SITE.domain.replace(/^https?:\/\//, '')}` : '')).replace(
  /\/+$/,
  '',
) || `${location.protocol}//${location.host}`
const siteHome = (SITE.siteUrl || `${origin}/site/`).replace(/\/?$/, '/')

function meta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function canonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.rel = 'canonical'
    document.head.appendChild(el)
  }
  el.href = href
}

// 无论从哪个临时域名打开，对外权威地址永远是官网 sslip /site/
const path = location.pathname.startsWith('/site') ? location.pathname : '/site/'
const pageUrl = `${origin}${path}${location.search || ''}`
canonical(path === '/site/' || path === '/site' ? siteHome : pageUrl)
meta('property', 'og:url', path === '/site/' || path === '/site' ? siteHome : pageUrl)
meta('property', 'og:site_name', SITE.name)
meta('property', 'og:image', `${origin}/site/assets/shots/market.webp`)
meta('property', 'og:image:alt', '极光交易所行情终端')
meta('name', 'twitter:card', 'summary_large_image')
meta('name', 'twitter:image', `${origin}/site/assets/shots/market.webp`)

// 结构化数据：告诉搜索引擎这是个什么产品、要不要钱。
const ld = document.createElement('script')
ld.type = 'application/ld+json'
ld.textContent = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: SITE.name,
  applicationCategory: 'FinanceApplication',
  operatingSystem: 'Web, Windows, Android',
  url: siteHome,
  description:
    '极光交易所：顶级模型 API + 金融知识库与交易工具层；免费延时行情，实时与 Level-2 需授权数据源；矢量与设备像素比清晰渲染；模拟盘与可选持牌券商通道。',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'CNY' },
})
document.head.appendChild(ld)

// 备案号：配置了才出现。空着的时候不能留一行"暂无"——那比没有更难看。
if (SITE.icp) {
  const foot = document.querySelector('.foot')
  if (foot) {
    const line = document.createElement('p')
    line.className = 'dim'
    line.textContent = SITE.icp
    foot.appendChild(line)
  }
}

// 落地页浏览一次算一次。**fire-and-forget**：埋点失败连提示都不弹，
// 一个统计接口不该让访客看到任何异常。
fetch('https://121-41-45-2.sslip.io/api/analytics/event', {
  method: 'POST',
  keepalive: true,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: 'landing_view', props: { source: location.hash || 'top' } }),
}).catch(() => undefined)
