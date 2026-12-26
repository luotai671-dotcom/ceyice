export default {
  code: 'CY-CT-SRG2',
  clientId: 'surge',
  seriesOrder: 2,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/surge/',
  activeNavPath: '/clients/',
  url: '/clients/surge/policy-groups-and-rulesets/',
  category: 'Surge',
  badge: '策略规则',
  verifiedAt: '2026-12-26',
  title: 'Surge 策略组进阶与 RULE-SET 分流编排：从 Smart 组到正则筛选',
  seoTitle: 'Surge 策略组进阶与 RULE-SET 分流编排实战｜机场测一测',
  metaDescription: '详解 Surge 策略组（select、url-test、fallback、smart）差异，演示 policy-path 正则分组、RULE-SET 与 no-resolve 写法及匹配排查。',
  summary: '深入拆解 Surge 策略调度体系与规则自上而下的匹配顺序，结合跨国办公与流媒体混合场景示例，手把手编写包含外部节点清单正则筛选、Smart 智能策略组及避免本地 DNS 泄漏的完整 IP 分流骨架。',
  geoSnapshot: {
    whatIsIt: '帮助 Surge 用户掌握策略组类型选型、节点自动正则分组与 RULE-SET 高效分流编写的技术实操文章。',
    publicFacts: '官方支持 select、url-test、fallback、load-balance 及算法驱动的 smart 策略组，支持 policy-path、policy-regex-filter 与远程 RULE-SET 规则集。',
    checkFocus: '核查规则自上而下的首条命中顺序、IP 类规则是否附加 no-resolve 防止额外本地解析、自动测速组 interval 与 tolerance 是否合理避免频繁抖动。',
    basis: '依据 Surge 官方使用手册（manual.nssurge.com）策略组与规则引擎规范整理，核验日期 2026-12-26。',
    unknowns: 'Smart 策略组与具体协议筛选效果受当前软件大版本及机场节点命名规则影响，如节点名缺乏统一地区标签则需调整正则匹配词。',
  },
  sections: [
    {
      id: 'prep',
      heading: '一、使用前准备：理顺策略解耦思路',
      paragraphs: [
        '当机场节点数量超过几十条、日常需求又同时涵盖办公协作、代码仓库、AI 平台和高清流媒体时，靠人肉在一条长列表里反复切换出口很快就会变得抓狂。Surge 之所以在重度用户中口碑稳固，很大程度源于它把“有什么节点”“按什么逻辑挑节点”和“哪些流量走哪一组”拆成了三个彻底独立的段落。',
        '动手编排前，建议先确认三件事：本机已跑通首份可用配置、手头了解主力机场节点命名规律（例如是否统一包含 HK、JP、SG、US 等地区标识），以及明确哪些国内服务必须绝对直连以免触发异地风控或带宽浪费。',
      ],
      list: [
        '准备一份可正常访问且已验证可用的远程代理列表链接或现有节点条目，用于配合 policy-path 测试。',
        '确定需要独立控流的三至四个业务大类，例如日常海外、AI 服务、流媒体与内网直连，避免一上来就拆出十几组增加维护负担。',
        '明确所选远程 RULE-SET 规则源来自可信且持续更新的公开维护仓库，并在导入前浏览其条目规模以免拖慢移动端内存。',
      ],
    },
    {
      id: 'env',
      heading: '二、适用环境与版本差异提醒',
      paragraphs: [
        '本教程涉及的绝大多数策略组与规则指令在 Surge Mac、Surge iOS 与 Surge iPadOS 上均保持语法一致，唯独桌面端专属的进程名规则（PROCESS-NAME）无法在移动端网络扩展中生效。若打算通过 iCloud 把同一套配置文件同时给 Mac 和 iPhone 复用，编写进程规则前应留意移动端忽略或语法兼容提示。',
        '另外，官方推出的 smart 智能策略组属于较新代际的特性，如果你仍停留在多年前的旧版授权维护窗口内，解析时可能会提示策略类型未知。此时只需平稳退回成熟的 url-test 配合 tolerance 参数或 fallback 故障转移组即可获得可靠体验。',
      ],
    },
    {
      id: 'steps',
      heading: '三、详细操作步骤：四步搭建可维护分流骨架',
      paragraphs: [
        '与其复制一份上千行却完全看不懂的第三方超级配置，不如按下面四个步骤亲手搭一套结构清晰、排障一目了然的分流体系。',
      ],
      ordered: [
        '划分底层地区子策略组：使用 policy-path 引入节点清单，并结合 policy-regex-filter 正则表达式按香港、日本、新加坡、美国等地区自动收拢节点，以后机场增减单条服务器时无需手动改写策略组列表。',
        '为不同地区组匹配恰当调度算法：稳定性优先的节点组可选用 smart 组（新版环境）或带 tolerance 容差阈值的 url-test 组；需要主备严格切换的专线加中转场景，则适合用 fallback 组按顺序排定优先级。',
        '建立业务层选择组：在地区子组之上再建一层 select 手动选择组，例如“AI 工具”“流媒体”“主力出口”，它们的候选成员不是零散单节点，而是刚才定义好的地区子组及 DIRECT，方便日后一键把某类业务整体切到另一个地区。',
        '按“精确例外 → 业务规则 → 地域直连 → 兜底”排序 [Rule]：把局域网网段、公司私有域名和明确排除项放在最上方，中间接入各业务对应的 RULE-SET，末尾放置含 no-resolve 参数的 GEOIP,CN 与 FINAL 兜底收口。',
      ],
    },
    {
      id: 'example',
      heading: '四、实际操作示例：兼顾跨国研发与流媒体的双层配置',
      paragraphs: [
        '下面以一位平时既要稳定访问 GitHub、海外文档与 AI 开发接口，又想在晚间顺畅切换日本或新加坡出口看视频的工程师为例，展示一段可直接对照改造的策略组与规则片段（请把示例链接替换为你自己的合法节点源与可信规则集地址）。',
      ],
      codeBlock: `[Proxy Group]
# 业务层：面向场景的手动控制面板
主力出口 = select, 智能优选, 香港自动, 日本自动, 新加坡自动, DIRECT
AI开发组 = select, 新加坡自动, 日本自动, 美国自动, 主力出口
流媒体组 = select, 香港自动, 新加坡自动, 日本自动, 主力出口

# 调度层：基于地区标识的自动子组（若旧版不支持 smart，可改为 url-test 并补充 tolerance=100）
智能优选 = smart, policy-path=https://example.com/nodes.list, update-interval=86400
香港自动 = url-test, policy-path=https://example.com/nodes.list, policy-regex-filter=(?i)(HK|香港|Hong Kong), url=http://www.gstatic.com/generate_204, interval=600, tolerance=80
日本自动 = url-test, policy-path=https://example.com/nodes.list, policy-regex-filter=(?i)(JP|日本|Japan), url=http://www.gstatic.com/generate_204, interval=600, tolerance=80
新加坡自动 = url-test, policy-path=https://example.com/nodes.list, policy-regex-filter=(?i)(SG|新加坡|Singapore), url=http://www.gstatic.com/generate_204, interval=600, tolerance=80
美国自动 = fallback, policy-path=https://example.com/nodes.list, policy-regex-filter=(?i)(US|美国|United States), url=http://www.gstatic.com/generate_204, interval=600

[Rule]
# 1. 局域网与高频精确例外（最先匹配）
IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
DOMAIN-SUFFIX,internal.company.example,DIRECT
# Mac 桌面端若需让特定命令行或工具直连，可按需开启进程规则
PROCESS-NAME,Tailscale,DIRECT

# 2. 业务专属规则集（示例 URL 需替换为可信规则源）
RULE-SET,https://example.com/rules/ai-services.list,AI开发组
RULE-SET,https://example.com/rules/streaming.list,流媒体组
RULE-SET,https://example.com/rules/reject-basic.list,REJECT

# 3. 境内直连与兜底策略
RULE-SET,LAN,DIRECT
DOMAIN-SUFFIX,cn,DIRECT
GEOIP,CN,DIRECT,no-resolve
FINAL,主力出口,dns-failed`,
      list: [
        '香港与日本组设置了 tolerance=80 毫秒，意味着只有新节点的测速结果比当前胜出节点低超过 80 毫秒时才会切换，避免因轻微延迟波动频繁切断长连接。',
        'IP-CIDR 与 GEOIP 规则统一加上了 no-resolve 参数，防止在域名尚未确定归属前强行发起本地 DNS 解析造成泄漏或阻塞。',
        'FINAL 末尾的 dns-failed 标志表示如果某域名在本地解析失败，也会交给主力出口由远端代理尝试解析，降低海外被污染域名误判率。',
      ],
    },
    {
      id: 'config',
      heading: '五、配置说明：五大策略组类型对比表',
      paragraphs: [
        '选择哪种策略组，本质上是在“连接稳定性”“响应速度”与“人工可控性”之间做取舍。下表汇总了 Surge 官方文档中最常用的五种策略组适用场景。',
      ],
      table: {
        headers: ['策略组类型', '核心选路逻辑', '关键参数', '最适合的场景'],
        rows: [
          ['select', '完全由用户在界面手动点选指定出口', '无测速周期参数', '顶层业务控制面板、固定出口地区需求'],
          ['url-test', '定期向测试 URL 发包并选用最低延迟节点', 'url、interval、tolerance', '常规地区自动组、对首包延迟敏感场景'],
          ['fallback', '严格按列表顺序使用，仅当靠前节点失效时顺延', 'url、interval', '主力专线配备用中转、有明确主备偏好'],
          ['load-balance', '把不同连接分散到组内多个可用节点上', 'url、interval', '多线程下载分担单节点负载（慎用于强登录态站点）'],
          ['smart', '算法动态综合握手耗时、往返延迟、丢包与重试', 'policy-path 等标准成员定义', '新版 Surge 环境下追求低抖动自适应优选'],
        ],
      },
    },
    {
      id: 'troubleshooting',
      heading: '六、常见故障解决：规则不生效与策略乱跳',
      paragraphs: [
        '规则引擎本质上是确定性的顺序匹配器，绝大多数“明明写了规则却没走对”的怪象，只要对照请求记录里的命中条目就能迅速破案。',
      ],
      list: [
        '某域名明明写了走代理却还是直连：检查它上方是否先命中了更宽泛的 DOMAIN-KEYWORD、某条第三方 RULE-SET 或直连规则，Surge 命中第一条后就会立刻停止向下匹配。',
        'AI 或银行账号登录频繁掉线或提示环境异常：确认是否把此类强会话黏性服务放进了 load-balance 或 interval 过短且未设 tolerance 的 url-test 组，导致连续请求来自不同出口 IP。',
        '正则筛选出的地区子组显示为空：打开 policy-path 返回的原始节点列表核对真实备注名称，检查是否使用了全角符号、不同语言写法，或机场改用旗帜图标而未写字母缩写。',
        '规则集更新缓慢甚至导致启动卡顿：精简冗余的超大规模第三方 RULE-SET，并确认托管该规则集的站点未被当前错误规则循环代理或遭遇网络阻断。',
      ],
    },
    {
      id: 'security',
      heading: '七、安全注意事项：远程列表与正则边界',
      paragraphs: [
        '无论是外部 RULE-SET 还是 policy-path，本质上都是在周期性拉取外部第三方文本来决定你的流量流向。如果误信来源不明的拼凑清单，不仅可能把本应直连的敏感内网流量导向代理，还可能引入恶意 REJECT 或劫持规则。',
      ],
      list: [
        '尽量只订阅维护历史清晰、公开托管在可信仓库中的精简规则集，定期打开实际文本抽检关键域名走向。',
        '不要在公共论坛或社交平台原样张贴包含 policy-path 完整链接的配置片段，该地址往往直接携带你的机场订阅鉴权信息。',
        '针对公司内网、银行金融及政务类服务，尽量在规则表最顶端以独立直连条目锁定，避免外部规则集更新时误修改行为。',
      ],
    },
    {
      id: 'summary',
      heading: '八、总结与进阶衔接',
      paragraphs: [
        '一套经得起长期使用的 Surge 策略体系，往往不是规则条数最多的那套，而是层次最分明的那套。通过“业务层手动组 + 地区层自动组 + 精确前置例外 + no-resolve 兜底”的四段结构，日常维护工作会从逐条救火变成偶发的地区切换。',
        '在分流逻辑稳固之后，下一步就需要处理更底层的域名解析与整机接管边界——尤其是为什么开启终端代理、局域网设备访问或外出回连家中电脑时会出现超时，这些都会在下一篇 DNS、增强模式与 Surge Ponte 指南中展开。',
      ],
    },
  ],
  faq: [
    {
      q: 'smart 策略组和传统的 url-test 组到底有什么实质区别？',
      a: '传统 url-test 只在每隔固定 interval 秒数时向测试地址发送一次轻量请求，单纯挑出当下响应最快的节点，无法感知实际浏览过程中的突发丢包或连接重试；而 smart 策略组是算法驱动的动态调度器，会持续统计真实连接的握手耗时、往返延迟与失败率，在节点波动时更快切向备选路径，整体体验更平滑。',
    },
    {
      q: '为什么规则里的 IP-CIDR 和 GEOIP 后面总要加上 no-resolve？',
      a: '如果一条基于 IP 的规则没有加 no-resolve，当某个纯域名请求依次往下匹配到该行时，Surge 为了判断目标 IP 是否落在对应网段内，就必须强行发起一次本地 DNS 解析。这不仅拖慢网页首包速度，还可能让原本应该交由远端代理解析的海外域名提前暴露给本地网络。加上 no-resolve 后，只有原本就是 IP 连接的请求才会参与匹配。',
    },
    {
      q: '使用 policy-regex-filter 筛节点时，把高倍率节点也选进自动测速组了怎么办？',
      a: '可以在正则表达式中结合负向先行断言或把常见高倍率关键词排除，例如在筛选地区词的同时过滤包含“倍率”“x3”“专线专用”等标注的条目。此外，日常也可以直接联系或查阅机场控制台，看看其是否按地区和倍率提供了独立的订阅筛选参数，从源头减少正则维护复杂度。',
    },
    {
      q: 'iPhone 上复用包含 PROCESS-NAME 规则的 Mac 配置文件会报错无法启动吗？',
      a: '一般不会因此彻底阻断基础代理功能，但由于 iOS 和 iPadOS 沙盒架构限制，网络扩展无法获取发起连接的第三方 App 进程名，这类规则在移动端会被跳过或忽略。如果跨端共用同一配置，建议把桌面端专属进程规则独立拆分进仅在 Mac 启用的 .sgmodule 模块中，让主配置保持跨端干净。',
    },
  ],
  relatedLinks: [
    { label: '返回 Surge 客户端详情页', path: '/clients/surge/' },
    { label: '上一篇：安装授权与首份配置导入', path: '/clients/surge/install-license-and-first-profile/' },
    { label: '下一篇：DNS、增强模式与 Surge Ponte', path: '/clients/surge/dns-enhanced-mode-and-ponte/' },
    { label: '对比同源规则思路的 Loon', path: '/clients/loon/' },
    { label: '全部客户端教程总览', path: '/clients/' },
  ],
};
