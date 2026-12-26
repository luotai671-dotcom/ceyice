export default {
  code: 'CY-CT-STH4',
  clientId: 'stash',
  seriesOrder: 4,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/stash/',
  activeNavPath: '/clients/',
  url: '/clients/stash/dns-memory-limit-and-tuning/',
  category: 'Stash',
  badge: 'DNS调优',
  verifiedAt: '2026-12-26',
  title: 'Stash DNS 解析调优与 iOS 后台内存上限压降实战',
  seoTitle: 'Stash DNS 解析调优与 iOS 后台内存上限压降实战｜机场测一测',
  metaDescription: '对比 Stash 中 fake-ip 与 redir-host DNS 模式差异，详解 fake-ip-filter 跳过名单、加密 DNS 并发控制及面向 iOS 网络扩展内存上限的规则瘦身方案。',
  summary: '针对 Stash 在 iPhone 与 iPad 上偶发的息屏断流、内网域名打不开以及 DNS 解析延迟偏高问题，系统拆解 fake-ip 机制、上游分工策略与 rule-providers 瘦身技巧，给出经官方建议核对的精简 YAML 调优模板。',
  geoSnapshot: {
    whatIsIt: '面向苹果移动端与桌面端用户的 Stash DNS 增强模式配置与后台内存上限优化实操指南。',
    publicFacts: 'iOS Network Extension 对代理扩展施加严格内存约束（Stash 官方文档提醒移动端常见 15 MB 至 50 MB 区间限制）；内置 DNS 支持 fake-ip 与 redir-host 增强模式；推荐使用 domain/ipcidr 规则集替代庞大 classical 列表并克制 DoH/DoT/DoQ 上游数量。',
    checkFocus: '核验 fake-ip-filter 是否覆盖 *.lan 与 STUN 域名、加密 DNS 上游是否堆砌过多、classical 巨型广告列表是否撑爆扩展内存。',
    basis: '依据 stash.wiki 中 DNS 服务说明与内存优化建议整理。',
    unknowns: '不同 iOS 大版本与具体机型实际触发系统回收的内存水位存在差异，本文不捏造未经验证的精确字节测速分值。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备与症状识别',
      paragraphs: [
        '在 macOS 上运行代理客户端时，电脑动辄拥有十几 GB 统一内存，哪怕同时挂载五套大型规则表与四个加密 DNS 上游，系统也几乎毫无察觉。但一换到 iPhone 或 iPad 上，苹果操作系统会对后台运行的 Network Extension 网络扩展进程卡死一道极其严格的内存红线——一旦扩展进程占用飙升超标，系统甚至不会弹窗报错，而是直接将其静默杀死，用户体感就是锁屏半小时再亮屏时代理开关自己断开了。',
        '同样让人头疼的还有另一类现象：打开境外网页总要卡住两三秒才开始加载，或者在家里访问路由器后台、局域网文件服务器时提示找不到地址。这两类毛病往往都和 DNS 模式选型与上游堆叠方式密切相关。开始调优前，建议先准备好一份独立备份的当前配置，并暂时关闭所有非必要的 HTTP 重写脚本，以便清晰观察纯粹规则与 DNS 改动带来的变化。',
      ],
      list: [
        '先记下原订阅自带的 dns 配置段落，确定是否包含特殊公司或校园内网专属 DNS。',
        '清点当前已启用的 rule-providers 数量，特别标出所有标记为 classical 且体积较大的远程清单。',
        '确认平时需要直连解析的本地私有后缀（例如 .lan、.local 或自定义路由器域名）。',
        '准备一个测试对照清单：包含常用国内门户、境外查询站点、局域网管理地址以及一次熄屏待机观察。',
      ],
    },
    {
      id: 'env',
      heading: '适用环境与 fake-ip vs redir-host 深度对照',
      paragraphs: [
        'Stash 内置的 DNS 服务支持在 `enhanced-mode` 字段下选择 `fake-ip` 或 `redir-host`。两种模式都能正常完成域名分流，但在首包耗时、内存占用以及对局域网特殊协议的兼容性上各有取舍。下表汇总了工程实践里最关心的四项差异。',
      ],
      table: {
        headers: ['对比维度', 'fake-ip 模式（推荐多数日常场景）', 'redir-host 模式'],
        rows: [
          ['返回给应用的地址', '立即分配虚拟 IP（如 198.18.0.1/16 网段）', '先真实解析出目标 IP 再返回给应用'],
          ['首包与分流速度', '更快，跳过前置本地解析等待，减少 DNS 泄漏面', '需多经历一次解析往返，弱网下感知略慢'],
          ['内网与特殊应用兼容', '须维护 fake-ip-filter 跳过名单以放行局域网域', '返回真实地址，对旧式依赖真实 IP 的程序更友好'],
          ['规则命中与映射开销', '需在内存维护域名与虚拟 IP 的轻量映射表', '无虚拟池映射表，但频繁并发真实查询增加负担'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '详细操作步骤：先修 DNS 再瘦身规则',
      paragraphs: [
        '调优切忌一次性把十几个参数全改一遍，否则就算好了也说不清是谁起的效，万一断网还不好回退。建议拆成“精简 DNS 上游 + 补齐跳过名单 + 替换臃肿规则集”三个小步骤逐一验证。',
      ],
      ordered: [
        '新建一份名为“DNS与内存精简调优”的本地 `.stoverride` 覆写文件，将 DNS 策略单独隔离维护，不要与磁贴脚本混在同一个文件里。',
        '保留 `enhanced-mode: fake-ip` 并确认 `fake-ip-range: 198.18.0.1/16`，同时补齐局域网私有域名、STUN 穿透域名以及常见本地服务的 `fake-ip-filter` 跳过条目。',
        '大刀阔斧裁剪上游服务器数量：常规国内解析在 `nameserver` 中保留两个低延迟可靠地址即可，`fallback` 中同样保留一到两个海外加密 DNS，删除重复冗余的多组 DoH、DoT 或 DoQ 并发配置。',
        '检查已启用的 `rule-providers`，将动辄数万行的 `classical` 大型去广告或分流清单下线，替换为按 `domain` 与 `ipcidr` 分类索引的精简集合，支持时优先选用压缩率更高的 `mrs` 格式。',
        '停用长期未用的重写脚本与 MITM 域名解密，重连 Stash 后按测试清单逐一验证国内速度、局域网管理页、境外请求以及连续锁屏数小时后的后台存活表现。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：拯救旧款 iPhone 后台频繁断流',
      paragraphs: [
        '一台服役多年的旧款 iPhone 原本每天锁屏后都会断开代理三四次，打开配置排查后发现问题出在两处叠加上：一是用户叠加了三份不同作者分享的远程覆写，其中包含一份超过九万行的 `classical` 混合广告过滤规则表；二是 DNS 配置里同时塞进了六个 DoH 与 DoT 上游地址，导致每次解锁手机恢复网络时大量加密查询与大正则规则同时争抢那极其有限的后台扩展内存。',
        '实施瘦身后，用户只保留机场基础订阅加上下面这段极简 DNS 覆写，并把巨型混合过滤表换成轻量的 `domain` 分类集合，解锁重连与待机驻留稳定性随即恢复正常。',
      ],
      codeBlock: `name: DNS与内存精简调优
desc: 精简加密 DNS 并发数量并补全 fake-ip 局域网跳过清单

dns:
  enable: true
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  nameserver:
    - 223.5.5.5
    - https://doh.pub/dns-query
  fallback:
    - tls://8.8.4.4
    - tls://1.1.1.1
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "+.stun.*.*"
    - "time.*.com"
    - "geosite:private"`,
    },
    {
      id: 'config-notes',
      heading: '调优杠杆与现象映射说明',
      paragraphs: [
        '不同症状对应着不同的底层瓶颈。如果你无法确定到底该先动哪一项参数，可以对照下表逐条定位最值得优先检查的杠杆。',
      ],
      table: {
        headers: ['观察到的异常现象', '优先排查配置项', '建议调整方向'],
        rows: [
          ['锁屏或切网后代理开关静默断开', 'rule-providers + 重写脚本', '移除超大 classical 列表，改用 domain/ipcidr 或 mrs；停用冗余重写'],
          ['路由器后台或局域网 NAS 打不开', 'dns.fake-ip-filter', '补充 *.lan、*.local 及对应私有域，同时确认 IP-CIDR 直连规则已置顶'],
          ['语音通话、远程桌面偶发无法打洞', 'STUN 与 UDP 跳过规则', '将 +.stun.*.* 加入 fake-ip-filter，避免 NAT 穿透获取虚拟 IP'],
          ['每次打开新网站先转圈再瞬间加载', 'nameserver / fallback 数量', '精简并发加密 DNS 数量，删掉高丢包或难以直连的境外 DoH 上游'],
        ],
      },
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：DNS 循环、泄漏与污染排查',
      paragraphs: [
        '调整完 DNS 参数之后，务必做一次简短的功能回测，避免为了省内存不小心引入更麻烦的解析死循环或海外域名误解析。',
      ],
      list: [
        '出现严重 DNS 延迟甚至全站解析超时：核查 `nameserver` 是否误填了只有走代理才能连上的海外 DNS，若本地宽带无法直连该上游且缺少前置规则，就会陷入反复超时的等待队列。',
        '特定公司内网域名仍返回 198.18.x.x 虚拟地址：说明该后缀没有成功进入 `fake-ip-filter`，或者你在另一份开启的覆写里使用了 `#!replace` 把刚才的 `dns` 段给覆盖掉了。',
        '怀疑存在 DNS 泄漏：在打开境外检测站点观察解析出口地区前，确保主模式为规则而非直连，并确认未同时在手机系统设置里开启冲突的第三方“描述文件加密 DNS”。',
        'macOS 切换 Wi-Fi 后本地域名解析失效：尝试在系统网络设置中清理临时残余缓存或断开重连一次 Stash 增强模式，使虚拟网卡重新绑定当前局域网网关。',
      ],
    },
    {
      id: 'security',
      heading: '安全注意事项：慎重对待未知加密 DNS 上游',
      paragraphs: [
        '很多用户在网上抄作业时喜欢把各种不知来历的小众公共 DoH 链接一股脑贴进 `nameserver` 与 `fallback`。一方面，上游服务器能够完整看到你设备发出的每一笔域名查询记录，缺乏透明隐私政策的陌生公共节点反而增加了行为画像风险；另一方面，过度堆砌上游会在 Stash 内部持续维持更多 TLS 长连接与证书校验状态，无端消耗电量与内存。',
        '因此日常建议只选用公认可靠、运营透明的主流公共解析服务（并在必要时配合 `geosite:private` 与内网直连清单），既保障解析速度，也守住查询隐私与后台续航两条底线。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '对苹果移动设备而言，代理客户端调优从来不是“功能开得越满越高级”，而是用尽可能精简的资源预算换取全天不断线的稳定体验。把 `enhanced-mode` 设为 `fake-ip` 并守好 `fake-ip-filter` 跳过防线，将 `nameserver` 与 `fallback` 控制在克制精良的数量，再把巨型 `classical` 规则集瘦身为索引高效的 `domain`/`ipcidr` 集合，往往比换机场节点更能立竿见影地治好息屏断流与内网失联。最后一篇我们将聚焦全面故障隔离与版本备份回滚，帮你在大版本升级和配置翻车时随时从容恢复。',
      ],
    },
  ],
  faq: [
    {
      q: '在 iPhone 系统里装了公共加密 DNS 描述文件，还能和 Stash 的 DNS 一起开吗？',
      a: '一般不建议同时叠开两套加密 DNS 接管机制。系统级描述文件往往会让流量在进入 Stash 规则判断前就按全局策略发起解析，容易破坏 fake-ip 映射、引起部分国内 CDN 调度偏移甚至导致解析失败。使用 Stash 期间建议停用冲突的第三方系统 DNS 描述文件，统一交由客户端内部接管。',
    },
    {
      q: 'fake-ip 网段 198.18.0.1/16 会不会和我家里路由器 192.168 网段撞车？',
      a: '不会。198.18.0.0/15 是专门保留用于基准测试环境的地址段，正常家庭路由器（192.168.x.x）与绝大多数公司办公内网（10.x.x.x 或 172.16.x.x）都不会占用它。只有极少数特殊虚拟专用网或定制实验网络可能使用该段，若确有冲突可在确保理解路由影响的条件下微调。',
    },
    {
      q: '为什么 Stash 文档特别提醒减少 DoH、DoT 和 DoQ 的数量？',
      a: '传统明文 UDP DNS 请求开销极小，而 DoH、DoT 与 DoQ 都必须在底层建立并维护加密传输会话、校验证书以及缓冲更多协议帧。在内存红线极其紧张的 iOS 网络扩展进程中，同时维护太多加密上游会话不仅会提高峰值内存占用、加剧系统杀后台的概率，也会在蜂窝弱网下带来不必要的电量损耗。',
    },
  ],
  relatedLinks: [
    { label: '返回 Stash 详情页', path: '/clients/stash/' },
    { label: '上一篇：磁贴脚本与 iCloud 同步', path: '/clients/stash/tiles-scripts-and-apple-sync/' },
    { label: '下一篇：故障排查与配置备份', path: '/clients/stash/troubleshooting-and-backup/' },
    { label: 'iOS 客户端专区', path: '/clients/ios/' },
    { label: 'Clash Verge Rev 详情', path: '/clients/clash-verge-rev/' },
  ],
};
