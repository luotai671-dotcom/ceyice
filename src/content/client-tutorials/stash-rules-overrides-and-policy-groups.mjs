export default {
  code: 'CY-CT-STH2',
  clientId: 'stash',
  seriesOrder: 2,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/stash/',
  activeNavPath: '/clients/',
  url: '/clients/stash/rules-overrides-and-policy-groups/',
  category: 'Stash',
  badge: '规则覆写',
  verifiedAt: '2026-12-26',
  title: 'Stash 分流规则、Override 覆写与策略组编排指南',
  seoTitle: 'Stash 分流规则、Override 覆写与策略组编排指南｜机场测一测',
  metaDescription: '详解 Stash 的 .stoverride 无损覆写机制、#!replace 替换语法、rule-providers 分类行为以及 select 与 url-test 策略组编排实践。',
  summary: '解决机场订阅每次刷新就冲掉自定义规则的痛点，系统讲解 Stash 中 Override 模块化覆写、rule-providers 的 domain/ipcidr/classical 选型以及四类策略组的合理分工，并给出办公与家庭内网分流示例。',
  geoSnapshot: {
    whatIsIt: '帮助用户建立“订阅归订阅、定制归覆写”长期维护架构的 Stash 规则与策略组实战教程。',
    publicFacts: 'Stash 覆写使用 .stoverride YAML 格式且优先级高于基础订阅；字典键默认递归合并，显式 #!replace 指令可整段替换；rule-providers 支持 domain、ipcidr、classical 三种 behavior。',
    checkFocus: '核实多层覆写文件是否存在 dns 或 rules 互相打架、IP 规则是否合理附带 no-resolve、策略组名称是否与引用的节点和 RULE-SET 目标完全一致。',
    basis: '依据 stash.wiki 关于 Override、Rule Providers 与 Proxy Groups 的公开语法规范整理。',
    unknowns: '不同机场原订阅的策略组命名千差万别，示例中的组名须按个人实际订阅文件替换后生效。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备与核心心法',
      paragraphs: [
        '许多 Stash 用户在刚连上网的头几天兴致勃勃地打开主配置文件，一口气加了二十条公司内网域名和流媒体分流规则，结果次日早上机场订阅自动更新，全部心血被服务器返回的新文本静默抹除。想要摆脱这种反复手工补丁的恶性循环，第一步就是彻底改变维护观念：远程托管订阅只能当作上游节点池和基础骨架，任何属于你个人的分流逻辑都必须落到独立的 Override 覆写文件里。',
        '动手编写覆写之前，先打开当前正在运行的主订阅文件，抄下三个关键信息：一是默认主代理策略组的精确名称（注意区分中文空格与大小写），二是机场自带了哪些 `rule-providers` 键名以免重名冲突，三是哪些域名或局域网网段确实需要长期直连。提前做好这份小清单，能避免后续覆写加载时出现“找不到目标策略组”的尴尬报错。',
      ],
      list: [
        '已按入门流程成功导入一份语法合法、可正常联网的基础 Clash YAML 订阅。',
        '记下主订阅里常用策略组的准确名称（如总代理组、地区自动测速组或直连策略）。',
        '梳理个人需要固化的例外规则，按功能拆分成办公内网、规则集合与 DNS 三类小型模块。',
        '准备纯文本编辑习惯，确保缩进统一使用两个英文空格且不混入中文逗号。',
      ],
    },
    {
      id: 'env',
      heading: '适用环境与策略组类型选型',
      paragraphs: [
        '这套模块化覆写架构在 iOS、iPadOS 与 macOS 上通用，尤其适合同时打理多台苹果设备、偶尔切换公司网络与家庭宽带、或者喜欢针对特定应用精细分配出口地区的用户。Stash 原生支持四类经典 `proxy-groups` 调度方式，合理搭配它们比把几十个节点全塞进一个巨型列表里好用得多。',
      ],
      table: {
        headers: ['策略组类型', '切换机制', '常见参数与特点', '推荐适用场景'],
        rows: [
          ['select', '完全由用户手动点选', '切换直观稳定，不会在会话中途突然跳 IP', 'AI 平台会话、流媒体固定地区、主入口切换'],
          ['url-test', '按周期测速自动择优', '需搭配 url 与 interval，延迟较低优先', '日常网页检索、GitHub 下载与轻量资讯浏览'],
          ['fallback', '按顺序探测故障回退', '主节点正常时绝不乱跳，挂掉才顺位顶上', '远程 SSH 终端、长时间视频会议或稳定长连接'],
          ['load-balance', '按策略把请求分散到多节点', '可提升并发下载分散度，但出口 IP 不固定', '不敏感的批量资源拉取，不建议用于登录敏感业务'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '详细操作步骤：编写并启用模块化覆写',
      paragraphs: [
        'Stash 的 `.stoverride` 文件本质上仍是 YAML 文本，开头通常携带 `name`、`desc` 等元信息字段方便在界面里辨识。以下五步带你从零建起第一套不怕订阅更新冲刷的个人覆写体系。',
      ],
      ordered: [
        '在 Stash 中进入覆写管理页面，选择新建本地覆写，先为单一目标命名（例如“办公内网与NAS直连”），避免把所有改动塞进一个动辄几百行的大杂烩文件。',
        '按 YAML 格式填写 `name`、`desc` 描述头，再编写需要叠加的 `rule-providers`、`proxy-groups` 或 `rules` 片段；若仅想覆盖某一顶层段而不保留原订阅里的旧条目，在该键名后加上 `#!replace` 指令。',
        '保存本地覆写后检查界面是否给出语法异常红字提示；如果存在提示，优先核查冒号后是否漏掉空格、列表短横线是否对齐。',
        '在覆写列表中开启刚刚创建的条目开关；若同时启用了多份覆写，留意它们的加载顺序，确保专门负责全局直连兜底的覆写不会被其他泛匹配规则抢走优先级。',
        '返回仪表盘重新加载配置，访问目标内网地址与常规境外站点，打开连接明细页面逐条核对命中的规则来源与实际走出的策略组名称。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：隔离办公内网、家庭 NAS 与开发规则',
      paragraphs: [
        '想象一个很常见的混合办公场景：读者白天在公司连接企业 Wi-Fi 访问 `*.corp.internal` 内部系统，晚上回家需要直连内网 `192.168.50.0/24` 网段里的 NAS 存储盘，同时希望开发文档和特定 AI 服务走手动固定的新加坡或日本节点。借助下面这份小型 `.stoverride` 文件，即使机场每周重构三次主订阅，他的核心直连与开发分组依然纹丝不动。',
        '演示示例把纯域名列表定义为 `domain` 行为，把内网网段匹配交给 `ipcidr` 并在引用时附带 `no-resolve` 标志，从而防止本应走代理的未知域名在匹配 IP 规则前被迫做一次多余的本地解析。',
      ],
      codeBlock: `name: 办公与家庭内网分流补丁
desc: 固定公司内部域名、家庭 NAS 网段与高频规则集，订阅刷新不丢失

rule-providers:
  dev-proxy-domain:
    type: http
    behavior: domain
    format: yaml
    url: https://example.com/rules/dev-domain.yaml
    path: ./rules/dev-domain.yaml
    interval: 86400
  lan-private-cidr:
    type: http
    behavior: ipcidr
    format: yaml
    url: https://example.com/rules/private-cidr.yaml
    path: ./rules/private-cidr.yaml
    interval: 86400

rules:
  - DOMAIN-SUFFIX,corp.internal,DIRECT
  - IP-CIDR,192.168.50.0/24,DIRECT,no-resolve
  - RULE-SET,lan-private-cidr,DIRECT,no-resolve
  - RULE-SET,dev-proxy-domain,节点选择`,
    },
    {
      id: 'config-notes',
      heading: 'rule-providers 三种 behavior 与合并指令说明',
      paragraphs: [
        '编写覆写时最容易被忽视的性能细节，是 `rule-providers` 中的 `behavior` 选型以及 `#!replace` 的作用边界。下面表格对照了三类规则集合行为的真实差异，方便你针对不同体量的清单做出更省内存的决策。',
      ],
      table: {
        headers: ['behavior 类型', '适用清单内容', '匹配效率与内存开销', '常见搭配参数'],
        rows: [
          ['domain', '纯域名与域名后缀集合', '按树形索引优化，加载快且占用低，推荐主力使用', 'format: yaml / text / mrs'],
          ['ipcidr', '纯 IPv4 或 IPv6 网段集合', '网段检索效率高，不会误判非 IP 字符串', '引用时常配 no-resolve'],
          ['classical', '混合域名、关键字、IP 的传统规则', '解析与常驻开销相对偏高，仅用于少量复合清单', '避免加载数万行超大文件'],
        ],
      },
      list: [
        '字典合并特性：覆写与原订阅同属字典结构（如 `rule-providers`）时默认执行递归合并，仅替换同名子键，不误删原订阅其他条目。',
        '整段替换指令：当原订阅里某组配置彻底不合心意时，可在键名后写上 `#!replace`，例如 `rule-providers: #!replace` 会直接清空旧定义并用覆写内容取而代之。',
        '规则顺序铁律：流量自上而下逐条比对，一旦命中立刻停止并转发，因此更精确的内网域名和直连例外应当尽量排在泛规则与 `MATCH` 之前。',
      ],
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：覆写生效异常与规则冲突',
      paragraphs: [
        '当你叠加了超过两份覆写却发现某个网站既不直连也不走预期节点时，通常不是引擎坏了，而是规则顺序或目标策略组出现了隐性冲突。以下几种典型现象可以直接按对应思路收窄排查范围。',
      ],
      list: [
        '开启覆写后提示目标策略组不存在：原订阅把主组改名了（比如从“节点选择”改成了“Proxy”），打开连接或配置日志确认精确组名并同步修改覆写文件即可。',
        'NAS 或打印机地址突然超时：检查是否漏写 `IP-CIDR,192.168.50.0/24,DIRECT,no-resolve`，或在多份覆写里误用了 `#!replace` 把原订阅自带的局域网绕过规则冲掉了。',
        '远程 rule-provider 长期拉取失败：部分托管在境外代码站上的规则文件在弱网下无法直连下载，可在对应 provider 下检查 `proxy` 字段配置或改用可靠可访问的源地址，同时调高 `interval` 避免频繁重试。',
        '每次修改覆写后仍看到旧走向：先断开再重连一次主开关，确保新配置已完成内存编译；若仍走旧通道，关闭其他非必要覆写执行二分法隔离测试。',
      ],
    },
    {
      id: 'security',
      heading: '安全注意事项：审慎引入第三方覆写',
      paragraphs: [
        '社区里流传着大量宣称“一键全能优化”的远程 `.stoverride` 链接，但远程覆写本身拥有修改 DNS 上游、篡改规则走向甚至挂载 JavaScript 脚本的高权限。一旦远程作者仓库被盗或恶意修改，你的客户端在后台静默自动更新后就会把流量引导至不明节点，甚至拦截敏感 API 响应。',
        '更稳妥的工程实践是只订阅少量你亲自读过源码、长期信誉清晰的规则集，而把真正涉及核心策略和内网拓扑的覆写文件保存在本地或自己控制的私有云盘中。如果确实想参考某个开源覆写，可以先复制内容审阅确认无异常 `script-providers` 与陌生代理出口，再精简成自己的本地版本。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '把个人需求从机场主订阅里抽离出来，是长期用好 Stash 最省力也最不容易翻车的分水岭。通过“职责单一的小型 `.stoverride` 文件 + 合理搭配 `select`/`url-test`/`fallback` 策略组 + 优先使用 `domain`/`ipcidr` 行为的 `rule-providers`”，你既能随时无痛刷新机场节点更新，又能牢牢掌控办公内网、家庭设备与重点海外服务的分流边界。下一步建议继续了解如何用轻量磁贴与 iCloud 同步，把这套规则秩序优雅地带到你的全部苹果设备。',
      ],
    },
  ],
  faq: [
    {
      q: '覆写文件里的 rules 和原订阅里的 rules 冲突时谁的优先级更高？',
      a: 'Stash 在加载阶段会以基础订阅为底稿，再按启用顺序叠加各份覆写文件，因此覆写中声明的规则优先级高于基础订阅。不过如果同时启用了多份覆写且彼此包含相互矛盾的域名条目，后加载或排在最上方的具体命中项将决定最终走向，排错时建议先逐个关闭其他覆写验证。',
    },
    {
      q: '为什么我加了一条 IP-CIDR 直连规则，打开网页前反而变卡了？',
      a: '如果在这条 IP 网段规则末尾忘记加上 no-resolve 参数，每当一个域名尚未命中前面的域名规则时，客户端就不得不先向 DNS 发起真实解析拿到 IP 后才能判断是否落入该网段，这既拖慢了海外站点的首包响应，也可能制造不必要的本地 DNS 查询。给纯 IP 规则补上 no-resolve 通常即可解决。',
    },
    {
      q: '日常访问 AI 工具和流媒体，为什么不推荐用 url-test 自动测速组？',
      a: 'url-test 会根据周期性测速结果自动切换到延迟最低的节点。对于普通浏览这很省心，但对于风控敏感的 AI 平台或严格校验地区的流媒体服务来说，会话中途出口 IP 突然跨地区跳动很容易触发登录复核、对话中断或提示地区受限。这类服务更适合交给 select 手动组固定可靠节点。',
    },
  ],
  relatedLinks: [
    { label: '返回 Stash 详情页', path: '/clients/stash/' },
    { label: '上一篇：安装核验与 YAML 导入', path: '/clients/stash/install-and-clash-yaml-import/' },
    { label: '下一篇：磁贴脚本与 iCloud 同步', path: '/clients/stash/tiles-scripts-and-apple-sync/' },
    { label: 'Surge 客户端对比', path: '/clients/surge/' },
    { label: 'iPadOS 客户端专区', path: '/clients/ipados/' },
  ],
};
