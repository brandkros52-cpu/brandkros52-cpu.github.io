/** 作品集中英切换。
 *
 *  做法：**按渲染出来的中文原文查表**，而不是给每个元素加 key。
 *  这个页面是纯静态的，文案不会再变；用 DOM 文本节点替换可以
 *  一次覆盖标题、段落、按钮、表格，不必给 100 多个元素各加一个属性。
 *
 *  两个例外：
 *   - 标题里带渐变 span 的，用 data-en-html 整段替换（保留渐变结构）；
 *   - 动态生成的文案（撮合演示结果）在 interactions.js 里按当前语言取。
 */
const STORAGE_KEY = 'aurora.site.lang'

/** 中文原文 → 英文。键是**空白折叠后**的文本（多行段落按一个空格算）。 */
const EN = {
  // 导航与按钮
  '区别': 'Why us',
  '试撮合': 'Try it',
  '功能': 'Features',
  '量化': 'Quant',
  '关于': 'About',
  '下载': 'Download',
  '在线体验': 'Open the app',
  '在线体验 →': 'Open the app →',
  '下载安装': 'Download',
  '下载 APK': 'Download APK',
  '重置': 'Reset',
  '发送': 'Send',

  // 首屏
  '模拟交易 · 量化研究 · AI 助手': 'Simulated trading · Quant research · AI assistant',
  '市价单要一档一档吃掉盘口，涨停封板就是买不进，A 股该 T+1 就 T+1。 行情、规则、费用、复盘，全部按真实交易的样子来。':
    'Market orders sweep the book level by level. No buying at limit-up. T+1 when it applies. Quotes, rules, fees and reviews — all built the way real trading works.',
  '免注册即可体验 · 三端数据同步 · 不产生任何真实交易':
    'No sign-up needed · Synced across three platforms · No real money involved',
  '正在连接行情…': 'Connecting to quotes…',
  '市场覆盖': 'Markets',
  '沪深 · 港股 · 美股': 'A-shares · HK · US',
  '行情延迟': 'Quote delay',
  '公开数据源': 'Public data feed',
  '档逐档撮合': 'Book levels',
  '不是一口价成交': 'Not a single fill price',

  // 终端预览
  'AURORA EXCHANGE · 终端预览': 'AURORA EXCHANGE · TERMINAL PREVIEW',
  '行情': 'Markets',
  '自选': 'Watchlist',
  '板块': 'Sectors',
  '交易': 'Trade',
  '示例标的': 'Demo stock',
  '今开 12.70': 'Open 12.70',
  '最高 13.90': 'High 13.90',
  '最低 12.62': 'Low 12.62',
  '昨收 12.62': 'Prev 12.62',
  '分时': 'Intraday',
  '五日': '5-day',
  '15分': '15m',
  '60分': '60m',
  '日K': '1D',
  '周K': '1W',
  '月K': '1M',
  '持仓': 'Positions',
  '示例A': 'Demo A',
  '示例B': 'Demo B',
  '可用': 'Cash',
  '“茅台现在走势怎么样？”': '“How is Moutai trading?”',
  '站在 MA20 上方，RSI 65…': 'Above MA20, RSI 65…',

  // 区别
  '大多数模拟盘，只做了“能下单”': 'Most simulators stop at “you can place an order”',
  '点一下、按最新价立刻满仓成交——这样的模拟盘练不出任何手感。 极光把下单之后真正会发生的事，一件一件做了出来。':
    'One click, filled instantly at the last price — that teaches you nothing. Aurora builds the part that happens after you click.',
  '普通模拟盘': 'Typical simulator',
  '极光交易所': 'Aurora Exchange',
  '成交方式': 'Fill model',
  '点一下就按最新价全部成交': 'One click, filled at the latest price',
  '市价单逐档吃盘口，深度不够就分批；涨停封板买不进':
    'Market orders sweep the book level by level; partial fills when depth runs out; no buying at limit-up',
  '交易规则': 'Trading rules',
  '只扣一笔手续费': 'A single commission fee',
  'T+1、涨跌停、价格笼子、印花税、过户费、最低佣金，一项不少':
    'T+1, price limits, price cage, stamp tax, transfer fee and minimum commission',
  '复盘口径': 'Review',
  '只有一个总盈亏数字': 'One total P&L number',
  '对标指数、收益贡献、已清仓 / 做 T、最大回撤、自定义区间':
    'Benchmark index, contribution by symbol, closed / T-trade P&L, max drawdown, custom ranges',
  'AI 助手': 'AI assistant',
  '只会聊天，答完还得自己翻图': 'Chats with you, then you go find the chart yourself',
  '读懂当前图表数据，答案配图；下单只准备，最后一步由你确认':
    'Reads the live chart data, answers with a chart, prepares orders — you confirm the last step',
  '在线': 'Online',
  '茅台现在走势怎么样？': 'How is Moutai trading?',
  '站在 MA20 上方，RSI 65.4 偏强；近 5 日 +4.47%，近 20 日 +4.22%， 现价处于 20 日区间 86% 位置。下面这张图更直观：':
    'Above MA20 with RSI 65.4. +4.47% over 5 days and +4.22% over 20 days, sitting at the 86th percentile of its 20-day range. Here is the chart:',
  '和 AuraX 说点什么…': 'Say something to AuraX…',

  // 撮合演示
  '点一下，看市价单怎么吃掉五档': 'Click once — watch a market order eat five levels',
  '这是软件里真实使用的撮合逻辑：从卖一往上逐档吃，成交价是各档的加权均价。 深度不够的部分，剩下的会挂在盘上等下一轮。':
    'This is the matching logic the app really uses: sweep upward from the best ask; the fill price is the weighted average of every level taken. Whatever depth cannot cover stays on the book.',
  '卖盘': 'Asks',
  '价格': 'Price',
  '数量（股）': 'Size (shares)',
  '卖五': 'Ask 5',
  '卖四': 'Ask 4',
  '卖三': 'Ask 3',
  '卖二': 'Ask 2',
  '卖一': 'Ask 1',
  '最新价': 'Last',
  '买一': 'Bid 1',
  '买二': 'Bid 2',
  '市价买入': 'Market buy',
  '股': 'shares',
  '按当前盘口，会依次吃掉卖一 1200 股、卖二 800 股。':
    'Against this book it will take 1,200 shares at ask 1 and 800 at ask 2.',
  '执行市价买入': 'Execute market buy',
  '点上面的按钮，看看成交价是怎么算出来的':
    'Hit the button above and see how the fill price is calculated',
  '成交数量': 'Filled quantity',
  '成交均价': 'Average price',
  '吃穿档位': 'Levels swept',
  '手续费（佣金 + 过户费）': 'Fees (commission + transfer)',

  // 功能
  '一个终端，八种武器': 'One terminal, eight weapons',
  '从盯盘到研究，从下单到复盘，模块之间共享同一份行情和同一个账户。':
    'From watching the tape to reviewing your trades — every module shares the same quotes and the same account.',
  '多市场行情': 'Multi-market quotes',
  'A股、港股、美股、可转债统一口径。指数条、涨跌幅榜、换手率榜、板块与资金流向，一屏切换。':
    'A-shares, Hong Kong, US and convertible bonds in one frame. Indices, gainers, turnover, sectors and money flow, one screen away.',
  '专业图表': 'Pro charts',
  '分时、五日、1/5/15/30/60/120 分钟、日/周/月 K，支持多图布局与全屏，图表数据与盘口同源。':
    'Intraday, 5-day, 1/5/15/30/60/120-minute, daily, weekly and monthly charts, with multi-chart layouts and fullscreen. Same data source as the order book.',
  '量化研究': 'Quant research',
  '通用回测引擎、参数寻优与样本外验证，市场脉搏、因子体检、动量轮动，结论都落在可复现的数据上。':
    'A general backtest engine, parameter search and out-of-sample checks; market pulse, factor health and momentum rotation — every conclusion reproducible.',
  '模拟撮合交易': 'Simulated matching',
  '限价/市价、逐档吃单、排队模型、涨跌停与价格笼子、A股 T+1，手续费与印花税按真实口径计算。':
    'Limit and market orders, level-by-level fills, queue modelling, price limits and price cage, T+1 for A-shares, fees and stamp tax at real rates.',
  '账户表现': 'Account performance',
  '区间收益对标基准指数，收益贡献拆到标的，已清仓收益、做 T 收益、最大回撤与资产变动趋势。':
    'Period returns against a benchmark, contribution by symbol, closed and T-trade P&L, max drawdown and equity trend.',
  'AuraX AI 助手': 'AuraX AI assistant',
  '读懂当前页面和图表数据，用一句话打开页面、切周期、查持仓；走势类回答直接配一张图。':
    'Understands the page and chart data. Open pages, switch periods or check positions with one sentence; trend answers come with a chart.',
  '交易工具': 'Trading tools',
  '条件单、网格交易、选股器、涨停复盘，把重复动作交给规则，成交仍然走同一套撮合引擎。':
    'Conditional orders, grid trading, screeners and limit-up review. Automate the repetition; fills still go through the same engine.',
  '社区与知识': 'Community & knowledge',
  '花园社区、收益率排行榜、交易员大赛、金融知识库与资讯流，研究与交流放在同一个地方。':
    'Garden community, return leaderboard, trader contests, a finance library and news — research and discussion in one place.',

  // 量化
  '先验证，再相信': 'Verify first, then trust',
  '回测不是画一条漂亮的曲线。每一组参数都在同一段行情上跑完整撮合， 给出收益率、最大回撤、胜率、夏普，再把最优参数丢到样本外区间复核一遍 —— 过拟合的结果在这一步会现出原形。':
    'A backtest is not a pretty curve. Every parameter set runs through the full matching engine on the same data, reports return, drawdown, win rate and Sharpe, then the winner is re-checked out of sample — that is where overfitting shows up.',
  '通用策略回测，逐笔撮合，费用与滑点照实扣': 'General strategy backtests with trade-by-trade fills, real fees and slippage',
  '参数网格寻优 + 样本外验证': 'Parameter grid search + out-of-sample validation',
  '因子体检与动量轮动，输出可解释的分组收益': 'Factor health checks and momentum rotation with explainable bucket returns',
  '回测净值': 'Backtest equity',
  '样本外区间': 'Out-of-sample',
  '年化': 'Annualized',
  '最大回撤': 'Max drawdown',
  '胜率': 'Win rate',
  '样本外': 'Out-of-sample',
  '示意图，数值为界面示例，不代表任何真实收益。':
    'Illustration only. Numbers are interface examples, not real returns.',

  // AuraX
  '它看得懂你在看的那张图': 'It understands the chart you are looking at',
  'AuraX 拿到的是当前页面的真实行情：现价、均线、RSI、近 5/20 日涨跌、 所处的区间位置。问它“现在走势怎么样”，它给结论、给数字，再画一张图放在回答下面。':
    'AuraX receives the live data of the page you are on: last price, moving averages, RSI, 5/20-day change and where price sits in its range. Ask “how is it trading”, and it answers with numbers and a chart underneath.',
  '自然语言直接操作：打开页面、切周期、切榜单、查持仓':
    'Drive the app in plain language: open pages, switch periods, change rankings, check positions',
  '下单只准备不提交，最后一步永远由你确认':
    'Orders are prepared, never submitted — the last step is always yours',
  '支持语音对话，识别到没回应会自动结束':
    'Voice conversation supported; it ends itself when nobody answers',
  '对话示意图。回答中的数字来自软件内的实时行情。':
    'Illustration. The numbers in the answer come from live quotes inside the app.',

  // 账户表现
  '赚了还是亏了，一眼看清': 'Profitable or not, in one glance',
  '收益率、收益额、总资产三种口径随时切换，区间、基准、回撤都能自己选。':
    'Switch between return %, P&L amount and total assets. Pick your own range, benchmark and drawdown view.',
  '区间收益': 'Period return',
  '对标基准': 'Benchmark',
  '上证指数 +1.08%': 'SSE Composite +1.08%',
  '跑赢 3.04%': 'Beat by 3.04%',
  '区间极值可查': 'Range extremes available',
  '资产变动趋势': 'Equity trend',
  '日 / 月 / 年 / 阶段': 'Daily / Monthly / Yearly / Stage',

  // 三步上手
  '三步，今晚就能上手': 'Three steps and you are trading tonight',
  '不用开户、不用入金、不用装环境。打开就有 100 万模拟资金。':
    'No account opening, no deposit, no setup. One million in simulated capital the moment you open it.',
  '打开就能用': 'Open and go',
  '网页版免安装，游客模式点一下即进；想留数据再用邮箱或手机号注册。':
    'The web version needs no install — enter as a guest in one click. Register later to keep your data.',
  '看一只票，下一单': 'Pick a stock, place an order',
  '选一只熟悉的股票，看分时和五档，用市价或限价试一笔——成交过程和你看到的一致。':
    'Pick a stock you know, watch the intraday chart and the order book, then try a market or limit order — fills happen exactly as shown.',
  '复盘，再改进': 'Review, then improve',
  '第二天打开「账户表现」，对着指数看自己赚在哪、亏在哪，再让 AuraX 帮你把图讲一遍。':
    'Open Account performance the next day, compare against the index, and let AuraX walk you through the chart.',

  // 下载
  '选一个终端开始': 'Pick a terminal',
  '三个端同一份账户、同一套行情。网页版无需安装，手机上扫码即可装 Android 版。':
    'Same account, same quotes on all three platforms. The web version needs no install; scan the code on your phone to get the Android build.',
  'Windows 客户端': 'Windows client',
  'Windows 10/11 · 64 位 · NSIS 安装包': 'Windows 10/11 · 64-bit · NSIS installer',
  '扫码下载': 'Scan to download',
  'Android 客户端': 'Android client',
  'Android 8.0+ · APK · 约 4 MB': 'Android 8.0+ · APK · about 4 MB',
  '网页版': 'Web app',
  '打开即用，无需安装，数据与客户端一致': 'Opens instantly, no install, same data as the clients',
  '扫码打开': 'Scan to open',
  '安装包均来自本站官方下载地址；Android 安装时如提示“未知来源”，请在系统设置中允许本次安装。':
    'Installers come from this site only. On Android, allow “unknown sources” for this install if prompted.',

  // 关于
  '02 年独立开发者 · 金融爱好者': 'Independent developer, born 2002 · Markets enthusiast',
  '写代码和看行情，对我来说是同一件事的两面：都是在不确定里找规律。 市面上的模拟盘大多停在“能下单”，我想做的是“下单之后发生的事都跟真的一样”—— 所以有了逐档撮合、真实规则、可验证的复盘，和一个真正看得懂图表的 AI。':
    'Writing code and reading markets are two sides of the same thing for me: finding patterns in uncertainty. Most simulators stop at “you can place an order”. I wanted everything after the click to feel real — hence level-by-level matching, real rules, verifiable reviews, and an AI that actually understands charts.',
  '从后端撮合引擎到三端界面，从行情降级到证书部署，这套东西是我一个人写完的。 它还在持续更新，欢迎你提意见。':
    'From the matching engine to three clients, from quote fallbacks to certificate deployment — I built all of it alone. It is still evolving, and feedback is welcome.',
  '全栈开发': 'Full-stack',
  '交易规则': 'Market rules',
  '产品设计': 'Product design',

  // 版权
  '关于版权与使用许可': 'Copyright and licence',
  '本软件（极光交易所 Aurora Exchange）及其界面设计、交互逻辑、文档与作品集页面， 均由作者独立开发完成，受《中华人民共和国著作权法》《计算机软件保护条例》及 相关国际公约保护。':
    'This software (Aurora Exchange), including its interface design, interaction logic, documentation and this portfolio page, was independently developed by the author and is protected by the Copyright Law of the PRC, the Regulations on Computer Software Protection and applicable international conventions.',
  '版权所有 © 2026 极光交易所，保留所有权利。':
    'Copyright © 2026 Aurora Exchange. All rights reserved.',
  '未经书面许可，不得复制、修改、分发、出租、反向工程或用于商业用途':
    'No copying, modification, distribution, rental, reverse engineering or commercial use without written permission',
  '不得移除或隐藏界面、文档中的版权标识与水印':
    'Do not remove or hide copyright notices or watermarks in the interface or documentation',
  '已就本软件提交计算机软件著作权登记，具体以登记证书为准':
    'Software copyright registration has been filed; the registration certificate prevails',
  '如需授权合作，请通过软件内「我的 → 设置」联系作者':
    'For licensing, contact the author through “Profile → Settings” inside the app',
  '© 2026 极光交易所 Aurora Exchange · 本页面仅展示产品信息，不包含任何源代码。':
    '© 2026 Aurora Exchange · This page only presents product information and contains no source code.',

  // 结尾与页脚
  '30 秒后，你已经在交易了': 'In 30 seconds, you are already trading',
  '免注册试玩 · 数据实时 · 随时带上自己的一百万':
    'No sign-up · Live data · A cool million to start',
  '模拟交易平台，不产生真实交易；行情来自公开数据接口，延迟约 3 秒。':
    'A simulated trading platform. No real orders; quotes come from public APIs with about a 3-second delay.',
  'Made by Henry · © 2026 极光交易所 · 保留所有权利':
    'Made by Henry · © 2026 Aurora Exchange · All rights reserved',

  // 无障碍标签
  '切换语言 / Switch language': 'Switch language',
  '实时指数': 'Live indices',
  '界面预览': 'Interface preview',
  '五档盘口示例': 'Five-level order book demo',
}


