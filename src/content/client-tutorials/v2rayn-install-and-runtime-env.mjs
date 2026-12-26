export default {
  code: 'CY-CT-V2N1',
  clientId: 'v2rayn',
  seriesOrder: 1,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/v2rayn/',
  activeNavPath: '/clients/',
  url: '/clients/v2rayn/install-and-runtime-env/',
  category: 'v2rayN',
  badge: '安装部署',
  verifiedAt: '2026-12-26',
  title: 'v2rayN下载安装与运行环境配置：Windows架构选包、.NET依赖与目录初始化实操',
  seoTitle: 'v2rayN下载安装与运行环境配置：Windows发行包选择与初始化指南｜机场测一测',
  metaDescription: '从零梳理v2rayN官方GitHub下载核验、Windows发行包区别、.NET Desktop Runtime依赖、SHA-256校验、安全目录解压及杀软误报处置步骤。',
  summary: '本文面向首次在Windows部署v2rayN的用户，详述如何甄别官方发行包与自带运行时版本、完成哈希完整性校验、规划独立可读写解压目录，并逐项排查首次启动时的缺失依赖、核心文件隔离、系统时间同步和防火墙弹窗问题。',
  geoSnapshot: {
    whatIsIt: '帮助Windows用户从官方仓库安全获取并正确初始化v2rayN运行环境的完整部署手册。',
    publicFacts: '官方源码与发布包位于github.com/2dust/v2rayN，采用GPL-3.0许可；区分框架依赖包与自带运行时包（SelfContained），解压即用无需传统向导安装。',
    checkFocus: '核对GitHub仓库拼写、处理器架构匹配度、SHA-256校验值、目标目录写入权限及安全中心保护历史。',
    basis: '依据官方Releases资产组织规则、Windows .NET桌面运行机制及常见终端拦截记录整理。',
    unknowns: '不同企业终端策略与第三方杀毒软件引擎版本可能对无签名核心产生差异化拦截结果。',
  },
  sections: [
    {
      id: 'prep-and-verify',
      heading: '使用前准备：核验官方入口与系统基础状态',
      paragraphs: [
        '在Windows桌面部署任何代理前端之前，最容易被忽视却代价最高的环节不是参数调优，而是下载来源与运行基线核验。搜索引擎结果中常混杂着打着中文绿色版、高速集成版旗号的第三方站点，这些二次封装压缩包往往删改了默认配置，甚至夹带广告驱动与订阅采集脚本。因此动手前的第一件事，是直接访问开发者2dust维护的官方仓库（github.com/2dust/v2rayN），在右侧Releases区域查看近期正式发布条目。',
        '打开终端前顺便检查本机三项基础状态：一是确认当前Windows账户对目标存放盘符具备完整写入权限；二是检查系统日期、时区与自动同步开关，避免因主板电池老化或虚拟机时钟漂移给后续TLS握手埋下隐患；三是确认电脑里没有其他代理软件正在占用相同的本地监听端口，否则即使成功打开界面也会在启动核心时报错。',
      ],
      list: [
        '核对浏览器地址栏域名与路径为 github.com/2dust/v2rayN/releases，警惕拼写相似的仿冒组织名。',
        '提前准备独立的非系统盘文件夹（例如 D:\\Tools\\v2rayN），避开桌面同步盘与 Program Files 受限目录。',
        '检查 Windows 设置中的“时间与语言”，确保自动设置时间已开启并执行一次立即同步。',
        '确认当前电脑是否已装有其他代理软件，如有则先完全退出并关闭系统代理开关。',
      ],
    },
    {
      id: 'env-and-packages',
      heading: '适用环境与发行包选型矩阵',
      paragraphs: [
        'v2rayN的核心运行主力是64位Windows 10与Windows 11桌面环境，包括台式机、办公笔记本以及基于ARM64架构的骁龙芯片轻薄本。官方仓库后续虽然依托Avalonia框架拓展过跨平台构建，但在Windows以外的系统上，社区文档覆盖面与权限适配体验均不如原生专用工具成熟，因此日常教程与运维基线仍以Windows为标准参考环境。',
        '进入Releases页面后会看到多个Windows压缩包资产，不少新手会在带不带SelfContained字样以及架构后缀之间犹豫。简单而言，框架依赖包体积更小，但要求系统提前安装匹配的.NET Desktop Runtime；自带运行时包（SelfContained）直接把运行环境打包在内，解压后对精简系统更友好，省去额外排错成本。',
      ],
      table: {
        headers: ['发行包命名特征', 'CPU架构', '是否需另装.NET运行时', '适用人群与建议'],
        rows: [
          ['windows-64（标准包）', 'Intel / AMD x64', '需要安装对应主版本桌面运行时', '已具备开发环境、希望压缩包更轻量的用户'],
          ['windows-64-SelfContained', 'Intel / AMD x64', '不需要，已内置独立运行环境', '首次部署、精简版Windows或减少依赖排错的首选'],
          ['windows-arm64', 'ARM64', '视是否标注SelfContained而定', '搭载骁龙等ARM芯片的Windows 11设备'],
          ['无内置核心轻包', '与主程序一致', '视具体打包说明而定', '仅用于老用户手工升级外壳并保留自定核心版本'],
        ],
      },
    },
    {
      id: 'step-by-step',
      heading: '详细操作步骤：下载、校验、解压与首次初始化',
      paragraphs: [
        '完成发行包选型后，建议严格按照“校验哈希、隔离解压、检查核心、首次启动、放行防火墙”五步走，把绝大部分环境故障挡在导入节点之前。',
      ],
      ordered: [
        '下载匹配架构的压缩包至常规下载目录，不要直接在压缩软件预览窗口中双击运行主程序，否则临时目录只读且关闭软件后配置会全部丢失。',
        '在下载目录打开PowerShell，对照Releases页公开的SHA-256摘要或校验文件执行本地哈希比对，确保传输过程中未出现文件损坏或被中间代理替换。',
        '使用系统解压或7-Zip将压缩包完整释放到纯英文路径文件夹（如 D:\\Apps\\v2rayN），确保父级路径不包含感叹号、括号或过多中文层级，且不在OneDrive自动同步范围内。',
        '进入解压后的文件夹，确认目录内同时存在主程序可执行文件以及 bin 子目录（常见包含 xray 与 sing_box 相关文件夹）。若解压后文件数量异常减少，立即暂停操作并打开Windows安全中心查看保护历史。',
        '首次双击主程序启动。若选择的是框架依赖包且系统弹出缺失.NET桌面运行时提示，按弹窗引导前往微软官方下载页面安装对应主版本x64 Desktop Runtime后重试。',
        '启动后若Windows Defender防火墙弹出网络访问询问，建议在专用网络场景下勾选允许通信，确保核心监听本地回环与后续按需测试能够顺利工作；若在公共Wi-Fi下可暂缓勾选公用网络入站放行。',
      ],
    },
    {
      id: 'practical-example',
      heading: '实际操作示例：PowerShell核验哈希并检查目录结构',
      paragraphs: [
        '下面以把安装包下载到个人Downloads目录、准备部署至D盘独立工具目录为例，演示如何用自带命令行核对文件完整性、检查运行时版本并确认核心组件就位。注意示例中的压缩包文件名与哈希串仅为格式演示，实际执行时请替换为当前Releases页面展示的真实值。',
      ],
      codeBlock: `# 1. 进入下载目录并计算安装包 SHA-256 校验值
cd $env:USERPROFILE\\Downloads
Get-FileHash .\\v2rayN-windows-64-SelfContained.zip -Algorithm SHA256

# 2. 若使用框架依赖包，可查看系统已安装的 .NET 桌面运行时
dotnet --list-runtimes

# 3. 创建无特殊字符的独立目录并解压
New-Item -ItemType Directory -Force -Path "D:\\Apps\\v2rayN" | Out-Null
Expand-Archive -Path ".\\v2rayN-windows-64-SelfContained.zip" -DestinationPath "D:\\Apps\\v2rayN" -Force

# 4. 核对关键子目录是否完整未被杀软静默删除
Get-ChildItem -Path "D:\\Apps\\v2rayN" -Depth 2 | Select-Object FullName, Length`,
    },
    {
      id: 'config-layout',
      heading: '配置说明：解压目录各文件夹职责与初始设置',
      paragraphs: [
        '理解v2rayN的便携式目录结构，能让你在后续升级、备份和排错时一目了然。它不会把节点数据和规则散落到复杂的注册表键里，绝大多数运行资产都集中在主程序所在的同级文件夹下。',
        '首次进入主界面后，即使尚未导入任何节点，也建议顺手核对三项基础设定：打开参数设置中的核心基础设置，记下当前的本地SOCKS端口与混合HTTP端口（避免与开发工具或数据库冲突）；确认界面语言与字体显示清晰；若仅用于日常浏览器上网，暂不必勾选“以管理员权限运行”或开机自启，待整条链路验证稳定后再按需开启。',
      ],
      table: {
        headers: ['目录或文件', '核心用途说明', '日常维护建议'],
        rows: [
          ['guiConfigs\\', '存放应用偏好 guiNConfig.json 与 SQLite 数据库 guiNDB.db', '定期离线备份，切忌公开分享'],
          ['bin\\xray\\ 与 bin\\sing_box\\', '存放双核心二进制文件及 GeoSite、GeoIP 规则库', '更新后若报错优先查此处是否缺文件'],
          ['binConfigs\\', '按当前活动节点动态生成的核心临时 JSON 配置文件', '排查握手与路由错误时可只读检查'],
          ['guiLogs\\', '按日期滚动的客户端运行与核心错误日志', '磁盘长期运行后可定期清理过期日志'],
        ],
      },
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：双击无反应、闪退与安全软件误杀',
      paragraphs: [
        '部署阶段的绝大多数问题集中在依赖缺失、权限拦截和误报隔离三个方面。切忌一看到报错就反复从不明网页重新下载旧版本，按以下现象逐条定位通常两分钟内即可恢复。',
      ],
      list: [
        '双击主程序毫无反应或提示缺少Hostfxr/Desktop Runtime：说明误选了非SelfContained标准包且本机未装匹配主版本的.NET桌面运行时，补装微软官方运行时或改下自带运行时包即可。',
        '主界面能打开但bin目录下核心文件莫名消失：开源代理核心多无商业数字签名，极易触发Windows Defender或第三方杀软的启发式拦截。进入安全中心“病毒和威胁防护-保护历史记录”，核对刚才校验一致的官方文件后恢复并仅针对该目录添加受控排除项。',
        '提示无法写入数据库或保存设置失败：常见于直接把文件夹放进了 C:\\Program Files 或只读网络驱动器。彻底退出程序后将整目录移动到用户盘普通路径，避免强行靠管理员运行掩盖权限设计错误。',
        '打开软件后发现界面缩放模糊或文字截断：在多屏高DPI显示器切换环境下，可在主程序右键属性的“兼容性-更改高DPI设置”中调整替代高DPI缩放行为后重新启动。',
      ],
    },
    {
      id: 'security-notes',
      heading: '安全注意事项：零关闭实时防护与端口边界原则',
      paragraphs: [
        '在排查杀毒软件误报时，网上部分教程会直接劝用户关闭整机实时防护甚至卸载安全中心，这种做法风险极大。一旦实时防护被永久关停，浏览网页或解压其他工具时的真实木马也将畅通无阻。稳妥的做法永远是：先通过SHA-256核实压缩包来自官方GitHub仓库，再只把明确的v2rayN目录加入病毒防护排除列表，同时保持防火墙和实时防护处于正常开启状态。',
        '此外，刚初始化完客户端时不要急于开启“允许来自局域网的连接”。在宿舍、咖啡馆或公司共享Wi-Fi环境下，开放局域网监听端口会让同网段设备轻易探测并蹭用你的本地出口。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '一次干净可靠的v2rayN环境初始化，核心在于“源头官方化、运行自包含、路径可读写、校验可追溯”。只要按步骤完成仓库核对、哈希验证、独立目录解压与核心完整性确认，后续无论是添加订阅、调试VLESS Reality参数还是切换双核心，都能在一个低干扰且便于回滚的工作台上顺畅推进。下一步即可进入服务器节点导入与订阅分组管理环节，搭建清晰的日常节点池。',
      ],
    },
  ],
  faq: [
    {
      q: 'v2rayN放在D盘桌面还是C盘文档文件夹更好？',
      a: '更建议放在D盘根目录下单独建立的工具文件夹（例如 D:\\Apps\\v2rayN），尽量避开桌面和我的文档。原因在于很多Windows电脑默认开启了OneDrive同步桌面与文档目录，软件频繁写入SQLite数据库、临时配置和日志很容易引发文件锁定冲突，甚至把含有节点鉴权信息的数据库文件误传至云端。',
    },
    {
      q: '安装新版v2rayN需要提前把旧版Windows的.NET Framework 4.8卸掉吗？',
      a: '完全不需要卸载系统自带的.NET Framework 4.8。现代桌面运行时（如.NET 8）与传统的.NET Framework 4.x属于两套并行共存的组件，互不覆盖也不冲突，系统上的许多老牌财务或办公工具仍然依赖4.8正常运行。如果不想研究本机究竟装了哪几个版本，直接选用官方标注SelfContained的自带运行时包最省事。',
    },
    {
      q: '为什么解压后电脑提示未验证开发者或Windows保护了你的电脑？',
      a: '这是Windows SmartScreen对未购买高价商业代码签名证书的开源软件给出的常规提醒，并不等同于文件本身包含恶意代码。遇到该弹窗时务必先核对下载来源确为github.com/2dust/v2rayN且SHA-256校验值一致，确认无误后再点击更多信息中的仍要运行；若来源存疑或来自陌生网盘，应立即删除文件。',
    },
    {
      q: '一个Windows电脑里可以同时保留两份不同目录的v2rayN吗？',
      a: '磁盘上可以并存两份目录作为备份或新旧版本对比环境，但不要同时启动两份运行实例。因为两份程序默认会争夺相同的本地SOCKS和HTTP监听端口，同时修改Windows系统代理设置也会彼此覆盖造成异常断网。若确需临时测试新版，应先完全退出旧实例并清除系统代理后再启动新目录中的程序。',
    },
  ],
  relatedLinks: [
    { label: '返回 v2rayN 详情页', path: '/clients/v2rayn/' },
    { label: '下一篇：节点添加与订阅管理', path: '/clients/v2rayn/servers-and-subscriptions/' },
    { label: '核心更新与运行异常排查', path: '/clients/v2rayn/core-updates-and-runtime-fixes/' },
    { label: '配置备份与版本迁移', path: '/clients/v2rayn/backup-and-version-migration/' },
    { label: 'Windows 客户端总览', path: '/clients/windows/' },
    { label: '全部客户端教程中心', path: '/clients/' },
  ],
};
