export default {
  code: 'CY-CT-SRG3',
  clientId: 'surge',
  seriesOrder: 3,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/surge/',
  activeNavPath: '/clients/',
  url: '/clients/surge/dns-enhanced-mode-and-ponte/',
  category: 'Surge',
  badge: 'DNS互联',
  verifiedAt: '2026-12-26',
  title: 'Surge DNS 加密解析、增强模式排除项与 Surge Ponte 跨公网直连实战',
  seoTitle: 'Surge DNS 加密解析、增强模式与 Ponte 互联指南｜机场测一测',
  metaDescription: '详解 Surge 加密 DNS 参数写法、Fake IP 与 always-real-ip 正确配置、macOS 增强模式排除项及 Surge Ponte 回连家中内网与 DEVICE 策略实践。',
  summary: '聚焦 Surge 最易混淆的底层网络三件套：如何用加密 DNS 与 always-real-ip 根治解析污染和内网失联，如何合规启用 macOS 增强模式并设置排除网段，以及如何借助 Surge Ponte 在外安全访问家中 Mac 与私有服务。',
  geoSnapshot: {
    whatIsIt: '针对 Surge 加密 DNS、Fake IP 真实地址放行、macOS 增强模式（NE VIF）以及 Surge Ponte 跨设备互联的深度实操手册。',
    publicFacts: 'Surge 支持 https/h3/quic/tls/tcp 加密 DNS；增强模式基于苹果 Network Extension 实现（旧版 vif-mode 已废弃）；Ponte 服务端支持 Surge Mac 与 Surge tvOS，设备域名为 <name>.sgponte。',
    checkFocus: '切勿误将 Clash 的 fake-ip-filter 写入 Surge（应使用 always-real-ip）；确认 Ponte NAT 穿透所用代理支持 UDP 转发；排查内网网段是否已纳入 tun-excluded-routes 与 skip-proxy。',
    basis: '依据 Surge 官方使用手册（manual.nssurge.com）及官方知识库（nssurge.com）公开说明整理，核验日期 2026-12-26。',
    unknowns: 'Ponte 的实际穿透直连成功率受家庭宽带与蜂窝网络运营商 NAT 类型影响，复杂对称 NAT 环境下会自动回落至代理中转通道。',
  },
  sections: [
    {
      id: 'prep',
      heading: '一、使用前准备：区分接管层级与准备条件',
      paragraphs: [
        '很多用户在浏览器里冲浪一切顺畅，一旦打开终端执行 git pull、启动容器拉镜像，或者在出差路上想访问家里的 NAS 管理界面，网络就立刻卡壳。这些现象的根源往往不在机场节点快慢，而在于没有把 DNS 解析策略、虚拟网卡接管边界和跨设备直连机制理顺。',
        '开始操作前，请先确认你的设备条件：如果在 Mac 上开启增强模式，需保证系统为 macOS 12 及以上并具备管理员授权权限；如果计划部署 Surge Ponte 回连家庭网络，家中需要有一台常开且保持联网的 Mac（运行 Surge Mac）或 Apple TV（运行 Surge tvOS）作为服务端，且两端登录同一个苹果 iCloud 账户。',
      ],
      list: [
        '盘点办公或家庭局域网中常用的私有网段、路由器域名、打印机地址及企业 VPN 网段，准备写入排除项。',
        '确认用于加密解析的 DoH 或 DoT 地址稳定可达，并保留一至两个传统 IP 形式 DNS 作为引导服务器（bootstrap）。',
        '若家中宽带没有公网 IP，提前确认至少有一条支持 udp-relay=true 的可用代理节点（如 Snell、Shadowsocks、Trojan 或 SOCKS5）供 Ponte 执行 NAT 穿透协商。',
      ],
    },
    {
      id: 'env',
      heading: '二、适用环境：系统代理、NE VIF 与 Ponte 角色分工',
      paragraphs: [
        '早期不少老教程还会提到在 Surge Mac 配置文件里写 vif-mode 参数来调整增强模式内核，但根据官方知识库说明，受新版 macOS 系统限制，Surge Mac 已全面切换为合规的 Network Extension（NE VIF）作为增强模式载体，旧版 vif-mode 参数现已废弃，切勿再往新配置里盲目照抄。',
        '在 Surge Ponte 角色分工上，并不是所有设备都能当服务端：Surge Mac 与 Surge tvOS 既可以充当 Ponte 服务端，也可以作为客户端去连接其他节点；iPhone 与 iPad 则担任 Ponte 客户端，方便用户在外出使用蜂窝流量时安全回连家庭或工作室网络。',
      ],
    },
    {
      id: 'steps',
      heading: '三、详细操作步骤：配置加密 DNS、增强模式与 Ponte',
      paragraphs: [
        '建议按“先治 DNS，再开虚拟网卡，最后通 Ponte”的顺序依次推进。每完成一步先做最小验证，能大幅减少三项改动叠加时排查根因的难度。',
      ],
      ordered: [
        '配置内置 DNS 与加密上游：在 [General] 中保留可靠的传统 IP 地址于 dns-server 行（供启动引导与连通探测使用），同时在 encrypted-dns-server 填入 https://、h3://、quic:// 或 tls:// 格式的加密解析地址；针对必须获取真实 IP 的内网域名，逐项补充到 always-real-ip。',
        '完善排除项并开启增强模式：把局域网私有网段与本地开发域名填入 skip-proxy 和 tun-excluded-routes；回到 Mac 菜单栏点击开启增强模式，按系统弹窗指引完成网络扩展权限放行，随后在终端测试 curl 或 ssh 是否已能遵循分流规则。',
        '在家庭常开端启用 Ponte 服务端：打开家中 Surge Mac（确保系统电源设置禁止自动进入深度睡眠断网）或 Surge tvOS，进入 Surge Ponte 设置面板开启服务并设定易于记忆的设备名称（如 home-mac）。',
        '选择并确认 Ponte 接入通道：根据家庭网络环境保持自动协商，它会自动探测 IPv4/IPv6 直连、静态端口映射或经由支持 UDP 转发的代理节点执行 NAT 穿透。外出手机端的 iCloud 同步生效后，设备列表中便会自动出现该家庭节点。',
        '验证内网直访与出口回流：断开手机 Wi-Fi 改用 5G 蜂窝网络，尝试通过 home-mac.sgponte 访问内网服务，或把特定办公、流媒体规则的出站策略设为 DEVICE:home-mac，观察请求日志是否成功建立 Ponte 隧道。',
      ],
    },
    {
      id: 'example',
      heading: '四、实际操作示例：兼顾开发终端与家庭回连的片段',
      paragraphs: [
        '假设一名远程工程师日常携带 MacBook 与 iPhone 外出，家中常开一台连接群晖 NAS 的 Mac mini。下面演示如何同时配置加密 DNS、Fake IP 真实地址放行、增强模式排除网段，以及把家庭内网域名和特定请求路由给 Surge Ponte。',
      ],
      codeBlock: `[General]
# 传统 DNS 仅作引导解析加密 DNS 域名及连通检测
dns-server = 223.5.5.5, 119.29.29.29
# 支持 https:// h3:// quic:// tls:// tcp://
encrypted-dns-server = https://dns.alidns.com/dns-query, tls://dot.pub

# 强制返回真实 IP，取代 Clash 语法里的 fake-ip-filter
always-real-ip = *.lan, *.local, *.internal.home, router.asus.com, *.apple.com, time.*.com

# 避免干扰局域网设备与特殊虚拟网段
skip-proxy = 127.0.0.1, 192.168.0.0/16, 10.0.0.0/8, 172.16.0.0/12, localhost, *.local
tun-excluded-routes = 192.168.100.0/24, 10.8.0.0/24

[Host]
# 内部开发服务可直接指定静态映射或专属内网 DNS
nas.internal.home = 192.168.50.20
*.corp.example = server:10.0.0.53

[Rule]
# 访问家中 Ponte 设备本身及私有子网
DOMAIN-SUFFIX,sgponte,DIRECT
IP-CIDR,192.168.50.0/24,DEVICE:home-mac,no-resolve
# 特定需要家庭宽带 IP 身份的服务走家中出口
DOMAIN-SUFFIX,mybank-home.example,DEVICE:home-mac`,
      list: [
        '当 Mac mini 与手机处于同一家庭 Wi-Fi 下时，Surge Ponte 会智能优先走局域网直连，避免不必要的外部绕行。',
        'always-real-ip 中的 *.internal.home 确保本地或企业认证域名不被分配 198.18.x.x 虚拟地址，减少证书或客户端校验报错。',
        'tun-excluded-routes 示例中排除了另一条独立 VPN 或测试环境网段，降低两个虚拟网卡互相抢夺路由表的风险。',
      ],
    },
    {
      id: 'config',
      heading: '五、配置说明：易混淆 DNS 与排除参数速查',
      paragraphs: [
        '从 Clash 或 mihomo 迁移过来的玩家，最容易把另一套生态的 YAML 字段名硬塞进 Surge 配置里。下表专门整理了关键参数的作用边界与常见误写对照。',
      ],
      table: {
        headers: ['Surge 正确参数', '所属段落', '核心作用', '常见误区提醒'],
        rows: [
          ['dns-server', '[General]', '定义传统解析及加密 DNS 引导服务器', '不要只留境外不可达 IP，否则启动阶段无法解析 DoH 域名'],
          ['encrypted-dns-server', '[General]', '启用 DoH/DoH3/DoQ/DoT 等加密上游', '填写完整协议前缀（如 https:// 或 quic://）'],
          ['always-real-ip', '[General]', '跳过 Fake IP 并返回真实解析地址', '切勿写成 fake-ip-filter（该词属 Clash 语法）'],
          ['skip-proxy', '[General]', '指定绕过代理的域名或 CIDR（iOS 转交接口直连）', '不要漏掉 localhost 与常用局域网段'],
          ['tun-excluded-routes', '[General]', '将特定网段彻底排除在增强模式虚拟网卡之外', '与企业内网 VPN 网段冲突时优先在这里补齐'],
        ],
      },
    },
    {
      id: 'troubleshooting',
      heading: '六、常见故障解决：内网失联与 Ponte 无法穿透',
      paragraphs: [
        '底层接管与穿透涉及操作系统路由、路由器 NAT 类型与运营商防火墙，遇到异常时切忌盲目重启路由器，应按链路层级逐步确认。',
      ],
      list: [
        '打开增强模式后公司内网系统或路由器后台白屏：先检查该域名是否在请求记录中显示被分配了 198.18 网段的 Fake IP，若是则将其加入 always-real-ip；同时核查公司 VPN 是否占用了重叠网段，将其补进 tun-excluded-routes。',
        '加密 DNS 开启后偶发所有域名卡顿：检查 dns-server 引导地址是否响应正常，以及当前所在 Wi-Fi 是否屏蔽了 UDP 853/443 或 QUIC 端口；测试期间可临时切回标准 https:// DoH 验证。',
        '出门后手机无法连上 home-mac.sgponte：依次确认家中 Mac 是否已休眠断网、两端是否登录同一苹果 iCloud 账户、家里路由器 UPnP/端口映射状态，以及承担穿透辅助的代理节点是否支持并开启了 udp-relay=true。',
        '升级 macOS 大版本后增强模式灰色不可用或报错：旧权限在系统大更新后偶有失效，前往系统设置重新核验并授权 Surge 网络扩展即可恢复。',
      ],
    },
    {
      id: 'security',
      heading: '七、安全注意事项：内网暴露边界与解析隐私',
      paragraphs: [
        '相比手动去路由器上打开 80、443 或 SSH 端口映射到公网，Surge Ponte 的安全基线显然高出许多，但仍需保持基本的最小暴露习惯。',
      ],
      list: [
        '加密 DNS 可以防止明文域名查询被链路窃听与抢答，但前提是选用可信合规的解析服务商，避免盲目填写来历不明的私人 DoH 接口。',
        '家中启用了 Ponte 服务端的 Mac 上，仍应为 NAS、路由器后台和开发服务保留强口令与双重认证，切忌认为走内网穿透就可以裸奔无密码。',
        '在咖啡馆、机场等公共 Wi-Fi 使用增强模式时，注意不要在未隔离信任的局域网内长期开放允许局域网设备连接本地代理端口（allow-wifi-access）。',
      ],
    },
    {
      id: 'summary',
      heading: '八、总结',
      paragraphs: [
        '掌握加密 DNS、always-real-ip、合规增强模式与 Surge Ponte 后，Surge 才真正从单纯的“分流软件”蜕变成为一套顺手的个人网络中枢。你既能让浏览器与开发终端按同一套干净的规则运行，也能在任何有蜂窝信号的地方安全取回家中资料，不必再把管理端口裸露在公网扫描之下。',
        '如果你还承担着应用抓包、接口联调或需要把个性化改动拆分到可独立开关的补丁里，欢迎继续阅读下一篇 Modules 模块化管理与 HTTPS MITM 调试实战。',
      ],
    },
  ],
  faq: [
    {
      q: '为什么我把 Clash 配置里的 fake-ip-filter 复制进 Surge 后完全不生效？',
      a: '因为两者虽然都采用 Fake IP 机制（在虚拟接口层先返回保留网段地址再还原真实域名），但配置文件语法完全独立。Surge 使用的是 [General] 段落下的 always-real-ip 参数，并不识别 fake-ip-filter；同理，如果遇到公司内网域名解析失败，应当修改 always-real-ip 并按需在 [Host] 指定专属解析服务器。',
    },
    {
      q: 'Surge Mac 开启增强模式后，会影响系统自带的隔空投送或局域网打印机吗？',
      a: '只要 skip-proxy 与 always-real-ip 正确包含了 127.0.0.1、*.local 以及家庭常用私有网段（如 192.168.0.0/16 与 10.0.0.0/8），绝大多数局域网投屏、隔空投送和无线打印都可以正常工作。若遇到少数老旧硬件发现协议受阻，可尝试将该设备的固定网段补入 tun-excluded-routes 后重测。',
    },
    {
      q: '家里宽带没有公网 IPv4，是不是就彻底用不了 Surge Ponte？',
      a: '并非如此。Surge Ponte 设计时就考虑了多层 NAT 的复杂国内宽带环境：当直连 IPv4 或 IPv6 不可用时，它会自动尝试借助双方都能连通且支持 UDP 转发的代理节点执行 NAT 穿透或中转协商。只要你手头保留至少一条配置了 udp-relay=true 的可用线路（例如 Snell、Shadowsocks 或 Trojan），通常也能顺利建连。',
    },
    {
      q: '老教程里建议把 vif-mode 设为 auto 或 v2，新版 Surge Mac 还要写吗？',
      a: '不需要再写了。根据 Surge 官方知识库说明，受 macOS 新系统架构演进影响，增强模式已统一迁移至苹果合规的 Network Extension（NE VIF）框架实现，旧版 vif-mode 相关参数已经废弃失效。在运行 macOS 12 及以上系统的新版 Surge Mac 中，保持配置精简干净并按系统弹窗授予网络扩展权限即可。',
    },
  ],
  relatedLinks: [
    { label: '返回 Surge 客户端详情页', path: '/clients/surge/' },
    { label: '上一篇：策略组与 RULE-SET 分流编排', path: '/clients/surge/policy-groups-and-rulesets/' },
    { label: '下一篇：Modules 模块、MITM 与调试', path: '/clients/surge/modules-mitm-and-debugging/' },
    { label: 'iPadOS 客户端总览', path: '/clients/ipados/' },
    { label: 'macOS 客户端总览', path: '/clients/macos/' },
  ],
};
