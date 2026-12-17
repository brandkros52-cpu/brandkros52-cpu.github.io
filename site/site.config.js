/** 站点配置：**换域名只改这一个文件。**
 *
 *  为什么单独一个文件：域名、备案号这类东西散落在 HTML、JS、部署脚本里，
 *  换一次要改五六处，改漏一处就是"canonical 指着旧域名"这种没人看得见、
 *  但会让搜索引擎把权重记到错地方的事。
 *
 *  用法：
 *  1. 域名解析好、证书签发之后，把 `domain` 填成 `aurora-exchange.com`；
 *  2. 备案下来之后，把 `icp` 填成备案号，页脚会自动多出一行；
 *  3. `node scripts/gen_sitemap.mjs` 生成 sitemap.xml（需要正式域名）。
 */
export const SITE = {
  /** 正式域名，不带协议。留空表示"跟随当前访问地址"。 */
  domain: 'brandkros52-cpu.github.io',
  /**
   * 唯一官网入口（绝对地址）。所有对外链接、二维码、canonical 都指向这里。
   * 不要改成临时隧道域名；页面正文内容与此无关。
   */
  siteUrl: 'https://brandkros52-cpu.github.io/site/',
  /** 软件 / API 根（不含 /site）。 */
  appUrl: 'https://brandkros52-cpu.github.io',
  /** 备案号，例如 "京ICP备2026000000号-1"。留空则页脚不显示那一行。 */
  icp: '',
  /** 站点名，写进 og:site_name 与结构化数据。 */
  name: '极光交易所 Aurora Exchange',
};
