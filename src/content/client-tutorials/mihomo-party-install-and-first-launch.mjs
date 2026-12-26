export default {
  code: 'CY-CT-MP1',
  clientId: 'mihomo-party',
  seriesOrder: 1,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/mihomo-party/',
  activeNavPath: '/clients/',
  url: '/clients/mihomo-party/install-and-first-launch/',
  category: 'Mihomo Party（已更名 Clash Party）',
  badge: '安装入门',
  verifiedAt: '2026-12-26',
  title: 'Mihomo Party（现 Clash Party）安装及首次启动完整指南',
  seoTitle: 'Mihomo Party（Clash Party）安装及首次启动教程｜机场测一测',
  metaDescription: '详解 Mihomo Party 更名 Clash Party 后的官方仓库核验、Windows 与 macOS 架构选型、首次启动环境检查、核心端口确认及旧版无损切换步骤。',
  summary: '面向新装与旧版迁移用户，完整梳理认准 mihomo-party-org/clash-party 官方发布源、按芯片架构挑选安装包、首次启动初始化校验以及系统代理基线确认的全流程，帮助你避开挂着旧名的山寨镜像、端口占用冲突与系统拦截问题。',
  geoSnapshot: {
    whatIsIt: '指导读者安全下载、核验并首次启动已更名为 Clash Party 的原 Mihomo Party 桌面客户端。',
    publicFacts: '官方仓库已更名迁移至 github.com/mihomo-party-org/clash-party，文档站为 clashparty.org，开源许可为 GPL-3.0，采用 Electron 封装 mihomo 核心。',
    checkFocus: '核对组织与仓库拼写、区分芯片架构（x64 与 arm64）、确认本地混合端口未冲突、排查旧版 Mihomo Party 残留代理。',
    basis: '基于官方更名迁移说明、桌面安装包架构差异及 Windows/macOS 系统首次运行安全校验机制整理。',
    unknowns: '不同企业终端安全策略或第三方杀软规则可能引发额外拦截提示，需结合本机保护记录单独确认。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备与官方更名核验',
      paragraphs: [
        '在动手下载安装程序之前，最重要的一步是厘清品牌名称变化。早期大量机场帮助中心和博客文章仍将这款软件称作 Mihomo Party，但项目团队自 v2.0 大版本阶段起已在 GitHub 完成更名迁移，正式启用 **Clash Party** 名称，仓库地址固定为 `github.com/mihomo-party-org/clash-party`，配套文档站点为 `clashparty.org`。它并未停止更新或更换维护者，依然沿用 GPL-3.0 协议持续迭代。',
        '准备阶段只需完成三件小事：第一，确保电脑能稳定访问 GitHub Releases 页面或官方指引链接，拒绝从搜索引擎竞价广告和网盘搬运帖获取二次封装包；第二，若机器上曾安装过旧版 Mihomo Party 或其他 Clash 系软件，提前记下正在使用的订阅地址并备份本地覆写片段；第三，关闭正在运行的同类代理工具，避免首次启动时抢占同一个本地监听端口。',
      ],
      list: [
        '核对浏览器地址栏域名确为 `github.com/mihomo-party-org/clash-party` 或 `clashparty.org`。',
        '提前记录机场后台提供的 Clash 或 mihomo 格式 YAML 订阅 URL，以便初始化后立即验证。',
        '确认当前系统登录账号具备常规安装权限，macOS 用户知晓本机芯片属于 Apple Silicon 还是 Intel。',
        '若正在从旧称版本升级，先在旧软件内关闭系统代理与虚拟网卡开关，再彻底退出托盘图标。',
      ],
    },
    {
      id: 'environment',
      heading: '适用环境与安装包架构选型',
      paragraphs: [
        'Clash Party 选用 Electron 与现代前端框架构建界面，好处是跨系统动画、深色主题、侧栏布局与图表细节高度一致，代价则是安装包体积和常驻内存开销高于基于系统 WebView 的 Tauri 客户端。建议在内存 8GB 及以上、空闲磁盘空间超过 1GB 的个人办公电脑或笔记本上部署，老旧低配设备则可同时评估轻量向的 Clash Verge Rev。',
        '虽然官方发行页同步兼顾提供了 Linux 桌面格式（包含常见发行版安装形态），但不同桌面发行版在 Wayland 缩放、窗口合成与权限授权上差异显著，因此日常推荐主力落在 Windows 10/11 与较新的 macOS 桌面环境。选包时切忌闭眼点击第一个文件，对照下表挑选匹配系统与处理器的版本。',
      ],
      table: {
        headers: ['操作系统与场景', '处理器架构判定', '优先选用的发行形态', '安装要点提醒'],
        rows: [
          ['Windows 10 / 11 主流台式机与笔记本', '64 位 x86（常见 Intel/AMD）', 'x64 标准安装程序（exe）', '便于注册快捷方式与升级覆盖，避开中文特殊路径'],
          ['Windows ARM 设备（如部分轻薄本）', 'ARM64 架构', 'arm64 安装包', '不要混用 x64 转译包，以免增加额外能耗'],
          ['Windows 临时测试或 U 盘携带', '与目标机架构一致', 'portable 便携压缩包', '解压至非受限可读写目录，升级时手动保留数据'],
          ['macOS（M1 / M2 / M3 / M4 系列）', 'Apple Silicon（arm64）', 'arm64 dmg 磁盘映像', '拖入应用程序目录，首次未公证拦截需手动核验放行'],
          ['macOS（早期 Intel 机型）', 'Intel（x64）', 'x64 dmg 磁盘映像', '确认系统版本不过于陈旧，以免缺失前端运行库'],
          ['Linux 桌面环境（进阶兼顾）', 'x86_64 或 aarch64', 'deb / rpm / AppImage', '确保具备图形桌面会话，纯无头服务器更宜用独立 mihomo'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '安装与首次启动详细操作步骤',
      paragraphs: [
        '完成安装包校验与下载后，建议按照先净空环境、再安装主体、最后验证核心健康状态的顺序推进。这样即使首次启动遇到拦截或报错，也能第一时间把问题隔离在安装层，而不是和订阅语法混在一起。',
      ],
      ordered: [
        '打开官方 GitHub Releases 页面，展开最新正式版（非 Pre-release 测试版）资产列表，核对文件名前缀、系统平台和架构后缀完全匹配本机后开始下载。',
        '如有需要，可同步对照发布说明里的 SHA256 校验值完成文件完整性核验，确认下载途中未被劫持或截断。',
        'Windows 端双击运行安装器，建议选用默认英文路径或纯英文自定义目录；若弹出 SmartScreen 未知发布者提示，确认下载来源确系官方仓库后再点击更多信息继续运行。',
        'macOS 端打开 dmg 映像并将 Clash Party 图标拖入 Applications 文件夹。首次启动若提示无法验证开发者或已损坏，先确认安装来源无误，再前往系统设置中的隐私与安全性页面放行，切勿盲目关闭整个系统的安全机制。',
        '首次打开软件界面后，暂不急于导入复杂脚本或开启虚拟网卡，先观察侧栏与顶部状态栏是否能正常显示内核运行状态、默认混合端口（通常为 7890 或预设值）以及运行模式。',
        '检查设置中的开机自启、静默启动、外观主题与语言选项，确认主程序能够正常读写本地数据目录且未弹出防火墙异常拒绝记录。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：从旧版 Mihomo Party 平滑迁移',
      paragraphs: [
        '假设读者手头有一台运行 Windows 11 的办公笔记本，此前通过早期博客安装的仍是旧名 Mihomo Party 1.x 版本，目前在托盘常驻且绑定了两家机场订阅和一条内网直连覆写。现在计划切换至官方更名后的 Clash Party 新版本，整个无损迁移过程约五分钟。',
        '第一步，在旧版主界面分别记录两家机场的订阅地址与自动更新间隔，把自定义的直连规则文本复制保存到本地记事本，并触发一次导出备份或确认 WebDAV 中已有最新归档。第二步，依次关闭系统代理开关与 TUN 开关，右键系统托盘彻底退出旧版进程，同时打开任务管理器确认后台不再残留名为 mihomo 或旧版主程序的进程。第三步，从 `mihomo-party-org/clash-party` 下载最新的 Windows x64 安装包完成安装，启动后观察是否自动继承了配置；若出现旧目录锁冲突或菜单异常，先在旧程序卸载并清理残留辅助服务后，再在新版中逐条重建订阅并贴回保存好的覆写规则。',
        '验证环节同样不能省略：分别打开国内门户网站和海外开发者文档站点，同时观察 Clash Party 首页的实时流量曲线与连接列表，确认国内站点显示直连、海外请求正常经由代理端口转发，最后执行一次重启电脑操作以检验自启动后是否工作如常。',
      ],
      codeBlock: `# Windows PowerShell 检查文件 SHA256 与常用代理端口占用示例
Get-FileHash -Path "$env:USERPROFILE\\Downloads\\clash-party-win-x64-setup.exe" -Algorithm SHA256

# 检查 7890 或自定义混合端口是否被旧客户端占用
Get-NetTCPConnection -LocalPort 7890 -ErrorAction SilentlyContinue |
  Select-Object LocalAddress, LocalPort, State, OwningProcess

# 根据 OwningProcess 查询具体进程名称
Get-Process -Id <替换为上一步的PID> | Select-Object Name, Path`,
    },
    {
      id: 'config-notes',
      heading: '首次启动必须核对的基础配置说明',
      paragraphs: [
        '刚安装好的 Clash Party 默认参数通常面向大众开箱体验，但不同电脑的局域网与开发软件组合千差万别。首次启动后建议花两分钟依次确认下述四项基础设定，为后续导入订阅和开启分流打下干净底座。',
      ],
      list: [
        '**核心分支与版本**：内核选项通常提供 mihomo 稳定版、预览版以及可选的 Smart Core 分支。新装阶段保持默认稳定版即可，既避免实验字段变动带来的报错，也方便对照社区文档排障。',
        '**本地监听端口**：核对混合端口（Mixed Port）、HTTP 与 SOCKS 端口及控制接口（`external-controller`）是否与本机已装的 v2rayN、Docker 服务或抓包工具重叠。若曾出现端口冲突，调整为高位空闲端口并同步通知终端环境变量即可。',
        '**局域网共享与认证**：单人外带笔记本连接咖啡馆、机场等公共 Wi-Fi 时，务必关闭允许局域网连接开关，防止同网段陌生设备扫描并借用你的本地代理端口。',
        '**代理模式基线**：在尚未测试稳定前，将模式保持在规则（Rule）并先使用轻量系统代理而非直接拉起 TUN 虚拟网卡，确认网页访问与国内办公软件正常后再考虑进阶接管。',
      ],
    },
    {
      id: 'troubleshooting',
      heading: '常见安装与启动故障解决',
      paragraphs: [
        '首次部署阶段的报错大多集中在系统权限、安全软件误拦截与旧版残留三个方面，很少与机场线路本身有关。逐项对照下列现象处理，通常都能快速恢复。',
      ],
      table: {
        headers: ['常见故障现象', '高频根因分析', '可立即执行的排查操作'],
        rows: [
          ['双击安装后无界面或闪退', '杀软误删核心二进制、缺少用户目录写权限或旧进程卡死', '打开 Windows 安全中心保护历史检查是否被隔离；结束残留进程后以常规路径重装'],
          ['macOS 提示应用已损坏无法打开', '下载自非公证开源渠道触发系统隔离属性（quarantine）', '再次确认下载链接确系官方仓库后，在隐私与安全性设置放行或检查隔离属性说明'],
          ['启动后提示端口被占用（address already in use）', '旧版 Mihomo Party、Clash Verge Rev 或本地服务仍占 7890', '关闭其他代理软件，或在命令行查出占用 PID 确认后再调整混合端口'],
          ['界面打开但内核显示未启动', '数据目录权限异常、配置文件损坏或防火墙阻断内部通信', '查看客户端日志筛选启动报错行，检查默认配置是否缺失，必要时重置为干净初始配置'],
          ['卸载旧版后浏览器打不开任何网页', '退出前未关闭系统代理开关，导致系统仍指向失效本地端口', '进入操作系统网络与代理设置，手动关闭使用代理服务器开关并重开浏览器'],
        ],
      },
    },
    {
      id: 'security',
      heading: '安装与迁移阶段的安全注意事项',
      paragraphs: [
        '代理客户端处于操作系统网络流量的咽喉位置，一旦被植入篡改代码，后果远不止弹窗广告，还可能直接泄漏你的机场订阅 Token、账号会话或明文流量。正值 Mihomo Party 更名为 Clash Party 的过渡期，搜索引擎中充斥着大量挂着旧名甚至伪造官网视觉的第三方下载站点，因此来源核验是第一红线。',
        '另外，在公司受管办公设备上安装前务必确认单位信息技术合规政策，避免触发审计告警或破坏企业内网证书与安全代理。切勿在任何不明教程指引下长期以管理员身份双击不明脚本，也不要随便将旧版包含全部密码和私钥的整个配置目录打包发给网友求助排错。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '把 Mihomo Party（现 Clash Party）的首次安装做扎实，核心其实就是三件事：认准 `mihomo-party-org/clash-party` 唯一官方仓库避开旧名假冒包、根据芯片架构挑选匹配的发行形态并清理旧版残留进程、启动后逐项确认默认稳定版核心与本地端口基线。完成这一步后，你就拥有了一台干净可控的桌面控制台，接下来即可继续学习如何安全导入机场订阅、启用内置 Sub-Store 管理多份配置，以及配置精准的规则分流。',
      ],
    },
  ],
  faq: [
    {
      q: '安装好 Clash Party 之后还需要额外手动安装 mihomo 内核吗？',
      a: '不需要。从官方 GitHub Releases 下载的 Clash Party 标准安装包与便携版均已内置匹配对应系统架构的 mihomo 核心组件，开箱即可启动运行。后续只有在需要升级内核修补新协议兼容问题或体验可选的 Smart Core 分支时，才需要在设置面板内进行在线检查与切换。',
    },
    {
      q: '网上有人说必须把旧版 Mihomo Party 卸载干净才能装 Clash Party，真的吗？',
      a: '强烈建议先完整关闭旧版代理开关、退出全部残留后台进程并做好订阅与覆写备份后再切换。因为旧版和新版可能共用相同的默认监听端口或相似的辅助守护服务，若同时驻留极易引发端口抢占与提权冲突。卸载旧版并非只是腾出空间，而是保证系统路由与代理状态干净的稳妥做法。',
    },
    {
      q: '为什么 Windows 杀毒软件偶尔会拦截 Clash Party 的安装包或核心文件？',
      a: '大多数开源代理项目没有购买昂贵的商业代码签名证书，而内置的网络核心文件涉及创建虚拟网卡和修改系统代理等敏感操作，容易触发 Defender 或第三方杀软的启发式误报。只要确认文件确系从 mihomo-party-org/clash-party 官方仓库下载且校验值无误，即可在查看保护记录后决定是否放行。',
    },
    {
      q: 'Mac 上使用 M 系列芯片却误装了 Intel 版 Clash Party 会有影响吗？',
      a: '虽然借助 Rosetta 2 转译机制可能勉强运行，但会导致内存占用进一步升高、界面渲染与网络转发耗电增加，长期常驻托盘时不够经济。建议在应用程序里移除误装版本，重新下载名称标注 arm64 的 dmg 安装包替换，以获得原生性能与更平稳的系统休眠唤醒表现。',
    },
  ],
  relatedLinks: [
    { label: '返回 Mihomo Party（Clash Party）详情页', path: '/clients/mihomo-party/' },
    { label: '下一篇：订阅导入与配置管理', path: '/clients/mihomo-party/subscription-and-profile-mgmt/' },
    { label: 'TUN 模式及权限配置指南', path: '/clients/mihomo-party/tun-mode-and-permissions/' },
    { label: 'Windows 客户端生态总览', path: '/clients/windows/' },
    { label: 'macOS 客户端生态总览', path: '/clients/macos/' },
    { label: '对比轻量 Tauri 方案：Clash Verge Rev', path: '/clients/clash-verge-rev/' },
  ],
};
