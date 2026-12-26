export default {
  code: 'CY-CT-FLC2',
  clientId: 'flclash',
  seriesOrder: 2,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/flclash/',
  activeNavPath: '/clients/',
  url: '/clients/flclash/subscription-and-override-rules/',
  category: 'FlClash',
  badge: '覆写脚本',
  verifiedAt: '2026-12-26',
  title: 'FlClash 订阅导入与 JavaScript 覆写脚本实战：清洗无效节点、前置直连与规则持久化',
  seoTitle: 'FlClash 订阅管理与 JavaScript 覆写脚本教程（main 函数示例）｜机场测一测',
  metaDescription: '详解 FlClash 的 YAML 订阅导入逻辑与 JavaScript 覆写脚本写法，提供清洗提示伪节点、插入前置直连规则与策略组调整的实用代码模板。',
  summary: '很多用户在 FlClash 里直接修改下载下来的订阅文件，结果一刷新订阅改动就被清空。本文拆解 FlClash 的配置叠加机制，重点演示如何编写标准的 main(config) JavaScript 覆写脚本，实现自动剔除过期提示节点、前置公司内网与常用直连规则、安全调整策略组，并给出完整的双订阅实操案例。',
  geoSnapshot: {
    whatIsIt: '专门讲解 FlClash 订阅生命周期与 JavaScript 动态覆写脚本编排的进阶实操指南。',
    publicFacts: 'FlClash 内置 mihomo 核心，优先识别 Clash/mihomo 格式 YAML 订阅，支持在「工具」→「进阶配置」→「脚本」中添加顶层 main(config) 函数并绑定至指定配置卡片覆写。',
    checkFocus: '重点核查脚本入口函数签名是否返回完整 config 对象、剔除节点时是否同步清理策略组引用、自定义直连规则是否通过 unshift 置于顶部优先匹配。',
    basis: '依据 FlClash 公开脚本覆写机制、mihomo 规则自上而下首条命中语义及日常订阅维护经验编写。',
    unknowns: '不同机场下发的原始策略组命名差异较大，示例脚本里的策略组名称需结合本人订阅文件中的实际名称核对替换。',
  },
  sections: [
    {
      id: 'why-override-not-edit',
      heading: '使用前准备：为什么不要直接手改远程订阅文件',
      paragraphs: [
        '刚用上 FlClash 的用户如果想把公司内网域名设为直连，或者觉得某个节点名称太乱想删掉几行公告节点，最直觉的动作往往是打开订阅配置文件直接编辑保存。短期来看确实立刻生效，但只要点击一次「更新订阅」或者等到定时自动刷新时间到达，机场服务器返回的新 YAML 就会毫不留情地把你手改过的文件整个覆盖掉。',
        '正确的维护姿势是把“外部数据源”和“个人定制层”彻底解耦。机场订阅负责提供最新节点入口、密钥和基础分流规则，而你的个性化修改全部放进独立的覆写（Override）或 JavaScript 脚本（Script）里。每次拉取订阅后，FlClash 会自动把完整配置对象送入脚本函数加工一遍，再交给 mihomo 核心加载运行，既保证了节点实时更新，又让个人规则长期稳如磐石。',
      ],
      list: [
        '确认机场控制台提供的是标准 Clash 或 mihomo YAML 订阅链接，而非单行 Base64 节点列表。',
        '提前看一眼自己订阅里的主力代理策略组准确名称（常见如 PROXY、节点选择 或机场品牌自定义名），脚本引用时需完全匹配。',
        '准备把修改拆分为小型、意图清晰的规则段，避免一次性复制来源不明的上百行网络脚本导致核心启动报错。',
        '修改覆写脚本前先通过「工具」→「备份与恢复」做一次本地压缩包快照，便于改错后几秒回滚。',
      ],
    },
    {
      id: 'suitable-scenarios',
      heading: '适用环境与覆写方式差异对照',
      paragraphs: [
        '如果你用过 Clash Verge Rev 或 Clash Party，可能习惯使用 YAML Merge 合并片段来改配置。而在 FlClash 中，动态脚本能力主要围绕 JavaScript 的顶层 `main(config)` 函数展开：程序会把解析后的整个配置变成 JS 对象传给 `main`，你用熟悉的数组操作、正则过滤和字段赋值处理完毕后再 `return config` 即可。这套方式在四端（包括 Android 手机）表现一致，且支持搭配 WebDAV 跨设备复用。',
      ],
      table: {
        headers: ['配置定制需求', '直接手改订阅文件', 'FlClash 图形覆写开关', 'JavaScript 覆写脚本'],
        rows: [
          ['更新订阅后是否保留', '否，会被新文件覆盖', '是，独立于远程订阅保存', '是，每次更新自动重新执行'],
          ['修改基础端口/日志/DNS', '不推荐，容易丢失', '非常适合，勾选即生效', '支持，适合需要条件判断时使用'],
          ['前置插入少量直连域名', '不推荐', '部分版本支持规则覆写项', '非常适合，`unshift` 精准置顶'],
          ['批量清洗公告/过期伪节点', '费时且每次都要重删', '无法动态按关键词清洗', '最擅长，`filter` 联动清理引用'],
        ],
      },
    },
    {
      id: 'step-by-step-script-setup',
      heading: '详细操作步骤：从导入订阅到绑定覆写脚本',
      paragraphs: [
        '把一套可靠的自定义配置跑起来，只需要按“导入基准订阅 → 编写脚本 → 绑定卡片 → 重载验证”四步完成。每一步都可以直接在 FlClash 界面里闭环操作，不需要安装额外的 Node.js 或外部编辑器。',
      ],
      ordered: [
        '打开 FlClash 进入「配置」页面，点击添加并选择从 URL 导入，粘贴机场给出的 Clash/mihomo 订阅链接，完成首次拉取后确认未弹出 YAML 语法错误。',
        '进入「工具」→「进阶配置」→「脚本」（不同小版本菜单措辞可能微调为扩展/脚本管理），点击新增按钮创建一个本地脚本并起一个辨识度高的名称，例如“日常规则与节点清洗”。',
        '将包含 `function main(config) { ... return config; }` 结构的 JavaScript 代码粘贴进去，仔细检查所有括号、逗号与引号闭合无误后点击保存。',
        '返回「配置」页面，找到目标订阅卡片右侧的更多菜单并进入「覆写」设置，将覆写类型切换至脚本模式并勾选刚刚创建的脚本。',
        '对订阅卡片执行一次手动更新或重启核心，随后切换至「代理」和连接记录页面检查伪节点是否已被过滤、自定义直连规则是否生效。',
      ],
    },
    {
      id: 'worked-example-js',
      heading: '实际操作示例：双机场订阅的节点清洗与直连置顶脚本',
      paragraphs: [
        '小周同时保留了一家主力专线机场和一家低价备用机场。主力订阅里混杂了“剩余流量：120 GB”“套餐到期：2027-01”“更新请访问官网”这类提示用假节点，经常干扰自动测速和视觉查找；同时他需要确保公司内网域名 `corp.internal`、家庭路由器 `router.lan` 永远走直连，并把某个特定开发文档站强制指派到自己的主力策略组。',
        '与其每次更新手动翻删，小周在 FlClash 中写入了下面这段实用脚本。脚本第一段安全兜底确保字段存在，第二段按关键词找出全部提示假节点并同步从 `proxies` 与每个 `proxy-groups` 中剔除引用，第三段则使用 `unshift` 把自定义直连与指定分流插到规则数组最顶部，确保不会被订阅末尾的兜底条目拦截。',
      ],
      codeBlock: 'function main(config) {\n  // 1. 安全初始化核心数组，避免原订阅缺字段导致报错\n  config.rules = Array.isArray(config.rules) ? config.rules : [];\n  config.proxies = Array.isArray(config.proxies) ? config.proxies : [];\n  const groups = Array.isArray(config[\'proxy-groups\']) ? config[\'proxy-groups\'] : [];\n\n  // 2. 清洗公告与剩余流量提示伪节点，并同步清理策略组引用\n  const noiseKeywords = [\'剩余流量\', \'到期\', \'官网\', \'重置\', \'建议更新\'];\n  const removedNames = new Set(\n    config.proxies\n      .filter((p) => p && p.name && noiseKeywords.some((kw) => p.name.includes(kw)))\n      .map((p) => p.name)\n  );\n\n  if (removedNames.size > 0) {\n    config.proxies = config.proxies.filter((p) => p && !removedNames.has(p.name));\n    for (const g of groups) {\n      if (Array.isArray(g.proxies)) {\n        g.proxies = g.proxies.filter((name) => !removedNames.has(name));\n      }\n    }\n  }\n\n  // 3. 在规则顶部插入高优先级自定义分流（将 PROXY 替换为实际策略组名）\n  const topRules = [\n    \'DOMAIN-SUFFIX,corp.internal,DIRECT\',\n    \'DOMAIN-SUFFIX,router.lan,DIRECT\',\n    \'IP-CIDR,192.168.0.0/16,DIRECT,no-resolve\',\n    \'DOMAIN-SUFFIX,developer.mozilla.org,PROXY\',\n  ];\n  config.rules.unshift(...topRules);\n\n  return config;\n}',
    },
    {
      id: 'config-details-and-order',
      heading: '配置说明：规则优先级、no-resolve 与策略组引用安全',
      paragraphs: [
        '写对脚本的关键不在语法花哨，而在于理解 mihomo 核心的两条铁律：一是规则数组严格按自上而下顺序匹配，第一条命中即刻执行并终止后续扫描；二是策略组（`proxy-groups`）绝不能引用一个已经被你从 `proxies` 里删除的节点名称，否则核心在校验阶段就会直接报错拒启。',
        '这也是为什么示例脚本里同时做了两层动作：先在 `removedNames` 集合里记录所有被删节点名，再遍历策略组剔除对应引用；而且对于局域网 IP 段规则加上了 `no-resolve` 参数，避免内核为了匹配一条纯 IP 规则而额外对每个普通域名多发起一次不必要的 DNS 解析，从而拖慢网页首包速度。',
      ],
      table: {
        headers: ['脚本处理细节', '常见错误写法', '正确工程做法', '可能引发的后果'],
        rows: [
          ['插入直连规则', '使用 `config.rules.push(...)` 追加到末尾', '使用 `config.rules.unshift(...)` 插到顶部', '末尾规则被订阅自带的 MATCH 兜底提前吞掉'],
          ['删除无用节点', '只过滤 `config.proxies` 数组', '同步从每个 `proxy-groups` 移除同名项', '内核启动提示 proxy not found 报错中断'],
          ['IP 网段规则', '省略 `no-resolve` 修饰参数', '对内网/直连 CIDR 规则附加 `no-resolve`', '域名请求触发多余 DNS 探测导致卡顿与泄漏'],
          ['脚本返回值', '修改完字段忘记写 `return config`', '始终在函数末尾显式返回完整对象', 'FlClash 无法取得有效配置对象而启动失败'],
        ],
      },
    },
    {
      id: 'troubleshooting-override',
      heading: '常见故障解决：脚本不生效与策略组报错定位',
      paragraphs: [
        '脚本写完后若出现订阅加载转圈、核心崩溃或规则看似没生效，按下面四条逐一比对通常都能在一两分钟内找到症结。',
      ],
      list: [
        '保存脚本后提示无法加载配置：检查是否把一个根本不存在的策略组名写进了自定义规则（例如订阅里叫「节点选择」，你却写了「PROXY」）；如果不确定组名，可以先打开原订阅的 `proxy-groups` 核对首项名称。',
        '全部节点被误删导致策略组空置：关键词过滤器写得太宽泛（例如误写了“香港”或“1x”这类常用词），会连同正常节点一并清除；应限定为绝对不会出现在正常线路里的公告词，或加入保护条件确保清理后数组非空。',
        '规则插进去了但流量没按预期直连：打开 FlClash 的实时连接面板刷新目标网站，核对实际命中记录。如果看到命中了更靠前的规则，说明订阅里已有优先级冲突项；如果根本没有域名记录，检查是不是系统代理排除项或浏览器缓存了旧解析。',
        '多端同步后另一台设备报错：不同订阅或旧版核心的字段兼容略有差异，若某台设备仅使用单机场且策略组名不同，建议不要把强绑定组名的脚本设为全局通用覆写，而是只绑定到对应的那一份订阅卡片。',
      ],
    },
    {
      id: 'security-remote-script',
      heading: '安全注意事项：警惕不明来源的远程覆写脚本',
      paragraphs: [
        'FlClash 允许通过远程 URL 导入脚本，这虽然方便了规则共享，但也带来了显著的供应链风险。JavaScript 覆写脚本拥有改写你整份代理配置文件的完整权限——包括把所有敏感银行域名悄悄重定向到陌生中转服务器，或者把你的 DNS 上游篡改至恶意解析端，甚至向配置里塞入未知外部出站节点。',
        '因此，安全底线十分明确：凡是自己看不懂逻辑的超长混淆脚本，或者网上匿名贴出的“万能神仙分流脚本”，一律不要直接导入主力日常环境；能用几十行明文、可逐行审阅的本地短脚本解决的需求，就绝不盲目订阅别人托管在公网上的黑盒 URL。同样，向公共在线转换网站提交含个人鉴权 Token 的机场订阅地址也是高危动作，尽量在 FlClash 本地完成全部编排。',
      ],
    },
    {
      id: 'summary-override',
      heading: '总结',
      paragraphs: [
        '掌握 FlClash 的 `function main(config)` 覆写脚本后，你再也不用担心机场更新订阅冲掉辛苦调好的内网直连规则，也无需每天在一堆广告提示假节点里翻找真正可用的线路。记住“数据源与定制层分离、前置规则用 unshift、删节点必清策略组引用、拒绝来源不明黑盒脚本”这四条准则，你的 FlClash 配置就会既清爽又长久可控。',
      ],
    },
  ],
  faq: [
    {
      q: '如果机场订阅策略组名字经常改动，覆写脚本怎么写才不容易报错？',
      a: '可以在脚本里动态读取第一个类型为 select 的代理策略组名称，而不是死板硬编码 PROXY。例如先用 `const mainGroup = groups.find(g => g.type === "select")?.name || "DIRECT";` 取值，确认拿到了合法组名再拼装进自定义代理规则中。这样即使更换了另一家命名习惯完全不同的机场，脚本也能稳妥兼容不崩盘。',
    },
    {
      q: 'FlClash 支持同时给一个订阅绑定多个覆写脚本吗？',
      a: '一般建议把针对同一份订阅的规则合并为一个结构清晰的主脚本统一维护，并按“字段兜底 → 节点清洗 → 策略组微调 → 顶部规则注入 → DNS 覆盖”的固定顺序书写。这样可以直观掌控执行先后次序，避免多个分散脚本各自修改 `config.rules` 或 `config.dns` 时出现意料之外的覆盖冲突，排障时也只需检查一个入口文件。',
    },
    {
      q: '为什么我在脚本里改了 DNS 对象，但 FlClash 运行时还是按旧的解析走？',
      a: '这种情况常见于全局设置与单订阅覆写互相抢占。请在 FlClash 的「工具」→「进阶配置」→「DNS」里检查是否同时开启了应用层面的强制 DNS 覆写开关，并核查脚本返回的对象中 `config.dns.enable` 是否已显式设为 `true`。排障时可以先暂时关闭应用层全局 DNS 覆盖，只留脚本侧或只留界面侧一种来源，观察日志确认真实生效者后再定稿。',
    },
  ],
  relatedLinks: [
    { label: 'FlClash 客户端完整档案', path: '/clients/flclash/' },
    { label: '上一篇：四端下载核验与首次启动', path: '/clients/flclash/cross-platform-install-setup/' },
    { label: '下一篇：DNS 解析与连接故障排查', path: '/clients/flclash/dns-and-connection-fixes/' },
    { label: 'WebDAV 同步与配置备份教程', path: '/clients/flclash/webdav-sync-and-backup/' },
    { label: 'Mihomo Party（Clash Party）对比', path: '/clients/mihomo-party/' },
  ],
};
