export default {
  code: 'CY-CT-CVR4',
  clientId: 'clash-verge-rev',
  seriesOrder: 4,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/clash-verge-rev/',
  activeNavPath: '/clients/',
  url: '/clients/clash-verge-rev/tun-mode-and-permissions/',
  category: 'Clash Verge Rev',
  badge: 'TUN接管',
  verifiedAt: '2026-12-26',
  title: 'Clash Verge Rev TUN模式配置与权限排查',
  seoTitle: 'Clash Verge Rev TUN模式配置与权限排查｜机场测一测',
  metaDescription: '全面解析 Clash Verge Rev 中系统代理与 TUN 虚拟网卡的本质差异、Service 服务模式安装与权限机制、stack 堆栈选择，以及解决 TUN 无法启动、多网卡冲突和 WSL2 路由异常。',
  summary: '从操作系统路由表与虚拟网卡原理出发，分平台讲解 Clash Verge Service 特权服务安装、TUN 启动失败排查、gVisor 与 Mixed 堆栈取舍，以及与企业 VPN、容器网桥共存的实战方案。',
  geoSnapshot: {
    whatIsIt: '深入讲解如何在 Clash Verge Rev 中通过 Service 服务模式安全启用 TUN 虚拟网卡并排查各类权限与路由冲突的教程。',
    publicFacts: 'Clash Verge Rev 依赖后台守护服务 clash-verge-service 以特权身份拉起 verge-mihomo 创建 TUN 虚拟网卡，Windows 下需注意默认安装路径及安全软件放行。',
    checkFocus: '核验 Service 状态灯是否绿灯运行、区分 System/gVisor/Mixed 三种协议栈特点，并警惕与企业内网 VPN 或虚拟机默认路由相互抢占。',
    basis: '依据 clashverge.dev 服务模式说明、Windows WinTun 机制以及 macOS 与 Linux 网络接口权限规则整理。',
    unknowns: '企业域控终端、EDR 安全审计软件或复杂多网卡工作站策略可能限制虚拟网卡驱动加载，遇硬策略阻止时不应尝试绕过组织安全管控。',
  },
  sections: [
    {
      id: 'tun-prep',
      heading: '使用前准备：何时才真正需要开启 TUN 模式',
      paragraphs: [
        '系统代理与 TUN 模式并不是谁取代谁的上下级关系，而是适用于不同软件边界的互补方案。浏览器、常见桌面办公工具和手动配好代理变量的编辑器，只需要开启系统代理就可以顺畅按规则分流，这种方式零驱动侵入、不改动操作系统底层路由表，日常能耗和冲突概率都最低。',
        '只有当你发现某些程序彻底忽略系统代理设置时，才需要请出 TUN 虚拟网卡。典型对象包括未设置 HTTP 代理变量的命令行工具（如 git、curl、docker 客户端、包管理器）、某些不走系统代理的桌面端聊天或游戏程序，以及需要代理 UDP 流量的语音和 QUIC 应用。在准备开启前，先确认本机没有同时运行另一个开启了全局接管的商业 VPN 或同类代理软件的 TUN 模式。',
      ],
      list: [
        '确认当前账户拥有管理员（Windows）或输入 sudo 密码授权（macOS 与 Linux）的权限，用于完成一次性的服务注册。',
        '在启用虚拟网卡之前，先用系统代理模式测试当前订阅节点与规则能够正常连通，避免把节点故障误判为 TUN 故障。',
        '如电脑连接了公司内网 VPN、远程办公 SSL 通道或运行着 Docker 与 WSL2 虚拟机，提前记下内网网段以便配置绕过排除。',
      ],
    },
    {
      id: 'tun-env',
      heading: '适用环境与三类网络协议栈选型',
      paragraphs: [
        '开启 TUN 后，mihomo 内核会在系统里创建一块虚拟网络接口，并修改默认路由表把需要处理的 TCP、UDP 数据包牵引过来，由用户态或混合协议栈重组转发。理解三种常见 stack 堆栈的差异，能帮你在性能和兼容性之间做出稳妥抉择。',
      ],
      table: {
        headers: ['TUN 堆栈类型（stack）', '数据包处理机制', '性能与兼容性特点', '推荐适用场景'],
        rows: [
          ['mixed（混合栈）', 'TCP 交由系统栈，UDP 交由 gVisor 处理', '兼顾较低开销与较好的 UDP 转发稳定性', '多数 Windows 与 macOS 桌面用户的默认推荐'],
          ['gvisor（用户态栈）', 'TCP 与 UDP 全部由用户态协议栈处理', '对宿主防火墙与奇怪网卡环境的兼容性最佳', 'mixed 下偶发断流、容器或复杂多网卡冲突时备选'],
          ['system（系统栈）', '直接复用操作系统内核 TCP/IP 协议栈', '理论上吞吐效率较高，但受系统防火墙影响大', 'Linux 桌面或无杀软干扰的干净开发环境'],
        ],
      },
    },
    {
      id: 'tun-steps',
      heading: '详细操作步骤：安装 Service 服务并启停 TUN',
      paragraphs: [
        '很多新手点下 TUN 开关后直接收到权限不足或核心退出提示，根源就在于跳过了系统服务注册环节。在 Clash Verge Rev 里，先让 Service 服务进入绿灯运行态，再开启 TUN 开关，整个过程才会丝滑且不必每次重启都反复弹提权确认框。',
      ],
      subsections: [
        {
          id: 'tun-step-service',
          heading: '第一步：安装并核验 Clash Verge Service 状态',
          paragraphs: [
            '打开客户端左侧的设置菜单，找到系统设置或服务模式板块。点击安装服务旁的按钮，此时 Windows 会弹出 UAC 管理员确认框，macOS 与 Linux 则会要求输入系统登录密码以授予特权守护进程安装许可。安装完成后，观察服务状态图标是否变为已安装且正在运行的绿色指示灯。',
            '在较新版本的 Clash Verge Rev 中，如果 Windows 端提示安全检查未通过或拒绝安装，首要核查软件是否安装在了默认的系统 Program Files 路径下，以及目录内是否被手动混入了不明替换文件。如曾跨多个旧版本覆盖升级，建议先点击卸载旧服务，重启客户端后再重新安装新版服务以保持组件版本一致。',
          ],
        },
        {
          id: 'tun-step-enable',
          heading: '第二步：检查虚拟网卡参数并开启 TUN 开关',
          paragraphs: [
            '服务处于运行状态后，点开 TUN 模式旁边的设置齿轮，确认自动路由（auto-route）与自动检测出口网卡（auto-detect-interface）处于启用状态，堆栈类型一般保持在 mixed 或 gvisor 即可；对于存在双网卡（如同时连着有线内网与无线 Wi-Fi）的台式机，建议留意是否发生默认出口选错，必要时在扩展配置中显式指定物理网卡名 interface-name。',
            '回到首页或设置主开关，打开虚拟网卡模式（TUN）。等待一两秒后观察客户端连接面板和操作系统网络适配器列表，应当能看到一张名为 Meta 或 Clash 相关的虚拟网卡已经生成并正常收发流量。',
          ],
        },
        {
          id: 'tun-step-verify',
          heading: '第三步：验证终端与非代理感知应用已受接管',
          paragraphs: [
            '无需在终端手动设置 http_proxy 环境变量，直接打开一个新的命令行窗口访问海外公共检测接口，若能正常返回节点出口信息且 Clash Verge Rev 的连接面板里出现对应的终端进程记录（例如 curl 或 git），即说明 TUN 已经成功接管了全系统层级流量。日常若需临时切回直连排查，先关闭 TUN 开关即可，不必卸载已装好的后台服务。',
          ],
        },
      ],
    },
    {
      id: 'tun-example',
      heading: '实际操作示例：为企业内网与 WSL2 配置 TUN 排除网段',
      paragraphs: [
        '在开发机上开启 TUN 模式最常见的副作用，是连不上公司内部数据库、本地 NAS 后台或者导致 Windows 下的 WSL2 虚拟机无法与宿主机正常通信。通过给 Merge 扩展配置补充一段结构清晰的 tun 参数，可以把常用私有网段和系统回环安全排除在虚拟网卡接管之外，同时固定使用兼容性极佳的 mixed 堆栈。',
      ],
      codeBlock: `# 在 Merge 扩展配置中微调 TUN 参数示例（字段需按实际内核版本核对）
tun:
  enable: true
  stack: mixed
  auto-route: true
  strict-route: false
  auto-detect-interface: true
  dns-hijack:
    - any:53
    - tcp://any:53
  route-exclude-address:
    - 10.0.0.0/8
    - 172.16.0.0/12
    - 192.168.0.0/16
    - 100.64.0.0/10

# 可选：若本机有多张物理网卡且自动选路出错，可显式指定上网网卡名
# interface-name: "以太网" # 或 macOS 下的 "en0"`,
      list: [
        'strict-route 设为 false 在日常桌面环境更稳妥，设为 true 虽然能进一步收紧泄漏，但也更容易在 Windows 上阻断局部局域网共享与虚拟机互通。',
        'route-exclude-address 中的 100.64.0.0/10 段通常用于保留 Tailscale 等虚拟组网软件的私网通道，避免两条虚拟隧道互相死循环打架。',
        '修改并保存该扩展配置后，记得在订阅页重新激活一次使内核重新应用路由表项，再打开命令行验证内网 IP 是否已恢复直连。',
      ],
    },
    {
      id: 'tun-config-explain',
      heading: '权限边界与服务日志排查路径说明',
      paragraphs: [
        '需要明确一点：安装 Clash Verge Service 之后，即使主界面退出，后台守护服务通常也只处于待命状态，负责在软件启动时按 IPC 通信指令拉起内核。当 TUN 按钮一拨就自动弹回关闭、或者弹出无法绑定网卡的错误提示时，普通的界面日志往往信息有限，真正的原因记录在服务日志目录中。',
      ],
      list: [
        '打开软件设置并点击打开配置目录，进入 service-logs 文件夹按修改时间排序阅读最新的日志文件，重点关注 permission denied、wintun、interface 或 bind 报错。',
        'Windows 用户可以按 Win+R 输入 services.msc 检查 Clash Verge Service 是否处于正在运行状态，启动类型是否被第三方优化软件错误改为了禁用。',
        'macOS 在升级系统大版本后，偶尔会重置辅助工具授权或旧网络扩展缓存，此时在设置中卸载一次服务再重新安装并授权通常即可恢复。',
        'Linux 环境下若使用 AppImage 未装服务直接开 TUN，通常会因缺少 CAP_NET_ADMIN 能力失败；安装官方 deb/rpm 配合服务注册是最省心的长期方案。',
      ],
    },
    {
      id: 'tun-troubleshooting',
      heading: '常见 TUN 模式无法启动与断网故障解决',
      paragraphs: [
        '在真实桌面运维场景里，TUN 异常大致集中在安全软件误杀、多网卡选路死循环以及与 WSL2 或商业 VPN 抢占默认路由这几类问题上。',
      ],
      table: {
        headers: ['具体故障现象', '常见诱发原因', '一步到位的排查与修复动作'],
        rows: [
          ['开启 TUN 后开关秒弹回或报错', '未安装服务、服务异常停止或杀软拦截了 WinTun 组件', '重装服务确认绿灯，检查 Windows 安全中心隔离记录并核对安装路径'],
          ['TUN 已亮起但整机完全断网', '存在多张网卡，auto-detect-interface 误选了虚拟机网卡', '先关 TUN 恢复网络，用路由命令确认物理上网网卡名并在配置中显式指定'],
          ['开启后浏览器正常但内网 VPN 断开', '虚拟网卡劫持了企业 VPN 网关路由或私有 DNS 请求', '将公司内网 IP 段写入 route-exclude-address 并核对 fake-ip-filter'],
          ['WSL2 内无法访问外网或连不上宿主机', 'Windows 防火墙阻断了跨虚拟交换机转发或严格路由生效', '保持 strict-route 为 false，或排查 WSL2 的 mirrored 网络模式配置'],
          ['卸载客户端时提示文件被占用', '未先停止后台服务与卸载 TUN 驱动进程', '在软件设置里先关闭 TUN、卸载服务，彻底退出软件后再执行系统卸载'],
        ],
      },
    },
    {
      id: 'tun-security',
      heading: '启用特权服务与 TUN 后的安全注意事项',
      paragraphs: [
        '由于后台服务拥有操作系统级网络管理与创建虚拟接口的高权限，安装与使用时必须格外审慎。永远不要从网盘或第三方论坛获取所谓免服务破解版或来历不明的替代服务二进制文件，因为一旦特权守护进程被篡改，它理论上可以以系统最高权限执行任意代码。',
        '在公司统一配发的办公电脑上，若 IT 部门通过域控策略或终端安全软件明确禁用了未授权虚拟网卡驱动加载，应当尊重组织合规要求并停止强行绕过，仅在个人可控设备上使用。日常同时开着系统代理与 TUN 一般并不会带来额外提速，反而可能在排查故障时混淆流量入口，建议在使用 TUN 期间关闭系统代理开关，保持一条清晰的接管链路。',
      ],
    },
    {
      id: 'tun-summary',
      heading: '总结',
      paragraphs: [
        'TUN 模式是让 Clash Verge Rev 真正接管命令行、游戏与非代理感知桌面的利器，但其前提是规范地安装好官方 Clash Verge Service 并理顺本地路由边界。日常网页办公优先轻便的系统代理，确有全系统接管需要再切至 TUN 并选用 mixed 或 gvisor 堆栈；搭配私有网段排除名单，就能在 WSL2、企业内网与跨境工具之间实现和平共处。若启用 TUN 后出现域名打不开但 IP 能通的怪象，请紧接着阅读下一篇 DNS 设置与解析故障处理指南。',
      ],
    },
  ],
  faq: [
    {
      q: '开启 TUN 模式的同时需要一起打开系统代理开关吗？',
      a: '通常不需要。TUN 已经在操作系统网络层接管了绝大多数 TCP 与 UDP 流量，再叠加开启系统代理反而可能让支持系统代理的浏览器多绕一层本地 HTTP 监听，排障时也难以分辨连接来源。只有极少数特殊环境（例如特定企业软件只认代理变量但被排出了虚拟网卡网段）才考虑按需并存。',
    },
    {
      q: 'Windows 升级 Clash Verge Rev 后原来的 Service 服务显示异常或连接拒绝怎么办？',
      a: '大版本更新有时会同步改动主界面与后台守护服务之间的通信协议或校验机制，旧版常驻服务未能及时替换就会触发报错。解决办法很简单：先关闭 TUN，进入设置页面点击卸载服务并稍等几秒，然后重新点击安装服务完成提权注册，确认指示灯恢复绿色后再重新测试 TUN 开关。',
    },
    {
      q: '为什么打开 TUN 后玩联机游戏延迟波动明显，甚至掉线？',
      a: '一方面要看当前规则是否把游戏服务器误送进了高延迟或丢包严重的普通代理节点，另一方面部分游戏客户端内置反作弊系统或对 UDP NAT 类型较为敏感。建议先在连接面板核对游戏流量究竟走了直连还是代理，不需要加速的游戏进程可直接设为直连或加入排除名单，需要加速时再尝试将堆栈切换为 mixed 并搭配低延迟 UDP 节点。',
    },
  ],
  relatedLinks: [
    { label: 'Clash Verge Rev 详情页', path: '/clients/clash-verge-rev/' },
    { label: '上一篇：代理模式及规则模式实战', path: '/clients/clash-verge-rev/proxy-modes-and-rules/' },
    { label: '下一篇：DNS 设置与解析故障处理', path: '/clients/clash-verge-rev/dns-config-and-troubleshooting/' },
    { label: '五层断流故障排查指南', path: '/diagnostics/five-layer-disconnect-troubleshooting/' },
    { label: '返回全部客户端教程', path: '/clients/' },
  ],
};