// 新版作品集（编辑排版）新增的文案。与上面那张表合并，避免把大对象重写一遍。
Object.assign(EN, {
  '进入交易所': 'Open the exchange',
  '下载客户端': 'Download',
  '端同步': 'platforms',
  '量化策略': 'strategies',
  '含配对套利与 CTA': 'incl. pairs & CTA',
  '市价单逐档吃掉盘口，涨停封板就是买不进， A 股该 T+1 就 T+1。 行情、规则、费用、复盘，全部按真实交易的样子来。':
    'Market orders sweep the book level by level. No buying at limit-up. T+1 when it applies. Quotes, rules, fees and reviews — built the way real trading works.',
  '大多数模拟盘，只做到"能下单"': 'Most simulators stop at “you can place an order”',
  '这是软件里真实使用的撮合逻辑：从卖一往上逐档吃，成交价是各档的加权均价。':
    'This is the matching logic the app really uses: sweep upward from the best ask; the fill price is the weighted average of every level taken.',
  '八种策略，都能真跑': 'Eight strategies, all runnable',
  '回测不是画一条漂亮的曲线。每组参数都在同一段行情上跑完整撮合， 给出收益、回撤、胜率、夏普，再丢到样本外复核一遍。':
    'A backtest is not a pretty curve. Every parameter set runs through the full matching engine on the same data, reports return, drawdown, win rate and Sharpe, then the winner is re-checked out of sample.',
  '趋势跟踪': 'Trend following',
  '多因子择时': 'Multi-factor timing',
  '均值回归': 'Mean reversion',
  '配对套利': 'Pairs arbitrage',
  '高频（分钟级）': 'HFT (minute)',
  '事件驱动': 'Event driven',
  'CTA 管理期货': 'CTA managed futures',
  '双均线动量': 'MA cross momentum',
  '另有横截面「多因子选股」与两腿「配对套利」，都在量化终端里。':
    'Cross-sectional factor screening and two-leg pairs arbitrage live in the quant terminal too.',
  '今天大盘怎么样？': 'How is the market today?',
  '茅台现在走势怎么样？': 'How is Moutai trading?',
  '帮我买入茅台 100 股': 'Buy 100 shares of Moutai',
  '打开四宫格': 'Switch to a four-pane layout',
  '下单只准备不提交，最后一步永远由你确认。':
    'Orders are prepared, never submitted — the last step is always yours.',
  'Windows 10/11 · 64 位 · 106 MB': 'Windows 10/11 · 64-bit · 106 MB',
  'Android 8.0+ · APK · 3.7 MB': 'Android 8.0+ · APK · 3.7 MB',
  '选一个终端': 'Pick a terminal',
  '安装包均来自本站官方下载地址；Android 安装时如提示"未知来源"，请在系统设置中允许本次安装。':
    'Installers come from this site only. On Android, allow “unknown sources” for this install if prompted.',
  '写代码和看行情，对我来说是同一件事的两面：都是在不确定里找规律。市面上的模拟盘大多停在"能下单"，我想做的是"下单之后发生的事都跟真的一样"。':
    'Writing code and reading markets are two sides of the same thing for me: finding patterns in uncertainty. Most simulators stop at “you can place an order”. I wanted everything after the click to feel real.',
  '从后端撮合引擎到三端界面，从行情降级到证书部署，这套东西是我一个人写完的。它还在持续更新，欢迎你提意见。':
    'From the matching engine to three clients, from quote fallbacks to certificate deployment — I built all of it alone. It keeps evolving, and feedback is welcome.',
  '本软件及其界面设计、交互逻辑、文档与作品集页面，均由作者独立开发完成，受《中华人民共和国著作权法》《计算机软件保护条例》保护。':
    'This software, including its interface design, interaction logic, documentation and this portfolio page, was independently developed by the author and is protected by the Copyright Law of the PRC and the Regulations on Computer Software Protection.',
  '未经书面许可，不得复制、修改、分发、反向工程或用于商业用途。':
    'No copying, modification, distribution, reverse engineering or commercial use without written permission.',
  '模拟交易 · 量化研究 · AI 助手': 'Simulated trading · Quant research · AI assistant',
})


