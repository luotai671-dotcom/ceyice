export default {
  code: 'CY-CT-MP8',
  clientId: 'mihomo-party',
  seriesOrder: 8,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/mihomo-party/',
  activeNavPath: '/clients/',
  url: '/clients/mihomo-party/backup-and-clash-party-updates/',
  category: 'Mihomo Party（已更名 Clash Party）',
  badge: '备份更新',
  verifiedAt: '2026-12-26',
  title: 'Mihomo Party（Clash Party）配置备份、WebDAV 同步与安全更新指南',
  seoTitle: 'Mihomo Party（Clash Party）配置备份与更新教程｜机场测一测',
  metaDescription: '全面掌握 Clash Party（原 Mihomo Party）内置 WebDAV 多机同步备份、本地归档清单、主程序与 mihomo/Geo 数据库独立升级步骤，以及防假冒更新核验准则。',
  summary: '为你建立长期省心的 Clash Party 桌面维护体系：从配置 HTTPS WebDAV 跨设备云端备份、区分软件本体与内核及 Geo 数据的独立升级节奏，到辨别旧名 Mihomo Party 假冒升级源并保留稳定版应急回滚方案的完整实操手册。',
  geoSnapshot: {
    whatIsIt: '指导用户为 Clash Party（原 Mihomo Party）构建可回溯的 WebDAV 与本地备份机制，并规范执行主程序及内核安全更新。',
    publicFacts: 'Clash Party 内置 WebDAV 一键备份与恢复功能，并支持在设置中分别维护主程序（mihomo-party-org/clash-party）、mihomo 内核及 Geo 数据库更新。',
    checkFocus: '核验升级源指向 clash-party 官方迁移仓库、WebDAV 务必使用 HTTPS 与应用专用密码、跨大版本更新前先导出本地备份。',
    basis: '依据 clashparty.org 公开的 WebDAV 特性与开源桌面软件生命周期维护最佳实践整理。',
    unknowns: '第三方免费 WebDAV 服务商可能存在单日请求次数限流或可用性波动，关键备份建议同时保留一份离线本地副本。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：梳理哪些资产值得备份',
      paragraphs: [
        '辛辛苦苦花了一下午调通双机场 Sub-Store 合并、打磨好了公司内网 `+rules:` 覆写和 DNS 跳过名单，如果不做备份，一旦重装系统、换新电脑或者大版本升级冲突，所有心血都要从头来过。在搭建备份体系前，先认清 Clash Party 中真正宝贵的配置资产有哪些：**订阅元数据（URL 与更新周期）、YAML 与 JavaScript 覆写脚本、Sub-Store 本地配置、应用核心偏好设置**；至于动辄几十兆的临时日志文件、网络测速缓存以及随时能重新拉取的远程节点明细，其实完全没必要塞进备份包里。',
        '同样重要的是心理预期：WebDAV 云端备份虽然极其方便，但它本质上承载了你的订阅 Token 凭据。因此在准备账号时，务必挑选支持完整 **HTTPS** 加密传输、允许签发**独立应用专用密码**的服务商（例如支持 WebDAV 的正规网盘或自建 Nextcloud），绝不要图省事去连来源不明的免费公共网盘或明文 HTTP 地址。',
      ],
      list: [
        '在 WebDAV 服务商后台单独创建一个专供 Clash Party 使用的二级目录（例如 `/clash-party-backup`）。',
        '单独生成一份随机强密码的**应用专用密码**，不要直接填入网盘主账号登录密码。',
        '检查当前 Clash Party 各项功能是否处于健康稳态——永远在“工作正常”时做基准备份，别等报错了才想起来导出。',
        '提前在浏览器收藏 `github.com/mihomo-party-org/clash-party/releases` 作为唯一官方升级核验书签。',
      ],
    },
    {
      id: 'environment',
      heading: '适用环境：四种常见升级与备份对象分工',
      paragraphs: [
        '许多新手以为点一次“检查更新”就把软件里所有东西都升到最新了，其实在 Clash Party 中，主界面程序、mihomo 核心、Geo 规则数据以及本地配置各有各的更新节奏，分开维护反而最安全。',
      ],
      table: {
        headers: ['维护对象', '建议更新或备份频率', '主要风险与影响', '推荐策略'],
        rows: [
          ['WebDAV / 本地配置备份', '每次修改覆写后手动一次，或按周定期备份', '凭据泄密或两台电脑相互覆盖旧版本', 'HTTPS + 专用密码，保留一份离线副本'],
          ['Clash Party 主程序', '关注官方正式版（非 Pre-release）按月检查', '大版本更名或目录变更可能触发覆盖异常', '更新前先关 TUN 并备份，核验官方源'],
          ['mihomo 核心二进制', '日常稳定版够用；遇新协议报错再按需升级', '预览版可能变更个别冷门配置字段', '除非明确需要新特性，否则锁定稳定版'],
          ['GeoIP / GeoSite / MRS 数据库', '每周至每月更新一次即可', '长期不更新会导致新上线国内域名误分流', '确认更新源代理可达，更新后留意重载报错'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '详细操作步骤：配置 WebDAV 备份与规范升级软件',
      paragraphs: [
        '按照“先备份、后升级、再回归验证”的标准运维三步曲，你可以把任何一次跨版本切换的风险压到最低。',
      ],
      ordered: [
        '打开 Clash Party 的 WebDAV 备份设置面板，填入以 `https://` 开头的完整服务地址、独立备份路径、账户名以及刚刚生成的应用专用密码。',
        '点击一次**备份**动作，随后登录网盘网页端或客户端，亲眼确认目标目录里确实生成了最新的归档压缩包文件（不要只看界面弹窗提示就以为万无一失）。',
        '顺手导出一份本地离线备份文件或纯文本覆写清单，存放在自己电脑的加密文档目录中，作为云端服务抽风时的双保险。',
        '执行软件或内核升级前，**先关闭系统代理与 TUN 虚拟网卡**，再点击检查更新；如使用自动更新遇到下载卡顿，直接打开收藏的 `mihomo-party-org/clash-party` Releases 页面手动下载正式版安装包。',
        '对比新版更新日志（Release Notes），重点扫一眼是否存在破坏性变更（Breaking Change）、目录迁移说明或更名提示，确认无误后再执行安装覆盖。',
        '升级完毕首次启动，核对版本号、内核版本、订阅列表与覆写条目是否完整，随后分别访问一个国内站点和一个海外站点完成回归确认。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：办公室台式机与家里笔记本的双机同步',
      paragraphs: [
        '设想一位工程师平时在公司 Windows 台式机上维护 Clash Party 规则，晚上回家想在自己的 macOS 笔记本上保持一模一样的订阅和自定义分流。借助内置 WebDAV，这一过程既不用拿 U 盘拷来拷去，也不必把配置文件发进聊天软件文件传输助手里。',
        '正确操作纪律是**“单机主编辑、另一机只拉取”**：周五下班前在公司电脑改完覆写并验证无误，点击 WebDAV 备份上传最新归档；回到家打开 Mac 笔记本上的 Clash Party，先确认两台机器的软件主版本不要相差太大，然后执行 WebDAV **恢复**。恢复完成后，重点只复核两项与硬件平台强相关的参数——macOS 的 TUN 授权状态，以及 `PROCESS-NAME` 规则是否需要区分 Windows 的 `.exe` 后缀与 macOS 进程名，其他域名分流、DNS 策略和订阅列表即可无缝衔接。',
      ],
      codeBlock: `# 示例：跨平台备份检查清单（可保存为个人维护备忘）
# 1. WebDAV 地址核验（必须 HTTPS，避免明文传输）
WebDAV URL: https://dav.example-cloud.com/dav/clash-party-backup/
Auth User : your-account@example.com
Auth Pass : <单独生成的应用专用密码，非主密码>

# 2. 跨 Windows/macOS 同步后必查差异项：
- TUN 堆栈与系统权限（Windows UAC/WinTun vs macOS LaunchDaemon）
- 进程规则差异（Windows *.exe vs macOS 进程名）
- 公司内网 DNS 策略（家用网络下不可达 10.x 内网 DNS 时需切换或容错）
- 局域网共享监听（外带笔记本在公共 Wi-Fi 务必保持关闭）

# 3. 回滚准备：保留上一个稳定版安装包文件名与本地配置快照
# 例如：clash-party-prev-stable-backup.zip（仅留本地受控目录）`,
    },
    {
      id: 'config-notes',
      heading: '长期维护配置说明：内核升级节奏与回滚底线',
      paragraphs: [
        '代理软件并不遵循“追新越快越好”的法则，尤其是同时兼顾办公与开发的桌面主力机，稳定性永远排在猎奇新功能之前。',
      ],
      list: [
        '**谨慎切换 Pre-release 预览版**：主程序或内核的 Alpha/Preview 版本常用于验证新特性，偶尔伴随启动崩溃或规则解析兼容变化。没有明确排障需求时，坚持使用 GitHub 标注为 `Latest` 的正式发布版。',
        '**学会保留上一版本安装包**：如果你已经习惯某版非常稳定，每次手动大升级前别急着清空下载目录里的旧版安装器。一旦新版出现不可接受的兼容回归，断网重装回旧版只要三十秒。',
        '**旧名 Mihomo Party 镜像辨伪**：虽然项目早已迁至 `mihomo-party-org/clash-party`，但部分第三方更新源或历史脚本可能仍指向旧链接。如果某天软件弹窗引导你跳转到一个拼写怪异的陌生网站下载所谓“新版加速包”，立刻取消并回官方 GitHub 核验真伪。',
        '**同步留意机场公告**：有些连接突然中断并非 Clash Party 升级导致，而恰逢机场更新了新协议规范（例如需要更新的 mihomo 核心版本），此时按官方说明顺势升级稳定版核心即可迎刃而解。',
      ],
    },
    {
      id: 'troubleshooting',
      heading: '备份与更新过程中常见故障解决',
      paragraphs: [
        'WebDAV 报错和跨版本覆盖失败是维护阶段最常碰到的两类麻烦，按下列对照表核查通常两分钟内就能理清。',
      ],
      table: {
        headers: ['常见异常', '背后原因', '解决措施'],
        rows: [
          ['WebDAV 备份报 HTTP 401 或 403', '误填了网盘登录主密码而非应用专用密码，或远端目录无写入权限', '重新生成专用密码并核对大小写与目标目录是否已提前创建'],
          ['WebDAV 报 HTTP 404 或超时', 'URL 末尾少了必要路径层级、填错了端口或被错误代理规则拦截', '在浏览器核对服务商官方 WebDAV 根地址，确认直连或代理通道可达'],
          ['跨机恢复后部分规则或软件打不开', '两台电脑大版本跨度太大，或直接覆盖了平台专属进程/权限配置', '升级两端至同一正式版，恢复后重点核对 TUN 开关与内网 DNS 策略'],
          ['软件内点击自动更新一直失败或卡在 0%', '本机网络拉取 GitHub Releases 受阻或系统代理配置冲突', '关闭或换用稳定节点，直接通过官方 Releases 页面手动下载覆盖安装'],
          ['覆盖升级后出现双图标或启动白屏', '旧版 Mihomo Party 未完全卸载或后台仍残留锁定的辅助进程', '完全退出全部相关进程，做好备份后卸载旧版并重新运行新版正式安装器'],
        ],
      },
    },
    {
      id: 'security',
      heading: '备份归档与版本升级的安全注意事项',
      paragraphs: [
        '无论本地备份文件还是 WebDAV 云端压缩包，实质上都等同于**你整套代理网络环境的钥匙串**，绝对不要直接传到公开 GitHub 仓库、公共图床或多人共享网盘文件夹里。如果某天你更换了电脑准备转卖或交还公司，除了卸载 Clash Party 外，务必在目标设备上**删除 WebDAV 授权与全部本地配置目录**，必要时到机场后台重置订阅 Token 并作废旧的 WebDAV 应用专用密码。对于开源软件的每一次大更新，始终保持“认准 `mihomo-party-org/clash-party`、核验 HTTPS 与正式版标签、先备份后覆盖”的纪律，就能把绝大多数供应链和假冒软件风险挡在门外。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '至此，关于 Mihomo Party（现已正式更名 Clash Party）的八篇系列深度教程全部完结：从核验官方更名安装起步，一路覆盖了订阅导入与内置 Sub-Store、规则分流、策略组编排、TUN 权限、DNS 调优、日志排查，直到今天的 WebDAV 双机备份与安全更新闭环。记住这套长期维护习惯：**稳字当头锁定正式版、HTTPS 专用密码管好云端备份、跨版本升级前先关代理留后路**，你的桌面代理环境就能长期保持干净、可控且省心。',
      ],
    },
  ],
  faq: [
    {
      q: '用 WebDAV 同步备份后，我在家里笔记本改了配置会自动实时推送到公司电脑吗？',
      a: '通常不建议把它当成类似文档协同软件的毫秒级实时双向同步，因为两台设备同时在线自动上传很容易互相覆盖产生版本冲突。更稳妥的工程习惯是把它用作按节点触发的快照备份：确定在主力机修改验证稳定后手动执行一次上传，需要同步的另一台电脑在启动或变更前执行一次恢复拉取，逻辑清晰且绝不会丢数据。',
    },
    {
      q: '旧版 Mihomo Party 导出的备份文件能直接恢复到最新版 Clash Party 里吗？',
      a: '大部分常规订阅信息、YAML 覆写和基础偏好的数据结构可以延续，但跨越 v2.0 更名大版本以及不同内核阶段后，个别 UI 选项或辅助服务字段可能已经重构。最稳妥的迁移方式是保留旧备份作为参考，在新版 Clash Party 上先手动验证订阅拉取，再逐段贴回自定义覆写脚本与 DNS 设置，避免一次性覆盖引起启动报错。',
    },
    {
      q: '如何判断某个第三方下载站提供的所谓 Clash Party 更新包是不是被篡改过的？',
      a: '最硬核的判断方法只有两条：第一，看下载链接域名是否直接来自 `github.com/mihomo-party-org/clash-party/releases` 官方页面；第二，比对官方发布说明里附带的 SHA256 哈希校验值是否与你本地下载的文件完全一致。凡是不提供官方源头跳转、要求额外安装不明“高速下载器”或弹出陌生广告的页面，一律直接关闭。',
    },
    {
      q: '如果有一天我不再使用 Clash Party，卸载前应该注意哪些收尾清理？',
      a: '先在软件内关闭系统代理与 TUN 虚拟网卡，再彻底退出托盘后台进程；确认浏览国内外网站均已正常直连后，通过系统控制面板或应用程序目录执行卸载；随后根据隐私需要清理残留用户配置目录与旧备份，若不再使用相应机场或云端同步，别忘了顺手在对应平台重置订阅链接并撤销旧的 WebDAV 应用专用密码。',
    },
  ],
  relatedLinks: [
    { label: '返回 Mihomo Party（Clash Party）详情页', path: '/clients/mihomo-party/' },
    { label: '上一篇：日志分析与故障排查', path: '/clients/mihomo-party/logs-and-troubleshooting/' },
    { label: '回到第 1 篇：安装及首次启动', path: '/clients/mihomo-party/install-and-first-launch/' },
    { label: '订阅导入与 Sub-Store 配置管理', path: '/clients/mihomo-party/subscription-and-profile-mgmt/' },
    { label: '对比轻量方案 Clash Verge Rev', path: '/clients/clash-verge-rev/' },
    { label: '返回客户端教程中心', path: '/clients/' },
  ],
};
