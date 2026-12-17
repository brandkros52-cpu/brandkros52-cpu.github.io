/** 作品集的交互层：进度条、3D 倾斜、磁吸按钮、数字滚动、撮合演示。
 *
 *  和 motion.js 一样不依赖任何库；所有逻辑都从 data-* / id 上取，
 *  改文案不用动这里。
 */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** 头像：文件存在才显示。没放照片时保留 H 字标，不会出现破图。 */
const aboutPhoto = document.querySelector('.about-photo')
const aboutImg = aboutPhoto?.querySelector('.about-img')
if (aboutPhoto && aboutImg) {
  aboutImg.addEventListener('load', () => aboutPhoto.classList.add('has-photo'))
  aboutImg.addEventListener('error', () => aboutPhoto.classList.remove('has-photo'))
  // 从缓存里直接完成的情况不会再触发 load
  if (aboutImg.complete && aboutImg.naturalWidth > 0) aboutPhoto.classList.add('has-photo')
}

/* ================= 滚动进度条 ================= */
const progressBar = document.getElementById('progress-bar')
if (progressBar) {
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight
    const ratio = max > 0 ? window.scrollY / max : 0
    progressBar.style.width = `${Math.min(100, Math.max(0, ratio * 100)).toFixed(2)}%`
  }
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update, { passive: true })
  update()
}

/* ================= 终端 3D 倾斜 ================= */
const terminal = document.getElementById('terminal')
const terminalWrap = terminal?.closest('.terminal-wrap')
if (terminal && terminalWrap && !reduceMotion && window.matchMedia('(min-width: 1025px)').matches) {
  terminalWrap.addEventListener(
    'pointermove',
    (event) => {
      const rect = terminalWrap.getBoundingClientRect()
      const px = (event.clientX - rect.left) / rect.width - 0.5
      const py = (event.clientY - rect.top) / rect.height - 0.5
      // 幅度压得很小：4 度足够有立体感，再大就影响读数
      terminal.style.transform = `rotateX(${(-py * 4).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg)`
    },
    { passive: true },
  )
  terminalWrap.addEventListener('pointerleave', () => {
    terminal.style.transform = ''
  })
}

/* ================= 3D 倾斜（卡片层） ================= */
if (!reduceMotion && window.matchMedia('(min-width: 1025px)').matches) {
  document.querySelectorAll('.card, .dl-card, .panel, .chatmock, .perf-card').forEach((el) => {
    el.addEventListener(
      'pointermove',
      (event) => {
        const rect = el.getBoundingClientRect()
        const px = (event.clientX - rect.left) / rect.width - 0.5
        const py = (event.clientY - rect.top) / rect.height - 0.5
        // 角度压得很小：卡片是读内容的地方，倾斜只是"立体感"，不能影响阅读
        el.style.transform =
          `perspective(900px) translateY(-3px) ` +
          `rotateX(${(-py * 3).toFixed(2)}deg) rotateY(${(px * 4).toFixed(2)}deg)`
      },
      { passive: true },
    )
    el.addEventListener('pointerleave', () => {
      el.style.transform = ''
    })
  })
}

/* ================= 滚动视差：终端预览 ================= */
if (terminalWrap && !reduceMotion) {
  window.addEventListener(
    'scroll',
    () => {
      // 只在前 900px 内做视差，再往下元素早就不在屏幕上了
      const y = Math.min(window.scrollY, 900)
      terminalWrap.style.transform = `translateY(${(y * -0.05).toFixed(1)}px)`
    },
    { passive: true },
  )
}

/* ================= 磁吸按钮 ================= */
if (!reduceMotion) {
  document.querySelectorAll('.magnetic').forEach((btn) => {
    btn.addEventListener(
      'pointermove',
      (event) => {
        const rect = btn.getBoundingClientRect()
        const dx = (event.clientX - (rect.left + rect.width / 2)) / rect.width
        const dy = (event.clientY - (rect.top + rect.height / 2)) / rect.height
        btn.style.transform = `translate(${(dx * 6).toFixed(2)}px, ${(dy * 5 - 2).toFixed(2)}px)`
      },
      { passive: true },
    )
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = ''
    })
  })
}

/* ================= 数字滚动 ================= */
const counters = document.querySelectorAll('[data-counters] b')
if (counters.length) {
  const animate = (el) => {
    const to = Number(el.dataset.to || el.textContent) || 0
    const suffix = el.dataset.suffix || ''
    if (reduceMotion) {
      el.textContent = `${to}${suffix}`
      return
    }
    const start = performance.now()
    const duration = 1100
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      el.textContent = `${Math.round(to * eased)}${suffix}`
      if (t < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          animate(entry.target)
          observer.unobserve(entry.target)
        })
      },
      { threshold: 0.4 },
    )
    counters.forEach((el) => observer.observe(el))
  } else {
    counters.forEach(animate)
  }
}

