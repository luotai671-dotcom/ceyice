export default {
  code: 'CY-CT-MP5',
  clientId: 'mihomo-party',
  seriesOrder: 5,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/mihomo-party/',
  activeNavPath: '/clients/',
  url: '/clients/mihomo-party/tun-mode-and-permissions/',
  category: 'Mihomo Party（已更名 Clash Party）',
  badge: 'TUN 权限',
  verifiedAt: '2026-12-26',
  title: 'Mihomo Party（Clash Party）TUN 虚拟网卡模式及权限配置',
  seoTitle: 'Mihomo Party（Clash Party）TUN 模式与权限配置指南｜机场测一测',
  metaDescription: '详解 Clash Party（原 Mihomo Party）系统代理与 TUN 虚拟网卡区别、Windows UAC 权限与 WinTun、macOS 辅助组件授权、堆栈选择及 WSL2/内网 VPN 避让方案。',
  summary: '系统讲清日常浏览与终端开发分别何时需要开启 TUN 虚拟网卡、Windows 与 macOS（含 Linux 桌面）三大平台的真实提权授权机制，并指导合理选择 mixed、gvisor 或 system 网络栈，避免与企业内网 VPN 及容器网络产生路由冲突。',
  geoSnapshot: {
    whatIsIt: '指导读者安全启用并正确授权 Clash Party（原 Mihomo Party）的 TUN 虚拟网卡模式。',
    publicFacts: 'TUN 需在操作系统网络层创建虚拟接口并接管路由，Windows 依托 WinTun 与管理员权限/UAC，macOS 依赖辅助守护授权，Linux 需注意 capability 最小权限原则。',
    checkFocus: '核对是否真的需要全机接管、选择匹配的堆栈类型、提前将局域网与企业内网 VPN 网段加入排除列表。',
    basis: '依据 mihomo-party-org/clash-party 公开权限实现说明及主流桌面系统虚拟网卡网络模型整理。',
    unknowns: '不同品牌企业终端安全软件、杀毒驱动或虚拟化桥接工具可能与 WinTun/utun 接口产生特异性路由冲突。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：先确认你是否真的需要开启 TUN',
      paragraphs: [
        '不少人刚打开 Clash Party 就会习惯性同时打开「系统代理」和「虚拟网卡（TUN）」两个开关，结果没省心反而把公司 VPN 或本地虚拟机搞断网了。实际上，**如果你平时只是用 Chrome、Edge、Safari 浏览器查资料，偶尔用支持系统代理的桌面软件，只开系统代理就足够稳妥**，根本不必动用系统网络层权限。',
        '只有在遇到“明确忽略系统代理设置”的软件时，才轮到 TUN 虚拟网卡登场：比如命令行终端里的 `git`、`curl`、`npm` 或 `pip`、不支持 HTTP 代理变量的桌面小工具、部分联机游戏语音客户端，以及需要统一接管 UDP 与 DNS 流量的调试场景。启用前，请先确保常规系统代理和当前激活的订阅本身已经能正常上网。',
      ],
      list: [
        '检查当前系统代理模式下海外测试页与国内直连站是否均已畅通，避免带着节点故障叠加排查 TUN。',
        '确认当前账户拥有管理员授权能力（Windows 能通过 UAC 确认，macOS 知道登录密码）。',
        '如设备装有企业 SSL VPN、Tailscale、ZeroTier、Docker 或 WSL2，提前记下它们的虚拟内网网段。',
        '建议先阅读并确认 DNS 设置没有与机场订阅产生严重冲突，因为 TUN 会同步接管大量 DNS 请求。',
      ],
    },
    {
      id: 'environment',
      heading: '适用环境：系统代理、TUN 与三大网络栈对照',
      paragraphs: [
        '理解 TUN 之前，先看清它和普通系统代理在侵入性上的区别，同时搞懂 Clash Party 虚拟网卡设置里常见的三种协议栈（`stack`）各自适合什么样的桌面环境。',
      ],
      table: {
        headers: ['模式或协议栈', '工作层级与权限要求', '兼容与性能特征', '典型适用场景'],
        rows: [
          ['系统代理（System Proxy）', '应用层 HTTP/SOCKS，无需管理员提权', '最轻量、不碰路由表、不干扰内网 VPN', '纯浏览器办公、普通聊天与视频软件'],
          ['TUN — mixed 混合栈', '网络层虚拟网卡，需系统提权', 'TCP 走系统栈、UDP 走 gVisor，兼顾速度与兼容性', '大多数 Windows 与 macOS 用户的默认推荐'],
          ['TUN — system 系统栈', '网络层虚拟网卡，需系统提权', '直接利用操作系统协议栈转发，吞吐效率较高', '对速度敏感但易受某些杀软或防火墙驱动干扰'],
          ['TUN — gvisor 用户态栈', '网络层虚拟网卡，需系统提权', '隔离性强、兼容性稳，高并发下 CPU 开销略高', '遇 system 栈断流、蓝屏或特殊驱动冲突时的兜底'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '详细操作步骤：跨平台权限授权与安全启动 TUN',
      paragraphs: [
        '不同操作系统对修改路由表与创建虚拟网卡的安全门槛差异明显，下面按 Windows、macOS 和兼顾的 Linux 桌面三种环境分别列出规范开启流程。',
      ],
      ordered: [
        '在 Clash Party 的虚拟网卡（TUN）设置面板中，先核对核心选项：`stack` 优先保持 `mixed`、`auto-route` 开启以自动接管路由、`strict-route` 初次测试建议谨慎开启（避免与 WSL2 或局域网共享互卡）、`auto-detect-interface` 保持开启以便自动识别出口物理网卡。',
        '**Windows 端提权**：打开主界面的虚拟网卡开关时，Clash Party 会检测当前进程权限（`checkAdminPrivileges`），若权限不足将弹出 UAC 请求或提示以管理员权限重启。确认来源无误后同意提权，底层会调用 WinTun 驱动创建虚拟网卡接口。',
        '**macOS 端授权**：macOS 依靠系统授权或后台辅助守护程序（LaunchDaemon 辅助组件）协助接管网络配置与内核启动。首次开启时在弹出的认证窗口输入当前管理员密码放行，并在系统设置的登录项与后台项目或网络配置中确认未误禁用相关组件。',
        '**Linux 桌面端说明**：兼顾使用 Linux 包的进阶用户需留意权限安全边界。传统直接给内核二进制赋予宽泛 `setuid-root` 位存在本地提权隐患，更稳妥的方式是依托最小权限原则，仅授予网络管理相关能力（例如 `CAP_NET_ADMIN`）或通过受控 systemd 辅助单元管理，切勿盲目全程用 root 账户运行整个 Electron 图形界面。',
        '虚拟网卡显示就绪后，先**关闭**不需要重复叠加的局域网冲突项，然后打开系统命令行运行一次网络连通性验证，观察流量是否如预期进入 Clash Party 的连接面板。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：兼顾开发终端、WSL2 与公司内网 VPN',
      paragraphs: [
        '很多工程师开启 TUN 的初衷只是想让 Windows PowerShell、Git 和 VS Code 插件顺畅走分流，但一开 `strict-route` 就发现 WSL2 连不上外网、Docker 拉镜像超时，甚至连不上公司分配的 `10.80.0.0/16` 内网地址。此时最优雅的做法是**保持 `mixed` 堆栈 + 配置排除路由（`route-exclude-address`）+ 在覆写中固定私有网段直连**。',
        '在验证阶段，只需打开一个终端窗口分别测试国内镜像和海外仓库域名，同时切到 Clash Party 的「连接」列表里查看该命令行进程是否已经被捕获（并显示对应 `PROCESS-NAME` 如 `git.exe` 或 `curl`），确认正常后再决定是否保留长期自动开启 TUN。',
      ],
      codeBlock: `# 示例：Clash Party TUN 参数覆写（降低内网与容器冲突）
tun:
  enable: true
  stack: mixed
  auto-route: true
  auto-detect-interface: true
  # 如遇 WSL2/Docker/虚拟机失联，可将 strict-route 设为 false 测试
  strict-route: false
  dns-hijack:
    - any:53
  # 明确排除局域网与企业 VPN 常用私网段
  route-exclude-address:
    - 192.168.0.0/16
    - 10.80.0.0/16
    - 172.17.0.0/16

# macOS 验证 utun 虚拟网卡；Windows 可使用 Get-NetAdapter 查看 WinTun
# macOS: ifconfig | grep -A 3 utun
# Windows PowerShell: Get-NetAdapter | Where-Object { $_.InterfaceDescription -match "Wintun|Meta" }`,
    },
    {
      id: 'config-notes',
      heading: '关键参数说明：auto-route、strict-route 与 dns-hijack',
      paragraphs: [
        '很多 TUN 故障并非驱动损坏，而是下面四个开关的组合没有契合你的网络环境。理解它们各自的作用，遇到异常就能精确微调而非瞎试。',
      ],
      list: [
        '**`auto-route`（自动路由）**：开启后内核会自动修改系统路由表，把本机流量引导进虚拟网卡；若手动关闭，则虚拟网卡虽然存在，但绝大多数程序仍不会把流量发给它。',
        '**`strict-route`（严格路由）**：进一步收紧路由并阻断绕过虚拟网卡的泄漏路径（在 Windows 上对防止 DNS 泄漏很有帮助），但也最容易与 Hyper-V、WSL2、局域网投屏和某些企业安全网关产生抢占冲突。',
        '**`auto-detect-interface`（自动检测出口网卡）**：笔记本在公司有线网、家庭 Wi-Fi 与手机热点之间切换时非常关键。若手动写死了旧网卡名称，一旦切网就会彻底断流。',
        '**`dns-hijack`（DNS 劫持重定向）**：通常填 `any:53`，让发往外部的普通 53 端口 DNS 查询也被虚拟网卡接管进内核 DNS 模块统一分流，从而避免应用绕过分流规则直接遭到本地污染。',
      ],
    },
    {
      id: 'troubleshooting',
      heading: 'TUN 模式常见权限与断网故障解决',
      paragraphs: [
        '开启 TUN 后整机断网或反复弹授权窗是高频痛点。排查时务必遵循“先关 TUN 恢复上网，再查日志定位根因”的顺序，保持冷静就能迅速化解。',
      ],
      table: {
        headers: ['常见故障现象', '高频根因分析', '可执行的修复步骤'],
        rows: [
          ['Windows 开启 TUN 无反应或提示权限不足', 'UAC 提权被安全策略拦截，或杀软误拦 WinTun 组件', '检查安全软件拦截记录；确认以官方安装程序部署后按提示允许管理员授权'],
          ['开启 TUN 后所有网页秒断且无日志', '与企业 VPN、虚拟机桥接抢路由，或出口网卡检测失败', '先关闭 TUN 恢复联网，关闭 strict-route 并补充 route-exclude-address，确认 auto-detect-interface 开启'],
          ['macOS 频繁弹窗要求输入密码或授权失败', '升级系统或迁移旧版 Mihomo Party 后辅助组件签名/权限残留', '彻底退出旧进程，检查系统登录项及网络扩展状态，按官方文档重装新版 Clash Party'],
          ['WSL2、Docker 或局域网 NAS 连不上', '严格路由吞掉了容器网桥或私有网段流量', '将 WSL2/Docker 网段与 NAS IP 加入 route-exclude-address 并改用 mixed 或 gvisor 栈'],
          ['退出 Clash Party 后仍残留奇怪网络状态', '强杀进程导致虚拟网卡路由未正常回收', '重开软件正常关闭一次 TUN 再退出，或重启网络适配器与电脑即可彻底恢复'],
        ],
      },
    },
    {
      id: 'security',
      heading: 'TUN 模式与高权限运行的安全注意事项',
      paragraphs: [
        '一旦涉及系统级提权和虚拟网卡，安全边界就比普通网页代理严苛得多。首先，永远不要在来源不明的修改版或汉化搬运包上点击 UAC 同意或输入 macOS 管理员密码——这等同于把操作系统最高网络控制权交给陌生程序。其次，Linux 桌面用户切勿为了图省事把整个带有 Chromium 内核的 Electron 窗口长期以 root 身份启动，那样浏览器渲染层的任何潜在漏洞都会被放大为整机特权风险；如确需无界面全权限接管，在 Linux 服务器上直接部署独立受限权限的 mihomo 守护服务更符合工程安全规范。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        'Clash Party（原 Mihomo Party）的 TUN 虚拟网卡是一把锋利的工具：需要代理终端、容器或非标准应用时它几乎无可替代，而日常纯浏览器场景老老实实用轻量系统代理反而最省心。牢记“**先通系统代理、再开 `mixed` 栈 TUN、按平台正规授权、提前排除内网和容器网段**”这四条原则，就能大幅降低全机断网与权限冲突的概率。下一篇我们将进一步攻克和 TUN 息息相关的 DNS 配置与防泄漏调优。',
      ],
    },
  ],
  faq: [
    {
      q: '开启 TUN 虚拟网卡的时候，还需要同时打开系统代理开关吗？',
      a: '大多数情况下不需要同时叠加开启，仅保留 TUN 模式即可接管包括浏览器和终端在内的 TCP 与 UDP 全局流量。部分用户发现某些应用偏好读取环境变量时才按需保留，但同时开启有时会让排错变复杂——若出现某个软件连接异常，建议先关闭系统代理只保留 TUN，这样日志和连接面板的判断最干净。',
    },
    {
      q: 'Windows 上每次重启电脑开启 Clash Party 都要弹 UAC 提权框正常吗？',
      a: '属于正常的 Windows 安全机制。因为创建 WinTun 虚拟网卡并改写系统路由表属于受保护的管理权限操作，如果不想每次手动点击，可以在确认软件来自官方仓库的前提下留意其提供的开机计划任务或辅助服务模式选项。但切勿为了消掉弹窗而直接把整台电脑的 UAC 安全级别降到最低。',
    },
    {
      q: '为什么开启 TUN 之后我的 Steam 下载或局域网共享打印机突然变慢甚至失联？',
      a: '最常见原因是 `strict-route` 或不够完善的局域网跳过规则把本地广播与国内 CDN 下载节点也绕进虚拟网卡处理了。首先确认代理模式处于 Rule 规则模式且局域网地址已加入排除列表；对于需要满速局域网传文件或国内高速下载的场景，临时关闭 TUN 切回直连，或者为特定进程添加 DIRECT 规则即可立即解决。',
    },
    {
      q: '在公司电脑上开启 Clash Party 的 TUN 模式会和企业 VPN 冲突吗？',
      a: '非常容易产生冲突，因为企业 SSL VPN（如各类办公安全客户端）通常同样依赖创建虚拟网卡并接管默认路由或内网路由。如果必须并行，务必将公司内网 DNS 和网段写入 `route-exclude-address` 及直连规则，并提前确认公司网络安全合规要求。最稳妥的办公习惯仍是只对需要的浏览器使用轻量代理而非强行全机接管。',
    },
  ],
  relatedLinks: [
    { label: '返回 Mihomo Party（Clash Party）详情页', path: '/clients/mihomo-party/' },
    { label: '上一篇：节点分组和策略组', path: '/clients/mihomo-party/node-groups-and-policies/' },
    { label: '下一篇：DNS 配置与优化', path: '/clients/mihomo-party/dns-config-and-tuning/' },
    { label: '日志分析与故障排查', path: '/clients/mihomo-party/logs-and-troubleshooting/' },
    { label: 'Windows 客户端生态总览', path: '/clients/windows/' },
    { label: 'macOS 客户端生态总览', path: '/clients/macos/' },
  ],
};
