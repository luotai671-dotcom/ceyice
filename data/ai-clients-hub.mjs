/**
 * 机场测一测 — AI 客户端全平台教程中心（/ai-clients/）独立总览页数据
 * 核验日期：2026-12-25（严格区分官方资料、本站经验与待核验动态项）
 */

export const AI_CLIENTS_HUB_PAGE = {
  path: '/ai-clients/',
  groupId: 'ai-hub',
  navLabel: 'AI客户端教程',
  eyebrow: 'AI CLIENTS HUB · 6 PLATFORMS',
  badge: '六端总览',
  updatedAt: '2026-12-25',
  title: 'AI 客户端全平台教程中心：六大系统真实支持矩阵与配置排查入口',
  metaTitle: 'AI 客户端全平台教程中心：Windows/macOS/Linux/Android/iOS/iPadOS｜机场测一测',
  metaDescription:
    '机场测一测独立建设的 AI 工具客户端教程知识库，汇总 ChatGPT、Claude、Gemini、Perplexity、Cursor、Copilot、Codex 在六大操作系统的真实官方支持形态与全流程实操指南。',
  lead: '很多人在配置 AI 工具时把「代理软件」和「AI 官方客户端」混为一谈，或者在没有原生客户端的系统上误装了来路不明的第三方套壳软件。本中心按 Windows、macOS、Linux、Android、iOS 与 iPadOS 六大平台列出真实官方支持边界，并直连下方六篇独立长篇实操教程。',
  sections: [
    {
      id: 'client-vs-proxy',
      heading: '先分清两类客户端：AI 官方应用与代理网络工具',
      paragraphs: [
        '在日常排障中，把两类软件混在一起是走弯路最常见的原因。本中心（`/ai-clients/`）专注讲解 **AI 工具自身的桌面应用、移动应用、浏览器扩展与终端 CLI**——解决的是“从哪里识别官方包、怎么授予文件系统/麦克风权限、怎么更新版本、遇到登录与上传报错怎么排查”；而本站另一条栏目（`/clients/`）则专注于 **Clash Verge Rev、v2rayN、sing-box、Shadowrocket、Stash 等网络代理客户端**，解决的是跨境链路接管与分流规则。',
        '如果你目前连基础代理尚未配置妥当，建议先阅读对应系统的代理客户端手册；若网页端已经能正常打开海外站点，但桌面端 AI 应用或终端工具仍提示超时、鉴权失败或无法读取本地文件，直接进入下方对应的 AI 客户端教程即可。',
      ],
    },
    {
      id: 'support-matrix',
      heading: '主流 AI 工具六大操作系统真实支持矩阵（2026-12-25 核验）',
      paragraphs: [
        '下表汇总本站收录的重点工具在各操作系统的官方公开分发形态，明确区分原生桌面/移动应用、命令行 CLI 与网页端/PWA。任何未列出的“Linux 官方原生对话安装包”或来历不明的聚合客户端均应保持警惕。',
      ],
      table: {
        headers: ['工具 / 平台', 'Windows', 'macOS', 'Linux', 'Android', 'iOS / iPadOS'],
        rows: [
          ['ChatGPT', '官方桌面应用 / 网页', '官方桌面应用 / 网页', '无官方原生桌面端（用浏览器/PWA）', '官方 Play 应用', '官方 App Store 应用'],
          ['Claude', '官方桌面应用 / 网页 / CLI', '官方桌面应用 / 网页 / CLI', '无官方原生桌面端（CLI/网页）', '官方 Play 应用', '官方 App Store 应用'],
          ['Gemini', '网页端 / PWA', '网页端 / PWA', '网页端 / PWA', '官方 Play 应用', '官方 App Store 应用'],
          ['Perplexity', '官方桌面端 / 网页 / 扩展', '官方桌面端 / 网页 / 扩展', '网页端 / 浏览器扩展', '官方 Play 应用', '官方 App Store 应用'],
          ['Cursor', '官方桌面安装包', '官方 dmg（ARM/Intel）', '官方 AppImage 等构建', '无官方原生移动端', '无官方原生移动端'],
          ['GitHub Copilot', 'IDE 插件（VS Code/JetBrains）', 'IDE 插件（VS Code/JetBrains）', 'IDE 插件（.deb/.rpm VS Code）', 'GitHub Mobile 集成（以官方为准）', 'GitHub Mobile 集成（以官方为准）'],
          ['Codex', '终端 CLI / 云端网页', '终端 CLI / 云端网页', '终端 CLI / 云端网页', '网页端查看任务', '网页端查看任务'],
        ],
      },
    },
    {
      id: 'official-sources',
      heading: '官方核验来源与状态说明记录',
      paragraphs: [
        '所有平台支持情况、权限要求与系统最低版本均优先对照官方公开帮助文档与发布渠道整理。截至 2026-12-25，各平台更新频率较快，下载前请务必再次核验官方网站域名与商店开发者标识：',
      ],
      table: {
        headers: ['资料来源类别', '核查重点', '信息属性', '核验日期'],
        rows: [
          ['各 AI 平台官方下载页与帮助中心', '原生客户端列表、最低系统版本、更新说明与区域限制', '官方公开资料', '2026-12-25'],
          ['Google Play / Apple App Store 开发者页面', '官方包名、开发者主体、权限声明与隐私标签', '官方公开资料', '2026-12-25'],
          ['Cursor / VS Code / CLI 官方发布文档', 'AppImage/dmg/exe 校验、终端环境变量与沙箱机制', '官方公开资料', '2026-12-25'],
          ['多平台权限、更新器与网络穿透排查步骤', 'WinINet/TCC/FUSE/VpnService/Share Sheet 实操总结', '本站实践经验', '2026-12-25'],
          ['具体账号配额、实时价格与灰测实验功能', '不同地区与订阅档位存在动态变动', '待官方公告核验', '2026-12-25'],
        ],
      },
    },
    {
      id: 'platform-boundary-note',
      heading: '选择安装形态的三条通用防坑准则',
      paragraphs: [
        '动手安装之前请先确认三点：第一，凡是官方明确未提供原生桌面的平台（例如 Linux 上的通用对话类应用），优先用现代浏览器创建独立应用窗口（PWA），绝不要在第三方网盘或陌生博客下载所谓的“官方破解版”；第二，浏览器版本在多账号隔离与隐私扩展控制上更灵活，桌面端则在快捷键、本地文件挂载与 MCP 扩展上更方便，完全可以按任务并存使用；第三，移动端下载前务必逐字核对开发者主体名称，警惕搜索引擎和商店广告位里的山寨收费套壳软件。',
      ],
    },
  ],
  faq: [
    {
      q: '为什么 AI 客户端和代理客户端要分成两个独立教程中心？',
      a: '因为两者的故障边界完全不同。代理客户端解决的是底层网络接管、分流与加密传输问题；AI 客户端解决的是软件安装校验、操作系统权限（如 macOS TCC 或移动端相册权限）、版本更新器与工作流使用问题。分开维护能让排查路径更清晰，不再把所有报错都粗暴归咎于机场节点。',
    },
    {
      q: 'Linux 用户真的找不到 ChatGPT 或 Claude 的官方原生桌面软件吗？',
      a: '截至 2026-12-25 核验，ChatGPT、Claude 与 Gemini 均未在官方下载页提供原生 Linux 桌面安装包；Linux 桌面用户若需使用通用对话能力，应使用官方网页版或借助 Chromium/Edge 的 PWA 独立窗口模式；研发类需求则可直接使用 Cursor 官方构建、VS Code 扩展或终端 CLI 工具，具体支持动态仍以各官方发布页为准。',
    },
    {
      q: '手机上搜索 AI 工具名字排第一的应用一定是官方正版吗？',
      a: '不一定。部分应用商店搜索结果前列存在竞价广告或名称高度近似的山寨应用，往往诱导用户高价按周订阅。安装前请核验开发者官方英文主体名、下载量/评价时间线以及隐私政策域名是否与官网一致，并可对照本站 Android / iOS 教程中的识别步骤核查。',
    },
  ],
  related: [
    { label: 'AI工具导航首页（11大分类）', path: '/ai-tools/' },
    { label: 'AI常见问题知识库（10大问题）', path: '/ai-faq/' },
    { label: 'AI工具深度教程（43篇）', path: '/ai-guides/' },
    { label: '代理客户端教程中心（/clients/）', path: '/clients/' },
  ],
};
