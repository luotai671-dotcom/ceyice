/**
 * 机场测一测（https://jichangceyice.homes）全站信息架构与导航配置
 * 第四阶段升级：6 组 32 项一级导航 + 完整 9 大页脚内容体系（永久规范一、二、三、十二）
 */

export const SITE = {
  brandName: '机场测一测',
  englishName: 'CEYICE BENCHMARK LAB',
  domain: 'https://jichangceyice.homes',
  locale: 'zh_CN',
  language: 'zh-CN',
  edition: '2026·第五期｜全站整合上线版',
  tagline: '用可复核的记录、透明的参数与清醒的边界，研究跨境代理服务与网络技术。',
  contactEmail: 'lab@jichangceyice.homes',
  updatedAt: '2026-12-25',
  footerIntro:
    '机场测一测（jichangceyice.homes）是一家面向中文用户的独立网络服务研究与评测出版物。本站坚持将 23 家品牌客观档案与独立深度测评严格分离，系统建设 IEPL / IPLC 专线知识库、VLESS 与 Reality 协议研究、跨境稳态测速基准、免费/一元/一分/便宜机场专题、11 大类 AI 工具 43 篇深度教学文章及六端客户端 12 步实操手册。',
};

export const NAV_GROUPS = [
  {
    id: 'overview',
    label: '测绘总览与品牌库',
    shortLabel: '总览',
    items: [
      { label: '首页', path: '/', icon: 'compass' },
      { label: '机场推荐', path: '/recommendations/', icon: 'check-square' },
      { label: '2027机场排行榜', path: '/rankings/2027/', icon: 'list-ordered' },
      { label: '23家品牌档案', path: '/brands/', icon: 'database' },
      { label: '机场深度测评', path: '/reviews/', icon: 'clipboard' },
    ],
  },
  {
    id: 'pricing',
    label: '资费模型与低价研判',
    shortLabel: '资费',
    items: [
      { label: '机场价格研究', path: '/pricing/', icon: 'scale' },
      { label: '便宜机场专题', path: '/topics/budget-airports/', icon: 'coins' },
      { label: '一元机场专题', path: '/topics/one-yuan-airports/', icon: 'coins' },
      { label: '一分机场专题', path: '/topics/one-cent-airports/', icon: 'badge-info' },
      { label: '免费机场风险专题', path: '/topics/free-airport-risks/', icon: 'shield-alert' },
    ],
  },
  {
    id: 'tech-lab',
    label: '底层专线与协议实验室',
    shortLabel: '技术',
    items: [
      { label: 'IEPL技术研究', path: '/tech/iepl/', icon: 'layers' },
      { label: 'IPLC技术研究', path: '/tech/iplc/', icon: 'cable' },
      { label: 'VLESS协议研究', path: '/tech/vless/', icon: 'cpu' },
      { label: 'Reality协议研究', path: '/tech/reality/', icon: 'lock' },
      { label: '跨境测速与稳态基准', path: '/tech/speed-benchmark/', icon: 'activity' },
    ],
  },
  {
    id: 'ai-hub',
    label: 'AI 效率生态',
    shortLabel: 'AI',
    items: [
      { label: 'AI工具导航', path: '/ai-tools/', icon: 'grid' },
      { label: 'AI工具深度教程', path: '/ai-guides/', icon: 'book-open' },
      { label: 'AI客户端教程', path: '/ai-clients/', icon: 'monitor' },
      { label: 'AI常见问题库', path: '/ai-faq/', icon: 'info' },
    ],
  },
  {
    id: 'clients',
    label: '六端客户端实操台',
    shortLabel: '客户端',
    items: [
      { label: '客户端教程中心', path: '/clients/', icon: 'terminal' },
      { label: 'Windows教程', path: '/clients/windows/', icon: 'monitor' },
      { label: 'macOS教程', path: '/clients/macos/', icon: 'laptop' },
      { label: 'Linux教程', path: '/clients/linux/', icon: 'server' },
      { label: 'Android教程', path: '/clients/android/', icon: 'smartphone' },
      { label: 'iOS教程', path: '/clients/ios/', icon: 'tablet' },
      { label: 'iPadOS教程', path: '/clients/ipados/', icon: 'tablet' },
    ],
  },
  {
    id: 'governance',
    label: '排障知识与研究规范',
    shortLabel: '规范',
    items: [
      { label: '网络故障诊断', path: '/diagnostics/', icon: 'wrench' },
      { label: '网络知识库', path: '/knowledge/', icon: 'library' },
      { label: '最新原创文章', path: '/articles/', icon: 'file-text' },
      { label: '关于研究中心', path: '/about/', icon: 'info' },
      { label: '评测标准', path: '/methodology/', icon: 'ruler' },
      { label: '商业合作声明', path: '/disclosure/', icon: 'badge-info' },
      { label: '隐私政策', path: '/privacy/', icon: 'shield' },
      { label: '联系方式', path: '/contact/', icon: 'mail' },
    ],
  },
];

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((group) =>
  group.items.map((item) => ({ ...item, groupId: group.id, groupLabel: group.label }))
);

