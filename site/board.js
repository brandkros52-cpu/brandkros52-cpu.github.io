/** 首屏的实时行情板。
 *
 *  数据来自 /api/quotes/batch（公开接口，不需要登录）。每 4 秒刷新一次——
 *  分时/详情页是 3 秒，这里稍慢一点，避免把上游闸门吃满。
 *  取不到就保留上一屏数据，不把数字清空：闪一下 "--" 比停住更难看。
 */

const SECIDS = [
  '1.600519', // 贵州茅台
  '0.300750', // 宁德时代
  '1.601398', // 工商银行
  '0.000001', // 平安银行
  '105.AAPL', // 苹果
  '116.00700', // 腾讯控股
]

/** 首屏这 6 只是固定的，英文界面下按 secid 换英文名。
 *  列表里的**真实持仓**不换——那是用户自己的数据，随语言变会认不出来。 */
const NAME_EN = {
  '1.600519': 'Kweichow Moutai',
  '0.300750': 'CATL',
  '1.601398': 'ICBC',
  '0.000001': 'Ping An Bank',
  '105.AAPL': 'Apple',
  '116.00700': 'Tencent',
}

const rowsEl = document.getElementById('board-rows')
const timeEl = document.getElementById('board-time')

function fmtPrice(value) {
  const n = Number(value) || 0
  if (n <= 0) return '--'
  // 美股/低价票保留第三位有效数字，和软件里的口径一致
  const three = n.toFixed(3)
  return three.endsWith('0') ? three.slice(0, -1) : three
}

function displayName(item) {
  if (document.documentElement.lang === 'en' && NAME_EN[item.secid]) return NAME_EN[item.secid]
  return item.name || item.symbol
}

let lastRows = []

function render(items) {
  if (!rowsEl || !items.length) return
  lastRows = items
  rowsEl.innerHTML = items
    .map((item) => {
      const pct = Number(item.changePct) || 0
      const tone = pct > 0 ? 'up' : pct < 0 ? 'down' : 'flat'
      const sign = pct > 0 ? '+' : ''
      return (
        `<div class="board-row">` +
        `<span class="bn">${displayName(item)}<em>${item.symbol || ''}</em></span>` +
        `<b class="bp">${fmtPrice(item.price)}</b>` +
        `<span class="bc ${tone}">${sign}${pct.toFixed(2)}%</span>` +
        `</div>`
      )
    })
    .join('')
}

async function loadBoard() {
  try {
    const response = await fetch(`https://121-41-45-2.sslip.io/api/quotes/batch?secids=${SECIDS.join(',')}`, {
      headers: { Accept: 'application/json' },
    })
    if (!response.ok) throw new Error(String(response.status))
    const data = await response.json()
    if (!Array.isArray(data) || !data.length) throw new Error('empty')
    // 按 SECIDS 的顺序排：接口返回的顺序不保证
    const order = new Map(SECIDS.map((id, index) => [id, index]))
    data.sort((a, b) => (order.get(a.secid) ?? 99) - (order.get(b.secid) ?? 99))
    render(data)
    if (timeEl) {
      timeEl.textContent = new Date().toLocaleTimeString('zh-CN', { hour12: false })
    }
  } catch {
    // 失败时保留上一屏；首次失败就显示一行提示
    if (rowsEl && !rowsEl.querySelector('.bn:not(.dim)')) {
      rowsEl.innerHTML =
        '<div class="board-row"><span class="bn dim">行情源暂时不可用，稍后自动重试</span></div>'
    }
  }
}

void loadBoard()
// 语言一切就按新语言重画，不用等下一次轮询
window.addEventListener('aurora:lang', () => render(lastRows))
window.setInterval(() => {
  if (document.visibilityState === 'visible') void loadBoard()
}, 4000)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') void loadBoard()
})
