export default {
  code: 'CY-CLI-LNX',
  domain: 'client',
  groupId: 'clients',
  hubPath: '/clients/linux/',
  activeNavPath: '/clients/linux/',
  url: '/clients/linux/singbox-systemd-linux-guide/',
  category: '客户端教程',
  badge: 'Linux',
  verifiedAt: '2026-12-25',
  title: 'Linux 部署运维手册：sing-box 核心、systemd 守护、环境变量代理与 TUN 透明接管',
  seoTitle: 'Linux sing-box 与 systemd 代理部署指南｜机场测一测',
  metaDescription: '面向主流 Linux 发行版，系统讲解 sing-box 核验、systemd 守护、环境变量代理、TUN 赋权、DNS 协同与彻底卸载清理。',
  summary: '在缺少统一图形托盘标准的 Linux 桌面与无头服务器环境中，基于 sing-box 核心配合 systemd 托管服务是目前最清晰且易审计的部署方式。本手册依次拆解软件定位、官方源核验、目录与配置结构、订阅同步思路、环境变量与 TUN 透明路由选择、journalctl 排障、systemd-resolved 协同，以及服务卸载与防火墙清理步骤。',
  geoSnapshot: {
    whatIsIt: '面向主流 Linux 发行版的 sing-box 命令行核心配置手册，涵盖 systemd 服务守护、环境变量代理及 TUN 透明转发全链路操作。',
    publicFacts: 'sing-box 提供适用于 Linux amd64、arm64 等架构的官方发布包与部分发行版仓库源；systemd 为主流 Linux 系统的标准初始化与服务管理框架。核验日期 2026-12-25，具体包名与配置字段语法以官方最新公告为准。',
    checkFocus: '重点关注最小权限运行账户、cap_net_admin 网络能力赋权、配置文件权限掩码、tun 与 systemd-resolved 的 DNS 协同以及 nftables 规则残留。',
    basis: '依据 Linux 网络命名空间机制、systemd 官方单元规范及 sing-box 公开配置文档撰写，不虚构吞吐量、丢包率或节点数据。',
    unknowns: '不同发行版（如 Debian、Ubuntu、Arch、Fedora）默认防火墙后端与 DNS 守护程序配置存在差异，命令参数请以对应系统与官方最新公告为准（核验日期 2026-12-25）。'
  },
  sections: [
    {
      id: 'lnx-positioning-source',
      heading: '软件定位、官方来源与发行版适配核查',
      paragraphs: [
        'Linux 用户的需求通常横跨两种环境：一类是带 GNOME 或 KDE 桌面的研发笔记本，另一类是长期运行在机房或家宽主机上的无图形界面服务器。sing-box 的优势在于使用单一声明式 JSON 文件即可同时编排入站代理、出站节点、分流路由、DNS 服务器与 TUN 虚拟网卡，不需要依赖沉重的桌面运行库，非常适合用 systemd 进行标准化启停、开机自启与日志审计。',
        '获取可执行文件应优先通过项目官方维护的 GitHub Releases 压缩包、官方 Debian/RPM 安装源或发行版可信软件仓库，切勿直接运行网页博客里来历不明的一键安装脚本。安装前用 uname -m 确认 CPU 架构是 x86_64 还是 aarch64，下载后对照发布页公布的校验文件核对完整性。截至 2026-12-25，sing-box 的配置字段演进、软件仓库地址及版本支持情况均以官方最新公告为准。'
      ],
      table: {
        caption: 'Linux 端常见流量接管方式对比',
        headers: ['接管方式', '作用范围', '权限需求', '维护要点'],
        rows: [
          ['Shell 环境变量', '当前终端及子进程', '普通用户即可', '需维护 NO_PROXY 内网豁免列表'],
          ['桌面系统代理', '支持桌面标准的图形软件', '普通用户即可', '命令行与容器守护通常不继承'],
          ['TUN 虚拟网卡', '整机三层网络栈转发', '需要网络管理能力或特权', '留意 DNS 环路与 SSH 管理断连']
        ]
      }
    },
    {
      id: 'lnx-install-systemd',
      heading: '安装步骤、目录规划与 systemd 守护配置',
      paragraphs: [
        '规范的文件布局能大幅降低后期排错成本。建议将二进制程序置于 /usr/local/bin/sing-box（或由包管理器管理的标准路径），将配置集中在 /etc/sing-box/config.json，避免把带鉴权信息的配置随意丢在个人临时目录里。'
      ],
      subsections: [
        {
          id: 'lnx-binary-perm',
          heading: '二进制安装与最小权限运行准备',
          paragraphs: [
            '解压或安装完成之后，先执行 sing-box version 检查架构与构建信息是否匹配。出于最小权限原则，推荐创建专用的无登录系统用户来运行核心服务，并仅赋予该目录必要的读取权限，把 config.json 的权限收紧为只有属主和对应服务组可读，防止同机其他普通用户窃取节点密钥或出站地址。'
          ]
        },
        {
          id: 'lnx-unit-file',
          heading: '编写并启用 systemd 服务单元',
          paragraphs: [
            '在 /etc/systemd/system/ 目录下维护 sing-box.service 单元文件时，应在 ExecStart 启动前通过 sing-box check -c 验证语法合法性，避免配置写错导致服务陷入频繁重启循环。如果启用 TUN 模式但又不想直接用 root 身份常驻，可在单元文件里配置 AmbientCapabilities 与 CapabilityBoundingSet，仅授予绑定虚拟网卡与策略路由所需的网络管理能力，随后执行 systemctl daemon-reload 与 systemctl enable --now sing-box 拉起守护进程。'
          ]
        }
      ]
    },
    {
      id: 'lnx-config-subscription',
      heading: '配置文件导入、语法校验与订阅更新思路',
      paragraphs: [
        '与图形客户端一键粘贴订阅不同，纯命令行核心通常直接加载本地 JSON 配置，因此更适合把“拉取远端订阅”和“启动运行核心”拆分成两个解耦的步骤。'
      ],
      subsections: [
        {
          id: 'lnx-import-json',
          heading: '配置导入与上线前校验习惯',
          paragraphs: [
            '从服务商取得兼容 sing-box 格式的 JSON 配置或本地导出后，先存为待检文件而非直接覆盖线上 config.json。使用 sing-box check -c 命令检测是否包含已弃用字段、缺失标签或无效端口；若在远端 SSH 服务器上操作，务必确认 SSH 端口与管理网段处于直连绕过规则之内，防止新配置启动瞬间把自己的控制会话切断。'
          ]
        },
        {
          id: 'lnx-update-timer',
          heading: '订阅定期更新与平滑回滚策略',
          paragraphs: [
            '如果需要定期同步远端节点变化，可借助 systemd timer 或受控脚本在隔离目录拉取新文件，验证非空、JSON 合法且通过核心语法检查后，再备份旧文件并原子替换 config.json，最后发送重载或重启指令。切勿在脚本里跳过校验步骤直接覆盖生产配置，也不要把未经审计的第三方转换服务写入自动化任务，以免凭据泄露或下载到异常规则导致断网。'
          ]
        }
      ]
    },
    {
      id: 'lnx-node-proxy-modes',
      heading: '节点切换方法、环境变量与系统代理设置',
      paragraphs: [
        '命令行环境没有可视化托盘列表，日常切换节点与控制代理范围可以通过控制接口、环境变量脚本或桌面网络面板配合完成。'
      ],
      subsections: [
        {
          id: 'lnx-node-switch',
          heading: '节点组选择与本地接口调试',
          paragraphs: [
            '在 JSON 配置文件中合理规划 urltest 或 selector 类型的出站组后，可按需开启仅监听本地回环地址的控制接口，搭配本地命令行工具或轻量面板查看当前选中的出口节点与分流命中情况。切记不要把管理接口绑定到公网网卡或未设鉴权的局域网地址。对于生产自动化脚本，直接固定明确标注用途的策略组通常比频繁盲目切换节点更易排查故障。'
          ]
        },
        {
          id: 'lnx-env-tun',
          heading: '环境变量注入与桌面代理联动',
          paragraphs: [
            '在终端会话中，通过导出 HTTP_PROXY、HTTPS_PROXY、ALL_PROXY 指向 sing-box 的 mixed 入站端口，即可按需代理 curl、pip、git 等工具；同时必须配置 NO_PROXY 排除 localhost、127.0.0.1 及内网私有网段，防止本地服务调用出错。在 GNOME 或 KDE 桌面里，则可在系统设置的网络代理栏填入相同端口供浏览器使用。若需无缝覆盖 Docker 守护进程或不支持环境变量的软件，可在评估好路由冲突后启用 TUN 入站，并为容器守护单独配置相应的代理覆写文件。'
          ]
        }
      ]
    },
    {
      id: 'lnx-troubleshoot-dns',
      heading: '常见连接问题、journalctl 日志与 DNS 排查',
      paragraphs: [
        'Linux 代理排障最可贵的地方在于所有状态都有确凿命令可查，不必靠感觉反复重启。出现连通性故障时，建议按以下清单从服务层一路核查到解析层。'
      ],
      list: [
        '查看守护状态与实时日志：运行 systemctl status sing-box 确认进程是否处于 active，再借助 journalctl -u sing-box -n 100 检索握手报错、证书校验失败或权限拒绝提示。',
        '验证监听端口与回环通信：使用 ss -lntp 检查配置的本地入站端口是否真正处于 LISTEN 状态，并排查是否被旧版代理服务或开发容器抢占。',
        '协同 systemd-resolved 与解析链：启用 TUN 后若域名无法解析或解析极其缓慢，先用 resolvectl status 查看默认 DNS 与路由域，确认核心内置 DNS 地址与宿主机解析器之间没有形成递归死循环。',
        '排查路由表与策略防火墙：通过 ip route show 与 ip rule show 观察虚拟网卡路由优先级，同时核查 ufw、firewalld 或 nftables 是否默认丢弃了 tun0 接口的转发数据包。',
        '核对时间同步与证书信任链：确保 timedatectl 显示 NTP 已同步且系统 ca-certificates 处于更新状态，否则 TLS 握手与远程订阅拉取都会中断。'
      ]
    },
    {
      id: 'lnx-security-cleanup',
      heading: '安全注意事项、卸载步骤与环境清理',
      paragraphs: [
        '部署在 Linux 上的代理服务通常全天候运行，安全基线不容放松。严格把 mixed 与控制接口限定在本地回环地址；如果确需给局域网其他设备充当网关，必须在配置层设置账号认证并在防火墙中仅放行可信内网子网，严禁将无鉴权代理暴露到公网。同时注意保护 bash history 与脚本文件，避免在命令行明文参数中硬编码包含令牌的订阅链接，防止多用户主机上被其他进程通过进程列表读走。',
        '需要彻底卸载时，应先清理引用环境变量的 shell 启动脚本与系统代理配置，确认当前终端与包管理器不再指向本地代理端口。随后执行 systemctl disable --now sing-box 停用并解除开机自启，删除 /etc/systemd/system/sing-box.service 并运行 systemctl daemon-reload 刷新单元缓存。接着移除程序本体与 /etc/sing-box 配置目录，用 ip addr 与 nft list ruleset 复核是否存在残留的虚拟网卡接口或自定义防火墙表，如有独立创建的服务运行用户亦可在确认无关联文件后清理，最后恢复原先的 resolv.conf 或 systemd-resolved 配置。'
      ]
    }
  ],
  faq: [
    {
      q: '在远端 SSH 服务器上开启 sing-box 的 TUN 模式会把自己踢下线吗？',
      a: '存在较高风险，尤其当你没有预先规划路由排除或策略路由时。一旦 TUN 入站接管了整机默认路由，而 SSH 管理连接所在的公网源地址或返回报文又被误导进异常代理出口，现有会话就可能瞬间失联。实操前建议先在配置里明确将服务器管理网段与入站回包设为直连豁免，同时在测试阶段准备一条带外控制台或提前设定定时自动停止服务的回滚命令，确认新路由下能正常重新建立一条全新的 SSH 会话后，再取消自动回滚并固化开机自启。'
    },
    {
      q: '为什么设置了 HTTP_PROXY 环境变量后，sudo apt 或 Docker 拉取镜像依然不走代理？',
      a: '这是 Linux 环境变量隔离与守护进程独立运行的正常表现。sudo 默认出于安全策略会重置调用者的环境变量，除非明确配置 env_keep 或在命令中临时保留，否则 apt 进程根本看不到终端里导出的代理变量。同理，Docker 守护进程由 systemd 独立拉起，它拉取镜像的流量不归当前交互式 shell 管辖，必须在对应的 systemd 服务覆写目录中单独声明代理环境变量并重载守护进程，或者直接改用整机级别的 TUN 路由接管方案。'
    },
    {
      q: '用普通非 root 用户运行 sing-box 时，TUN 模式提示没有权限创建网卡怎么办？',
      a: 'Linux 内核默认禁止普通进程创建 tun 虚拟设备及修改系统路由表。解决时无需粗暴地直接切换回完全特权的 root 账户运行，可以通过 Linux 能力机制（Capabilities）进行精细授权：要么在 systemd 服务单元中补充必要的网络管理能力，要么使用 setcap 工具为可执行文件单独赋予 cap_net_admin 与 cap_net_bind_service 等最小集合权限。需要注意，每次更新覆盖二进制文件后，文件系统能力标记会被重置，必须在升级流程里重新核验一次。'
    },
    {
      q: '卸载 sing-box 后 Linux 终端或系统更新全部报错连接被拒绝该如何处理？',
      a: '这通常说明仍有残留的代理地址停留在环境配置中。建议依次排查四个位置：当前用户家目录下的 .bashrc、.zshrc 或 .profile 中是否还保留着 export 代理语句；系统级 /etc/environment 以及 /etc/profile.d/ 里是否有全局代理定义；Debian/Ubuntu 的 /etc/apt/apt.conf.d/ 下是否留有 Acquire::http::Proxy 配置；桌面环境的网络代理开关是否仍指向旧端口。如果同时跑着容器工具或开发包管理器，也要复核对应的独立配置目录。逐项删除或还原后重新打开终端会话，网络请求就会立刻恢复直连。'
    }
  ],
  relatedLinks: [
    { label: '全平台客户端总览', path: '/clients/' },
    { label: 'Windows 代理端配置指南', path: '/clients/windows/clash-verge-v2rayn-full-guide/' },
    { label: 'macOS 代理端配置指南', path: '/clients/macos/clash-verge-singbox-macos-guide/' },
    { label: '开发终端 Git 代理避坑', path: '/articles/developer-terminal-git-proxy-pitfalls/' },
    { label: '网络知识与路由基础', path: '/knowledge/' }
  ]
};
