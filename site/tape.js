/** 逐笔成交回放。
 *
 *  数据是真实的：/api/quotes/ticks 返回最近的逐笔成交（时间、价格、数量、
 *  买卖方向）。这里按约 0.3 秒一笔回放最近 80 笔，放完就循环——
 *  它不是一个假动画，只是把已经发生的成交按节奏重放一遍。
 */

const SYMBOL = '1.600519'
const ROWS = 11
const STEP_MS = 300

const rowsEl = document.getElementById('tape-rows')
const priceEl = document.getElementById('tape-price')
const diffEl = document.getElementById('tape-diff')
const timeEl = document.getElementById('tape-time')
const playEl = document.getElementById('tape-play')

let ticks = []
let index = 0
let timer = null
let playing = true
let lastPrice = 0
let basePrice = 0

function en() {
  return document.documentElement.lang === 'en'
}

function fmt(value) {
  const n = Number(value) || 0
  const three = n.toFixed(3)
  return three.endsWith('0') ? three.slice(0, -1) : three
}

function pushRow(tick) {
  if (!rowsEl) return
  const row = document.createElement('div')
  const up = Number(tick.direction) !== 2
  row.className = `tape-row ${up ? 'up' : 'down'}`
  row.innerHTML =
    `<span class="tt mono">${tick.time}</span>` +
    `<b class="tp mono">${fmt(tick.price)}</b>` +
    `<span class="tv mono">${tick.volume}</span>` +
    `<span class="ts">${up ? (en() ? 'B' : '买') : en() ? 'S' : '卖'}</span>`
  rowsEl.prepend(row)
  while (rowsEl.children.length > ROWS) rowsEl.lastElementChild.remove()
}

function renderQuote(tick) {
  const price = Number(tick.price) || 0
  if (priceEl && price > 0) priceEl.textContent = fmt(price)
  if (diffEl && basePrice > 0 && price > 0) {
    const diff = price - basePrice
    diffEl.textContent = `${diff >= 0 ? '+' : ''}${diff.toFixed(2)}`
    diffEl.className = `tape-diff mono ${diff > 0 ? 'up' : diff < 0 ? 'down' : ''}`
  }
  if (timeEl) timeEl.textContent = tick.time || ''
}

function step() {
  if (!ticks.length) return
  const tick = ticks[index % ticks.length]
  index += 1
  renderQuote(tick)
  pushRow(tick)
  lastPrice = Number(tick.price) || lastPrice
}

function start() {
  window.clearInterval(timer)
  timer = window.setInterval(() => {
    if (document.visibilityState === 'visible') step()
  }, STEP_MS)
}

async function load() {
  try {
    const response = await fetch(`https://121-41-45-2.sslip.io/api/quotes/ticks/${SYMBOL}?limit=80`, {
      headers: { Accept: 'application/json' },
    })
    if (!response.ok) throw new Error(String(response.status))
    const data = await response.json()
    if (!Array.isArray(data) || data.length < 5) throw new Error('empty')
    ticks = data
    // 以第一笔为基准算差价；回放从第二笔开始，第一笔先铺进去
    basePrice = Number(data[0].price) || 0
    lastPrice = basePrice
    index = 0
    if (rowsEl) rowsEl.innerHTML = ''
    start()
  } catch {
    if (priceEl) priceEl.textContent = '--'
    if (rowsEl && !rowsEl.children.length) {
      rowsEl.innerHTML =
        '<div class="tape-row"><span class="tt dim">逐笔数据暂时不可用，稍后自动重试</span></div>'
    }
    window.setTimeout(() => void load(), 8000)
  }
}

playEl?.addEventListener('click', () => {
  playing = !playing
  playEl.textContent = playing ? (en() ? 'Pause' : '暂停') : en() ? 'Resume' : '继续'
  if (playing) start()
  else window.clearInterval(timer)
})

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && playing) start()
})

// 切换语言后重放一遍，标题行/方向列跟着换语言
window.addEventListener('aurora:lang', () => {
  if (playEl) playEl.textContent = playing ? (en() ? 'Pause' : '暂停') : en() ? 'Resume' : '继续'
  if (rowsEl) rowsEl.innerHTML = ''
  void load()
})

void load()
