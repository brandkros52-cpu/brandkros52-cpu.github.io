/** 官网全语言切换：中文原文 → 各语种。选 JA 必须出日语，不能只剩英文夹中文。 */
(() => {
  const KEY = "aurora.site.lang";
  const CJK = /[\u4e00-\u9fff]/
  const SKIP = new Set(["SCRIPT", "STYLE", "CODE", "PRE", "TEXTAREA"]);
  const ATTRS = ["placeholder", "title", "aria-label"];

  /** @type {Record<string, Record<string, string>>} */
  const DICT = {
    en: {
      "预期": "Expectations",
      "交易台": "Trading desk",
      "量化": "Quant",
      "极光AI": "Aurora AI",
      "下载": "Downloads",
      "方案": "Plans",
      "下载客户端": "Download client",
      "进入交易台": "Open trading desk",
      "登录": "Sign in",
      "登录交易台": "Sign in to desk",
      "极光交易所": "Aurora Exchange",
      "接入顶级模型 API，叠加金融知识库、交易工具与 Agent 编排； 图表按设备像素比矢量清晰渲染。免费延时行情，实时与 Level-2 走授权数据源； 模拟盘可先练，真实资金经持牌券商通道。":
        "Top-tier model APIs plus a financial knowledge base, trading tools, and agent orchestration. Charts render sharp at any DPR. Free delayed quotes; live and Level-2 need licensed feeds. Paper trade first; live capital via licensed brokers.",
      "顶级模型 API · 非自训底座": "Top-tier APIs · not a home-grown base model",
      "延时免费 · 实时需授权": "Delayed free · live needs license",
      "矢量清晰 · 无「8K 模式」": "Vector-sharp · no “8K mode”",
      "先对齐这四点预期": "Align on these four expectations first",
      "不承诺做不到的事。把边界写清，产品才可信。": "We don’t promise the impossible. Clear boundaries make the product trustworthy.",
      "极光 AI": "Aurora AI",
      "从零训练出 ChatGPT / Claude 量级模型不现实，需要数亿美元级算力与数据。我们接入顶级模型 API，再叠加金融知识库、交易工具调用层与 Agent 编排——金融场景可以比通用助手更深。":
        "Training a ChatGPT/Claude-scale model from scratch isn’t realistic. We route top-tier model APIs, then add a financial knowledge base, tool layer, and agent orchestration — deeper in finance than a generic assistant.",
      "行情同频": "Market sync",
      "实时行情必须采购授权数据源：A 股 Level-1/2、港交所、美股都要持牌数据商，否则只能做延时约 15 分钟。涉及真实资金交易，还需券商牌照或合作券商通道。":
        "Live quotes require licensed vendors for A-share L1/L2, HKEX, and US markets — otherwise ~15-minute delay. Real-money trading also needs a broker license or partner rails.",
      "清晰渲染": "Sharp rendering",
      "没有单独的「8K 模式」。界面矢量绘制，图表用 WebGL / Canvas 并按设备像素比渲染，在任何分辨率下都清晰。":
        "There is no separate “8K mode.” UI is vector; charts use WebGL/Canvas at device pixel ratio so every resolution stays sharp.",
      "开源与原创": "Open source & original work",
      "Uiverse、Anime.js、React Bits 等开源库可直接用，上线前逐个核对许可证。其他交易平台的功能只能自研同类能力，不能照搬代码与素材。":
        "Open-source libs like Uiverse, Anime.js, and React Bits are fine — licenses checked before launch. Rival platforms’ features must be reimplemented; never copy code or assets.",
      "行情时段 · 按当地时间严格执行": "Sessions · local clocks enforced",
      "节假日、港股半日市、美股提前收盘由交易日历处理。顶部状态条显示阶段与倒计时。":
        "Holidays, HK half-days, and early US closes use the calendar. The top strip shows phase and countdown.",
      "交易终端": "Trading terminal",
      "多图布局、画线与指标、市场全景与条件单。图表跳动平滑插值，面积渐变辉光，十字光标磁吸。":
        "Multi-chart layouts, drawing tools, market panorama, and conditional orders. Smooth quote interpolation, area glow, magnetic crosshair.",
      "量化研究台": "Quant research desk",
      "付费点": "What you pay for",
      "免费版": "Free",
      "延时行情（约 15 分钟）": "Delayed quotes (~15 min)",
      "基础图表与模拟盘": "Basic charts & paper trading",
      "有限 AI 试用额度": "Limited AI trial credits",
      "开始": "Get started",
      "月订阅": "Monthly",
      "实时行情与 Level-2 深度": "Live quotes & Level-2 depth",
      "高级预警、条件单": "Advanced alerts & conditionals",
      "多屏布局": "Multi-monitor layouts",
      "研究档": "Research tier",
      "回测算力": "Backtest compute",
      "策略市场（作者分成）": "Strategy marketplace (creator share)",
      "API 接入": "API access",
      "AI 额度": "AI credits",
      "按量": "Usage-based",
      "多端下载": "Multi-platform download",
      "先对齐预期，再深度交易。": "Align expectations, then trade deep.",
      "先看预期": "Read expectations",
      "查看交易台": "View trading desk",
      "体验极光 AI": "Try Aurora AI",
      "打开说明": "Open overview",
      "进入交易台对话": "Chat in the trading desk",
      "你的优势从证据开始": "Your edge starts with proof",
      "开始挑战": "Start challenge",
      "A股": "A-shares",
      "港股": "HK stocks",
      "美股": "US stocks",
      "指数与板块一览": "Indices & sectors at a glance",
      "示意热力：红涨绿跌。实盘数据进入交易台后按行情源刷新。":
        "Sample heatmap: red up, green down. Live data refreshes from market feeds once you're in the desk.",
      "沪深300": "CSI 300",
      "上证综指": "SSE Composite",
      "创业板指": "ChiNext",
      "恒生指数": "Hang Seng Index",
      "恒生科技": "Hang Seng Tech",
      "纳斯达克": "Nasdaq",
      "半导体": "Semiconductors",
      "地产": "Real estate",
      "消费": "Consumer",
      "黄金": "Gold",
      "非托管架构": "Non-custodial architecture",
      "资金与仓位留在持牌券商账户。极光只做身份、风控与路由。":
        "Funds and positions stay in licensed broker accounts. Aurora handles identity, risk controls, and routing only.",
      "实时盘口": "Live order book",
      "冷色终端片段：买卖档、成交回执、红涨绿跌 — 只服务数据，不染品牌。":
        "Cool-toned terminal snippet: bid/ask, fills, red-up/green-down — data only, no brand noise.",
      "可验证通行证": "Verifiable passport",
      "挑战成绩固化为凭证层级。进阶通道与杠杆权限随 L 级解锁。":
        "Challenge results become credential tiers. Advanced rails and leverage unlock with each level.",
      "三栏交易台": "Three-column trading desk",
      "对齐东财 / TradingView / 币安的信息密度：左榜、中图、右盘口与下单。":
        "East Money / TradingView / Binance-level density: rankings left, chart center, book and orders right.",
      "转债": "Convertibles",
      "期货": "Futures",
      "外汇": "FX",
      "涨跌幅": "Change %",
      "振幅": "Amplitude",
      "成交额": "Turnover",
      "换手": "Turnover rate",
      "量比": "Volume ratio",
      "榜单": "Rankings",
      "分时": "Intraday",
      "15分": "15m",
      "日K": "Daily",
      "周K": "Weekly",
      "买入": "Buy",
      "卖出": "Sell",
      "四步进入实盘路由": "Four steps to live routing",
      "先证据，后真钱。每一步可复核。": "Proof first, then real capital. Every step is auditable.",
      "开挑战": "Start a challenge",
      "选择 15 / 30 / 45 日挑战，模拟盘按真实规则撮合。":
        "Pick a 15 / 30 / 45-day challenge; paper trading matches real rules.",
      "跑满周期": "Complete the cycle",
      "回撤、夏普、日亏红线由引擎硬编码，不可手改。":
        "Drawdown, Sharpe, and daily loss limits are hard-coded — not editable.",
      "核对凭证": "Verify credentials",
      "过关发 L1–L3，公开战绩可哈希核验。":
        "Pass to earn L1–L3; public track record is hash-verifiable.",
      "接持牌通道": "Connect licensed rails",
      "绑定 IBKR / Alpaca，小规模实盘路由。": "Link IBKR / Alpaca for small-scale live routing.",
      "三级通行证": "Three passport levels",
      "从观察者到鉴证者：记录、达标、扩权。":
        "From observer to attestor: record, qualify, expand permissions.",
      "观察者": "Observer",
      "模拟盘与基础挑战。建立连续交易记录，解锁 L2 资格审查。":
        "Paper trading and basic challenges. Build a continuous record to unlock L2 review.",
      "执行者": "Executor",
      "达标回撤与夏普后，可绑定持牌账户，小规模实盘路由。":
        "After hitting drawdown and Sharpe targets, link licensed accounts for small live routing.",
      "鉴证者": "Attestor",
      "长期稳定与合规材料齐备。扩展品种与更高权限窗口。":
        "Long-term stability and compliance docs in place. Broader products and higher permission windows.",
      "挑战参数一览": "Challenge parameters",
      "周期": "Duration",
      "回撤红线": "Max drawdown limit",
      "夏普": "Sharpe",
      "交割": "Settlement",
      "A / HK / US 严格同频": "A / HK / US in strict sync",
      "各自本地时钟与交易时段。交易员无障碍切换市场。":
        "Local clocks and sessions per market. Seamless market switching.",
      "持牌通道": "Licensed rails",
      "IBKR / Alpaca。资金不经极光托管。": "IBKR / Alpaca. Funds never custodied by Aurora.",
      "全球多市场 · KYC 门禁 · 真实成交回报": "Global markets · KYC gate · real execution reports",
      "美股 API 友好 · 纸面/实盘切换清晰": "US equities API-friendly · clear paper/live switching",
      "极光 AI · 交易台里的专属 Agent": "Aurora AI · your agent inside the desk",
      "行情、回测、通行证、风控闸门 — 自然语言指挥整站。":
        "Quotes, backtests, passport, risk gates — command the whole platform in natural language.",
      "打开说明": "Open overview",
      "进入交易台对话": "Chat in the trading desk",
      "多端同步": "Sync across devices",
      "扫码进官网": "Scan for official site",
      "扫码下载 APK": "Scan to download APK",
      "官网二维码": "Official site QR code",
      "下载页二维码": "Download page QR code",
      "NSIS 安装包": "NSIS installer",
      "直装 · 扫码亦可": "Direct install · or scan QR",
      "更多客户端": "More clients",
      "下载页 · PWA · 说明": "Download page · PWA · docs",
      "Web 交易台": "Web trading desk",
      "浏览器即开 · PWA": "Open in browser · PWA",
      "定制": "Custom",
      "15 / 30 / 45 日挑战": "15 / 30 / 45-day challenge",
      "L1 凭证": "L1 credential",
      "复盘报告": "Review report",
      "开始": "Get started",
      "L2 路由优先": "Priority L2 routing",
      "桌面端 + Web": "Desktop + Web",
      "多席位审计": "Multi-seat audit",
      "合规对接": "Compliance integration",
      "私有部署": "Private deployment",
      "联系": "Contact us",
      "冷静下单。证据说话。": "Trade calmly. Let proof speak.",
      "打开交易台，先跑挑战，再接持牌通道。":
        "Open the desk: run a challenge first, then connect licensed rails.",
      "© 2026 极光交易所 Aurora Exchange": "© 2026 Aurora Exchange",
      "通行证": "Passport",
      "通道": "Rails",
      "登录": "Log in",
      "协议": "Terms",
      "隐私": "Privacy",
      "极光交易所不提供无牌证券经纪或资金托管服务。实盘交易经由 Interactive Brokers、Alpaca 等持牌机构执行，受其当地监管约束。过往成绩不代表未来收益。":
        "Aurora does not offer unlicensed brokerage or custody. Live trading is executed by licensed firms (e.g. IBKR, Alpaca) under local regulation. Past performance is not indicative of future results.",
      "关闭": "Close",
      "提示": "Notice",
      "直装 · https://121-41-45-2.sslip.iohttps://github.com/brandkros52-cpu/brandkros52-cpu.github.io/releases/latest/download/aurora-exchange.apk":
        "Direct install · https://121-41-45-2.sslip.iohttps://github.com/brandkros52-cpu/brandkros52-cpu.github.io/releases/latest/download/aurora-exchange.apk",
    },
    ja: {
      "能力": "機能",
      "交易台": "取引デスク",
      "市场": "市場",
      "极光AI": "オーロラAI",
      "下载": "ダウンロード",
      "方案": "プラン",
      "下载客户端": "クライアントを入手",
      "进入交易台": "取引デスクを開く",
      "你的优势从证据开始": "優位性は証拠から始まる",
      "极光交易所不做无牌托管。用可验证通行证证明稳定，再连接 Interactive Brokers / Alpaca 持牌通道下单。冷酷桌面，真实成交。":
        "オーロラは無認可の資金保管を行いません。検証可能なパスポートで安定性を示し、IBKR / Alpaca の認可チャネルで注文します。冷静なデスクトップ、実約定。",
      "开始挑战": "チャレンジを開始",
      "查看交易台": "取引デスクを見る",
      "体验极光 AI": "オーロラAIを試す",
      "非托管资金": "ノンカストディ資金",
      "持牌券商执行": "認可ブローカー執行",
      "L1–L3 通行证": "L1–L3 パスポート",
      "L1—L3 通行证": "L1–L3 パスポート",
      "A股": "A株",
      "港股": "香港株",
      "美股": "米国株",
      "指数与板块一览": "指数とセクター一覧",
      "示意热力：红涨绿跌。实盘数据进入交易台后按行情源刷新。":
        "ヒートマップ例：赤上昇・緑下落。取引デスクでは相場ソースに同期します。",
      "沪深300": "CSI 300",
      "上证综指": "上海総合",
      "创业板指": "創業板",
      "恒生指数": "ハンセン指数",
      "恒生科技": "ハンセン科技",
      "纳斯达克": "ナスダック",
      "半导体": "半導体",
      "地产": "不動産",
      "消费": "消費",
      "黄金": "金",
      "非托管架构": "ノンカストディ構成",
      "资金与仓位留在持牌券商账户。极光只做身份、风控与路由。":
        "資金と建玉は認可ブローカー口座に残ります。オーロラは本人確認・リスク・ルーティングのみ。",
      "实时盘口": "リアルタイム板",
      "冷色终端片段：买卖档、成交回执、红涨绿跌 — 只服务数据，不染品牌。":
        "クールなターミナル：気配・約定・赤緑表示。データ専用、ブランド色なし。",
      "可验证通行证": "検証可能パスポート",
      "挑战成绩固化为凭证层级。进阶通道与杠杆权限随 L 级解锁。":
        "チャレンジ成績が資格階層になります。上位チャネルとレバレッジは L 級で解除。",
      "三栏交易台": "3カラム取引デスク",
      "对齐东财 / TradingView / 币安的信息密度：左榜、中图、右盘口与下单。":
        "東方財富 / TradingView / Binance 級の密度：左ランキング、中央チャート、右板と注文。",
      "转债": "転換社債",
      "期货": "先物",
      "外汇": "FX",
      "涨跌幅": "騰落率",
      "振幅": "値幅",
      "成交额": "売買代金",
      "换手": "回転率",
      "量比": "出来高比",
      "榜单": "ランキング",
      "分時": "分時",
      "分时": "分時",
      "15分": "15分",
      "日K": "日足",
      "周K": "週足",
      "买入": "買い",
      "卖出": "売り",
      "四步进入实盘路由": "実取引ルーティングへの4ステップ",
      "先证据，后真钱。每一步可复核。": "まず証拠、それから実資金。各ステップを監査可能。",
      "开挑战": "チャレンジ開始",
      "选择 15 / 30 / 45 日挑战，模拟盘按真实规则撮合。":
        "15 / 30 / 45 日チャレンジを選択。デモは実ルールで約定。",
      "跑满周期": "期間を完走",
      "回撤、夏普、日亏红线由引擎硬编码，不可手改。":
        "ドローダウン・シャープ・日次損失上限はエンジン固定、手動変更不可。",
      "核对凭证": "資格を確認",
      "过关发 L1–L3，公开战绩可哈希核验。":
        "合格で L1–L3 付与。公開成績はハッシュ検証可能。",
      "接持牌通道": "認可チャネル接続",
      "绑定 IBKR / Alpaca，小规模实盘路由。": "IBKR / Alpaca を連携し小規模実取引。",
      "三级通行证": "3段階パスポート",
      "从观察者到鉴证者：记录、达标、扩权。":
        "オブザーバーから認証者へ：記録・達成・権限拡大。",
      "观察者": "オブザーバー",
      "模拟盘与基础挑战。建立连续交易记录，解锁 L2 资格审查。":
        "デモと基礎チャレンジ。連続記録で L2 審査を解除。",
      "执行者": "エグゼキューター",
      "达标回撤与夏普后，可绑定持牌账户，小规模实盘路由。":
        "ドローダウンとシャープ達成後、認可口座を連携し小規模実取引。",
      "鉴证者": "認証者",
      "长期稳定与合规材料齐备。扩展品种与更高权限窗口。":
        "長期安定とコンプライアンス資料完備。銘柄拡大と上位権限。",
      "挑战参数一览": "チャレンジ条件",
      "周期": "期間",
      "回撤红线": "最大DD上限",
      "夏普": "シャープ",
      "交割": "決済",
      "A / HK / US 严格同频": "A / HK / US 厳密同期",
      "各自本地时钟与交易时段。交易员无障碍切换市场。":
        "各市場の現地時計とセッション。スムーズに切替。",
      "持牌通道": "認可チャネル",
      "IBKR / Alpaca。资金不经极光托管。": "IBKR / Alpaca。資金はオーロラ預かりなし。",
      "全球多市场 · KYC 门禁 · 真实成交回报": "グローバル市場 · KYC · 実約定報告",
      "美股 API 友好 · 纸面/实盘切换清晰": "米国株 API 対応 · デモ/本番が明確",
      "极光 AI · 交易台里的专属 Agent": "オーロラAI · デスク内エージェント",
      "行情、回测、通行证、风控闸门 — 自然语言指挥整站。":
        "相場・バックテスト・パスポート・リスク — 自然言語で操作。",
      "打开说明": "概要を開く",
      "进入交易台对话": "デスクで会話",
      "多端同步": "マルチ端末同期",
      "扫码进官网": "公式サイトをスキャン",
      "扫码下载 APK": "APK をスキャン入手",
      "官网二维码": "公式サイト QR",
      "下载页二维码": "ダウンロード QR",
      "NSIS 安装包": "NSIS インストーラ",
      "直装 · 扫码亦可": "直接インストール · QR 可",
      "更多客户端": "その他クライアント",
      "下载页 · PWA · 说明": "ダウンロード · PWA · 説明",
      "Web 交易台": "Web 取引デスク",
      "浏览器即开 · PWA": "ブラウザで即開 · PWA",
      "定制": "カスタム",
      "15 / 30 / 45 日挑战": "15 / 30 / 45 日チャレンジ",
      "L1 凭证": "L1 資格",
      "复盘报告": "振り返りレポート",
      "开始": "始める",
      "L2 路由优先": "L2 優先ルーティング",
      "桌面端 + Web": "デスクトップ + Web",
      "多席位审计": "複数席監査",
      "合规对接": "コンプライアンス連携",
      "私有部署": "プライベート展開",
      "联系": "お問い合わせ",
      "冷静下单。证据说话。": "冷静に注文。証拠が語る。",
      "打开交易台，先跑挑战，再接持牌通道。":
        "デスクを開き、まずチャレンジ、次に認可チャネル。",
      "© 2026 极光交易所 Aurora Exchange": "© 2026 オーロラ取引所 Aurora Exchange",
      "通行证": "パスポート",
      "通道": "チャネル",
      "登录": "ログイン",
      "协议": "利用規約",
      "隐私": "プライバシー",
      "极光交易所不提供无牌证券经纪或资金托管服务。实盘交易经由 Interactive Brokers、Alpaca 等持牌机构执行，受其当地监管约束。过往成绩不代表未来收益。":
        "オーロラは無認可の証券仲介・資金保管を提供しません。実取引は IBKR / Alpaca 等の認可機関が執行し、現地規制に従います。過去の成績は将来を保証しません。",
      "关闭": "閉じる",
      "提示": "お知らせ",
    },
  };

  // 其它语种先完整英文化，保证不露中文；日语用上面专表
  for (const lang of ["hi", "es", "fr", "ar", "bn", "pt", "ru", "ur", "id", "de", "vi", "tr"]) {
    DICT[lang] = { ...DICT.en };
  }

  /** @type {{node: Text, original: string, written: string|null}[]} */
  let touchedText = [];
  /** @type {{el: Element, attr: string, original: string, written: string|null}[]} */
  let touchedAttr = [];

  function norm(s) {
    return s.trim().replace(/\s+/g, " ");
  }

  function translate(value, lang) {
    const key = norm(value);
    if (!key || !CJK.test(key)) return null;
    const table = DICT[lang] || DICT.en;
    return table[key] || DICT.en[key] || null;
  }

  function skip(el) {
    let n = el;
    while (n) {
      if (SKIP.has(n.tagName)) return true;
      n = n.parentElement;
    }
    return false;
  }

  function applyText(node, lang) {
    const raw = node.nodeValue;
    if (!raw || !CJK.test(raw) || skip(node.parentElement)) return;
    const hit = translate(raw, lang);
    if (!hit) return;
    const trimmed = raw.trim();
    const start = raw.indexOf(trimmed);
    const next = raw.slice(0, start) + hit + raw.slice(start + trimmed.length);
    touchedText.push({ node, original: raw, written: next });
    node.nodeValue = next;
  }

  function applyAttrs(el, lang) {
    for (const attr of ATTRS) {
      const value = el.getAttribute(attr);
      if (!value || !CJK.test(value)) continue;
      const hit = translate(value, lang);
      if (!hit) continue;
      touchedAttr.push({ el, attr, original: value, written: hit });
      el.setAttribute(attr, hit);
    }
  }

  function walk(root, lang) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      applyText(/** @type {Text} */ (node), lang);
      node = walker.nextNode();
    }
    root.querySelectorAll("*").forEach((el) => applyAttrs(el, lang));
  }

  function restore() {
    for (const item of touchedText) {
      if (!item.node.isConnected) continue;
      if (item.written !== null && item.node.nodeValue !== item.written) continue;
      item.node.nodeValue = item.original;
    }
    for (const item of touchedAttr) {
      if (item.written !== null && item.el.getAttribute(item.attr) !== item.written) continue;
      item.el.setAttribute(item.attr, item.original);
    }
    touchedText = [];
    touchedAttr = [];
  }

  function applyLang(lang, persist) {
    restore();
    document.documentElement.lang = lang === "zh" ? "zh-CN" : lang === "en" ? "en" : lang;
    document.documentElement.dir = lang === "ar" || lang === "ur" ? "rtl" : "ltr";
    if (lang !== "zh") walk(document.body, lang);
    if (!persist) return;
    try {
      localStorage.setItem(KEY, lang);
      localStorage.setItem(KEY + ".pick", "1");
    } catch (_) {}
  }

  function detect() {
    // 跟软件同一条规则：没亲手选过语言，就不要按浏览器语言翻半页。
    try {
      if (localStorage.getItem(KEY + ".pick") === "1") {
        const saved = localStorage.getItem(KEY);
        if (saved) return saved;
      }
    } catch (_) {}
    return "zh";
  }

  const select = document.getElementById("lang-select");
  const initial = detect();
  if (select) {
    select.value = initial;
    select.addEventListener("change", () => applyLang(select.value, true));
  }
  applyLang(initial, false);
})();
