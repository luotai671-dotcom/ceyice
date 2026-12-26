export default {
  code: 'CY-CT-LON2',
  clientId: 'loon',
  seriesOrder: 2,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/loon/',
  activeNavPath: '/clients/',
  url: '/clients/loon/rules-and-policy-group-setup/',
  category: 'Loon',
  badge: '分流策略',
  verifiedAt: '2026-12-26',
  title: 'Loon 分流规则与策略组精调：Remote Filter 正则筛选、测速切换与优先级实战',
  seoTitle: 'Loon 分流规则与策略组精调指南｜机场测一测',
  metaDescription: '详解 Loon 中 Remote Filter 的正则筛选写法、select/url-test/fallback 策略组编排与 Remote Rule 优先级排序，帮助你摆脱杂乱节点手动切换。',
  summary: '告别在几十个命名杂乱的节点里反复手动切换的烦恼，通过 Remote Filter 正则去噪、分层业务策略组与自上而下有序排列的远程规则集，搭出既节约移动流量又兼顾出口稳定性的 Loon 自动分流骨架，并附带可直接对照修改的配置实例。',
  geoSnapshot: {
    whatIsIt: '指导用户利用 Loon 的 Remote Filter、Proxy Group 与 Remote Rule 三大模块，把零散机场节点整理成可自动测速、按地区分流的清晰策略体系。',
    publicFacts: 'Remote Filter 支持 NodeSelect、NameKeyword 与 NameRegex；Proxy Group 支持 select、url-test 与 fallback 等调度策略；规则按自上而下首条命中执行。',
    checkFocus: '正则筛选是否剔除了到期提醒、官网地址等无效占位条目，以及本地高频直连修正规则是否置于泛化远程规则之前。',
    basis: '依据 Loon 官方文档（nsloon.app）策略与过滤语法规范整理，并结合日常多地区节点维护场景编写示例，核验日期为 2026-12-26。',
    unknowns: '不同机场节点命名格式差异较大，正则关键词需结合用户实际订阅名称微调；自动测速延迟并不等同于最终业务吞吐表现。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：理清业务分组而非盲目建几十个组',
      paragraphs: [
        '许多新手刚掌握策略组概念时，很容易走入另一个极端：恨不得给每一个 App 和国家都单独新建一条分组，结果首页策略面板滑三屏都看不到头。更健康的做法是先盘点自己每天真正会产生跨境差异化需求的场景，通常四到五个核心业务组就已经绰绰有余。',
        '在动笔调整配置前，请先确认主订阅已经成功拉取到节点列表，并花半分钟扫一眼节点的命名规则。有的服务商会用中文国家名加数字（例如香港 01、日本 02），有的采用国旗 Emoji 搭配英文缩写（例如 HK、SG、US），还有一些会混杂剩余流量、官网域名、倍率提示或回国专用等非正常线路。摸清命名规律，后面写正则表达式才会一发命中。',
      ],
      list: [
        '确保至少一份 Remote Proxy 订阅已能稳定刷新且节点命名无大面积乱码。',
        '准备把旧配置备份导出为纯文本副本，方便改错正则或规则顺序时立刻回退。',
        '明确自己需要单独指定出口地区的业务，例如日常通用海外访问、流媒体播放、AI 工具与开发代码仓库。',
        '收集两到三个常用的国内办公或银行域名，用于验证直连优先级是否配置准确。',
      ],
    },
    {
      id: 'environment',
      heading: '适用环境与策略类型边界说明',
      paragraphs: [
        'Loon 的分流引擎在 iOS、iPadOS 与 tvOS 三端共享相同的规则与策略组语法，但不同设备适合的调度密度并不相同。比如在手机与平板上，频繁出入地铁和公司 Wi-Fi 时更看重故障转移的平滑性；而在固定光纤网络下的 Apple TV 上，简洁的手动地区组加一条精简流媒体规则往往比高频自动测速更稳当。',
      ],
      table: {
        headers: ['策略或筛选类型', '所属模块', '核心行为特征', '典型适用场景'],
        rows: [
          ['NodeSelect', 'Remote Filter', '通过图形界面手工勾选子集节点', '从多个订阅中精确挑出两三条低倍率主力线路'],
          ['NameKeyword', 'Remote Filter', '按纯文本关键词简单包含匹配', '快速筛选命名非常规整的单一地区节点'],
          ['NameRegex', 'Remote Filter', '支持大小写忽略与否定前瞻正则', '按地区汇总同时排除到期提示、官网与游戏专线'],
          ['select', 'Proxy Group', '完全由用户手动点选目标成员', 'AI 工具固定地区、总开关代理组、流媒体手动切换'],
          ['url-test', 'Proxy Group', '按周期请求测试 URL 并选最快节点', '日常网页浏览、搜索查询等低延迟敏感场景'],
          ['fallback', 'Proxy Group', '按排列顺序返回首个可用连通节点', '主备容灾切换，优先保障主线路在线而不频繁跳 IP'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '详细操作步骤：四步搭好自动化分流骨架',
      ordered: [
        '在配置页进入节点筛选区域（对应 Remote Filter 段落），为每个高频地区创建独立的筛选条目。建议优先使用 NameRegex，配合否定前瞻语法把剩余流量、官网、到期、过期以及不希望自动选中的高倍率或回国节点提前剔除。',
        '进入策略组管理（对应 Proxy Group 段落），先建立底层地区自动组（例如香港自动、台湾自动、日本自动、美国自动），类型选用 url-test 并设定合理的检测间隔（如 interval=600 秒），避免间隔过短白白消耗移动流量和电量。',
        '在地区自动组之上建立面向日常业务的 select 策略组：例如总代理组默认包含自动切换与各地区组；AI 工具组仅纳入确认支持目标服务的地区节点；故障容灾组采用 fallback 把主力节点排在前面、自建节点排在末尾兜底。',
        '配置远程分流规则引用（对应 Remote Rule 段落），遵循从精准到宽泛的顺序依次绑定策略组。先放私有局域网与个人修正直连条目，再引入广告拦截或精简分流集、AI 与流媒体规则集、海外通用列表，最后挂载中国大陆直连判定与兜底规则。',
        '切换回首页确认顶部模式为自动分流，点击各策略组右上角的测速按钮检查节点筛选结果是否符合预期。如果发现某个地区组显示为空，多半是正则关键词和机场真实节点名不匹配，回到第一步放宽匹配词即可。',
        '打开仪表盘中的近期请求视图，依次访问一个国内门户、一个常用 AI 接口、一个视频站和一个不在常见列表里的冷门海外站点，逐条确认实际命中的规则与出口策略名称。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：多地区机场去噪与业务分层',
      paragraphs: [
        '林工在手机上同时维护了一份商业机场订阅（名为 WorkSub），里面混杂了 60 多个节点，既有香港、台湾、美国与新加坡线路，也掺入了“到期时间：2027”“官网地址”“3x 倍率”“回国测试”等干扰项。他希望日常刷资料自动挑快节点，而固定使用海外 SaaS 与 AI 平台时尽可能锁在同一地区不乱跳 IP。下面是他在 Loon 配置中使用的核心片段：',
      ],
      codeBlock: `[Remote Filter]
# 仅匹配目标地区关键词，并排除官网、到期、流量提示与回国字样
HK_Clean = NameRegex, WorkSub, FilterKey = "^(?=.*((?i)香港|HK|Hong))(?!.*((?i)官网|到期|剩余|流量|回国|3x)).*$"
SG_Clean = NameRegex, WorkSub, FilterKey = "^(?=.*((?i)新加坡|狮城|SG|Singapore))(?!.*((?i)官网|到期|剩余|流量|回国|3x)).*$"
US_Clean = NameRegex, WorkSub, FilterKey = "^(?=.*((?i)美国|US|United States))(?!.*((?i)官网|到期|剩余|流量|回国|3x)).*$"

[Proxy Group]
# 底层自动测速组：10 分钟探测一次，避免移动端频繁发包耗电
Auto-HK = url-test, HK_Clean, url=http://www.gstatic.com/generate_204, interval=600
Auto-SG = url-test, SG_Clean, url=http://www.gstatic.com/generate_204, interval=600

# 容灾组：优先香港，全部失联时自动退回新加坡
Stable-Fallback = fallback, Auto-HK, Auto-SG, url=http://www.gstatic.com/generate_204, interval=600

# 业务上层组：手动掌控出口地区，避免账号因 IP 跳变触发风控
Proxy = select, Auto-HK, Stable-Fallback, Auto-SG, US_Clean, DIRECT
AI-Work = select, US_Clean, Auto-SG, HK_Clean

[Rule]
# 本地修正规则永远排在远程泛化规则前面
DOMAIN-SUFFIX, internal.corp.example, DIRECT
IP-CIDR, 192.168.0.0/16, DIRECT, no-resolve

[Remote Rule]
# 远程规则按从精准到宽泛排列（示例 URL 请替换为自己核实过的精简规则仓库）
https://rules.example.com/ai-services.list, policy=AI-Work, enabled=true
https://rules.example.com/china-direct.list, policy=DIRECT, enabled=true

[Rule]
FINAL, Proxy`,
      subsections: [
        {
          id: 'example-notes',
          heading: '该分层结构为什么省心',
          paragraphs: [
            '这一结构最大的好处是把“脏活”留在 Remote Filter 里消化：下个月机场即使新增了香港 08 或更改了公告条目，只要名称仍遵循常见地区标识，筛选结果就会自动更新，不需要人工重新编辑策略组成员列表。',
          ],
        },
      ],
    },
    {
      id: 'config-notes',
      heading: '配置说明：避免规则失效与过度测速的细节',
      list: [
        'Loon 的规则匹配遵循自上而下首条命中即停止的原则。如果你把宽泛的 IP-CIDR 或 GEOIP 规则放在前面，后面精心写的特定域名代理规则将永远不会被执行到。',
        '针对 IP 段规则尽量补充 no-resolve 参数。否则客户端为了判定一个原本匹配域名规则的请求是否落入某段 IP，可能额外发起一次不必要的 DNS 解析，既拖慢首屏响应又可能引入 DNS 泄漏风险。',
        'url-test 的测速 URL 应返回轻量的 204 无内容响应，切勿填成包含大图或重定向的普通首页；检测间隔设为 300 至 600 秒较为平衡，不要设成 10 秒这类激进频率。',
        '对于登录状态敏感的 AI 平台、金融管理后台或云控制台，推荐使用 select 或低频 fallback 而非高频 url-test，防止短短半小时内出口国家来回漂移触发安全验证。',
        '在独立 plugin 插件里编写的规则，其策略仅允许指定为 DIRECT、REJECT 类或 PROXY；真正的地区细化策略组名称只能在主配置文件的 Rule 与 Remote Rule 里引用。',
      ],
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：空组、误分流与测速抖动',
      list: [
        '策略组点开后空无一物：优先核对 Remote Filter 中引用的订阅别名是否与 Remote Proxy 段落完全一致（区分大小写），以及正则里是否把某个实际存在的地区缩写漏掉了。',
        '国内 App 突然走海外代理导致加载变慢：打开请求日志搜索对应域名，查看命中了哪条规则。若被泛化规则误伤，在本地 Rule 最上方新增一条 DOMAIN-SUFFIX 指向 DIRECT 即可立刻覆盖生效。',
        'AI 工具或办公系统频繁弹出重新登录提示：大概率是该业务指向了 url-test 自动测速组，网络波动引起出口 IP 切换。将其改挂到手动 select 组并锁定单一稳定地区节点后再观察。',
        '远程规则集拉取失败或显示旧数据：检查托管规则的 URL 是否在当前网络下可直连访问；若处于无法直接访问外部代码托管平台的环境，可留意 Loon 中是否开启了通过代理更新远程资源或在可信镜像中维护精简备份。',
      ],
    },
    {
      id: 'security',
      heading: '安全注意事项：控制规则来源与拒绝盲目兜底直连',
      paragraphs: [
        '远程规则集本质上决定着你的设备每一条请求被送往哪台服务器。从群聊或不明论坛直接粘贴来源不清的远程 rule URL，可能带来广告劫持、恶意重定向甚至将敏感金融域名悄悄指向异常节点出口的风险。建议优先选用公开透明、长期有人审计维护的精简规则仓库，并定期点开内容预览确认没有掺杂奇怪条目。',
        '此外，不要轻易把所有海外流量都设为兜底 DIRECT 只给几个已知域名走代理，因为现代网页往往同时加载数十个第三方静态资源、字体与验证脚本，漏掉任意一条子域名都会造成页面样式错乱或人机验证失败。反之，也应定期排查有没有不必要的国内隐私业务域名被误送到海外中转线路。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '一套称手的 Loon 分流架构不需要炫技般的复杂嵌套，只需把“筛选去噪、按需分组、精准排先后、定时不扰民”四件事落实到位。利用 Remote Filter 挡住杂乱节点，靠 select 与 fallback 守住账号稳定性，再把本地修正规则稳稳压在远程清单顶部，日常用网的流畅度就会明显提升。下一篇我们将进一步拆解 Loon 最具辨识度的 plugin 插件系统与权限收紧实务。',
      ],
    },
  ],
  faq: [
    {
      q: 'Loon 里的 url-test 和 fallback 到底应该怎么选才不容易踩坑？',
      a: 'url-test 追求当前响应延迟最低，适合网页查阅、信息检索等无状态连接；但它会在两个延迟相近的节点间反复横跳。fallback 则严格尊重你排好的先后顺序，只要一号节点在线就绝不换路，直到故障才无缝退到二号备用节点。对注重出口稳定的工具和长连接应用来说，fallback 往往比 url-test 更让人省心。',
    },
    {
      q: '为什么我在远程规则里加了域名，实际访问却完全没有走指定的策略组？',
      a: '最常见的两个原因是规则顺序被提前拦截，以及远程规则尚未刷新成功。规则是从上往下匹配且命中即止，请检查前面是否已存在覆盖相同域名后缀或关键字的条目；同时进入远程规则详情页手动点一次更新，并对照仪表盘里的实际请求域名（很多 App 使用独立的 API 子域名而非主站域名）核验。',
    },
    {
      q: '给策略组添加太多远程规则文件会拖慢 iPhone 上网速度吗？',
      a: '真正拖慢速度和引发闪退的通常不是规则组数量本身，而是引入了动辄数十万行的庞大明文规则列表以及彼此重叠的正则条目。在移动端建议按需挑选精简高效的分流清单，把不用的地区与冷门分类及时剔除，同时尽量为 IP-CIDR 规则添加 no-resolve 标志，避免额外触发无谓的 DNS 等待。',
    },
  ],
  relatedLinks: [
    { label: '返回 Loon 详情页', path: '/clients/loon/' },
    { label: '第 1 篇：正版安装与订阅导入', path: '/clients/loon/install-and-node-subscription/' },
    { label: '第 3 篇：插件生态与脚本权限', path: '/clients/loon/plugin-ecosystem-and-scripts/' },
    { label: '对比 Surge 策略架构', path: '/clients/surge/' },
    { label: '对比 Quantumult X', path: '/clients/quantumult-x/' },
  ],
};
