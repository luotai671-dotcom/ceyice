export default {
  code: 'CY-CT-HDD4',
  clientId: 'hiddify',
  seriesOrder: 4,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/hiddify/',
  activeNavPath: '/clients/',
  url: '/clients/hiddify/tun-service-and-dns-settings/',
  category: 'Hiddify',
  badge: 'TUN与DNS',
  verifiedAt: '2026-12-26',
  title: 'Hiddify TUN 虚拟网卡与 DNS 设置指南：服务模式选择、严格路由与 Fake DNS 排查',
  seoTitle: 'Hiddify TUN 虚拟网卡与 DNS 设置指南｜服务模式与 Fake DNS 排查｜机场测一测',
  metaDescription: '全面拆解 Hiddify 的系统代理、VPN 虚拟网卡与仅代理服务模式，讲解 Windows/macOS 下 Strict Route 与 TUN 堆栈选择，以及远程 DNS、直连解析与 Fake DNS 冲突排查。',
  summary: '面向需要接管终端命令、开发容器或彻底解决域名解析异常的用户，详析 Hiddify 三大服务模式边界、Windows 与 macOS 虚拟网卡提权机制、严格路由副作用，以及远程 DNS、直连解析与 Fake DNS 三者协同逻辑。',
  geoSnapshot: {
    whatIsIt: '阐明 Hiddify 不同流量接管模式（系统代理、TUN、Proxy Only）及 DNS 解析分工的工程配置指南。',
    publicFacts: '桌面端支持系统代理、VPN（TUN）与仅本地代理三种常见模式，Windows 开启 TUN 需管理员权限，macOS 基于 utun 接口；DNS 分区拆分为远程 DNS、直连解析与 Fake DNS。',
    checkFocus: '核对终端或游戏是否真正进入代理链路；排查 Fake DNS 对公司内网域名与路由器后台的影响；留意 Strict Route 对局域网共享设备的限制。',
    basis: '依据 Hiddify 官方关于 Service Mode、TUN Implementation、Strict Route 与 DNS 架构文档整理。',
    unknowns: '企业级安全软件、虚拟化交换机（如 Hyper-V/WSL2/Docker）及第三方 VPN 会动态修改系统路由表，实际兼容性需按单机网络拓扑验证。',
  },
  sections: [
    {
      id: 'tun-prep',
      heading: '使用前准备：搞懂为何浏览器能上而终端不行',
      paragraphs: [
        '很多开发者或办公用户经常遇到一个令人抓狂的怪现象：明明 Hiddify 已经连上，Chrome 打开海外网页飞快，但命令行里执行 git clone、pip install 或某个桌面客户端却一直提示连接超时。根本原因并不是节点坏了，而是你当前使用的服务模式仅修改了操作系统代理设置，浏览器会乖乖听话，而命令行工具、虚拟机和不少原生游戏压根不会主动读取系统代理变量。',
        '在准备切换至更深层的 VPN（TUN）接管模式或修改 DNS 策略之前，请先做好三项核查：第一，确认你拥有当前电脑的管理员权限（Windows 下需要提权创建虚拟网卡，macOS 下需要密码或触控 ID 确认）；第二，记录公司内网私有域名、NAS 或本地路由器管理地址，方便后续验证是否会被虚拟 DNS 或严格路由误伤；第三，先在常规系统代理下验证当前节点本身是连通的，确保不要把节点故障误诊为虚拟网卡故障。',
      ],
      list: [
        '先在系统代理模式下确认目标机场节点可用且延迟正常。',
        '关闭正在同时运行的另一款 VPN 或代理软件的虚拟网卡功能，避免抢占默认路由。',
        '记录下日常需要直连访问的局域网设备（如公司测试机、打印机或路由器后台）。',
        'Windows 用户提前确认系统未禁用虚拟网卡驱动或被严苛的终端安全策略拦截。',
      ],
    },
    {
      id: 'service-modes',
      heading: '适用环境：三大服务模式与平台权限差异',
      paragraphs: [
        'Hiddify 在不同操作系统上提供的服务模式（Service Mode）决定了它把系统网络流量接管到什么深度。选对了模式，既省事又少冲突；选错了模式，哪怕订阅再贵也会天天折腾断网。下表横向梳理了主要服务模式的差异与推荐环境。',
      ],
      table: {
        headers: ['服务模式', '接管机制与覆盖范围', '主要适用平台与场景', '潜在副作用与权限要求'],
        rows: [
          ['System Proxy（系统代理）', '修改 OS HTTP/SOCKS 代理项，覆盖浏览器与合规桌面软件', 'Windows/macOS/Linux 日常办公浏览', '权限要求最低，但终端命令与部分游戏会绕开'],
          ['VPN Mode（TUN 虚拟网卡）', '建立虚拟网卡（tun/utun），拦截全机 TCP 与 UDP 流量', '需要接管终端、Docker、游戏及 Android 全机', '桌面端需管理员提权，易与企业 VPN 或 WSL2 路由重叠'],
          ['Proxy Only（仅本地代理）', '不改动系统设置，仅监听本机 SOCKS5/HTTP 端口', '多工具共存、单独给某个软件或脚本挂代理', '需手动配置客户端端口，未配置的软件全部直连'],
          ['Router（路由器/共享模式）', '在支持的 Linux 网关环境内向局域网转发流量', '进阶家庭局域网共享与 Linux 网关', '需留意防火墙规则与局域网内设备 DNS 回环'],
        ],
      },
    },
    {
      id: 'config-steps',
      heading: '详细操作步骤：切换 TUN 模式并理顺 DNS 分工',
      paragraphs: [
        '如果你想让电脑上的全部开发工具和常规应用都能顺畅分流，同时把 DNS 泄漏与内网冲突降到最低，建议按照以下四步稳妥切换。',
      ],
      subsections: [
        {
          id: 'step-service-switch',
          heading: '步骤一：在桌面端安全切换至 VPN 模式',
          paragraphs: [
            '先在主界面断开现有连接，随后进入配置选项（Config Options）找到服务模式栏位，从 System Proxy 切换为 VPN。保存后留意系统是否弹出权限请求：在 Windows 上建议先以管理员身份重新打开 Hiddify（避免反复失败或无权限写路由表），再点击主屏大圆钮建立连接；在 macOS 上系统会通过认证框允许创建 utun 虚拟接口。连接成功后可在系统网络接口列表里观察到新增的虚拟网卡状态。',
          ],
        },
        {
          id: 'step-tun-stack',
          heading: '步骤二：按系统表现选择 TUN 堆栈与 Strict Route',
          paragraphs: [
            'Hiddify 底层允许在多种虚拟网卡协议栈实现之间切换（常见如偏重内核转发效率的 system，以及纯用户态处理兼容更强的 gvisor）。默认设置正常时无需改动；若你发现开启 TUN 后 Windows 上出现连接无流量、高延迟或与特定安全防火墙打架，可以尝试把堆栈从 system 切换到 gvisor 重连测试。至于 Strict Route（严格路由）开关，它的作用是把路由规则收得更紧，防止流量意外泄漏到物理网卡外面，但若你经常访问同局域网里的打印机、投屏电视或公司内网资源，盲目开启有时会误拦局域网回包，应按实际连通情况开关。',
          ],
        },
        {
          id: 'step-dns-split',
          heading: '步骤三：理解并设置 DNS 的三项关键分工',
          paragraphs: [
            '打开设置里的 DNS 分区，你会看到核心角色被明确拆分为三块：第一是远程 DNS（Remote DNS），专门用于通过代理隧道解析海外目标域名，常见默认值为 tcp://8.8.8.8 或 1.1.1.1，防止本地运营商返回污染结果；第二是直连解析（Outbound Server Resolver），它不经过代理，负责解析机场服务器入口域名以及走直连规则的站点地址，避免出现代理还没连上却想通过代理去查自己入口 IP 的死循环；第三是 Fake DNS，启用后客户端会先立刻塞给应用一个占位假 IP，把真正的域名解析交给远端节点完成，既加快首包响应又减少本地解析暴露。',
          ],
        },
      ],
    },
    {
      id: 'example-dev-wsl',
      heading: '实际操作示例：开发者内网域名与终端代理协同排查',
      paragraphs: [
        '来看一个非常典型的工程场景：后端开发者陈工在 Windows 11 上同时使用浏览器查阅海外文档、在终端拉取 GitHub 代码，还要访问公司内网的私有测试系统（如 api.corp.internal）。最初他停留在系统代理模式，浏览器一切顺畅，但 Git 命令行始终超时。他于是切到 VPN（TUN）模式并以管理员身份启动 Hiddify，终端命令立刻通畅了。',
        '紧接着新的小插曲来了：公司内网域名 api.corp.internal 突然打不开了，命令行解析结果返回了一个奇怪的私有段假地址（如 198.18.x.x）。陈工很快反应过来这是 Fake DNS 拦截了未明确列入直连名单的私有域名。他没有慌张重装软件，而是做了两步验证：先关闭 Fake DNS 后重连测试，公司内网域名立刻恢复正常解析；同时为了平时不需要整机接管的时候也能用终端拉代码，他顺手记下了 Hiddify 的本地混合监听端口（可在设置或 Proxy Only 模式下核对），在临时排查脚本里直接指定 HTTP_PROXY 环境变量，彻底分清了哪类流量走隧道、哪类流量留给内网。',
      ],
      codeBlock: '# 临时在单个终端会话内配合本地代理端口测试（端口号以 Hiddify 设置内实际显示为准）\n# Windows PowerShell 示例\n$env:HTTP_PROXY="http://127.0.0.1:12334"\n$env:HTTPS_PROXY="http://127.0.0.1:12334"\ncurl.exe -I https://example.com\n\n# 测试结束后清除当前会话变量\nRemove-Item Env:HTTP_PROXY, Env:HTTPS_PROXY\n\n# macOS / Linux Bash 或 Zsh 示例\nexport https_proxy=http://127.0.0.1:12334 http_proxy=http://127.0.0.1:12334\ncurl -I https://example.com',
    },
    {
      id: 'config-notes',
      heading: '配置说明：Fake DNS 取舍与 DNS 防泄漏验证',
      paragraphs: [
        '很多教程把 Fake DNS 吹成必开神器，也有人因为一次内网断连把它永久拉黑，其实二者各有适用边界。对于没有复杂公司内网、主要用电脑浏览器与流媒体的家庭用户来说，Fake DNS 不仅能省掉一次本地等待远程解析的往返时间，还能在很大程度上避免本机直接对外发出敏感域名的明文 DNS 查询。',
        '但如果你同时开着虚拟机、软路由旁路调试、局域网 Samba 文件共享或依赖真实 IP 校验的内网客户端，关闭 Fake DNS 改用稳妥的远程加密/TCP DNS 配合直连解析，往往兼容性更好、报错也更容易看懂。调整完 DNS 策略后，可以访问主流公开 DNS 泄漏检测页面做个简单验证：正常情况下，检测结果应当只显现海外公共解析服务器或节点所在地区，而不应大面积暴露你本地宽带运营商的解析 IP。',
      ],
      list: [
        '不要把 Remote DNS 与直连解析（Outbound Server Resolver）随便填成同一个不可达地址，否则可能瞬间导致全部网站失联。',
        '如果本地网络屏蔽了普通明文 53 端口 UDP 查询，优先为远程 DNS 保留 TCP 或加密查询协议。',
        'macOS 升级大版本后如果发现开启 TUN 但域名解析异常，检查系统网络设置里的自定义 DNS 是否与虚拟网卡冲突。',
        '使用笔记本从公司 Wi-Fi 切换回手机热点时，如果遇到旧解析缓存作怪，断开重连一次 Hiddify 通常即可刷新状态。',
      ],
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：虚拟网卡启动失败与局域网失联',
      paragraphs: [
        '切换服务模式与 DNS 后若出现明显异常，可以直接对照下表症状进行精准回退，不必盲目重装系统或反复删改订阅。',
      ],
      table: {
        headers: ['异常现象', '常见根因', '推荐处理顺序'],
        rows: [
          ['Windows 点击 VPN 模式报错或瞬间断开', '缺少管理员权限，或系统堆栈与杀软/防火墙冲突', '彻底退出后右键以管理员身份运行；若仍报错将 TUN 堆栈切换为 gvisor 测试'],
          ['开启 TUN 后公司内网域名解析成 198.18 网段', 'Fake DNS 接管了未列入直连的私有内网后缀', '暂时关闭 Fake DNS 或在路由设置里为内网后缀及企业 DNS 补齐直连规则'],
          ['开启 VPN 后局域网 NAS 或无线打印机连不上', 'Strict Route 严格路由收紧了局域网访问', '关闭 Strict Route 选项并确认已勾选允许或绕过局域网私有网段'],
          ['断开软件后 WSL2 或容器突然无法联网', '虚拟网卡异常退出留下陈旧路由表或系统代理残留', '重新打开 Hiddify 切回系统代理再正常断开，必要时重启网卡或系统网络服务'],
          ['代理已连接但所有海外网页均提示无法解析域名', 'Remote DNS 地址不可达或本地直连解析无法解析节点域名', '将远程与直连 DNS 恢复为客户端默认可靠值，断开后重新发起连接校验'],
        ],
      },
    },
    {
      id: 'security-notes',
      heading: '安全注意事项：本地监听端口与公用网络暴露风险',
      paragraphs: [
        '无论你使用的是系统代理、VPN 还是 Proxy Only 仅代理模式，都要多留一个心眼查看本地监听地址设定。如果软件提供允许局域网接入（LAN Sharing）开关，在家用信任的路由器环境下临时让平板或电视借用代理很方便，但一旦你把笔记本带到咖啡厅、机场或酒店公共 Wi-Fi 下，继续开放局域网代理监听就等于允许陌生设备白嫖你的流量甚至探测你的本机端口。',
        '同样重要的是退出习惯：桌面端升级或准备长期停用前，请先手动关闭连接并退出托盘进程，不要直接任务管理器强杀，这样操作系统代理参数与虚拟路由表才能得到干净还原。',
      ],
    },
    {
      id: 'summary',
      heading: '总结：按需求分级选择接管深度',
      paragraphs: [
        '总结起来，Hiddify 的三大服务模式并非谁淘汰谁的关系，而是面向不同洁净度需求的分级工具：普通网页办公用系统代理省心低冲突；终端命令与游戏需要全流量覆盖再提权开 VPN（TUN）；多软件并存或单脚本调试则用仅本地代理精准隔离。配合厘清远程 DNS、直连解析与 Fake DNS 的分工，内网与外网就能长期和平共处。',
        '下一篇教程作为本系列的收官篇，将带来一套完整的五层故障日志诊断法，并讲透配置导出备份、安全跨机迁移与版本升级回退流程，让你遇到突发断连时能够自己看懂日志快速恢复。',
      ],
    },
  ],
  faq: [
    {
      q: 'Hiddify 里的 Proxy Only（仅代理）模式适合什么时候用？',
      a: '它最适合桌面环境里同时运行多款软件、且你只希望某一个浏览器配置或某段开发脚本走代理的场景。因为 Proxy Only 不会去修改操作系统全局代理注册表，也不会新建虚拟网卡，所以零侵入性、绝不会影响公司内网 VPN 或本地游戏，只需要把目标软件手动指向 Hiddify 显示的本地监听端口即可。',
    },
    {
      q: '开启 Strict Route 严格路由会不会让我的电脑访问不了家里 NAS 或路由器？',
      a: '在某些网络环境下确实可能触发副作用。Strict Route 的初衷是尽量防止流量绕过虚拟网卡泄漏，但如果局域网私有网段绕过策略配合不当，访问 192.168 段设备或无线投屏就可能变慢或断开。遇到这类情况只需先关掉 Strict Route 并核验是否允许绕过局域网地址即可快速恢复。',
    },
    {
      q: '如果我看不懂 Fake DNS 和普通远程 DNS，默认怎么留最稳妥？',
      a: '纯家庭上网、刷网页和日常办公场景可以先保持客户端默认设置不动，通常开箱就能正常分流。如果一旦发现公司私有内网地址、本地开发域名（如 .local 或 .internal）或路由器后台突然打不开，再优先尝试关闭 Fake DNS 观察是否恢复；千万不要盲目把远程 DNS 改成来历不明的冷门公共 IP。',
    },
    {
      q: 'Windows 上 TUN 模式下选 system 堆栈和 gvisor 堆栈有什么直观差别？',
      a: 'system 堆栈尽量交由操作系统原生协议栈处理数据包，理论开销更小、吞吐上限往往更直观，但容易受到本机安全软件、Hyper-V 或特殊防火墙策略干扰；gvisor 在用户态独自处理协议栈，兼容性与隔离度更稳健，当 system 堆栈无法建链或老是丢包时，切到 gvisor 往往能立刻恢复可用。',
    },
  ],
  relatedLinks: [
    { label: '返回 Hiddify 详情页', path: '/clients/hiddify/' },
    { label: '上一篇：分流模式与分片调优', path: '/clients/hiddify/routing-modes-and-fragment-tuning/' },
    { label: '下一篇：故障日志诊断与备份迁移', path: '/clients/hiddify/connection-diagnostics-and-backup/' },
    { label: 'Linux 客户端教程', path: '/clients/linux/' },
    { label: 'Windows 客户端教程', path: '/clients/windows/' },
    { label: 'macOS 客户端教程', path: '/clients/macos/' },
  ],
};
