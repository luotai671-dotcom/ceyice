export default {
  code: 'CY-CT-V2N4',
  clientId: 'v2rayn',
  seriesOrder: 4,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/v2rayn/',
  activeNavPath: '/clients/',
  url: '/clients/v2rayn/routing-rules-and-split/',
  category: 'v2rayN',
  badge: '路由分流',
  verifiedAt: '2026-12-26',
  title: 'v2rayN路由规则与分流设置：绕过大陆、自定义域名IP与Geo数据更新实操',
  seoTitle: 'v2rayN路由规则与分流设置：规则优先级、进程分流与Geo维护｜机场测一测',
  metaDescription: '详细讲解v2rayN路由规则集工作原理、绕过大陆与黑名单模式差异、域名/IP/进程规则书写语法、规则匹配优先级排序、GeoSite与GeoIP更新以及常见分流误判排错。',
  summary: '合理配置路由规则是兼顾国内直连速度与海外精准代理的核心。本文剖析v2rayN预设规则集结构、从上到下的匹配顺序、domain/geosite/geoip/process语法边界、常见内网直连与指定站点走代理示例，以及规则不生效时的快速诊断技巧。',
  geoSnapshot: {
    whatIsIt: '帮助用户在v2rayN中精准编排直连、代理与屏蔽流量的路由规则实战指南。',
    publicFacts: 'v2rayN内置绕过大陆、黑名单与全局等规则集模板，支持按域名、IP/CIDR、端口及进程名设置出站标签（direct/proxy/block），并依赖GeoSite与GeoIP数据文件。',
    checkFocus: '核对规则集激活状态、自定义直连与代理规则的先后排序、DomainStrategy策略以及Geo数据文件更新完整性。',
    basis: '依据v2rayN路由设置面板、Xray与sing-box路由匹配机制及常见办公内网分流实践整理。',
    unknowns: '不同核心（Xray-core与sing-box）在部分进阶正则语法、进程匹配能力和规则集文件格式（.dat与.srs）上存在差异。',
  },
  sections: [
    {
      id: 'route-prep',
      heading: '使用前准备：区分外层接管与内层路由分工',
      paragraphs: [
        '不少用户刚接触v2rayN时，容易把“系统代理”和“路由模式”混为一谈。其实它们处于前后串联的两个层次：外层开关（系统代理或TUN）决定电脑上哪些软件的流量会被送进v2rayN；内层路由规则决定这些已经进入v2rayN核心的请求，究竟应该走proxy（代理节点）、direct（本地宽带直连），还是block（直接丢弃屏蔽）。',
        '动手编写自定义规则前，先确认你的需求清单：列举出平时必须走内网直连的公司OA域名、路由器后台地址、本地开发端口以及国内网银软件；再列举出需要强制走代理的特定AI接口、代码托管域名或文档站点。同时在主界面更新一次Geo数据文件，确保内置的大陆域名与IP库没有严重过期。',
      ],
      list: [
        '明确需要直连的私有网段（如 10.0.0.0/8、172.16.0.0/12、192.168.0.0/16）与内部域名后缀。',
        '确认当前使用的核心类型（Xray-core依赖geosite.dat/geoip.dat，sing-box依赖相应规则集或转换映射）。',
        '先在默认“绕过大陆”规则集上跑通基础访问，不要在未测试默认环境时就一次性粘贴上百条第三方规则。',
        '备份当前已有的规则列表，以便改错后随时一键恢复。',
      ],
    },
    {
      id: 'route-modes',
      heading: '适用环境：三大预设路由模式该如何取舍',
      paragraphs: [
        'v2rayN底部状态栏或“路由设置”里常备多个预设规则集，它们适合截然不同的网络场景。了解每种预设的兜底逻辑，能够帮你省去大量重复手写规则的精力。',
      ],
      table: {
        headers: ['预设路由模式', '默认流量走向', '典型适用场景'],
        rows: [
          ['绕过大陆（Whitelist）', '私有地址与大陆域名/IP直连，其余走代理', '大多数Windows用户的日常主力模式'],
          ['黑名单（Blacklist）', '命中常见海外清单走代理，其余默认直连', '仅访问少数海外站点、追求极致国内兼容性的场景'],
          ['全局（Global）', '除基础本地回环外几乎全部流量走代理', '短时测试节点出口IP或排查是否因规则漏判导致断流'],
        ],
      },
    },
    {
      id: 'route-steps',
      heading: '详细操作步骤：新建自定义规则集与调整优先级',
      paragraphs: [
        '切忌直接在已经写满默认规则的条目里乱插新行。更稳妥的做法是复制一份官方预设（例如“绕过大陆”），重命名为自定义名称（如“Office-Split”），再把个人条目精准置顶到合适位置。',
      ],
      ordered: [
        '打开v2rayN顶部“设置”中的“路由设置”，点击查看当前启用的规则集列表，选中“绕过大陆”后执行克隆或参考其条目新建独立规则集。',
        '确认域名解析策略（DomainStrategy）：在Xray核心中，IPIfNonMatch 适合常规绕过大陆场景，能在域名未命中域名规则时先解析成IP再匹配geoip；AsIs 则仅按域名判断，解析更快但面对冷门未收录IP段可能漏判。',
        '新增高优先级“屏蔽”或“内网直连”规则：点击添加规则，出站标签选择 direct，在域名栏填入内网后缀（如 domain:corp.internal），或在IP栏填入局域网网段，确保它位于列表较靠前位置。',
        '新增强制代理规则：若某个工作所需的海外站点误落入了直连分支，新建规则将出站标签设为 proxy，填入精准域名（如 full:docs.example.org 或 domain:example.org），务必排在宽泛兜底规则之前。',
        '保存规则集后回到主界面，右键或通过底部路由下拉框切换至新创建的“Office-Split”，此时无需重启电脑，核心会自动重载生成新的路由JSON。',
        '打开国内IP查询页与海外检测页各测试一次，同时观察v2rayN信息面板日志中显示的 [direct] 与 [proxy] 路由命中标签，验证规则是否按照预期生效。',
      ],
    },
    {
      id: 'route-example',
      heading: '实际操作示例：常见域名、IP与进程规则写法对照',
      paragraphs: [
        '在v2rayN的规则编辑器中，不同匹配前缀代表完全不同的范围，误用关键词（无前缀）极易误伤包含相同字母组合的无关网站。下面给出一组经过整理的高频办公分流条目示例，展示如何严格区分前缀。',
      ],
      codeBlock: `# 示例规则顺序（由上至下逐条命中，越靠前优先级越高）：

# 1. 本地与局域网、企业内网直连（outboundTag: direct）
IP:     geoip:private, 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16
Domain: domain:local, domain:internal.corp.invalid

# 2. 特定海外文档与开发站点强制代理（outboundTag: proxy）
Domain: domain:github.com, domain:githubusercontent.com
Domain: full:api.example-ai.invalid

# 3. 拦截已知无需加载的遥测或测试域（outboundTag: block，按需启用）
Domain: geosite:category-ads-all

# 4. 常见大陆域名与大陆IP兜底直连（outboundTag: direct）
Domain: geosite:cn
IP:     geoip:cn

# 5. 按端口直连示例（如避免内部SSH或数据库走代理）
# Port: 22, 3306  -> outboundTag: direct（仅在确需直连内网时启用）`,
    },
    {
      id: 'route-config-detail',
      heading: '配置说明：Geo数据更新机制与域名匹配前缀',
      paragraphs: [
        'v2rayN默认把域名与IP数据库保存在 bin 子目录下，依赖定期拉取最新社区清单来跟进新增的CDN节点和云厂商网段。理解前缀含义同样重要，否则一条粗糙规则可能会让半个互联网都绕路。',
      ],
      list: [
        'domain:example.com 匹配主域名及其所有子域名（如 sub.example.com），是日常最推荐的安全写法。',
        'full:api.example.com 仅精确匹配这一个完整主机名，适合给单一接口做例外直连或代理。',
        'keyword:example 只要域名字符串任意位置包含该片段就会命中，容易误伤第三方网站，应尽量少用。',
        'geosite:cn 与 geoip:cn 引用外部二进制规则库中的集合标签；在v2rayN“检查更新”菜单中定期更新Geo文件，可以明显减少新建国内服务误走海外流量的问题。',
        '进程名匹配（如仅针对某个客户端直连或代理）往往只在TUN全局接管模式下才有效，且不同核心对Windows路径大小写及反斜杠转义要求不同。',
      ],
    },
    {
      id: 'route-troubleshooting',
      heading: '常见故障解决：规则改完不生效与国内站点误走代理',
      paragraphs: [
        '当你满怀信心地添加完规则却发现访问结果丝毫没变时，八成撞上了“顺序被抢占”、“核心未重载”或“浏览器缓存/DNS抢先解析”三类典型陷阱。',
      ],
      list: [
        '添加了强制代理规则却依旧直连：检查该规则在规则集列表中的上下顺序，是否被排在了 geosite:cn、geoip:cn 或某个宽泛direct条目之后；将其上移至列表顶部再保存重载。',
        '国内某大型视频或下载CDN突然消耗代理流量：首先尝试更新GeoSite与GeoIP文件，若刚上线的新域名尚未收录，可临时添加一条 domain: 级直连规则，同时检查浏览器是否开启了绕过本地代理的DoH安全DNS。',
        '切换到某条规则集后核心启动报错：排查规则编辑器里是否误输入了中文逗号、全角冒号或不存在的geosite标签名；检查信息面板日志给出的具体解析行提示即可定位。',
        '企业OA和局域网打印机打不开：确认路由列表最上方是否保留了 geoip:private 以及实际使用的内网网段直连规则；开启TUN模式时还要警惕内网域名被送去远端DNS解析。',
      ],
    },
    {
      id: 'route-security',
      heading: '安全注意事项：慎用不明来源的大型规则包与误屏蔽',
      paragraphs: [
        '网上流传的某些超大规模去广告或分流规则清单动辄包含数万条条目，盲目全部导入不仅会拖慢核心冷启动与每次匹配的速度，还可能夹带把正常网银、系统更新或安全软件接口重定向或拦截的异常规则。维护个人规则库的最佳原则是“最小必要集”：以官方精简的绕过大陆模板为底座，只追加自己亲自验证过用途的少量域名与网段。',
        '同时留意不要把所有内网开发端口无差别写进代理兜底，也不要为了临时省事长期停留在全局模式，否则不仅浪费宝贵的高倍率专线流量，还容易触发国内金融与即时通讯账号的异地登录风控。',
      ],
    },
    {
      id: 'route-summary',
      heading: '总结',
      paragraphs: [
        '驾驭v2rayN路由分流的核心心法只有三句：理解外层接管与内层规则的边界、牢记由上到下逐条匹配的优先级秩序、用精确前缀配合定期更新的Geo库做最小必要维护。规则体系搭稳之后，下一篇将重点解析外层接管机制——v2rayN系统代理、自动配置演进与Windows例外列表的精细管理。',
      ],
    },
  ],
  faq: [
    {
      q: 'v2rayN路由设置里的IPIfNonMatch和AsIs有什么实际区别？',
      a: 'AsIs策略只根据请求携带的域名字符串去比对域名规则，如果未命中则直接落入默认出站，优势是解析开销极低、不额外发起本地DNS查询；IPIfNonMatch在域名规则未命中时，会先尝试解析该域名对应的IP地址，再去比对geoip:cn等IP规则，分流更准确但可能增加首包等待耗时。日常绕过大陆建议优先尝试IPIfNonMatch，遇到解析卡顿再对比AsIs。',
    },
    {
      q: '开启绕过大陆模式后，为什么查看国内网站有时仍显示延迟偏高？',
      a: '首先要区分是“真的误走了代理”还是“国内DNS被发往了海外解析”。查看v2rayN实时日志，如果命中标签是direct却依然慢，多半是本地DNS或远程DNS把国内域名解析到了非本省甚至海外CDN节点；若命中标签是proxy，则说明该域名未收录进当前的GeoSite库，补充一条前置直连规则并更新Geo文件即可。',
    },
    {
      q: 'Xray-core和sing-box在v2rayN里共用同一套路由规则列表吗？',
      a: 'v2rayN在前端界面提供统一的规则编辑视图，并在启动前由程序翻译生成所选核心对应的JSON路由配置。不过两大核心的底层匹配能力并不完全对等，例如复杂的正则表达式、特定Geo数据标签或进程匹配细节在不同核心间可能表现有差异。切换核心后，建议先对照信息面板日志验证关键直连和代理规则是否仍按预期命中。',
    },
    {
      q: '把geosite:category-ads-all加进拦截规则后部分网页图片和登录按钮打不开了怎么办？',
      a: '综合类去广告规则集覆盖面很广，偶尔会把统计接口、第三方登录回调或正常静态资源误判为广告域名并直接丢弃。遇到功能异常时，可以先临时禁用该屏蔽条目并刷新页面确认根因；若确实想保留去广告效果，应在拦截规则上方专门为受影响的正常主域名补一条direct或proxy的放行规则。',
    },
  ],
  relatedLinks: [
    { label: '返回 v2rayN 详情页', path: '/clients/v2rayn/' },
    { label: '上一篇：VLESS配置完整教程', path: '/clients/v2rayn/vless-reality-config/' },
    { label: '下一篇：系统代理与自动配置管理', path: '/clients/v2rayn/system-proxy-and-pac/' },
    { label: '连接失败、超时和DNS排错', path: '/clients/v2rayn/connection-timeout-and-dns/' },
    { label: 'Windows 客户端总览', path: '/clients/windows/' },
    { label: '全部客户端教程中心', path: '/clients/' },
  ],
};
