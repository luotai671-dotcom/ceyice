export default {
  code: 'CY-CT-CVR1',
  clientId: 'clash-verge-rev',
  seriesOrder: 1,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/clash-verge-rev/',
  activeNavPath: '/clients/',
  url: '/clients/clash-verge-rev/install-first-launch/',
  category: 'Clash Verge Rev',
  badge: '安装入门',
  verifiedAt: '2026-12-26',
  title: 'Clash Verge Rev下载安装与首次启动完整指南',
  seoTitle: 'Clash Verge Rev下载安装与首次启动完整指南｜机场测一测',
  metaDescription: '面向 Windows、macOS 与 Linux 桌面用户的 Clash Verge Rev 官方下载核验、校验和比对、运行时补齐与首次启动初始配置全流程指引。',
  summary: '从识别官方 GitHub 仓库与区分处理器架构安装包开始，系统讲解 Windows、macOS 与 Linux 三端安装差异、WebView2 补齐、未公证放行、SHA-256 完整性校验以及首次启动后的核心状态确认和混合端口冲突检查，帮助新手安全稳妥完成桌面端部署。',
  geoSnapshot: {
    whatIsIt: '帮助桌面用户在 Windows、macOS 与 Linux 上从零安全获取并正确初始化 Clash Verge Rev 客户端的入门实操教程。',
    publicFacts: '官方源代码与发行文件托管于 github.com/clash-verge-rev/clash-verge-rev；采用 GPL-3.0 协议与 Tauri 界面架构，内置 mihomo（Clash.Meta）内核。',
    checkFocus: '核对仓库路径拼写、选择与系统芯片匹配的发行包、确认 Windows WebView2 组件以及首次启动时的混合端口监听与内核就绪状态。',
    basis: '依据项目官方文档站 clashverge.dev、GitHub Releases 分发结构以及三大桌面操作系统安全权限机制整理。',
    unknowns: '不同企业终端管控策略、定制 Linux 发行版或精简版 Windows 镜像对系统组件和安装权限存在差异，遇拦截需结合本机环境核查。',
  },
  sections: [
    {
      id: 'pre-check',
      heading: '使用前准备与官方来源甄别',
      paragraphs: [
        '部署任何具备全局网络接管能力的开源工具前，首要工作不是急着双击安装包，而是建立干净、可验证的下载链路。Clash Verge Rev 在中文搜索引擎中存在大量仿冒导航页、带广告分流器的网盘转载包以及二次封装版本，这些非官方文件不仅可能夹带陈旧且存在漏洞的内核，更有可能通过预置恶意覆写脚本截取你的机场订阅令牌或篡改本地 DNS 走向。',
        '打开浏览器时建议直接输入官方仓库地址或官方文档站入口，核对组织名与项目名完全一致为 clash-verge-rev，检查仓库左侧展示的开源协议标识与星标历史，并在 Releases 页面查看最新正式版发行时间与资产列表。准备阶段还需提前确认当前电脑是否存在旧版 Clash for Windows、早期 Clash Verge、v2rayN 或其他正在监听 7890 与 7897 端口的代理软件，避免多套工具同时争夺本地端口和系统代理开关。',
      ],
      list: [
        '准备一份可正常使用的浏览器书签，收藏 github.com/clash-verge-rev/clash-verge-rev/releases 以便后续升级直接回访。',
        '提前记录本机操作系统版本、CPU 架构（x64、arm64 或 aarch64）以及当前账户是否具备管理员或 sudo 安装权限。',
        '如电脑中曾装有同类代理软件，先在旧软件里关闭系统代理与虚拟网卡开关，彻底退出后台托盘进程后再开始新装流程。',
        '若计划立即完成连通性测试，预先登录机场服务商后台备妥 Clash 或 mihomo 专用 YAML 订阅链接，但暂勿将其粘贴进未知网页。',
      ],
    },
    {
      id: 'environment-matrix',
      heading: '适用环境与三端发行包选型',
      paragraphs: [
        'Clash Verge Rev 选择 Tauri 框架构建桌面窗口，界面渲染直接复用系统自带的网页引擎，后台调度与文件操作由 Rust 原生代码承担。这样的架构降低了常驻内存开销，但也决定了各操作系统对底层依赖组件的要求不尽相同。下载安装文件之前，先对照自身硬件平台与系统分支选准对应包格式，可以省去大量无谓的报错排查时间。',
        '对于办公和个人笔记本而言，正式版（非 Alpha 或 Pre-release 标签）拥有更高的稳定性与更完整的测试反馈；在 Windows 下尽量使用安装器版本并保持默认安装路径，这能显著减少后续开启 Service 服务模式时触发的安全路径校验报错；macOS 用户切忌凭印象下载，Apple Silicon 芯片（M1 至 M4 系列）应认准 aarch64 映像，老款 Intel 处理器则选择 x64 映像。',
      ],
      table: {
        headers: ['操作系统与架构', '推荐发行文件形态', '关键系统依赖', '安装权限与常见注意点'],
        rows: [
          ['Windows 10 / 11（64 位）', 'x64-setup.exe 安装包', 'Microsoft Edge WebView2 常青版', '建议默认路径安装，方便 Service 服务通过检查'],
          ['macOS Apple Silicon', 'aarch64.dmg 磁盘映像', 'macOS 12 及以上版本', '首次运行若提示未公证，需在隐私与安全性放行'],
          ['macOS Intel 处理器', 'x64.dmg 磁盘映像', 'macOS 12 及以上版本', '切勿混用 arm64 包，否则会直接提示架构不兼容'],
          ['Debian / Ubuntu 桌面', 'amd64.deb 或 arm64.deb', 'webkit2gtk 与托盘指示器库', '使用 apt 本地安装可自动补全系统动态依赖库'],
          ['Fedora / openSUSE', 'x86_64.rpm 安装包', '对应发行版 webkit2gtk 组件', '通过 dnf 或 zypper 安装，便于后续统一升级卸载'],
          ['其他 Linux 发行版', 'AppImage 便携映像', '系统需支持 FUSE 2 或解包运行', '下载后需赋予可执行权限，并留意 Wayland 缩放'],
        ],
      },
    },
    {
      id: 'step-by-step-install',
      heading: '详细操作步骤：三端安装与首次启动',
      paragraphs: [
        '下面以正式版发行包为例，分别拆解三大桌面平台的标准安装与首启过程。在安装期间如遇到系统杀毒软件或 Gatekeeper 发出提示，不要直接关闭整套系统防护，而应先确认下载文件确实来自官方发布页且哈希校验相符，再针对单一程序执行信任或放行操作。',
      ],
      subsections: [
        {
          id: 'win-install',
          heading: 'Windows 平台安装与 WebView2 补齐',
          paragraphs: [
            '双击官方下载的 x64-setup.exe 启动安装向导。若系统弹窗提示 Windows 已保护你的电脑，点击更多信息确认发布信息后选择仍要运行；安装路径建议保留默认的 Program Files 或向导推荐位置，切勿放进包含大量特殊符号的临时桌面文件夹，以防后续注册后台系统服务时出现权限异常。若安装完毕首次打开主界面后呈现全白窗口或直接报错闪退，通常是由于精简版或 LTSC 分支系统移除了 Microsoft Edge WebView2 运行时。',
            '此时只需前往微软官方下载页面获取常青版独立安装程序完成补装，重启电脑后再次打开 Clash Verge Rev，图形界面便会正常渲染。此外，若安装过程中安全软件误将目录内的 verge-mihomo.exe 或服务组件移入隔离区，可打开安全中心保护历史核对路径确属官方安装目录后再执行还原并添加目录信任。',
          ],
        },
        {
          id: 'mac-install',
          heading: 'macOS 平台拖入安装与安全提示放行',
          paragraphs: [
            '打开下载好的 dmg 磁盘映像，将 Clash Verge 图标拖拽至 Applications 应用程序文件夹中。由于开源项目并未购买高昂的商业开发者公证证书，macOS 首次启动时常会拦截并提示已损坏或无法验证开发者。请不要误以为安装包下载出错，更不要在搜索引擎中随意寻找破解补丁。',
            '正确的放行路径是先在终端核对文件确实位于应用程序目录，或在系统设置的隐私与安全性页面底部点击仍要打开；若仍显示已损坏，这是系统对未公证下载文件附加了 quarantine 隔离属性所致，可在终端运行官方常见问题文档给出的属性清除命令后重新启动。进入主界面后，再检查菜单栏托盘图标是否正常出现。',
          ],
        },
        {
          id: 'linux-install',
          heading: 'Linux 桌面安装与依赖自检',
          paragraphs: [
            '在 Ubuntu、Debian 或 Linux Mint 上，推荐在下载目录打开终端使用包管理器安装 deb 包，因为命令会自动拉取缺失的 webkit2gtk 及托盘库，避免出现双击图标毫无反应的情况。在 Fedora 系发行版上使用 dnf 安装 rpm 包同理。若选用 AppImage 格式，需手动执行授权命令并确认系统已安装 libfuse2 或对应兼容组件，若桌面环境缺少托盘显示扩展，部分 GNOME 会话可能需要启用 AppIndicator 插件才能在右上角看到客户端常驻图标。',
          ],
        },
        {
          id: 'first-launch-check',
          heading: '首次启动后的初始界面核验',
          paragraphs: [
            '首次成功打开 Clash Verge Rev 后，软件默认不会附带任何可用节点或自动开启翻墙连接，它只提供一个干净的控制面板。建议按顺序完成四项快速核验：第一，进入设置页查看语言偏好，切换为简体中文便于理解各项参数；第二，查看当前激活的端口设置，默认混合端口通常位于 7897 或 7890，确保没有和本机其他工具冲突；第三，确认内核管理栏显示 verge-mihomo 处于正常状态而非缺失或启动失败；第四，检查左下角或首页的系统代理与虚拟网卡开关均处于关闭状态，待导入有效订阅并完成规则校验后再正式打开。',
          ],
        },
      ],
    },
    {
      id: 'practical-example',
      heading: '实际操作示例：下载后校验文件完整性与本地端口',
      paragraphs: [
        '在正式安装之前，养成花十秒钟验证 SHA-256 哈希值并检查本地端口占用的习惯，能帮你提前排除下载传输截断、伪造安装包以及旧代理残留占用三类高频隐患。下面以 Windows PowerShell 与 macOS、Linux 终端的常规命令为例，展示一套可重复执行的标准核验流程。',
        '打开官方 GitHub Releases 页面，在对应版本说明里找到官方公布的校验文本文件或 sha256sum 摘要值，随后在本地存放安装包的文件夹执行以下校验命令，比对输出结果是否逐字符一致。',
      ],
      codeBlock: `# Windows PowerShell 计算安装包 SHA-256 与检查端口 7897 占用
Get-FileHash .\\Clash.Verge_x64-setup.exe -Algorithm SHA256
Get-NetTCPConnection -LocalPort 7897 -ErrorAction SilentlyContinue

# macOS 清除隔离属性（确认来自官方 Releases 后执行）
shasum -a 256 ~/Downloads/Clash.Verge_aarch64.dmg
xattr -d com.apple.quarantine "/Applications/Clash Verge.app"

# Linux Debian/Ubuntu 计算校验和并通过 apt 安装自动补全依赖
sha256sum ~/Downloads/Clash.Verge_amd64.deb
sudo apt install ./Clash.Verge_amd64.deb`,
      list: [
        '哈希值比对无需区分大小写，只要 64 位十六进制字符完全相同，即说明安装包与官方构建产物一致。',
        '如果在 Windows 上 Get-NetTCPConnection 返回了 PID，可通过任务管理器确认占用者是旧版代理程序还是开发服务，再决定退出旧程序或调整 Clash Verge Rev 混合端口。',
        '在 Linux 中若 apt 报出未满足的依赖提示，根据终端给出的缺失包名检查系统软件源版本，一般保持系统在较新 LTS 分支即可顺利补齐。',
      ],
    },
    {
      id: 'config-notes',
      heading: '首启核心配置说明与目录结构认知',
      paragraphs: [
        '了解 Clash Verge Rev 把配置存放在哪里，能让你在后续遇到界面卡死、配置错乱或换机迁移时心里有底。客户端采用统一的应用数据目录标识 io.github.clash-verge-rev.clash-verge-rev，程序升级或重装一般不会清空用户数据，所有个人设置、已下载的订阅 YAML 以及日志都安静地保存在该路径内。',
        '在软件设置页面中，有几项与首启稳定性高度相关的默认开关值得先弄明白：混合端口同时兼容 HTTP 与 SOCKS5 协议，浏览器插件与终端环境变量通常只需要记住这一个端口号；局域网连接默认应保持关闭，除非你身处可信家庭网络并确实需要让手机临时借用电脑代理；开机自启与静默启动建议等订阅导入稳定、日常使用无异常后再勾选，防止配置尚未调通时每次开机都自动接管系统代理。',
      ],
      table: {
        headers: ['配置目录或核心文件', '默认所在平台路径线索', '实际用途说明'],
        rows: [
          ['应用根目录', 'Windows: %APPDATA% 下；macOS: Library/Application Support 下；Linux: ~/.local/share 下', '存放全部用户态配置与运行缓存，卸载软件时常保留'],
          ['verge.yaml', '应用根目录一级文件', '记录主题、端口、开机自启偏好、WebDAV 凭据及 UI 状态'],
          ['profiles 目录', '应用根目录子文件夹', '保存已拉取的远程订阅 YAML、本地配置及 Merge/Script 覆写'],
          ['logs 与 service-logs', '应用根目录子文件夹', '分别保存图形界面主进程日志与特权服务拉起内核时的报错记录'],
          ['cache.db', '应用根目录一级文件', '记录策略组上次选择的节点及 DNS 相关运行时缓存数据'],
        ],
      },
    },
    {
      id: 'troubleshooting',
      heading: '常见安装与首启故障解决',
      paragraphs: [
        '第一次安装时如果出现异常，大多数现象都与系统环境依赖或权限策略相关，很少需要反复卸载重装。按照下方清单对照排查，通常几分钟内就能定位原因并顺利进入主界面。',
      ],
      list: [
        'Windows 打开后纯白界面或提示缺少组件：确认已安装最新 Microsoft Edge WebView2 常青版运行时，若仍白屏可尝试更新显卡驱动或检查杀软沙箱拦截。',
        'macOS 提示应用已损坏无法打开：核对芯片架构是否下错（aarch64 与 x64 不能混用），确认来源无误后清除 com.apple.quarantine 隔离标记并重启应用。',
        'Linux 双击 AppImage 无任何响应：检查是否授予了可执行权限，终端直接运行可看到具体缺失的共享库名称，例如 libfuse2 或 libwebkit2gtk 相关版本。',
        '首启弹窗提示混合端口被占用或内核启动失败：检查任务管理器中是否存在残留的旧版 clash 或 verge-mihomo 进程，结束冲突进程或在设置中临时更换端口后重启。',
        '点击托盘退出后忘记关代理导致浏览器暂时打不开网页：重新打开软件并手动关闭系统代理，或前往操作系统网络设置中将手动代理开关拨回关闭状态。',
      ],
    },
    {
      id: 'security-tips',
      heading: '安装与首启阶段的安全注意事项',
      paragraphs: [
        '代理客户端处于本地流量出入口的关键位置，从第一分钟开始保持克制的安全习惯十分重要。除了坚持从官方仓库下载外，还需避免在搜索结果中轻信任何标榜内置免费节点、永久高速或破解去广告的二次打包软件，因为官方 Clash Verge Rev 从不捆绑收费线路，也不向用户索要账号登录。',
        '首次运行期间若操作系统防火墙弹窗询问是否允许程序接入网络，家庭或办公可信网络可勾选专用网络，避免随手勾选公共网络放行。此外，在尚未完全理解外部控制接口含义前，切勿清空 RESTful API 控制器的认证密钥，也不要随意把控制端口绑向 0.0.0.0 对外暴露，以免同一局域网内的其他设备直接读取你的连接记录或修改路由规则。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '完成一次干净稳妥的 Clash Verge Rev 安装，核心在于三个动作：认准官方 GitHub 仓库并核对芯片架构与校验和、补齐 WebView2 或 webkit2gtk 等系统运行依赖、首启后先确认内核就绪与端口空闲再导入订阅。只要这三步基础打牢，后续无论是在规则模式下配置多订阅分流，还是启用 Service 服务模式接管终端流量，都能大幅减少莫名其妙的报错。下一步可以继续阅读本系列的订阅导入与配置文件管理教程，把机场配置安全导入并投入日常使用。',
      ],
    },
  ],
  faq: [
    {
      q: '为什么官方 Clash Verge Rev 安装后没有任何节点可以连接？',
      a: 'Clash Verge Rev 本身只是一个开源的图形代理管理前端，并不附带任何服务器线路或付费节点。安装完成并通过首启核验后，你需要自行在机场服务商后台复制兼容 Clash 或 mihomo 格式的订阅链接，进入订阅页面导入并激活配置卡片，然后才可以在代理页面选择节点并发起连接测试。',
    },
    {
      q: 'Windows 上安装时应该选普通用户版还是直接装进默认系统目录？',
      a: '日常打算使用 TUN 虚拟网卡或希望减少路径权限报错的用户，建议优先采用官方提供的安装器并保留默认安装路径。因为较新版本的 Clash Verge Rev 在注册后台特权服务时，会检查主程序与服务所在目录的安全性，放在非默认且权限宽松的临时文件夹可能会触发安全提示或导致服务启动失败。',
    },
    {
      q: 'Linux 下使用 Ubuntu 24.04 桌面版安装 deb 后托盘不显示图标怎么办？',
      a: '部分新版 GNOME 桌面默认不开启系统托盘状态栏图标展示，这并不代表 Clash Verge Rev 后台未运行。你可以检查系统是否安装了 libayatana-appindicator3-1 相关依赖以及 GNOME 的 AppIndicator 扩展，启用扩展并重新登录后，客户端最小化到托盘的状态图标便会正常呈现。',
    },
  ],
  relatedLinks: [
    { label: 'Clash Verge Rev 详情页', path: '/clients/clash-verge-rev/' },
    { label: '下一篇：订阅导入与配置文件管理', path: '/clients/clash-verge-rev/subscription-and-profiles/' },
    { label: 'Windows 客户端总览', path: '/clients/windows/' },
    { label: 'macOS 客户端总览', path: '/clients/macos/' },
    { label: 'Linux 客户端总览', path: '/clients/linux/' },
    { label: '返回全部客户端教程', path: '/clients/' },
  ],
};