// 多行段落：渲染后空白会被折叠成一个空格，键必须按折叠后的样子写。
Object.assign(EN, {
  '市价单逐档吃掉盘口，涨停封板就是买不进，A 股该 T+1 就 T+1。 行情、规则、费用、复盘，全部按真实交易的样子来。':
    'Market orders sweep the book level by level. No buying at limit-up. T+1 when it applies. Quotes, rules, fees and reviews — built the way real trading works.',
  'AuraX 拿到的是当前页面的真实行情：现价、均线、RSI、近 5/20 日涨跌、 所处的区间位置。问它"现在走势怎么样"，它给结论、给数字，再画一张图放在回答下面。':
    'AuraX receives the live data of the page you are on: last price, moving averages, RSI, 5/20-day change and where price sits in its range. Ask “how is it trading” and it answers with numbers, plus a chart underneath.',
})


Object.assign(EN, {
  '沪深 · 港股 · 美股 · 期货': 'A-shares · HK · US · Futures',
})


Object.assign(EN, {
  '规则': 'Rules',
  '撮合': 'Matching',
  '复盘': 'Review',
  '模拟交易 · 真实规则 · 实时行情': 'Simulated trading · Real rules · Live quotes',
  '五档逐笔吃、涨跌停封板、T+1、印花税——模拟盘里最贵的错误， 是让你以为下单只是点一下。这里每一条规则都真的在执行。':
    'Level-by-level fills, limit-up lockouts, T+1, stamp tax — the most expensive mistake a simulator can teach is that placing an order is just a click. Every rule here is enforced.',
  '名称 / 代码': 'Name / code',
  '最新': 'Last',
  '涨跌': 'Chg',
  'A 股 · 港股 · 美股': 'A-shares · HK · US',
  '每 4 秒刷新': 'Refreshes every 4s',
  '数据延迟约 3 秒': '~3s delay',
  '行情源暂时不可用，稍后自动重试': 'Quote feed unavailable — retrying shortly',
  '模拟盘和实盘，差在规则': 'A simulator and the real thing differ in the rules',
  '下面每一条都真的在执行，不是文案。练出来的手感，来自这些细则。':
    'Every line below is enforced, not copywriting. Instinct comes from these details.',
  '成交撮合': 'Matching',
  '市价单按卖一→卖五逐笔吃；盘口不够就分批，余量转限价挂单等下一轮':
    'Market orders sweep ask 1 → ask 5; partial fills when depth runs out, the rest queues as a limit order',
  'A 股': 'A-shares',
  'T+1；涨跌停 10% / 20% / 30%；连续竞价价格笼子 ±2%；封板排队不成交':
    'T+1; ±10% / 20% / 30% limits; ±2% continuous-auction price cage; no fills at a sealed limit',
  '交易费用': 'Fees',
  '佣金万 2.5（最低 5 元）、卖出印花税万 5、过户费万 0.1，逐笔扣':
    '0.025% commission (min ¥5), 0.05% stamp tax on sells, 0.001% transfer fee — charged per fill',
  '港股 / 美股': 'HK / US',
  'T+0、无涨跌停、1 股起；手续费与 A 股分开计算':
    'T+0, no price limits, 1-share lots; fees calculated separately from A-shares',
  '期货': 'Futures',
  '六大交易所行情（中金 / 上期 / 大商 / 郑商 / 能源 / 广期），暂不支持交易':
    'Quotes from six exchanges (CFFEX / SHFE / DCE / CZCE / INE / GFEX); trading not yet supported',
  '复盘口径': 'Review basis',
  '收益 = 总资产 − 净入金；与排行榜、账户表现同一分母，充值不算赚':
    'Return = assets − net deposits; same denominator as the leaderboard, deposits never count as profit',
  '一笔市价单，是这样成交的': 'How a market order actually fills',
  '从卖一往上逐档吃，成交价是各档的加权均价——不是最新价。':
    'It eats upward from ask 1; the fill price is the weighted average of every level taken — not the last price.',
  '赚没赚到，四个数说完': 'Four numbers tell the whole story',
  '区间收益、对标指数、最大回撤、收益贡献。总盈亏只有一个数字，说明不了任何问题。':
    'Period return, benchmark, max drawdown, contribution. One total P&L number explains nothing.',
  '上面是界面示例；登录后看到的是你自己账户的真实数字。口径与排行榜一致：收益 = 总资产 − 净入金。':
    'Sample figures above; what you see after signing in is your own account. Same basis as the leaderboard: return = assets − net deposits.',
})

