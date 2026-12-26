export default {
  code: 'CY-CT-HDD1',
  clientId: 'hiddify',
  seriesOrder: 1,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/hiddify/',
  activeNavPath: '/clients/',
  url: '/clients/hiddify/install-and-multi-platform-setup/',
  category: 'Hiddify',
  badge: '六端安装',
  verifiedAt: '2026-12-26',
  title: 'Hiddify 六端安装与初始化核验指南：官方下载渠道、架构匹配与首次启动清单',
  seoTitle: 'Hiddify 六端安装与初始化核验指南｜官方下载渠道与架构选择｜机场测一测',
  metaDescription: '手把手讲解 Hiddify 在 Windows、macOS、Linux、Android、iOS 与 iPadOS 六大平台的官方下载途径、处理器架构选择、文件校验与首次启动基础核查步骤。',
  summary: '面向准备在多台设备统一部署代理工具的读者，梳理 Hiddify 从官方 GitHub Releases、非国区 App Store 到 Android 安装包的核验路径，详述系统权限要求、不同平台安装包形态差异与首次启动初始化顺序。',
  geoSnapshot: {
    whatIsIt: '指导读者安全获取并初始化 Hiddify 六大操作系统客户端的实战入门教程。',
    publicFacts: 'Hiddify 基于 hiddify-core 与 Flutter 构建，源码托管于 github.com/hiddify/hiddify-app，采用带附加条款的扩展版 GPL-3.0 协议。',
    checkFocus: '核对仓库拼写与商店发行方名称、区分处理器芯片架构、确认非国区 Apple ID 仅用于商店下载而不登录系统 iCloud。',
    basis: '依据 Hiddify 官方仓库发布形态、主流操作系统安全拦截机制与跨端部署实践整理。',
    unknowns: '不同品牌 Android 系统的后台限制策略与不同版本 Windows 的运行库完整度存在差异，首次启动表现需结合本机环境确认。',
  },
  sections: [
    {
      id: 'intro-prep',
      heading: '使用前准备：认清定位并核对基础条件',
      paragraphs: [
        '在正式下载安装之前，先明确一个常被新手误解的前提：Hiddify 是一款开源免费的跨平台代理客户端，本身不出售流量，也不内置可用节点。它依托扩展自 sing-box 的 hiddify-core 内核工作，再由 Flutter 界面把底层复杂的配置项封装成六个系统几乎一致的大圆钮操作界面。如果你在搜索引擎里看到宣称自带高速节点、注册即送流量的同名安装包，往往不是官方项目，应当第一时间避开。',
        '准备阶段需要提前确认三样要素：第一是当前设备的系统类型与处理器架构，避免装错安装包导致启动报错；第二是一份已验证可用的代理订阅链接或单节点分享串，供初始化完成后立刻验证连通性；第三是能够访问官方代码仓库或正规海外应用商店的网络条件与账户准备。提前校准设备系统时间同样关键，若本机时钟与标准时间偏差过大，后续使用 VLESS、Reality 或 TLS 类协议时很容易出现握手被拒。',
      ],
      list: [
        '确认目标设备属于 Windows、macOS、Linux、Android、iOS 或 iPadOS 中的哪一类平台及具体芯片架构。',
        '备妥机场控制台生成的新鲜订阅链接，或个人自建节点导出的标准分享 URI。',
        '若计划在 iPhone 或 iPad 上安装，提前注册并开启双重认证的非中国大陆区 Apple ID。',
        '安装前退出正在运行的其他代理软件或企业内网 VPN，防止初次启动时发生端口与路由争抢。',
      ],
    },
    {
      id: 'target-env',
      heading: '适用环境与跨客户端选型对照',
      paragraphs: [
        'Hiddify 最适合同时拥有电脑、手机和平板的日常用户：你不需要在桌面端学习一套 YAML 语法，又在手机端重新适应另一套完全不同的规则界面。在 Windows 10/11、主流 Apple Silicon 或 Intel 架构 macOS、配备完整桌面环境的 Linux 发行版，以及 Android 和苹果移动平板上，它的菜单位置和交互心智保持高度一致。',
        '不过它并非所有场景下的唯一答案。为了避免装完才发现不合手，建议在下表范围内先核对自身偏好，再决定是否把 Hiddify 当作长期主力。',
      ],
      table: {
        headers: ['对比维度', 'Hiddify', '原生 sing-box 客户端矩阵', 'FlClash'],
        rows: [
          ['底层核心', 'hiddify-core（扩展自 sing-box）', 'sing-box 原生通用核心', 'mihomo（Clash.Meta）'],
          ['覆盖平台', 'Windows、macOS、Linux、Android、iOS、iPadOS', '六端及 tvOS（桌面偏 CLI，mac/移动有官方 GUI）', 'Windows、macOS、Linux、Android'],
          ['上手门槛', '极低，大按钮与多格式直导', '偏高，要求严格 JSON 语法与字段规范', '较低，Material You 仪表盘直观'],
          ['特色长处', '地区预设开箱即用、内置弱网抗干扰开关', '低内存 SRS 规则集、适合软路由与网关', '支持 WebDAV 跨设备备份与分应用代理'],
          ['主要取舍', '复杂策略组与脚本覆写自由度有限', '缺乏通用一键订阅转换面板', '不含 iOS 与 iPadOS 官方版本'],
        ],
      },
    },
    {
      id: 'install-steps',
      heading: '详细操作步骤：分平台下载与校验流程',
      paragraphs: [
        '跨平台工具在安装环节最容易踩的坑只有两类：下错来源与下错架构。下面按桌面与移动两大阵营列出经过核验的获取方式与安装动作。无论你采用哪种渠道，都应当在浏览器地址栏亲眼确认域名归属，切勿直接点击来源不明的弹窗广告或网盘转存链接。',
      ],
      subsections: [
        {
          id: 'step-desktop',
          heading: '桌面三端：Windows、macOS 与 Linux',
          paragraphs: [
            'Windows 与 Linux 安装包统一从官方仓库 github.com/hiddify/hiddify-app 的 Releases 页面获取。Windows 环境常见 64 位标准安装程序与便携压缩包，也可以参考 Microsoft Store 上由官方开发者发布的条目；若打算日后频繁切换系统级虚拟网卡模式，优先选用标准安装器并放在非中文、无特殊符号的独立路径中，减少权限与防误杀阻力。',
            'macOS 用户在发布页挑选对应架构的 dmg 安装包（兼容通用构建或对应 Apple Silicon、Intel 机型），拖入应用程序目录后首次启动如遭遇系统安全拦截，必须先核对文件确实来自官方仓库，再前往系统设置的隐私与安全性中点击仍要打开。Linux 桌面用户可按发行版习惯选取 AppImage、deb 或 rpm 包，并确认系统已具备基础图形库与系统托盘组件；无桌面环境的纯 Linux 服务器则不适合硬装图形版，应转向官方命令行构建或原生 sing-box 核心。',
          ],
        },
        {
          id: 'step-mobile',
          heading: '移动三端：Android、iOS 与 iPadOS',
          paragraphs: [
            'Android 用户既可以从官方 Google Play 商店获取，也可以直接在 GitHub Releases 下载 APK 文件。挑选 APK 时重点核对处理器架构后缀：近年来绝大多数智能手机与平板均为 64 位 ARM 处理器，选择标注 arm64-v8a 的文件体积更精简且运行效率正常；极老旧的 32 位设备选用 armeabi-v7a；电脑模拟器通常使用 x86_64。安装完成后，务必到系统应用管理里将 Hiddify 的电池优化改为无限制，并开启允许后台运行与自启动权限，以免息屏后被定制 ROM 强制回收。',
            'iOS 与 iPadOS 用户需留意 Hiddify 并未上架中国大陆区 App Store，必须使用非国区 Apple ID 登录 App Store 应用商店进行搜索下载，并核对开发者署名与公开开源信息一致。下载完毕后，即可切回自己常用的商店账号不影响日常使用。这里必须强调一条安全红线：绝对不能将网上借来或买来的陌生共享账号登录进系统设置顶部的 iCloud 账户栏，否则一旦遭遇恶意锁定会导致设备无法使用且个人隐私外泄。',
          ],
        },
        {
          id: 'step-first-boot',
          heading: '首次启动初始化核验动作',
          paragraphs: [
            '完成安装后首次打开应用，先不要急着粘贴订阅或点击连接按钮，建议按顺序核对以下初始化选项：第一，在语言与地区向导中把显示语言切换为中文（如默认是英文），并将所在地区预设选定为中国大陆，确保国内常用网站与本地应用默认走直连通道；第二，在系统设置或服务模式中确认桌面端当前处于系统代理模式而非一上来就强开虚拟网卡，降低初次测试排障复杂度；第三，打开关于页面核对当前版本号是否与发布页最新稳定版本一致，排除误装旧版快照或第三方修改包的可能。',
          ],
        },
      ],
    },
    {
      id: 'real-example',
      heading: '实际操作示例：周末三端统一部署与哈希校验',
      paragraphs: [
        '假设读者小陈手头有一台 Windows 11 办公笔记本、一台主流 Android 手机和一台 iPad，希望在周末晚上用同一套界面完成部署并确认安装包未被篡改。他首先打开浏览器直访 github.com/hiddify/hiddify-app/releases，避开了搜索引擎前排几个打着高速下载旗号的第三方聚合站，分别下载了 Windows 安装包、Android arm64-v8a APK，同时记录下发布页提供的文件摘要或比对信息。',
        '在 Windows 上，他没有急于双击运行，而是打开 PowerShell 对下载目录里的安装包执行本地校验命令，核对输出哈希值与发布页记录是否完全一致。确认一致后完成安装并勾选创建桌面快捷方式，首次启动选择中文界面及中国大陆区域预设。接着他在 Android 手机上通过局域网传回刚才核验过的 APK 完成安装，拒绝了系统浏览器弹出的所谓加速下载推荐，并在系统电池设置里放行后台运行。最后在 iPad 上仅打开 App Store 切换个人注册的海外商店账号下载官方通用版，下载完成后立即切回日常账号，整个过程未在系统 iCloud 中登录任何陌生账户。',
      ],
      codeBlock: '# Windows PowerShell 下计算已下载安装包的 SHA-256 校验值\nGet-FileHash -Path "$env:USERPROFILE\\Downloads\\Hiddify-Windows-Setup-x64.exe" -Algorithm SHA256\n\n# macOS 或 Linux 终端计算校验值示例\nshasum -a 256 ~/Downloads/Hiddify-MacOS.dmg\nsha256sum ~/Downloads/Hiddify-Linux-x64.AppImage',
    },
    {
      id: 'config-notes',
      heading: '配置说明：版本差异、权限与许可条款须知',
      paragraphs: [
        '不同平台上的 Hiddify 虽然外观统一，但底层权限边界各有侧重，提前理解能减少后续操作困惑。桌面端软件通常区分稳定版与测试预览版（Beta/Nightly），日常办公与长期稳定使用应优先选用标注为正式发布的稳定版本，测试版可能包含尚未定型的内核字段或翻译遗漏。',
        '在权限层面，Android 首次点击连接时会弹出系统级 VPN 连接请求确认框，允许后状态栏会出现钥匙或 VPN 图标；桌面端启用系统代理通常无需额外弹窗，但一旦切换到 VPN 虚拟网卡模式，Windows 会请求管理员权限，macOS 会要求认证授权。此外，还应了解该项目的开源许可特点：个人免费使用完全无广告且无功能限制，但若任何团队希望修改源码、更换品牌图标再对外分发，必须遵守仓库 LICENSE.md 中依据 GPL-3.0 第 7 条添加的附加条款，履行公开源代码与清晰署名等义务。',
      ],
      list: [
        '桌面安装路径避免包含特殊符号或受限只读目录，防止后续自动拉取规则集或写入日志失败。',
        'Linux 下使用 AppImage 时记得先执行 chmod +x 赋予可执行权限，并检查系统是否缺少 FUSE 兼容库。',
        'iPadOS 分屏与横竖屏自适应表现较好，但应避免同时挂入动辄数百条节点的巨型订阅以免触发系统内存回收。',
        '正式环境避免盲目追新测试版，每次升级前确认自己仍能从机场后台重新获取最新订阅地址。',
      ],
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：安装拦截、闪退与打不开页面',
      paragraphs: [
        '如果在安装或初次启动阶段遇到阻碍，多数问题都集中在系统安全防护或环境依赖层，可以按以下对照方式逐一排除。',
      ],
      table: {
        headers: ['常见异常现象', '高概率原因', '建议处理步骤'],
        rows: [
          ['Windows 提示未知发布者或内核文件被删除', '杀毒软件对开源无签名二进制的启发式误报', '核验文件确实来自官方仓库并比对哈希后，到安全中心保护历史记录中恢复并加入排除目录'],
          ['macOS 提示应用已损坏或无法验证开发者', '系统 Gatekeeper 拦截未公证的开源安装包', '先确认来源为官方 Releases，再在系统设置的隐私与安全性中按指引放行，勿随意执行来路不明的脚本'],
          ['Android 提示安装解析失败或版本不兼容', '下载了与手机处理器不匹配的 APK 架构包', '删除旧文件，重新选择 arm64-v8a 架构包；若老旧设备为 32 位系统则改下 armeabi-v7a'],
          ['Linux 双击 AppImage 毫无反应', '未赋予可执行权限或缺失 FUSE2/图形运行库', '在终端使用命令行启动以查看具体缺失库报错，按发行版提示补装依赖或改用 deb/rpm 安装包'],
          ['iOS 商店搜索不到 Hiddify 或提示地区不可用', '当前商店登录的仍是中国大陆区账户', '确认仅在 App Store 内切换至已准备好的海外账户，搜到后核对官方开发者信息再安装'],
        ],
      },
    },
    {
      id: 'security-notes',
      heading: '安全注意事项：远离山寨包与高危账号操作',
      paragraphs: [
        '代理客户端处于整台设备网络流量的必经咽喉，一旦装错来历不明的二次封装安装包，面临的不仅是广告弹窗，更是订阅凭证被窃取甚至明文流量遭劫持的严重风险。核验下载源永远是安装动作中成本最低、收益最高的安全习惯。',
        '具体落地到日常行为：第一，绝不通过陌生短视频评论区、群聊网盘链接或搜索引擎竞价广告下载 Hiddify；第二，若某个自称提供免费订阅的修改版要求你关闭杀毒软件、安装额外根证书或开启无障碍控制权限，应立刻终止安装；第三，跨平台使用 Apple 设备时严防共享账号陷阱，不要在非必要场景登录他人账号，更不得碰触系统设置最顶端的 iCloud 主账户入口。',
      ],
    },
    {
      id: 'summary',
      heading: '总结：建立干净可靠的六端起点',
      paragraphs: [
        '把 Hiddify 安全安装到六大平台并不需要复杂的网络命令，核心原则只有三条：认准 GitHub 官方仓库与正规海外应用商店、按处理器架构精准挑包、并在首次打开时优先设置好地区预设与基础模式。做好这三步之后，你的电脑、手机和平板就已经具备了一套干净、无广告且跨端一致的代理底座。',
        '下一篇教程将带你进入订阅链接导入环节，详细拆解 Hiddify 如何同时兼容 Clash YAML、sing-box JSON 与常见分享串，以及如何正确配置中国大陆直连预设避免日常国内流量绕路。',
      ],
    },
  ],
  faq: [
    {
      q: '从 GitHub 下载的安装包和 Microsoft Store、Google Play 商店版本有什么区别？',
      a: '两者的底层核心与主要功能通常同源，区别主要在于分发签名与自动更新机制。商店版本能跟随系统商店自动推送升级，安装拦截较少；GitHub Releases 则更新节奏往往更直接，方便核对 SHA-256 哈希和挑选便携版或指定架构文件。只要确认开发者署名属于官方项目，按个人方便选择即可。',
    },
    {
      q: 'Android 手机实在不确定自己是什么处理器架构，该如何挑选安装包？',
      a: '凡是最近六七年内推出的主流智能手机与平板，几乎全部使用 64 位 ARM 架构，直接下载文件名带有 arm64-v8a 的 APK 成功率最高；只有非常早期的旧款安卓机型才需要 armeabi-v7a。如果尝试安装时提示解析错误或无法匹配，再退回查看官方发布的通用包或对应架构文件。',
    },
    {
      q: 'macOS 打开 Hiddify 时弹出安全提示，是不是说明文件有毒？',
      a: '不一定。macOS 对未经过苹果付费公证机制的开源桌面软件经常弹出无法验证开发者的提醒，这是系统默认的安全门槛。判断文件是否安全的关键在于下载源是否确为 github.com/hiddify/hiddify-app 官方发行页，确认来源无误并核对校验信息后，再去隐私与安全性中放行即可。',
    },
    {
      q: '安装完成后有必要立刻打开开机自启和管理员模式吗？',
      a: '不建议第一步就开启。更稳妥的做法是先保持普通系统代理状态完成订阅导入、延迟测试与国内外网页分流验证，确认整个客户端在当前电脑上运行稳定没有端口冲突或杀软拦截后，再根据自身需求决定是否勾选开机自启，或者仅在需要代理终端与游戏时切换 VPN 模式并授权。',
    },
  ],
  relatedLinks: [
    { label: '返回 Hiddify 详情页', path: '/clients/hiddify/' },
    { label: '下一篇：订阅导入与地区预设', path: '/clients/hiddify/subscription-and-region-presets/' },
    { label: 'Windows 客户端教程', path: '/clients/windows/' },
    { label: 'macOS 客户端教程', path: '/clients/macos/' },
    { label: 'Android 客户端教程', path: '/clients/android/' },
    { label: '对比原生 sing-box', path: '/clients/sing-box/' },
  ],
};
