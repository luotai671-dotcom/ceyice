export default {
  code: 'CY-CT-MP4',
  clientId: 'mihomo-party',
  seriesOrder: 4,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/mihomo-party/',
  activeNavPath: '/clients/',
  url: '/clients/mihomo-party/node-groups-and-policies/',
  category: 'Mihomo Party（已更名 Clash Party）',
  badge: '策略组',
  verifiedAt: '2026-12-26',
  title: 'Mihomo Party（Clash Party）节点分组与策略组编排实战',
  seoTitle: 'Mihomo Party（Clash Party）节点分组与策略组教程｜机场测一测',
  metaDescription: '详述 Clash Party（原 Mihomo Party）select、url-test、fallback、load-balance 四类策略组机制、真实延迟测速方法、正则自动归组及 Smart Core 调度边界。',
  summary: '面向拥有数十乃至上百个节点的用户，系统讲解如何在 Clash Party 中合理搭配手动锁区、自动择优、故障转移与负载均衡四类策略组，结合正则筛选剔除高倍率及提醒杂项，并为 AI 平台与日常办公分配稳定独立的出站线路。',
  geoSnapshot: {
    whatIsIt: '解析 Clash Party（原 Mihomo Party）策略组卡片操作、节点测速含义与进阶自动分组编排方法。',
    publicFacts: 'mihomo 核心内置 select、url-test、fallback、load-balance 等标准策略组类型；Clash Party 提供卡片视图、组图标自定义以及可选 Smart Core 分支。',
    checkFocus: '区分端口探测与真实 URL 延迟、避免对需要稳定出口 IP 的平台套用高频 load-balance 或激进自动切换。',
    basis: '基于 mihomo proxy-groups 官方字段规范及 Clash Party 可视化面板交互特性编写。',
    unknowns: '不同机场对节点测速请求地址与高频并发探测存在限流策略，实际延迟波动受当地宽带与晚高峰拥堵共同影响。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：理清业务对出口稳定性的不同要求',
      paragraphs: [
        '面对机场订阅里动辄八九十个甚至上百个节点，如果把所有网站都塞进一个大杂烩手动列表里，每次遇卡顿就要翻半天页面；反过来，如果把所有流量全丢给自动测速组，AI 工具、代码托管平台或社交账号又容易因为出口 IP 频繁横跳而触发安全验证。合理的策略组编排，本质上是在**切换灵活性**和**出口稳定性**之间找到平衡点。',
        '开始动手前，先确认你的 Clash Party 已导入有效订阅且代理页能看到完整的策略组卡片；如果你打算通过覆写自建策略组，最好提前瞄一眼订阅里节点命名规律（例如是否带有「香港」「日本」「美国」「新加坡」或倍率标签 `2x`、`0.5x`）。',
      ],
      list: [
        '打开代理页面观察当前已有策略组结构，区分哪些是总控组、哪些是业务分流组、哪些是地区子组。',
        '确定需要**固定出口国家**的敏感应用清单（如 AI 平台、跨境办公账号、支付或银行门户）。',
        '记录机场说明中标记的高倍率或限速节点命名规则，方便后续用正则过滤掉，避免误选烧流量。',
        '保持默认稳定版 mihomo 内核进行学习与测试，待熟悉基础机制后再按需评估 Smart Core 选项。',
      ],
    },
    {
      id: 'environment',
      heading: '适用环境与四大标准策略组定位',
      paragraphs: [
        'Clash Party 代理面板里那一张张可展开、带延迟数字与自定义图标的卡片，底层对应的正是 mihomo 的四类经典 `proxy-groups`。弄清各自触发机制，就不会在遇到节点失联或账号风控时用错组类型。',
      ],
      table: {
        headers: ['策略组类型', '选路触发机制', '最佳适用场景', '常见踩坑点'],
        rows: [
          ['select（手动选择）', '完全听从用户手动点击切换，绝不擅自跳变', '总控开关、AI 平台专用、需保持单一 IP 会话的办公账号', '所选单节点挂掉后需人工干预，否则对应业务断流'],
          ['url-test（自动测速）', '按间隔请求测试 URL，自动选取延迟最低节点', '日常网页检索、普通视频浏览、无 IP 黏性要求的低倍率子组', '容差过小会在两个节点间反复横跳，高频探测易耗流量'],
          ['fallback（故障转移）', '按顺序固定使用首个可用节点，仅在彻底超时时切下一个', '重视连接连续性的开发终端、SSH 保活或主备双线路切换', '默认第一顺位节点只要没彻底断连，即便变慢也不会自动换'],
          ['load-balance（负载均衡）', '按散列或轮询将并发连接分散至多个节点', '纯静态大文件下载或无登录态的并发抓取场景', '极易触发依赖单 IP 会话验证的网站掉线与风控警告'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '详细操作步骤：测速筛选与分层卡片维护',
      paragraphs: [
        '在日常不改代码的前提下，利用 Clash Party 自带的代理页卡片即可完成绝大多数节点治理动作，操作过程清晰直观。',
      ],
      ordered: [
        '进入代理页面，先将面板视图切换为适合本机屏幕宽度的列数，点击顶部延迟排序或延迟探测按钮，对目标策略组执行一次**真 URL 延迟测试**。',
        '等待探测结果刷新后，留意那些显示 timeout 或红色高延迟的条目，不要只凭一次低数字就下结论，建议在晚高峰 20:00—23:00 再测一次复核稳定性。',
        '为总控主组选定明确倾向：若希望省心，指向包含低倍率港/台/新/日节点的 `fallback` 或 `url-test` 子组；若经常使用指定地区服务，则直接手动锁定对应地区子组。',
        '找到机场提供的 AI 专用、流媒体或开发者策略组，把它们锁定在干净、延迟适中且长期稳定的**单个节点或单地区子组**上，避免和总控自动组混用。',
        '如订阅包含超过一百个节点，可在设置或 Sub-Store 中启用关键字正则筛选，把「剩余流量」「到期提醒」「官网域名」等非节点信息条目隐藏，界面瞬间清爽许多。',
        '在 Clash Party 设置中检查是否需要自定义组延迟测试地址（例如响应轻快的标准 `generate_204` 接口）及合理超时时间，确保测速数字能反映真实连通质量。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：构建“日常主备 + AI 锁区”的双层策略组',
      paragraphs: [
        '很多进阶用户在 Clash Party 中使用 YAML 覆写或 JS 覆写，最经典的结构莫过于两层架构：下层按国家地区建立自动筛选子组（配合正则自动吸收每次订阅更新的新节点），上层建立按业务命名的 `select` 手动策略组。这样无论机场哪天新增或下线节点，你的策略组都不必重新手工勾选。',
        '此外，Clash Party 的特色之一是提供了可选的 **Smart Core** 内核分支，它会引入历史延迟、成功率和权重评估来辅助自动挑节点。对于不想折腾手动选路的普通用户有一定吸引力；但如果你同时需要做严格的分流核查、AI 固定出口或对比机场单节点真实质量，仍建议优先在标准 mihomo 内核下使用下述清晰可控的 `select` + `fallback` 组合。',
      ],
      codeBlock: `# 示例：在 mihomo 配置或覆写中编排两层清晰策略组
proxy-groups:
  # 上层：面向业务的手动总控与专项锁区组
  - name: 日常出海
    type: select
    proxies:
      - 亚洲低延迟自动
      - 亚洲主备切换
      - 美国稳定手动
      - DIRECT

  - name: AI专用组
    type: select
    proxies:
      - 美国稳定手动
      - 新加坡节点组

  # 下层：利用 include-all 与正则 filter 动态纳管订阅节点
  - name: 亚洲低延迟自动
    type: url-test
    include-all: true
    filter: "(?i)(香港|HK|台湾|TW|新加坡|SG|日本|JP)"
    exclude-filter: "(?i)(官网|到期|流量|倍率|[3-9]x|10x)"
    url: "https://www.gstatic.com/generate_204"
    interval: 600
    tolerance: 80

  - name: 亚洲主备切换
    type: fallback
    include-all: true
    filter: "(?i)(香港|HK|新加坡|SG)"
    url: "https://www.gstatic.com/generate_204"
    interval: 300

  - name: 美国稳定手动
    type: select
    include-all: true
    filter: "(?i)(美国|US|洛杉矶|圣何塞)"`,
    },
    {
      id: 'config-notes',
      heading: '策略组参数调优与 Smart Core 使用说明',
      paragraphs: [
        '写好策略组只是第一步，几个容易被忽略的小参数直接决定了日常是否频繁断连、是否偷跑流量以及界面是否卡顿。',
      ],
      list: [
        '**`tolerance`（容差）别设太小**：在 `url-test` 组里，把容差设在 `50–100ms` 比较理性。如果设成 `0` 或 `10ms`，两个延迟都在 60ms 左右的节点会因为轻微抖动而频繁切换，反而打断下载与视频缓冲。',
        '**`interval`（测速间隔）适度拉长**：`interval: 300` 至 `600` 秒足以感知真实断流。设为十几秒一次不仅没意义，还会在拥有几十个节点的订阅上制造大量背景探测请求，甚至引起机场风控或浪费按量计费流量。',
        '**`lazy: true` 按需探测**：在非活跃使用的备选子组上保持懒加载（未选中时不主动发探测包），既省本地电量和宽带，也让连接日志更干净。',
        '**图标与卡片美学管理**：Clash Party 允许为策略组关联简洁的图标链接，但注意避免引用国内直连慢或已经失效的图床，以免每次展开代理页卡顿。',
      ],
    },
    {
      id: 'troubleshooting',
      heading: '常见策略组与测速异常解决',
      paragraphs: [
        '当你发现策略组里数字一片红、手动切换似乎没生效，或者某个国家子组干脆是空的，通常可以按以下对照表快速排查。',
      ],
      table: {
        headers: ['故障现象', '核心原因定位', '解决动作'],
        rows: [
          ['新建的正则子组显示空列表（0 节点）', '正则表达式与机场节点实际中文/英文命名不匹配，或漏写 include-all', '核对真实节点名称并加上 include-all: true，测试时先放宽 filter 规则'],
          ['所有节点测速显示超时但浏览器能开网页', '默认测试 URL 被阻断、目标站返回非期望状态码或测试超时太短', '将测速 URL 换为轻量可达的 generate_204 接口并把超时调至 5000ms'],
          ['明明切了节点但网站 IP 还是没变', '浏览器复用旧的 HTTP/2 或长连接、规则命中了另一策略组', '前往连接视图搜索域名核对真实链路，断开旧连接后刷新页面'],
          ['AI 或办公账号频繁弹验证码要求重登', '对应策略组指向了高频 url-test 或 load-balance 组导致 IP 跳变', '新建或改用 select 手动组固定单一地区的低抖动节点'],
          ['启用 Smart Core 后想恢复传统精确手动控制', '智能评估机制与常规排障预期不一致', '在内核设置切回标准 mihomo 稳定版并重新加载当前配置'],
        ],
      },
    },
    {
      id: 'security',
      heading: '节点分组与测速过程中的安全注意事项',
      paragraphs: [
        '在策略组测速方面要小心“测速 URL 隐私”与“高倍率陷阱”。首先，建议只使用标准公开的无追踪探测地址（例如通用的 `generate_204` 链接）作为延迟测试源，不要填入带有个人账号令牌的网站接口，以免高频探测触发站点安全锁号。其次，若通过外部 JS 脚本自动重构策略组，务必检查脚本的 `filter` 与 `exclude-filter` 逻辑，防止误把高倍率甚至未授权的第三方外部测试节点编排进日常默认组里。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        'Clash Party（原 Mihomo Party）强大的可视化策略组面板不是拿来凑热闹的，合理分层就能彻底告别“一百个节点翻到眼花”的窘境。日常只需牢记一条黄金原则：**有会话黏性和风控要求的业务交给 `select` 锁区，无状态通用浏览交给容差合理的 `url-test` 或稳健的 `fallback`，并把 `interval` 与 `tolerance` 设在克制区间**。下一步，我们将深入需要更高权限的虚拟网卡（TUN）模式与跨平台授权机制。',
      ],
    },
  ],
  faq: [
    {
      q: '在 Clash Party 里测试延迟数字只有 40ms，为什么看高清视频却很卡？',
      a: '因为延迟探测只发送一个极小的 HTTP 请求来衡量往返响应速度（首包耗时），并不代表这条线路在持续大吞吐场景下拥有充足带宽或低丢包率。尤其在晚高峰时段，部分中转节点可能空载延迟好看但下载速率严重拥塞。判断视频流畅度应结合实际起播耗时和持续播放卡顿情况，切忌唯低毫秒数字论英雄。',
    },
    {
      q: '如果我的订阅里只有二十来个节点，还有必要折腾正则自动分组吗？',
      a: '完全没有必要强行折腾。如果节点总数少、机场本身已经按香港、日本、美国等地区建好了清晰策略组，直接沿用原订阅结构并配合手动锁区就非常高效。正则自动分组主要针对同时合并了多家机场、节点总数超过七八十个且频繁变动的重度用户，按需引入才不会徒增维护负担。',
    },
    {
      q: 'url-test 和 fallback 到底哪一个更适合放在日常主策略组里？',
      a: '取决于你更看重“速度最快”还是“连接不断”。如果主要用于查资料、看网页，希望系统自动帮你挑一个相对响应快的节点，容差设在 `80ms` 以上的 `url-test` 很舒服；如果你常开着 SSH 终端、远程桌面或在线会议，最怕节点之间跳来跳去导致长连接断线，那么只有当前节点彻底不可用才切换的 `fallback` 会更安稳。',
    },
    {
      q: '为什么我把某个策略组改成了 load-balance 后网银和 AI 站点同时报错？',
      a: '负载均衡会把同一秒钟发出的多张图片、接口与认证请求分散送往不同出口 IP 的节点。现代风控系统一旦检测到同一个登录会话在瞬间来自两个甚至多个不同城市和自治系统，会立刻怀疑遭遇会话劫持并强制退出或封禁请求。因此 load-balance 绝不适合有登录状态的日常上网业务。',
    },
  ],
  relatedLinks: [
    { label: '返回 Mihomo Party（Clash Party）详情页', path: '/clients/mihomo-party/' },
    { label: '上一篇：代理模式与规则配置', path: '/clients/mihomo-party/proxy-modes-and-rules/' },
    { label: '下一篇：TUN 模式及权限配置', path: '/clients/mihomo-party/tun-mode-and-permissions/' },
    { label: '订阅导入与 Sub-Store 合并', path: '/clients/mihomo-party/subscription-and-profile-mgmt/' },
    { label: '日志分析与故障排查', path: '/clients/mihomo-party/logs-and-troubleshooting/' },
    { label: '对比轻量方案 Clash Verge Rev', path: '/clients/clash-verge-rev/' },
  ],
};