Object.assign(EN, {
  "场景": "Scenarios",
  "一天": "A day",
  "五个你一定会遇到的场景": "Five situations you will actually hit",
  "这些不是\"功能\"，是实盘每天都会发生、而大多数模拟盘直接跳过的事。": "These are not features — they happen every day in live trading, and most simulators skip them.",
  "涨停封板，买不进": "Limit-up lockout — you cannot buy",
  "封板时卖盘整侧为空，市价买单不会按涨停价成交——它变成排队单，开板才有机会。": "When a limit is sealed, the ask side is empty. A market buy will not fill at the limit price — it queues and only fills if the board opens.",
  "大单吃穿五档": "A big order eats five levels",
  "2,000 股吃掉卖一、卖二两档，均价 13.828；余量以边价挂着，等下一轮再成交。": "2,000 shares sweep ask 1 and ask 2 at an average of 13.828; the rest queues at the edge price for the next round.",
  "T+1：今天买的卖不掉": "T+1: what you buy today cannot be sold",
  "当日买入计入 today_buy_qty，卖出时先扣掉这一块；挂着卖单也一样绕不过去。": "Today's buys are tracked separately and deducted from sellable quantity; pending sell orders cannot bypass it either.",
  "手续费吃掉短线利润": "Fees eat short-term profits",
  "佣金最低 5 元、卖出印花税万 5——来回一趟至少十几块，频繁进出的人最后都给券商打工。": "A ¥5 minimum commission and 0.05% stamp tax mean at least a dozen yuan per round trip — frequent traders end up working for the broker.",
  "复盘才发现，亏的都来自同一只票": "Only the review shows every loss came from one stock",
  "收益贡献按标的拆开、对标指数、最大回撤——只看总盈亏永远发现不了这件事。": "Contribution by symbol, benchmark, max drawdown — a single P&L number can never reveal it.",
  "一份账户，看六个市场": "One account, six markets",
  "数据来自公开行情接口，A 股全量、港美主要标的、期货六大交易所。": "Public quote APIs: the full A-share market, major HK/US names, and six futures exchanges.",
  "市场": "Market",
  "覆盖": "Coverage",
  "交易": "Trading",
  "沪深京全量": "All listed",
  "全量": "All listed",
  "三大交易所": "Three exchanges",
  "六大交易所": "Six exchanges",
  "可交易": "Tradable",
  "仅行情": "Quotes only",
  "T+1、涨跌停、价格笼子": "T+1, price limits, price cage",
  "T+0、1 股起": "T+0, 1-share lots",
  "T+0、与 A 股同一撮合引擎": "T+0, same matching engine",
  "与 A 股同规则": "Same rules as A-shares",
  "合约乘数与保证金暂不模拟": "Contract multipliers and margin not modelled yet",
  "ETF / 场内基金": "ETF / on-exchange funds",
  "双均线": "MA cross",
  "快线上穿慢线持有，下穿离场。最小白，也最容易过拟合。": "Hold while the fast MA is above the slow one. Simplest to learn, easiest to overfit.",
  "动量": "Momentum",
  "过去 N 日涨幅超过阈值才持有，趋势市的入门版本。": "Hold only when the N-day return clears a threshold — the entry-level trend strategy.",
  "均值回归": "Mean reversion",
  "跌破布林下轨买入，回到中轨卖出。震荡市有效，单边市会挨打。": "Buy below the lower Bollinger band, sell at the middle. Works in ranges, suffers in trends.",
  "趋势跟踪": "Trend following",
  "突破 N 日高点进场，跌破短周期低点或触发 ATR 止损离场。": "Enter on an N-day high breakout; exit on a short-period low or an ATR trailing stop.",
  "多因子择时": "Multi-factor timing",
  "动量、低波动、量能、趋势四项加权打分，超过阈值才持仓。": "A weighted score of momentum, low volatility, volume and trend; hold only above the threshold.",
  "事件驱动": "Event driven",
  "放量且突破前高视为一次事件，持有固定根数后离场。": "A volume surge through the prior high counts as an event; exit after a fixed number of bars.",
  "高频（分钟级）": "HFT (minute bars)",
  "分钟线抢反弹。手续费会吃掉大部分利润——这正是它存在的意义。": "Minute-bar dip buying. Fees eat most of the profit — which is exactly the point.",
  "CTA 管理期货": "CTA managed futures",
  "双均线定方向 + ATR 追踪止损，用来跑期货趋势。": "Moving averages set direction, ATR sets the trailing stop — built for futures trends.",
  "回测页会给出总收益、年化、基准、最大回撤、夏普、索提诺、卡玛、胜率、盈亏比和逐笔成交。下面是茅台日线上的双均线结果——亏的，也照实显示。": "The backtest reports total return, annualised, benchmark, max drawdown, Sharpe, Sortino, Calmar, win rate, profit factor and every fill. Below: MA cross on Moutai daily bars — losses included.",
  "参数寻优": "Parameter search",
  "样本外验证": "Out-of-sample",
  "费用与滑点": "Fees & slippage",
  "逐笔成交": "Per-fill log",
  "一个交易日，软件在做什么": "What the app does during a trading day",
  "时间轴按 A 股交易时段走，夜盘和美股另算。": "Timeline follows A-share sessions; night futures and US hours sit outside it.",
  "集合竞价开始": "Call auction opens",
  "可以挂单；09:20–09:25 之间不可撤单。": "Orders accepted; no cancels between 09:20 and 09:25.",
  "开盘价确定": "Opening price set",
  "竞价里的委托按开盘价撮合，限价单按穿价规则成交。": "Auction orders fill at the open; limit orders fill when the price crosses.",
  "连续竞价": "Continuous trading",
  "五档逐笔撮合、价格笼子生效、排队模型开始吃成交量。": "Level-by-level matching, price cage enforced, the queue model starts consuming volume.",
  "午间休市": "Midday break",
  "行情停更，挂单保留；AuraX 仍可查询与复盘。": "Quotes pause, orders stay; AuraX can still answer and review.",
  "下午开盘": "Afternoon open",
  "继续撮合，涨停封板的单子等开板。": "Matching resumes; sealed limit orders wait for the board to open.",
  "收盘集合竞价": "Closing auction",
  "不可撤单，委托统一按收盘价撮合。": "No cancels; orders match at the closing price.",
  "收盘": "Close",
  "行情定格，账户表现、收益贡献、回撤全部可查。": "Prices freeze; performance, contribution and drawdown are all available.",
  "夜盘与美股": "Night session & US market",
  "期货夜盘、美股开盘，同一份账户继续跑。": "Futures night session and the US open — the same account keeps running.",
  "界面实拍": "Real screens",
  "不是设计稿，是软件里直接截的。": "Not mockups — captured straight from the app.",
  "交易页 · 限价/市价、费用明细、实时资金": "Trade · limit/market, fee breakdown, live cash",
  "行情终端 · 榜单、分时、五档、持仓": "Terminal · rankings, intraday, order book, positions",
  "回测引擎 · 绩效指标与逐笔成交": "Backtest engine · metrics and every fill",
  "多因子选股 · 横截面打分": "Factor screening · cross-sectional scoring",
  "你可能想问的": "Questions you might have",
  "这是真钱吗？": "Is this real money?",
  "不是。注册即得 100 万模拟资金，不产生任何真实交易与资金往来；页面与软件里的所有收益都是模拟结果。": "No. You get ¥1,000,000 in simulated capital on sign-up; there are no real orders or transfers. Every number is simulated.",
  "行情从哪来？会不会是假数据？": "Where do the quotes come from? Is any of it fake?",
  "东方财富公开行情接口，延迟约 3 秒；美股/港股另接新浪、腾讯兜底。接口取不到时显示 --，不会编一个数字。": "Public Eastmoney APIs with about a 3-second delay; Sina and Tencent back up HK/US. When a feed is down we show --, never an invented number.",
  "期货能交易吗？": "Can I trade futures?",
  "暂不支持。六大交易所的行情与图表都能看，但期货有合约乘数和保证金，这套撮合引擎没有假装支持它。": "Not yet. Quotes and charts from six exchanges are available, but futures need contract multipliers and margin — this engine does not pretend to model them.",
  "为什么有时下单会提示\"不足一手\"？": "Why does an order sometimes say “below one lot”?",
  "A 股买入必须是 100 股的整数倍。按现价算不够一手时会直接告诉你需要多少钱，而不是让单子挂上去失败。": "A-share buys must be multiples of 100 shares. If your amount cannot cover one lot, the app tells you the minimum cost instead of failing silently.",
  "我的数据安全吗？": "Is my data safe?",
  "账户之间互相隔离，行情请求不携带个人信息；交易密码只存哈希。截图里的手机号是测试账号。": "Accounts are isolated, quote requests carry no personal data, and passwords are stored as hashes. The phone number in screenshots belongs to a test account."
})

