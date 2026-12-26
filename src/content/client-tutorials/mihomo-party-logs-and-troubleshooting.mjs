export default {
  code: 'CY-CT-MP7',
  clientId: 'mihomo-party',
  seriesOrder: 7,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/mihomo-party/',
  activeNavPath: '/clients/',
  url: '/clients/mihomo-party/logs-and-troubleshooting/',
  category: 'Mihomo Party（已更名 Clash Party）',
  badge: '排障日志',
  verifiedAt: '2026-12-26',
  title: 'Mihomo Party（Clash Party）实时日志分析与常见故障排查手册',
  seoTitle: 'Mihomo Party（Clash Party）日志分析与故障排查｜机场测一测',
  metaDescription: '教你读懂 Clash Party（原 Mihomo Party）彩色高亮日志级别与关键报错字段，结合活动连接面板与五层隔离法快速定位断流、超时、端口冲突与核心退出故障。',
  summary: '把模糊的连不上网问题拆解为可验证的证据链：详解如何在 Clash Party 中筛选 error 与 warning 级别高亮日志、结合活动连接面板核查命中规则与节点链路，并提供六类高频真实报错的对照诊断与日志分享脱敏安全指南。',
  geoSnapshot: {
    whatIsIt: '帮助用户利用 Clash Party（原 Mihomo Party）内置日志、连接面板及系统命令系统性排查网络故障。',
    publicFacts: 'mihomo 核心支持 debug、info、warning、error、silent 等日志级别，Clash Party 提供彩色高亮实时日志流与连接检索视图。',
    checkFocus: '优先抓取首条 ERROR 或 WARNING、区分本地端口/权限故障与远端节点超时、分享日志前彻底脱敏订阅 Token 与节点 IP。',
    basis: '依据 mihomo 内核日志输出格式规范及桌面端代理分层排障工程实践整理。',
    unknowns: '若异常源于机场机房侧维护、上游 ISP 跨境波动或目标网站风控封禁，客户端本地日志仅能证明请求已正确发出而无法单方修复。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：养成“看证据再动手”的排障习惯',
      paragraphs: [
        '代理出问题时，最浪费时间的做法就是一边疯狂点击刷新订阅、一边反复开关系统代理和重装软件，结果把原本单一的故障搅成了一锅粥。其实 Clash Party 最大的实用优势之一，就是自带彩色高亮的实时日志面板和活动连接列表。几乎所有本地问题——小到 YAML 多了一个空格，大到端口冲突、DNS 死锁或权限缺失——都会在几毫秒内白纸黑字写在日志里。',
        '开始排障前，先做两个简单动作：第一，暂时记下刚刚出现异常前你做过的**最后一次改动**（比如刚更新订阅、刚升级内核、刚开启 TUN 或刚装了某安全软件）；第二，在复现故障前暂时关闭十几个无关后台网页标签，这样日志流干净得多，不会一秒滚过上百行干扰记录。',
      ],
      list: [
        '把日志面板的级别暂调至 `info`（必要时短时切至 `debug`），平时排查完再调回 `warning` 或 `info` 降低刷屏。',
        '准备两个极简对照目标：一个确定在国内可达的站点，和一个需要走代理访问的轻量海外站点。',
        '打开侧栏的「连接」视图待命，方便和日志时间线交叉核对具体某条请求走了哪个节点。',
        '学会记录关键报错的**英文原文关键词**，切忌只凭“好像卡住了”去猜测根因。',
      ],
    },
    {
      id: 'environment',
      heading: '适用环境：读懂 mihomo 五个日志级别与排查价值',
      paragraphs: [
        'Clash Party 渲染出的日志行通常包含时间戳、级别标签和具体事件摘要。先看清各个级别的含金量，才能在海量输出中一眼锁定病灶。',
      ],
      table: {
        headers: ['日志级别', '输出内容特征', '排障中的用途', '日常推荐'],
        rows: [
          ['error（ERR）', '核心启动失败、端口被占、配置解析错误、证书异常等硬错误', '最高优先级！直接决定软件能否工作', '务必保持可见'],
          ['warning（WARN）', '单个节点握手超时、规则集拉取失败、废弃字段提醒', '定位局部站点打不开、节点掉线或语法老化', '日常排障主力'],
          ['info（INFO）', '每条 TCP/UDP 连接的域名、命中规则与选定出口节点', '核对分流规则是否按预期命中、DNS 是否走对', '日常观察推荐'],
          ['debug（DEBUG）', '详尽的握手细节、DNS 内部解析过程与规则逐条计算', '疑难杂症短时抓取（如 Reality 握手或嗅探失败）', '仅短时排障开启，完事即关'],
          ['silent（SILENT）', '关闭几乎全部输出', '彻底静默运行时减少日志写入开销', '排障期间严禁保持此状态'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '详细操作步骤：五步分层定位法',
      paragraphs: [
        '无论你是国内网站变慢、全部海外失联，还是软件启动即红框报错，都可以严格沿着下面五层由近到远逐层排除，绝不跳步。',
      ],
      ordered: [
        '**第一层（本地网络与模式基线）**：临时切至 Direct 直连或关闭代理确认家庭宽带/Wi-Fi 本身能否正常打开国内站点；若连宽带本身都断了，立刻转查路由器而非 Clash Party。',
        '**第二层（内核与监听端口）**：查看日志里有没有 `ERR` 级别启动失败提示；确认核心进程处于运行中、混合端口未被其他代理程序抢占、Windows/macOS 权限正常。',
        '**第三层（订阅、覆写与规则）**：若改完覆写或更新订阅后立刻出错，先禁用全部个人覆写单独测试裸订阅；同时核查连接面板里目标域名究竟命中了 DIRECT、REJECT 还是指定策略组。',
        '**第四层（DNS 与虚拟网卡）**：检查日志中是否出现大量 `DNS resolve failed` 或内网域名被转成 Fake-IP 超时；若刚开启 TUN 出事，先关 TUN 只测系统代理做 AB 对照。',
        '**第五层（远端节点与出口平台）**：如果前四层全部正常、连接面板显示已经准确走到了海外节点却仍打不开特定站点，则切换不同地区的节点重试，判断是单节点宕机还是目标网站对当前出口 IP 进行了风控拦截。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：从三行真实特征日志直击故障',
      paragraphs: [
        '下面模拟三组在桌面端最常遇到的典型日志输出。学会拆解里面的动作词、目标地址和末尾原因，以后碰到任何变体报错都能举一反三。',
        '第一行出现 `bind: Only one usage of each socket address`，说明本地 7890 端口已经被另一个进程占住了（最常见于迁移旧版 Mihomo Party 没退干净或同时开着 Clash Verge Rev）；第二行 `dial tcp ... i/o timeout` 代表内核确实把请求送往了某个节点地址，但对方没在超时窗口内响应，问题大概率出在本地宽带干扰、机场入口变更或节点维护；第三行 `parse config error: yaml: line 42` 则指明是你的配置文件或覆写第 42 行存在缩进或语法错误。',
      ],
      codeBlock: `# 典型日志特征样本（已做 IP 与域名脱敏）

# 样本 1：端口冲突（常见于同时运行两个客户端）
level=error msg="Start Mixed(http+socks) server error: listen tcp 127.0.0.1:7890: bind: Only one usage of each socket address"

# 样本 2：单个节点连接超时（入口维护、本地拦截或节点失联）
level=warning msg="[TCP] dial 海外代理组 --> api.example.org:443 error: dial tcp 203.0.113.10:443: i/o timeout"

# 样本 3：YAML 覆写或订阅缩进错误
level=error msg="Parse config error: yaml: line 42: mapping values are not allowed in this context"

# 样本 4：规则正常命中示例（info 级别健康状态）
level=info msg="[TCP] 127.0.0.1:52341 --> github.com:443 match DomainSuffix(github.com) using 开发代理组[新加坡-01]"

# 样本 5：排查完需要检索本地日志（macOS/Windows 可在界面一键打开日志目录）
# 关注关键字：error | fatal | timeout | EOF | refused | certificate`,
    },
    {
      id: 'config-notes',
      heading: '日志关键词速查表：秒懂 EOF、refused 与 certificate',
      paragraphs: [
        '除了上面三组高频句子，日常排错还会反复碰到几个简洁的英文网络错误词。记住它们的精确物理含义，排查速度能快一倍。',
      ],
      table: {
        headers: ['日志报错关键词', '技术层真实含义', '首选检查方向'],
        rows: [
          ['connection refused', '目标地址存活，但对应端口没有任何服务在监听', '核对节点端口是否改动、本地代理服务是否崩溃退出'],
          ['EOF / unexpected EOF', '连接在建立或传输中途被远端或中间设备突然断开', '核对协议参数（TLS/Vision/SNI）、系统时间或切换其他传输节点'],
          ['i/o timeout', '数据包发出后迟迟收不到任何回应直至超时', '排查防火墙拦截、宽带拥堵、节点入口失联或机场维护公告'],
          ['x509: certificate', 'TLS 证书校验失败（过期、域名不匹配或时间错位）', '立刻检查电脑系统日期与时钟误差！其次核对节点配置与证书参数'],
          ['proxy not found', '规则指向了一个当前配置里不存在的策略组或节点名', '对照代理页修改覆写里的策略组名称，注意大小写与符号空格'],
          ['no route to host', '本地操作系统找不到到达目标 IP 的网络路径', '检查 Wi-Fi/网线状态、TUN 路由排除列表或出口网卡自动检测'],
        ],
      },
    },
    {
      id: 'troubleshooting',
      heading: '退出软件断网与“只有某一软件连不上”的专项处理',
      paragraphs: [
        '有一类高频求助并不是 Clash Party 在运行时报错，而是**退出后整机突然无法访问国内网页**。这几乎百分之百是因为系统代理开关没来得及还原（常见于断电、任务管理器强杀或升级前没手动关代理）。解决只需两步：进入 Windows「设置 → 网络和 Internet → 代理」关闭手动代理服务器，或在 macOS「系统设置 → 网络 → 代理」取消勾选 HTTP/HTTPS/SOCKS 代理并点好。',
        '另一种常见情况是“浏览器全正常，唯独某个命令行工具或桌面软件一直超时”。先确认该软件是否读取系统代理环境变量：如果只在终端临时用，可以配置 `http_proxy` 与 `https_proxy` 指向 Clash Party 混合端口；如果软件根本无视系统代理，则回到第五篇指南规范开启 TUN 虚拟网卡模式。',
      ],
    },
    {
      id: 'security',
      heading: '导出与分享排查日志的安全注意事项',
      paragraphs: [
        '当你排查无果、打算把 Clash Party 的日志截图或文本发到社区论坛或发给机场客服求助时，**脱敏处理**是绝对不能跳过的环节。默认 `info` 和 `debug` 日志中经常包含：你访问过的全部私人网站域名、公司内部系统地址、代理节点真实服务器 IP 与端口，甚至某些报错里会带上含鉴权 Token 的订阅 URL 片段！发帖前务必用文本编辑器把订阅链接、账号用户名、节点 IP/域名以及敏感办公域名替换成 `example.com` 和 `203.0.113.x`，排查完成后也别忘了把日志级别从 `debug` 调回常规级别，防止磁盘日积月累塞满庞大日志。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '排查 Clash Party（原 Mihomo Party）故障从来不是靠玄学重启，而是用好 **实时日志 + 连接面板 + 五层隔离法**：先验纯本地宽带，再查端口与内核错误，接着隔离订阅与覆写冲突，然后对准 DNS 与 TUN 做对照开关，最后再换地区节点判断远端风控。记住在分享日志前做好全面脱敏。系列最后一篇，我们将整理 WebDAV 配置备份、内核与软件升级以及安全核验的长期维护习惯。',
      ],
    },
  ],
  faq: [
    {
      q: '日志里一直刷出警告信息，是不是说明我的机场节点全坏了？',
      a: '不一定。浏览器和后台应用经常同时发出数十条并行连接，只要有个别后台遥测域名被拦截、某个远端旧长连接重置，或机场切换备用域名时发生一次短暂重连，日志里就会出现零星 `warning`。判断节点是否真的不可用，应看你主动访问的目标站点是否反复报错，以及在代理页执行真 URL 延迟测试的结果。',
    },
    {
      q: 'Clash Party 里的连接面板显示正常，但网页依然打不开提示证书错误怎么办？',
      a: '先看报错是来自客户端日志里的 `x509` 还是浏览器地址栏提示。最常见且容易忽略的元凶是电脑系统时间不准（哪怕只快慢了几分钟或时区错了），会导致 TLS 证书有效期校验与 VLESS/VMess/Reality 握手全面失败。立刻到系统时间设置执行一次自动同步时间，往往比改十遍配置还管用。',
    },
    {
      q: '打开 debug 日志模式会不会拖慢电脑网速或占用大量硬盘？',
      a: '短时打开几分钟排查疑难杂症影响微乎其微，但如果长期忘记切回 `info` 或 `warning`，高并发下载或看视频时每秒产生的大量细节日志既会增加界面渲染与磁盘写入负担，也会在本地留存更多敏感浏览轨迹。养成“复现完问题立刻调回常规级别”的习惯最为稳妥。',
    },
    {
      q: '重启电脑后 Clash Party 偶尔报端口被占用，怎么快速查是谁抢了 7890？',
      a: 'Windows 用户可在 PowerShell 里执行 `Get-NetTCPConnection -LocalPort 7890` 找到对应的 OwningProcess PID，再查具体进程名（常见是没退净的旧版 Mihomo Party、Clash Verge Rev 或残留核心）；macOS 用户可在终端运行 `lsof -i :7890` 查看占用程序。确认关闭冲突进程或把 Clash Party 混合端口改为另一个空闲端口即可恢复。',
    },
  ],
  relatedLinks: [
    { label: '返回 Mihomo Party（Clash Party）详情页', path: '/clients/mihomo-party/' },
    { label: '上一篇：DNS 配置与优化', path: '/clients/mihomo-party/dns-config-and-tuning/' },
    { label: '下一篇：配置备份及 Clash Party 更新', path: '/clients/mihomo-party/backup-and-clash-party-updates/' },
    { label: 'TUN 模式及权限配置指南', path: '/clients/mihomo-party/tun-mode-and-permissions/' },
    { label: '站内专题：五层断流排障法', path: '/diagnostics/five-layer-disconnect-troubleshooting/' },
    { label: '返回客户端教程中心', path: '/clients/' },
  ],
};
