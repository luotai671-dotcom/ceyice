export default {
  code: 'CY-CT-MP3',
  clientId: 'mihomo-party',
  seriesOrder: 3,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/mihomo-party/',
  activeNavPath: '/clients/',
  url: '/clients/mihomo-party/proxy-modes-and-rules/',
  category: 'Mihomo Party（已更名 Clash Party）',
  badge: '模式与规则',
  verifiedAt: '2026-12-26',
  title: 'Mihomo Party（Clash Party）代理模式与分流规则配置详解',
  seoTitle: 'Mihomo Party（Clash Party）代理模式与规则配置｜机场测一测',
  metaDescription: '拆解 Clash Party（原 Mihomo Party）规则、全局、直连三种代理模式适用边界，详解 mihomo 分流规则类型、自上而下匹配顺序、MRS 规则集与调试方法。',
  summary: '帮助读者彻底弄懂 Rule、Global、Direct 模式切换逻辑，掌握 DOMAIN、IP-CIDR、PROCESS-NAME 与 RULE-SET 的优先级编排技巧，避免国内网站绕远与内网地址误拦截。',
  geoSnapshot: {
    whatIsIt: '系统阐述 Clash Party（原 Mihomo Party）下三大运行模式以及 mihomo 分流规则引擎的书写、排序与验证方法。',
    publicFacts: 'mihomo 核心按规则自上而下首条命中即停止，支持 DOMAIN 系列、IP-CIDR、GEOIP、GEOSITE、PROCESS-NAME 与二进制 MRS 规则集。',
    checkFocus: '避免长期停留 Global 全局模式、正确使用 no-resolve 减少多余 DNS 查询、把高精度例外规则置于通配规则前方。',
    basis: '依据 mihomo 通用路由规则规范与 Clash Party 覆写/连接面板调试实务整理。',
    unknowns: '第三方远程规则集（rule-providers）的收录完整度与更新周期由维护仓库决定，偶有冷门新域名需手工补充。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：明确你的流量分治目标',
      paragraphs: [
        '很多用户装好 Clash Party 后，发现微信传图变慢、网银提示异地登录，甚至公司内网后台直接打不开，追根溯源往往并非节点故障，而是把代理模式长期挂在全局（Global），或者规则顺序写反了。配置规则前不必盲目堆砌几千条陌生规则，先把自己电脑上的访问需求分成四类：**必须直连的**（公司内网、路由器后台、银行政务、本地 NAS）、**需要代理的**（海外文档、开发仓库、AI 平台、视频流媒体）、**需要拦截的**（已知广告遥测域名）以及**其余兜底的**（未明确收录的站点）。',
        '动手前请确认 Clash Party 已正常加载一份可用订阅，并且你知道如何打开侧栏的「连接」视图观察实时请求命中了哪条规则。学会看命中记录，比背诵几十种规则写法更有用。',
      ],
      list: [
        '列出 3–5 个最常访问的国内或办公内网域名，作为规则调整后的回归测试目标。',
        '准备 2 个需要走代理访问的海外公开测试域名，以便对比确认分流是否精准。',
        '确认个人规则一律写在独立覆写条目中，避免直接改动远端拉取的订阅源。',
        '如计划使用进程名规则（PROCESS-NAME），提前知晓目标程序在操作系统里的真实可执行文件名。',
      ],
    },
    {
      id: 'environment',
      heading: '适用环境与三大代理模式边界',
      paragraphs: [
        'Clash Party 顶部或首页常驻三种核心运行模式切换开关。无论在 Windows 还是 macOS 桌面，理解它们的真实分工都能立刻规避八成以上的使用误区。',
      ],
      table: {
        headers: ['代理模式', '内核处理行为', '推荐适用场景', '误用后的典型副作用'],
        rows: [
          ['Rule（规则模式）', '严格按照分流规则表从上到下匹配，命中即执行对应策略', '日常办公、学习、开发与网页浏览的长期默认选项', '规则库过旧或顺序不当导致个别站点误判'],
          ['Global（全局模式）', '忽略全部常规分流规则，将流量统一交由 GLOBAL 策略组处理', '仅用于排查单节点连通性，或临时验证某冷门站点是否被规则误导', '国内 App 绕行海外变慢、浪费套餐倍率流量、网银触发风控'],
          ['Direct（直连模式）', '所有流量直接由本地宽带网卡发出，不经过任何代理节点', '临时下载大体积国内文件、核验纯本地网络故障时快速对照', '海外服务无法访问，易被新手误以为所有节点全部挂掉'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '详细操作步骤：从检查默认规则到追加自定义条目',
      paragraphs: [
        '调整分流策略应遵循“先观察再微调、小步测试及时回滚”的节奏。按照下列步骤操作，就能稳妥把自己的常用域名纳入规则体系。',
      ],
      ordered: [
        '在 Clash Party 主面板将运行模式确认在 **Rule（规则）**，同时在连接视图清空旧记录以便干净观察。',
        '访问一个加载异常或走向不对的目标网站，切回连接面板搜索该域名，重点记下「规则」列显示命中的具体类型以及「链路」列最终选择的出口。',
        '前往规则管理视图快速浏览现有条目总数，了解机场默认是使用传统 `RULE-SET`、`GEOSITE` 还是新型二进制 `mrs` 规则集。',
        '打开覆写管理面板，新建或编辑名为个人分流补充的 YAML 覆写条目，使用 `+rules:` 语法将高优先级例外规则放在最上方。',
        '保存覆写并确保它已绑定到当前激活的订阅，返回主面板触发配置重载，观察日志是否出现规则格式报错或策略组名称不存在的警告。',
        '重新发起刚才的目标请求，回到连接视图核对是否已经命中新添加的规则，且出口节点符合预期。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：办公研发环境的分层分流清单',
      paragraphs: [
        '假设一名后端工程师日常需要同时访问公司内网 GitLab、国内云控制台、GitHub 仓库、海外技术文档以及一家指定美国地区的 AI 平台，并且不希望某个国内网盘同步盘偷偷消耗机场专线流量。我们可以在 `+rules:` 覆写块里自上而下安排如下清晰层级：第一层放本地进程与私有内网网段，第二层放特定域名强制直连或锁定指定策略组，第三层接入轻量规则集与 `no-resolve` 优化。',
        '特别留意下面代码里的 **`no-resolve`** 标志：当内核匹配到 `IP-CIDR` 或 `GEOIP` 类规则时，如果流量原本只带了域名没有 IP，默认可能会被迫先做一次 DNS 解析才能判断 IP 归属，既拖慢首包响应，又可能引发额外的域名泄漏风险。对本该只匹配纯 IP 流量或已经由前置域名规则涵盖的网段加上 `no-resolve`，能显著减少无谓的查询开销。',
      ],
      codeBlock: `# 示例：面向研发办公场景的前置分流规则（Clash Party YAML 覆写）
+rules:
  # 1. 进程级精准分流（Windows 填 exe 文件名，macOS 填进程名）
  - PROCESS-NAME,BaiduNetdisk.exe,DIRECT
  - PROCESS-NAME,WeChat.exe,DIRECT

  # 2. 局域网与企业私有网段直连（加 no-resolve 避免触发多余 DNS 查询）
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - DOMAIN-SUFFIX,lan,DIRECT
  - DOMAIN-SUFFIX,corp.example.internal,DIRECT

  # 3. 高优先级业务锁定（确保策略组名称与当前订阅中完全一致！）
  - DOMAIN-SUFFIX,github.com,开发代理组
  - DOMAIN-SUFFIX,openai.com,AI专用组
  - DOMAIN-SUFFIX,claude.ai,AI专用组

  # 4. 阻断已知噪声域名或误报遥测
  - DOMAIN,ads-tracker.example.net,REJECT

# 说明：所有未命中的流量会继续落入机场原订阅规则与末尾 MATCH 兜底组`,
    },
    {
      id: 'config-notes',
      heading: '规则类型、匹配优先级与 rule-providers 配置说明',
      paragraphs: [
        'mihomo 内核对规则表的执行原则非常朴素：**从第一行往下逐条核验，第一条命中立刻生效，后面的规则不再查看**。哪怕末尾写了相反的策略也不会覆盖前面。因此顺序永远是：精确域名（DOMAIN）大于后缀（DOMAIN-SUFFIX）大于关键词（DOMAIN-KEYWORD），专用规则大于大范围集合（RULE-SET / GEOSITE），而兜底的 `MATCH` 永远必须位于最后一行。',
      ],
      list: [
        '**精确与模糊域名**：`DOMAIN` 仅匹配完整域名，误伤率最低；`DOMAIN-SUFFIX` 匹配自身及所有子域名，最常用；`DOMAIN-KEYWORD` 覆盖面宽但容易误伤国内含相同英文词根的站点，应谨慎使用。',
        '**地理库与规则集**：现代 mihomo 推荐配合二进制 `.mrs` 格式的 `rule-providers` 使用，相比早期庞大的纯文本 YAML 列表，加载速度更快、内存占用更低，更新周期通常设为 86400 秒（一天一次）。',
        '**策略组名称严格对齐**：自定义规则右侧的目标名称（如 `DIRECT`、`REJECT`、`代理节点`）必须与当前激活配置里的 `proxy-groups` 名字一字不差（含表情符号和空格），否则核心会在重载时直接报错退出。',
        '**进程规则的前提条件**：`PROCESS-NAME` 在仅开启系统代理时部分应用未必能稳定捕获进程信息，若发现进程规则未命中，需结合虚拟网卡（TUN）模式并在设置里确认已启用进程匹配选项。',
      ],
    },
    {
      id: 'troubleshooting',
      heading: '常见规则失效与误分流故障解决',
      paragraphs: [
        '写完规则却发现完全没起作用，九成以上是优先级遮挡、大小写拼写、策略组不存在或浏览器缓存导致的。按下列排查表核对即可迅速定位。',
      ],
      table: {
        headers: ['常见现象', '背后原因', '修正方法'],
        rows: [
          ['新加的直连规则完全没命中', '机场原规则或前序通配条目抢先命中了同一域名', '检查是否误用 rules+: 尾部追加，改用 +rules: 移至头部并重载'],
          ['重载配置时报 proxy not found', '规则末尾填写的策略组名称与订阅实际名称不一致', '打开代理页核对策略组精确拼写（含空格/符号），或先改写为通用节点组'],
          ['切换 Rule 后国内网银仍提示海外 IP', '此前使用 Global 留下了长连接缓存，或命中了泛化关键词规则', '在连接面板断开对应旧连接，清理浏览器 DNS 缓存后重测'],
          ['规则里写了 PROCESS-NAME 不生效', '未启用进程查找开关，或软件名与后台子进程名不一致', '开启 TUN 或确认进程名查找状态，在连接面板直接查看真实进程名再复制'],
          ['远程 rule-providers 更新一直报错', '下载规则集的外部域名被阻断导致拉取失败', '确认规则集 provider 配置的 proxy 字段正确，或改用可稳定访问的镜像源'],
        ],
      },
    },
    {
      id: 'security',
      heading: '规则配置的安全注意事项',
      paragraphs: [
        '自定义分流看似只是调整路由走向，同样暗含安全边界。首先是不要盲目订阅来历不明的第三方规则集：一份被恶意维护的 `behavior: domain` 列表，可以把常用网银、代码仓库或邮件服务器域名悄悄导入某个指定代理甚至恶意节点。其次，尽量避免使用过于宽泛的 `REJECT` 拦截规则去屏蔽系统更新或证书吊销检查域名（OCSP），否则反而会令软件处于漏洞暴露状态或引发 HTTPS 证书校验失败。',
        '另外，在公司或校园等存在安全审计与内网单点登录系统的网络中，建议明确将企业内部后缀与内网网段设为直连，避免把内部凭证或业务 API 请求误送至公网海外代理服务器造成合规风险。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '掌控 Clash Party（原 Mihomo Party）代理模式与分流规则，并不需要成为 YAML 专家。只要坚持日常使用 **Rule 规则模式**，养成从「连接」面板倒查真实命中结果的习惯，并用 `+rules:` 把少数高频例外规则按“精确在前、通配在后、`no-resolve` 降噪”的秩序写进独立覆写，你就能把带宽留给真正需要代理的流量，同时享受丝滑的国内与内网直连体验。下一篇我们将进一步拆解节点分组与策略组的协同技巧。',
      ],
    },
  ],
  faq: [
    {
      q: '为什么规则列表最末尾一定要保留一条 MATCH 规则？',
      a: '`MATCH` 属于无条件兜底规则，用于承接前面所有域名、IP 和规则集都没有命中的未知流量。如果删掉了 `MATCH` 或把它误插在列表中段，前者可能导致未收录网站行为异常，后者则会把排在它后面的所有精细规则全部“短路”失效。因此它只能放在整张规则表的最后一行。',
    },
    {
      q: '在规则里加了 no-resolve 之后会影响海外域名的正常代理吗？',
      a: '不会影响正常代理，反而通常是更好的实践。`no-resolve` 仅指示内核在匹配 `IP-CIDR` 或 `GEOIP` 等地址型规则时，不要仅仅为了判断这一条而强制提前发起 DNS 解析。只要该海外域名在前面已被域名规则捕获，或交由末尾 `MATCH` 送往远程节点解析，既能提速又降低本地 DNS 泄漏风险。',
    },
    {
      q: 'Clash Party 的 Rule 模式里，怎么区分某个软件是直连还是走了代理？',
      a: '最直接的方法是打开侧栏的「连接」面板，在顶部搜索框输入目标网站域名或本地应用名称，即可实时看到该条连接对应的规则类型、具体命中的规则内容、上传下载字节数以及完整的节点转发链路。排查完还可以直接在面板里关闭旧连接，让新规则立即接管后续流量。',
    },
    {
      q: '国内网站加载特别慢，但确认代理模式已经是 Rule 了该如何处理？',
      a: '先检查该国内域名在连接面板里究竟显示的是 DIRECT 还是误走了海外策略组；如果显示误走代理，可能是机场规则库尚未收录新域名或被 `DOMAIN-KEYWORD` 误伤，在 `+rules:` 前置添加精确 `DOMAIN-SUFFIX` 直连即可。如果确认已是 DIRECT 仍慢，则通常是本地 DNS 解析选了劣质远端节点导致 CDN 调度偏移，需排查 DNS 设置。',
    },
  ],
  relatedLinks: [
    { label: '返回 Mihomo Party（Clash Party）详情页', path: '/clients/mihomo-party/' },
    { label: '上一篇：订阅导入与配置管理', path: '/clients/mihomo-party/subscription-and-profile-mgmt/' },
    { label: '下一篇：节点分组和策略组', path: '/clients/mihomo-party/node-groups-and-policies/' },
    { label: 'DNS 配置与优化指南', path: '/clients/mihomo-party/dns-config-and-tuning/' },
    { label: '日志分析与故障排查', path: '/clients/mihomo-party/logs-and-troubleshooting/' },
    { label: '五层断流排障法', path: '/diagnostics/five-layer-disconnect-troubleshooting/' },
  ],
};