Object.assign(EN, {
  "逐笔": "Tape",
  "排行": "Ranking",
  "逐笔成交，一笔一笔地走": "Tick by tick, one trade at a time",
  "下面是贵州茅台最近的真实逐笔，按原始节奏回放：买卖交替、大单出现，价格就是这样一笔一笔被推着走的。": "Below is Moutai's recent real tick data, replayed at its original pace: buys and sells alternate, blocks appear, and the price gets pushed one trade at a time.",
  "时间": "Time",
  "数量": "Size",
  "方向": "Side",
  "真实逐笔回放 · 约每 0.3 秒一笔 · 数据延迟约 3 秒": "Real ticks replayed · about one every 0.3s · ~3s feed delay",
  "正在取逐笔…": "Loading ticks…",
  "暂停": "Pause",
  "继续": "Resume",
  "逐笔数据暂时不可用，稍后自动重试": "Tick data unavailable — retrying shortly",
  "买": "B",
  "卖": "S",
  "把成绩摆出来，才谈得上进步": "Show the scoreboard, then talk about progress",
  "排行榜按「净入金收益率」排名：总资产减去净入金，再除以净入金。 充值不会被当成赚——想上榜，只能靠交易。前五名按周期结算，现金奖励在「我的奖励」里提交收款信息。": "The leaderboard ranks by return on net deposits: (assets − net deposits) ÷ net deposits. Deposits never count as profit — only trading gets you on the board. The top five settle each period; cash rewards are claimed under “My rewards”.",
  "净入金收益率": "Return on net deposits",
  "至少 5 笔成交": "At least 5 fills",
  "周期结算": "Period settlement",
  "交易员大赛": "Trader contest",
  "入围条件：净入金满 50 万、成交满 5 笔、账户开立满 7 天。": "Eligibility: ≥ ¥500k net deposits, at least 5 fills, account older than 7 days.",
  "最近在改什么": "What changed recently",
  "这个软件还在每天更新。下面是最近几天的真实改动。": "The app ships every day. These are the real changes from the last few days.",
  "八种策略、多因子选股、配对套利": "Eight strategies, factor screening, pairs arbitrage",
  "回测引擎补齐趋势跟踪、事件驱动、高频与 CTA；新增横截面选股和两腿套利。": "Added trend following, event driven, HFT and CTA to the engine; new cross-sectional screening and two-leg arbitrage.",
  "AI 自动化修复": "AI automation fixes",
  "不再被带去下单页；金额不足一手直接给结论；执行结果改成「切换到四宫格」这类人话。": "No more being yanked to the order page; below-one-lot amounts get a direct answer; action feedback now reads like “switched to four-pane layout”.",
  "期货行情接入": "Futures quotes",
  "六大交易所行情、日 K、分时、搜索；交易端明确拦截，不假装支持。": "Quotes, daily bars, intraday and search across six exchanges; trading is blocked with a clear message.",
  "中英双语完整切换": "Full Chinese/English switching",
  "软件与作品集同步支持，数字格式随语言切换。": "App and portfolio both support it, with number formats following the language.",
  "账户表现上线": "Account performance",
  "区间收益、对标指数、收益贡献、做 T 与最大回撤。": "Period returns, benchmark, contribution, T-trades and max drawdown."
})

const touched = []
const touchedAttrs = []
// 节点 → 记录。**必须能拿到"我们写进去的是什么"**：切回中文时只有 DOM 里
// 仍然是我们写的那段才还原；页面自己更新过（撮合演示、行情条）就说明它已经
// 按当前语言重画了，这时候覆盖回去才会造成中英混杂。
let seenText = new WeakSet()
let entryOf = new WeakMap()
let attrEntryOf = new WeakMap()

let lang = 'zh'

const toggle = document.getElementById('lang-toggle')

/** 带变量的短句：撮合演示的结果、数量单位这类，用规则补。 */
const RULES = [
  [/^([\d,]+) 股$/, '$1 shares'],
  [/^(\d+) 档$/, '$1 levels'],
  [/^([\d.]+) 元$/, '¥$1'],
]

function translateValue(text) {
  const key = normalize(text)
  if (!key) return null
  const exact = EN[key]
  if (exact) return exact
  for (const [pattern, replacement] of RULES) {
    if (pattern.test(key)) return key.replace(pattern, replacement)
  }
  return null
}

function normalize(text) {
  return text.trim().replace(/\s+/g, ' ')
}

function translateTextNode(node) {
  const raw = node.nodeValue
  if (!raw || !/[一-龥]/.test(raw)) return
  const hit = translateValue(raw)
  if (!hit) return
  if (!seenText.has(node)) {
    seenText.add(node)
    const entry = { node, original: raw, written: null }
    entryOf.set(node, entry)
    touched.push(entry)
  }
  // 保留节点原本的缩进/换行（首尾空白），只换中间的文字
  const start = raw.indexOf(raw.trim())
  const end = start + raw.trim().length
  const next = raw.slice(0, start) + hit + raw.slice(end)
  const entry = entryOf.get(node)
  if (entry) entry.written = next
  node.nodeValue = next
}