/**
 * 全站页脚 9 大内容体系（第四阶段完整覆盖指定入口，严格隐藏前台 sitemap.xml 入口）
 */
export const FOOTER_SECTIONS = [
  {
    id: 'brands',
    title: '机场推荐与品牌档案',
    links: [
      { label: '机场推荐', path: '/recommendations/' },
      { label: '23家机场品牌档案', path: '/brands/' },
      { label: '机场深度测评', path: '/reviews/' },
      { label: '2027机场排行榜', path: '/rankings/2027/' },
    ],
  },
  {
    id: 'pricing',
    title: '价格与低价风险专题',
    links: [
      { label: '机场价格研究', path: '/pricing/' },
      { label: '便宜机场专题', path: '/topics/budget-airports/' },
      { label: '一元机场专题', path: '/topics/one-yuan-airports/' },
      { label: '一分机场专题', path: '/topics/one-cent-airports/' },
      { label: '免费机场风险专题', path: '/topics/free-airport-risks/' },
    ],
  },
  {
    id: 'lines',
    title: 'IEPL、IPLC 与测速基准',
    links: [
      { label: 'IEPL技术研究', path: '/tech/iepl/' },
      { label: 'IPLC技术研究', path: '/tech/iplc/' },
      { label: '跨境测速', path: '/tech/speed-benchmark/' },
    ],
  },
  {
    id: 'protocols',
    title: 'VLESS 与 Reality 协议',
    links: [
      { label: 'VLESS协议研究', path: '/tech/vless/' },
      { label: 'Reality协议研究', path: '/tech/reality/' },
      { label: 'UDP 与 HTTP/3 影响', path: '/articles/udp-forwarding-quic-voice-impact/' },
    ],
  },
  {
    id: 'ai',
    title: 'AI工具导航与教程',
    links: [
      { label: 'AI工具导航', path: '/ai-tools/' },
      { label: 'AI工具深度教程', path: '/ai-guides/' },
      { label: 'AI客户端教程中心', path: '/ai-clients/' },
      { label: 'AI常见问题库', path: '/ai-faq/' },
      { label: 'ChatGPT 与 Claude', path: '/ai-tools/chatgpt/' },
      { label: 'Cursor 与编程工具', path: '/ai-tools/cursor/' },
    ],
  },
  {
    id: 'clients',
    title: '客户端教程（六端）',
    links: [
      { label: '客户端教程', path: '/clients/' },
      { label: 'Windows教程', path: '/clients/windows/' },
      { label: 'macOS教程', path: '/clients/macos/' },
      { label: 'Linux教程', path: '/clients/linux/' },
      { label: 'Android教程', path: '/clients/android/' },
      { label: 'iOS / iPadOS教程', path: '/clients/ipados/' },
    ],
  },
  {
    id: 'knowledge',
    title: '网络知识库与故障诊断',
    links: [
      { label: '网络知识库', path: '/knowledge/' },
      { label: '网络故障诊断', path: '/diagnostics/' },
      { label: '订阅报错状态码解读', path: '/articles/subscription-error-codes-explained/' },
    ],
  },
  {
    id: 'articles',
    title: '核心研究与专题文章',
    links: [
      { label: '最新原创文章（20篇）', path: '/articles/' },
      { label: '七日试用记录法', path: '/articles/seven-day-airport-trial-logbook/' },
      { label: '原生 IP 与中转入口分辨', path: '/articles/native-ip-vs-broadcast-vs-relay-entry/' },
      { label: '账单倍率与重置日核算', path: '/articles/hidden-billing-multipliers-and-reset-days/' },
    ],
  },
  {
    id: 'governance',
    title: '关于本站与合规声明',
    links: [
      { label: '评测标准', path: '/methodology/' },
      { label: '关于本站', path: '/about/' },
      { label: '商业合作声明', path: '/disclosure/' },
      { label: '隐私政策', path: '/privacy/' },
      { label: '联系方式', path: '/contact/' },
    ],
  },
];

export const HOME_META = {
  path: '/',
  title: '机场测一测 — 独立机场研究、线路技术解析、品牌档案与六端教程实验室',
  description:
    '机场测一测（jichangceyice.homes）提供客观透明的机场推荐判断框架、23家机场独立档案与测评、IEPL/IPLC与VLESS/Reality技术知识库、11类AI工具双轨教程及六端客户端实操手册。',
  eyebrow: 'CEYICE BENCHMARK LAB · 全站内容体系版',
  h1: '机场测一测：以可复核方法记录每一条跨境链路',
  lead: '我们不提供无法验证的满分榜单，也不把推广顺序包装成独立实测。在这里，23 家品牌客观档案与独立深度测评严格分离，配合专线协议知识库、低价风险研判、11 类 AI 工具双轨教程与六端实操步骤，帮助你做出理性判断。',
};
