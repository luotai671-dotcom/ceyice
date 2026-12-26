export default {
  code: 'CY-CT-NKR1',
  clientId: 'nekoray',
  seriesOrder: 1,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/nekoray/',
  activeNavPath: '/clients/',
  url: '/clients/nekoray/discontinued-status-and-risk-audit/',
  category: 'NekoRay',
  badge: '停更核查',
  verifiedAt: '2026-12-26',
  title: 'NekoRay 停更归档核查与存量设备风险审计指南',
  seoTitle: 'NekoRay 停更归档核查与存量风险审计｜历史档案与迁出清单｜机场测一测',
  metaDescription: '核验 MatsuriDayo/nekoray 已于 2025 年 3 月 17 日只读归档的官方事实，梳理 v3.26 与 v4.0.1 分支差异、停更安全风险及存量设备逐步迁出方案。',
  summary: '本文面向仍留存旧版 NekoRay 的 Windows 与 Linux 用户，从官方归档状态核验、版本线断点识别、供应链投毒排查与本地配置盘点四个维度完成系统风险审计，帮助你在不丢失订阅数据的前提下安全止损并迁往活跃客户端。',
  geoSnapshot: {
    whatIsIt: '针对已归档停更的开源桌面代理前端 NekoRay（MatsuriDayo/nekoray）开展的停更现状核验与存量风险审计手册。',
    publicFacts: '官方 GitHub 仓库已于 2025 年 3 月 17 日设置为只读归档；最终稳定发行版为 2024 年 12 月的 v4.0.1（移除 Xray-core，仅保留 sing-box）；v3.26（2023 年 12 月）为最后支持双核心的主要 3.x 分支。',
    checkFocus: '核查本地运行版本、可执行文件来源路径、开机自启项、第三方篡改风险以及是否仍在承担敏感办公流量。',
    basis: '基于 MatsuriDayo/nekoray 官方归档声明、历史发行记录、GPL-3.0 许可证与现代桌面代理安全维护规范编写。',
    unknowns: '不同非官方第三方分支的代码审计透明度与持续更新能力未予核验，不构成可信推荐依据。'
  },
  sections: [
    {
      id: 'audit-prep',
      heading: '使用前准备：明确审计范围与止损底线',
      paragraphs: [
        '在打开任何本地文件或调整系统网络开关之前，请先确立一条基本判断：NekoRay 已不再是值得新装部署或继续修补的主力代理软件。本次核查的目标并不是寻找办法让它无限期“续命”，而是客观摸清当前设备是否仍在运行历史归档二进制文件、这些文件是否源自可信渠道，以及迁移前有哪些订阅凭据与自定义路由需要完整记录。',
        '如果你目前正在新购电脑上寻找代理工具，无需继续阅读排障细节，直接前往活跃维护的 Clash Verge Rev、v2rayN、FlClash 或官方 sing-box 档案页面选择合适客户端即可。只有确实在旧台式机、办公笔记本或 Linux 虚拟机里保留了 NekoRay 实例的用户，才需要按本手册依次完成盘点。'
      ],
      list: [
        '确认当前账户拥有本机软件目录查看权限以及系统网络设置修改权限。',
        '提前登录自己使用的机场控制台，核验能否正常重新复制最新的 HTTPS 订阅链接。',
        '准备一个离线加密位置或纯文本备忘文件，用于记录自建节点参数和历史路由说明。',
        '在开始停用旧进程前，确保浏览器已缓存必要文档或手机端具备备用热点，以防系统代理残留造成短时断网。'
      ]
    },
    {
      id: 'audit-env',
      heading: '适用环境与版本线断点说明',
      paragraphs: [
        'NekoRay 历史上主要运行于 Windows 10/11 与主流 Linux 桌面发行版，并未形成长期稳定的 macOS 官方主流发行，也从未面向 iOS 或 Android 提供直接替代。执行存量审计时，最容易被忽略的事实是 v3.x 与 v4.x 两个历史阶段在内核构成、主程序文件名与系统支持范围上存在本质断层。',
        '2023 年 12 月发布的 v3.26 是最后一个同时支持 Xray-core 与 sing-box 的主流 3.x 分支；而 2024 年 12 月发布的末代 v4.0.1 不仅将界面框架升至 Qt 6.7.2、放弃了 Windows 7/8 与 macOS，还将 Windows 主程序名由 nekoray.exe 改为 nekobox.exe，并彻底移除了原生 Xray-core。随后在 2025 年 3 月 17 日，官方仓库被作者正式设为只读归档，自此再无任何官方补丁流出。'
      ],
      table: {
        headers: ['历史分支特征', 'v3.26（末代主流 3.x）', 'v4.0.1（最终 4.x 稳定版）', '当前处置建议'],
        rows: [
          ['发布时间节点', '2023 年 12 月', '2024 年 12 月', '均已停止官方更新'],
          ['底层后端核心', 'sing-box 与旧版 Xray-core 并存', '仅保留旧版 sing-box 后端', '迁往同步维护的新客户端'],
          ['Windows 主程序名', '通常为 nekoray.exe', '已更名为 nekobox.exe', '排查自启项时需同时搜索两个名称'],
          ['系统兼容范围', '较早期桌面环境', '放弃 Win7/8 与 macOS，基于 Qt 6.7.2', '切勿为兼容旧版降级系统环境']
        ]
      }
    },
    {
      id: 'audit-steps',
      heading: '详细操作步骤：四步完成存量 NekoRay 风险审计',
      paragraphs: [
        '对一台曾安装过 NekoRay 的桌面设备做体检，应按照“查来源—查进程—查凭据—定去向”的顺序推进，避免在未确认文件安全性的情况下贸然双击运行未知来源的更新检查器或网盘压缩包。'
      ],
      list: [
        '第一步：核验官方只读归档状态。打开浏览器访问 github.com/MatsuriDayo/nekoray，确认仓库顶部已显示归档只读提示且许可证为 GPL-3.0。任何声称自己代表原作者持续发布 2026 年新版或付费增强版的下载站，都应直接判定为不可信来源。',
        '第二步：排查本机目录与残留进程。在 Windows 任务管理器与启动应用列表同时检查 nekoray.exe 与 nekobox.exe，以及是否仍挂载在系统计划任务或服务中；Linux 用户则在终端检查进程列表、桌面自启目录（~/.config/autostart/）及家目录下的隐藏配置路径。',
        '第三步：审计安装包历史来源与修改时间。对照文件夹内二进制文件的创建时间与大小，回顾当初是否从官方 Releases 获取；如果软件来自搜索引擎推广站、陌生网盘或他人转发的集成压缩包，应立即视作潜在被污染环境，并在迁移后第一时间在机场后台重置订阅令牌。',
        '第四步：评估继续停留的风险等级。检查这台设备是否日常登录公司邮箱、代码仓库后台、云服务控制台或网银系统。若答案是肯定的，哪怕当前旧版仍能访问部分网页，也应将其列为高优先级迁出对象，设定在近期完成切换与卸载。'
      ]
    },
    {
      id: 'audit-example',
      heading: '实际操作示例：Windows 与 Linux 快速盘点命令',
      paragraphs: [
        '以下示例展示了如何在不改动任何系统网络配置的前提下，于 Windows PowerShell 或 Linux 终端快速检索当前是否存在活跃或自启中的 NekoRay/NekoBox 进程、配置目录以及环境变量残留。通过只读命令掌握全貌后，再进入后续配置导出与迁移流程会更稳妥。'
      ],
      codeBlock: `# Windows PowerShell 只读审计示例
Get-Process | Where-Object { $_.ProcessName -match 'neko|sing-box|xray' } | Select-Object Name, Id, Path
Get-ItemProperty 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run'
Get-ItemProperty 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings' | Select-Object ProxyEnable, ProxyServer

# Linux Bash 只读审计示例
ps aux | grep -E 'nekoray|nekobox|sing-box|xray' | grep -v grep
ls -la ~/.config/nekoray/ ~/.config/autostart/ 2>/dev/null
env | grep -iE 'http_proxy|https_proxy|all_proxy|no_proxy'`
    },
    {
      id: 'audit-config',
      heading: '配置说明：四大停更风险维度的量化核对',
      paragraphs: [
        '许多老用户误以为“能打开网页就说明软件没有安全问题”。实际上，停更代理软件的风险具有明显滞后性和隐蔽性，往往在协议迭代、漏洞公开或重装系统寻找安装包时集中爆发。审视下表中的四类风险，有助于向团队同事或家人清晰说明为何必须完成迁出。'
      ],
      table: {
        headers: ['风险维度', '停更后的具体表征', '潜在影响后果', '降低风险方式'],
        rows: [
          ['安全漏洞修补停滞', '内置 Qt、TLS 库与旧版核心不再接收上游安全更新', '处理恶意构造链接或复杂网络流量时暴露面扩大', '停用旧二进制并迁移至活跃客户端'],
          ['协议与规则脱节', '无法匹配新版本 VLESS Reality 参数或 SRS 规则规范', '出现节点批量超时、误判线路故障或规则静默失效', '重新拉取最新格式订阅至新核心'],
          ['下载渠道污染', '搜索结果充斥所谓“汉化增强版”“最新修复版”', '夹带订阅窃取代码、广告模块或远程控制木马', '只认准活跃项目的官方 GitHub Releases'],
          ['系统兼容退化', '随 Win11 或新 Linux 内核更新出现 TUN 异常或代理残留', '重启后断网、DNS 泄漏或开发环境连接异常', '清理旧驱动与代理设置后彻底卸载']
        ]
      }
    },
    {
      id: 'audit-troubleshoot',
      heading: '常见故障解决：审计过程中遇到的典型疑问',
      paragraphs: [
        '在盘点旧设备时，用户最常遇到的困惑集中在“文件名对不上”“找不到卸载程序”以及“怀疑下到了假冒版本”。由于 NekoRay 过去大量以绿色便携压缩包形态分发，它往往不会出现在 Windows 的传统控制面板卸载列表中，必须依靠进程路径定位并手工清理。'
      ],
      list: [
        '发现进程列表里只有 nekobox.exe 没有 nekoray.exe：这是 4.x 分支更名后的正常历史现象，不要误判为未知病毒，但同样属于已停止维护的归档版本，应按原定计划迁出。',
        '控制面板找不到卸载条目：便携压缩包只需在关闭系统代理与 TUN 后正常退出主程序，确认无残留子进程，再备份所需配置并直接移除原解压目录与桌面快捷方式即可。',
        '怀疑当初从非官方网盘下载过魔改包：切勿直接点击其自带的备份或导出功能上传数据，应断网检查配置文件并尽快在所有相关机场及云平台重置订阅 URL 与访问密码。',
        'Linux 上找不到 ~/.config/nekoray/：某些发行版打包或便携启动方式会将配置写入主程序同级的 config 目录，可在终端按进程启动路径就近核查。'
      ]
    },
    {
      id: 'audit-security',
      heading: '安全注意事项：杜绝三大错误“续命”行为',
      paragraphs: [
        '确认软件已归档后，最具破坏力的操作往往来自病急乱投医的临时补救。以下三种做法在社区问答中反复出现，却极易把原本可控的老旧环境拖入更严重的隐私与安全风险之中。'
      ],
      list: [
        '绝不从陌生论坛或视频简介网盘下载所谓的“NekoRay 2026 接力维护破解版”，哪怕对方声称已内置最新内核或免配置节点。',
        '切勿为了凑合使用旧版程序而关闭系统实时病毒防护、降级操作系统 TLS 策略，或将不明来源的新版单二进制文件强行覆盖进旧目录。',
        '在公开社交群或工单系统求助审计结果时，务必遮挡 PowerShell 或终端输出中的订阅链接 Token、节点域名、代理端口与本机用户名等敏感信息。'
      ]
    },
    {
      id: 'audit-summary',
      heading: '总结：从容盘点并进入安全迁移阶段',
      paragraphs: [
        'NekoRay 曾在开源代理工具发展史中为 Linux 与 Windows 桌面用户提供了轻量 Qt 界面的实用方案，但 2025 年 3 月 17 日的仓库只读归档已经为它的官方生命周期画上了句号。客观承认停更事实、完成本机来源与进程审计，是消除隐蔽安全负债的第一步。',
        '完成盘点后，建议立即继续推进配置与节点清单的安全导出工作，随后根据自身操作系统与使用习惯平稳切换至 Clash Verge Rev、v2rayN、FlClash 或官方 sing-box。只有把日常流量交还给仍在持续接收安全修复和协议演进的活跃工具，网络体验与账户安全才能得到长期保障。'
      ]
    }
  ],
  faq: [
    {
      q: '如果旧电脑里 NekoRay 运行多年一直没出问题，是否可以继续无限期使用？',
      a: '不建议长期留用。停更软件的安全风险并不会立刻表现为断网，而是体现在底层 Qt 组件、TLS 库及旧版核心永久失去安全补丁，同时机场端更新协议参数时旧版本随时可能突发大面积超时。趁现在环境可控提前导出配置并迁往活跃客户端，是更稳妥的做法。'
    },
    {
      q: '怎么一眼判断手里这份 NekoRay 是 v3.26 还是末代 v4.0.1 分支？',
      a: '最直观的特征是查看主程序文件名与关于页面记录：末代 4.x 系列在 Windows 下通常命名为 nekobox.exe，且不再保留原生 Xray-core 选项，仅使用 sing-box 后端；而 v3.26 及更早 3.x 分支通常仍以 nekoray.exe 运行并包含双核心切换能力。'
    },
    {
      q: '审计时发现 NekoRay 来自搜索引擎下载站，需要采取哪些补救措施？',
      a: '一旦无法确认安装包源自官方 GitHub 归档仓库，应将其视为不可信程序。建议立即退出程序、断开代理并清理残留系统代理设置，随后尽快登录机场用户中心重置全部订阅链接，检查设备是否出现异常自启项，并在新环境中安装经核验的官方活跃客户端。'
    }
  ],
  relatedLinks: [
    { label: 'NekoRay 历史档案总览', path: '/clients/nekoray/' },
    { label: '旧版配置与节点安全导出', path: '/clients/nekoray/legacy-config-and-node-export/' },
    { label: '迁往 Clash Verge Rev 或 v2rayN', path: '/clients/nekoray/migrate-to-clash-verge-or-v2rayn/' },
    { label: 'Windows 活跃客户端合集', path: '/clients/windows/' },
    { label: 'Linux 活跃客户端合集', path: '/clients/linux/' }
  ]
};
