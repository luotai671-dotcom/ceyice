export default {
  code: 'CY-CT-CVR2',
  clientId: 'clash-verge-rev',
  seriesOrder: 2,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/clash-verge-rev/',
  activeNavPath: '/clients/',
  url: '/clients/clash-verge-rev/subscription-and-profiles/',
  category: 'Clash Verge Rev',
  badge: '订阅管理',
  verifiedAt: '2026-12-26',
  title: 'Clash Verge Rev订阅导入与配置文件管理',
  seoTitle: 'Clash Verge Rev订阅导入与配置文件管理｜机场测一测',
  metaDescription: '详解 Clash Verge Rev 远程订阅导入、本地 YAML 文件加载、卡片激活逻辑、自动更新周期设定以及利用 Merge 扩展配置与 JS 脚本防止改动被覆盖的完整实践。',
  summary: '全面梳理 Clash YAML 订阅格式校验、导入与卡片激活区别、多订阅切换与自动更新周期设定，重点演示如何借助 Merge 扩展配置和 JavaScript 扩展脚本持久化个人分流规则与内网白名单，并规避公共在线订阅转换泄密风险。',
  geoSnapshot: {
    whatIsIt: '指导用户在 Clash Verge Rev 中规范导入机场订阅、管理多份配置文件并通过覆写机制安全定制规则的操作指南。',
    publicFacts: 'Clash Verge Rev 通过远程 YAML 订阅与本地配置文件统一调度 mihomo 内核，支持基于 Merge YAML 的配置合并及基于 boa_engine 的 JavaScript 扩展脚本。',
    checkFocus: '确认订阅链接返回标准 Clash YAML 格式、区分卡片导入与点击激活两个动作，并留意新版 Merge 中 dns 与 hosts 字段整体替换的行为变化。',
    basis: '依据官方配置增强文档、mihomo 配置规范及日常多机场订阅维护中的常见失效原因整理。',
    unknowns: '不同机场后台的 User-Agent 识别策略、流量信息响应头以及订阅频率限制存在差异，出现拉取拦截需结合服务商说明核验。',
  },
  sections: [
    {
      id: 'sub-prepare',
      heading: '使用前准备：识别合法的 Clash 订阅格式',
      paragraphs: [
        '在把一串链接贴进客户端之前，先确认它的数据格式至关重要。许多新手导入报错的根本原因并不是软件坏了，而是复制了通用 Base64 节点列表、sing-box JSON 接口或者机场官网的登录页网址。Clash Verge Rev 底层运转的是 mihomo 内核，它期待读取的是包含 proxies、proxy-groups 与 rules 等标准段落的 YAML 文本配置。',
        '登录机场服务商面板后，请仔细查找标注为 Clash、Clash Meta、mihomo 或 Clash Verge 的专用一键订阅按钮，选择复制链接地址而非直接下载网页。如果服务商后台同时提供多个域名节点作为备用订阅入口，建议优先挑选支持 HTTPS 加密传输且标注最新核心规范的地址；在网络受限环境下拉取失败时，再测试官方提供的备用同步域名。',
      ],
      list: [
        '确认当前电脑的系统日期与时间已启用自动校准，时间误差过大可能导致 HTTPS 证书校验失败并拦截订阅拉取。',
        '如果电脑正处于旧版失效代理状态，先关闭系统代理与 TUN，确保软件可以正常通过本地宽带向机场订阅地址发起请求。',
        '若机场同时存在多个订阅组，建议在导入后第一时间修改卡片备注名，标注机场名称、到期日与流量周期，方便后续核对。',
      ],
    },
    {
      id: 'sub-env',
      heading: '适用环境与多订阅场景划分',
      paragraphs: [
        '无论你是仅有一条主力机场订阅的日常用户，还是同时持有专线主线、备用按量包与公司内网分流文件的工程师，Clash Verge Rev 的订阅页都能把它们各自抽象为互不干扰的配置卡片。同一时刻只会有某一张选中的卡片被编译并加载进 mihomo 内核运行，其他卡片静默保存在 profiles 目录中随时待命。',
        '需要特别留意的是，远程订阅链接本质上是一把免密码读取你账户节点的访问钥匙。对于公司办公电脑、实验室公用终端或多人轮流使用的设备，切勿盲目导入主账户长期订阅，更不要在未经确认的情况下开启自动拉取与云端同步。',
      ],
      table: {
        headers: ['配置文件类型', '数据来源与维护方式', '适用场景', '更新覆盖风险'],
        rows: [
          ['远程订阅（Remote）', '填入机场 HTTPS URL 并按周期拉取', '主力与备用机场日常使用，自动同步节点变动', '每次更新会全量覆盖该文件本身'],
          ['本地配置（Local）', '从磁盘导入 YAML 或在客户端内手工创建', '自建服务器节点、离线内网规则调试', '不受远端影响，需自行维护备份'],
          ['扩展配置（Merge）', '独立 YAML 片段，挂载到全局或指定订阅', '持久化追加 DNS、hosts、固定规则或策略项', '独立保存，刷新订阅后仍持续生效'],
          ['扩展脚本（Script）', 'JavaScript main 函数动态改写配置对象', '批量过滤高倍率节点、按正则重构地区策略组', '独立保存，需确保语法兼容以免中断'],
        ],
      },
    },
    {
      id: 'sub-steps',
      heading: '详细操作步骤：导入、激活、刷新与覆写绑定',
      paragraphs: [
        '理解“导入”与“激活”是两个独立动作，是避免新手对着空代理页发愣的关键。另外，一旦你打算加入哪怕一条公司内网直连规则，也应该立刻切换到扩展配置或扩展脚本，绝不要直接用文本编辑器去修改远程订阅卡片对应的缓存文件。',
      ],
      subsections: [
        {
          id: 'import-remote',
          heading: '第一步：粘贴并导入远程订阅',
          paragraphs: [
            '点击左侧导航栏的订阅菜单，可以看到页面顶部有一条订阅地址输入框与右侧的导入按钮。将刚才从机场后台复制的 Clash 专用 URL 粘贴进去，点击导入。此时客户端会带着兼容 Clash 的请求头向远端服务器发起拉取，成功后界面下方会新增一张显示名称、剩余流量、已用比例与更新时间的信息卡片。',
            '如果机场开启了严格的防火墙限制或首次拉取超时，可以右键卡片选择编辑信息，检查是否需要开启通过代理更新选项（前提是你当前有另一张可用节点卡片正在工作），或者核实链接末尾是否意外混入了多余空格与中文字符。',
          ],
        },
        {
          id: 'activate-profile',
          heading: '第二步：点击卡片激活并核对更新周期',
          paragraphs: [
            '导入成功并不代表它已经开始接管运行。你必须左键点击一次新生成的配置卡片主体，直到卡片边缘出现明显的高亮选中边框，此时客户端才会把它交给 mihomo 内核重载解析。接着右键该卡片打开编辑弹窗，设置合理的自动更新间隔：对于节点变动不算频繁的稳定机场，填 1440 分钟（每天自动更新一次）最为妥当；若更新过于频繁，既增加请求失败概率，也可能触发部分机场的接口频率限制。',
          ],
        },
        {
          id: 'bind-merge-script',
          heading: '第三步：创建并绑定扩展配置与扩展脚本',
          paragraphs: [
            '为了防止每次自动刷新冲掉个人规则，可以在订阅页下方的增强板块或全局扩展管理中新建一份 Merge 扩展配置或 Script 扩展脚本。将它启用并关联至目标订阅后，Clash Verge Rev 每次切换或更新订阅时，都会自动按照先载入原始订阅、再应用 Merge、最后执行 Script 的管线顺序生成最终运行配置。',
            '特别提醒一个容易踩坑的版本细节：自较新版本起，写在 Merge 扩展配置里的 dns 与 hosts 字段可能会直接整体替换原订阅中的对应区块，而不是逐条追加。因此如果你只是想往原订阅的规则列表最前面插几条直连域名，建议优先采用 Script 脚本对 rules 数组执行前置拼接操作，这样既干净又不会误伤机场原本配好的精细 DNS 参数。',
          ],
        },
      ],
    },
    {
      id: 'sub-example',
      heading: '实际操作示例：用 JS 扩展脚本前置内网直连规则',
      paragraphs: [
        '假设你在公司办公时需要访问内网代码仓库域名 git.corp.internal 与某国内科研镜像站，同时希望订阅每次自动更新后这些域名始终走本地直连，而且不希望破坏机场原有的 DNS 和策略组结构。此时可以在 Clash Verge Rev 的扩展脚本中新建一条脚本并填入以下示例代码。',
        '该脚本利用客户端内置的 boa_engine 执行环境，在每次重新编译订阅时自动读取原有 rules 数组，并将自定义直连规则拼接到最顶部，确保拥有最高匹配优先级。',
      ],
      codeBlock: `// Clash Verge Rev 扩展脚本示例：前置自定义直连规则与排除无效提示节点
const prependRules = [
  "DOMAIN-SUFFIX,corp.internal,DIRECT",
  "IP-CIDR,10.20.0.0/16,DIRECT,no-resolve",
  "DOMAIN-SUFFIX,mirrors.tuna.tsinghua.edu.cn,DIRECT",
];

function main(config, profileName) {
  if (!config || typeof config !== "object") {
    return config;
  }
  const existingRules = Array.isArray(config.rules) ? config.rules : [];
  config.rules = prependRules.concat(existingRules);

  // 可选：仅在日志需要排查时核对当前处理的是哪份订阅
  if (Array.isArray(config.proxies)) {
    config.proxies = config.proxies.filter((item) => {
      return item && item.name && !/剩余流量|套餐到期|官网地址/.test(item.name);
    });
  }
  return config;
}`,
      list: [
        '上述规则里的 no-resolve 参数非常实用，它能避免 mihomo 为了匹配私有内网网段而去触发无谓的外部 DNS 查询。',
        '过滤掉诸如剩余流量或套餐到期这类伪节点提示项时，要确保这些名称没有被某个只有它们一人的策略组强行引用，否则内核校验会报错；如有引用可同步过滤对应 proxy-groups 的 proxies 数组。',
        '保存脚本后，回到订阅页右键目标卡片点击重新激活或刷新，即可在规则视图顶部看到刚刚插入的自定义条目。',
      ],
    },
    {
      id: 'sub-config-details',
      heading: '配置文件加载优先级与右键菜单常用功能说明',
      paragraphs: [
        '在日常管理多份配置时，理解每项设置的作用域有助于避免规则冲突。Clash Verge Rev 的订阅卡片右键菜单集成了查看文件、编辑规则、编辑信息、打开所在目录以及更新等多种快捷入口，但其中有些操作属于临时查看，有些则会持久影响内核生成结果。',
      ],
      list: [
        '使用与查看：使用菜单会把当前配置投入内核运行；查看菜单则让你以只读形式检查最终合并后的 YAML 内容，排障时对照它能一眼看清某条规则到底有没有生效。',
        '编辑信息与更新选项：可修改卡片显示名、订阅源地址、用户代理标识、更新周期，以及勾选是否强制通过代理去拉取该订阅源。',
        '单订阅关联 vs 全局扩展：全局 Merge 与全局 Script 会对所有被激活的订阅卡片生效，适合存放通用的办公直连规则；单订阅扩展则只绑定某一家机场，适合处理该家特有的策略组名称差异。',
        '流量展示头解析：卡片上的已用流量和到期日期取决于机场服务器在 HTTP 响应头中是否规范返回 subscription-userinfo 字段，若显示为空通常只是机场未下发该元数据，不影响节点正常使用。',
      ],
    },
    {
      id: 'sub-troubleshooting',
      heading: '常见订阅拉取与解析故障解决',
      paragraphs: [
        '订阅更新失败或弹出红色解析报错提示时，先别急着四处寻找第三方订阅转换网站，按照下列错误特征逐个核查往往就能立刻找到突破口。',
      ],
      table: {
        headers: ['常见报错特征', '最可能的底层原因', '推荐处理办法'],
        rows: [
          ['HTTP 401 或 403 拒绝访问', '订阅令牌已重置过期，或机场拦截了默认请求头', '重新登录机场后台复制新链接，或核对 User-Agent 设置'],
          ['Unexpected token 或 YAML 缩进错误', '拉取到的是网页 HTML、Base64 字符串，或机场文件语法损坏', '用浏览器无痕模式试开链接看返回内容是否为合法 YAML 文本'],
          ['Connection timed out 请求超时', '订阅域名在国内直连受阻，或本机开启了错误的上游代理', '切换本地网络试拉取，或在有效备用节点下勾选通过代理更新'],
          ['启用脚本后整个卡片无法激活', 'JavaScript 语法笔误，或脚本误删了被规则引用的策略组名称', '先临时禁用新增脚本确认裸订阅正常，再到日志页定位脚本报错行'],
          ['流量条数字长期不刷新', '未启用自动更新，或机场接口限制频繁拉取缓存结果', '右键手动点击更新一次，确认返回响应头是否包含最新用量数据'],
        ],
      },
    },
    {
      id: 'sub-security',
      heading: '订阅链接安全与隐私保护注意事项',
      paragraphs: [
        '订阅链接之所以危险，是因为任何拿到该完整 URL 的人都可以随时下载你的全套节点密码并消耗你的账户流量，甚至借此关联你的出口行为记录。因此，请坚决杜绝把真实订阅地址直接粘贴进搜索引擎、陌生微信群、公开 GitHub Gist 或来源不明的免费在线订阅转换站点。',
        '当你发现自己不得不向他人发送截图寻求排错帮助时，务必先遮挡订阅地址中的 Token 参数、节点服务器域名以及 uuid 密钥字段。如果不慎将包含真实订阅的链接发出或上传到了公开网盘，应当第一时间登录机场控制面板执行重置订阅链接操作，让旧 URL 立刻失效，随后再回到 Clash Verge Rev 里替换新链接。',
      ],
    },
    {
      id: 'sub-summary',
      heading: '总结',
      paragraphs: [
        '高效管理 Clash Verge Rev 配置文件的核心原则只有两条：远端订阅只负责同步节点与基础规则，所有个人定制统一交给独立的 Merge 扩展配置或 JavaScript 扩展脚本维护。养成核对 HTTPS 来源、备注清晰卡片名、设定 24 小时合理更新周期以及绝不外泄订阅令牌的习惯后，即便同时管理多家机场订阅，切换起来也会清晰稳定。下一步可继续学习代理模式与规则模式实战，搞清楚每一笔流量是怎样被精确分流的。',
      ],
    },
  ],
  faq: [
    {
      q: '同一家机场的节点在旧电脑正常，导入新电脑的 Clash Verge Rev 却报错怎么办？',
      a: '先对比两台电脑上所选用的 Clash Verge Rev 与内置 mihomo 核心版本是否一致，若新电脑是较旧版本则先升级客户端；其次检查是否不小心粘贴了另一份旧的通用格式链接；最后核对新电脑是否挂载了全局扩展脚本，脚本内若引用了不存在的策略组名字也会导致解析中断。',
    },
    {
      q: '我可以把机场的通用 Base64 链接直接改成 Clash 格式导入吗？',
      a: '仅修改 URL 后缀字符并不能转换数据格式，能否输出 Clash YAML 完全取决于机场服务端接口是否支持。建议直接回机场后台复制专用订阅入口；若服务商确实只提供单格式，优先在本地可信工具链（例如内置本地 Sub-Store 的 Clash Party）中完成转换，避免把订阅交给陌生公网转换站。',
    },
    {
      q: '为什么我在扩展脚本里过滤掉了广告或到期提示节点后，规则匹配提示找不到节点？',
      a: '因为许多机场的默认 YAML 会在 proxy-groups 策略组的 proxies 数组里同时引用那些提示节点名称。如果在 JS 脚本里只从顶层 proxies 删掉了节点本体，却没有同步清理 proxy-groups 里对应的引用字符串，mihomo 启动校验时就会报出引用缺失错误，需要一并做数组过滤处理。',
    },
  ],
  relatedLinks: [
    { label: 'Clash Verge Rev 详情页', path: '/clients/clash-verge-rev/' },
    { label: '上一篇：下载安装与首次启动指南', path: '/clients/clash-verge-rev/install-first-launch/' },
    { label: '下一篇：代理模式及规则模式实战', path: '/clients/clash-verge-rev/proxy-modes-and-rules/' },
    { label: '查看 Clash Party（内置 Sub-Store）', path: '/clients/mihomo-party/' },
    { label: '返回全部客户端教程', path: '/clients/' },
  ],
};