function translateAttributes(el) {
  for (const attr of ['placeholder', 'title', 'aria-label']) {
    const value = el.getAttribute(attr)
    if (!value) continue
    const hit = translateValue(value)
    if (!hit) continue
    let marked = attrEntryOf.get(el)
    if (!marked) {
      marked = new Map()
      attrEntryOf.set(el, marked)
    }
    if (!marked.has(attr)) {
      const entry = { el, attr, original: value, written: null }
      marked.set(attr, entry)
      touchedAttrs.push(entry)
    }
    const entry = marked.get(attr)
    if (entry) entry.written = hit
    el.setAttribute(attr, hit)
  }
}

function applyEnglish() {
  // **整段替换排在最前面**：h1 里的「把规则 / 练成手感」既是 data-en-html 的
  // 原文，也在词典里各有一条。先走文本替换的话，等这里取 innerHTML 时它已经
  // 是英文了，"中文原文"就被记成英文——切回中文永远回不去。这个顺序不能动。
  document.querySelectorAll('[data-en-html]').forEach((el) => {
    const html = el.getAttribute('data-en-html')
    if (!html) return
    // 中文原文只记一次，挂在元素自己身上
    if (!el.dataset.zhHtml) el.dataset.zhHtml = el.innerHTML
    el.innerHTML = html
  })

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  let node = walker.nextNode()
  while (node) {
    translateTextNode(node)
    node = walker.nextNode()
  }

  document.querySelectorAll('[placeholder], [title], [aria-label]').forEach(translateAttributes)
  if (EN[document.title]) {
    if (!touchedAttrs.some((item) => item.el === document.documentElement && item.attr === 'title')) {
      touchedAttrs.push({
        el: document.documentElement,
        attr: 'title',
        original: document.title,
        written: null,
      })
    }
    document.title = EN[document.title]
  }
}

function restoreChinese() {
  for (const item of touched) {
    if (!item.node.isConnected) continue
    if (item.written === null || item.node.nodeValue !== item.written) continue
    item.node.nodeValue = item.original
  }
  for (const item of touchedAttrs) {
    if (item.written !== null && item.el.getAttribute(item.attr) !== item.written) continue
    if (item.attr === 'title' && item.el === document.documentElement) {
      document.title = item.original
    } else {
      item.el.setAttribute(item.attr, item.original)
    }
  }
  document.querySelectorAll('[data-en-html]').forEach((el) => {
    if (el.dataset.zhHtml) el.innerHTML = el.dataset.zhHtml
  })
  touched.length = 0
  touchedAttrs.length = 0
  // **必须重置**：不重置的话第二次切英文时 seenText 里已经有这些节点，
  // 不会再记录一次「原文」，于是第二次切回中文时一条都还原不了——
  // 表现就是来回切几次之后页面半中半英。
  seenText = new WeakSet()
  entryOf = new WeakMap()
  attrEntryOf = new WeakMap()
}

function sync() {
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN'
  if (toggle) {
    toggle.textContent = lang === 'en' ? '中' : 'EN'
    toggle.setAttribute(
      'aria-label',
      lang === 'en' ? '切换到中文 / Switch to Chinese' : '切换语言 / Switch language',
    )
  }
}

function setLang(next) {
  if (next === lang) return
  lang = next
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    /* 隐私模式下写不了，本次会话内仍然生效 */
  }
  sync()
  if (lang === 'en') applyEnglish()
  else restoreChinese()
  // 通知交互层：撮合演示的结果是动态生成的，按旧语言留在页面上会中英混杂，
  // 直接重置，让用户在新语言下重新点一次。
  window.dispatchEvent(new CustomEvent('aurora:lang', { detail: lang }))
}

function detect() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'zh' || saved === 'en') return saved
  } catch {
    /* ignore */
  }
  return /^zh\b/i.test(navigator.language || '') ? 'zh' : 'en'
}

// 交易心理（08 PSYCHOLOGY）新增文案
Object.assign(EN, {
  '心理': 'Mind',
  '下单前，先过你这一关': 'Before the order, you get checked',
  '大多数软件只回答"买什么"，没人管你"什么状态在买"。极光把 MBTI 交易画像接进了下单流程：冲动加仓、报复性交易、单票过重的时候，红色警告先挡在买卖按钮前面。':
    'Most tools answer “what to buy”. None ask what state you are in while buying. Aurora wires an MBTI trading profile into the order flow: impulsive adds, revenge trades and oversized single positions hit a red warning before the buy button does.',
  '三要素基线：年龄 · 性别 · 职位': 'Baseline: age · gender · job',
  '27 题随机卷，每次卷面都不同': '27 random items, a different paper every time',
  '作答题速与一致性评分': 'Answer speed and consistency scoring',
  '交易员修炼：简单到地狱级': 'Trader drills: easy to hell',
  '测试结果会同步给 AuraX——它给建议之前，先点出你最容易犯的那个错。提醒只提示，不替你下单。':
    'Results sync to AuraX, which names your most likely mistake before it gives advice. Warnings advise — they never place the order for you.',
  '交易前提醒': 'Pre-trade check',
  '你现在不太适合下单': 'This is not a good moment to trade',
  '刚卖出又买入': 'Sold, and buying again',
  '你 4 分钟前刚卖出 贵州茅台，现在又要买。': 'You sold Moutai 4 minutes ago. Now you are buying again.',
  '这很像报复性交易：想把刚亏的赚回来。先离开屏幕 30 分钟，回来再决定。':
    'This looks like revenge trading — trying to win it straight back. Step away for 30 minutes, then decide.',
  '单票仓位过重': 'Single position too large',
  '买入后 贵州茅台 会占到你总资产的 68%。': 'After this fill, Moutai would be 68% of your total assets.',
  '单票超过 60% 时，一次判断错误就足以改写账户曲线。建议压到 40% 以内。':
    'Past 60% in one name, a single wrong call rewrites your whole equity curve. Keep it under 40%.',
  '取消下单': 'Cancel order',
  '我明白，继续': 'I understand, continue',
  '下单前真实弹出的提醒 · 可以在「交易心理」里关掉':
    'The real warning that appears before an order · can be turned off in Mind',
})

// 补齐扫描出来的缺译条目。**这些是页面上真实存在的文本节点**，
// 由 `node scripts/check-i18n.mjs` 从 DOM 里抽出来比对得到，不是凭印象补的。
Object.assign(EN, {
  '极光交易所 Aurora Exchange — 把规则 练成手感':
    'Aurora Exchange — turn rules into instinct',
  '把规则': 'Turn rules',
  '练成手感': 'into instinct',
  '这些不是"功能"，是实盘每天都会发生、而大多数模拟盘直接跳过的事。':
    'These are not “features”. They are the things that happen every real trading day and that most simulators skip.',
  '对标指数': 'Benchmark',
  '上证 +1.08%': 'SSE +1.08%',
  '收益贡献': 'Contribution',
  '贵州茅台': 'Kweichow Moutai',
  '港股': 'Hong Kong',
  '美股': 'US',
  '可转债': 'Convertible bonds',
  '回测不是画一条漂亮的曲线。每组参数都在同一段行情上跑完整撮合，给出收益、回撤、胜率、夏普，再丢到样本外复核一遍。':
    'A backtest is not a pretty curve. Every parameter set runs through the full matching engine on the same data, reports return, drawdown, win rate and Sharpe, then gets re-checked out of sample.',
  '回测引擎 · 双均线 · 茅台日线 · 2026-06 至 2026-10':
    'Backtest engine · MA cross · Moutai daily · 2026-06 to 2026-10',
  '多因子选股 · 实时行情字段做横截面打分':
    'Factor screen · cross-sectional scoring on live quote fields',
  'AuraX · 看懂当前页面，回答直接配图':
    'AuraX · reads the page you are on and answers with a chart',
  'AuraX 拿到的是当前页面的真实行情：现价、均线、RSI、近 5/20 日涨跌、所处的区间位置。问它"现在走势怎么样"，它给结论、给数字，再画一张图放在回答下面。':
    'AuraX receives the live data of the page you are on: last price, moving averages, RSI, 5/20-day change and where price sits in its range. Ask “how is it trading” and it answers with numbers, plus a chart underneath.',
  '下单只准备不提交，最后一步永远由你确认；它也能替你切页面、切周期、查持仓。':
    'Orders are prepared, never submitted — the last step is always yours. It can also switch pages, periods and check positions for you.',
  '排行榜 · 名次按净入金收益率，充值不算本事':
    'Leaderboard · ranked by return on net deposits — funding is not skill',
  '东方财富公开行情接口，延迟约 3 秒；美股/港股另接新浪、腾讯兜底。接口取不到时显示':
    'Eastmoney public quote APIs, about 3 seconds behind. HK/US fall back to Sina and Tencent. When a feed is unreachable it shows',
  '，不会编一个数字。': ' rather than inventing a number.',
  '为什么有时下单会提示"不足一手"？': 'Why does an order sometimes say “below one lot”?',
  '打开即用，数据与客户端一致': 'Open it and go — same data as the clients',
  '下载 Windows 安装包': 'Download Windows installer',
})

