export default {
  code: 'CY-CT-SFB2',
  clientId: 'surfboard',
  seriesOrder: 2,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/surfboard/',
  activeNavPath: '/clients/',
  url: '/clients/surfboard/policy-groups-and-split-rules/',
  category: 'Surfboard',
  badge: '策略分流',
  verifiedAt: '2026-12-26',
  title: 'Surfboard 策略组编排与 Rule-Set / Domain-Set 分流实战',
  seoTitle: 'Surfboard 策略组与分流规则配置实战｜机场测一测',
  metaDescription: '系统讲解 Surfboard 的 select、url-test、fallback 与 load-balance 四类策略组机制，对比 RULE-SET 与 DOMAIN-SET 性能差异，并附远程开发者分流配置实战。',
  summary: '把 Surfboard 的策略调度与规则匹配机制讲透：厘清四大代理组适用边界与不可人工覆盖规则，拆解自上而下顺序匹配的常见陷阱，展示如何用 DOMAIN-SET 降低手机内存开销并配合 PROCESS-NAME 实现应用级精细分流。',
  geoSnapshot: {
    whatIsIt: '针对 Surfboard 进阶用户的策略组架构与分流规则维护手册，聚焦多出口容灾与移动端低开销规则集选型。',
    publicFacts: 'Surfboard 官方手册定义 select、url-test、fallback 与 load-balance 等代理组类型，其中 fallback 与 load-balance 不允许人工覆盖当前选定项；规则区块支持 DOMAIN、DOMAIN-SUFFIX、DOMAIN-KEYWORD、IP-CIDR、GEOIP、PROCESS-NAME、RULE-SET、DOMAIN-SET 与 FINAL。',
    checkFocus: '避免将宽泛关键词或 GEOIP 规则错放在精确域名之上、区分纯域名列表使用 DOMAIN-SET 以降低内存占用、留意 fallback 组的节点排列顺序。',
    basis: '依据 manual.getsurfboard.com 关于 Proxy Group 与 Rule 的语法规范及 Android 内存回收特性整理。',
    unknowns: '不同网络运营商和不同时段的真实延迟波动剧烈，url-test 的最优节点切换频次需结合实际 tolerance 与 interval 参数实测微调。'
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备与规划思路',
      paragraphs: [
        '在默认订阅已经可以顺畅上网之后，多数用户很快会遇到更细腻的需求：希望常用海外开发文档走最稳的主节点而不是随便漂移，希望视频站点独立切换高带宽地区，同时要求公司内部办公网与银行软件百分百绕开代理。想把这些要求落进 Surfboard，靠的并不是堆砌成百上千条零散条目，而是先把策略组角色与规则优先级设计清楚。',
        '开始编辑前，建议先确认自己当前的配置文件不是处于受限的远端覆盖模式。如果你的托管文件头部带有严格更新标记，直接手改原文件很快会被定时刷新冲掉；更稳健的习惯是先在配置列表另存一份本地测试副本，把分组命名与规则顺序打磨成熟后，再决定是否长期作为主力本地配置维护，或者结合服务商提供的自定义规则入口回填。',
        '准备阶段同时需要清理一份明确的业务清单：哪些应用或域名必须绑定固定出口（例如风控严格的在线工具账号），哪些只需要低延迟自动优选，哪些属于内网测试段，还有哪些大规模纯域名表可以拆分为独立远程规则集。想清楚这四个篮子，后面的文本书写就能做到条理分明。'
      ],
      list: [
        '先备份当前可用的原始配置文件，在独立测试副本中调整规则与分组。',
        '梳理需固定出口 IP 的关键业务，避免它们混入自动测速组导致频繁跳区触发风控。',
        '提前记下需要按应用定向处理的安卓包名（如调试浏览器或特定客户端）。',
        '确认远程规则集链接使用可信 HTTPS 地址，且在当前网络环境下可以正常拉取更新。'
      ]
    },
    {
      id: 'environment',
      heading: '适用环境与移动端规则负载考量',
      paragraphs: [
        '与拥有数十 GB 内存的台式电脑不同，安卓手机必须时刻兼顾续航与后台保活压力。Surfboard 虽采用轻量原生引擎，但一旦在同一份配置文件中引入十几个动辄数万行的混合规则集，启动解析耗时和常驻内存都会明显攀升，在后台切回前台时更容易被系统低内存回收机制终止。',
        '这套策略组与规则精简方法同样适用于 Android 平板、安卓墨水屏设备以及通过本地副本长期维护规则的双持用户。对于平时只装少量海外应用的入门用户，其实只需一个手动选择组、一个自动优选组外加简明国内直连与兜底规则就已绰绰有余，切忌盲目追求动辄几百行的复杂模板。',
        '同时还要留意规则更新频率与流量消耗。手机经常在 Wi-Fi 与蜂窝数据之间切换，给每一条远程 RULE-SET 或 DOMAIN-SET 设置过短的 update-interval 会造成后台反复下载校验，既费电又可能拖慢节点启动响应。一般稳定规则集维持每天更新一次即可满足绝大多数日常场景。'
      ],
      table: {
        headers: ['策略组类型', '核心调度逻辑', '能否手动临时覆盖', '典型使用场景'],
        rows: [
          ['select', '完全按用户界面点选的节点或子组转发', '支持', '主力日常出口、需固定地区的 AI 与流媒体账号'],
          ['url-test', '按测速周期探测并切至延迟最低的可用项', '一般用于自动优选子组', '对出口 IP 变动不敏感的网页浏览与常规查询'],
          ['fallback', '按书写顺序检测，主项失效时自动顺延备项', '不支持人工覆盖', '注重连续在线的 SSH、文档协作与高可用业务'],
          ['load-balance', '在组内多个节点间随机分散出站请求', '不支持人工覆盖', '多连接并发场景，但不适合要求 IP 一致的登录会话']
        ]
      }
    },
    {
      id: 'steps',
      heading: '配置策略组与分流规则的详细操作步骤',
      paragraphs: [
        '搭建一套清晰的 Surfboard 路由体系，可以按“先造容器、再写路线、最后验命中”的三步法推进。第一步是在 Proxy Group 区块先定义底层自动组，例如把同地区或同品质的节点编入 url-test 或 fallback 组，并合理设置 interval 与 tolerance 参数。设置容差阈值非常实用，它能防止两个延迟仅相差几毫秒的节点反复来回切换，从而降低长连接抖动。',
        '第二步是在上层建立面向业务的 select 分组，把刚才建好的自动组以及单节点、内置策略 DIRECT 或 REJECT 纳入候选列表。这样一来，平时可以挂在自动优选上省心使用，一旦发现某站点对当前自动出口不太友好，在仪表盘点两下就能精准切换到指定单节点，不必动辄改动整份文本文件。',
        '第三步则是编写并排列 Rule 区块。务必牢记 Surfboard 的核心裁决原则：自上而下逐条扫描，命中第一条立即停止。因此顺序安排必须遵循“从具体到宽泛”的铁律，先放本地内网 IP-CIDR 与特定精确域名，再放应用包名分流与主题 RULE-SET，紧接着安排大规模纯域名 DOMAIN-SET 与 GEOIP 地区判断，最后用唯一的 FINAL 规则托底。'
      ],
      list: [
        '设计分组命名时采用简洁可辨识的标识（如 Main、Auto-HK、Failover-Work、Media），方便在手机窄屏仪表盘快速识别。',
        '为 url-test 设置合适的 tolerance（例如 50 毫秒）与探测周期（如 300 秒），避免频繁无意义切换节点。',
        '配置 fallback 组时将稳定性最高的主节点写在第一位，次级线路顺次排列在后面。',
        '将包含复合条件的外部清单引用为 RULE-SET，将海量纯域名广告或直连清单引用为 DOMAIN-SET。',
        '在涉及海外解析容易被本地抢答污染的关键域名规则末尾，酌情加上 force-remote-dns 选项。',
        '保存修改后回到首页触发一次连接重建，随后逐个访问不同类别的站点并在请求日志核对实际命中行。'
      ]
    },
    {
      id: 'example',
      heading: '实际操作示例：远程开发者的多分组低开销分流模板',
      paragraphs: [
        '来看一个贴近日常研发工作的实战案例：某工程师在安卓手机上既要处理国内即时通讯与企业内网审批，又要稳定查看 GitHub、海外技术社区与文档视频，偶尔还会用手机 SSH 客户端排查测试机状态。若全走单一自动测速组，SSH 长连接容易在节点切换时突然断开，视频流量又会挤占工作线路带宽。',
        '下面的脱敏示例展示了如何把上述诉求拆解得井井有条：工作与 SSH 类域名交给按序故障转移的 WorkFallback 组，普通海外资料与社区交给可手动切到 AutoLowLatency 的 MainProxy 组，流媒体站点单独落入 MediaSelect 组，公司内网与常用国内包名则直连放行。其中纯域名大表改用 DOMAIN-SET 引用，确保常驻内存保持克制。'
      ],
      codeBlock: `[Proxy Group]
# 顶层业务分组（支持在界面手动切换）
MainProxy = select, AutoLowLatency, WorkFallback, Node-HK-01, Node-SG-01, DIRECT
MediaSelect = select, Node-SG-01, Node-JP-01, AutoLowLatency, DIRECT

# 底层自动优选与故障回退分组
AutoLowLatency = url-test, Node-HK-01, Node-SG-01, Node-JP-01, url=http://www.gstatic.com/generate_204, interval=300, tolerance=50
WorkFallback = fallback, Node-HK-01, Node-SG-01, url=http://www.gstatic.com/generate_204, interval=300, timeout=5
MultiExit = load-balance, Node-SG-01, Node-JP-01

[Rule]
# 1. 本地内网与特定开发域名优先直连
IP-CIDR, 10.10.0.0/16, DIRECT
IP-CIDR, 192.168.0.0/16, DIRECT
DOMAIN, intranet.company.example, DIRECT

# 2. 按安卓应用包名定向分流（以占位包名示意）
PROCESS-NAME, com.example.sshclient, WorkFallback

# 3. 精确业务域名与远端解析强制约束
DOMAIN-SUFFIX, github.com, WorkFallback, force-remote-dns
DOMAIN-SUFFIX, example-video.tv, MediaSelect

# 4. 混合条件列表用 RULE-SET，大规模纯域名用 DOMAIN-SET
RULE-SET, https://example.com/rules/work-mixed.list, WorkFallback, update-interval=86400
DOMAIN-SET, https://example.com/rules/ad-domains.txt, REJECT, update-interval=86400
DOMAIN-SET, https://example.com/rules/cn-domains.txt, DIRECT, update-interval=86400

# 5. 地理归属判断与最终兜底
GEOIP, CN, DIRECT
FINAL, MainProxy`
    },
    {
      id: 'config-notes',
      heading: '配置说明：规则类型差异与内存优化取舍',
      paragraphs: [
        '在 Surfboard 官方语法中，RULE-SET 与 DOMAIN-SET 看似只是名字不同，底层处理开销却相差甚远。RULE-SET 允许混合书写精确域名、后缀、关键词、网段以及复合规则，解析器必须保留更复杂的数据结构来逐项核验；而 DOMAIN-SET 仅接受纯域名条目，去掉了正则与多分支判断后，查找速度极快且内存占用大幅缩减，尤其适合动辄几万条的广告拦截列表或境内常用域名集合。',
        '同样值得注意的还有 force-remote-dns 与 no-resolve 这类规则修饰逻辑的直觉差异。如果在一条域名规则上附加 force-remote-dns，意味着跳过先在本地解析目标域名这一步，直接把域名连同连接请求交由远端代理节点去解析，这对于规避本地错误 DNS 应答或确保海外 CDN 就近分配非常有帮助。另一方面，对于写在 IP-CIDR 之前却尚未解析域名的请求，无谓的域名解析会增加首包延迟，排布顺序时尽量把域名规则集中在 IP 类规则上方，先完成域名分流再交由网段或 GEOIP 判断。',
        '此外，官方文档明确提醒 fallback 与 load-balance 两种自动分组在界面上禁止人工覆盖选中节点。很多新手看到策略页里无法点击切换某项时误以为软件卡死或权限出错，其实这是设计使然：如果希望临时指定单节点，应当像上文示例那样在外层套一个 select 分组，把自动组作为可选项之一。'
      ],
      table: {
        headers: ['规则关键字', '匹配对象', '相对性能与放置建议'],
        rows: [
          ['DOMAIN', '完全一致的完整域名', '匹配最快，应置顶用于修正个别误判站点'],
          ['DOMAIN-SUFFIX', '目标域名及其全部子域名', '最常用的站点分流写法，置于关键词与网段前'],
          ['DOMAIN-KEYWORD', '域名字符串中任意包含的子串', '易产生误伤，尽量少用且范围要足够具体'],
          ['PROCESS-NAME', '发起请求的 Android 应用包名', '适合把特定工具绑定到独立稳定组或强制直连'],
          ['DOMAIN-SET', '外部纯域名大列表', '低内存高效率，优先承载海量域名或拦截名单'],
          ['RULE-SET', '外部混合类型规则列表', '兼容性全面但占用偏高，建议合并精简并设长更新周期'],
          ['GEOIP / FINAL', '目标 IP 国家代码与剩余全部流量', '务必放在区块最底部，防止截断上方专属业务规则']
        ]
      }
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：规则不生效、误伤直连与切换抖动',
      paragraphs: [
        '写完规则却发现目标网页没按预期出口走，九成以上是顺序冲突惹的祸。比如把一条宽泛的关键词规则放在前面，或者提前命中了某个庞大外部 RULE-SET 里的通配项，都会导致排在后面的精确指令根本没有机会被执行。排查时最可靠的办法不是凭感觉猜，而是打开仪表盘里的请求日志，复现一次访问后点开那条记录，上面会清晰注明该请求实际命中的是哪一条规则与策略组。',
        '如果配置了 load-balance 后发现部分海外平台频繁要求重新登录或弹出异常验证，说明目标服务对会话期间的源 IP 稳定性非常敏感。负载均衡会把连续的多个子请求随机分发给不同地区节点，瞬间切换出口地址极易触发风控。把该域名改指回固定单节点或 select 分组即可立刻缓解。',
        '另一个常见现象是引用外部规则集后手机开机或重连变慢，甚至出现规则集下载失败提示。此时先核对 URL 是否在当前网络下可达：若规则集托管在本身需要代理才能访问的境外仓库，初次加载时就会陷入“没有规则就拉不到规则”的死锁。尽量把核心直连与代理节点规则本地化或选用可稳定直连访问的可信镜像地址，并在测试阶段先检查更新间隔设置。'
      ],
      list: [
        '修改规则后没有变化：确认编辑的是当前正在激活的配置，且已经断开重连使新配置重新载入。',
        'fallback 或 load-balance 点不动：这是官方设计的正常行为，如需人工干预应在外层包裹 select 分组。',
        '频繁自动跳节点导致通话或 SSH 中断：调大 url-test 的 tolerance 容差，或将长连接业务迁移至 fallback 组。',
        '域名规则意外触发慢加载：检查是否误用了过于庞大的混合 RULE-SET，尝试替换为轻量化 DOMAIN-SET。'
      ]
    },
    {
      id: 'security',
      heading: '安全注意事项：审慎引入第三方远程规则集',
      paragraphs: [
        '远程 RULE-SET 与 DOMAIN-SET 虽然省去手动维护的麻烦，但它们本质上把一部分流量指挥权交给了规则列表维护者。如果随手引用来源不明的第三方列表，一旦远端仓库被恶意修改或劫持，攻击者就能悄悄把金融、邮箱或代码托管平台的流量导向错误策略甚至劫持站点。',
        '安全实践中建议只采纳知名度高、长期公开透明且使用 HTTPS 传输的规则集，定期留意仓库更新动态；对敏感办公域名与网银类地址，则应显式写入配置文件最顶部的本地 DIRECT 规则，确保即便外部列表日后变动，也不会覆盖掉这些关键直连边界。'
      ]
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '优秀的 Surfboard 分流配置追求的不是规则行数多么夸张，而是职责明确、顺序严谨与资源克制。利用 select 提供人工掌控入口，用 url-test 与 fallback 分别解决低延迟优选与业务连续性问题，再通过 DOMAIN-SET 压低移动端内存负担，大多数复杂网络诉求都能在几十行清晰文本内优雅解决。',
        '完成策略组与规则精简后，下一步非常值得检视的是 DNS 解析安全与跨设备共享场景，确保不仅路由走向精准，域名查询本身同样干净可控。'
      ]
    }
  ],
  faq: [
    {
      q: '在 Surfboard 里应该优先用 url-test 还是 fallback 管理主力节点？',
      a: '取决于你更看重最低延迟还是连接稳定。浏览普通网页、查阅文档或看视频时，url-test 会定期选出当前响应最快的节点，体感更敏捷；而对于 SSH 终端、语音会议或频繁触发风控的登录账号，fallback 更稳妥，因为它只要首选节点还能连通就不会轻易切换出口，从而最大限度保持长连接与出口 IP 的一致性。'
    },
    {
      q: '为什么把广告拦截大列表改成 DOMAIN-SET 后手机感觉轻快不少？',
      a: '广告拦截列表通常由成千上万条纯域名构成。如果把它当成混合型 RULE-SET 载入，引擎需要为每条记录构建包含条件类型的通用匹配结构，冷启动解析更慢且占用更多内存；改成专门针对纯域名优化的 DOMAIN-SET 后，数据结构更紧凑、检索耗时明显下降，在后台驻留时也更不易被安卓系统回收。'
    },
    {
      q: 'load-balance 策略组适合用来加速下载单线程文件吗？',
      a: '通常不能直接提升单线程下载速度。load-balance 是把不同的网络请求随机分散到多个节点上，而不是把单一 TCP 数据流拆开叠加带宽。只有在多线程并发请求较多、且目标网站不介意客户端出口 IP 不断变化时它才具有分流意义；需要稳定账号登录态的服务切勿交由负载均衡组处理。'
    },
    {
      q: '规则末尾必须保留 FINAL 规则吗？如果漏写了会怎样？',
      a: '强烈建议始终在 Rule 区块最末尾保留一条明确的 FINAL 规则。它的作用是承接所有未被前方条目命中的未知流量，决定默认是交由主力代理组还是本地直连。如果省略了收尾判断，遇到新兴域名或冷门服务时很容易出现预期之外的路由行为，增加后续排障难度；常规分流环境多将其指向手动选择组或直连策略。'
    }
  ],
  relatedLinks: [
    { label: 'Surfboard 安装与导入教程', path: '/clients/surfboard/install-and-surge-profile-import/' },
    { label: '加密 DNS 与 USB 热点共享', path: '/clients/surfboard/encrypted-dns-and-usb-hotspot/' },
    { label: '分应用绕过与后台保活', path: '/clients/surfboard/per-app-bypass-and-keepalive/' },
    { label: 'Surfboard 客户端档案', path: '/clients/surfboard/' },
    { label: 'FlClash 客户端档案', path: '/clients/flclash/' }
  ]
};
