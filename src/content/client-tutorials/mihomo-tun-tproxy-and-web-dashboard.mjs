export default {
  code: 'CY-CT-MHM4',
  clientId: 'mihomo',
  seriesOrder: 4,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/mihomo/',
  activeNavPath: '/clients/',
  url: '/clients/mihomo/tun-tproxy-and-web-dashboard/',
  category: 'Mihomo',
  badge: '透明网关',
  verifiedAt: '2026-12-26',
  title: 'Mihomo Linux TUN、TProxy 透明代理与 Web 控制台安全接入',
  seoTitle: 'Mihomo Linux TUN、TProxy 透明代理与 Web 控制台安全接入｜机场测一测',
  metaDescription: '对比 Linux 下 Mihomo 的 TUN 与 TProxy 透明代理架构，拆解 sniffer 嗅探、nftables 防回环联动以及 metacubexd 控制台通过 SSH 隧道安全接入方法。',
  summary: '环境变量只能照顾到遵守规则的少数终端命令，真正想让 Docker、SSH、系统更新乃至全屋智能设备都无缝分流，就得请出 TUN 或 TProxy 透明代理。本文拆解两条路径的配置边界，并演示如何零公网暴露地挂载 metacubexd 网页控制台。',
  geoSnapshot: {
    whatIsIt: '面向 Linux 主机与旁路由网关的 Mihomo 透明代理（TUN/TProxy）架构选型、防火墙协同要点及 RESTful Web 控制台安全接入教程。',
    publicFacts: 'Mihomo TUN 支持 system、gvisor、mixed 三种协议栈与 auto-route、auto-redirect（Linux 专属）；tproxy-port 原生承接 TCP 与 UDP 透明转发；external-ui 可本地托管 metacubexd 或 yacd 静态面板。',
    checkFocus: '核查宿主机是否开启 net.ipv4.ip_forward、内核是否加载 tun/nft_tproxy 模块、Docker 网桥网段是否被误接管以及 external-controller 是否仅绑定内网或回环地址。',
    basis: '依据 wiki.metacubex.one TUN 与 TProxy 章节、external-ui 配置说明及 Linux nftables 策略路由实践整理。',
    unknowns: '不同发行版定制内核与虚拟化平台（如 LXC/OpenVZ）对 TUN 设备与 TProxy 模块的放行策略不一，需结合目标环境 lsmod 与 /dev/net/tun 状态核验。'
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：内核模块与回退通道',
      paragraphs: [
        '只要代理开始接管内核路由表或防火墙包过滤链，配置失误的代价就不再只是“某个网页打不开”，而是整台机器可能无法解析域名甚至断掉局域网访问。因此，在远程 SSH 主机上试验 TUN 或 TProxy 之前，务必确保自己手里有物理控制台、VNC 网页终端或定时自动回滚手段。',
        '先通过三条轻量检查命令摸清宿主机对透明转发的支持程度，尤其要注意你使用的 Linux 发行版（Debian 12+、Ubuntu 22.04+、Fedora）默认采用的是 nftables 还是传统 iptables，以免自己追加的规则链与系统已有工具相互打架。'
      ],
      list: [
        '确认 TUN 设备可用：执行 ls -l /dev/net/tun，若为非特权容器需在宿主机层面显式映射该字符设备并赋予 NET_ADMIN。',
        '检查透明代理模块与防火墙后端：运行 nft --version 确认 nftables 可用，或用 lsmod | grep -E "tun|tproxy" 查看内核模块是否就绪。',
        '核对 IP 转发状态（仅旁路由需要）：执行 sysctl net.ipv4.ip_forward，为局域网其他设备充当网关时必须设置为 1 并写入 /etc/sysctl.d/ 持久化。',
        '确认当前主服务账户权限：如沿用本系列第一篇的 mihomo 专用账号，确认 systemd 单元已包含 CAP_NET_ADMIN、CAP_NET_BIND_SERVICE 与 CAP_NET_RAW 三项能力。',
        '确认本地管理通道安全：提前演练一次 ssh -L 本地端口转发命令，用于后续安全访问仅监听回环地址的网页控制台。'
      ]
    },
    {
      id: 'env',
      heading: '适用环境：TUN 与 TProxy 两条路径怎么选',
      paragraphs: [
        '无桌面 Linux 环境中实现“无感全量接管”主要有两套主流机制：基于虚拟网卡的 TUN 模式和基于防火墙标记的 TProxy 模式。很多人误以为两者可以随意混开，其实它们各有所长，同时启用反而容易引发路由抢占与数据包回环。',
        'TUN 模式在操作系统里凭空创建一张名为 Meta 等名称的三层虚拟网卡，借助 auto-route 自动改写路由表将符合条件的流量引入内核，Linux 下还能叠加 auto-redirect 自动生成重定向规则，上手门槛相对低，非常适合单台开发工作站、构建机以及部分旁路由。TProxy 模式则完全工作在 Linux 内核 Netfilter 协议栈里，不经过额外虚拟网卡封装，既能同时拦截 TCP 与 UDP 并保留原始源/目的 IP，也方便精细指定只接管某台局域网终端或排除某个容器网桥，但要求运维者自行维护策略路由与 nftables 规则集。'
      ],
      table: {
        headers: ['对比维度', 'TUN 虚拟网卡模式', 'TProxy 透明代理模式'],
        rows: [
          ['配置复杂度', '低，依赖 auto-route / auto-redirect 自动编排', '中高，需手动配合 ip rule/route 与 nftables'],
          ['TCP / UDP 支持', '完整支持 TCP 与 UDP，需关注堆栈选择', '原生同时透明转发 TCP 与 UDP（含 QUIC/DNS）'],
          ['协议栈选项', 'system（高性能）、gvisor（强隔离）、mixed（混合）', '直接依托 Linux 原生内核协议栈转发'],
          ['容器与内网排除', '需留意 auto-detect-interface 与网段排除列表', '可在 nftables 规则头部精确按网段或接口放行'],
          ['典型推荐场景', '单机全量接管、免手写防火墙脚本的轻量网关', '追求极低转发损耗、复杂多网段分治的专职旁路由']
        ]
      }
    },
    {
      id: 'steps',
      heading: '详细操作步骤：启用透明模式与挂载外部面板',
      paragraphs: [
        '为了控制变更风险，建议把透明转发和 Web 控制台拆开两步验收：先在不开透明代理的前提下把 external-ui 面板调通，确认你可以在浏览器里直观看到节点延迟、规则命中和实时连接；然后再开启 TUN 或 TProxy，一旦某个应用断流立刻就能在面板的连接列表里抓到现行。'
      ],
      list: [
        '第一步：准备静态面板文件。从 MetaCubeX/metacubexd 的官方发布归档下载静态构建包（或借助 config.yaml 中的 external-ui-url 自动拉取）解压到 /etc/mihomo/ui 目录，确认目录属主归 mihomo 所有。',
        '第二步：在 config.yaml 中配置 external-controller: 127.0.0.1:9090、强随机 secret 以及 external-ui: ui，重载后从自己电脑用 SSH 隧道映射 9090 端口并打开浏览器验收面板。',
        '第三步：决定透明接管路径。若选 TUN，在配置里启用 tun、auto-route、auto-redirect 与 auto-detect-interface，同时配置 sniffer 域名嗅探以补全纯 IP 连接的真实域名信息；若选 TProxy，则保留 tun.enable: false，改设 tproxy-port: 7893 与 routing-mark: 666。',
        '第四步：对于 TProxy 场景，提前准备仅针对内网与目标转发流量生效的策略路由与 nftables 规则，特别注意在链首豁免私有地址、广播地址以及带有 routing-mark 标记的 Mihomo 自身出站包，避免致命死循环。',
        '第五步：检查 Docker 等虚拟网桥兼容性。若宿主机同时跑着容器，核对 docker0 与自定义网桥网段已被排除，验证容器内部访问外网与宿主机映射端口均不受扰动。',
        '第六步：通过另一个终端发起测试访问，回到 metacubexd 面板的“连接”视图核对目标域名、嗅探结果、命中规则与实际出口节点。'
      ]
    },
    {
      id: 'example',
      heading: '实际操作示例：TUN 加嗅探配置与 SSH 隧道访问',
      paragraphs: [
        '下面展示一套适合现代 Linux 主机的 TUN 叠加域名嗅探与外部控制台接入配置片段，同时给出旁路由启用 TProxy 时的关键 nftables 路由防环思路以及通过 SSH 安全打开 metacubexd 面板的终端命令。'
      ],
      codeBlock: `# /etc/mihomo/config.yaml — 控制台 + 域名嗅探 + TUN 示例
external-controller: 127.0.0.1:9090
secret: "REPLACE_WITH_OPENSSL_RAND_HEX_24"
external-ui: ui
# 可选：首次加载由内核拉取 metacubexd 静态资源
external-ui-url: "https://github.com/MetaCubeX/metacubexd/archive/refs/heads/gh-pages.zip"

# 启用域名嗅探，便于接管纯 IP 请求时还原真实域名
sniffer:
  enable: true
  parse-pure-ip: true
  sniff:
    HTTP:
      ports: [80, 8080-8880]
      override-destination: true
    TLS:
      ports: [443, 8443]
    QUIC:
      ports: [443, 8443]
  skip-domain:
    - "Mijia Cloud"
    - "+.push.apple.com"

# 路径 A：Linux TUN 自动路由与自动重定向模式
tun:
  enable: true
  stack: mixed
  auto-route: true
  auto-redirect: true
  auto-detect-interface: true
  dns-hijack:
    - any:53
    - tcp://any:53
  exclude-interface:
    - docker0
  route-exclude-address:
    - 172.17.0.0/16

# 路径 B（备选，勿与路径 A 同时开启）：TProxy 监听与防回环标记
# tproxy-port: 7893
# routing-mark: 666

# --- 以下为管理电脑上执行的 SSH 隧道命令（零公网暴露） ---
# 将远端仅监听回环的 9090 端口安全转发到本地 19090
ssh -N -L 19090:127.0.0.1:9090 ops@your-linux-host

# 随后在本地浏览器访问：
# http://127.0.0.1:19090/ui/
# 填入控制地址 http://127.0.0.1:19090 与 config.yaml 中的 secret 即可登录`
    },
    {
      id: 'config-notes',
      heading: '配置说明：协议栈选型、TProxy 防环与旁路由要点',
      paragraphs: [
        '在 TUN 模式下，stack 字段决定了虚拟网卡内部如何重组 TCP/UDP 报文：system 栈直接借用宿主机 Linux 网络栈，吞吐高、CPU 占用低，但在部分防火墙策略异常严苛或容器套娃环境里偶尔会出现怪异丢包；gvisor 栈在用户态独立实现协议处理，隔离性与兼容性更稳；mixed 栈通常让 TCP 走 system、UDP 走 gvisor，是兼顾性能与稳态的折中默认选择。',
        '而如果你决定改用 TProxy 作为旁路由网关，有三行策略路由逻辑是绝对核心：先给未绕过的非私网流量打上标记（例如 fwmark 1），再通过 ip rule add fwmark 1 table 100 与 ip route add local 0.0.0.0/0 dev lo table 100 将其送入本地 TProxy 端口（7893）；同时必须确保 Mihomo 自己发出的出站包带有 routing-mark（如 666）并在防火墙规则开头直接 return 放行。哪怕漏写这一条豁免规则，所有流量都会在内核和 Mihomo 之间无限套圈，几秒内拖死 CPU。',
        '至于 sniffer 域名嗅探，它对透明代理尤其有价值：一些手机或终端会缓存真实 IP 直接连入而绕过你的 DNS，如果没有嗅探，Mihomo 只看到一堆陌生 IP 地址就只能退化为按 IP 网段粗糙分流；启用嗅探后内核会解析 TLS ClientHello 的 SNI 字段还原域名，重新精准命中域名规则。'
      ],
      table: {
        headers: ['核心开关', '推荐值或行为', '核心收益', '潜在副作用提醒'],
        rows: [
          ['tun.stack', 'mixed（异常时切 gvisor）', '平衡吞吐与 UDP 兼容性', '极少数老旧内核上 system 栈需核对防火墙规则'],
          ['tun.auto-redirect', 'true（仅 Linux）', '免手写基础拦截链即可生效', '需与自建 nftables 规则核查是否存在优先级冲突'],
          ['sniffer.skip-domain', '跳过局域网与系统推送域名', '防止破坏 Apple 推送或智能家居局域网认证', '对部分强校验协议强行 override 可能触发握手异常'],
          ['external-ui', 'ui（指向本地静态目录）', '零渲染开销常驻，按需通过浏览器排查', '切勿把该路径放到无写权限或受公网直连访问的目录']
        ]
      }
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：透明接管后的高频断流与面板白屏',
      paragraphs: [
        '第一类高频问题：开启 TUN 后宿主机 SSH 瞬间失联或同网段局域网无法访问。常见原因是开启了 auto-route 却漏排除了管理内网网段或没有正确识别物理出口网卡（auto-detect-interface）。恢复后先在 route-exclude-address 中补齐管理子网，再观察 ip route show table all 确认默认路由和策略表条目是否符合预期。',
        '第二类高频问题：打开 http://127.0.0.1:19090/ui/ 显示 404 或空白。先排查 /etc/mihomo/ui 目录里是否直接包含了 index.html（很多人解压压缩包后多套了一层子目录 metacubexd-gh-pages/，导致 Mihomo 找不到入口文件）；如果服务器处于离线环境无法通过 external-ui-url 拉取，请手工下载解压并修正属主为 mihomo:mihomo。',
        '第三类高频问题：局域网其他终端把默认网关指向旁路由后，能打开网页但打不开视频会议或游戏语音。这说明 TCP 流量已顺利接管，但 UDP 通道没有打通。先核查代理节点是否已开启 udp: true、远端机场是否允许 UDP 转发，再检查防火墙转发链是否遗漏了对 UDP 数据包的 TProxy/TUN 拦截。'
      ]
    },
    {
      id: 'security',
      heading: '安全注意事项：严防控制台裸奔与内网越界',
      paragraphs: [
        'metacubexd 和 yacd 等网页控制台虽然只是前端静态页面，但背后的 external-controller 接口拥有极高权限：它能读取所有活跃连接域名、切换路由规则、强制断开会话甚至触发配置热重载与内核更新。一旦绑定到公网网卡且忘记配置强 secret，整台网关就等同于对全互联网敞开管理后台。',
        '务必坚守三条底线：第一，external-controller 永远优先绑定 127.0.0.1 或仅内网可达的管理网段，远程运维一律走 SSH 端口转发或 WireGuard 加密隧道；第二，secret 必须使用随机生成的强令牌并定期轮换；第三，如果必须把网关暴露给同办公室的多台终端，应在防火墙层面显式限定允许连入代理端口与 DNS 端口的源 IP 段，防止陌生设备蹭用。'
      ]
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '合理运用 TUN（auto-route 加 auto-redirect）与 TProxy 透明代理，可以把无桌面 Linux 主机真正升级为免客户端维护的高效率网络出口；而通过本地静态托管加 SSH 隧道接入 metacubexd 控制台，又在零渲染开销的前提下找回了媲美桌面客户端的可观测排障体验。',
        '至此你的服务已经能够平稳承接本机乃至局域网流量。最后一篇教程将聚焦长期运维阶段的核心课题：如何借助 API 与 journald 高效检索异常日志、如何安全地完成二进制与 Geo 库升级，以及怎样构建可脱敏、可回滚的配置备份流程。'
      ]
    }
  ],
  faq: [
    {
      q: '在 Linux 主机上可以同时把 tun.enable 设为 true 又开启 tproxy-port 吗？',
      a: '技术上语法不报错，但在路由设计上强烈不建议毫无隔离地混开。两套透明接管机制同时介入包转发极易出现流量重复拦截、源地址改写混乱或难以排查的双重回环。正确做法是明确选定一条主力路径：单机或简单旁路由优先 TUN 自动路由，高度定制的专职网关则关闭 TUN 并由 nftables 精准将目标流量导入 TProxy 端口。'
    },
    {
      q: '用 SSH 隧道打开本地 metacubexd 面板时，会不会把我的 secret 暴露到公网上？',
      a: '不会。因为远端 external-controller 只监听在服务器内部的 127.0.0.1，公网压根访问不到这个端口；所有你在本地浏览器里发出的 API 请求与密钥验证都封装在加密的 SSH 会话内部传输，既免去了自己折腾公网 HTTPS 证书的麻烦，又大幅压缩了攻击暴露面。'
    },
    {
      q: '为什么开启 TUN 并配合 Docker 运行后，容器内突然解析不了外部域名了？',
      a: '容器通常通过 docker0 或自定义网桥把 DNS 请求转发给宿主或外部公共地址，当 TUN 的 auto-route 与 dns-hijack 全局介入后，可能破坏 Docker 内置 127.0.0.11 解析器或让容器回包路由错乱。建议在 exclude-interface 与 route-exclude-address 中明确排除相关容器网桥与网段，再按需在容器侧显式使用宿主机局域网代理端口。'
    },
    {
      q: 'sniffer 开启 override-destination 后对所有加密流量都有好处吗？',
      a: '并不是。对于常规网页 HTTP 与 HTTPS 请求，根据嗅探域名覆盖目的地能帮助还原准确分流；但部分内部系统、设备认证服务或带有严格证书与 IP 绑定的私有协议，在强行改写目的地址后反而会握手失败。日常运维应结合 skip-domain 跳过推送及局域网域名，遇到冷门业务报错时先对照连接日志排查嗅探行为。'
    }
  ],
  relatedLinks: [
    { label: 'Fake-IP DNS 与 GeoSite 规则编排', path: '/clients/mihomo/fakeip-dns-and-geosite-rules/' },
    { label: '日志诊断、安全升级与配置备份', path: '/clients/mihomo/logs-updates-and-config-backup/' },
    { label: 'Mihomo 安装与 systemd 守护', path: '/clients/mihomo/linux-install-and-systemd-daemon/' },
    { label: 'v2rayA 透明代理方案对比', path: '/clients/v2raya/' },
    { label: 'Linux 客户端专题导览', path: '/clients/linux/' }
  ]
};
