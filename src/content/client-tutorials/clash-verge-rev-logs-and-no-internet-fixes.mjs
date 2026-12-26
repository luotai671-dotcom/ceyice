export default {
  code: 'CY-CT-CVR7',
  clientId: 'clash-verge-rev',
  seriesOrder: 7,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/clash-verge-rev/',
  activeNavPath: '/clients/',
  url: '/clients/clash-verge-rev/logs-and-no-internet-fixes/',
  category: 'Clash Verge Rev',
  badge: '日志排障',
  verifiedAt: '2026-12-26',
  title: 'Clash Verge Rev日志分析及无法联网解决方案',
  seoTitle: 'Clash Verge Rev日志分析及无法联网解决方案｜机场测一测',
  metaDescription: '教你看懂 Clash Verge Rev 的界面日志、连接面板与 service-logs 服务日志，汇总高频英文报错关键词字典，并提供从退出残留到核心崩溃的五层无法联网恢复流程。',
  summary: '系统拆解 Clash Verge Rev 的日志级别筛选、连接面板核对与双日志目录定位方式，对照高频 error 与 warning 英文报错给出直白释义与修复动作，涵盖软件崩溃后残留代理端口导致全机断网、单站点失联与节点全超时等实战恢复场景。',
  geoSnapshot: {
    whatIsIt: '面向 Clash Verge Rev 用户的运行日志判读指南与分层次无法联网故障恢复手册。',
    publicFacts: 'Clash Verge Rev 将主进程与内核日志呈现于客户端日志页，同时把图形界面日志和特权守护服务日志分别落盘至配置目录下的 logs 与 service-logs 子目录。',
    checkFocus: '学会切换日志级别至 info/debug 抓现场、区分本地系统代理残留与远端节点握手失败，并牢记外发日志截图前必须先对敏感令牌脱敏。',
    basis: '依据 mihomo 日志输出格式、clashverge.dev 排错文档以及标准桌面代理五层断流诊断法整理。',
    unknowns: '仅凭客户端本地日志无法直接获知远端机场中转机的机房故障细节，若已确认本地配置与宽带均正常而多节点持续超时，需向服务商核实线路维护公告。',
  },
  sections: [
    {
      id: 'log-prep',
      heading: '使用前准备：学会区分三类日志入口与日志级别',
      paragraphs: [
        '面对无法联网的问题，最浪费时间的方式是在没有任何证据的情况下盲目重装软件、来回切换节点甚至删掉整份配置。其实只要打开正确的日志窗口，mihomo 内核几乎会把每一次失败的原因明明白白打印在屏幕上。Clash Verge Rev 的排错信息分布在三个互补视图里，先找准看哪一个，效率能提升十倍。',
        '日常使用中可以把日志级别默认留在 warning 或 info，这样既能捕捉关键告警又不至于被海量正常请求淹没；但一旦准备精准复现某个打不开的网站或崩溃瞬间，建议临时把级别调至 info（甚至短时调为 debug），复现完毕后立刻截图或复制相关文本，然后再调回较低级别以节省磁盘写入开销。',
      ],
      list: [
        '客户端左侧「日志」页：实时滚动显示 mihomo 内核的 TCP/UDP 转发记录、DNS 查询告警与握手超时信息。',
        '客户端左侧「连接」页：以表格形式展示当前活跃会话的源进程、目标主机名、命中规则与出口节点，适合排查规则误判。',
        '配置目录里的 logs 与 service-logs 子目录：当界面直接白屏、核心拉不起来或 Service 服务安装失败时，唯有落盘文件记录了完整报错堆栈。',
      ],
    },
    {
      id: 'log-env',
      heading: '适用环境：常见无法联网症状与排查起点矩阵',
      paragraphs: [
        '不是所有“上不了网”都长着同一副面孔。先根据故障发生时的波及范围迅速归类，可以把原本像大海捞针一样的排查收敛到两分钟内。',
      ],
      table: {
        headers: ['无法联网的典型现象', '优先检查的层位', '最常见的直接诱因'],
        rows: [
          ['退出 Clash Verge Rev 后所有国内网页也打不开', '操作系统系统代理残留层', '强杀进程、断电或系统崩溃前未自动关闭手动代理开关'],
          ['国内网站飞快，海外网站全部超时或空白', '节点连通性与代理模式层', '运行模式误设直连、订阅到期、系统时间偏差或机场维护'],
          ['节点测速有绿字，但特定某几个 App 或网站报错', '分流规则与连接面板层', '目标子域名漏配规则、被拦截或出口 IP 触发站点风控'],
          ['开启系统代理能上网，一旦切到 TUN 全机失联', '虚拟网卡路由与 DNS 层', '双网卡选路出错、TUN 与内网 VPN 冲突或 DNS 循环死锁'],
          ['客户端主界面打不开或提示核心启动失败', '本地运行时与服务目录层', 'port 端口占用、杀软误杀内核二进制或合并覆写语法报错'],
        ],
      },
    },
    {
      id: 'log-steps',
      heading: '详细操作步骤：五步日志抓证与断网急救流程',
      paragraphs: [
        '遇到任何突发性断网，建议严格按照从本地到远端、先恢复上网再追查根因的顺序推进。下方五个步骤适用于绝大多数 Windows、macOS 与 Linux 桌面场景。',
      ],
      subsections: [
        {
          id: 'log-step-1',
          heading: '第一步：急救本地直连通道，排除代理残留',
          paragraphs: [
            '先确认电脑本身的物理宽带是否正常。若你刚刚强制结束了软件或重启过电脑，立刻打开 Windows 设置的网络和 Internet 代理页面（或 macOS 网络设置里的代理选项卡），检查使用代理服务器是否仍被勾上并指向 127.0.0.1:7897。如果是，手动拨回关闭状态并刷新浏览器，大多数“关了软件就全断网”的惊魂瞬间会在这一步立刻痊愈。',
          ],
        },
        {
          id: 'log-step-2',
          heading: '第二步：开启实时日志并精准复现单一失败请求',
          paragraphs: [
            '确认软件正常运行且关闭其他多余网页标签后，打开 Clash Verge Rev 的日志页，把筛选级别切至 info，点击清空旧记录按钮，然后只刷新那一个打不开的网页或命令。此时屏幕新冒出的十几行文本就是最纯净的故障现场，重点锁定包含 error、warning、dial、timeout、reset 或 reject 字样的条目。',
          ],
        },
        {
          id: 'log-step-3',
          heading: '第三步：结合连接页核验规则命中与端口状态',
          paragraphs: [
            '如果在日志里完全看不到刚刚那个打不开的软件发出的请求，说明该流量根本没有进入 Clash Verge Rev——此时应回查它是不是忽视系统代理的命令行程序（需改用 TUN 或设代理变量），或者被系统防火墙截留。如果看到了记录但走到了 DIRECT 或 REJECT，即可判定是规则问题而非线路问题。',
          ],
        },
        {
          id: 'log-step-4',
          heading: '第四步：排查本地配置目录与 service-logs 文件',
          paragraphs: [
            '针对界面弹出核心错误或 TUN 开关秒退的情况，进入设置点击打开配置目录，先查看 logs 里最新时间的 GUI 日志，再查看 service-logs 里特权服务的报错文本。同时检查配置里指定的混合端口与外部控制端口是否已被旧版进程占满。',
          ],
        },
        {
          id: 'log-step-5',
          heading: '第五步：交叉比对本地宽带、手机热点与机场公告',
          paragraphs: [
            '若日志清晰显示所有节点在拨号阶段统一出现 i/o timeout 或 connection refused，先暂时断开家庭 Wi-Fi 改连手机 5G 热点复测一次。如果热点下立刻恢复，说明是当前宽带路由器、校园网防火墙或运营商光猫侧阻断；如果热点下依然全节点统一失败，再回到机场服务商官网核查订阅状态、流量配额以及机房临时维护通知。',
          ],
        },
      ],
    },
    {
      id: 'log-example',
      heading: '实际操作示例：四段真实报错日志样本解读与命令自查',
      paragraphs: [
        '很多用户点开日志页看见密密麻麻的英文就头大，其实只要抓住末尾那几个关键报错短语，就能像老手一样一秒读出问题根源。下面列出四段具有代表性的日志特征及对应的快速诊断命令。',
      ],
      codeBlock: `# 示例 1：端口冲突（本机已有其他程序占用了 7897 端口）
level=error msg="Start Mixed(http+socks) server error: listen tcp 127.0.0.1:7897: bind: Only one usage of each socket address is normally permitted."

# 示例 2：节点握手失败（常见于系统时间误差过大、证书校验失败或服务端密钥变更）
level=warning msg="[TCP] dial Proxies (match DomainSuffix/github.com) --> ... error: tls: bad record MAC"
level=warning msg="[TCP] dial Proxies --> ... error: reality verification failed"

# 示例 3：DNS 上游解析超时（多见于缺少 proxy-server-nameserver 或网络隔离）
level=warning msg="[DNS] resolve api.example.com error: all DNS requests failed, first error: context deadline exceeded"

# 示例 4：配置或规则引用损坏（扩展脚本删了节点却没删策略组引用）
level=error msg="proxy group[0]: '节点选择': proxy '过期提示' not found"

# 辅助诊断命令：检查本地时间误差与系统代理是否残留（Windows PowerShell）
Get-ItemProperty -Path "HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings" | Select-Object ProxyEnable, ProxyServer
w32tm /query /status

# macOS 快速检查当前活动网络服务的代理开关与本地监听
scutil --proxy
lsof -iTCP:7897 -sTCP:LISTEN`,
      list: [
        '看到 bind 或 address already in use 时不要反复重启，先结束冲突进程或在设置里把混合端口改成如 7898 等空闲端口即可。',
        '看到 reality verification failed 或 tls 校验错误时，第一反应先检查电脑系统时钟是否慢了或快了超过一分钟，再右键更新一次订阅同步最新节点参数。',
        '看到 context deadline exceeded 连续刷屏时，重点核查本地上游 DNS 是否能通、防火墙是否拦截了软件外发 UDP 53 或 TCP 443。',
      ],
    },
    {
      id: 'log-config-notes',
      heading: '日志保留、导出与高频关键词速查说明',
      paragraphs: [
        '长期把日志级别留在 debug 不仅会影响界面滚动流畅度，还会迅速在配置目录下堆积数十兆甚至上百兆的文本文件。排障完成后应当切回默认 warning 或 info，并定期清理过旧的历史日志。同时，熟悉以下几个常见英文关键词能大大缩短你阅读日志的时间：',
      ],
      table: {
        headers: ['日志关键词', '中文直白含义', '第一时间该检查什么'],
        rows: [
          ['connection refused', '目标地址主动拒绝了连接', '检查端口是否没启动、机场节点是否停机或被本地安全软件拦掉'],
          ['i/o timeout', '等待远端回应超时无果', '检查本地宽带、代理模式、防火墙以及该节点是否已失联'],
          ['EOF / connection reset', '连接刚建立就被中途断开', '排查运营商干扰、协议参数过期或服务端并发连接数超限'],
          ['match DIRECT / REJECT', '规则把该请求判为直连或丢弃', '检查前置规则与订阅规则集是否误伤了目标站点域名'],
          ['permission denied', '缺乏操作系统所需权限', '核对 Service 服务运行状态、目录读写权限及杀软拦截记录'],
        ],
      },
    },
    {
      id: 'log-troubleshooting',
      heading: '特殊场景下的疑难断网恢复补充',
      paragraphs: [
        '除了上面列出的常规模式外，桌面用户还会偶尔撞上几种比较隐蔽的复合型断网现象，记下它们的快速解法可以少走许多弯路。',
      ],
      list: [
        '刚更新完 Clash Verge Rev 大版本就全盘断网：先卸载并重新安装 Service 服务，接着暂时关闭全部个人 Merge 覆写与 JS 脚本，重启客户端后逐项恢复定位哪条旧参数触发了新内核不兼容。',
        'Windows 商店应用或某些 UWP 客户端在开启代理后无法联网：这是因为系统默认限制 UWP 应用访问本地回环地址，可在 Clash Verge Rev 设置里找到 UWP 回环解除工具勾选对应应用或按需使用 TUN 模式绕开。',
        '浏览器正常但终端命令行 git 或 curl 持续报超时：在没有开启 TUN 模式的前提下，命令行工具往往不会读取系统图形代理开关；可临时为终端导入 HTTP_PROXY 环境变量指向本地混合端口，或直接启用 TUN 模式。',
      ],
    },
    {
      id: 'log-security',
      heading: '导出与分享日志时的隐私脱敏注意事项',
      paragraphs: [
        '很多用户在社区发帖求助或提交 GitHub Issue 时，习惯顺手把整段原始日志直接粘贴出去，这是一个极其容易泄密的操作。日志文本中很可能同时包含你的完整机场服务器真实域名、端口、甚至部分调试模式下打印出的本地内网地址、正在访问的私密站点域名清单以及订阅链接特征。',
        '对外发送任何日志片段之前，务必用编辑器手动查找并替换真实节点域名、个人邮箱、企业内网路径以及完整订阅 URL 中的鉴权参数，只保留错误级别、核心报错短语和泛化后的示例域名。另外，切勿轻信主动私信索要完整配置目录压缩包或远程桌面控制权的所谓热心网友。',
      ],
    },
    {
      id: 'log-summary',
      heading: '总结',
      paragraphs: [
        '面对 Clash Verge Rev 无法联网时，冷静按照“先查代理残留、再看日志级别、对照连接面板、翻查服务日志、交叉验证热点与公告”的节奏推进，绝大部分故障都能在几分钟内定位清楚。把这篇日志速查思路存好，结合本站的五层断流诊断框架，就能应对绝大多数跨平台断流难题。最后，为了彻底防止未来升级或换机时重蹈覆辙，请继续阅读本系列的收官篇：升级、备份和配置迁移。',
      ],
    },
  ],
  faq: [
    {
      q: '为什么我在日志页里看不到某个报错软件的任何记录？',
      a: '看不见记录通常说明该软件的网络请求压根没有被送入 mihomo 内核。请先检查当前是否只开了系统代理而该软件属于命令行或游戏等忽略系统代理的应用（此类应用需要开启 TUN 模式或手动配环境变量）；同时确认日志筛选级别没有被设得过高（如停在 error 级别时会隐藏普通连接记录）。',
    },
    {
      q: '日志文件夹 logs 和 service-logs 越积越大，可以直接清空吗？',
      a: '可以。这两个子目录只记录历史诊断文本，不包含你的订阅链接、扩展脚本或节点缓存数据。为了避免文件句柄被占用删不掉，建议先完全退出 Clash Verge Rev 客户端并确认无残余服务写入冲突，再删除日期较早的历史日志归档，软件下次运行会自动重建新日志文件。',
    },
    {
      q: 'Windows 下按 Ctrl+Alt+Del 强退程序或突然断电后电脑断网了，怎样最快恢复？',
      a: '这是因为程序没来得及执行退出清理，系统代理设置仍指向已经停止监听的本地端口。最快捷的恢复办法是打开 Windows 设置里的网络和 Internet，点击代理，把手动代理设置中的使用代理服务器开关拨到关闭位置；或者直接重新启动一次 Clash Verge Rev，让它接管端口后再从托盘正常关闭系统代理并退出。',
    },
  ],
  relatedLinks: [
    { label: 'Clash Verge Rev 详情页', path: '/clients/clash-verge-rev/' },
    { label: '上一篇：节点分组与策略组管理', path: '/clients/clash-verge-rev/node-groups-and-policies/' },
    { label: '下一篇：升级、备份和配置迁移', path: '/clients/clash-verge-rev/upgrade-backup-and-migration/' },
    { label: '五层断流故障排查指南', path: '/diagnostics/five-layer-disconnect-troubleshooting/' },
    { label: '返回全部客户端教程', path: '/clients/' },
  ],
};
