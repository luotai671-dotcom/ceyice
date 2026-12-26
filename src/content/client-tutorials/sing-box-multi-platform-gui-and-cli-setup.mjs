export default {
  code: 'CY-CT-SBX1',
  clientId: 'sing-box',
  seriesOrder: 1,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/sing-box/',
  activeNavPath: '/clients/',
  url: '/clients/sing-box/multi-platform-gui-and-cli-setup/',
  category: 'sing-box',
  badge: '多端部署',
  verifiedAt: '2026-12-26',
  title: 'sing-box 多平台部署入门：SFM、SFI、SFA 官方客户端与命令行核心选型安装指南',
  seoTitle: 'sing-box 多平台部署与 SFM/SFI/SFA 安装指南｜机场测一测',
  metaDescription: '详解 sing-box 在 Windows、macOS、Linux、Android、iOS 与 iPadOS 上的官方获取渠道、校验方法、目录规划及首次配置导入全流程。',
  summary: '初学者接触 sing-box 时最常困惑的不是协议本身，而是官方客户端缩写繁多、桌面与移动端形态各异。本教程按六大系统逐一拆解 SFM、SFI、SFA 与命令行核心的边界差异，提供官方源核验、校验和比对、目录规范与跨三端协同落地的完整操作路线，帮助你在不误装山寨包的前提下顺利完成首次连通验证。',
  geoSnapshot: {
    whatIsIt: '面向六大主流操作系统的 sing-box 官方图形客户端矩阵与命令行核心选型及首次安装实操指南。',
    publicFacts: 'sing-box 主仓库托管于 github.com/SagerNet/sing-box，采用 GPL-3.0-or-later 开源协议；官方维护 macOS（SFM）、Android（SFA）及通过海外 App Store 通用分发的 iOS/iPadOS/tvOS（SFI）原生客户端，Windows 与 Linux 主要发布 CLI 核心二进制。',
    checkFocus: '核对 CPU 架构匹配、官方仓库归属与 SHA256 校验摘要，确认服务商提供的是 sing-box 原生 JSON 订阅而非 Clash YAML 文件，并检查系统时钟同步状态。',
    basis: '依据 SagerNet 官方仓库发行说明、各平台打包形态与系统安全授权机制整理，不虚构任何吞吐跑分或收费信息。',
    unknowns: '各地区应用商店上架策略及包管理源同步进度可能随时间调整，下载安装前请以官方最新公告与 Release 页面为准（核验日期 2026-12-26）。'
  },
  sections: [
    {
      id: 'sbx1-prep',
      heading: '使用前准备：理清官方矩阵与订阅前提',
      paragraphs: [
        '不少人第一次搜索 sing-box 时，会同时看到 SFM、SFI、SFA 以及纯终端程序四种完全不同的下载入口，误以为它们是互不相干的第三方马甲。实际上，它们共享同一套 Go 语言编写的通用核心与 libbox 运行库，只是针对不同操作系统的权限模型与交互习惯封装了对应的原生外壳。',
        '在动工安装之前，先准备三件基础事项：第一，核对机场后台是否原生提供 sing-box 格式的 JSON 订阅链接，因为官方客户端不接受 Clash 的 YAML 配置文件，也不读取早期单行 Base64 节点列表；第二，确认本机设备已开启自动日期与时间同步，避免系统时钟偏差导致 TLS 握手或远程订阅拉取失败；第三，准备一个仅用于测试的官方仓库链接书签，绕开搜索引擎广告里的二次打包站点。'
      ],
      list: [
        '确认目标设备操作系统版本、处理器指令集架构（x86_64/amd64 或 arm64/aarch64）。',
        '准备有效的 sing-box JSON 订阅链接或可信本地转换工具生成的测试配置文件。',
        'iOS 与 iPadOS 设备需提前备好本人可控、已启用双重认证的非中国大陆区 Apple 账户。',
        '若计划在 Windows 或 Linux 上保留原有代理客户端作为回退方案，先记录现有本地监听端口避免冲突。'
      ]
    },
    {
      id: 'sbx1-env',
      heading: '适用环境：六大平台官方形态与选型对照',
      paragraphs: [
        '选择合适的形态可以省去大量后期折腾。官方将精力集中在原生系统框架体验最关键的平台：苹果桌面与移动端以及安卓端均配有精简克制的官方 GUI，而 Windows 与 Linux 则以命令行核心作为主打分发形态。若你在 Windows 桌面端偏爱直观的节点表格与一键开关，也可以搭配集成了 sing-box 引擎的开源前端，而不必强行在终端里手工管理进程。'
      ],
      table: {
        caption: 'sing-box 六端官方发行形态与适用人群对照表',
        headers: ['目标平台', '官方主力形态', '推荐获取渠道', '常见替代或搭配方案'],
        rows: [
          ['macOS', 'SFM 原生图形客户端（兼 CLI）', 'GitHub Releases 或 Homebrew', '注重脚本编排时可配合命令行核心'],
          ['iOS / iPadOS', 'SFI 通用商店客户端（兼 tvOS）', '非大陆区 App Store 官方页面', '无需侧载，遵循苹果网络扩展规范'],
          ['Android', 'SFA 原生图形客户端', 'GitHub Releases 或官方商店源', '追求多格式订阅兼容可参考 Hiddify'],
          ['Linux', 'CLI 命令行核心二进制', 'GitHub Releases 或官方软件源', '服务器配合 systemd，桌面可配前端'],
          ['Windows', 'CLI 命令行核心二进制', 'GitHub Releases 架构压缩包', '图形交互偏好者可搭配 Hiddify 或多核前端']
        ]
      }
    },
    {
      id: 'sbx1-steps',
      heading: '详细操作步骤：核验来源、安装部署与首次导入',
      paragraphs: [
        '完成形态选型后，建议严格遵循“核验归属、区分架构、目录归档、先检后跑”的顺序执行部署，减少因错装旧版或路径混乱带来的排查负担。'
      ],
      subsections: [
        {
          id: 'sbx1-verify-download',
          heading: '第一步：核验官方渠道并确认架构包',
          paragraphs: [
            '打开 github.com/SagerNet/sing-box/releases，重点确认仓库拥有者拼写为 SagerNet。Linux 与 macOS 终端可先运行 uname -m 查看芯片架构，对应选择 linux-amd64 或 linux-arm64 归档包；Android 近年主流机型通常选取包含 arm64-v8a 的 SFA 安装包，切忌在不明论坛下载所谓汉化去广告版。下载完成后对照发行页附带的校验文件核验哈希值，确保传输过程未遭篡改或截断。'
          ]
        },
        {
          id: 'sbx1-install-cli-gui',
          heading: '第二步：完成本地安装与基础权限配置',
          paragraphs: [
            'Windows 命令行用户可将解压后的 sing-box.exe 放入独立非系统盘目录（例如 D:\\Tools\\sing-box），并把 config.json 与之同级归档，便于权限控制与迁移；Linux 用户建议将二进制部署到 /usr/local/bin/sing-box，配置集中于 /etc/sing-box/config.json。苹果端与安卓端按正常流程安装 SFM、SFI 或 SFA 后，先不要急着点按连接，等待配置导入与语法检查无误后再触发系统 VPN 或 Network Extension 权限弹窗。'
          ]
        },
        {
          id: 'sbx1-import-profile',
          heading: '第三步：导入远程 Profile 或本地 JSON',
          paragraphs: [
            '在 SFM、SFI 或 SFA 中切换至 Profiles 页面，新建配置时按来源选择 Remote（远程 URL）或 Local（本地导入）。填入机场导出的 sing-box 专用 JSON 地址后，合理设置自动更新周期（日常桌面建议保持数小时至每日一次即可，避免过于频繁触发服务商限流）。导入完成后务必留意底部或卡片下方是否出现解析警告，确认状态显示正常后再回到主面板选中该配置。'
          ]
        },
        {
          id: 'sbx1-first-connect',
          heading: '第四步：首次启停与双通道连通确认',
          paragraphs: [
            '命令行核心应先执行检查指令确认语法合法，再以调试或信息级别拉起前台进程观察输出。首次开启图形端连接时，系统会弹出添加 VPN 配置的确认框，核对应用名称无误后放行。连通后分别打开一个国内常规站点与一个海外目标页面，检查国内访问是否维持直连速度、海外请求是否正常响应，同时回到客户端的 Logs 或 Connections 视图确认命中规则符合预期。'
          ]
        }
      ]
    },
    {
      id: 'sbx1-example',
      heading: '实际操作示例：跨三端协同部署与校验流程',
      paragraphs: [
        '假设一名开发者日常同时使用一台 Apple Silicon 芯片的 macOS 笔记本、一台 ARM64 架构的 Android 手机和一台 Ubuntu amd64 开发虚拟机，希望三台设备共用同一家机场提供的 sing-box 原生订阅并保持排障命令统一。下面这段终端指令展示了 macOS 与 Linux 端如何安全完成架构确认、校验和验证与初次配置预检。'
      ],
      codeBlock: `# 1. 确认 CPU 架构并核对下载文件完整性（Linux amd64 示例）
uname -m
sha256sum -c sing-box-checksums.txt --ignore-missing

# 2. 查看核心版本与编译标签，确认包含所需协议与规则集模块
sing-box version

# 3. 正式运行前执行静态语法与字段校验
sing-box check -c /etc/sing-box/config.json

# 4. 临时前台启动验证监听端口与握手日志（Ctrl+C 可立即退出）
sing-box run -c /etc/sing-box/config.json

# 5. 验证本地 mixed 代理端口（假设配置为 127.0.0.1:2080）是否正常响应
curl -x http://127.0.0.1:2080 -I https://www.example.com`
    },
    {
      id: 'sbx1-config-notes',
      heading: '配置说明：保持跨端配置文件干净可维护的准则',
      paragraphs: [
        '虽然 sing-box 的核心配置语法高度统一，但桌面端、移动端与无头服务器在入站监听方式、内存预算与系统权限上存在明显差异，直接把一份为服务器写好的巨型配置原封不动塞进手机往往会导致启动缓慢或扩展崩溃。',
        '实践中推荐采用“同一份出站与规则逻辑，按端微调入站与日志”的策略：例如移动端 SFI 和 SFA 保留精简的 TUN 入站与远端二进制 SRS 规则集，关闭冗长的 debug 日志与无用的本地监听端口；而 Linux 或 Windows 命令行端则可以开启仅绑定 127.0.0.1 的 mixed 入站端口，按需配合环境变量或本地开发工具使用，避免盲目在全端照抄整份复杂配置。'
      ],
      list: [
        '将包含鉴权密钥的配置文件与可公开分享的脱敏模板分开存放，避免误传至代码仓库。',
        '官方图形客户端中同时只启用一份活跃 Profile，调试新配置时保留旧版可用条目方便秒级回切。',
        '若机场尚未跟进新版 sing-box 语法，可优先锁定与之匹配的客户端版本，切勿边用旧模板边追最新测试版。'
      ]
    },
    {
      id: 'sbx1-troubleshoot',
      heading: '常见故障解决：安装与首次启动高频问题定位',
      paragraphs: [
        '首次部署阶段的报错大多并非节点线路故障，而是由环境条件或订阅格式不匹配引发。对照以下条目逐项核查，通常可以在几分钟内定位根因。'
      ],
      list: [
        '报错提示未知格式或解析 JSON 失败：立即检查订阅地址是否误用了 Clash YAML 或旧式节点汇总链接，或打开该链接确认服务端未返回登录拦截 HTML 页面。',
        'macOS 提示无法打开或来自身份不明开发者：先确认安装包确实来自 SagerNet 官方 Release，随后在系统设置的隐私与安全性中核对放行选项，切勿盲目关闭全系统安全防护。',
        'Windows 命令行双击闪退：sing-box.exe 属于终端控制台程序，直接双击不会常驻图形界面；请在 PowerShell 或终端内带参数运行，并先用 check 子命令查看具体报错文字。',
        'Android 安装包提示解析包出错或与设备不兼容：多半是下载了 x86_64 或与旧手机不符的架构包，重新核对处理器类型后下载 arm64-v8a 或对应兼容版本。',
        '连接开关显示已开启但任何网页均无响应：检查系统时间是否漂移、本地防火墙是否阻拦了出站连接，以及浏览器里是否还开着其他相互打架的代理扩展。'
      ]
    },
    {
      id: 'sbx1-security',
      heading: '安全注意事项：防范伪造安装包与账号风险',
      paragraphs: [
        '开源网络工具知名度越高，搜索引擎中冒用项目名的捆绑下载站与仿冒应用就越多。下载任何平台的 sing-box 程序时，应始终认准 SagerNet 组织路径以及官方技术文档站点 sing-box.sagernet.org 给出的分发指引。',
        '对于使用非大陆区 App Store 获取 SFI 的用户，务必将安全边界划在“绝对不把他人共享账户登录到系统设置顶部 iCloud 栏位”。如果只是临时借用账户下载软件，应牢记仅在 App Store 内切换并在安装完成后立刻退出，更稳妥的做法是注册并开启双重认证的本人专属海外账户。同时，无论在电脑还是手机上，都不要把带有个人 Token 的订阅链接贴进未知的在线格式转换器。'
      ]
    },
    {
      id: 'sbx1-summary',
      heading: '总结',
      paragraphs: [
        '梳理清 SFM、SFI、SFA 与命令行核心各自的适用位置，是驾驭 sing-box 生态的第一步。它并非为追求一键换肤与傻瓜式全自动而设计的软件，却凭借跨六端的统一强类型核心、透明开源代码库与极低常驻开销，成为看重长期可控性与工程规范用户的可靠底座。完成本次核验与首次连通后，你可以继续深入学习核心 JSON 字段与现代 VLESS Reality 出站结构，或根据自身偏好决定是否搭配 Hiddify 等集成前端协同工作。'
      ]
    }
  ],
  faq: [
    {
      q: '新手只有一台 Windows 办公电脑，必须直接部署官方 sing-box 命令行吗？',
      a: '完全不必强求。官方针对 Windows 主要提供命令行核心二进制，更适合习惯脚本编排或开发调试的用户。如果希望保留 sing-box 底层协议与路由优势，同时又需要图形化的节点列表、一键测速与托盘开关，可以直接使用集成了该核心生态的 Hiddify 或其他多核桌面客户端。'
    },
    {
      q: 'iPhone 与 iPad 上安装 SFI 之后，Apple TV 需要再次单独购买吗？',
      a: '官方发布的 sing-box（SFI）在海外 App Store 中采用免费通用分发模式，同时覆盖 iPhone、iPad 与 Apple TV，不存在额外买断费用。在电视端登录同一非大陆区 Apple 账户搜索安装后，可通过局域网协同或导入相同规范的配置快速完成同步。'
    },
    {
      q: '为什么在 Linux 上运行 sing-box version 显示的版本和发行版仓库差了好几代？',
      a: '部分 Linux 发行版自带的软件仓库为了维持长期稳定周期，并不会立刻同步上游最新大版本。如果机场提供的 JSON 订阅已经启用了新版本 DNS 格式或新型规则动作，而系统仓库包停留在旧版，就会直接报错。遇到此类情况可优先改用 SagerNet 官方维护的 apt 或 rpm 源，或从 GitHub Releases 手动更新。'
    },
    {
      q: '同一份订阅 URL 可以同时填进 macOS 的 SFM 和手机上的 SFI 吗？',
      a: '技术上完全可以复用，因为两者的核心引擎与 JSON Schema 保持一致。不过实际使用前应先确认两件事：一是你的机场套餐是否允许当前多设备同时在线并发连接；二是配置中若启用了仅适用于桌面的大体积规则或特定日志路径，导入手机端前宜先测试是否触及移动系统内存限制。'
    }
  ],
  relatedLinks: [
    { label: 'sing-box 客户端总览', path: '/clients/sing-box/' },
    { label: 'JSON 配置与 VLESS Reality 实战', path: '/clients/sing-box/json-config-and-vless-reality/' },
    { label: 'Windows 客户端教程专区', path: '/clients/windows/' },
    { label: 'macOS 客户端教程专区', path: '/clients/macos/' },
    { label: 'Linux 客户端教程专区', path: '/clients/linux/' },
    { label: 'Hiddify 跨平台客户端对比', path: '/clients/hiddify/' }
  ]
};
