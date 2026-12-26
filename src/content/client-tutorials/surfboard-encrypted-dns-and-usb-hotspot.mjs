export default {
  code: 'CY-CT-SFB3',
  clientId: 'surfboard',
  seriesOrder: 3,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/surfboard/',
  activeNavPath: '/clients/',
  url: '/clients/surfboard/encrypted-dns-and-usb-hotspot/',
  category: 'Surfboard',
  badge: 'DNS热点',
  verifiedAt: '2026-12-26',
  title: 'Surfboard 加密 DNS 配置与 USB 共享热点代理实操',
  seoTitle: 'Surfboard 加密 DNS 与 USB 热点共享代理配置｜机场测一测',
  metaDescription: '详解 Surfboard 的 dns-server 与 encrypted-dns-server 协同、DoH/DoT 选型、Host 静态映射，以及通过 USB 共享网络给笔记本提供代理的步骤。',
  summary: '聚焦出差办公与公共 Wi-Fi 防劫持场景：拆解 Surfboard 中引导 DNS 与加密 DNS 的职责分工，说明旧式 doh-server 兼容性与静态 Host 映射用法，并完整演示手机经 USB 共享带动办公本上网时的端口监听与防火墙安全配置。',
  geoSnapshot: {
    whatIsIt: '面向 Surfboard 用户的加密域名解析与多设备共享网络操作指南，覆盖酒店弱网防劫持及移动办公 USB 代理共享。',
    publicFacts: 'Surfboard 官方手册在 General 区块提供 dns-server、encrypted-dns-server（支持 DoH、DoH3、DoQ、DoT）、doh-server（解析时自动归并）、always-real-ip、http-listen 与 socks5-listen 参数，并支持 Host 静态映射区块。',
    checkFocus: '区分引导明文 DNS 与加密上游 DNS 的分工、关闭或协调 Android 系统私人 DNS 避免冲突、共享网络时仅在可信环境下绑定监听端口并及时关闭。',
    basis: '依据 manual.getsurfboard.com General 与 Host 文档规范以及常见 Android USB 网络共享路由特征整理。',
    unknowns: '不同品牌手机定制 ROM 对 USB 共享子网隔离与防火墙放行策略存在差异，笔记本侧需结合系统网关地址实测核验连通性。'
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备与场景痛点识别',
      paragraphs: [
        '经常在机场候机厅、高铁车厢或连锁酒店办公的用户，常常会碰到两类恼人问题：第一类是接入公共无线网后，部分技术文档站点虽然延迟绿字正常，却频频出现证书报错或跳转到陌生认证页，背后往往是传统明文 53 端口域名查询遭到劫持或抢答；第二类则是手头笔记本没有独立安装代理工具，或者公司办公本受限于管理策略无法随意部署桌面客户端，只想临时借用安卓手机的网络共享完成海外资料检索。',
        'Surfboard 在配置层正好针对这两类需求预留了清晰入口。一方面，可以通过加密 DNS 协议把域名查询包裹在 TLS 或 HTTPS 通道中发往可信上游；另一方面，可以在配置文件内显式打开本地 HTTP 与 SOCKS5 代理监听端口，配合手机的 USB 共享网络或个人热点，让副设备通过指定代理地址协同出站。',
        '在正式改写参数前，请准备一根支持数据传输的优质 USB 线缆（劣质充电线无法建立共享网卡），确认笔记本管理员或普通账户拥有调整系统代理设置的权限，同时提前排查手机系统设置里是否已经开启了安卓自带的“私人 DNS”功能，以免出现双重加密解析相互卡死的尴尬局面。'
      ],
      list: [
        '确认准备的是支持数据通信的 USB 线缆，而非仅通电的纯充电线。',
        '先记下手机当前处于可信家庭网络下还是公共开放热点环境，决定监听端口开关时机。',
        '核对安卓系统网络设置中的私人 DNS 状态，调试阶段建议先改为自动或关闭以便观察日志。',
        '记录下你需要固定本地解析的内网域名（例如测试机或家用 NAS 域名），便于写入 Host 区块。'
      ]
    },
    {
      id: 'environment',
      heading: '适用环境与 ROM 差异说明',
      paragraphs: [
        '加密 DNS 部分适用于所有运行 Android 7.0 及以上系统的设备，无论连接蜂窝数据还是家庭宽带均能明显减少域名抢答风险。但在国内主流运营商网络下，挑选海外加密解析端点时要考量物理可达性：某些国外 DoH 服务在未走代理直连时丢包率极高，若盲目填入且没有搭配可靠引导地址，反而会导致所有网页首开等待好几秒。',
        'USB 共享与热点代理部分则与终端系统环境高度相关。手机与电脑通过 USB 建立共享网络时，电脑侧通常会被分配一个私有网段地址，手机作为该网段的默认网关运行。相较纯 Wi-Fi 热点，USB 共享抗干扰更强、耗电相对较低且能一边给手机充电一边办公，是差旅途中最实用的连接方案。',
        '需要如实指出的是，部分手机厂商为了加强安全隔离，在定制系统内核中限制了热点客户端直接访问手机本机 VPN 虚拟网卡或特定监听端口。Surfboard 在近年的移动版更新中已专门强化过 USB 热点服务保活逻辑，但具体到每台设备能否零阻碍握手，仍需配合笔记本防火墙放行与 Surfboard 请求日志实机验证。'
      ],
      table: {
        headers: ['解析方式', '协议前缀示例', '传输特征与适用考量'],
        rows: [
          ['系统/明文引导', 'system 或传统 IP', '主要用于解析加密 DNS 服务器自身域名与必要回退'],
          ['DoH', 'https://.../dns-query', '走标准 443 端口 HTTPS 隧道，穿透酒店与办公网防火墙能力强'],
          ['DoT', 'tls://...:853', '独立 853 端口加密连接，部分严格公共 Wi-Fi 可能封禁该端口'],
          ['DoH3 / DoQ', 'h3:// 或 quic://', '基于 QUIC 传输降低握手开销，前提是当前网络不限制 UDP 流量'],
          ['静态 Host', '域名 = IP', '直接跳过网络查询返回固定地址，适合局域网服务与排障锁定']
        ]
      }
    },
    {
      id: 'steps',
      heading: '配置加密 DNS 与启用 USB 共享代理的详细步骤',
      paragraphs: [
        '第一步先处理域名解析策略。打开你正在维护的 Surfboard 文本配置，定位到 General 区块，保留 dns-server = system 以及一至两个本地区域可达的可靠传统地址作为引导解析器。记住，明文引导地址并非多余：当你在 encrypted-dns-server 中填写的是带域名的 HTTPS 地址时，客户端启动瞬间必须先通过引导 DNS 把该加密服务器本身的域名解析成 IP，才能建立后续加密查询。',
        '第二步填写 encrypted-dns-server。如果不确定所在酒店无线网是否放行 UDP 或 853 端口，首选走 443 端口的 DoH 地址，因为它与普通加密网页流量特征高度一致，成功率最为稳定。早期教程中常见单独的 doh-server 字段，Surfboard 解析引擎现已能在读取阶段将其自动归并到 encrypted-dns-server，但新写配置时推荐直接使用现代统一字段以免产生重复歧义。',
        '第三步则是配置副设备共享监听端口。在 General 区块加入 http-listen 与 socks5-listen 参数，绑定地址写为 0.0.0.0 加高位自定义端口（例如 10808 与 10809），这样来自 USB 共享网卡接口的请求才能抵达 Surfboard。保存配置并重新连接后，用数据线连接手机与笔记本，在手机系统网络设置中打开 USB 共享网络，随后查看笔记本获得的默认网关 IP，把该网关地址与对应端口填入笔记本浏览器或系统代理设置中即可。'
      ],
      list: [
        '在 General 区块保留 system 与可信本地引导 DNS，确保加密服务器域名能够顺利启动解析。',
        '优先填写走 443 端口的 DoH 加密上游地址，弱网或严格防火墙环境下兼容性最稳。',
        '如遇游戏联机、语音通话或特殊客户端对虚拟映射 IP 敏感，将其域名列入 always-real-ip。',
        '需要给电脑共享时，在 General 添加 http-listen 与 socks5-listen 并选用非默认高位端口。',
        '连接数据线开启手机 USB 网络共享，在笔记本执行 ipconfig 或 ip route 查看默认网关地址。',
        '将笔记本系统 HTTP/SOCKS 代理指向手机网关 IP 和刚才设定的端口，测试访问国内外目标站点。'
      ]
    },
    {
      id: 'example',
      heading: '实际操作示例：酒店办公场景 USB 共享安全模板',
      paragraphs: [
        '设想一次典型的出差情景：你在酒店房间连接无线网，但发现酒店路由器对常见域名做了劫持弹窗，而手上的办公笔记本不允许私自安装第三方代理核心。此时只需在备用安卓机上启用如下脱敏配置，手机负责接入酒店网络、完成认证并建立加密 DNS 分流，再通过一根 USB 数据线把办公本挂到手机网关下。',
        '配置里同时展示了几个极其实用的协同细节：对本地测试机与路由器后台域名直接通过 Host 区块静态钉死地址，防止反复查询浪费时间；将部分需要真实 IP 建链的联机检测域名放进 always-real-ip；并在出差结束后提醒自己注释掉 0.0.0.0 监听行，还原为日常仅本机使用的干净状态。'
      ],
      codeBlock: `[General]
loglevel = notify
ipv6 = false

# 传统/系统引导 DNS（仅用于解析加密服务器自身主机名及必要兜底）
dns-server = system, 223.5.5.5

# 加密上游 DNS（支持 DoH / DoT / DoQ / DoH3，可按可达性逗号分隔）
encrypted-dns-server = https://9.9.9.9/dns-query, tls://1.1.1.1:853

# 遇到依赖真实 IP 建链的联机或验证域名时保持真实解析
always-real-ip = *.srv.nintendo.net, *.stun.playstation.net, xbox.*.microsoft.com

# 本地局域网直连放行
skip-proxy = 127.0.0.1, 192.168.0.0/16, 172.16.0.0/12, 10.0.0.0/8, localhost, *.local

# 临时共享给 USB 网卡或可信热点设备（办公结束建议注释或改为 127.0.0.1）
http-listen = 0.0.0.0:10808
socks5-listen = 0.0.0.0:10809

[Host]
nas.home.example = 192.168.1.50
dev-box.example = 10.10.2.15`
    },
    {
      id: 'config-notes',
      heading: '配置说明：监听地址差异与加密 DNS 优先级',
      paragraphs: [
        '在填写 http-listen 和 socks5-listen 时，前面的 IP 地址决定了安全边界。如果只填 127.0.0.1，那么只有手机本机内部的应用能够连接该端口，USB 共享另一端的笔记本会被直接拒之门外；填写 0.0.0.0 则表示监听手机当前所有网络接口，包括 USB 共享网卡、Wi-Fi 热点网段以及手机本身连入的外部无线局域网。这也解释了为什么日常不共享时绝不能图省事长期保留 0.0.0.0。',
        '针对加密 DNS 的排错，还要弄清“本地解析”与“规则远端解析”的边界。在 Surfboard 中，当某条域名规则被配置为走代理且带有 force-remote-dns 时，客户端不会先问本地或上游 DoH 要 IP，而是直接把域名交给远端节点去解析，这对于需要海外 CDN 正确调度或防止 DNS 泄漏尤为关键。encrypted-dns-server 则负责保护那些确实需要在本地发起解析的域名请求，避免在明文 53 端口上被链路中间设备窃听或篡改。',
        '另一方面，如果设备本身连的是需要网页认证的公共 Wi-Fi，打开加密 DNS 前务必先完成 Captive Portal 弹窗认证。很多酒店的认证页面域名只存在于其内部明文 DNS 中，若提前强锁外部加密解析，手机反而解析不到登录页地址导致连 Wi-Fi 显示无互联网。'
      ],
      table: {
        headers: ['参数项', '推荐取值方向', '典型风险或常见误解'],
        rows: [
          ['dns-server', 'system 加本地快速引导地址', '若删空且加密 DNS 填写的是域名，会出现启动解析死锁'],
          ['encrypted-dns-server', '优先填写可达的 https:// DoH', '填写境外高丢包端点反而拖慢国内网站首屏打开速度'],
          ['always-real-ip', '按需收录游戏或 STUN 域名', '滥加所有域名会削弱虚拟映射与规则精确匹配能力'],
          ['http-listen', '临时共享时用 0.0.0.0:高位端口', '在开放公共 Wi-Fi 常驻开启可能遭同网段设备扫描蹭用'],
          ['[Host]', '仅放稳定不变的内网或调试映射', '把经常变动 IP 的公网 CDN 域名写死会导致后续断流']
        ]
      }
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：热点连不上、认证弹窗消失与 DNS 超时',
      paragraphs: [
        '笔记本填好了手机网关 IP 和端口却依旧打不开任何网页，最容易漏查的是电脑端与手机端的网段对齐。注意不要照抄别人教程里的 192.168.42.129，安卓各版本每次开启 USB 共享分配的随机网关并不相同，必须实时查看电脑当前 USB 网卡的默认网关。同时检查笔记本自带防火墙或安全软件是否把未知网络标记为公用网络并拦截了出站端口。',
        '如果电脑能访问代理地址但 Surfboard 日志里压根没有出现来自电脑的请求，通常有两种可能：一是手机系统将 USB 共享接口与代理端口做了隔离，可以尝试先打开手机飞行模式开关或切换一次 USB 共享与 Wi-Fi 热点对比测试；二是配置文件修改后忘记在 Surfboard 首页断开重连，导致新的监听端口根本尚未绑定生效。',
        '遇到所有网页转圈超时但节点本身测速绿字正常时，第一时间排查 DNS 层。先检查是否误在安卓系统设置了无法连通的第三方私人 DNS，再把 encrypted-dns-server 临时换回单一可直连地址或系统默认测试对比。如果刚连上酒店 Wi-Fi 弹出不了登录页，先暂停 Surfboard，完成网页认证后再恢复开启即可。'
      ],
      list: [
        '笔记本代理报错连接被拒绝：核对电脑获取的真实默认网关 IP 是否填错，确认 Surfboard 已重载监听配置。',
        '公共 Wi-Fi 无法弹出认证页：先关闭代理与加密 DNS，完成网页登录后再重新启用连接。',
        '部分国内 App 解析变慢：检查 encrypted-dns-server 是否只填了高延迟境外地址，并合理利用 force-remote-dns 分离国内外解析。',
        'USB 共享中途无故断流：检查手机是否开启了省电休眠限制或数据线接触不良导致网卡掉线重连。'
      ]
    },
    {
      id: 'security',
      heading: '安全注意事项：防范局域网裸开端口风险',
      paragraphs: [
        '把 http-listen 或 socks5-listen 绑定到 0.0.0.0 是一个具有明确风险边界的临时功能。当你身处咖啡馆、机场或公司共享无线网时，同一二层广播域里的其他陌生终端只要扫到你手机开放的高位端口，就能直接借用你的节点流量访问任何站点，既消耗套餐配额，也可能让你的节点账号承担他人访问行为带来的连带风险。',
        '因此请养成两条铁律：一是只要结束给笔记本共享网络，立刻把监听配置行注释掉或改回 127.0.0.1 并重连生效；二是在酒店和公共网络下始终优先使用点对点的 USB 有线共享，尽量避免用开放或弱口令 Wi-Fi 热点长期承载代理转发。同时不要把未加密且未经核实的第三方公共 DNS 随意写入配置，谨防恶意解析重定向。'
      ]
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '合理搭配 dns-server 引导层、encrypted-dns-server 加密通道以及 force-remote-dns 规则选项，能让 Surfboard 在复杂公共网络中兼顾隐私保护与解析速度。而在差旅应急办公时，USB 共享网络配合临时开放的本地代理监听端口，更是免去电脑端部署繁琐步骤的实用方案。',
        '记住安全使用这类能力的底线：按需开启、用完即关，并配合接下来要讲解的分应用绕过与后台保活机制，让手机既当好日常主力终端，也能在关键时刻稳稳充当移动网关。'
      ]
    }
  ],
  faq: [
    {
      q: '同时在配置文件写了 doh-server 和 encrypted-dns-server 会冲突吗？',
      a: '根据 Surfboard 官方解析说明，旧版本遗留的 doh-server 写法在载入时会被自动归并映射到 encrypted-dns-server 字段中。为防止不同上游地址混杂难以排查，建议清理旧的 doh-server 行，统一全部写在 encrypted-dns-server 中，并按优先级或协议类型清晰列出 1 至 2 个可达的可靠端点即可。'
    },
    {
      q: '开启 Surfboard 的加密 DNS 后，还要打开安卓系统自带的私人 DNS 吗？',
      a: '通常不建议同时手动指定互相冲突的第三方私人 DNS。Surfboard 开启后会通过 VpnService 接管大部分应用流量并按自身策略决定本地或远端解析，如果系统层又强制绑定了某个国内无法直连或与分流冲突的 DoT 地址，反而可能导致连接抖动、部分域名解析超时以及认证页面失灵，一般保持系统默认自动即可。'
    },
    {
      q: '笔记本连接手机 USB 共享时，需要同时设置 HTTP 和 SOCKS5 两个端口吗？',
      a: '不需要全部填入，按电脑端软件支持的协议择一配置即可。Windows 和 macOS 的系统代理通常填写 HTTP 端口（如对应 http-listen 设置的端口号）兼容性最广泛；而部分开发终端工具、浏览器扩展或 SSH 转发命令则更偏好 SOCKS5 端口。只要两端协议类型与端口号严格一致，就能正常转发流量。'
    },
    {
      q: '为什么我连上手机热点并设好代理后，电脑依然不能走 Surfboard？',
      a: '常见原因有三项：一是没有把监听地址改为 0.0.0.0 或修改配置后忘记断开重连；二是电脑端填错了手机热点或 USB 共享网卡当前的动态网关地址，或者电脑防火墙拦截了该出站连接；三是少数安卓品牌定制系统对热点子网与 VPN 服务之间做了严格路由隔离，遇到此类底层限制时需查看请求日志核实数据包是否抵达手机。'
    }
  ],
  relatedLinks: [
    { label: '策略组与分流规则进阶', path: '/clients/surfboard/policy-groups-and-split-rules/' },
    { label: '分应用绕过与后台保活', path: '/clients/surfboard/per-app-bypass-and-keepalive/' },
    { label: '配置文件备份与报错排查', path: '/clients/surfboard/profile-backup-and-error-fixes/' },
    { label: 'Surfboard 客户端档案', path: '/clients/surfboard/' },
    { label: 'Android 客户端总览', path: '/clients/android/' }
  ]
};
