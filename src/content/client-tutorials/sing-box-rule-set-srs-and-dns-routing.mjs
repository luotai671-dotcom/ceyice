export default {
  code: 'CY-CT-SBX3',
  clientId: 'sing-box',
  seriesOrder: 3,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/sing-box/',
  activeNavPath: '/clients/',
  url: '/clients/sing-box/rule-set-srs-and-dns-routing/',
  category: 'sing-box',
  badge: '规则分流',
  verifiedAt: '2026-12-26',
  title: 'sing-box SRS 二进制规则集与现代 DNS 分流配置：告别泄漏与解析死循环',
  seoTitle: 'sing-box SRS 规则集与 1.12 DNS 分流教程｜机场测一测',
  metaDescription: '详解 sing-box 二进制 SRS 规则集编译缓存、1.12+ 类型化 DNS 服务器写法、domain_resolver 引导机制与 sniff/hijack-dns 协作。',
  summary: '路由慢、国内域名被误发到海外出口、远端加密 DNS 反复超时形成死循环，是自维护代理配置时最棘手的三类问题。本文结合 sing-box 现代规范，系统梳理 SRS 二进制 rule_set 的远程缓存与本地编译方案，拆解 1.12+ 结构化 DNS 服务器对象与引导解析器配置逻辑，让你彻底理清流量嗅探、域名解析与规则命中之间的先后时序。',
  geoSnapshot: {
    whatIsIt: '面向现代 sing-box 核心的 SRS 二进制规则集与类型化 DNS 分流配置实战指南。',
    publicFacts: 'sing-box 自 1.8 引入编译态 SRS 二进制规则集并逐步淘汰传统 GeoIP 与 Geosite 文件；自 1.11 引入显式规则动作（sniff、hijack-dns）；自 1.12 重构 DNS 服务器为按协议显式声明 type 的结构化格式。',
    checkFocus: '重点排查远程加密 DNS 使用域名时是否绑定了 domain_resolver、是否配置了 experimental.cache_file 避免冷启动重复拉取 SRS，以及 route.rules 顶部是否准确排列了 sniff 与 hijack-dns 动作。',
    basis: '依据 sing-box 官方规则集与 DNS Migration 规范编写，不包含未经证实的测速数值或节点地址。',
    unknowns: '公开托管的第三方 SRS 规则仓库地址与更新频率可能随维护者策略变化，生产部署前请核对来源可靠性及本地备份（核验日期 2026-12-26）。'
  },
  sections: [
    {
      id: 'sbx3-prep',
      heading: '使用前准备：摒弃旧式数据库与厘清分流目标',
      paragraphs: [
        '早年不少代理教程习惯让读者下载几十兆的 geoip.db 与 geosite.db，或者在 JSON 里塞入成百上千条手写域名关键词。这种方式不仅每次冷启动都要耗费大量时间做文本解析，在内存受限的 iOS 与 iPadOS 后台扩展中更是极易触发系统强杀。现代 sing-box 已经彻底转向体积紧凑、按需编译的 SRS 二进制规则集（rule-set）。',
        '动手配置分流之前，请先明确自己的三项最小分流目标：第一，局域网私网网段与国内常见域名直连，并交由直连 DNS 解析以获得就近 CDN 节点；第二，明确需要代理访问的海外域名交由代理出站，其 DNS 查询通过加密通道经由代理发往远端解析器；第三，将尚未覆盖的未知长尾流量交由明确的 final 策略兜底，同时拦截无效的干扰流量或广告域名（按需选用）。'
      ],
      list: [
        '准备一套可访问的 SRS 二进制规则文件（本地生成或来自可信开源仓库的远程 URL）。',
        '明确一个国内可用的直连引导 DNS（例如局域网路由器、系统 local 或国内运营商/公共 UDP DNS）。',
        '明确一个经代理通道访问的海外加密 DNS（如远端 DoH 或 DoT 地址）。',
        '确认本地磁盘目录具备读写权限，供 cache_file 保存远程规则集缓存。'
      ]
    },
    {
      id: 'sbx3-env',
      heading: '适用环境：规则动作与类型化 DNS 的协同架构',
      paragraphs: [
        '要避免 DNS 死循环，关键是把“解析引导”与“常规分流”彻底分开。当一个数据包进入 sing-box 时，最先发生的是嗅探域名信息与拦截 DNS 协议请求；然后 DNS 路由器决定该域名该问哪一台上游服务器；最后代理路由器拿到目标域名或解析后的 IP，按自上而下顺序匹配 rule_set 与常规规则。'
      ],
      table: {
        caption: 'sing-box 1.12+ 常用 DNS 服务器 type 类型与适用位置',
        headers: ['type 类型', '传输与特征', '典型用途', '是否需 domain_resolver'],
        rows: [
          ['local', '调用操作系统原生解析器', '直连兜底或读取 DHCP 下发内网 DNS', '通常不需要'],
          ['udp / tcp', '明文轻量查询，低握手延迟', '作为直连引导 DNS 解析域名型 DoH/DoT', 'server 为域名时需要'],
          ['tls', 'DNS over TLS（默认 853 端口）', '加密直连或经 detour 代理发往远端', 'server 为域名时必须配置'],
          ['https', 'DNS over HTTPS（默认 443 端口）', '穿透性好、隐蔽性强，适合远端防污染', 'server 为域名时必须配置'],
          ['fakeip', '向本地迅速返回虚拟保留 IP', '加速 TUN 接管响应并减少双次查询', '不需要（需配合规则排除）']
        ]
      }
    },
    {
      id: 'sbx3-steps',
      heading: '详细操作步骤：编写规则集、DNS 与路由联动',
      paragraphs: [
        '建议按照“先定本地规则源与缓存、再定 DNS 服务器与引导链、最后编排 DNS 与路由规则顺序”的次序配置，可以最大程度杜绝逻辑打架。'
      ],
      subsections: [
        {
          id: 'sbx3-srs-compile',
          heading: '第一步：本地编译自定义 SRS 或声明远程规则集',
          paragraphs: [
            '如果你的公司内网或开发工作流有一批专属域名清单，可以先写成规范的源码规则 JSON 文件，再使用 sing-box rule-set compile 命令直接编译为极小的 .srs 二进制文件。需要通用国内外分流时，可在 route.rule_set 数组中定义 type 为 remote 的规则集，指定 download_detour 走代理通道拉取（防止首次更新因网络阻断失败），并同步在 experimental.cache_file 中开启 enabled，这样下次重启时无需重新下载即可秒级加载缓存。'
          ]
        },
        {
          id: 'sbx3-typed-dns',
          heading: '第二步：按 1.12+ 规范声明结构化 DNS 服务器',
          paragraphs: [
            '新版 DNS 配置不再允许把协议头拼在 address 字符串里，而是让每个服务器对象各自标明 type。常规最佳实践是准备三类标签：一个直连引导 DNS（如 local 或国内 IP 型 udp/https 服务器），专门承担节点域名与国内域名解析；一个远端加密 DNS（如 type 为 https、server 为纯 IP 或带 domain_resolver 引导的海外解析器），并为其指定 detour 指向 proxy-select 策略组，确保海外解析请求不会从本地宽带明文泄漏。'
          ]
        },
        {
          id: 'sbx3-dns-rules',
          heading: '第三步：控制 dns.rules 与 route.rules 的匹配顺序',
          paragraphs: [
            '在 dns.rules 中优先将国内域名 SRS 规则集指向直连解析器，再将需要代理的海外域名或默认 final 指向远端代理 DNS。而在 route.rules 顶部，务必放置两条关键显式动作：第一条 action 为 sniff，用来从 TLS ClientHello 或 HTTP 请求头里提取真实目标域名；第二条匹配 protocol 为 dns 并执行 action 为 hijack-dns，确保客户端或 TUN 进来的域名请求准确落入内部 DNS 引擎，而非误当作普通 UDP 流量直接丢进代理节点。'
          ]
        },
        {
          id: 'sbx3-decompile-debug',
          heading: '第四步：善用规则集反编译与解析策略验证',
          paragraphs: [
            '当怀疑某条常用网站被错归进国内直连或海外代理清单时，不必盲目猜测，可以使用 sing-box rule-set decompile 把下载到本地的 .srs 文件还原成可读 JSON 进行核查。此外，如果宽带或机场落地端不支持完整 IPv6，可以在 dns.strategy 中按需设置 ipv4_only 或 prefer_ipv4，避免应用反复等待超时的 AAAA 解析结果拖慢打开速度。'
          ]
        }
      ]
    },
    {
      id: 'sbx3-example',
      heading: '实际操作示例：SRS 缓存与 1.12+ 加密 DNS 分流片段',
      paragraphs: [
        '下面这段配置展示了如何配合使用本地自定义 SRS、远程 SRS（附带代理拉取与缓存持久化）、国内直连引导 DNS、经代理转发的远端 DoH 解析器，以及显式 sniff 与 hijack-dns 动作。部署前请把示例中的 rule-set URL 替换为你核验过且长期稳定的真实仓库地址。'
      ],
      codeBlock: `{
  "dns": {
    "servers": [
      {
        "tag": "dns-bootstrap",
        "type": "udp",
        "server": "223.5.5.5",
        "server_port": 53
      },
      {
        "tag": "dns-direct",
        "type": "https",
        "server": "dns.alidns.com",
        "domain_resolver": "dns-bootstrap"
      },
      {
        "tag": "dns-remote",
        "type": "https",
        "server": "dns.google",
        "domain_resolver": "dns-bootstrap",
        "detour": "proxy-select"
      }
    ],
    "rules": [
      {
        "rule_set": ["custom-direct", "geo-cn-domain"],
        "server": "dns-direct"
      }
    ],
    "final": "dns-remote",
    "strategy": "prefer_ipv4"
  },
  "route": {
    "default_domain_resolver": "dns-bootstrap",
    "rule_set": [
      {
        "tag": "custom-direct",
        "type": "local",
        "format": "binary",
        "path": "/etc/sing-box/rules/custom-direct.srs"
      },
      {
        "tag": "geo-cn-domain",
        "type": "remote",
        "format": "binary",
        "url": "https://example.org/rules/geosite-cn.srs",
        "download_detour": "proxy-select",
        "update_interval": "1d"
      }
    ],
    "rules": [
      {
        "action": "sniff"
      },
      {
        "protocol": "dns",
        "action": "hijack-dns"
      },
      {
        "ip_is_private": true,
        "outbound": "direct"
      },
      {
        "rule_set": ["custom-direct", "geo-cn-domain"],
        "outbound": "direct"
      }
    ],
    "final": "proxy-select"
  },
  "experimental": {
    "cache_file": {
      "enabled": true,
      "path": "/var/lib/sing-box/cache.db"
    }
  }
}`
    },
    {
      id: 'sbx3-config-notes',
      heading: '配置说明：防止引导环路与移动端内存溢出',
      paragraphs: [
        '仔细观察示例中的两个关键细节：第一，dns-remote 的 server 填了域名 dns.google，它并没有依赖自己去解析自己，而是明确指派 domain_resolver 指向纯 IP 的 dns-bootstrap；同时 route.default_domain_resolver 也指向 dns-bootstrap，这样无论是解析 DoH 域名还是解析机场节点服务器域名，都有了一条直连且无需循环等待的起步路径。',
        '第二，如果你将这套思路迁移到苹果 SFI 等移动客户端，应尽量控制远程 rule_set 的数量与体积。只保留必要的国家地区域名、常用 IP 网段与少量个人白名单即可，避免盲目挂载包含几十万条正则的综合广告拦截大集合，以免网络扩展进程在后台因触及内存上限而被系统终止。'
      ],
      list: [
        '编译本地自定义规则时使用命令：sing-box rule-set compile -o custom-direct.srs custom-direct.json。',
        '远程规则集拉取时若 download_detour 指向 proxy-select，请确保代理节点自身可以无依赖握手启动。',
        '使用 fakeip 类型 DNS 时，切忌把它用于所有内网主机名或需要真实返回 IP 做本地校验的特定工具。'
      ]
    },
    {
      id: 'sbx3-troubleshoot',
      heading: '常见故障解决：DNS 泄漏、超时与规则未命中排查',
      paragraphs: [
        '遇到分流表现异常时，先把 log.level 调到 info 或 debug，观察日志中每一条连接实际触发了哪台 DNS 服务器以及哪条路由规则，往往比反复改写配置更有效。'
      ],
      list: [
        '冷启动后日志卡死在 DNS resolve timeout：检查是否把远端 DoH 或 DoT 设为域名却漏配 domain_resolver，或者误把用于引导解析的 dns-bootstrap 绑定到了 proxy-select 出站，形成死锁环路。',
        '国内购物或视频站点打开很慢且解析到海外节点：核对 dns.rules 中是否漏配国内域名规则集，同时确认 remote 类型 SRS 是否因下载失败而为空（可通过 cache_file 目录或启动日志查看拉取状态）。',
        '海外检测网站显示本地运营商 DNS 地址：说明存在 DNS 泄漏，重点检查 dns.final 是否误设成 dns-direct，以及系统或浏览器是否私自绕过 hijack-dns 使用了自带的安全 DNS。',
        '本地自建 .srs 加载报错：确认 compile 命令生成时所用 sing-box 核心版本与目标运行核心兼容，且 format 明确标为 binary 而非 source。'
      ]
    },
    {
      id: 'sbx3-security',
      heading: '安全注意事项：审慎引入第三方远程规则集',
      paragraphs: [
        '把远程 rule_set URL 写入自动更新配置，本质上意味着允许远端仓库动态决定你哪些域名直连、哪些流量走代理。因此务必选择公开透明、更新历史可审计且拥有良好社区信誉的规则项目，不要随意使用匿名个人网盘或不明短链接托管的 SRS 文件。',
        '对于企业办公设备或对完整性要求极高的服务器环境，推荐将验证过的 SRS 文件下载并校验后固化在本地目录，通过定时人工审阅或内网镜像仓库推送更新，同时为 /var/lib/sing-box/cache.db 等缓存路径赋予正确的服务账户权限，避免权限过宽导致规则缓存被同机其他账户替换。'
      ]
    },
    {
      id: 'sbx3-summary',
      heading: '总结',
      paragraphs: [
        '当规则集从笨重明文演进为二进制 SRS、DNS 服务器从模糊字符串演进为显式结构化对象后，sing-box 的分流架构实际上变得前所未有的清晰。只要守住“纯 IP 引导解析破除死循环、国内国外 DNS 与路由同步对应、规则头部显式执行 sniff 与 hijack-dns、开启 cache_file 持久化缓存”四条主线，就能在桌面、手机与路由网关上长期享有干净低耗的分流体验。'
      ]
    }
  ],
  faq: [
    {
      q: '如果我把远程 rule_set 的 download_detour 设成 proxy-select，第一次启动没有缓存怎么办？',
      a: '不用担心无法启动。sing-box 会先基于现有的出站节点完成握手，然后通过代理通道异步或按序拉取远程 SRS 文件。不过前提是节点服务器域名本身不能依赖尚未下载的规则集来解析，因此务必把 route.default_domain_resolver 指向可直连的引导 DNS。'
    },
    {
      q: '使用 dns-bootstrap 明文 UDP 解析 dns.google 会不会泄露我访问的具体海外网站？',
      a: '不会泄露具体浏览域名。引导解析器在这里只负责查询公共 DoH 服务器 dns.google 本身的 IP 地址，真正携带你所访问目标域名的查询请求，是在加密通道建立后经由代理出口发送给远端 DoH 的。若连引导查询也希望加密，可把引导器换成纯 IP 形式的国内 DoT 或 DoH。'
    },
    {
      q: '旧版配置里写着 geosite:cn 和 geoip:cn，现在必须全部改成 SRS 吗？',
      a: '是的。sing-box 自 1.8 起已废弃内置 GeoIP 与 Geosite 文件加载方式，并在后续大版本（1.12）中彻底移除相关旧字段。迁移时请把旧标签替换为对应的 rule_set 引用，使用编译后的 .srs 二进制文件，既符合现代规范也能显著降低启动耗时与内存开销。'
    },
    {
      q: '开启 cache_file 之后，修改了本地 custom-direct.srs 需要手动删缓存吗？',
      a: 'local 类型的本地文件每次加载或重载核心时都会直接读取指定路径，不依赖远程下载缓存；而 remote 类型的远程规则集则由 cache_file 持久化存储，核心会按照 update_interval 定期在后台拉取新版覆盖。若想立刻强制更新远程缓存，确认网络正常后重启或清除对应缓存文件再启动即可。'
    }
  ],
  relatedLinks: [
    { label: 'sing-box 客户端总览', path: '/clients/sing-box/' },
    { label: 'JSON 配置与 VLESS Reality 实战', path: '/clients/sing-box/json-config-and-vless-reality/' },
    { label: 'TUN 虚拟网卡、systemd 与 Apple 扩展', path: '/clients/sing-box/tun-systemd-and-apple-extension/' },
    { label: '配置预检、日志排查与版本迁移', path: '/clients/sing-box/config-check-logs-and-migration/' },
    { label: 'iOS 客户端使用专区', path: '/clients/ios/' },
    { label: 'iPadOS 客户端使用专区', path: '/clients/ipados/' }
  ]
};