/* ================= 撮合演示 =================
 *
 * 演示的是软件里真实的口径：市价买入从卖一往上逐档吃，
 * 成交均价 = 各档成交额之和 ÷ 成交股数；手续费 = 佣金（万 2.5，最低 5 元）
 * + 过户费（成交额 0.001%）。
 * 数字全部写死在这个示例盘口上，不请求接口——重点是让人看懂规则。
 */
const sweepBtn = document.getElementById('sweep-btn')
const sweepReset = document.getElementById('sweep-reset')
const sweepResult = document.getElementById('sweep-result')
const sweepLabel = document.getElementById('sweep-label')
const book = document.getElementById('book')

const ORDER_QTY = 2000
const COMMISSION_RATE = 0.00025
const COMMISSION_MIN = 5
const TRANSFER_RATE = 0.00001

/** 当前语言。文案在点击时现取——切换语言后不用刷新页面。 */
function isEn() {
  return document.documentElement.lang === 'en'
}

function labels() {
  return isEn()
    ? {
        run: 'Execute market buy',
        running: 'Matching…',
        again: 'Run again',
        qty: (n) => `${n.toLocaleString('en-US')} shares`,
        levels: (n) => `${n} level${n > 1 ? 's' : ''}`,
        fee: (n) => `¥${n}`,
        notePartial: (n) =>
          `The book is too thin — the remaining ${n.toLocaleString('en-US')} shares stay on the book for the next round. That is a partial fill.`,
        noteFull:
          'The five levels cover the whole order. The average fill price is total value ÷ shares taken — not the last price.',
      }
    : {
        run: '执行市价买入',
        running: '撮合中…',
        again: '再来一次',
        qty: (n) => `${n.toLocaleString('zh-CN')} 股`,
        levels: (n) => `${n} 档`,
        fee: (n) => `${n} 元`,
        notePartial: (n) =>
          `盘口深度不够，剩下 ${n.toLocaleString('zh-CN')} 股会挂在卖盘等待下一轮成交——这就是“分批成交”。`,
        noteFull:
          '五档够吃下整笔单。成交均价 = 各档成交额之和 ÷ 成交股数，不是最新价。',
      }
}

function asks() {
  // DOM 顺序是卖五→卖一，撮合要从卖一往上吃，所以反过来
  return Array.from(book.querySelectorAll('.book-row.ask')).reverse().map((row) => ({
    row,
    price: Number(row.dataset.price),
    size: Number(row.dataset.size),
  }))
}

function setResult(fields) {
  if (!sweepResult) return
  sweepResult.querySelector('.demo-result-empty').hidden = true
  const body = sweepResult.querySelector('.demo-result-body')
  body.hidden = false
  Object.entries(fields).forEach(([key, value]) => {
    const el = body.querySelector(`[data-field="${key}"]`)
    if (el) el.textContent = value
  })
}

function resetDemo() {
  if (!book) return
  book.querySelectorAll('.book-row.ask').forEach((row) => row.classList.remove('swept'))
  if (sweepResult) {
    sweepResult.querySelector('.demo-result-empty').hidden = false
    sweepResult.querySelector('.demo-result-body').hidden = true
  }
  if (sweepBtn) sweepBtn.disabled = false
  if (sweepLabel) sweepLabel.textContent = labels().run
}

if (sweepBtn && book) {
  sweepBtn.addEventListener('click', () => {
    if (sweepBtn.disabled) return
    resetDemo()
    const text = labels()
    sweepBtn.disabled = true
    if (sweepLabel) sweepLabel.textContent = text.running

    let remaining = ORDER_QTY
    let cost = 0
    let filled = 0
    const hit = []

    asks().forEach((level) => {
      if (remaining <= 0) return
      const take = Math.min(level.size, remaining)
      cost += level.price * take
      remaining -= take
      filled += take
      hit.push(level)
    })

    // 逐档点亮：每档 260ms，看起来像真的在一档档吃
    hit.forEach((level, index) => {
      window.setTimeout(() => level.row.classList.add('swept'), reduceMotion ? 0 : index * 260)
    })

    const delay = reduceMotion ? 60 : hit.length * 260 + 220
    window.setTimeout(() => {
      const avg = filled > 0 ? cost / filled : 0
      const amount = cost
      const commission = Math.max(amount * COMMISSION_RATE, COMMISSION_MIN)
      const transfer = amount * TRANSFER_RATE
      const fee = commission + transfer
      setResult({
        qty: text.qty(filled),
        avg: avg.toFixed(3),
        levels: text.levels(hit.length),
        fee: text.fee(fee.toFixed(2)),
        note: remaining > 0 ? text.notePartial(remaining) : text.noteFull,
      })
      if (sweepLabel) sweepLabel.textContent = text.again
      sweepBtn.disabled = false
    }, delay)
  })
}

if (sweepReset) sweepReset.addEventListener('click', resetDemo)

// 切换语言时把演示结果清掉：结果是按当时语言生成的，留着会中英混杂
window.addEventListener('aurora:lang', resetDemo)
