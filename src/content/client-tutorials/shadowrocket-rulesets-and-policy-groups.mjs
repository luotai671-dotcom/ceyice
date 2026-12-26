export default {
  code: 'CY-CT-SR7',
  clientId: 'shadowrocket',
  seriesOrder: 7,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/shadowrocket/',
  activeNavPath: '/clients/',
  url: '/clients/shadowrocket/rulesets-and-policy-groups/',
  category: 'Shadowrocket',
  badge: '策略规则',
  verifiedAt: '2026-12-26',
  title: 'Shadowrocket 规则集与策略组：自动测速切换、地区分流与内存瘦身',
  seoTitle: 'Shadowrocket规则集与策略组教程｜url-test、fallback与RULE-SET实战｜机场测一测',
  metaDescription: '解析 Shadowrocket 中 Proxy Group 策略组（select、url-test、fallback）与 RULE-SET 规则集用法，实现按需选线并控内存。',
  summary: '当节点多达几十条、又希望流媒体走新加坡而 AI 工具固定走美国或日本时，靠手动点选既累又易出错。本篇详解 RULE-SET 外部规则集引用与五大策略组编排逻辑，演示正则自动归集节点与主备容灾写法，同时教你规避大规则集引发的 iOS 后台扩展内存强杀问题。',
  geoSnapshot: {
    whatIsIt: '面向进阶用户的 Shadowrocket 自动化分流指南，聚焦 RULE-SET 外部规则集引用与 Proxy Group 策略组编排。',
    publicFacts: 'Shadowrocket 在 [Proxy Group] 段落支持 select、url-test、fallback、load-balance 与 random 等策略类型，并支持在 [Rule] 段落通过 RULE-SET 引用远程规则列表。',
    checkFocus: '避免在同一配置文件内叠加重复的庞大 RULE-SET、合理设置 url-test 探测间隔防止频繁切节点和费电、以及确保规则中引用的策略组名称大小写完全匹配。',
    basis: '依据 Shadowrocket 配置文件 Proxy Group 与 Rule-Set 公开写法及 iOS 网络扩展资源边界整理。',
    unknowns: '远程规则集的更新时效与条目准确度由第三方维护仓库决定，实际节点自动切换灵敏度受所选测速 URL 与当地网络波动影响。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：何时需要引入规则集与策略组',
      paragraphs: [
        '如果你平时只有几条固定节点、只关心“国内直连、海外走代理”，其实前面第三篇的基础分流就已经绰绰有余。但当你的需求升级到“想让某类 AI 平台固定使用美国出口、海外流媒体优先走新加坡、办公代码库自动挑最稳的日本或香港节点，而且某条节点挂了还能自动替补切换”时，规则集（RULE-SET）和策略组（Proxy Group）的价值就会立刻显现。',
        '简单来说，RULE-SET 是把成百上千条同主题域名打包成一份可复用的外部清单，省得你手写几千行；而 Proxy Group 则是一个虚拟的“调度台”，把一组真实节点按规则包裹成一个逻辑名称，以后规则里只需要写上这个调度台名字，就能自由切换整组出口而无需逐行改规则。',
      ],
      list: [
        '确保已在首页导入包含多地区节点的可信订阅，且节点备注名带有清晰的地区关键词（如香港、日本、美国、新加坡）。',
        '确认当前已克隆出一份本地主力 .conf 配置文件用于编辑，避免直接改动会自动刷新的远程模板。',
        '在心里明确自己真正需要独立选线的场景数量，建议移动端日常保持在 3 至 6 个策略组之间最为清爽。',
      ],
    },
    {
      id: 'environment',
      heading: '适用环境与五大常用策略组类型对照',
      paragraphs: [
        'Shadowrocket 的策略组引擎在 [Proxy Group] 段落中定义了几种常见调度方式，选对类型能同时兼顾可用性、稳定性与手机续航。',
      ],
      table: {
        headers: ['策略组类型', '核心调度逻辑', '最适合的使用场景', '使用注意点'],
        rows: [
          ['select', '完全由用户手动在组内点选节点或子策略组', '主力总出口、AI 服务固定地区、流媒体指定地区', '灵活性最高，配合下层自动组使用体验最好。'],
          ['url-test', '定时并发访问指定 URL，自动挑选响应最快节点', '同地区多条节点中自动择优、日常高速访问', '探测间隔不宜过短，避免频繁切换导致网页断流或登录重验。'],
          ['fallback', '按列表顺序逐个探测，优先用第一个可用节点', '主备容灾切换，保证主力稳时绝不乱跳 IP', '比 url-test 更适合对 IP 变动敏感的登录会话或远程工具。'],
          ['load-balance', '在组内多个节点间按规则分散转发不同连接', '多节点并行的常规无状态静态资源拉取', '会造成同一网站的登录态看到多个出口 IP，易触发风控，慎用于 AI 与网银。'],
          ['random', '随机选取组内节点发起请求', '极少数不依赖固定会话的测试场景', '日常主力浏览不推荐使用，故障复现困难。'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '详细操作步骤：搭建“主备容灾 + 场景分流”策略架构',
      paragraphs: [
        '下面以手机端最稳妥也最省电的三层结构为例，带你一步步搭出既能按平台分流、又不会乱切 IP 的策略组与规则集组合。',
      ],
      subsections: [
        {
          id: 'step-groups',
          heading: '第一步：定义按场景区分的 Proxy Group',
          paragraphs: [
            '打开配置页里克隆好的本地文件，选择“编辑纯文本”（或进入“代理分组”表单页面逐个新建）。推荐先建一个手动总控组（例如 `PROXY` 或 `日常出口`），再为自己真正高频使用的特定需求建一到两个独立组（例如 `AI工具` 与 `流媒体`），最后再配一个 `自动择优` 或 `故障回退` 子组。对于没有固定地区偏好的普通站点走自动/回退组，对于极看重 IP 一致性的 AI 登录与账号后台则用 `select` 锁死在单地区节点上。',
          ],
        },
        {
          id: 'step-regex',
          heading: '第二步：用正则筛选动态吸纳订阅节点',
          paragraphs: [
            '手工往策略组里一条条填入节点名称不仅麻烦，而且服务商一改名字或新增节点就得重填。Shadowrocket 支持利用 `policy-regex-filter` 参数按关键词自动筛选首页订阅里的匹配节点！例如想把所有含“日本”或“JP”的节点自动归入日本组，只需写上对应正则匹配表达式，订阅更新后新节点就会自动入组，非常省心。',
          ],
        },
        {
          id: 'step-ruleset',
          heading: '第三步：在 [Rule] 段引用精选外部 RULE-SET',
          paragraphs: [
            '切到 [Rule] 段落，利用 `RULE-SET,规则集HTTPS链接,对应策略组名称` 的格式引用外部清单。顺序依然遵守自上而下优先匹配：最顶层先放你的个人精确直连例外和私有网段；中间层放体积精简的 AI 服务规则集、常用流媒体规则集与海外通用清单；下层放中国大陆规则集与带 `no-resolve` 的 `GEOIP,CN,DIRECT`；最末行放置 `FINAL,日常出口,dns-failed` 或 `FINAL,日常出口`。',
          ],
        },
        {
          id: 'step-interval',
          heading: '第四步：调优测速周期与验证命中走向',
          paragraphs: [
            '对于包含 `url-test` 或 `fallback` 的策略组，强烈建议把 `interval` 探测间隔设在 600 秒（10 分钟）左右，并设置合适的 `tolerance` 容忍差值（例如 50–100 毫秒）——这样只有当备用节点明显优于当前节点超过容忍值时才会切换，避免因为几毫秒抖动就把你正在进行的长连接或视频流踢断。保存后记得回配置页点“测试规则”核对几类目标域名，确保确实命中了新建立的策略组。',
          ],
        },
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：兼顾稳态会话与自动容灾的配置片段',
      paragraphs: [
        '这段配置示范展示了如何在同一个 Shadowrocket 文件内协同使用手动策略组、自动容灾回退组、正则节点过滤以及带 `no-resolve` 保护的规则集引用。示例中的规则集 URL 仅作占位说明，实际使用时请替换为自己核查过、来源透明且体积精简的可信维护链接。',
      ],
      codeBlock: `[Proxy Group]
# 1. 手动总控组（默认日常流量出口）
日常出口 = select, 故障回退, 自动择优, 日本节点, 美国节点, DIRECT

# 2. 对 IP 稳定性敏感的场景组：坚持手动 select 锁定区域
AI服务 = select, 美国节点, 日本节点, 日常出口
流媒体 = select, 新加坡节点, 日本节点, 美国节点, 日常出口

# 3. 容灾与测速子组（interval=600 减少后台唤醒耗电）
自动择优 = url-test, url=http://cp.cloudflare.com/generate_204, interval=600, timeout=5, tolerance=80
故障回退 = fallback, 日本节点, 美国节点, url=http://cp.cloudflare.com/generate_204, interval=600, timeout=5

# 4. 利用正则自动归集首页订阅中的地区节点
日本节点 = select, policy-regex-filter=(日本|JP|Tokyo|Osaka)
美国节点 = select, policy-regex-filter=(美国|US|Los Angeles|San Jose)
新加坡节点 = select, policy-regex-filter=(新加坡|SG|Singapore)

[Rule]
# 个人精确直连例外永远放在最高优先级
DOMAIN-SUFFIX,corp.example.cn,DIRECT
IP-CIDR,192.168.0.0/16,DIRECT,no-resolve

# 引用精简外部规则集（请替换为本人核验过的可信规则源）
RULE-SET,https://rules.example.org/ai-services.list,AI服务
RULE-SET,https://rules.example.org/streaming.list,流媒体
RULE-SET,https://rules.example.org/china-direct.list,DIRECT

# 兜底大陆 IP 与默认走向
GEOIP,CN,DIRECT,no-resolve
FINAL,日常出口`,
    },
    {
      id: 'config-notes',
      heading: '配置说明：移动端规则集瘦身与防重复要点',
      paragraphs: [
        '桌面端电脑动辄拥有几十 GB 内存，挂上二十份庞大规则集也面不改色；但 iPhone 与 iPad 分配给后台 NEPacketTunnelProvider 的内存配额极其苛刻。不少用户从电脑搬运了十几条全量规则集，涵盖全球所有冷门网站和数十万条广告拦截域名，结果客户端刚开启不久就频频触发闪退掉线。',
        '移动端精简原则非常明确：第一，同类主题只留一份权威精简源，不要同时挂载三套高度重叠的国内域名列表或广告规则；第二，若目标规则集本身已经覆盖了某平台主域名后缀，就不要再单独叠加上千条明细域名；第三，在规则集更新周期上不必频繁每小时拉取，日常稳定后每周或手动刷新一次即可。',
      ],
      list: [
        '策略组引用必须严丝合缝：Rule 里写的策略名必须与 [Proxy Group] 等号左侧名称一字不差。',
        '避免循环嵌套：不要让 A 组引用 B 组、同时 B 组又反过来把 A 组列为成员，否则会导致解析异常。',
        '测速 URL 尽量轻量：使用返回 204 无内容状态码的轻量检测地址，既省流量又降低误超时。',
        '谨慎对待 load-balance：在涉及账号登录、支付验证或大模型对话的策略组中绝不启用负载均衡。',
      ],
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：策略组空列表、规则集拉取失败与疯狂跳线',
      paragraphs: [
        '策略组与外部规则集引入了动态逻辑，出错时最常见的表现是列表显示空项、规则加载报错或节点频繁切换打断长连接。',
      ],
      table: {
        headers: ['常见异常', '高概率原因', '修复思路'],
        rows: [
          ['地区策略组展开后一个节点也没有', '正则关键词与机场实际命名不匹配（如机场用英文全拼或简写）', '查看首页真实节点命名规律，补充正则分支，例如同时匹配 HK 与 香港。'],
          ['配置加载失败提示策略未定义', '[Rule] 引用的策略组名称拼错，或误删了对应策略组', '全文对照等号左侧名称与规则末尾策略字段，消除空格与繁简混用差异。'],
          ['RULE-SET 更新一直报错或超慢', '规则源域名本身受阻，或链接已 404 迁移失效', '在浏览器核实原始列表是否仍可访问，必要时替换为其他可信维护源或转为本地精简条。'],
          ['聊着 AI 或看视频每隔几分钟就断一次', 'url-test 的 interval 过短且没设 tolerance，节点反复横跳', '改用 fallback 或手动 select 固定地区组，或将容忍差值提高并拉长探测间隔。'],
        ],
      },
    },
    {
      id: 'security',
      heading: '安全注意事项：把控外部规则源供应链信任',
      paragraphs: [
        '引用外部 RULE-SET 实际上是把一部分域名路由决策权定期交给远端服务器。如果这个规则源托管在某个无人监管的个人短链或来历不明网盘上，一旦原地址失守或被悄悄改成把银行、邮箱域名导向恶意中转策略，普通用户很难第一时间察觉。因此挑选规则集时，务必优先选择长期公开维护、文本结构清晰可审阅的来源，并定期打开纯文本检查内容是否符合预期。',
        '若某个规则集文件格式中夹带了多余脚本或未知重定向指令，应当立刻剔除，绝不为了追求“全自动”牺牲对自身流量的可掌控性。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '合理的规则集与策略组能把 Shadowrocket 从手动挑节点的工具升级为安静聪明的流量调度员：用 `select` 稳住敏感账号地区、用 `fallback` 做主备无缝容灾、用 `policy-regex-filter` 随订阅自动更新地区列表，并牢牢守住移动端“规则精简不臃肿”的底线。配置调到最顺手的状态后，千万别忘了学会安全地备份与跨设备迁移，这正是本系列最后一篇教程的核心主题。',
      ],
    },
  ],
  faq: [
    {
      q: 'url-test 和 fallback 在实际体验上最大区别是什么？',
      a: 'url-test 永远追求当下延迟数字最低的节点，哪怕差距不大也可能切换；而 fallback 只要当前排名靠前的首选节点还连通可用，就绝不会主动切换到后面备用节点。对普通查资料来说两者都顺手，但如果你在用远程桌面、SSH 或 AI 对话，fallback 的稳定性通常明显更好。',
    },
    {
      q: '为什么我照着教程加了正则过滤，保存后策略组却提示报错？',
      a: '常见原因有两个：一是使用了中文全角括号或中文竖线导致正则语法解析失败；二是该正则匹配到了零个节点而未留任何兜底项。先检查括号和竖线均为英文半角符号，并确认首页当前订阅里的节点备注确实包含对应关键词。',
    },
    {
      q: 'Shadowrocket 的 RULE-SET 和桌面 Clash 的 rule-providers 能直接通用吗？',
      a: '不能直接不加区分地混用。桌面 Clash 的 rule-providers 常见 YAML 缩进文件或 mrs 二进制压缩格式，而 Shadowrocket 识别的是纯文本逐行分流列表（每行如 DOMAIN-SUFFIX,example.com）。引用外部清单时，务必确认下载下来的是适用于小火箭或 Surge 风格的纯文本列表文件。',
    },
    {
      q: '配置页里一次性启用了五六个远程规则集，会明显增加手机耗电吗？',
      a: '只要规则集总条目控制在合理范围且更新周期不是过分高频，正常待机时的额外耗电非常有限。真正耗电并容易引发后台断流的是两件事：一是动辄几十万行的庞大正则黑名单导致网络扩展内存吃紧、反复重启；二是把 url-test 测速间隔设成几秒钟一次，导致无线网卡持续被唤醒。',
    },
  ],
  relatedLinks: [
    { label: '上一篇：连接失败原因与解决', path: '/clients/shadowrocket/connection-failure-fixes/' },
    { label: '下一篇：配置备份与迁移', path: '/clients/shadowrocket/backup-and-device-migration/' },
    { label: '前置：规则配置与分流', path: '/clients/shadowrocket/rules-and-split-routing/' },
    { label: '返回 Shadowrocket 详情页', path: '/clients/shadowrocket/' },
    { label: '对比备选：Stash', path: '/clients/stash/' },
  ],
};
