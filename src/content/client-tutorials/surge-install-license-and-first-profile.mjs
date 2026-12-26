export default {
  code: 'CY-CT-SRG1',
  clientId: 'surge',
  seriesOrder: 1,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/surge/',
  activeNavPath: '/clients/',
  url: '/clients/surge/install-license-and-first-profile/',
  category: 'Surge',
  badge: '入门授权',
  verifiedAt: '2026-12-26',
  title: 'Surge 安装核验、跨平台授权机制与首份配置文件导入实战',
  seoTitle: 'Surge 安装核验、授权机制与首份托管配置导入指南｜机场测一测',
  metaDescription: '详解 Surge Mac 与 Surge iOS 独立授权及维护更新期规则、macOS 12+ 最低要求、官网与外区 App Store 安全获取路径，以及首份托管配置导入与校验全流程。',
  summary: '从购买前的授权边界评估出发，逐项拆解 Surge Mac 官网直发与 iOS 外区商店下载核验方法、系统版本与设备限制，并通过一套最小可用配置文件演示如何安全导入机场托管订阅、启动接管模式及完成首次分流自检。',
  geoSnapshot: {
    whatIsIt: '面向初次接触 Surge 的 macOS、iOS 与 iPadOS 用户的安装、正版授权核验与首份 Profile 导入实操手册。',
    publicFacts: 'Surge Mac 5.8.0 起要求 macOS 12 及以上，经官网 nssurge.com 独立发售并含一年免费功能更新维护期；iOS/iPadOS 版经非大陆区 App Store（id1442620678）独立分发。',
    checkFocus: '核对双端授权相互独立、下载域名与开发者署名、机场是否提供原生 Surge 托管配置而非 Clash YAML，以及首行 MANAGED-CONFIG 更新参数。',
    basis: '依据 Surge 官方网站（nssurge.com）、官方使用手册（manual.nssurge.com）及 App Store 商品页公开说明整理，核验日期 2026-12-26。',
    unknowns: '授权档位与续费定价会随官方策略调整，本文不列出具体美元金额；实际连接稳定性取决于所接入节点质量与本地网络环境。',
  },
  sections: [
    {
      id: 'prep',
      heading: '一、使用前准备：理清授权模型与准备资料',
      paragraphs: [
        '许多刚从免费开源工具转入苹果生态的用户，往往在点击购买前忽略了 Surge 最特殊的一条产品边界：它不是买一次就能覆盖电脑和手机的全家桶，而是由两套独立发行、分别计费的商业产品线构成。提前算清设备数量和更新需求，能避免误购或重复消费。',
        '在正式下载软件之前，建议先准备好三样基础材料：一是用于绑定 Surge Mac 授权的常用个人邮箱（尽量避免使用临时邮箱，以免日后无法找回许可或重置激活席位）；二是一个自己独立注册并开启双重认证的非中国大陆地区 Apple 账户（仅用于 iOS、iPadOS 或 tvOS 购买安装）；三是服务商后台提供的原生 Surge 托管配置链接。',
      ],
      table: {
        headers: ['核验维度', 'Surge Mac（桌面端）', 'Surge iOS / iPadOS（移动端）'],
        rows: [
          ['官方获取渠道', '官方网站 nssurge.com 直接下载安装包', '非大陆区 App Store（商品 ID：1442620678）'],
          ['商业授权关系', '按可激活 Mac 设备数量分档，与移动端独立', 'App Store 独立购买，与 Mac 端权益不互通'],
          ['版本维护机制', '授权永久有效，含一年免费功能更新维护期；期满后可继续使用已获版本，升级新功能需续费', '按商店内公示的现行产品层级与更新政策执行'],
          ['价格核验原则', '以官网结算页面实时公示金额为准，不采信代购低价', '以对应商店结算页实时含税价格为准'],
        ],
      },
    },
    {
      id: 'env',
      heading: '二、适用环境与最低系统要求',
      paragraphs: [
        '根据 Surge 官方知识库发布说明，自 Surge Mac 5.8.0 版本起，桌面端最低系统版本要求已提升至 macOS 12 及以上，安装包同时适配 Apple Silicon 与 Intel 处理器架构。如果你的旧款 Mac 仍停留在较早系统且无法升级，就只能运行历史归档版本，无法使用基于新版 Network Extension 构建的增强模式特性。',
        '移动端方面，Surge iOS 覆盖 iPhone 与 iPad 并可延伸协同 Apple TV（tvOS）。无论桌面端还是移动端，Surge 本身都不内置任何节点服务器或流量套餐，只负责解析用户自行准备的配置文件并按规则调度流量。此外，对于日常同时使用 Windows 或 Android 作为主力机的跨平台读者，建议先衡量是否愿意为苹果单生态投入商业授权，或搭配跨平台工具协作。',
      ],
      list: [
        '确认目标 Mac 系统版本不低于 macOS 12，且当前登录账户拥有安装网络扩展与系统代理的管理员权限。',
        '确认移动设备已退出可能影响商店下载的异常网络代理，并核实剩余存储空间与 iOS/iPadOS 版本符合 App Store 商品页提示。',
        '若计划日后使用 Surge Ponte 或配置云端同步，提前确认相关苹果设备均登录同一本人可控的 iCloud 账户。',
      ],
    },
    {
      id: 'steps',
      heading: '三、详细操作步骤：从安全下载到首次连通',
      paragraphs: [
        '完成准备后，可以按照以下五个阶段稳步完成部署。切忌把网上来历不明的大合集配置直接套用在初次安装的环境里，先跑通干净的最小可用流程，再逐步叠加进阶模块。',
      ],
      ordered: [
        '核验官方下载入口并安装主程序：Mac 用户访问 nssurge.com 下载经官方公证的 dmg 安装包，将 Surge 拖入应用程序目录；首次启动若弹出登录授权提示，在对应字段输入购买邮箱与授权信息完成激活。移动端用户在非大陆区 App Store 确认应用 ID 与开发者信息一致后下载安装。',
        '确认机场配置格式是否原生匹配：登录服务商控制面板，复制明确标注为 Surge 专用的托管配置 URL（通常返回纯文本 INI 格式而非 Clash YAML）。若服务商同时区分新旧版本语法，结合自己安装的 Surge 版本选择对应订阅。',
        '导入托管配置并检查解析状态：在 Surge Mac 菜单栏打开配置管理界面，选择从 URL 下载配置并粘贴订阅链接；移动端在首页配置入口选择从 URL 下载。拉取成功后先浏览节点数量与是否有红色语法警告，切勿急着开启全局接管。',
        '启用基础接管模式并授予系统权限：Mac 端初次验证建议先打开系统代理（Set as System Proxy），待网页流量分流确认正常后再按需开启增强模式并批准 Network Extension 安装请求。iOS/iPadOS 端点击主启动开关，并在系统弹窗中允许添加 VPN 配置。',
        '执行首次连通性与分流双测试：先访问一个常用国内站点确认走直连（Direct）且打开迅速，再访问一个海外测试站点确认命中代理策略组并能正常加载。随后打开请求记录视图检查是否存在异常重试或域名解析超时。',
      ],
    },
    {
      id: 'example',
      heading: '四、实际操作示例：一份干净的最小可验证 Profile',
      paragraphs: [
        '假设一名独立开发者刚购入一台新款 MacBook Air，希望在正式导入复杂机场规则前先理解 Surge 配置文件是如何运作的。下面是一段剥离了花哨脚本、仅用于演示结构与语法的最小可用本地 Profile 示例（真实节点参数需替换为你自己的服务商凭据）。',
      ],
      codeBlock: `#!MANAGED-CONFIG https://example.com/surge-demo.conf interval=86400 strict=false

[General]
loglevel = notify
dns-server = 223.5.5.5, 119.29.29.29
encrypted-dns-server = https://dns.alidns.com/dns-query
skip-proxy = 127.0.0.1, 192.168.0.0/16, 10.0.0.0/8, 172.16.0.0/12, localhost, *.local
always-real-ip = *.lan, *.local, router.asus.com
ipv6 = false

[Proxy]
Demo-Trojan = trojan, demo-node.example.com, 443, password=replace_with_token, sni=demo-node.example.com, udp-relay=true

[Proxy Group]
Proxy = select, Demo-Trojan, DIRECT

[Rule]
IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
DOMAIN-SUFFIX,cn,DIRECT
GEOIP,CN,DIRECT,no-resolve
FINAL,Proxy`,
      list: [
        '第一行的 #!MANAGED-CONFIG 告知客户端该文件属于托管配置，interval=86400 表示每 24 小时尝试拉取一次更新。',
        '[General] 中同时列出传统 dns-server 作为引导地址与 encrypted-dns-server 加密解析上游，并预先排除常见私有网段。',
        '[Rule] 严格按照从上到下顺序执行，最后的 FINAL 负责为所有未被前面规则命中的境外目标指定默认策略组。',
      ],
    },
    {
      id: 'config',
      heading: '五、配置说明：托管配置与本地配置的核心区别',
      paragraphs: [
        '刚上手的用户常犯的一个错误，是在 Surge 内置编辑器里直接往刚导入的机场订阅中塞入几十条自定义直连域名。由于托管配置带有远端更新指令，一旦到期自动刷新，所有手改内容都会被服务器返回的新文本覆盖清空。',
        '正确的工程习惯是职责分离：让托管配置专心充当节点列表与基础规则的骨架；所有个人定制、办公域名、测试环境映射和临时覆写都抽离到独立的 .sgmodule 模块中管理。此外，对于 strict=true 的托管配置，客户端会拒绝启动本地手工覆写改动，这在排障时更容易区分究竟是服务商配置问题还是个人修改冲突。',
      ],
      table: {
        headers: ['配置文件类型', '首行特征', '更新与修改行为', '推荐用途'],
        rows: [
          ['托管配置（Managed Profile）', '包含 #!MANAGED-CONFIG 远程 URL 与更新周期', '自动或手动刷新时整份覆盖本地副本', '机场订阅导入、节点清单同步'],
          ['本地配置（Local Profile）', '无托管指令头', '完全由用户本地保存或纳入 iCloud/Git 管理', '自建节点、完全定制开发调试环境'],
          ['模块文件（.sgmodule）', '含 #!name 与 #!desc 头部元数据', '以增量补丁形式动态叠加在主配置之上', '个人例外规则、DNS 覆写、重写脚本'],
        ],
      },
    },
    {
      id: 'troubleshooting',
      heading: '六、常见故障解决：首次导入与激活报错排查',
      paragraphs: [
        '初次安装 Surge 时遇到报错，大多与订阅格式错配、系统时间偏差或网络扩展权限被拦有关。遇到问题时建议先打开日志视图读取具体报错行号，再对照下列常见场景逐一核验。',
      ],
      list: [
        '提示配置文件语法错误或无法识别字段：先核对复制的是不是 Clash YAML 链接而非 Surge 链接；用浏览器无痕窗口或 curl 查看接口返回内容，确保拿到的是纯文本 [General] 段落而非 HTML 登录页或 Base64 节点串。',
        'Mac 端激活席位达到上限无法绑定：前往官网授权管理门户查看当前已绑定的设备清单，解绑已退役或重装系统前的旧设备记录，再回到新 Mac 重试激活。',
        '导入成功但网页全部超时：首先检查系统代理或主启动开关是否真正打开，其次核实 Mac 系统时间与标准时间偏差是否过大（影响 TLS 与加密协议校验），最后将策略组临时切换到具体单节点排除自动测速误选。',
        'Mac 端开启增强模式失败：在 macOS 系统设置的通用或隐私与安全性面板中，确认未拦截 Surge 相关的系统网络扩展授权，必要时重启 Mac 后再次开启。',
      ],
    },
    {
      id: 'security',
      heading: '七、安全注意事项：守住授权与订阅隐私红线',
      paragraphs: [
        '正版商业代理工具之所以值得谨慎获取，是因为它拥有接管整机网络流量的最高信任级别。任何来历不明的“修改版安装包”或“免授权激活脚本”，都可能在你毫无察觉的情况下注入恶意根证书或转发全部业务请求。',
      ],
      list: [
        'Surge Mac 绝不在第三方网盘或聚合下载站获取，只认准官网 nssurge.com；警惕电商平台所谓的“低价共享授权”，一旦被官方风控封禁将得不偿失。',
        '获取 Surge iOS 时绝不可将他人提供的共享 Apple ID 登录进系统设置顶部的 iCloud 主账户栏位，以防设备被远程锁定或个人照片、通讯录遭窃取。',
        '机场托管配置链接内嵌入了你的专属鉴权令牌，截图求助或粘贴日志时务必打码隐藏链接参数，且不要将其随意上传给不明在线订阅转换服务。',
      ],
    },
    {
      id: 'summary',
      heading: '八、总结与进阶阅读路径',
      paragraphs: [
        '安装与授权核验看似琐碎，却是保证 Surge 长期稳态运行的地基。明确双端独立授权边界、守住 macOS 12 及以上环境基线、认准官方下载渠道，并用托管配置与模块分离的思路导入首份配置文件，你就已经顺利跨过了入门门槛。',
        '跑通基础连通后，下一步可以根据实际工作流继续深入：如果你希望按办公、流媒体、AI 服务和家庭内网自动分配节点，建议阅读本系列第二篇策略组与规则集编排教程；若遇到终端不走代理或希望远程安全回连家中设备，则可衔接第三篇增强模式、DNS 与 Surge Ponte 指南。',
      ],
    },
  ],
  faq: [
    {
      q: 'Surge Mac 的一年维护更新期到期后，软件会立刻失效无法打开吗？',
      a: '不会失效。Surge Mac 实行永久授权加年度维护更新期的混合模式：到期后你依然可以永久正常使用维护期内发布的最后一个版本，日常连接与规则分流不受任何影响。只有当官方发布新版本且你希望升级获取新功能或新版系统适配时，才需要按官网实时政策续费维护期。',
    },
    {
      q: '在 Surge 官网已经买过 Mac 版了，能不能申请免费兑换一份 iPhone 版？',
      a: '不能。Surge 的 macOS 版与 iOS/iPadOS 版分属两条独立的销售与分发渠道，Mac 版通过官网直发，移动端通过苹果 App Store 独立结算，两边不存在通用授权或免费兑换权益。购买前请根据自己的主力设备提前规划预算。',
    },
    {
      q: '为什么机场后台只给了通用订阅或 Clash 订阅，直接填进 Surge 会报错？',
      a: 'Surge 采用分节式纯文本 INI 语法，无法原生解析 Clash 的 YAML 配置文件，也不直接吞入整段 Base64 节点列表。如果服务商后台没有单独列出 Surge 订阅入口，请先联系客服确认是否支持导出原生配置，或改用兼容 YAML 的 Stash、Clash Verge Rev 等客户端，避免冒险使用陌生在线转换站点。',
    },
    {
      q: '刚安装完 Surge Mac 应该先开系统代理还是直接开增强模式？',
      a: '首次排障验证建议先只开启系统代理，用浏览器确认国内直连与海外代理规则命中无误后再切入增强模式。这样可以更清晰地隔离问题是出在配置文件本身，还是出在虚拟网卡路由、局域网排除网段或系统网络扩展授权层。',
    },
  ],
  relatedLinks: [
    { label: '返回 Surge 客户端详情页', path: '/clients/surge/' },
    { label: '下一篇：策略组与 RULE-SET 分流编排', path: '/clients/surge/policy-groups-and-rulesets/' },
    { label: 'macOS 客户端总览', path: '/clients/macos/' },
    { label: 'iOS 客户端总览', path: '/clients/ios/' },
    { label: '对比兼容 Clash YAML 的 Stash', path: '/clients/stash/' },
  ],
};
