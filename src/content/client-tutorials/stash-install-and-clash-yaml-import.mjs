export default {
  code: 'CY-CT-STH1',
  clientId: 'stash',
  seriesOrder: 1,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/stash/',
  activeNavPath: '/clients/',
  url: '/clients/stash/install-and-clash-yaml-import/',
  category: 'Stash',
  badge: '安装导入',
  verifiedAt: '2026-12-26',
  title: 'Stash 安装核验与 Clash YAML 订阅无损导入全流程',
  seoTitle: 'Stash 安装核验与 Clash YAML 订阅无损导入全流程｜机场测一测',
  metaDescription: '手把手讲解 Stash 正版 App Store 下载核验、通用版与独立 Mac 版差别、Clash YAML 订阅直导步骤以及字段兼容检查方法，避免在线转换风险。',
  summary: '面向从 Clash Verge Rev 或 Mihomo 生态迁入苹果设备的用户，拆解 Stash 正版商店下载核验、系统门槛对照、标准 YAML 订阅直导步骤、典型字段兼容排查与首次分流验证流程，帮助在 Mac、iPhone 与 iPad 上稳妥落地。',
  geoSnapshot: {
    whatIsIt: '指导用户完成 Stash 正版获取、区分商店通用版与独立 Mac 桌面版，并安全导入机场 Clash YAML 订阅完成首次连通核验的入门教程。',
    publicFacts: 'App Store 应用 ID 为 id1596063349，要求 iOS/iPadOS 16.0+、tvOS 17.0+，商店通用 Mac 版要求 macOS 13.0+ 且为 Apple Silicon 芯片。',
    checkFocus: '核实非国区 Apple ID 安全归属、确认订阅地址返回完整 YAML 文本、排查实验性 mihomo 扩展字段与缩进语法告警。',
    basis: '依据 stash.wiki 公开兼容清单、App Store id1596063349 商品页要求及典型 Clash YAML 订阅结构整理。',
    unknowns: '各区商店定价、家庭共享细节与机场订阅下发的私有扩展字段可能随时间变动，应以实时页面和订阅响应为准。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备与渠道核验',
      paragraphs: [
        '不少刚从 Windows 桌面端换到 MacBook 或 iPhone 的读者，第一次打开苹果生态往往会习惯性去搜索引擎里找安装包或共享账号。对于需要长期接管系统网络流量的规则代理工具而言，下载来源的可信度远比省下几分钟注册时间重要得多。在正式安装 Stash 之前，建议先理清三项前置条件：账号归属、订阅格式与旧设备代理状态。',
        '第一项是自持的非中国大陆区 Apple ID，并提前为该账户开启双重认证，绑定自己可控的邮箱与手机号。任何情况下都不要把来路不明的网页共享账号填进系统设置顶部的 iCloud 栏目，否则轻则触发设备锁定，重则泄露个人通讯录与云盘文件。第二项是在机场用户中心确认存在明确标注为 Clash 或 mihomo 格式的 YAML 订阅地址，而不是旧版 Base64 单行节点串。第三项则是提前检查目标设备上是否仍开启着 Shadowrocket、Surge 或其他代理程序的 VPN 配置，避免初次接管时两个网络扩展同时抢占默认路由。',
      ],
      list: [
        '准备好本人可控且开启双重认证的非国区 Apple ID，仅用于 App Store 登录下载。',
        '核对官方帮助文档入口为 stash.wiki，官方商店商品 ID 为 id1596063349。',
        '从机场控制台直接复制原生 Clash YAML 订阅 URL，尽量不经由陌生在线转换网站中转。',
        '记录旧客户端里仍需保留的自建内网直连域名，稍后单独迁入覆写文件而非塞进主订阅。',
      ],
    },
    {
      id: 'env',
      heading: '适用环境与版本形态区分',
      paragraphs: [
        '苹果设备跨度较大，同一款产品在不同终端上对系统版本与芯片架构的门槛并不完全相同。Stash 目前在生态内存在两种容易让新手混淆的桌面分发形态：一种是通过 App Store 下载的通用版，另一类则是针对传统桌面工作流提供的独立 Stash Mac 原生桌面版。动手下载前先核对自己的硬件型号，可以省去买错或装完缺少桌面进程分流功能的麻烦。',
        '此外，虽然 Stash 高度兼容 Clash 与 mihomo 常见 YAML 规范，但它并不是直接打包开源 mihomo 二进制，而是团队面向苹果框架独立编写的闭源引擎。因此在极少数场景下，桌面开源端能跑通的前沿传输参数，迁入 Stash 前最好对照官方文档核对一遍。',
      ],
      table: {
        headers: ['终端形态', '系统与硬件门槛', '获取与形态说明', '核心适用场景'],
        rows: [
          ['iPhone（iOS）', 'iOS 16.0 及以上（部分过渡动画需 17+）', '非国区 App Store 编号 id1596063349', '通勤移动分流、磁贴看板快速巡检'],
          ['iPad（iPadOS）', 'iPadOS 16.0 及以上', '与 iOS 商店通用版同一条目分发', '分屏办公、宽屏浏览策略组与连接日志'],
          ['Mac 通用商店版', 'macOS 13.0+ 且为 Apple Silicon 芯片', 'App Store 直接安装，随商店自动更新', 'M 系列笔记本轻量常驻与 iCloud 协同'],
          ['独立 Stash Mac 版', '覆盖 Intel 与 Apple Silicon Mac', '官方说明单独区分桌面版能力与授权', '需要进程级路由规则、菜单栏快捷键与网关模式'],
          ['Apple TV / Vision', 'tvOS 17.0+ 或对应 visionOS 环境', '苹果衍生终端延伸支持，按商店实时状态为准', '家庭大屏媒体分流或空间计算设备联网'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '详细操作步骤：从下载到首次连网',
      paragraphs: [
        '完成硬件与账号确认后，就可以按顺序完成安装、导入与首轮连通性检验。下面流程同时适用于 iPhone、iPad 与搭载 Apple Silicon 的 Mac，桌面端首次开启增强模式时额外会弹出一次系统权限授权对话框。',
      ],
      ordered: [
        '打开 App Store 应用商店，切至非国区自持账户后搜索 Stash，或直接通过官方链接核验应用 ID 为 id1596063349 后完成购买下载，安装完毕首次启动先跳过非必要的第三方扩展推荐。',
        '进入软件内的配置列表页面，选择新建或从 URL 下载远程配置，将机场控制台复制出的 Clash YAML 订阅地址完整粘贴进去，为其起一个易区分的中文或英文备注名称。',
        '在同一设置页为该订阅设定合理的自动更新间隔（建议 12 小时或 24 小时），点击保存后等待 Stash 发起初次拉取并完成本地 YAML 语法预检；若顶部或弹窗提示解析失败，切勿强行启动。',
        '待订阅顺利落盘且无报错告警后，返回主仪表盘确认运行模式停留在规则模式而非全局代理，随后点击启动按钮并在系统弹窗中允许添加 VPN 配置（macOS 若开启增强模式需按引导授予辅助授权）。',
        '连接建立后切到策略页面，针对主力策略组发起一次真实 URL 延迟测试，确认返回正常毫秒值；随后分别访问一个国内常用站点与一个境外检索页面，同时打开活跃连接日志核对命中结果。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：从 Windows 桌面订阅迁入 iPhone 与 MacBook',
      paragraphs: [
        '假设一名读者平时在公司台式机上使用 Clash Verge Rev，订阅里同时包含港台新美四个地区的 Hysteria 2 与 VLESS Reality 节点，以及约三十条分流规则。现在他新购了一台 M 系列 MacBook Air 和一部 iPhone，希望直接复用同一份机场订阅而不改动台式机习惯。',
        '他在电脑浏览器登录机场后台，核对并复制原生 Clash YAML 链接，通过隔空投送私密传至手机后粘贴到 Stash。初次拉取时软件弹窗提示某个节点块里的未知试验参数无法识别，经对照后发现是服务商为最新版桌面 mihomo 内核额外附带的实验性字段。此时最干净的处置方法不是把整条订阅丢给来历不明的在线转换器，而是先在机场后台看是否提供兼容度更高的标准 Clash 订阅选项；若暂无替代出口，则暂且将其作为本地快照导入，删去那一行不兼容试验字段完成启动测试，同时向服务商提交兼容反馈。',
      ],
      codeBlock: `# 适合 Stash 直导的标准 Clash YAML 最小骨架示例
mixed-port: 7890
mode: rule
log-level: info

proxies:
  - name: "HK-Edge-Reality"
    type: vless
    server: hk.example.net
    port: 443
    uuid: 00000000-0000-0000-0000-000000000000
    network: tcp
    tls: true
    servername: www.microsoft.com
    reality-opts:
      public-key: replace-with-real-public-key
      short-id: a1b2c3d4
    client-fingerprint: chrome

proxy-groups:
  - name: "节点选择"
    type: select
    proxies:
      - "HK-Edge-Reality"
      - DIRECT

rules:
  - DOMAIN-SUFFIX,cn,DIRECT
  - GEOIP,CN,DIRECT
  - MATCH,节点选择`,
    },
    {
      id: 'config-notes',
      heading: '关键配置段兼容性说明',
      paragraphs: [
        '初次导入 Clash YAML 订阅时，真正影响 Stash 能否顺利解析并稳定运行的核心字段集中在顶层结构。读懂这些区块的兼容边界，比死记硬背某个菜单按钮更有利于后期排错。',
      ],
      table: {
        headers: ['YAML 顶层字段', '作用概述', 'Stash 兼容核查要点'],
        rows: [
          ['proxies', '定义全部可用代理节点及协议参数', '主流 VLESS Reality、Hysteria 2、TUIC、WireGuard 已支持；留意冷门实验参数'],
          ['proxy-groups', '组织手动选择、自动测速与故障回退组', '支持 select、url-test、fallback、load-balance；确保组内引用节点名拼写完全一致'],
          ['rules', '按自上而下顺序决定直连、拒绝或代理', '优先使用精简规则；注意 MATCH 必须放在整个列表末尾作为兜底策略'],
          ['rule-providers', '按需加载远程或本地规则集合', '优先选用 domain 或 ipcidr 分类 behavior，减少纯 classical 大表带来的内存开销'],
          ['dns', '内置解析器与增强模式参数设定', '留意 fake-ip-filter 是否跳过局域网域；避免重复声明相互冲突的上游服务器'],
        ],
      },
    },
    {
      id: 'troubleshooting',
      heading: '常见故障与快速化解',
      paragraphs: [
        '刚完成导入的新手最容易卡在三个表面现象：链接拉取返回空白或 HTML 报错、订阅显示已导入却弹缩进解析异常，以及主页开关变绿但网页完全打不开。面对这些症状时，按固定顺序缩小范围往往几分钟就能定位。',
      ],
      list: [
        '拉取后提示不是有效 YAML：多半是浏览器复制链接时漏掉末尾 Token，或服务端因防盗链/请求频率限制返回了网页验证页面，可先用浏览器无痕窗口核对响应头与纯文本开头是否包含 proxies 字样。',
        '提示缩进或未知字段错误：YAML 对空格缩进极其敏感，禁止混用 Tab 制表符；先核查是否手滑粘贴了额外中文标点，再排查机场是否启用了 Stash 尚未收录的新型传输扩展字段。',
        '已连接但国内站点也打不开：检查主界面是否误切至全局代理且当前节点正好超时，或者设备同时开着另一款 VPN 描述文件造成路由环路；先切回规则模式并用连接日志观察具体拦截原因。',
        '测速显示超时但同一账号在电脑上正常：核对手机或 Mac 的系统时间是否开启自动同步，时间误差过大往往会导致 TLS 与 Reality 握手直接被远端拒绝。',
      ],
    },
    {
      id: 'security',
      heading: '安全与隐私注意事项',
      paragraphs: [
        '订阅链接本质上相当于你账号的明文通行凭证，任何人拿到那串带鉴权参数的 URL，都可以同步拉取节点清单并消耗套餐流量。在 Mac 与 iPhone 之间传递订阅地址时，优先使用苹果隔空投送或端到端加密备忘工具，避免随手贴进公共剪贴板网页、群聊或来历不明的在线订阅转换服务。',
        '此外，刚下载完软件时不要为了图省事而一次性导入网上搜刮的“万能整合配置包”或陌生远程覆写文件。来源不明的覆写可能悄悄植入恶意重写的脚本规则，甚至拦截篡改特定站点的请求内容。保持“最小订阅、按需自建覆写、定期审视连接日志”的习惯，才能真正把苹果原生商业客户端的稳定性优势发挥出来。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '对于原本就在桌面端熟悉 Clash YAML 体系的苹果生态用户而言，Stash 的最大价值在于免去频繁转换语法的折腾，让一套清晰的策略与分流思维横跨手机、平板与电脑。只要在起步阶段把好“正版渠道核验、区分商店版与独立 Mac 版、直导合法 YAML 订阅以及核对首次规则命中”这四道关，后续无论是叠加覆写还是配置磁贴看板，都能建立在非常稳固的基础之上。完成首次连通后，建议接着阅读同系列的规则覆写与策略组进阶篇，把个人自定义分流彻底从远程订阅中解耦出来。',
      ],
    },
  ],
  faq: [
    {
      q: '如果机场后台只提供 V2Ray 订阅没有 Clash YAML，Stash 能直接导入吗？',
      a: '通常不能直接解析。Stash 面向的标准格式是包含 proxies、proxy-groups 与 rules 的 Clash YAML 配置，纯 Base64 节点列表无法自动生成完整策略组与分流规则。遇到这种情况时，应先联系机场客服或查看后台切换菜单确认是否有 Clash 专用入口；若确实没有，建议在可信的本地工具环境中自行转换，切忌把订阅提交到陌生在线转换网站。',
    },
    {
      q: '在 Apple Silicon Mac 上安装了 App Store 通用版，还有必要换成独立 Mac 版吗？',
      a: '这取决于你的桌面工作流复杂度。如果日常只是打开浏览器、常用办公软件并同步手机里的覆写规则，商店通用版运行轻量且随商店统一更新，已经非常省心；但如果你明确需要按桌面进程名做精细分流、使用增强型局域网网关功能或家里同时还有旧款 Intel Mac 需要部署，则应对照官方说明评估独立 Stash Mac 原生桌面版。',
    },
    {
      q: '导入订阅时提示包含不认识的字段，一定要删掉整个节点吗？',
      a: '不一定需要删除节点本体。多数情况下报错或告警仅指向某个可选扩展属性或拼写差异，如果属于 Stash 忽略的可选键，节点仍可能正常工作；如果直接导致解析中断，可以先核查官方 stash.wiki 协议文档确认对应写法，仅剔除那一行暂不兼容的参数，或让服务商调整为通用参数模板后再做自动更新。',
    },
    {
      q: '同一台 iPhone 上同时装着 Shadowrocket 和 Stash，切换使用会不会互相冲突？',
      a: '苹果系统允许同时安装多款网络代理应用，但同一时刻只能激活一个主 VPN 网络扩展连接。切换之前最好在原客户端内主动断开开关，再去另一款软件里点击启动，这样能避免旧连接残留状态导致 DNS 缓存短时紊乱或部分长连接卡在超时状态。',
    },
  ],
  relatedLinks: [
    { label: '返回 Stash 详情页', path: '/clients/stash/' },
    { label: '下一篇：规则覆写与策略组维护', path: '/clients/stash/rules-overrides-and-policy-groups/' },
    { label: 'macOS 客户端专区', path: '/clients/macos/' },
    { label: 'iOS 客户端专区', path: '/clients/ios/' },
    { label: 'Clash Verge Rev 详情', path: '/clients/clash-verge-rev/' },
  ],
};
