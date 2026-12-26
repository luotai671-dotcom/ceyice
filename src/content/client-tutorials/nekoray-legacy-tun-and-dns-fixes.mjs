export default {
  code: 'CY-CT-NKR4',
  clientId: 'nekoray',
  seriesOrder: 4,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/nekoray/',
  activeNavPath: '/clients/',
  url: '/clients/nekoray/legacy-tun-and-dns-fixes/',
  category: 'NekoRay',
  badge: '残留修复',
  verifiedAt: '2026-12-26',
  title: '卸载 NekoRay 后断网怎么办？系统代理、TUN 网卡与 DNS 残留清理指南',
  seoTitle: 'NekoRay 卸载后断网修复：清理系统代理与 TUN/DNS 残留｜机场测一测',
  metaDescription: '针对关闭或卸载停更 NekoRay 后出现无法打开网页、终端连接被拒绝或域名解析异常的问题，提供 Windows 与 Linux 全流程系统代理、虚拟网卡、环境变量及 DNS 残留清理方案。',
  summary: '很多用户在决定告别 NekoRay、直接删除程序文件夹或强行结束进程后，突然发现所有国内网站也打不开了。这并非设备损坏，而是退出前未恢复系统代理、虚拟网卡或 DNS 路由状态所致。本文带你逐层还原干净的直连网络栈。',
  geoSnapshot: {
    whatIsIt: '解决停更 NekoRay（含 v4.x nekobox.exe）异常退出或卸载后引发的系统代理、TUN 虚拟网卡、环境变量与 DNS 残留故障的恢复手册。',
    publicFacts: 'NekoRay 启用系统代理时会改写 Windows 用户级代理注册表项或 Linux 桌面代理设置；启用 TUN 模式时会创建虚拟网卡并修改路由与 DNS 策略。项目停更后缺乏对新版系统网络栈的清理维护。',
    checkFocus: '优先检查 Windows 手动代理开关、残留虚拟网卡与异常静态 DNS；Linux 端重点清理 shell 环境变量、桌面代理与遗留接口路由。',
    basis: '基于 Windows 网络设置与 PowerShell 诊断接口、Linux iproute2 与 resolvectl 标准排查机制编写。',
    unknowns: '若设备同时安装了企业 VPN、防病毒网络过滤驱动或其他代理客户端，需逐一排查以免互相干扰。'
  },
  sections: [
    {
      id: 'tun-prep',
      heading: '使用前准备：先分清“彻底断网”还是“仅 DNS 失效”',
      paragraphs: [
        '在动手动改系统网络参数之前，花三十秒做个极简判断往往能少走一半弯路：如果你连路由器后台管理地址（如常见局域网网关 IP）都进不去，且浏览器直接提示“代理服务器出现问题或拒绝连接”，几乎百分百是系统代理指向了已经关闭的本地端口；如果聊天软件能短暂收到消息但网页一直卡在域名解析中，则多半是残留了虚拟网卡路由或异常 DNS 设置。',
        '本指南的所有操作均属于操作系统原生的安全恢复动作，不需要下载任何所谓的“一键断网急救破解工具”。清理完毕后，请务必先把直连宽带恢复到完全正常状态，再着手安装和配置新一代活跃代理客户端。'
      ],
      list: [
        'Windows 用户请准备好以管理员身份打开 PowerShell，部分虚拟网卡和 DNS 刷新命令需要提权执行。',
        'Linux 用户请确认本机普通账户或 sudo 权限可用，便于查看网络接口状态与桌面环境变量配置文件。',
        '操作前请顺手关闭所有正在运行的第三方 VPN、抓包工具或其他代理前端，避免多个软件同时争抢默认路由。'
      ]
    },
    {
      id: 'tun-env',
      heading: '适用环境：Windows 与 Linux 常见残留位置对照',
      paragraphs: [
        '由于历史版本跨度较大，NekoRay 的网络接管痕迹并不藏在同一个地方。下表按平台汇总了最容易在异常退出或直接删目录后遗留的四类系统状态。'
      ],
      table: {
        headers: ['残留层类型', 'Windows 常见位置', 'Linux 常见位置', '典型断网症状'],
        rows: [
          ['系统 HTTP/SOCKS 代理', '设置 > 网络和 Internet > 代理 / 注册表', '桌面环境网络设置 / gsettings', '浏览器报拒绝连接或代理错误'],
          ['终端环境变量代理', '用户/系统环境变量 HTTP_PROXY 等', '~/.bashrc、~/.zshrc、/etc/environment', 'curl、git、pip 报连接本地端口失败'],
          ['虚拟网卡与路由表', '设备管理器或网络连接中的残留隧道适配器', 'ip link / ip route 中的异常 tun 接口', '全机部分网段或外网超时丢包'],
          ['DNS 解析异常', '物理网卡被锁死在本地回环或失效地址', 'systemd-resolved / /etc/resolv.conf', 'IP 可通但域名长期无法解析']
        ]
      }
    },
    {
      id: 'tun-steps',
      heading: '详细操作步骤：从表层代理到底层路由逐级恢复',
      paragraphs: [
        '建议严格按照“先清表层代理开关，再清环境变量，最后排查虚拟网卡与 DNS”的顺序执行，每完成一步即测试一次普通国内网页，一旦恢复畅通就无需过度重置其他无关网卡。'
      ],
      list: [
        '第一步：清除 Windows 系统代理开关。打开系统设置中的“网络和 Internet > 代理”，把“自动检测设置”保持默认即可，重点确认“手动设置代理”下的“使用代理服务器”处于关闭状态；若发现地址栏残留 127.0.0.1 及旧端口，关闭后点击保存即可。',
        '第二步：排查并清理终端环境变量。Windows 用户在“编辑系统环境变量”窗口中检查用户与系统变量列表，删去遗留的 http_proxy、https_proxy、all_proxy 及其大写变体；Linux 用户检查 ~/.bashrc、~/.zshrc、~/.profile 与 /etc/environment 中是否写死过指向旧本地端口的 export 语句，移除后重新打开终端生效。',
        '第三步：清理残留 TUN 虚拟网卡与进程。先确认任务管理器（Windows）或 ps 列表中已彻底没有 nekoray、nekobox、sing-box 或 xray 进程残留。在 Windows 中打开“控制面板 > 网络和共享中心 > 更改适配器设置”，或用管理员终端查看是否有仍处于启用状态的异常隧道接口并禁用；Linux 中用 ip link 确认是否存在残留 tun 设备。',
        '第四步：复原物理网卡 DNS 与刷新解析缓存。检查正在使用的以太网或 Wi-Fi 适配器属性中的 IPv4/IPv6 DNS 设置，若被改写成了失效的回环地址（如 127.0.0.1 或某异常私有地址）且非公司内网硬性要求，切回自动获取（DHCP）或可信公共上游，并执行一次 DNS 缓存刷新。'
      ]
    },
    {
      id: 'tun-example',
      heading: '实际操作示例：一键诊断并复位残留的终端命令',
      paragraphs: [
        '如果你习惯使用命令行快速定位问题，可以参考以下标准系统命令来查看状态、清理环境变量并刷新 DNS 缓存。请留意先阅读每行注释，确认符合本机实际情况再逐条运行。'
      ],
      codeBlock: `# ===== Windows PowerShell（管理员）诊断与恢复示例 =====
# 1. 查看并关闭用户级系统代理注册表残留
Get-ItemProperty 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings' | Select-Object ProxyEnable, ProxyServer
Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings' -Name ProxyEnable -Value 0

# 2. 查看当前网络适配器与异常路由、清空 DNS 缓存
Get-NetAdapter | Select-Object Name, InterfaceDescription, Status
Get-DnsClientServerAddress -AddressFamily IPv4
Clear-DnsClientCache

# ===== Linux Bash 诊断与清理示例 =====
# 1. 临时清除当前会话中的代理环境变量（永久清理需编辑 shell 启动文件）
unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY

# 2. 检查路由与残留虚拟接口以及 DNS 解析状态
ip link show
ip route show
resolvectl status 2>/dev/null || cat /etc/resolv.conf`
    },
    {
      id: 'tun-config',
      heading: '配置说明：为什么删除旧软件文件夹后依然断网',
      paragraphs: [
        '许多用户疑惑：“我已经把 NekoRay 的整个解压目录删进回收站了，它不可能还在运行，凭什么电脑还是上不了网？”这其实是由桌面操作系统的状态持久化机制决定的。',
        '代理软件启用系统代理时，本质上是在向操作系统的注册表或桌面偏好中心写入一条声明：“请所有守规矩的浏览器把流量交给本地某个端口。”这条声明独立于软件目录本身保存。如果你没有先在软件界面里拨回关闭开关，而是直接强杀进程、重启蓝屏或者一口气删掉主程序文件夹，操作系统并不会自动猜出你已经卸载了软件，只会忠实地继续把网页请求送往那个空无一物的本地端口，于是全机看似断网。同理，异常终止后的路由表或 DNS 锁定有时也会一直持续到下一次网络重置或系统重启。'
      ]
    },
    {
      id: 'tun-troubleshoot',
      heading: '常见故障解决：清理后仍局部异常的深度排查',
      paragraphs: [
        '极少数情况下，明明已经关掉了系统代理开关，个别应用依然连不上网或持续报 DNS 错。这类问题通常指向以下四个细分角落。'
      ],
      list: [
        '浏览器自身装有代理扩展插件：例如 Chrome 或 Edge 扩展曾手动指向旧的 NekoRay SOCKS/HTTP 端口，关闭系统代理后扩展仍会强制拦截浏览器流量。进入扩展管理页面切换回系统代理或直连模式即可。',
        'Git、NPM 或 Docker 单独写死了代理地址：检查 ~/.gitconfig、~/.npmrc 或容器守护进程配置，确认没有残留指向旧监听端口的 proxy 条目。',
        'Linux nftables 或旧版防火墙规则残留：若历史版在开启 TUN 时动态注入过临时策略路由或拦截规则，通常重启一次网络服务（如 NetworkManager）或完整重启电脑即可自动清理内存态规则。',
        'Windows Wi-Fi 连上但显示“无 Internet”：在管理员终端核对 Winsock 与 TCP/IP 栈状态，仅在常规设置和重启均无效时才考虑使用系统自带的网络重置功能。'
      ]
    },
    {
      id: 'tun-security',
      heading: '安全注意事项：不要为了修断网而破坏系统边界',
      paragraphs: [
        '遭遇断网急躁时，容易在搜索引擎上盲目复制来源不明的批处理脚本或第三方修复工具。清理代理残留本质上只需要操作系统自带设置面板和几条只读/标准复位命令，无需额外冒险。'
      ],
      list: [
        '绝不运行来历不明的“一键网络急救 .bat / .exe”脚本，防止其中夹带修改 Hosts、篡改 DNS 或关闭防火墙的恶意指令。',
        '如果处于公司办公内网或校园网环境，切勿盲目删除属于企业 VPN 或内网认证客户端创建的虚拟网卡与私有 DNS 地址，应先核对适配器描述信息。',
        '排查结束后务必重启一次系统或重新连接 Wi-Fi，确认在未打开任何代理软件的状态下直连浏览与域名解析均稳定正常，再开始部署新客户端。'
      ]
    },
    {
      id: 'tun-summary',
      heading: '总结：干净复位是平滑迁入新客户端的前提',
      paragraphs: [
        '处理停更 NekoRay 遗留断网的核心方法就是按层次清零：关闭系统代理开关、清理终端环境变量、剔除残留虚拟网卡并还原自动 DNS。绝大多数看似棘手的“卸载后报废”故障，其实只需要两分钟就能无损恢复。',
        '另外也建议借这次经历养成一个好习惯：以后无论使用 Clash Verge Rev、v2rayN 还是 FlClash，在卸载、跨大版本升级或关机切换网络前，始终先在主界面手动关闭系统代理与 TUN 接管开关再正常退出程序，就能从源头告别残留断网烦恼。'
      ]
    }
  ],
  faq: [
    {
      q: '直接把 NekoRay 目录删掉了，需要重新下载一个 NekoRay 来关掉系统代理吗？',
      a: '完全不需要，也千万不要为此再去网上下载不明来源的旧安装包。直接打开 Windows 的系统代理设置（或用 PowerShell 把 ProxyEnable 改为 0）以及排查 Linux 环境变量，就能在不运行任何旧程序的前提下彻底恢复直连上网。'
    },
    {
      q: '关闭系统代理后微信和国内网页正常了，但终端里 git clone 依然报错怎么处理？',
      a: '这是典型的双层代理残留：浏览器读取的是图形界面系统代理，而 git、curl 或包管理器通常读取终端环境变量或工具自身配置文件（例如 ~/.gitconfig）。检查并删除残留的 http_proxy、https_proxy 设置以及 git 全局代理项即可恢复。'
    },
    {
      q: '清理完 NekoRay 残留后马上装新客户端，应该先开系统代理还是直接开 TUN？',
      a: '建议先确认直连宽带完全正常，再安装新客户端并优先使用侵入性更低的“系统代理 + 规则模式”测试基础连通性与分流是否准确；确需接管命令行终端或非代理感知应用时，再按新客户端官方说明启用服务模式或 TUN 虚拟网卡。'
    }
  ],
  relatedLinks: [
    { label: 'NekoRay 停更归档与风险审计', path: '/clients/nekoray/discontinued-status-and-risk-audit/' },
    { label: 'VLESS 与 Reality 兼容边界解析', path: '/clients/nekoray/vless-reality-compat-limits/' },
    { label: '迁往 Clash Verge Rev 或 v2rayN', path: '/clients/nekoray/migrate-to-clash-verge-or-v2rayn/' },
    { label: 'Windows 活跃客户端合集', path: '/clients/windows/' },
    { label: 'Linux 活跃客户端合集', path: '/clients/linux/' }
  ]
};
