export default {
  code: 'CY-CT-LON1',
  clientId: 'loon',
  seriesOrder: 1,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/loon/',
  activeNavPath: '/clients/',
  url: '/clients/loon/install-and-node-subscription/',
  category: 'Loon',
  badge: '安装订阅',
  verifiedAt: '2026-12-26',
  title: 'Loon 正版安装与节点订阅导入实战：iOS、iPadOS 与 tvOS 起步指南',
  seoTitle: 'Loon 正版安装与节点订阅导入实战｜机场测一测',
  metaDescription: '手把手讲解 Loon（id1373567447）非大陆区 App Store 获取方式、系统版本要求、Remote Proxy 订阅导入、现代协议单节点语法与 tvOS 精简部署示例。',
  summary: '从核对官方商品编号 id1373567447、辨别共享账号与侧载风险到导入第一份兼容机场订阅，本文系统拆解 Loon 在 iPhone、iPad 与 Apple TV 三端完成初始化、协议核验、首测连通与精简部署的完整操作路径，帮助新手避开格式误配。',
  geoSnapshot: {
    whatIsIt: '面向初次接触 Loon 的苹果生态用户，讲解正版购买核验、订阅格式准备、单节点手工录入及客厅 tvOS 精简部署方法。',
    publicFacts: 'App Store 商品编号为 id1373567447；要求 iOS 15.0+、iPadOS 15.0+、tvOS 17.0+；远程订阅位于配置文件的 Remote Proxy 段落。',
    checkFocus: '核实非大陆区商店开发者身份与自持 Apple ID 安全性，确认机场提供 Loon 原生兼容订阅而非直接照搬 Clash YAML 链接。',
    basis: '依据 Loon 官方文档（nsloon.app）公开语法规范与 App Store 官方商品页（id1373567447）版本信息整理，核验日期为 2026-12-26。',
    unknowns: '各地区 App Store 的版本授权结构及实时定价会随官方策略调整，实际价格与购买条款须以商店结账页面公示为准。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：账户、订阅格式与风险边界',
      paragraphs: [
        '很多用户在首次配置 Loon 时卡住，问题往往不是操作界面复杂，而是卡在下载来源与订阅格式这两个前置环节。Loon 是一款仅通过苹果官方 App Store 分发的闭源商业软件，它本身不附带任何代理节点或付费线路，因此你需要提前准备好两样东西：一个由自己独立掌控并开启双重认证的非中国大陆区 Apple 账户，以及一份兼容 Loon 语法的有效节点订阅链接。',
        '如果你此前在电脑端一直使用 Clash 系列软件，切勿想当然地把 Clash 的 YAML 配置地址原样复制过来。虽然部分服务商会在同一订阅入口下通过 User-Agent 动态下发不同格式，但仍有不少机场为不同工具拆分了独立接口。动手导入之前，先登录服务商用户中心确认是否有明确标注为 Loon 专用或通用节点的订阅选项，能直接省掉一半的报错排查时间。',
      ],
      list: [
        '自持非大陆区 Apple ID，并开启双重认证，绝不把陌生共享账号登录到系统设置的顶部 iCloud 栏。',
        '提前记录机场提供的 Loon 订阅地址或待测试单节点的协议类型、端口、加密方式与认证参数。',
        '若计划同时部署 Apple TV，确保手机与电视处于同一局域网并提前更新电视系统版本。',
        '预留几分钟检查本地网络状态，初次验证建议先用常规蜂窝或家用宽带，避免身处严格封锁端口的公司内网。',
      ],
    },
    {
      id: 'environment',
      heading: '适用环境与多苹果设备版本要求',
      paragraphs: [
        '根据 App Store 官方商品页（id1373567447）公开列出的兼容门槛，Loon 的主力运行阵地覆盖移动端与客厅端，对旧设备仍保留了相对友好的支持范围。不过不同终端的硬件能力与苹果系统网络框架限制差别明显，配置思路不应完全照搬。',
      ],
      table: {
        headers: ['设备类型', '最低系统版本', '推荐定位与配置思路'],
        rows: [
          ['iPhone', 'iOS 15.0 及以上', '主力随身设备，启用精简订阅、分层策略组与少量经审阅的必备插件。'],
          ['iPad', 'iPadOS 15.0 及以上', '大屏办公与调试终端，适合利用分屏空间编辑正则筛选、插件表单与查看连接日志。'],
          ['Apple TV', 'tvOS 17.0 及以上', '客厅流媒体终端，仅同步核心节点与极简分流规则，不挂载移动端重写与抓包插件。'],
          ['Mac（Apple Silicon）', 'macOS 12.0 及以上（M1 起）', '商店兼容运行形态，并非独立桌面工作台；日常桌面端建议另行搭配 Surge 或 Stash。'],
        ],
      },
      subsections: [
        {
          id: 'env-boundary',
          heading: '平台兼容边界提示',
          paragraphs: [
            '商店页面同时标注支持 visionOS 1.0 及以上环境。需要提醒的是，Loon 目前并没有面向 Windows、Linux 或 Intel 芯片 Mac 的原生桌面客户端，如果你需要在个人电脑上长期维持一致的代理体验，应考虑在桌面端配合其他原生工具并自行维护对应规则。',
          ],
        },
      ],
    },
    {
      id: 'steps',
      heading: '详细操作步骤：从获取安装到首次成功连通',
      ordered: [
        '在 iPhone 或 iPad 上打开 App Store，点击右上角头像进入商店内的账户页面，退出原账号后登录自己持有的非大陆区 Apple ID；切记这一操作只在商店内完成，不要触碰系统设置的 iCloud 主账户。',
        '搜索 Loon 并核对官方商品编号 id1373567447 及开发者与更新日志记录。确认所在地区商店的实时价格和版本说明后完成购买安装，下载完毕即可退出非日常账户或切回常用商店账户。',
        '首次启动 Loon 后，点击底部配置页进入配置管理。新手可先保留系统默认基础配置骨架，避免一开始就覆盖导入来源不明的全能整合懒人配置，以免后期排查故障无从下手。',
        '在节点订阅管理（对应配置文件中的 Remote Proxy 段落）点击添加订阅，粘贴服务商后台复制的 Loon 兼容链接，填写便于辨认的别名（例如主力机场或备用线路），按实际需要开启 UDP 转发选项并点击保存拉取。',
        '回到配置页的节点列表，观察刚刚拉取的订阅是否显示正确的节点数量。如果某个条目标注了未识别协议或出现解析警告，先确认 App Store 是否有待更新的新版本，再核对服务商下发格式。',
        '切换至首页顶部的模式栏，将分流模式设为自动分流而非长期全局代理；随后拨动连接开关，并在 iOS 或 iPadOS 弹出的提示框中选择允许添加 VPN 配置，通过面容或密码完成系统授权。',
        '连通后分别打开一个国内高频网站与一个海外常规网页，再进入仪表页查看最近请求记录，确认国内流量走直连、海外请求正常命中代理节点且未出现大面积红色超时。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：标准订阅与单节点混合录入',
      paragraphs: [
        '假设小陈同时拥有一份按月计费的商业机场订阅，以及一台自己搭建用于远程核对海外文档的 VLESS 加 Reality 备用节点，还希望把这套核心节点同步给客厅的 Apple TV 播放合法流媒体。与其把所有参数都挤进复杂的第三方转换网页，不如直接在 Loon 主配置里用清晰的段落分开管理。',
      ],
      codeBlock: `[Remote Proxy]
# 商业机场主订阅：启用 UDP 转发以兼容语音通话与现代传输协议
MainAirport = https://sub.example.com/loon?token=REDACTED_TOKEN, udp=true, enabled=true

[Proxy]
# 手动补充一条自建 VLESS Reality 备用节点（以下域名、IP 与密钥均为示例占位）
Backup-Reality = VLESS, 203.0.113.18, 443, "00000000-0000-4000-8000-000000000001", transport=tcp, over-tls=true, tls-name=www.example.com, public-key=EXAMPLE_PUBLIC_KEY, short-id=01234567, flow=xtls-rprx-vision, udp=true

[Proxy Group]
# 先建立最小可用手动选择组，后续再扩展正则筛选与自动测速
DefaultProxy = select, MainAirport, Backup-Reality, DIRECT`,
      subsections: [
        {
          id: 'example-tvos',
          heading: '客厅 Apple TV 同步策略说明',
          paragraphs: [
            '在客厅 Apple TV（tvOS 17 及以上）部署时，小陈没有把 iPhone 上用于开发调试和广告处理的十几个插件一起搬过去，而是导出了一份仅包含上述 Remote Proxy、简洁 Proxy Group 以及少量必要分流规则的轻量模板，在电视端通过局域网传输或粘贴导入。这样既能保证播放 4K 内容时网络扩展内存平稳，也避免了电视遥控器反复排查脚本报错的麻烦。',
          ],
        },
      ],
    },
    {
      id: 'config-notes',
      heading: '配置说明：看懂节点与订阅的关键字段',
      list: [
        'Remote Proxy 段落名称必须简短且避免包含多余标点或空格，因为后续在 Remote Filter 和 Proxy Group 里都会直接引用这个别名。',
        'udp=true 控制该订阅或单节点是否允许转发 UDP 流量；如果你日常需要使用 Hysteria 2、语音通话或特定即时通讯功能，应保持开启，但若所在机场节点本身不支持 UDP 转发，可在日志出现大量 UDP 超时时尝试单独关闭测试。',
        'enabled=true 方便你临时停用某份到期或故障中的订阅而不必彻底删除 URL，排障时尤其好用。',
        '手动录入 VLESS、Reality、AnyTLS、Hysteria 2 或 Snell 等现代协议时，推荐优先在客户端图形表单内逐项填入并保存，减少因为引号缺失、逗号全半角混用引发的整段语法解析失败。',
        '涉及 Tailscale 私有组网或 WireGuard 回连公司内网的场景，请把私网出站节点与商业机场节点区分命名，避免策略组误将敏感办公流量路由到公共出口。',
      ],
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：拉取失败与连上却没网',
      table: {
        headers: ['典型现象', '高频原因', '排查与修复动作'],
        rows: [
          ['添加订阅后节点数量为 0', '直接贴入了 Clash YAML 或登录页面链接', '回服务商后台切换 Loon 专用接口，或在浏览器无痕窗口验证该链接返回的不是 HTML 提示页。'],
          ['提示订阅拉取超时或 SSL 错误', '订阅域名被当前网络阻断或本地时间不准', '核对系统日期时间是否为自动设置；尝试切换蜂窝数据与宽带环境后再点击刷新。'],
          ['节点列表显示绿色延迟但网页打不开', '测速只测了端口握手或分流模式误选直连', '检查首页是否处于自动分流模式，并在仪表日志中查看具体请求是否命中了预期代理组。'],
          ['个别 VLESS 或 Hysteria 2 节点报错', '客户端版本偏旧或服务端新参数不兼容', '先通过 App Store 升级 Loon，再核对节点 SNI、公钥与 short-id 字段写法是否符合官方文档。'],
        ],
      },
      paragraphs: [
        '如果在 Apple TV 上出现导入成功却无法联网的现象，除上述常规项外还应检查电视系统是否确实位于 tvOS 17.0 或更高版本，并确认家里路由器本身没有对电视开启冲突的透明代理，以免两层网络接管互相打架导致连接死循环。',
      ],
    },
    {
      id: 'security',
      heading: '安全注意事项：订阅链接保护与下载避坑',
      list: [
        '绝不为了省事在搜索引擎随意寻找所谓的 Loon 破解版、企业签名侧载包或免费共享描述文件，苹果沙盒之外的未知签发证书可能监听整机流量。',
        '购买或借用非大陆区账号时严格守住边界：仅在 App Store 商店入口短暂使用，绝不登录系统 iCloud，否则账户持有人可通过查找设备远程锁定整台手机。',
        '订阅 URL 中的 token 字段等同于账号通行凭证，截图求助、发群交流或粘贴到文本笔记云端共享前，务必把鉴权参数打码脱敏。',
        '不要随意把来历不明的完整懒人配置直接设为默认，因为其中可能夹带未经审计的外部远程规则、可疑 DNS 服务器甚至隐藏的 HTTPS 解密条目。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '把 Loon 的入门阶段走稳，关键并不在于一口气装满花哨的脚本与插件，而在于做对三件基础小事：通过官方 App Store 编号 id1373567447 安全获取正版、导入格式匹配的 Loon 兼容订阅并校验节点完整性，以及针对 iPhone、iPad 与 Apple TV 的不同定位保持配置轻重有度。打牢这一层地基后，你就可以顺理成章地进入下一篇，开始借助正则筛选与分层策略组打造真正顺手的自动分流架构。',
      ],
    },
  ],
  faq: [
    {
      q: '在 App Store 里搜出好几个名字类似的代理工具，如何确认哪个才是正版 Loon？',
      a: '请直接核对官方商品编号 id1373567447 以及官方网站 nsloon.app 给出的商店直达链接。同时留意该应用的版本更新记录里是否持续列出了插件系统、VLESS/Reality、Hysteria 2 以及 tvOS 适配说明，切勿仅凭图标颜色或模糊名称就贸然付款下载。',
    },
    {
      q: '我已经拥有一台 iPhone，现在在 iPad 上安装 Loon 还需要重新付费购买吗？',
      a: '只要 iPad 的 App Store 登录的是当初购买 Loon 的同一个非大陆区 Apple 账户，通常可以在已购项目里直接重新下载安装，无需重复支付。不过由于不同国家或地区商店可能存在版本形态或销售策略差异，实际是否包含跨端通用权益仍应以你所在地区 App Store 商品页的实时标注为准。',
    },
    {
      q: '为什么把 Clash 订阅地址贴进 Loon 后要么节点为空，要么整份配置报错？',
      a: 'Loon 使用的是类似分段 INI 风格的原生文本配置语法，无法直接解析 Clash 的 YAML 缩进文件。遇到这种情况请先回到机场控制面板查找明确写着 Loon 或通用节点的订阅链接；若服务商确实只提供其他格式，应优先使用服务商官方提供的格式转换开关，不要把真实订阅地址贴进陌生公共转换站。',
    },
  ],
  relatedLinks: [
    { label: '返回 Loon 详情页', path: '/clients/loon/' },
    { label: '第 2 篇：规则分流与策略组', path: '/clients/loon/rules-and-policy-group-setup/' },
    { label: 'iOS 客户端总览', path: '/clients/ios/' },
    { label: 'iPadOS 客户端总览', path: '/clients/ipados/' },
    { label: '对比 Shadowrocket', path: '/clients/shadowrocket/' },
  ],
};
