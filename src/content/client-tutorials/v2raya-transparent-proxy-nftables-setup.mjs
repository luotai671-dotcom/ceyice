export default {
  code: 'CY-CT-V2A3',
  clientId: 'v2raya',
  seriesOrder: 3,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/v2raya/',
  activeNavPath: '/clients/',
  url: '/clients/v2raya/transparent-proxy-nftables-setup/',
  category: 'v2rayA',
  badge: '透明代理',
  verifiedAt: '2026-12-26',
  title: 'v2rayA 透明代理深度指南：nftables 与 iptables 切换及 TProxy / Redirect 实操',
  seoTitle: 'v2rayA nftables 与 TProxy 透明代理配置教程｜Debian 12 网关实战｜机场测一测',
  metaDescription: '面向 Debian 12、Fedora 与 modern Linux 的 v2rayA 透明代理手册，比较 redirect 与 tproxy 差异，拆解 nftables 开启、内核转发校验与断网回滚步骤。',
  summary: '把 Linux 主机升级为免客户端的透明网关：系统核查 nftables 与 TProxy 模块、理清 redirect 与 tproxy 适用场景、处理 Docker 网桥及 WireGuard 共存冲突并备好紧急回滚方案。',
  geoSnapshot: {
    whatIsIt: '指导管理员在采用 nftables 防火墙框架的现代 Linux 主机上安全启用 v2rayA 透明代理的技术手册。',
    publicFacts: 'Debian 12、Ubuntu 24.04 及较新 Fedora 默认使用 nftables；redirect 通常仅转发 TCP，tproxy 可同时透明接管 TCP 与 UDP 并保留原始目标地址上下文。',
    checkFocus: '核查宿主机是否开启 net.ipv4.ip_forward=1、是否加载 nft_tproxy 或 xt_TPROXY 模块、是否配置 V2RAYA_NFTABLES_SUPPORT=on 以及是否存在 Docker/VPN 路由抢占。',
    basis: '依据 Linux 内核网络子系统规范、nftables/TProxy 工作机制及 v2rayA 官方透明代理文档整理。',
    unknowns: '不同发行版内核裁剪及自定义防火墙管理软件（如 ufw、firewalld、Fail2ban）的叠加顺序差异较大，实操前需保留本地终端退路。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：保底退路与内核能力自检',
      paragraphs: [
        '只要动到操作系统防火墙与策略路由，任何一处配置失误都可能让正在操作的 SSH 会话瞬间卡死。因此在打开 v2rayA 的透明代理开关之前，必须做好两件基础工作：第一，确认自己拥有物理显示器键盘、IPMI/KVM 带外控制台或随时可插网线直连的退路；第二，事先在显式代理端口 `20170` 与 `20172` 上验证所选节点与规则已经完全正常，绝不要带着失效节点直接切透明代理。',
        '紧接着我们要摸清宿主机的内核底细。随着现代 Linux 发行版全面淘汰传统 `iptables-legacy` 并迁往 `nftables`，如果容器或守护服务仍尝试用旧命令下发跳转规则，轻则启动失败，重则与系统自带的防火墙表互相打架。下面的检测命令可以帮助你提前确认 IP 转发、TProxy 内核模块和当前活跃的防火墙后端。',
      ],
      codeBlock: `# 1. 确认 IPv4 转发是否开启（网关模式必须为 1）
sysctl net.ipv4.ip_forward

# 2. 查看内核是否加载或存在 TProxy 相关模块
lsmod | grep -iE 'tproxy|nf_tproxy|xt_tproxy'
modinfo nft_tproxy 2>/dev/null || modinfo xt_TPROXY 2>/dev/null

# 3. 观察当前防火墙后端与已有表（重点留意 docker/ufw/firewalld 表）
nft list tables
iptables --version`,
    },
    {
      id: 'environment',
      heading: '适用环境与两种透明接管实现对比',
      paragraphs: [
        '本指南针对 Debian 12（Bookworm）、Ubuntu 24.04 LTS、Fedora 等默认启用 `nftables` 的桌面或网关主机编写，也适用于打算让局域网内的 Apple TV、游戏机或智能电视免装软件共享代理的旁路由架构。',
        '在 v2rayA 的「透明代理实现方式」选项里，最核心的选择是在 `redirect` 与 `tproxy` 之间做决定。两者并不是新旧替代关系那么简单，而是底层数据包截取原理完全不同，直接决定了 UDP 流量能不能正常走代理以及排障复杂度。',
      ],
      table: {
        headers: ['对比项', 'redirect 实现', 'tproxy 实现'],
        rows: [
          ['TCP 透明接管', '支持（修改目标地址转入本地入站）', '支持（结合 fwmark 与策略路由透传）'],
          ['UDP 透明接管', '通常不支持', '原生完整支持（游戏、语音、QUIC、UDP DNS）'],
          ['内核模块依赖', '极低（通用 NAT 模块即可）', '需 `nft_tproxy` 或 `xt_TPROXY` 与策略路由'],
          ['原始目标信息保留', '依赖套接字查询', '直接保留原始目标地址上下文'],
          ['推荐适用场景', '精简旧内核、仅需网页 TCP 访问的主机', '现代 Linux 桌面、软路由及全屋网关'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '详细操作步骤：启用 nftables 支持与渐进式切换',
      paragraphs: [
        '为了避免一次性改动太多变量造成失联，推荐采用“先开启宿主机内核转发 → 显式启用 nftables 后端 → 从白名单分流试跑本机 → 再放行局域网设备指向网关”的四段式上线节奏。',
      ],
      ordered: [
        '在宿主机 `/etc/sysctl.d/99-v2raya-forward.conf` 中写入 `net.ipv4.ip_forward=1`，执行 `sysctl --system` 使其在重启后依然生效。',
        '若宿主机默认使用 `nftables`，确保启动环境已包含 `V2RAYA_NFTABLES_SUPPORT=on`（Docker 部署在 `environment:` 中声明，systemd 部署写入覆盖文件），并重启 v2rayA 服务。',
        '必要时提前通过 `modprobe nft_tproxy`（或旧后端 `xt_TPROXY`）加载模块，避免容器因找不到模块报错；如果主机使用 Docker 透明模式，确认挂载了 `/lib/modules:/lib/modules:ro`。',
        '登录 Web 界面进入「设置」，先将「透明代理/系统代理」设为「启用：大陆白名单模式」（或「与规则端口所选模式一致」），将「透明代理实现方式」优先选为 `tproxy`。',
        '点击保存并启动主开关后，先不要改全屋路由器 DHCP！在宿主机自身执行网页访问与 UDP 测试，确认没有卡死或解析异常。',
        '测试稳定后，先单独把一台手机或测试电脑的默认网关与 DNS 手动指向这台 Linux 主机的内网 IP，验证跨设备转发完全正常后再考虑逐步推广。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：核验 nftables 注入表与策略路由状态',
      paragraphs: [
        '假设 Debian 12 网关主机内网地址为 `192.168.50.2`，主路由器为 `192.168.50.1`。我们在 v2rayA 开启 `nftables` 支持并启用 `tproxy` 透明代理后，如何在终端确认规则确实正确注入、没有落回错误兼容层，并且数据包被精确送往了代理核心的监听端口？',
        '通过下面几条只读检查命令，可以直观看到 v2rayA 创建的 `nft` 规则表、`ip rule` 中的防火墙标记（`fwmark`）策略路由以及对应的本机流量统计。正常情况下你还能在对应表内看到递增的 `packets` 计数。',
      ],
      codeBlock: `# 1. 启用并持久化宿主机 IP 转发（针对旁路由/网关场景）
echo 'net.ipv4.ip_forward = 1' | sudo tee /etc/sysctl.d/99-v2raya-forward.conf
sudo sysctl --system

# 2. 开启 v2rayA 透明代理后核验生成的 nftables 表与规则
sudo nft list tables
sudo nft list table inet v2raya 2>/dev/null || sudo nft list ruleset | grep -A 25 -i v2raya

# 3. 核验 TProxy 依赖的策略路由规则与路由表
ip rule show
ip route show table 100 2>/dev/null || ip route show table all | grep -E 'local 0.0.0.0/0'

# 4. 在测试机将网关指向 192.168.50.2 后验证内外网与 UDP 出口
curl -I --max-time 8 https://www.baidu.com
curl -s --max-time 8 https://cloudflare.com/cdn-cgi/trace | grep -E '^(ip|loc)='`,
      subsections: [
        {
          id: 'example-rollback',
          heading: '紧急回滚脚本：透明代理锁死网络时如何 10 秒恢复',
          paragraphs: [
            '万一误将未就绪的节点设为全局透明代理，或防火墙冲突导致主机彻底连不上任何域名，无需重装系统。只需通过本地终端执行以下回退命令停止守护进程、清除残留 `v2raya` 规则表，即可让主机瞬间恢复常规直连状态，随后再从容打开日志查错。',
          ],
          codeBlock: `# 停止 v2rayA（Docker 用户替换为 docker stop v2raya）
sudo systemctl stop v2raya

# 如存在残留 nftables 表，按实际表名删除
sudo nft list tables
# 示例：若查看到 inet v2raya 则删除（具体表名以 list tables 输出为准）
sudo nft delete table inet v2raya 2>/dev/null || true

# 检查是否还有异常 fwmark 策略路由（按实际情况清理）
ip rule show`,
        },
      ],
    },
    {
      id: 'config-notes',
      heading: '配置说明：与 Docker 网桥及 VPN 虚拟网卡共存',
      paragraphs: [
        '一台既当代理网关又跑容器或内网组网 VPN 的 Linux 主机，最容易发生的事故就是透明代理规则把原本该走虚拟网卡的流量给“劫持”进了代理节点。理解以下三类常见网段的共存策略，能避免 80% 的莫名断流。',
      ],
      list: [
        'Docker 容器网桥（常见为 `172.17.0.0/16` 至 `172.31.0.0/16`）：透明代理规则与 RoutingA 都应保留 `geoip:private` 与私有 CIDR 直连放行，防止容器反连宿主机数据库或彼此互访时绕道代理核心。',
        'WireGuard 或 Tailscale 异地组网（例如 `100.64.0.0/10` 或自定 `10.8.0.0/24`）：这些 CGNAT 或隧道网段往往用于内网远程回连，若被默认代理接管就会造成异地失联，务必提前加入直连绕过名单。',
        '宿主防火墙 `ufw` 与 `firewalld`：旁路由环境下流量需在主机内部进行转发（`FORWARD` 链），若 `ufw` 默认丢弃转发包，即使 v2rayA 规则正确，同网段其他设备也无法正常出网，需要确认 `FORWARD` 策略允许来自内网网段的转发报文。',
        'IPv6 旁路由考量：许多宽带自带动态 IPv6，如果仅给 IPv4 配了透明代理规则而局域网设备优先走 IPv6，就会出现国内快、海外域名被直接干扰或 DNS 泄漏的现象，建议按需在路由器层面规划统一的 IPv6 放行或关闭策略。',
      ],
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：开启 TProxy 后无法上网',
      paragraphs: [
        '透明代理出故障时切忌同时乱改 DNS、防火墙和节点三处开关，最有效的方式是沿数据包路径逐层定位：先停透明代理测显式端口，再查策略路由与模块状态。',
      ],
      list: [
        '启动报错 `Protocol not supported` 或 `Table does not exist`：通常是宿主机为 `nftables` 后端却漏设 `V2RAYA_NFTABLES_SUPPORT=on`，或者内核未加载 `nft_tproxy` 模块；精简内核无法补齐模块时可先切回 `redirect`。',
        '宿主机自身上网正常，但局域网其他设备把网关指过来后没网：重点检查 `sysctl net.ipv4.ip_forward` 是否等于 `1`，以及主路由器/旁路由是否在同一二层网段触发了非对称路由（ICMP 重定向）或防火墙丢弃 `FORWARD` 报文。',
        '能打开纯 IP 或某些网页，但特定 App 语音与 HTTP/3 加载失败：大概率当前仍运行在仅接管 TCP 的 `redirect` 模式，或者 UDP 端口被上层规则阻断；确认切换至 `tproxy` 并测试 UDP DNS 查询。',
        '重启容器后透明代理偶发失效：部分系统在容器比网卡或防火墙服务更早拉起时会出现表覆盖，可排查重启策略或结合 `systemctl` 依赖顺序延迟拉起。',
      ],
    },
    {
      id: 'security',
      heading: '安全注意事项：避免全网广播与权限失控',
      paragraphs: [
        '开启透明代理意味着这台主机接管了本机乃至整间屋子的明文路由与域名请求，操作上必须严控边界：',
      ],
      list: [
        '旁路由测试阶段切勿直接修改主路由器 DHCP 全局下发给所有家人或办公终端，必须先用单台测试机验证至少一天稳定无断流后再切换。',
        '定期备份修改前的 `nft list ruleset` 输出快照与 `/etc/v2raya` 目录，确保无论何时都能完整还原基线防火墙规则。',
        '若启用了 Docker `host` 网络与高权限能力，务必确保容器镜像来源唯一官方且宿主机防火墙禁止公网访问 `2017` 与代理入站端口。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '在现代 Linux 发行版上用 v2rayA 跑通原生 `nftables` 加 `tproxy` 透明代理，关键不在于背诵一长串复杂指令，而在于按顺序确认好“转发开关、内核模块、防火墙后端变量、私有网段绕过与一键回滚退路”这五个支点。',
        '网络数据包顺利接管之后，下一个决定日常体验是否丝滑流畅的核心环节就是 DNS 防污染策略。下一篇我们将专门剖析如何化解 `53` 端口抢占、避免 DNS 解析回环，并实测验证是否存在泄漏。',
      ],
    },
  ],
  faq: [
    {
      q: '为什么在 Debian 12 宿主机里执行 iptables -L 看到是空的，v2rayA 却依然在生效？',
      a: '因为 Debian 12 默认已经转向原生 nftables 防火墙框架，只要开启了 V2RAYA_NFTABLES_SUPPORT=on，v2rayA 就会直接向 nftables 注入规则表，而不会出现在传统 iptables-legacy 列表里。此时应使用 nft list tables 与 nft list ruleset 命令来观察和排查实际生效的拦截与转发规则。',
    },
    {
      q: '作为单机桌面 Linux 用户，有必要强行开 tproxy 透明代理吗？',
      a: '不一定。如果你平时只在浏览器、终端工具或少数开发 IDE 中需要代理，通过环境变量或显式指向 20170/20172 端口是最稳定、侵入性最低的选择。只有当你需要接管大量不识别系统代理的桌面软件、游戏或容器构建流量，并且清楚如何处理防火墙回退时，才建议启用本机透明代理。',
    },
    {
      q: '透明代理切换成大陆白名单后，为什么局域网里 NAS 的内网 IP 偶尔打开变慢？',
      a: '这种情况常发生在误开回环转发或漏配私有网段直连规则时。请先核实局域网子网 CIDR 与 10.0.0.0/8、172.16.0.0/12、192.168.0.0/16 是否都优先走直连，同时检查是否存在 ICMP 重定向导致的非对称路由（去程走旁路由、回程直走主路由），必要时在防火墙或主路由侧调整相应 NAT 规则。',
    },
  ],
  relatedLinks: [
    { label: '返回 v2rayA 详情页', path: '/clients/v2raya/' },
    { label: '上一篇：订阅导入与 RoutingA', path: '/clients/v2raya/subscription-import-and-routinga/' },
    { label: '下一篇：DNS 防污染与解析模式', path: '/clients/v2raya/dns-anti-pollution-and-modes/' },
    { label: '对比通用核心 sing-box', path: '/clients/sing-box/' },
  ],
};
