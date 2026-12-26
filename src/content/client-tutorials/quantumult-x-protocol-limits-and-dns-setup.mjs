export default {
  code: 'CY-CT-QTX4',
  clientId: 'quantumult-x',
  seriesOrder: 4,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/quantumult-x/',
  activeNavPath: '/clients/',
  url: '/clients/quantumult-x/protocol-limits-and-dns-setup/',
  category: 'Quantumult X',
  badge: '协议解析',
  verifiedAt: '2026-12-26',
  title: 'Quantumult X 协议支持边界与 DNS 精细配置：客观看待新协议滞后与防污染方案',
  seoTitle: 'Quantumult X 协议支持与 DNS 配置指南｜新协议滞后与 DoH 防污染｜机场测一测',
  metaDescription: '如实核查 Quantumult X 在 VLESS、Hysteria 2 与 TUIC v5 等现代协议上的适配进度及相对 sing-box、Shadowrocket 的滞后现实，并详解 dns 段落与 DoH 定制技巧。',
  summary: '客观盘点 Quantumult X 闭源原生引擎的真实协议支持与滞后边界，如实对比其与 sing-box、Shadowrocket 在 TUIC v5 及前沿实验协议上的差异，帮助用户判断何时保留圈 X 或准备备用客户端，并给出一套兼顾国内访问速度与抗污染能力的 dns 段落配置法。',
  geoSnapshot: {
    whatIsIt: '客观剖析 Quantumult X 协议兼容边界与 DNS 分流防污染配置的技术对照指南。',
    publicFacts: 'App Store 历史更新已陆续引入 VLESS（1.5.0 起）及 Hysteria 2 等主流协议，但闭源引擎更新节奏相对保守，TUIC v5 与部分前沿实验性传输变体仍欠缺原生覆盖；支持 server、doh-server 与按域名分流解析。',
    checkFocus: '购买或续费机场前务必核对节点协议与已装版本更新日志是否一致，并在 dns 段落合理区分国内常规上游、加密 DoH 上游与 dns_exclusion_list。',
    basis: '依据 App Store 官方更新日志公开条目、Quantumult X sample.conf 的 DNS 规范及与 sing-box、Shadowrocket 的公开协议覆盖对比整理。',
    unknowns: '闭源软件未来版本是否以及何时新增特定新协议并无公开时间表，实际解析延迟受所在宽带运营商路由策略影响。'
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：放下滤镜，先核对协议清单再谈调优',
      paragraphs: [
        '在中文互联网上，关于 Quantumult X 的评价常常走向两个极端：一边是怀念它早年精致界面和重写脚本生态的老用户，一边是觉得它“早就跟不上新协议”的开源内核派。客观来做技术选型，既不该否定它在常规分流和 HTTP 审查上的成熟度，更不能为了情怀掩盖闭源原生商业引擎在前沿协议适配节奏上的客观滞后。',
        '动手调整 DNS 和排查节点连通性之前，请先做一件最务实的检查：登录你的机场后台查看主力节点实际使用的协议名称和传输参数（例如是 Shadowsocks、Trojan、VMess，还是 VLESS+Reality、Hysteria 2、TUIC v5 甚至更新的分段传输变体），同时打开手机上的 App Store 商品页 id1443988620 核对当前已安装 Quantumult X 的版本与更新日志。把客户端与服务端能力对齐，能省去大量盲目怀疑网络环境的无效排查时间。'
      ],
      list: [
        '确认当前已安装的 Quantumult X 已升级到 App Store 最新可用版本，避免用数年前的旧版测试新协议。',
        '从机场帮助文档核实所购套餐是否包含圈 X 不支持的新兴实验协议或定制参数（如 TUIC v5）。',
        '准备两个稳定的国内常规 DNS 地址与可选的加密 DoH 地址，避免仅依赖单一未知第三方公共解析器。',
        '确认本地宽带或移动蜂窝网络是否真正具备可用 IPv6 出口，以便决定是否启用 no-ipv6 减少无效等待。'
      ]
    },
    {
      id: 'env',
      heading: '适用环境与协议跟进横向对照',
      paragraphs: [
        '为什么开源引擎往往能更快落地新传输协议？原因很直观：像 sing-box 这类开源通用核心直接面向社区协作，上游协议作者或贡献者提交补丁后很快就能进入测试分支并同步到各平台客户端；而 Shadowrocket 在苹果生态商业工具中也以高频跟进新协议参数著称。相比之下，Quantumult X 采用独立闭源维护模式，开发者需要在协议稳定、内存控制与历史功能兼容之间做更保守的取舍，因此新协议落地的节奏通常慢半拍。',
        '下面这张对照表依据公开资料与 App Store 版本记录整理，帮助你一眼看清常见协议在当前时间点的兼容预期。涉及极新参数或机场魔改握手字段时，仍须以实机更新日志与订阅拉取结果为准。'
      ],
      table: {
        headers: ['协议或特性', 'Quantumult X 兼容现状', '对比 sing-box / Shadowrocket', '实务选型建议'],
        rows: [
          ['Shadowsocks / VMess / Trojan', '原生支持成熟稳定', '三者均已完整支持', '常规中转与专线机场可放心使用'],
          ['VLESS 与 Reality', '后续更新已引入（1.5.0 起加入 VLESS）', '前沿扩展参数跟进通常更及时', '核对圈 X 版本并留意机场非标准扩展字段'],
          ['Hysteria 2', '后续版本已陆续补齐原生支持', '拥塞参数与更新选项通常更灵活', 'UDP 受限宽带下需结合运营商 QoS 实测'],
          ['TUIC v5', '公开资料下仍无原生内置支持', 'sing-box 与 Shadowrocket 已较早涵盖', '若主力机场依赖 TUIC，建议直接换客户端'],
          ['新兴实验性传输与抗探测变体', '闭源跟进节奏明显滞后，排期不透明', '开源生态与高频商业端适配更快', '对前沿协议有刚需者优先准备备用工具']
        ]
      }
    },
    {
      id: 'steps',
      heading: '详细操作步骤：排查协议不兼容与重建干净 DNS',
      paragraphs: [
        '如果你接入机场后遇到部分节点正常、另一批标注新型协议的节点全部消失或报错，同时国内域名偶发解析缓慢，可以按下面五步系统排查并重写一份干净的 dns 段落。'
      ],
      list: [
        '第一步，核实节点缺失究竟是订阅格式问题还是协议不支持。先检查 Quantumult X 版本号是否为最新，再观察更新订阅时的解析提示；如果机场同时标注了 Shadowsocks、Trojan 与 TUIC 节点，拉取后恰好只有 TUIC 条目消失，就属于典型的协议覆盖边界，而非链接损坏。',
        '第二步，评估客户端取舍策略。如果机场绝大多数主力线路都是 Shadowsocks、Trojan 或标准 VLESS/Hysteria 2，继续使用 Quantumult X 毫无问题；如果机场正把核心入口全面迁向圈 X 尚未支持的最新传输协议，与其强行折腾转换，不如直接同时部署原生支持更全的 Shadowrocket 或 sing-box 官方应用（SFI）作为补充。',
        '第三步，在配置文件的 dns 段落梳理基础解析链路。移除年代久远、早已失效或延迟极高的陌生公共解析地址，保留一到两个国内可靠常规上游负责日常默认解析，并按需要搭配加密 DoH 上游降低中间环节篡改风险。',
        '第四步，针对特殊内网或特定容易解析偏移的域名配置精细分流解析。利用 server=/domain/IP 的语法，把公司内网域名、家庭 NAS 内部后缀或特定国内云盘域名固定交给对应的可信解析服务器处理，防止错误走到海外或被污染返回异常 IP。',
        '第五步，审慎调整 no-system、no-ipv6 与 dns_exclusion_list 三个辅助项。切换配置保存后重开隧道，打开网络活动记录访问国内外测试网站，观察域名解析耗时与最终命中规则是否干净利落。'
      ]
    },
    {
      id: 'example',
      heading: '实际操作示例：兼顾国内速度与防污染的 DNS 片段',
      paragraphs: [
        '下面是一段结构清晰、没有冗余堆砌的 dns 与相关 general 联动示范。它的思路很朴素：用国内高速常规解析打底保障境内直连应用秒开就近 CDN，用可选的加密 DoH 上游强化关键域名解析隐私，同时借助 dns_exclusion_list 保护需要真实 IP 地址而非占位 IP 映射的特定服务与内网设备。'
      ],
      codeBlock: `; Quantumult X DNS 与解析例外配置示例（请结合所在宽带环境测试）

[general]
; 遇到依赖真实 IP 校验、不适用占位 IP 映射的内网或特定服务可在此排除
dns_exclusion_list=*.cmpassport.com, *.jegotrip.com.cn, *.icitymobile.mobi, *.local, localhost

[dns]
; 纯 IPv4 环境或 IPv6 出口不稳定时，启用 no-ipv6 可避免等待 AAAA 超时
no-ipv6

; 取消注释下方 no-system 可忽略运营商 DHCP 推送的系统默认 DNS
; 如需兼容企业 Wi-Fi 或校园内网门户域名解析，建议保持默认不要强制开启
; no-system

; 基础国内常规上游，响应快且贴合国内 CDN 就近调度
server=223.5.5.5
server=119.29.29.29

; 按域名定向指定上游示例：办公内网后缀指向公司或路由器内网 DNS
server=/*.corp.example.internal/10.0.0.53

; 加密 DoH 上游示例（按需保留一个低延迟可达地址即可，勿堆砌过多）
; doh-server=https://dns.alidns.com/dns-query

; 静态本地地址映射示例，方便局域网直连调试
address=/nas.home.local/192.168.1.50`
    },
    {
      id: 'config-notes',
      heading: '配置说明：占位 IP 机制与 no-system 取舍',
      paragraphs: [
        '理解 Quantumult X 的解析行为，关键要区分“本地直连域名”与“命中代理的海外域名”。对于走代理策略组的域名，客户端通常会利用占位 IP 机制把真正的域名解析交给远端节点出口执行，从根本上避免本地宽带 DNS 污染；只有在判定走直连或必须由本地先判断 GeoIP 归属的请求上，才会频繁用到 dns 段落定义的上游服务器。',
        '这也是为什么很多用户在公司 Wi-Fi 或酒店认证页面打开 no-system 后会突然连不上网：强制屏蔽系统 DHCP 推送的 DNS 后，客户端再也找不到内网门户域名对应的私有地址。因此日常最稳妥的做法是保留系统解析兜底，或显式把内网域后缀通过 server=/domain/IP 指派给路由器地址。至于 doh-server，虽然具备 HTTPS 加密防窥探的优点，但在弱网蜂窝切换瞬间建立 TLS 连接的开销比传统 UDP 53 稍高，手机端通常挑一个国内可达性优异的地址即可，切勿一口气填入五六个海外 DoH 造成解析抢跑和超时堆积。'
      ]
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：解析超时、海外 DoH 死锁与协议报错',
      paragraphs: [
        '如果开启代理后突然出现所有国内网页转圈数十秒才打开，或者日志里充斥大量 DNS 超时，首要怀疑对象就是 dns 段落里填写了不可达的上游。典型错误是直接把某个已被阻断的海外加密 DoH 地址填进主上游却没有配合正确路由，结果每一次解析请求都在等待代理启动或握手超时，形成了经典的鸡生蛋死锁。恢复方法很简单：先注释掉可疑的 doh-server，仅保留可靠国内解析测试对比。',
        '遇到连接公司 Wi-Fi 或咖啡厅公共热点后弹出不了登录认证页面时，先检查 dns_exclusion_list 是否排除了常见认证特征，同时临时关闭 no-system 或长按风车切到“全部直连”完成网页认证后再恢复规则分流。如果某个特定节点一经选用就在活动日志里报协议握手失败或 TLS 校验异常，除了核对系统时间是否准确之外，不妨用同一条机场订阅里的 Shadowsocks 或 Trojan 备选节点交叉比对，很快就能判断是该协议参数不被当前 Quantumult X 版本兼容，还是远端节点本身处于维护状态。'
      ]
    },
    {
      id: 'security',
      heading: '安全注意事项：防范 DNS 泄露误判与盲目追求新协议',
      paragraphs: [
        '不少评测文章喜欢用单个境外 DNS 检测网页的结果直接断言“存在严重泄露”，但在分流模式下看到国内解析服务器记录其实并不一定代表代理失效——只要访问海外目标域名时真正走的是代理远端解析而非本地宽带直连返回污染地址，整体防污染边界就是正常的。判断时务必结合 Quantumult X 网络活动日志里的实际策略命中与目标 IP 归属交叉核对，不要盲目把所有解析强行塞给延迟高企的海外上游。',
        '在协议选型层面也要保持理性：新协议并不天然等于在任何宽带下都更快更稳，例如基于 UDP 的 Hysteria 2 在部分晚高峰严控 UDP 的家庭宽带或校园网上，有时反而会出现剧烈断流或限速；反之，如果线路本身是优质的 IEPL/IPLC 专线入口，成熟稳定的 Shadowsocks 或 Trojan 配合正确分流同样表现稳健。根据机场真实线路与客户端支持面做匹配，远比追逐冷门协议名词更有实际价值。'
      ]
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '客观审视 Quantumult X 的今天，结论其实十分坦率：它仍旧是一款打磨扎实、配置优雅的移动端分流与重写工具，但在闭源引擎对 TUIC v5 及前沿实验性协议的跟进速度上，确实不如更新激进的 sing-box 与 Shadowrocket。搞清楚手里机场的实际协议栈、必要时保留第二款原生客户端作为兼容后备，同时配好克制清晰的国内解析与按域名分流 DNS，才能让日常网络既稳当又少踩坑。'
      ]
    }
  ],
  faq: [
    {
      q: 'Quantumult X 现在已经支持 VLESS 和 Hysteria 2 了吗？还需要换软件吗？',
      a: '根据 App Store 官方商品页更新记录，Quantumult X 已从 1.5.0 版本起引入 VLESS，并在后续迭代中陆续补齐了 Hysteria 2 支持。如果你所用机场主要提供 Shadowsocks、Trojan、VMess、VLESS 或标准 Hysteria 2 节点，升级至最新版圈 X 后通常可继续日常使用；只有当主力节点依赖 TUIC v5 或较新的实验性传输参数时，才需要考虑切换或加装其他客户端。'
    },
    {
      q: 'dns 段落里同时写了传统 server 和加密 doh-server，会按什么优先级使用？',
      a: '一般建议按需求清晰取舍，若未专门为某个域名限定解析器，客户端会在已配置的常规上游与加密上游之间并发或择优查询。需要注意在移动蜂窝弱网下填太多海外 DoH 地址容易拉高首包等待与超时噪音，日常保留可靠国内常规 server 并按需启用一个低延迟可达的加密上游往往最稳妥。'
    },
    {
      q: '打开 no-ipv6 会不会影响我在手机上正常访问支持 IPv6 的国内网站？',
      a: '不会妨碍正常访问。绝大多数国内和海外主流站点目前都采用双栈部署，启用 no-ipv6 只是让 Quantumult X 的解析器跳过 AAAA 记录等待，优先返回 IPv4 地址建立连接。在纯 IPv4 家庭宽带或运营商 IPv6 出口绕路丢包严重的情况下，这反而能明显减少网页加载转圈和超时故障。'
    },
    {
      q: '如果机场主力节点以后全面切向 TUIC v5 等未支持协议，迁移成本高吗？',
      a: '节点迁移本身的成本其实很低，因为绝大多数机场后台都会同时提供通用订阅、sing-box 或 Shadowrocket 格式入口。真正需要重新整理的是你平时积累在 Quantumult X 里的个人 filter 直连规则与 rewrite 重写脚本——因此平常养成把自定义规则独立归档备份的习惯，日后无论切换到哪款苹果端工具都会轻松很多。'
    }
  ],
  relatedLinks: [
    { label: 'Quantumult X 档案总览', path: '/clients/quantumult-x/' },
    { label: '安装安全核验与初始配置指南', path: '/clients/quantumult-x/install-and-initial-profile/' },
    { label: '内存闪退排查与 iCloud 备份指南', path: '/clients/quantumult-x/memory-fixes-and-icloud-backup/' },
    { label: '对比 Shadowrocket 客户端档案', path: '/clients/shadowrocket/' },
    { label: '对比 sing-box 全平台方案', path: '/clients/ios/' },
    { label: '返回全部客户端档案中心', path: '/clients/' }
  ]
};