// --- 极光AI / 赛事 / 策略代码验证 ------------------------------------------
// 这一段是后加的：AI 改名（AuraX → 极光AI）、赛事上线、量化补了代码审核和
// 多腿对冲，页面上对应位置的文案全变了。原来的 AuraX 键已经匹配不到任何
// 文本节点（不再渲染），留着不影响，但别再加新的进去。
Object.assign(EN, {
  '极光AI': 'Aurora AI',
  '极光AI · 每一步执行都摊开给你看': 'Aurora AI · every step is shown as it runs',
  '它查完再回答，做之前先问你': 'It checks before answering, and asks before acting',
  '极光AI 不靠印象报数：要行情就调工具查行情，要账户就调工具查账户。查、算、下单的每一步都实时显示在对话里——你看到的是执行轨迹，不是一段听起来很懂的话。':
    'Aurora AI does not guess numbers. Need a quote — it calls the quote tool. Need your account — it calls the account tool. Every lookup, calculation and order is streamed into the conversation as it happens, so what you see is a trace of real work rather than a confident-sounding paragraph.',
  '按住说话': 'Hold to talk',
  '工具调用': 'Tool calling',
  '流式执行': 'Streamed execution',
  '下单需授权': 'Orders need approval',
  '持仓复盘': 'Position review',
  '压力测试': 'Stress test',
  '它握着六个工具：查行情、查账户、跑策略回测、读决策日志、记决策、模拟下单。只有下单会被拦下来等你点确认，其余随时可调；拿不到的数据它会说拿不到，不会编一个。':
    'Six tools: live quotes, account summary, strategy backtests, decision-journal reads, journal writes and simulated orders. Only the order is held for your confirmation — everything else runs freely. When a feed is unavailable it says so instead of inventing a number.',
  '测试结果会同步给 极光AI——它给建议之前，先点出你最容易犯的那个错。提醒只提示，不替你下单。':
    'Your result is shared with Aurora AI — before any advice, it names the mistake you are most likely to make. It warns; it never trades for you.',
  '行情停更，挂单保留；极光AI 仍可查询与复盘。':
    'Quotes pause and queued orders stay; Aurora AI can still answer and review.',
  '第二天打开「账户表现」，对着指数看自己赚在哪、亏在哪，再让 极光AI 帮你把图讲一遍。':
    'Next day, open Account performance, compare against the index, and let Aurora AI walk you through the chart.',

  // 量化：代码审核 / 多腿对冲
  '代码审核': 'Code audit',
  '多腿对冲': 'Multi-leg hedge',
  '也能直接写策略代码：先过静态审计——import、文件、网络、无限循环全部挡在门外——通过之后才进沙箱跑真实日线。跨资产下单支持多腿组合：任意一条腿失败，可以自动找替代标的、按比例缩量，或者把已经成交的全部平掉。':
    'You can also write the strategy yourself: it passes a static audit first — imports, files, network and unbounded loops are all rejected — and only then runs on real daily bars in the sandbox. Cross-asset orders can be built as multi-leg combinations: if any leg fails, the system finds a substitute, scales the size down proportionally, or flattens what already filled.',

  // 赛事
  '赛事': 'Contest',
  '本金越少，段位越高': 'Smaller capital, higher tier',
  '报名之后系统从主账户冻结一笔本金，划进一场完全独立的比赛账户——持仓、成交、名次都在里面算，和主账户互不影响。到点结算，本金连同盈亏一起还回去。':
    'After you sign up, the system freezes a slice of capital and moves it into a separate contest account. Positions, fills and ranking live entirely inside it, untouched by your main account. When the clock runs out, the capital is settled back together with its profit or loss.',
  '初级 · 5 万': 'Junior · 50k',
  '中级 · 2 万': 'Mid · 20k',
  '高级 · 8000': 'Senior · 8,000',
  '神级 · 5000': 'God tier · 5,000',
  '不限经验。练规则、练手速，5 万本金给足容错。':
    'No experience needed. Learn the rules and the rhythm with 50k of room to be wrong.',
  '至少 20 笔成交才够格。本金压到 2 万，看的是仓位控制。':
    'At least 20 fills to qualify. Capital drops to 20k — this one is about position sizing.',
  '至少 60 笔成交、胜率 40% 起。一次重手就出局。':
    'At least 60 fills and a 40% win rate. One oversized bet and you are out.',
  '至少 150 笔成交、胜率 50% 起。留给能稳定复现的人。':
    'At least 150 fills and a 50% win rate. Reserved for people who can repeat it.',
  '结算时还会过一遍行为审计：同一秒连续下单、临结算砸盘、单票仓位异常集中都会被标记。命中红线的不发奖，严重的冻结参赛资格——奖励只给真实赚到的钱。':
    'Settlement also runs a behaviour audit: same-second order bursts, dumping into the close and outsized single-name concentration all get flagged. Anything past the line gets no payout, and serious cases lose contest eligibility — rewards only go to money that was actually earned.',

  // 极光AI 执行轨迹示意
  '正在执行你的问题': 'Running your request',
  '查询行情': 'Live quote',
  '查询账户': 'Account summary',
  '策略回测': 'Strategy backtest',
  '执行下单': 'Place order',
  '等待你授权': 'Waiting for approval',
  '可用 1,000,000.00': 'Cash 1,000,000.00',
  '250 根日线 · 双均线': '250 daily bars · MA cross',
  '只有下单会停下来等你点确认，其余工具随时可调。':
    'Only an order pauses for your confirmation; every other tool runs freely.',

  // 更新日志（2026-10-29）
  '极光AI 边做边说': 'Aurora AI narrates as it works',
  '执行过程走 WebSocket 实时推回界面，每一步都看得见；新增按住说话和服务端朗读，以及复盘 / 生成策略 / 压力测试三档模式。':
    'Execution now streams back over WebSocket so every step is visible as it happens, plus hold-to-talk, server-side speech, and three modes: review, strategy and stress test.',
  '赛事系统上线': 'Contests go live',
  '四级赛制，报名即冻结本金、划进独立比赛账户；到点结算归还，并跑一遍行为审计。':
    'Four tiers. Signing up freezes capital into a separate contest account, settles back when time is up, and a behaviour audit runs on the way out.',
  '策略代码审核与多腿对冲': 'Strategy code audit and multi-leg hedging',
  '自己写的策略先过静态审计再进沙箱回测；跨资产下单支持多腿组合，任意一腿失败可替代、缩量或全部平掉。':
    'Your own strategy passes a static audit before it runs in the sandbox, and cross-asset orders can be built as multi-leg combinations — if a leg fails, substitute, scale down, or flatten everything.',
})

