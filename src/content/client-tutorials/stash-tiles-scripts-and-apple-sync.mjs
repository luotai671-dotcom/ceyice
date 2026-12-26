export default {
  code: 'CY-CT-STH3',
  clientId: 'stash',
  seriesOrder: 3,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/stash/',
  activeNavPath: '/clients/',
  url: '/clients/stash/tiles-scripts-and-apple-sync/',
  category: 'Stash',
  badge: '磁贴同步',
  verifiedAt: '2026-12-26',
  title: 'Stash Dashboard 状态磁贴、脚本扩展与 iCloud 多端同步',
  seoTitle: 'Stash Dashboard 状态磁贴、脚本扩展与 iCloud 多端同步｜机场测一测',
  metaDescription: '详解 Stash 首页 Tiles 状态磁贴与折叠磁贴用法、script-providers 脚本接口以及 Mac/iPhone/iPad 间安全使用 iCloud 同步防冲突的实操流程。',
  summary: '聚焦 Stash 最具辨识度的两大原生体验——基于 JavaScript 的 Dashboard 状态磁贴与苹果 iCloud 多端配置协同。文章给出轻量状态探测磁贴配置示例、脚本权限边界控制及“单机主改”防冲突同步工作流。',
  geoSnapshot: {
    whatIsIt: '指导用户以低开销方式定制 Stash 首页状态磁贴并安全打通 Mac、iPhone 与 iPad 之间 iCloud 同步的进阶实践教程。',
    publicFacts: 'Tiles 由 JavaScript 脚本驱动并支持 tiles 与 script-providers YAML 配置以及 Collapsed Tiles 折叠磁贴；脚本常用 $done、$persistentStore 与 $argument 接口；iCloud 同步依托同一苹果账户容器实现。',
    checkFocus: '控制磁贴 refresh interval 避免高频外部请求，核查第三方脚本来源与外发行为，并在 iCloud 同步中坚持单一主改设备原则防止旧缓存覆盖。',
    basis: '依据 stash.wiki 中 Tiles、Script Providers 及 iCloud 同步公开文档规范整理。',
    unknowns: '自定义脚本查询外部接口的返回结构取决于第三方 API 稳定性，不同网络下 iCloud 推送延迟亦存在数秒到数分钟波动。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备与轻量化原则',
      paragraphs: [
        '打开 Stash 首页仪表盘时，除了顶部的实时速率曲线和策略开关，最吸引人的就是下方排列整齐的状态磁贴（Tiles）。很多人初次接触就被社区里五花八门的卡片截图吸引，恨不得一口气挂上十几个节点检测、汇率看板、流量进度条和平台解锁状态磁贴；但真正用上一周后就会发现，手机电量掉得更快，打开主面板也常出现转圈卡顿。',
        '所以在使用磁贴与脚本之前，先确立两条非常朴素的准备原则：第一，磁贴只放你每天打开应用时确实需要一眼确认的少数指标（例如当前出口地区或某个备用服务连通性），通常两到三个足矣；第二，多端同步前确保 Mac、iPhone 和 iPad 登录的是同一个本人自持的 iCloud 账户，并且已在系统设置里为 Stash 打开了 iCloud 云盘同步开关。',
      ],
      list: [
        '已完成基础订阅导入，并掌握新建独立 `.stoverride` 覆写文件的方法（磁贴推荐写进覆写中便于随时开关）。',
        '在所有需要协同的苹果设备上确认登录同一 iCloud 账户，网络连通且剩余云空间充足。',
        '明确打算展示的状态信息来源，优先选用只返回精简 JSON 或纯文本的轻量化探测接口。',
        '提前决定哪一台设备担任“主修改端”（通常推荐屏幕更大、打字更顺手的 Mac 或 iPad）。',
      ],
    },
    {
      id: 'env',
      heading: '适用环境与脚本磁贴分类对照',
      paragraphs: [
        'Stash 的 JavaScript 引擎覆盖多个运行位置，不同形态的脚本对后台电量、内存峰值与隐私边界的影响差异很大。在决定往配置里添加新脚本之前，先对照下表认清它属于哪一类、会在什么时候被触发执行。',
      ],
      table: {
        headers: ['脚本/磁贴形态', '配置段位置', '主要触发时机', '功耗与内存影响'],
        rows: [
          ['标准 Dashboard 磁贴', 'tiles + script-providers', '打开主页、下拉刷新或到达设定 interval', '低至中等，取决于接口数量与超时设定'],
          ['折叠磁贴（Collapsed Tiles）', 'tiles 相关精简展示位置', '在代理详情或可用性检查菜单按需展开查看', '极低，适合存放低频排障探测卡片'],
          ['定时任务脚本', 'cron / script-providers', '按计划周期在后台执行', '中等，移动设备应尽量减少高频定时任务'],
          ['HTTP 请求重写脚本', 'http-rewrite / script-providers', '每次命中指定 URL 或 MITM 主机名时触发', '较高，需谨慎控制匹配范围防耗电与隐私泄露'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '详细操作步骤：配置磁贴并打通 iCloud 同步',
      paragraphs: [
        '把状态磁贴封装进独立的 `.stoverride` 文件有两个明显好处：既不会随着机场订阅更新而消失，又能在某天接口失效或怀疑它拖慢界面时一键停用。下面按顺序完成磁贴挂载与跨端 iCloud 同步设置。',
      ],
      ordered: [
        '在主修改设备（如 Mac）上新建一份名为“首页轻量状态磁贴”的本地 `.stoverride` 覆写文件，准备在其中同时声明 `tiles` 展示项与对应的 `script-providers` 数据源。',
        '为远程脚本填写可靠的 HTTPS 地址、合理的缓存更新周期（如 `interval: 86400`），并为磁贴本身设置克制的刷新间隔（如 `interval: 600`），避免每次切回应用都频繁重复探测。',
        '启用该覆写文件并回到首页，下拉刷新一次确认磁贴标题、文案与图标正常渲染；若一直停留在加载提示，检查脚本是否依赖特定外部域名以及该域名能否按当前规则正常访问。',
        '在 Mac 的 Stash 设置中确认开启 iCloud 同步，静待十到三十秒让本地新增的覆写文件完成云端上传，随后确保此时不要在手机上编辑同名文件。',
        '打开 iPhone 与 iPad 的 Stash，检查系统 iCloud 同步开关同样处于启用状态，手动下拉刷新配置与覆写列表，确认刚才的磁贴覆写已完整出现并按需开启生效。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：编写低频网络状态磁贴与脚本骨架',
      paragraphs: [
        '假设一名经常往返办公室与咖啡馆的 MacBook 与 iPhone 用户，希望在首页一眼看到当前出口是否稳定，同时又不想引入几百行看不懂的第三方远程大脚本。他可以编写一段仅二十余行、只调用内置基础 API 的极简脚本，把它放进自己的私有测试覆写里调试。',
        '下面的示例演示了 `tiles` 块、`script-providers` 的 `payload` 内联调试模式，以及 `$done` 与 `$argument` 接口的基本协作方式。实际接入外部状态查询时，再把 `payload` 替换为审阅过源码的 `url` 远程引用即可。',
      ],
      codeBlock: `name: 首页轻量状态磁贴
desc: 以低频刷新展示当前环境摘要，便于快速确认配置是否就绪

tiles:
  - name: env-status-tile
    interval: 600
    title: "当前网络环境"
    content: "正在检查状态..."
    argument: "tag=主力分流"

script-providers:
  env-status-tile:
    interval: 86400
    payload: |
      const arg = typeof $argument === "string" ? $argument : "";
      const tag = arg.includes("tag=") ? arg.split("tag=")[1] : "默认模式";
      const now = new Date();
      const timeStr = now.toTimeString().slice(0, 5);
      $done({
        title: "环境巡检 · " + tag,
        content: "最近触发：" + timeStr + "\\n状态：本地覆写正常加载",
        icon: "checkmark.shield.fill",
        "icon-color": "#2E7D6F"
      });`,
    },
    {
      id: 'config-notes',
      heading: '核心脚本 API 与 iCloud 防冲突准则说明',
      paragraphs: [
        '在 Stash 的脚本运行环境里，三个最常用的基础接口分别是：`$done(value)` 用来结束本次脚本并向磁贴界面交回渲染对象；`$persistentStore` 用来轻量读取或保存少量的跨次运行状态（切忌拿来塞入大体积缓存字符串）；`$argument` 则用来从 YAML 里把自定义标签或参数传进同一份复用脚本中，从而免去为了改一个标题复制两份代码。',
        '同步层面最容易踩的坑则是把 iCloud 当成实时协同白板。苹果云盘本身面向异步文件同步设计，并不提供代码仓库那样严谨的行级合并。想要长期安稳不丢配置，请对照以下分工纪律操作：',
      ],
      list: [
        '单机主改原则：所有对 `.stoverride`、规则集合路径与磁贴脚本的结构性修改统一在 Mac（或选定的主力机）上完成，手机与平板只负责读取结果和临时切换节点。',
        '避免离线双改：在飞机模式或地铁弱网下切勿同时打开 iPhone 和 iPad 编辑同一份覆写，联网恢复时容易产生旧时间戳文件反向覆盖或多余冲突副本。',
        '命名清晰可辨：同步文件统一采用简短无特殊字符的英文或中文名称，避免和第三方远程覆写使用完全相同的内部标识名。',
        '区分本地与临时配置：调试用的临时测试配置尽量放在“仅本地”目录并单独备注，待稳定后再挪入同步主力覆写中。',
      ],
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：磁贴卡加载与同步延迟',
      paragraphs: [
        '磁贴与 iCloud 都属于依赖异步回调的功能，出问题时界面往往不会直接弹报错，而是表现为一直显示默认文案或者另一台设备迟迟看不到新文件。以下四条排查线索覆盖了最常见的现象。',
      ],
      list: [
        '磁贴始终停在“正在检查状态...”：重点检查脚本末尾是否在异常分支漏掉了 `$done()` 回调，或者脚本内请求了超时接口未设超时上限，导致引擎挂起等待。',
        '远程脚本更新后界面依然显示旧外观：`script-providers` 默认受 `interval` 缓存周期控制，排查时可手动在脚本管理中触发一次强制更新，或确认远程 CDN 缓存是否尚未刷新。',
        'Mac 改完一小时 iPhone 仍没同步过来：依次检查两台设备的 iCloud 云盘开关、Stash 专属同步开关、是否处于低电量模式导致后台同步挂起，以及剩余 iCloud 存储空间是否已爆满。',
        '出现重复覆写或莫名回退成昨天的规则：大概率发生过双机同时编辑冲突，先暂停开启旧副本，核对文件修改时间保留正确版本，其余过期冲突文件导出备份后再删除清理。',
      ],
    },
    {
      id: 'security',
      heading: '安全注意事项：控制脚本外联与凭据范围',
      paragraphs: [
        '状态磁贴脚本看似无害，但一旦从网上复制未经审阅的远程 `.js` 链接，脚本完全可以向作者指定的外部接口发起请求，甚至利用 `$persistentStore` 长期留存某些信息。因此在接入任何流量查询、账户余量或节点探测类磁贴时，务必弄清它到底需要哪些输入参数，绝对不要在第三方磁贴的 `argument` 字段中直接明文填入机场主密码或完整后台登录 Cookie。',
        '同步维度上也要记住，iCloud 容器里存放的配置文件往往附带你的远程订阅链接与自定义规则。务必给本人 Apple ID 开启双重认证并妥善保管恢复密钥，绝不在借用他人或公共体验的 Mac 上登录并同步你的个人 Stash 配置数据。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '仪表盘磁贴与 iCloud 同步恰恰体现了 Stash 在苹果原生体验上的差异化用心：前者把原本藏在日志深处的网络摘要变成一眼可读的轻量卡片，后者则让一台设备上打磨成熟的规则体系自然流淌到身边的其他屏幕。只要坚持“少量高频磁贴、审阅脚本源码、低频刷新周期”以及“单机主改防冲突”的工程纪律，你就能在美观、省电与数据安全之间拿到相当舒服的平衡点。下一篇我们将进一步深入 DNS 解析机制与 iOS 后台内存上限调优，解决老机型息屏断流的顽疾。',
      ],
    },
  ],
  faq: [
    {
      q: '把第三方远程磁贴加进首页，它会不会读取我其他 App 的聊天记录或密码？',
      a: '普通 Dashboard 状态磁贴脚本运行在 Stash 提供的受限 JavaScript 沙盒里，无法直接读取微信、备忘录或其他独立 App 的本地数据。但它依然能够发起网络请求并读取配置传入的参数，因此如果你把机场订阅 Token 或隐私密钥错填进了不可信脚本的参数里，同样会造成凭据泄露。',
    },
    {
      q: '为什么我在磁贴里把 interval 设成 10 秒，手机还是没有每秒实时刷新？',
      a: '这是出于系统续航和脚本并发控制的合理限制。即使把配置里的间隔写得很短，在 iOS 后台挂起或未停留在首页视图时，脚本也不会持续高频轮询外部服务器。对于状态摘要和出口地区信息，建议把 interval 维持在 300 到 600 秒以上，需要立刻查看最新结果时手动下拉刷新一次更省电。',
    },
    {
      q: '开启 iCloud 同步之后，在公司 Mac 上选中的节点会不会自动同步切换 iPhone？',
      a: 'iCloud 同步的核心对象是配置文件、覆写文件与相关资源模板，而不是强制把所有设备的瞬时运行开关或正在使用的单个临时出口强行锁死一致。这样设计反而更合理——你可以在公司 Mac 上固定开发地区节点，同时让出门在外的 iPhone 保持自动优选或蜂窝节能策略。',
    },
  ],
  relatedLinks: [
    { label: '返回 Stash 详情页', path: '/clients/stash/' },
    { label: '上一篇：规则覆写与策略组编排', path: '/clients/stash/rules-overrides-and-policy-groups/' },
    { label: '下一篇：DNS 与内存上限调优', path: '/clients/stash/dns-memory-limit-and-tuning/' },
    { label: 'macOS 客户端专区', path: '/clients/macos/' },
    { label: 'iPadOS 客户端专区', path: '/clients/ipados/' },
  ],
};
