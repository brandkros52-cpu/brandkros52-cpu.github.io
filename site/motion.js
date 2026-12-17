/** 作品集的动效层：3D 数据球、极光、星点、透视网格、滚动入场、指数跑马灯。
 *
 *  **不引任何第三方库**：这个页面和后端同源部署，离线也要能完整打开；
 *  引一个 CDN 就会在国内网络下变成"一直转圈"。
 *
 *  3D 是手写的：球面点云 + 透视投影，没有 WebGL，也没有 three.js。
 *  移动端 DPR 封顶 2、点数减半，避免低端机掉帧。
 */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const isCompact = window.matchMedia('(max-width: 720px)').matches

/* ================= 画布 ================= */
const canvas = document.getElementById('aurora')
const ctx = canvas?.getContext('2d')

if (canvas && ctx) {
  let width = 0
  let height = 0
  let dpr = 1
  let pointerX = 0
  let pointerY = 0
  let scrollY = 0

  /* --- 背景极光 --- */
  const blobs = [
    { x: 0.22, y: 0.18, r: 520, c: [78, 225, 255], p: 0 },
    { x: 0.78, y: 0.12, r: 460, c: [139, 92, 246], p: 2.1 },
    { x: 0.5, y: 0.75, r: 620, c: [60, 242, 176], p: 4.2 },
  ]

  /* --- 星点 --- */
  const stars = Array.from({ length: isCompact ? 60 : 110 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.4 + Math.random() * 1.2,
    a: 0.15 + Math.random() * 0.45,
    vx: (Math.random() - 0.5) * 0.00002,
    vy: (Math.random() - 0.5) * 0.00002,
  }))

  /* --- 3D 数据球：斐波那契球面分布 --- */
  const COUNT = isCompact ? 320 : 620
  const points = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < COUNT; i += 1) {
    const y = 1 - (i / (COUNT - 1)) * 2
    const radius = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = golden * i
    // 半径做一点抖动，看起来像一层壳而不是数学球
    const shell = 1 + (Math.random() - 0.5) * 0.035
    points.push({
      x: Math.cos(theta) * radius * shell,
      y: y * shell,
      z: Math.sin(theta) * radius * shell,
      s: 0.5 + Math.random() * 0.9,
    })
  }

  /** 经纬线：让球有"结构感"，纯点云会显得像噪点 */
  const rings = []
  const RING_SEG = 64
  // 纬线
  for (const lat of [-0.66, -0.33, 0, 0.33, 0.66]) {
    const ring = []
    const r = Math.sqrt(1 - lat * lat)
    for (let i = 0; i <= RING_SEG; i += 1) {
      const a = (i / RING_SEG) * Math.PI * 2
      ring.push({ x: Math.cos(a) * r, y: lat, z: Math.sin(a) * r })
    }
    rings.push(ring)
  }
  // 经线
  for (let m = 0; m < 6; m += 1) {
    const ring = []
    const a = (m / 6) * Math.PI
    for (let i = 0; i <= RING_SEG; i += 1) {
      const b = (i / RING_SEG) * Math.PI * 2
      ring.push({
        x: Math.cos(b) * Math.cos(a),
        y: Math.sin(b),
        z: Math.cos(b) * Math.sin(a),
      })
    }
    rings.push(ring)
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  function drawAurora(now) {
    ctx.globalCompositeOperation = 'lighter'
    for (const b of blobs) {
      const t = now * 0.001
      const x = (b.x + Math.sin(t * 0.07 + b.p) * 0.06) * width + pointerX * 26
      const y = (b.y + Math.cos(t * 0.05 + b.p) * 0.05) * height + pointerY * 18
      const r = b.r * (0.9 + Math.sin(t * 0.13 + b.p) * 0.08)
      const g = ctx.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, `rgba(${b.c[0]},${b.c[1]},${b.c[2]},0.16)`)
      g.addColorStop(0.45, `rgba(${b.c[0]},${b.c[1]},${b.c[2]},0.05)`)
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.fillRect(x - r, y - r, r * 2, r * 2)
    }
    ctx.globalCompositeOperation = 'source-over'
  }

  function drawStars(now) {
    for (const s of stars) {
      s.x += s.vx
      s.y += s.vy
      if (s.x < 0) s.x = 1
      if (s.x > 1) s.x = 0
      if (s.y < 0) s.y = 1
      if (s.y > 1) s.y = 0
      const twinkle = 0.7 + Math.sin(now * 0.0012 + s.x * 40) * 0.3
      ctx.fillStyle = `rgba(190, 220, 255, ${(s.a * twinkle).toFixed(3)})`
      ctx.beginPath()
      ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  function drawGlobe(now) {
    // 球心略高于画面中心；往下滚时整体上移（视差）并淡出
    const cx = width / 2 + pointerX * 14
    const cy = height * 0.44 - scrollY * 0.12 + pointerY * 10
    const radius = Math.min(width, height) * (isCompact ? 0.4 : 0.4)
    const fade = Math.max(0, 1 - scrollY / (height * 1.2))

    const yaw = now * 0.000055 + pointerX * 0.35
    const pitch = -0.22 + pointerY * 0.22
    const cosY = Math.cos(yaw)
    const sinY = Math.sin(yaw)
    const cosX = Math.cos(pitch)
    const sinX = Math.sin(pitch)
    const fov = 2.6

    // 背后的一团辉光，让球"浮"起来
    const glow = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 1.35)
    glow.addColorStop(0, `rgba(78, 225, 255, ${0.1 * fade})`)
    glow.addColorStop(0.55, `rgba(139, 92, 246, ${0.05 * fade})`)
    glow.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(cx, cy, radius * 1.35, 0, Math.PI * 2)
    ctx.fill()

    const project = (p) => {
      const x1 = p.x * cosY - p.z * sinY
      const z1 = p.x * sinY + p.z * cosY
      const y1 = p.y * cosX - z1 * sinX
      const z2 = p.y * sinX + z1 * cosX
      const persp = fov / (fov + z2)
      return { x: cx + x1 * radius * persp, y: cy + y1 * radius * persp, z: z2, persp }
    }

    // 经纬线
    for (const ring of rings) {
      ctx.beginPath()
      let started = false
      let depth = 0
      for (const p of ring) {
        const q = project(p)
        if (!started) {
          ctx.moveTo(q.x, q.y)
          started = true
        } else {
          ctx.lineTo(q.x, q.y)
        }
        depth += q.z
      }
      depth /= ring.length
      const alpha = (0.06 + (1 - (depth + 1) / 2) * 0.16) * fade
      ctx.strokeStyle = `rgba(120, 200, 255, ${alpha.toFixed(3)})`
      ctx.lineWidth = 0.7
      ctx.stroke()
    }

    // 点云：越靠前越亮、越大
    for (const p of points) {
      const q = project(p)
      const front = (1 - (q.z + 1) / 2) // 0 后 → 1 前
      const alpha = (0.1 + front * 0.72) * fade
      const size = p.s * (0.5 + front * 1.6)
      // 前半青、后半紫，形成冷暖分层
      const r = Math.round(78 + (139 - 78) * (1 - front))
      const g = Math.round(225 - 133 * (1 - front))
      const b = 255
      ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`
      ctx.beginPath()
      ctx.arc(q.x, q.y, size, 0, Math.PI * 2)
      ctx.fill()
    }

    // 赤道上一颗"卫星"缓慢绕行
    const satAngle = now * 0.0004
    const sat = project({
      x: Math.cos(satAngle),
      y: 0,
      z: Math.sin(satAngle),
    })
    ctx.fillStyle = `rgba(60, 242, 176, ${0.9 * fade})`
    ctx.beginPath()
    ctx.arc(sat.x, sat.y, 2.2 * sat.persp, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = `rgba(60, 242, 176, ${0.25 * fade})`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(sat.x, sat.y, 6 * sat.persp, 0, Math.PI * 2)
    ctx.stroke()
  }

  function drawGrid() {
    const horizon = height * 0.62
    ctx.strokeStyle = 'rgba(78, 225, 255, 0.12)'
    ctx.lineWidth = 1
    for (let i = 0; i <= 12; i += 1) {
      const y = horizon + ((height - horizon) * i) / 12
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
      ctx.stroke()
    }
    const vanishX = width / 2 + pointerX * 30
    for (let i = -10; i <= 10; i += 1) {
      const x = width / 2 + (width / 10) * i
      ctx.beginPath()
      ctx.moveTo(vanishX, horizon)
      ctx.lineTo(x, height)
      ctx.stroke()
    }
  }

  function draw(now) {
    ctx.clearRect(0, 0, width, height)
    drawAurora(now)
    drawStars(now)
    drawGlobe(now)
    drawGrid()
  }

  function loop(now) {
    draw(now)
    requestAnimationFrame(loop)
  }

  window.addEventListener('resize', resize, { passive: true })
  window.addEventListener(
    'pointermove',
    (event) => {
      pointerX = (event.clientX / window.innerWidth - 0.5) * 2
      pointerY = (event.clientY / window.innerHeight - 0.5) * 2
    },
    { passive: true },
  )
  window.addEventListener(
    'scroll',
    () => {
      scrollY = window.scrollY
    },
    { passive: true },
  )

  resize()
  if (reduceMotion) {
    draw(0)
  } else {
    requestAnimationFrame(loop)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') requestAnimationFrame(loop)
    })
  }
}

/* ================= 滚动入场 ================= */
const revealables = document.querySelectorAll('.reveal')
if (reduceMotion || !('IntersectionObserver' in window)) {
  revealables.forEach((el) => el.classList.add('in'))
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('in')
        observer.unobserve(entry.target)
      })
    },
    // 阈值必须接近 0：移动端首屏底部的元素常常只露出几十像素，
    // 0.08 的阈值会让它一直停在 opacity:0 —— 用户看到的就是一片空白。
    { rootMargin: '0px 0px -4% 0px', threshold: 0 },
  )
  revealables.forEach((el) => observer.observe(el))
}

/* ================= 实时指数跑马灯 ================= */
const track = document.getElementById('ticker-track')
const lang = () => document.documentElement.lang || 'zh'

/** 指数名是数据，但英文页面里显示中文名很出戏，给常见指数配一份对照。 */
const INDEX_EN = {
  上证指数: 'SSE Composite',
  深证成指: 'SZSE Component',
  创业板指: 'ChiNext',
  科创50: 'STAR 50',
  沪深300: 'CSI 300',
  恒生指数: 'Hang Seng',
  道琼斯: 'Dow Jones',
  纳斯达克: 'Nasdaq',
  标普500: 'S&P 500',
  日经225: 'Nikkei 225',
}

// 指数条只在加载时渲染一次，而语言可能在之后才切——切了不重渲染，
// 英文页面上就会一直挂着中文指数名。所以把**原始行**存下来，按当前语言
// 现算显示名，语言一变就重画。
let tickerRaw = []

function renderTicker() {
  if (!track || !tickerRaw.length) return
  const html = tickerRaw
    .map(
      (item) =>
        `<span class="ticker-item">${lang() === 'en' ? INDEX_EN[item.name] || item.name : item.name}` +
        `<b>${item.price}</b>` +
        `<span class="pct ${item.dir}">${item.pct}</span></span>`,
    )
    .join('')
  track.innerHTML = html + html
}

window.addEventListener('aurora:lang', () => renderTicker())

async function loadTicker() {
  try {
    const response = await fetch('https://121-41-45-2.sslip.io/api/quotes/indices', { headers: { Accept: 'application/json' } })
    if (!response.ok) throw new Error(String(response.status))
    const rows = await response.json()
    const items = (Array.isArray(rows) ? rows : [])
      .filter((row) => row && row.name && Number(row.price) > 0)
      .slice(0, 10)
      .map((row) => {
        const pct = Number(row.changePct) || 0
        return {
          // 只存原始名；显示时再按语言映射（见 renderTicker）
          name: row.name,
          price: Number(row.price).toFixed(2),
          pct: `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`,
          dir: pct > 0 ? 'up' : pct < 0 ? 'down' : 'dim',
        }
      })
    tickerRaw = items
    if (items.length) renderTicker()
    else throw new Error('empty')
  } catch {
    if (track) {
      track.innerHTML =
        lang() === 'en'
          ? '<span class="ticker-item dim">Quote API unreachable · it will retry inside the app</span>'
          : '<span class="ticker-item dim">行情接口暂时不可达 · 进入软件后会自动重试</span>'
      track.style.animation = 'none'
    }
  }
}

void loadTicker()

// 切换语言后指数条要按新语言重画（名字来自数据，需要重新映射）
window.addEventListener('aurora:lang', () => void loadTicker())
