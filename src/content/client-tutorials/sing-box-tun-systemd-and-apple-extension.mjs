export default {
  code: 'CY-CT-SBX4',
  clientId: 'sing-box',
  seriesOrder: 4,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/sing-box/',
  activeNavPath: '/clients/',
  url: '/clients/sing-box/tun-systemd-and-apple-extension/',
  category: 'sing-box',
  badge: '虚拟网卡',
  verifiedAt: '2026-12-26',
  title: 'sing-box TUN 虚拟网卡深度配置：Linux systemd 最小权限与 Apple/Android 扩展调优',
  seoTitle: 'sing-box TUN、systemd 守护与移动扩展调优｜机场测一测',
  metaDescription: '详解 sing-box TUN 虚拟网卡 stack 选择、Linux 非 root systemd CAP_NET_ADMIN 赋权、SSH 防失联及 SFM/SFI/SFA 扩展调优。',
  summary: '只靠本地代理往往无法接管终端、容器与忽略系统设置的软件，而贸然开启 TUN 又容易在服务器上弄断 SSH 或触发手机后台回收。本教程对比三类 TUN 协议栈，演示 Linux 最小权限 systemd 守护单元写法，并梳理 Apple Network Extension 与 Android VpnService 的调优要点。',
  geoSnapshot: {
    whatIsIt: '面向桌面、Linux 服务器与移动端的 sing-box TUN 虚拟网卡及系统扩展部署运维指南。',
    publicFacts: 'sing-box 原生 TUN 入站支持 system、gvisor 与 mixed 协议栈；Linux 平台可通过 systemd 的 AmbientCapabilities 授予 CAP_NET_ADMIN 等最小网络能力；Apple SFM/SFI 基于原生 Network Extension，Android SFA 基于 VpnService。',
    checkFocus: '排查 auto_route 与 strict_route 对内网及 SSH 回连路由的影响、systemd-resolved DNS 冲突、最小权限账号配置以及苹果网络扩展的后台内存上限。',
    basis: '依据 Linux 网络能力规范、systemd 单元标准及 sing-box 官方 TUN 入站参数文档整理。',
    unknowns: '不同 Linux 发行版防火墙后端（ufw、firewalld、nftables）及国产 Android 定制 ROM 的保活策略差异显著，请结合具体宿主环境实测验证（核验日期 2026-12-26）。'
  },
  sections: [
    {
      id: 'sbx4-prep',
      heading: '使用前准备：核验系统接口与回退通道',
      paragraphs: [
        '在无头 Linux 服务器或远程办公主机上启用 TUN 虚拟网卡，属于会直接改写操作系统路由表的敏感操作。开始配置之前，务必先确认自己拥有带外控制台（如云厂商 VNC 救援终端）或设置了超时自动回滚任务，以免路由规则把当前 SSH 会话切断后无法重新连入。',
        '同时核对底层系统依赖：Linux 需确认 /dev/net/tun 设备文件存在且内核支持策略路由，了解本机正在运行 systemd-resolved、NetworkManager 还是传统 resolv.conf；Android 端需要留意手机厂商对 VPN 后台自启动和电池优化的管控位置；macOS 与 iOS/iPadOS 则提前确认没有同时启用另一款抢占虚拟网卡的企业 VPN 或安全过滤应用。'
      ],
      list: [
        'Linux 服务器先运行 ls -l /dev/net/tun 确认虚拟网卡设备可用。',
        '提前记录本地内网网段（如公司 LAN、Docker 默认桥接段）与 SSH 管理源 IP 地址。',
        '在切换 TUN 前先用 mixed 入站确认节点出站本身连通正常，避免同时排查两层问题。'
      ]
    },
    {
      id: 'sbx4-env',
      heading: '适用环境：三类 TUN 协议栈与系统框架差异',
      paragraphs: [
        'sing-box 的 TUN 入站在不同平台上提供了 system、gvisor 和 mixed 三种协议栈选项。它们决定数据包离开操作系统网卡队列后，由谁来重建 TCP/UDP 会话。理解其特性差异，能避免在低配机器或容器宿主机上盲目套用不合适的参数。'
      ],
      table: {
        caption: 'sing-box TUN 协议栈模式特性对照',
        headers: ['stack 选项', '处理机制', '资源与兼容性特征', '推荐适用场景'],
        rows: [
          ['system', '依托宿主机内核 TCP/IP 协议栈', '吞吐效率较高，但依赖系统内核行为', 'Linux 桌面、常规服务器或高性能路由'],
          ['gvisor', '在用户态运行独立网络协议栈', '跨系统兼容性稳健，CPU 与内存略高', '特殊内核、复杂虚拟化或系统栈异常环境'],
          ['mixed', 'TCP 交由 system，UDP 交由 gvisor', '兼顾 TCP 效率与 UDP 转发稳定性', '多数桌面终端与通用跨平台日常部署']
        ]
      }
    },
    {
      id: 'sbx4-steps',
      heading: '详细操作步骤：Linux 服务化部署与移动扩展配置',
      paragraphs: [
        '为了让 TUN 服务既能开机稳定自启，又不至于带来过大的系统安全暴露面，Linux 推荐采用独立非特权用户加 systemd 能力授信的模式；苹果与安卓官方客户端则应顺应各自的原生扩展规则调优。'
      ],
      subsections: [
        {
          id: 'sbx4-linux-user',
          heading: '第一步：创建专用无登录运行账户与目录授权',
          paragraphs: [
            '在 Linux 终端使用 useradd -r -s /usr/sbin/nologin sing-box 创建一个无 Shell 登录权限的系统账号，接着创建 /etc/sing-box 与 /var/lib/sing-box 目录。将配置文件 config.json 属组设为 sing-box 并把权限收紧为 0640，确保普通用户无法窥视节点密码，同时服务进程本身也无法随意修改系统其他重要文件。'
          ]
        },
        {
          id: 'sbx4-systemd-unit',
          heading: '第二步：编写赋予 CAP_NET_ADMIN 的 systemd 单元',
          paragraphs: [
            '在 /etc/systemd/system/sing-box.service 中，通过 User=sing-box 声明低权限身份，再借助 AmbientCapabilities 与 CapabilityBoundingSet 精准授予 CAP_NET_ADMIN 与 CAP_NET_BIND_SERVICE。此外建议加上 ExecStartPre 调用 sing-box check 预检配置，一旦某天不小心写坏了 JSON，服务会干净拒绝启动并留下清晰日志，而不会陷入高速重启风暴。'
          ]
        },
        {
          id: 'sbx4-tun-route-protect',
          heading: '第三步：谨慎设置 auto_route、strict_route 与内网豁免',
          paragraphs: [
            '在 TUN 入站对象中开启 auto_route 会自动下发接管默认路由的策略规则；若计划在无头服务器上使用，务必核实 route_exclude_address 已列出局域网段、云平台元数据网段以及需要直连的管理端地址，并慎重评估 strict_route。因为 strict_route 在强化防泄漏的同时，偶尔会拦截容器网桥回环或造成部分局域网反向入站连接无响应。'
          ]
        },
        {
          id: 'sbx4-apple-android',
          heading: '第四步：Apple SFM/SFI 与 Android SFA 扩展调优',
          paragraphs: [
            '在 macOS 的 SFM 与 iOS/iPadOS 的 SFI 中，虚拟网卡托管于系统原生 Network Extension，用户无需自己维护 systemd 单元。调优重点是精简规则集、避免把无用的局域网广播地址导入代理，并在多网络切换（Wi-Fi 与蜂窝）时观察系统是否顺利重建连接。在 Android 的 SFA 上，可通过分应用代理选项排除网银、政务与本地导航 App，并在手机系统设置中关闭对 SFA 的激进省电冻结，防止锁屏数分钟后 VpnService 断开。'
          ]
        }
      ]
    },
    {
      id: 'sbx4-example',
      heading: '实际操作示例：Linux 最小权限 systemd 与 TUN 配置',
      paragraphs: [
        '下面两段内容分别给出一份经过结构精简的 systemd 服务单元文件，以及与其配套的 TUN 入站 JSON 片段（包含私有网段排除与 mixed 协议栈）。实际落盘前请确认 /usr/local/bin/sing-box 路径与系统存在一致，并按需替换示例网段。'
      ],
      codeBlock: `# /etc/systemd/system/sing-box.service
[Unit]
Description=sing-box service
Documentation=https://sing-box.sagernet.org
After=network.target nss-lookup.target network-online.target

[Service]
User=sing-box
Group=sing-box
StateDirectory=sing-box
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE
CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_BIND_SERVICE
ExecStartPre=/usr/local/bin/sing-box check -c /etc/sing-box/config.json
ExecStart=/usr/local/bin/sing-box run -c /etc/sing-box/config.json
Restart=on-failure
RestartSec=10s
LimitNOFILE=infinity

[Install]
WantedBy=multi-user.target

# 对应的 inbounds TUN 片段（示例网段按实际内网调整）
{
  "inbounds": [
    {
      "type": "tun",
      "tag": "tun-in",
      "interface_name": "singtun0",
      "address": ["172.19.0.1/30"],
      "auto_route": true,
      "strict_route": false,
      "stack": "mixed",
      "route_exclude_address": [
        "192.168.0.0/16",
        "10.0.0.0/8",
        "172.16.0.0/12"
      ]
    }
  ]
}`
    },
    {
      id: 'sbx4-config-notes',
      heading: '配置说明：配合 systemd-resolved 与防火墙注意事项',
      paragraphs: [
        '在现代 Ubuntu、Debian 或 Fedora 系统上，如果启用了 TUN 且伴随 auto_route，最容易碰到的隐形阻力来自两处：第一是 systemd-resolved 监听本地存根地址，当其上游解析被重新指向虚拟网卡后，必须确认 sing-box 内部的直连引导 DNS 不会再兜回系统存根形成递归循环；第二是 nftables、ufw 或 firewalld 默认策略可能丢弃非物理网卡的转发数据包，导致终端虽能握手却收不到回包。',
        '另外注意示例里的虚拟网卡地址 172.19.0.1/30 处于私有地址区间，如果本机恰好运行了相同子网的 Docker 容器网络，必须改用其他未占用的小网段（例如 172.29.0.1/30），防止子网重叠引起容器互访失效。至于 Apple 端用户，由于官方 SFI 已将虚拟网卡生命周期交给系统框架管理，配置里通常无需硬编码固定的 interface_name 字段，保持精简即可。'
      ],
      list: [
        '每次修改 unit 文件后需依次执行 systemctl daemon-reload 与 systemctl restart sing-box。',
        '在远端服务器开启 TUN 前，可在临时终端先运行 systemd-run 或计划任务设置五分钟后自动 stop，验证正常再取消回滚。',
        'Android 端开启“阻止未经 VPN 的连接”需格外谨慎，一旦节点或订阅到期失联会导致整机完全断网。'
      ]
    },
    {
      id: 'sbx4-troubleshoot',
      heading: '常见故障解决：权限报错、断连与扩展闪退排查',
      paragraphs: [
        'TUN 模式一旦发生故障，症状通常表现为局部网段失联或服务拉起瞬间失败。可对照下列典型现象逐项排除。'
      ],
      list: [
        '日志提示 operation not permitted 无法创建 tun 接口：核对 unit 文件中的 AmbientCapabilities 与 CapabilityBoundingSet 是否拼写完整，或容器环境中是否遗漏赋予 NET_ADMIN 权限与映射 /dev/net/tun。',
        '启动 TUN 后本机 SSH 立即断开：通常是因为缺少内网或公网回包路由排除（route_exclude_address），或者在没有设置直连豁免的情况下启用了 strict_route；通过 VNC 控制台停止服务并检查 ip rule show。',
        'iPhone 或 iPad 上 SFI 开启片刻后无预警自动断开：高度怀疑 SRS 规则集过大或并发连接过多击穿苹果网络扩展的内存上限，尝试精简远程规则集数量并关闭非必要的高频日志输出。',
        'Android 息屏十多分钟后消息收不到但图标仍在：进入系统应用电池管理，将 SFA 改为无限制后台运行并开启自启动，同时检查国产 ROM 是否在深度休眠时主动切断了代理进程。'
      ]
    },
    {
      id: 'sbx4-security',
      heading: '安全注意事项：控制特权边界与防误操作断网',
      paragraphs: [
        '长期以完整 root 身份运行面向公网收发未知数据包的代理程序，在安全运维上属于高风险实践。通过 Linux systemd 的 Capabilities 机制将权限压缩到创建网卡与绑定端口所需的最小范围，既能避免每次修改配置都提升到最高特权，也能降低潜在软件缺陷造成的横向破坏半径。',
        '同时，请务必在测试机上养成干净卸载和清理的习惯：停用服务后运行 systemctl disable --now sing-box，并用 ip route show 与 ip rule show 确认没有遗留指向 singtun0 的残留策略路由；若曾为局域网透明转发修改过 sysctl IP 转发参数或防火墙规则，也应按变更记录逐项复原，避免破坏系统原有的网络隔离边界。'
      ]
    },
    {
      id: 'sbx4-summary',
      heading: '总结',
      paragraphs: [
        'TUN 虚拟网卡是把 sing-box 真正变成操作系统级统一网络通道的钥匙。在 Linux 服务器与开发机上，依靠低权限账户配合 CAP_NET_ADMIN systemd 单元与严密的内网网段排除，可以兼顾全机接管与远程运维安全；在苹果与安卓移动生态中，顺应 Network Extension 与 VpnService 的原生约束做规则瘦身与后台保活，才能让连接全天候省电稳健。'
      ]
    }
  ],
  faq: [
    {
      q: '在 Linux 桌面用 mixed 入站配合浏览器插件，还是直接开 TUN 更好？',
      a: '取决于你的应用覆盖面。如果平时只有浏览器与少数支持 HTTP_PROXY 环境变量的终端工具需要代理，mixed 入站更轻量、不会干预局域网与容器路由，排错也更简单；只有当你同时使用忽略系统代理的桌面软件、游戏或 Docker 拉取镜像且不想逐一配置时，才更有必要开启 TUN 模式。'
    },
    {
      q: 'macOS 上使用 SFM 启用 TUN 后，为什么和公司办公 VPN 不能同时正常访问内网？',
      a: '两款软件都在争抢系统默认路由表与 DNS 解析权，很容易出现路由覆盖或内网域名被错误送入代理出口的情况。建议在不用跨境代理期间直接断开 SFM，或者明确把公司 VPN 网关地址、内网网段及私有域名后缀列入直连排除规则并关闭相互冲突的增强拦截选项。'
    },
    {
      q: 'Android 上的 SFA 支持像其他软件那样只让指定几个 App 走代理吗？',
      a: '支持的。SFA 利用 Android VpnService 原生提供的分应用控制接口，既可以配置白名单模式（仅选中应用经过代理通道），也可以配置黑名单模式（默认经过代理，仅排除银行、政务或本地高频 App）。合理使用白名单往往能显著降低手机日常耗电并减少境内应用风控误报。'
    },
    {
      q: '为什么我在 WSL2 里面 ping 不通开启了 TUN 的 Windows 宿主机？',
      a: '开启 TUN 并启用严格路由时，虚拟网卡可能会接管或隔离 Windows 与 WSL2 虚拟交换机之间的私有网段回包。解决方式通常是核对并把 WSL2 使用的虚拟网段加入 route_exclude_address 排除列表，或检查 Windows 防火墙对对应虚拟网卡接口的入站放行策略。'
    }
  ],
  relatedLinks: [
    { label: 'sing-box 客户端总览', path: '/clients/sing-box/' },
    { label: 'SRS 二进制规则集与 DNS 分流', path: '/clients/sing-box/rule-set-srs-and-dns-routing/' },
    { label: '配置预检、日志排查与版本迁移', path: '/clients/sing-box/config-check-logs-and-migration/' },
    { label: 'Linux 客户端教程专区', path: '/clients/linux/' },
    { label: 'Android 客户端教程专区', path: '/clients/android/' },
    { label: 'macOS 客户端教程专区', path: '/clients/macos/' }
  ]
};
