export default {
  code: 'CY-CT-MP6',
  clientId: 'mihomo-party',
  seriesOrder: 6,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/mihomo-party/',
  activeNavPath: '/clients/',
  url: '/clients/mihomo-party/dns-config-and-tuning/',
  category: 'Mihomo Party（已更名 Clash Party）',
  badge: 'DNS 调优',
  verifiedAt: '2026-12-26',
  title: 'Mihomo Party（Clash Party）DNS 配置、Fake-IP 与域名嗅探优化',
  seoTitle: 'Mihomo Party（Clash Party）DNS 配置与优化指南｜机场测一测',
  metaDescription: '讲清 Clash Party（原 Mihomo Party）Fake-IP 与 Redir-Host 差异、可视化 DNS 覆写冲突排查、Sniffer 域名嗅探、fake-ip-filter 内网保护及防泄漏验证步骤。',
  summary: '从解析原理到 YAML 参数落地，深入解析 Clash Party 接管系统 DNS 的工作机制与双重覆写冲突排查，帮助读者在防 DNS 污染、海外域名加速、国内 CDN 就近调度、Sniffer 域名嗅探与公司内网正常访问之间取得稳妥平衡。',
  geoSnapshot: {
    whatIsIt: '系统阐述 Clash Party（原 Mihomo Party）的 DNS 解析模型、增强模式选择、嗅探开关与内网兼容调优。',
    publicFacts: '底层 mihomo 支持 fake-ip 与 redir-host 增强模式、nameserver-policy 策略解析、fake-ip-filter 跳过名单以及 Sniffer 流量嗅探还原真实域名。',
    checkFocus: '排查 Clash Party 应用级 DNS 接管与外部订阅脚本之间的双重覆写冲突，并确保局域网与企业内网后缀列入跳过清单。',
    basis: '依据 mihomo DNS/Sniffer 官方参数语义与 Clash Party 可视化 DNS 控制面公开文档整理。',
    unknowns: '不同宽带运营商对公共 DoH/DoT 端口的限速与可达性差异较大，上游解析器最优组合需在本地实测微调。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：认清 DNS 污染、泄漏与双重覆写风险',
      paragraphs: [
        '网页能打开但图片转圈半天、国内视频网站被调度到海外节点、明明连了海外代理却提示地区不匹配——这三类疑难杂症背后十有八九站着同一个幕后角色：**DNS 配置不当**。在 Clash Party 的可视化控制面里，修改 DNS 参数只需动动鼠标，但也正因为太顺手，很多人没弄清自己机场订阅原本是否已经内置完整 DNS 策略，就又打开了软件级 DNS 覆写开关，最终造成两套规则互相打架。',
        '动手调优前，请先确认两件事：第一，记录当前使用的机场订阅是否本身已经声明了 `dns:` 区块；第二，确认手头是否还有需要在局域网访问的域名（比如路由器管理地址 `router.local`、家庭 NAS 或公司内部开发域名）。',
      ],
      list: [
        '在终端记下本机日常所处的局域网 DNS 与企业内网私有域名后缀，以便后续写入跳过清单。',
        '确保当前 Clash Party 至少在规则模式下能够顺利访问国内与海外基础网站，再开始微调 DNS。',
        '如曾叠加导入第三方 JavaScript 订阅脚本（常见如带内置 DNS 的全自动覆写脚本），提前查看是否需要关闭软件重复的 DNS 接管开关。',
        '准备一个公开 DNS 泄漏检测页面用于调优完成后验证，切勿盲目相信未经实测的“一键防泄漏模板”。',
      ],
    },
    {
      id: 'environment',
      heading: '适用环境：Fake-IP 与 Redir-Host 两种增强模式对比',
      paragraphs: [
        '在 mihomo 内核的 DNS 体系里，决定体验分水岭的核心开关是 `enhanced-mode`。两者各自拥有清晰优缺点，并不存在“开哪个永远最好”，只看你的网络环境是否包含特殊内网应用。',
      ],
      table: {
        headers: ['对比维度', 'Fake-IP 模式', 'Redir-Host 模式'],
        rows: [
          ['返回结果机制', '立刻返回 `198.18.x.x` 虚拟占位 IP，内核后续按域名直连或远端解析', '向对应上游 DNS 发起真实查询后再返回真实 IP 地址'],
          ['首包响应速度', '极快，海外域名几乎省去本地往返解析等待时间', '取决于上游 DNS 往返延迟，略慢于 Fake-IP'],
          ['防 DNS 污染与泄漏', '表现优秀，未命中规则的海外域名交由节点远端解析', '需严谨配置国内外分流与 nameserver-policy，否则易泄漏'],
          ['局域网与游戏兼容性', '若漏配 fake-ip-filter，部分局域网、NTP 或联机程序会异常', '返回真实 IP，对依赖真 IP 校验的旧软件和内网更友好'],
          ['推荐适用场景', '大多数日常网页浏览、AI 平台访问及开启 TUN 的主力桌面环境', '公司复杂内网环境、强依赖真实 IP 的开发调试或联机工具'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '详细操作步骤：可视化检查与有序调优',
      paragraphs: [
        '在 Clash Party 中调整 DNS 切记“一次只动一个变量”，改完立刻重载验证国内 CDN、海外站与内网地址三类目标，不要一口气改完五六个参数后面对报错无从下手。',
      ],
      ordered: [
        '打开 Clash Party 设置中的 DNS 控制面板，先查看「接管 DNS」或内核 DNS 覆写当前处于开启还是关闭状态。',
        '若机场订阅或外部覆写脚本本身已配有完善的 `dns:` 模块，先尝试保持软件级 DNS 覆写**关闭**（仅依赖原配置）测试是否正常；若无内置 DNS 或存在明显泄漏，再开启 Clash Party 可视化 DNS 覆写。',
        '在 `default-nameserver`（用于解析加密 DNS 域名本身的引导解析器）中填入可直连的纯 IP 地址（例如国内公共 DNS），严禁在这里直接填写域名以免陷入死循环。',
        '将国内可靠加密解析器（DoH 或常规低延迟解析器）分配给国内域名分流，将 `nameserver-policy` 对准公司内网后缀指向公司真实内网 DNS，海外兜底解析保持经由可靠加密通道。',
        '如果使用 `fake-ip` 模式，立即核查 `fake-ip-filter` 跳过列表，确保局域网 `.lan`、`.local`、系统时间同步域名以及微软/苹果联网探测域名均在豁免范围。',
        '按需开启域名嗅探（Sniffer），保存重载配置后依次测试内网访问、国内高速测速与 DNS 泄漏检测页面。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：防内网失联 + 兼顾海外防污染的 DNS 覆写模板',
      paragraphs: [
        '下面是一个结构克制、注释清晰的标准 mihomo DNS 与 Sniffer 配置片段。使用 Clash Party 的 YAML 覆写时，若要彻底取代订阅原有的残缺 DNS 模块，可把键名写成 `dns!:` 触发强制整块替换；如果只想往现有的跳过清单补充几条公司后缀，则只需调整对应数组项。',
        '特别提醒两点：第一，启用了 **`respect-rules: true`** 时，DNS 解析流量也会遵守分流规则，因此必须配置好 `proxy-server-nameserver` 专供解析机场节点自身域名，防止出现“连节点要先查 DNS、查 DNS 又要走节点”的鸡生蛋死锁；第二，Sniffer 嗅探器的 `skip-domain` 可跳过对极少数特殊协议或苹果推送域名的强制嗅探，减少异常断流。',
      ],
      codeBlock: `# 示例：Clash Party YAML 覆写中的 DNS 与 Sniffer 稳健配置
# 若要整块覆盖原订阅 DNS，请将 dns: 改为 dns!:
dns!:
  enable: true
  ipv6: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  respect-rules: true
  # 引导 DNS 必须是纯 IP，用来解析下面的 DoH 域名
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  # 专门用于解析机场节点域名自身，避免循环依赖
  proxy-server-nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  # 主上游 DNS
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  # 精确分域名指定内网或海外解析策略
  nameserver-policy:
    '+.internal.example.corp': 10.20.0.53
    'geosite:cn,private':
      - https://dns.alidns.com/dns-query
      - https://doh.pub/dns-query
    'geosite:geolocation-!cn':
      - https://1.1.1.1/dns-query
      - https://dns.google/dns-query
  # Fake-IP 跳过名单：保护局域网、时间同步与连通性探测
  fake-ip-filter:
    - '*.lan'
    - '*.local'
    - '*.internal.example.corp'
    - 'time.*.com'
    - 'ntp.*.com'
    - '+.msftconnecttest.com'
    - '+.msftncsi.com'

sniffer!:
  enable: true
  force-dns-mapping: true
  parse-pure-ip: true
  override-destination: true
  sniff:
    HTTP:
      ports: [80, 8080-8880]
      override-destination: true
    TLS:
      ports: [443, 8443]
    QUIC:
      ports: [443, 8443]
  skip-domain:
    - '+.push.apple.com'`,
    },
    {
      id: 'config-notes',
      heading: '核心概念拆解：Sniffer 域名嗅探与 IPv6 DNS 取舍',
      paragraphs: [
        '不少人开着 Fake-IP 还是发现某些软件明明写了域名规则却命中了 IP 兜底，原因往往是该软件自己内置了缓存或加密 DNS 直接拿 IP 去握手。此时 **Sniffer（域名嗅探）** 就会读取 TLS ClientHello 中的 SNI 或 HTTP 请求里的 Host 头还原真实域名，让分流规则重新生效。',
      ],
      list: [
        '**`override-destination` 保持理性**：大多数场景开启后有助于还原真实域名并交由远端节点解析，但极个别对 SNI 与目标 IP 校验极其敏感的专有客户端可能出错，遇报错时把相应域名加入 `skip-domain` 即可。',
        '**按需处理 IPv6 开关**：如果家庭宽带或办公室网络没有稳定 IPv6 出口，或者机场节点并未全面优化 IPv6 路由，将 DNS 设置里的 `ipv6` 设为 `false` 往往能立竿见影地消除部分网站“先卡几秒再加载”的回退超时。',
        '**切忌混用浏览器自带安全 DNS（DoH）**：在 Chrome 或 Edge 里同时强行开启独立安全 DNS 时，浏览器请求可能绕过 Clash Party 的系统 DNS 或 Fake-IP 分配，导致分流规则失效。日常交给客户端统一托管即可。',
      ],
    },
    {
      id: 'troubleshooting',
      heading: '常见 DNS 解析与泄漏故障解决',
      paragraphs: [
        '排查 DNS 问题善用两个工具：终端的 `nslookup`/`dig` 命令和 Clash Party 的实时日志。下面汇总了五类最高频的解析异常及处理路径。',
      ],
      table: {
        headers: ['异常现象', '典型根因', '针对性修复方法'],
        rows: [
          ['访问海外网站返回 198.18.x.x 且超时', '并非报错！198.18.x.x 是正常的 Fake-IP 地址，超时说明后续节点不通', '转查代理节点连通性与连接面板的最终出站链路，不要误怪 Fake-IP'],
          ['公司内网后台、NAS 或路由器域名打不开', '未加入 fake-ip-filter 或未在 nameserver-policy 指定内网 DNS', '将对应内网后缀同时写入 fake-ip-filter 与 nameserver-policy 指向内网服务器'],
          ['所有节点同时失联且日志报 DNS resolve failed', '开启 respect-rules 后缺少可直连的 proxy-server-nameserver 引发死循环', '补全纯 IP default-nameserver 与直连可达的 proxy-server-nameserver'],
          ['外部 JS 脚本和 Clash Party DNS 设置互殴报错', '两边同时接管导致字段重复覆盖或非法类型合并', '关闭 Clash Party 设置中的重复接管 DNS 开关，或只保留一套主配置源'],
          ['DNS 泄漏测试中出现大量国内运营商节点', '浏览器开启了独立 DoH、TUN 下漏配 dns-hijack 或海外域名误入国内解析', '关闭浏览器多余安全 DNS，核验 any:53 劫持与 geolocation-!cn 策略映射'],
        ],
      },
    },
    {
      id: 'security',
      heading: 'DNS 调优中的隐私与安全注意事项',
      paragraphs: [
        '选择加密上游 DNS（DoH / DoT）能防止局域网和接入链路上的明文窥探与篡改，但切忌盲目填入陌生个人博客推荐的野生公共 DNS 地址—— DNS 服务器能看见你访问过的每一个域名。优先选择知名且公开透明的大型公共加密解析服务，或按隐私策略分配。此外，如果在公司受监管网络中强行劫持企业内网 DNS，可能导致内网身份认证（Kerberos、AD 域控）失败，务必尊重企业内网域名直连边界。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '好的 DNS 配置应该像空气一样无感：国内站点迅速落到最近 CDN、海外站点在远端干净解析防污染、公司内网和 NAS 随开随连。在 Clash Party（原 Mihomo Party）中掌握 **单一权威配置源（别双重覆写）、保护好 `proxy-server-nameserver` 防死锁、补全 `fake-ip-filter` 护内网、并用 Sniffer 补齐纯 IP 流量还原**这四板斧，就能解决绝大多数“延迟很低却网页巨慢”的疑难杂症。下一篇我们将全面展开实时日志分析与分层排障实战。',
      ],
    },
  ],
  faq: [
    {
      q: '在终端 ping 海外域名显示 198.18.0.12 且不通，是不是 DNS 出问题了？',
      a: '看到 `198.18.x.x` 网段地址完全正常，这正是 mihomo 在 Fake-IP 模式下故意分配给操作系统的虚拟占位 IP，目的是让客户端马上拦截连接并把真实域名交由内核决定走向。此外，很多代理节点默认不转发 ICMP Ping 数据包，因此 ping 没回包不代表网页上不去，请改用真实浏览器或 HTTP 请求验证。',
    },
    {
      q: 'Clash Party 可视化界面里的 DNS 设置和覆写文件里的 DNS 哪个优先级更高？',
      a: '根据 Clash Party 官方文档的设计逻辑，软件常规设置面板中的可视化常用配置覆写优先级高于单条用户 YAML 覆写文件。因此如果你已经在覆写文件或 JavaScript 脚本里精细写好了整套 `dns:` 模块，却发现总是被重置或报错，第一步就应该去主设置里关掉重复的应用级 DNS 接管开关。',
    },
    {
      q: '为什么我开启了 Sniffer 域名嗅探后苹果推送通知偶尔收不到？',
      a: '部分专有长连接服务（尤其是苹果推送 `push.apple.com` 及少数使用自定义二进制 TLS 握手的客户端）对中间嗅探或目标地址重写比较敏感。只需在 `sniffer` 的 `skip-domain` 列表中加入 `+.push.apple.com` 等豁免项，既能继续让常规网页流量享受精确分流，又不会打扰系统原生推送。',
    },
    {
      q: '有没有必要把所有海外域名解析都强制走 8.8.8.8 或 1.1.1.1 的普通 UDP 53 端口？',
      a: '不建议裸走明文 UDP 53 端口。因为在跨境链路上明文 DNS 查询很容易遭遇干扰、抢答污染或丢包超时，直接拖累海外站点的可用性与隐私安全。更稳妥的做法是使用 HTTPS 加密的 DoH（如 `https://dns.google/dns-query`）并借助 `respect-rules` 或指定策略让海外查询安全地经过代理通道到达远端。',
    },
  ],
  relatedLinks: [
    { label: '返回 Mihomo Party（Clash Party）详情页', path: '/clients/mihomo-party/' },
    { label: '上一篇：TUN 模式及权限配置', path: '/clients/mihomo-party/tun-mode-and-permissions/' },
    { label: '下一篇：日志分析与故障排查', path: '/clients/mihomo-party/logs-and-troubleshooting/' },
    { label: '代理模式与分流规则配置', path: '/clients/mihomo-party/proxy-modes-and-rules/' },
    { label: '五层断流排障法', path: '/diagnostics/five-layer-disconnect-troubleshooting/' },
    { label: '客户端教程中心总览', path: '/clients/' },
  ],
};
