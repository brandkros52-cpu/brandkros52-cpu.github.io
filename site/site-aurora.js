/** 极光交易终端风：冰铂 canvas + K 线地形 · 盘口假 tick · 三市阶段条 · 弹窗 */
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* —— 一条牛市曲线。涨红、两次回撤，不铺网格、不撒粒子。 —— */
  const canvas = document.getElementById("aurora-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d", { alpha: true });
    let w = 0;
    let h = 0;
    let raf = 0;
    const steps = 96;
    const bull = (n) => {
      const rise = 0.16 + n * 0.66;
      const dip1 = Math.exp(-(((n - 0.3) / 0.055) ** 2)) * 0.075;
      const dip2 = Math.exp(-(((n - 0.64) / 0.06) ** 2)) * 0.05;
      return rise - dip1 - dip2;
    };
    const point = (n) => ({
      x: n * w,
      y: h * (0.82 - bull(n) * 0.46),
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const paint = (t) => {
      ctx.clearRect(0, 0, w, h);
      const dark = document.documentElement.dataset.theme === "dark";
      const stroke = dark ? "rgba(255,69,58,0.85)" : "rgba(255,59,48,0.72)";
      const fillTop = dark ? "rgba(255,69,58,0.16)" : "rgba(255,59,48,0.1)";
      const guide = dark ? "rgba(255,255,255,0.08)" : "rgba(28,28,30,0.08)";
      const baseY = h * 0.78;

      ctx.strokeStyle = guide;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, baseY);
      ctx.lineTo(w, baseY);
      ctx.stroke();

      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const p = point(i / steps);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.lineTo(w, baseY);
      ctx.lineTo(0, baseY);
      ctx.closePath();
      const fill = ctx.createLinearGradient(0, h * 0.28, 0, baseY);
      fill.addColorStop(0, fillTop);
      fill.addColorStop(1, "rgba(255,59,48,0)");
      ctx.fillStyle = fill;
      ctx.fill();

      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const p = point(i / steps);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.75;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.stroke();

      if (!reduce) {
        const n = (t * 0.000045) % 1;
        const p = point(n);
        ctx.beginPath();
        ctx.fillStyle = stroke;
        ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduce) raf = requestAnimationFrame(paint);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    paint(0);
    if (!reduce) {
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) cancelAnimationFrame(raf);
        else raf = requestAnimationFrame(paint);
      });
    }
  }

  /* —— 交易台 mock：价格跳动 + 盘口条宽插值 + 折线微抖 —— */
  const desk = document.querySelector(".desk-mock[data-live]");
  if (desk && !reduce) {
    let price = 188.4;
    const priceEl = desk.querySelector("[data-tick-price]");
    const changeEl = desk.querySelector("[data-tick-change]");
    const rows = [...desk.querySelectorAll("[data-tick-row]")];
    const depths = [...desk.querySelectorAll(".dm-depth i")];
    const path = desk.querySelector("[data-tick-path]");
    const area = desk.querySelector("[data-tick-area]");

    const fmt = (n) => n.toFixed(2);
    const flash = (el, up) => {
      if (!el) return;
      el.classList.remove("tick-up", "tick-down");
      void el.offsetWidth;
      el.classList.add(up ? "tick-up" : "tick-down");
    };

    const bump = () => {
      const delta = (Math.random() - 0.48) * 0.35;
      const prev = price;
      price = Math.max(180, Math.min(198, price + delta));
      const up = price >= prev;
      const pct = ((price - 186.1) / 186.1) * 100;
      if (priceEl) {
        priceEl.textContent = fmt(price);
        priceEl.classList.toggle("up", up);
        priceEl.classList.toggle("down", !up);
        flash(priceEl, up);
      }
      if (changeEl) {
        const sign = pct >= 0 ? "+" : "";
        changeEl.textContent = `${sign}${pct.toFixed(2)}%`;
        changeEl.classList.toggle("up", pct >= 0);
        changeEl.classList.toggle("down", pct < 0);
      }
      rows.forEach((row) => {
        const pctEl = row.querySelector("[data-pct]");
        if (!pctEl) return;
        let v = parseFloat(pctEl.dataset.base || pctEl.textContent);
        if (Number.isNaN(v)) v = 0;
        v += (Math.random() - 0.5) * 0.08;
        pctEl.dataset.base = String(v);
        const sign = v >= 0 ? "+" : "";
        pctEl.textContent = `${sign}${v.toFixed(2)}%`;
        pctEl.classList.toggle("up", v >= 0);
        pctEl.classList.toggle("down", v < 0);
        flash(pctEl, v >= 0);
      });
      depths.forEach((bar) => {
        const next = 18 + Math.random() * 70;
        bar.style.width = `${next}%`;
      });
      if (path && area) {
        const pts = [];
        let y = 120;
        for (let i = 0; i <= 16; i++) {
          y += (Math.random() - 0.52) * 14;
          y = Math.max(30, Math.min(180, y));
          pts.push([i * 40, y]);
        }
        const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]} ${p[1]}`).join(" ");
        const fill = `${line} L640 220 L0 220 Z`;
        path.setAttribute("d", line);
        area.setAttribute("d", fill);
      }
      const ohlc = desk.querySelectorAll("[data-ohlc] span");
      if (ohlc.length >= 4) {
        ohlc[0].textContent = `O ${(price - 0.8 - Math.random()).toFixed(2)}`;
        ohlc[1].textContent = `H ${(price + 0.6 + Math.random()).toFixed(2)}`;
        ohlc[2].textContent = `L ${(price - 1.2 - Math.random()).toFixed(2)}`;
        ohlc[3].textContent = `C ${fmt(price)}`;
      }
    };

    bump();
    window.setInterval(bump, 1600);
  }

  /* —— 磁吸按钮（交易台 CTA 手感） —— */
  if (!reduce) {
    document.querySelectorAll(".btn-magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.1}px, ${y * 0.14}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* —— 弹窗 —— */
  const modal = document.getElementById("site-modal");
  const modalTitle = document.getElementById("site-modal-title");
  const modalBody = document.getElementById("site-modal-body");
  const openModal = (title, html) => {
    if (!modal) return;
    if (modalTitle) modalTitle.textContent = title;
    if (modalBody) modalBody.innerHTML = html;
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add("is-open"));
    document.body.style.overflow = "hidden";
  };
  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove("is-open");
    window.setTimeout(() => {
      modal.hidden = true;
      document.body.style.overflow = "";
    }, 200);
  };
  modal?.querySelectorAll("[data-close-modal]").forEach((el) => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
  document.querySelectorAll("[data-modal]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const key = el.getAttribute("data-modal");
      if (key === "download") {
        openModal(
          "选择客户端",
          `<div class="modal-dl-grid">
        <a class="modal-dl" href="https://github.com/brandkros52-cpu/brandkros52-cpu.github.io/releases/latest/download/aurora-exchange.apk" download="aurora-exchange.apk"><b>Android APK</b><span>直装</span></a>
        <a class="modal-dl" href="https://github.com/brandkros52-cpu/brandkros52-cpu.github.io/releases/latest/download/AuroraExchange-Setup.exe"><b>Windows</b><span>Setup.exe</span></a>
        <a class="modal-dl" href="/download"><b>下载中心</b><span>平台识别 · PWA</span></a>
        <a class="modal-dl" href="/login?next=/"><b>Web 交易台</b><span>登录后进入</span></a>
      </div>`
        );
      } else if (key === "ai") {
        openModal(
          "极光 AI",
          `<p>顶级模型 API + 金融知识检索 + 工具层。入口 <kbd>Cmd</kbd>+<kbd>K</kbd>。</p>
       <p>查询自动执行；下单与资金须确认并受限额。</p>
       <a class="btn btn-primary" href="/login?next=/aurax">打开交易台</a>`
        );
      }
    });
  });

  /* —— 三市状态条 —— */
  const clockRoot = document.getElementById("session-clocks");
  if (clockRoot) {
    let seeds = null;
    const clockIn = (timeZone) => {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).formatToParts(new Date());
      const pick = (type) => parts.find((p) => p.type === type)?.value ?? "00";
      const h = pick("hour") === "24" ? "00" : pick("hour");
      return `${h}:${pick("minute")}:${pick("second")}`;
    };
    const sessionOpen = (timeZone, ranges) => {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone,
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).formatToParts(new Date());
      const pick = (type) => parts.find((p) => p.type === type)?.value ?? "";
      if (pick("weekday") === "Sat" || pick("weekday") === "Sun") return false;
      let h = Number(pick("hour"));
      if (h === 24) h = 0;
      const mins = h * 60 + Number(pick("minute"));
      return ranges.some(([a, b]) => mins >= a && mins < b);
    };
    const localSessions = () => ({
      markets: {
        a: {
          name: "A股",
          open: sessionOpen("Asia/Shanghai", [[9 * 60 + 15, 11 * 60 + 30], [13 * 60, 15 * 60]]),
          localTime: clockIn("Asia/Shanghai"),
          localTz: "CST (UTC+8)",
          sessions: "09:15 集合 · 09:30–11:30 · 13:00–15:00",
        },
        hk: {
          name: "港股",
          open: sessionOpen("Asia/Hong_Kong", [[9 * 60 + 30, 12 * 60], [13 * 60, 16 * 60]]),
          localTime: clockIn("Asia/Hong_Kong"),
          localTz: "HKT (UTC+8)",
          sessions: "09:30–12:00 · 13:00–16:00",
        },
        us: {
          name: "美股",
          open: sessionOpen("America/New_York", [[9 * 60 + 30, 16 * 60]]),
          localTime: clockIn("America/New_York"),
          localTz: "ET",
          sessions: "09:30–16:00 ET",
        },
      },
    });
    const bumpClock = (seed) => {
      const parts = String(seed || "").split(":").map(Number);
      if (parts.length < 3 || parts.some((n) => Number.isNaN(n))) return seed;
      let total = parts[0] * 3600 + parts[1] * 60 + parts[2] + 1;
      total %= 86400;
      const h = String(Math.floor(total / 3600)).padStart(2, "0");
      const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
      const s = String(total % 60).padStart(2, "0");
      return `${h}:${m}:${s}`;
    };
    const fmtCd = (seconds) => {
      seconds = Math.max(0, Math.floor(seconds));
      const h = Math.floor(seconds / 3600);
      const m = Math.floor((seconds % 3600) / 60);
      const s = seconds % 60;
      if (h > 0) return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    };
    const render = (payload) => {
      const markets = payload?.markets;
      if (!markets) return;
      seeds = markets;
      clockRoot.innerHTML = ["a", "hk", "us"]
        .map((key) => {
          const m = markets[key];
          const live = m.live || m.open;
          const phase = live ? "交易中" : "休市";
          const tz = m.localTz || "";
          const hours = m.sessions || m.nextLabel || "";
          return `<article class="mkt-chip ${live ? "live" : ""}" data-m="${key}" data-cd="${m.countdown || 0}">
            <b>${m.name}</b>
            <span class="mkt-phase">${phase}</span>
            <time data-clock data-seed="${m.localTime}">${m.localTime}</time>
            <em class="mkt-cd"><i data-next>${tz}</i><span data-countdown>${hours}</span></em>
          </article>`;
        })
        .join("");
    };
    const tickLocal = () => {
      if (!seeds) return;
      clockRoot.querySelectorAll("[data-m]").forEach((el) => {
        const key = el.getAttribute("data-m");
        const row = seeds[key];
        if (!row) return;
        const clockEl = el.querySelector("[data-clock]");
        if (clockEl) {
          const next = bumpClock(clockEl.dataset.seed || row.localTime);
          clockEl.dataset.seed = next;
          clockEl.textContent = next;
        }
        let cd = Number(el.getAttribute("data-cd") || row.countdown || 0);
        if (cd > 0) cd -= 1;
        el.setAttribute("data-cd", String(cd));
        if (row.countdown != null) row.countdown = cd;
      });
    };
    const pull = () => {
      fetch("https://121-41-45-2.sslip.io/api/health")
        .then((r) => {
          if (!r.ok) throw new Error(String(r.status));
          return r.json();
        })
        .then((d) => render(d.sessions))
        .catch(() => render(localSessions()));
    };
    render(localSessions());
    pull();
    window.setInterval(pull, 15000);
    window.setInterval(tickLocal, 1000);
  }

  const themeBtn = document.getElementById("theme-toggle");
  const paintTheme = () => {
    const theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    if (themeBtn) {
      themeBtn.textContent = theme === "dark" ? "浅色" : "深色";
      themeBtn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#000000" : "#e4e7ee");
  };
  themeBtn?.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("yuheng.themePref", next);
      localStorage.setItem("yuheng.theme", next);
    } catch (e) {
      /* 隐私模式写不进本地时，这一次切换仍然生效 */
    }
    paintTheme();
  });
  paintTheme();
})();