// --- 训练定位改版（2026-10）-----------------------------------------------
// 首屏、痛点、三项能力、复盘样例、价格这几段是新一轮加的，文案全变过。
Object.assign(EN, {
  '为什么': 'Why',
  '能做什么': 'What we do',
  '复盘样例': 'Sample review',
  '界面': 'Screens',
  '价格': 'Pricing',
  '模拟交易 · 真实规则 · 每笔都有复盘':
    'Simulated trading · real rules · every trade reviewed',
  '在下真钱之前 先证明自己能稳定交易':
    'Prove it, before you put real money in',
  '极光提供接近实盘的模拟撮合、真实费用、个性化复盘报告和行为风险提醒， 帮你发现亏损习惯、验证策略，再进入市场。':
    'Aurora gives you near-live matching, real fees, a personal review report and behavioural risk alerts — so you can find your losing habits and test a strategy before you go to market.',
  '免费完成第一次交易训练': 'Do your first training run, free',
  '查看一份真实复盘报告': 'See a real review report',
  '模拟交易，不产生真实交易 · 行情来自公开接口，约延迟 3 秒 · 免注册即可体验':
    'Simulated trading, no real orders · public quote feeds, ~3s delay · no sign-up needed',
  '训练场景': 'Training drills',
  '每条规则都真跑一遍': 'every rule runs for real',
  '模拟盘最大的问题，是它太好赚了': 'The problem with paper trading: it is too easy',
  '大多数模拟盘不会让你撞墙：涨停也能买进、当天买当天卖、手续费象征性收一点。练三个月，练出来的是一套进实盘第一天就失效的手感。':
    'Most simulators never let you hit a wall — you can buy at limit-up, sell what you bought this morning, and fees are token. Three months of that trains an instinct that fails on day one of real money.',
  '规则是假的': 'The rules are fake',
  '不会封板、不扣印花税、T+0 随便做。你以为的「我能跑掉」，实盘里是卖不出去。':
    'No sealed limit-up, no stamp tax, trade the same day. The exit you think you have does not exist in the real market.',
  '没有复盘': 'No review',
  '只告诉你赚了多少，不告诉你为什么亏。同一个错误可以重复一百次，没人指出来。':
    'It tells you how much you made, never why you lost. The same mistake can repeat a hundred times with nobody pointing at it.',
  '练完就断': 'Training dead-ends',
  '练了半年，说不清自己到底进步在哪，也不知道下一步该练什么。':
    'Half a year in, you cannot say what improved or what to practise next.',
  '极光把这三件事倒过来做：规则按实盘执行，每笔交易给一份复盘，训练按错误类型排计划。这里衡量的是训练质量，不是明天的涨跌。':
    'Aurora inverts all three: rules run like the real market, every trade gets a review, and training follows your own error patterns. What is measured here is training quality, not tomorrow’s price.',
  '三件事，别的模拟盘不做': 'Three things other simulators do not do',
  '真实规则': 'Real rules',
  '五档逐档吃穿、涨停封板买不进、T+1 当日买入当日不可卖、佣金最低 5 元、卖出印花税 0.05%。这些不是文案，是引擎里真的在跑。':
    'Level-by-level order-book fills, no buying at sealed limit-up, T+1, a ¥5 minimum commission and 0.05% stamp tax on sells. Not copy — these run in the engine.',
  '个性复盘': 'Personal review',
  '每笔交易都能看到：触发了哪条规则、费用怎么算、错在哪、下一步改什么。数字来自成交流水，不是模型编的。':
    'Every trade shows which rule applied, how the fees were computed, where it went wrong and what to change. Numbers come from your fills, not from a model.',
  '行为纠偏': 'Behaviour correction',
  '追高、报复性交易、单票压 90% 仓位——下单前拦一次，比亏完再总结有用。':
    'Chasing, revenge trading, 90% in one name — a warning before the order beats a summary after the loss.',
  '一份复盘报告长什么样': 'What a review report looks like',
  '下面是训练里的一关：1000 元买进再卖出，一轮费用到底多少。报告由撮合与费用引擎生成，AI 只负责把它讲明白。':
    'One drill: buy and sell ¥1,000 worth, and see what a round trip actually costs. The report is produced by the matching and fee engine; the AI only explains it.',
  '这道错了': 'Missed it',
  '费用侵蚀：短线赚的那点，可能不够交手续费':
    'Fee erosion: the scalp may not cover the commission',
  '你做了什么': 'What you did',
  '你选了「约 5 元」': 'You picked “about ¥5”',
  '触发了哪条规则': 'Rule triggered',
  '佣金万 2.5 且最低 5 元（双向）+ 卖出印花税 0.05% + 过户费 0.001%（双向）':
    '0.025% commission with a ¥5 floor (both sides) + 0.05% stamp tax on sells + 0.001% transfer fee (both sides)',
  '引擎怎么算的': 'How the engine computed it',
  '买入：成交额 1000.00，佣金 5.00，过户费 0.01，合计 5.01':
    'Buy: ¥1,000.00 traded, ¥5.00 commission, ¥0.01 transfer fee — ¥5.01 total',
  '卖出：成交额 1000.00，佣金 5.00，印花税 0.50，过户费 0.01，合计 5.51':
    'Sell: ¥1,000.00 traded, ¥5.00 commission, ¥0.50 stamp tax, ¥0.01 transfer fee — ¥5.51 total',
  '一轮合计 10.52 元，占 1000 元本金的 1.05%':
    'Round trip: ¥10.52, which is 1.05% of the ¥1,000 position',
  '怎么改进': 'How to improve',
  '算一下这笔的目标收益能不能覆盖一轮费用。1000 元的仓位，费用就占了 1%；要赚 1% 以上才不亏。':
    'Check whether the target return covers a round trip. On a ¥1,000 position the fees already eat 1% — you need more than that just to break even.',
  '想看真的？上面那关免费，点「免费完成第一次交易训练」就能自己答一次。':
    'Want the real thing? That drill is free — hit “Do your first training run, free”.',
  '三分钟，走完一次完整训练': 'Three minutes, one full training run',
  '选一个场景': 'Pick a drill',
  '五个场景对应五种实盘会咬人的情况：T+1、涨停封板、五档吃穿、费用侵蚀、仓位过度集中。前两关免费。':
    'Five drills for five things the real market bites with: T+1, sealed limit-up, book-walking, fee erosion and over-concentration. The first two are free.',
  '答一道题，两分钟': 'One question, two minutes',
  '不是背规则。你会被问到"这一单实际会发生什么"，答完由撮合与费用引擎当场算给你看。':
    'Not rule recitation. You are asked what would actually happen to this order, and the matching and fee engine works it out in front of you.',
  '拿到你的第一份复盘': 'Get your first review',
  '报告写清楚：你做了什么、触发了哪条规则、数字怎么算的、错在哪、下一步改什么。':
    'The report says what you did, which rule applied, how the numbers were computed, what went wrong and what to change.',
  '注册保存报告': 'Sign up to keep it',
  '游客也能完整走完。想留下记录再注册——引导发生在你看到价值之后，不是进门就弹。':
    'Guests can finish the whole run. The sign-up prompt comes after you have seen the value, not at the door.',
  '领走七天计划': 'Take the seven-day plan',
  '按你的错误类型排任务，跳过不扣分。第二天回来接着练就行。':
    'Tasks ordered by your own mistakes. Skipping costs you nothing — come back tomorrow and continue.',
  '先说清楚收费边界': 'The pricing, up front',
  '免费版能完整走完一次训练和复盘，不需要付钱。下面是全部价格，不用登录才能看。':
    'The free tier completes a full training run and review without paying. This is the entire price list — no login required to see it.',
  '免费版': 'Free',
  '永久免费': 'free forever',
  '训练 Pro': 'Training Pro',
  '量化版': 'Quant',
  '包含训练 Pro 全部权益': 'Everything in Training Pro',
  '未配置支付商户时，订阅页会明确标注「演示支付，不会产生真实扣款」。模拟资金不再是卖点，训练和复盘才是。':
    'When no payment merchant is configured, the subscription page says plainly “demo payment, no real charge”. Simulated capital is no longer the pitch — training and review are.',
  '技术细节与更新日志': 'Technical details and changelog',
  '撮合规则、量化引擎、AI 工具、赛事机制——想深挖的展开看。':
    'Matching rules, the quant engine, AI tools, contest mechanics — expand if you want the depth.',
  '展开：规则、量化、AI、赛事与更新日志':
    'Expand: rules, quant, AI, contests and changelog',
})

toggle?.addEventListener('click', () => setLang(lang === 'en' ? 'zh' : 'en'))

lang = detect()
sync()
if (lang === 'en') applyEnglish()

// 给 interactions.js 用：演示结果里的文案要跟着语言走
export function siteLang() {
  return lang
}
