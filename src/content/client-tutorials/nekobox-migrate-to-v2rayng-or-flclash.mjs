export default {
  code: 'CY-CT-NKB5',
  clientId: 'nekobox',
  seriesOrder: 5,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/nekobox/',
  activeNavPath: '/clients/',
  url: '/clients/nekobox/migrate-to-v2rayng-or-flclash/',
  category: 'NekoBox（NekoBoxForAndroid）',
  badge: '平滑迁移',
  verifiedAt: '2026-12-26',
  title: '告别 NekoBoxForAndroid：平滑迁移至 v2rayNG、FlClash、Hiddify 或 sing-box 完整对照',
  seoTitle: 'NekoBox 迁移至 v2rayNG、FlClash、Hiddify 或 sing-box 指南｜机场测一测',
  metaDescription: '面向 NekoBoxForAndroid 存量用户的完整迁移路线图，横向对比 v2rayNG、FlClash、Hiddify 与官方 sing-box Android 客户端，详述下载核验、订阅重构、保活设置与彻底卸载。',
  summary: 'NekoBoxForAndroid 已于 2026-11-21 正式只读归档。本文帮你根据日常使用习惯在四大活跃开源替代者之间做出清晰抉择，并一步步完成新客户端安装核验、订阅导入、分应用绕过重建、验收测试以及旧版 NekoBox 安全退场。',
  geoSnapshot: {
    whatIsIt: '从已归档的 NekoBoxForAndroid 平滑迁移至四大活跃维护 Android 开源客户端的决策与落地实操手册。',
    publicFacts: '四大推荐替代方向均为活跃开源项目：v2rayNG（2dust/v2rayNG）、FlClash（chen08209/FlClash）、Hiddify（hiddify/hiddify-app）与官方 sing-box Android（SagerNet/sing-box）。',
    checkFocus: '根据原使用习惯精准选型、认准 GitHub 官方发布源与 arm64-v8a 架构、重取匹配格式的官方订阅、重建分应用绕过与后台保活、卸载前解除旧 VPN 绑定。',
    basis: '依据各活跃开源项目官方仓库定位、支持核心架构差异及 Android 标准部署实践整理。',
    unknowns: '具体吞吐速度和延迟表现在迁移后仍取决于你所接入的机场线路与当前运营商网络，迁移本身不会凭空改善劣质节点质量。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：选对迁入目标比盲目搬家更重要',
      paragraphs: [
        '决定离开归档停更的 NekoBoxForAndroid 后，大多数用户在第一步就容易犯“全都要”的犹豫：同时装三四个客户端，结果订阅格式搞混、后台互相抢占 VPN 槽位。其实完全不必如此——只要想清楚你平时最在意的是轻量节点调试、规则策略组、极简跨端界面，还是原汁原味的 sing-box JSON 语法，就能在五分钟内锁死最趁手的新主力。',
        '动手安装新工具之前，请确保你已经完成前面环节的数据剥离工作：确认能够登录机场官网后台重新复制最新订阅链接，手里已保存少数需要保留的自建节点或内网直连 IP 清单，并且已记住自己常排除的银行、政务和本地生活应用。',
      ],
      list: [
        '准备一台已联网的 Android 手机或平板，确保剩余可用存储空间充足。',
        '提前确认手机处理器架构（绝大多数近年主流机型均为 arm64-v8a）。',
        '登录机场用户中心确认后台提供哪几种订阅格式（如通用 Base64、Clash YAML、sing-box JSON）。',
        '迁移验收前暂时不要卸载旧版 NekoBox，只先断开它的连接，以便随时回头核对备注。',
      ],
    },
    {
      id: 'env',
      heading: '适用环境与四大活跃开源替代客户端横向对比',
      paragraphs: [
        '无论你是普通日常浏览用户、同时拥有手机和电脑的协同办公族，还是偏爱精细配置规则与链式转发的技术玩家，下表都能帮你找到与原来 NekoBox 习惯最契合的活跃替代路线。',
      ],
      table: {
        headers: ['活跃替代客户端', '底层引擎与官方源', '建议订阅格式', '最契合原 NekoBox 哪类用户'],
        rows: [
          ['v2rayNG', 'Xray-core（github.com/2dust/v2rayNG）', '通用 Base64 / 单条 URI 节点链接', '习惯简洁节点列表、单节点排错与超低后台占用'],
          ['FlClash', 'mihomo / Clash.Meta（chen08209/FlClash）', 'Clash / mihomo YAML 订阅', '希望使用可视化策略组、四端统一界面与 WebDAV 同步'],
          ['Hiddify', 'hiddify-core / sing-box（hiddify/hiddify-app）', '多格式兼容（YAML / JSON / 通用订阅）', '追求极简一键连接、同时跨桌面与移动端免折腾'],
          ['sing-box（SFA）', 'sing-box 原生核心（SagerNet/sing-box）', '官方 sing-box JSON / SRS 规则集', '深度依赖原生 JSON、链式 detour 与精简高可控架构'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '详细操作步骤：六步完成从旧版退场到新版稳定上线',
      paragraphs: [
        '无论你最终选中上面哪一款活跃工具，整套无损切换流程都遵循同样清晰的六步节奏。全程保持“旧版断开但不急删、新版验证通过再清理”，可以把迁移失误率降到最低。',
      ],
      ordered: [
        '第一步官方渠道下载核验：在浏览器直接打开对应开源项目的 GitHub Releases 页面，逐字核对组织与仓库拼写。Android 手机优先下载文件名标注 arm64-v8a 的安装包（极少数老旧 32 位机选 armeabi-v7a），绝不要通过搜索广告里的第三方搬运站获取安装包。',
        '第二步断开旧版 NekoBox 并解除强制绑定：打开旧版应用点击断开连接；随后进入系统设置的 VPN 页面，若此前为 NekoBox 开启过“始终开启的 VPN”或“阻止未经 VPN 的连接”，此时务必一并关闭，防止一会儿新客户端接管失败。',
        '第三步重取匹配格式的机场订阅并导入新工具：切记不要从旧版盲目复制可能过期的转换链接。直接登录机场后台，迁往 v2rayNG 就复制通用节点订阅，迁往 FlClash 就复制 Clash YAML 订阅，迁往 sing-box（SFA）就优先核实是否有原生 JSON 订阅，然后在新客户端执行拉取更新。',
        '第四步重建分应用绕过与自定义直连规则：打开新客户端的分应用代理开关，把银行、政务、外卖与本地视频 App 勾选排除（黑名单模式），或反过来仅勾选需要代理的海外应用（白名单模式）。对照迁移备忘，把少数企业内网网段或例外域名补进新客户端的自定义路由或覆写中。',
        '第五步补全系统后台保活与连通性验收：进入手机系统应用管理，将新客户端的耗电策略改为“无限制”、开启自启动并在多任务视图中加锁。随后开启代理连接，分别执行三项验收：国内常用网站秒开走直连、海外目标站点流畅加载、切换 Wi-Fi 与蜂窝流量后能自动恢复连通。',
        '第六步彻底卸载归档旧版与清理残留文件：稳定观察一到两天确认再无回看旧配置的需求后，直接卸载 NekoBoxForAndroid，删除手机 Download 目录下遗留的历史 APK 与导出过渡备忘文本；若怀疑历史链接曾暴露，顺手在机场后台重置一次订阅 Token。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：两条最主流迁移路线的落地细节对照',
      paragraphs: [
        '为了让迁移思路更加直观，这里以最常见的一轻一重两位用户为例，对比迁往 v2rayNG 与迁往 FlClash 时的具体配置重心：',
        '示例 A（迁往 v2rayNG）：用户小李平时主要用几个固定节点查资料和用海外办公软件，追求省电干净。他安装 arm64-v8a 版 v2rayNG 后，导入机场通用订阅，在右上角菜单执行“测试全部配置真连接”挑出稳定节点，在路由设置保持“绕过局域网及大陆地址”并定期更新内置 geoip/geosite 文件，最后在分应用代理中排除网银和外卖软件，整个过程不到五分钟即可日常主力使用。',
        '示例 B（迁往 FlClash）：用户小王既用安卓手机也用 Windows 笔记本，希望电脑和手机共用一套规则分流。他安装 FlClash 后直接导入机场 Clash YAML 订阅，启用仪表盘里的“规则”模式，把内网例外域名写进图形化覆写配置里而不改动原订阅文件，后续还可以通过加密的 WebDAV 通道把偏好同步给电脑端，彻底告别多端维护两套规则的烦恼。',
      ],
      codeBlock: `# 如果你是迁往官方 sing-box (SFA) 的进阶用户，链式代理拓扑重构示意：
{
  "outbounds": [
    { "tag": "relay-in", "type": "vless", "...": "前置中转节点参数" },
    { "tag": "exit-out", "type": "trojan", "detour": "relay-in", "...": "最终落地出口参数" }
  ]
}
# 注意：切勿直接整段粘贴旧版 NekoBox 导出的废弃 JSON 字段，
# 导入新版 sing-box 前务必对照官方最新字段规范验证无语法错误。`,
    },
    {
      id: 'config',
      heading: '配置说明：新客户端上线后的三项默认优化习惯',
      paragraphs: [
        '既然已经换上了活跃维护的新主力，不妨顺手建立三个健康的使用习惯，这样未来几年里都很少再遇到莫名其妙的断流或误分流问题。',
      ],
      list: [
        '合理控制订阅自动更新周期：建议设置为 12 至 24 小时自动更新一次，避免间隔过短频繁触发机场面板限流；需要应急拉取新节点时再手动刷新即可。',
        '尽量采用“覆写”或“自定义前置规则”而非直接手改远程订阅：这样每次机场刷新节点列表时，你辛苦添加的公司内网直连规则不会被服务器返回内容冲掉。',
        '保持谨慎使用“始终开启的 VPN”里的“阻止未经 VPN 的连接”：除非你具备明确的高强度防直连泄漏需求，否则节点偶发维护时会让整机陷入完全失联状态。',
      ],
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：切换新客户端当天的高频小插曲',
      paragraphs: [
        '绝大多数迁移过程中遇到的短暂不通并非新软件有缺陷，而是新旧交替期的细节冲突所致。遇到下面三种状况可以按对应方式快速化解。',
      ],
      list: [
        '新客户端点连接后提示“创建 VPN 接口失败”或刚连上就自动弹回：先核查旧版 NekoBox 是否仍停留在系统后台或仍占着“始终开启的 VPN”名额，同时确认没有打开其他占用 VPN 的广告拦截器或企业内网工具。',
        '导入 FlClash 或 Hiddify 后国内 App 加载反而变慢：检查主界面代理模式是不是误停留在全局（Global），确保切回规则模式（Rule）；若使用 Hiddify，同时核对设置里的目标地区预设是否已明确选为中国大陆（cn）。',
        'v2rayNG 列表延迟显示绿色数字，但浏览器打开网页仍提示超时：不要仅依赖基础 TCP Ping 测试，请在菜单中切换执行真连接测试，同时排查系统时间是否自动同步、是否误开启了与代理冲突的第三方私人 DNS。',
      ],
    },
    {
      id: 'security',
      heading: '安全注意事项：把“来源核验”变成长期肌肉记忆',
      paragraphs: [
        '回顾 NekoBoxForAndroid 归档事件留给我们的最大提醒，其实不止是软件终有停更的一天，更是“永远只信任公开透明的官方开源发行页”。无论是 v2rayNG、FlClash、Hiddify 还是 sing-box，随着知名度提高，网络上同样不断出现山寨下载站与伪造官网。',
        '以后每次升级新客户端或给家人新手机装工具时，坚持核对 GitHub 组织路径与仓库名称，绝不点击不明广告链接，也绝不把包含真实 Token 的订阅链接发到公开讨论区或来历不明的在线格式转换站点。若你同时在用 iPhone 或 iPad，请注意上述多数工具的安卓 APK 不能通用到苹果系统，苹果端应另行通过非国区 App Store 获取 Shadowrocket、Stash 或官方 sing-box（SFI）等原生软件。',
      ],
    },
    {
      id: 'summary',
      heading: '总结：平稳退场旧工具，开启更长久安心的代理体验',
      paragraphs: [
        '至此，从归档核查、安全导出、了解底层局限、止损排查到最终迁移落地，NekoBoxForAndroid 的完整退场闭环已经清晰呈现。你不需要为了一款已进入历史档案的工具反复焦虑，只需花十几分钟按步骤迁入活跃维护的 v2rayNG、FlClash、Hiddify 或官方 sing-box Android 客户端，就能重新获得及时更新的安全修补、新协议兼容性与稳健的 Android 系统适配。',
        '最后别忘了在确认新客户端运行稳定后彻底卸载旧版、删除本地残留 APK，并在需要时轮换一次机场订阅密钥，让你的移动网络环境真正轻装上阵。',
      ],
    },
  ],
  faq: [
    {
      q: '如果我同时拥有 Android 手机和 Windows 电脑，迁到哪个组合最省心？',
      a: '追求四端界面一致与最少学习成本的话，FlClash 或 Hiddify 都可以同时覆盖 Windows、macOS、Linux 与 Android，用同一套机场订阅即可联动使用；如果你习惯电脑上用功能丰富的 Clash Verge Rev 或 v2rayN，那么手机端分别搭配 FlClash 或 v2rayNG 在订阅格式与操作直觉上也是非常顺滑的组合。',
    },
    {
      q: '从 NekoBox 迁到 v2rayNG 后，原来机场给我的 sing-box JSON 链接用不了怎么办？',
      a: '这是底层引擎格式差异导致的正常现象：v2rayNG 以 Xray-core 为主力，识别的是通用 Base64 节点列表或标准单节点 URI，无法直接解析 sing-box 专属的完整 JSON 配置。此时你可以回到机场后台查找通用订阅链接填入 v2rayNG；若服务商只提供 sing-box 格式，改迁 Hiddify 或官方 sing-box Android 客户端则能直接无缝承接。',
    },
    {
      q: '完成迁移并卸载 NekoBox 后，为什么还要特意去机场后台重置一次订阅地址？',
      a: '这一步属于低成本高回报的安全收尾操作。如果旧设备曾经安装过非官方应用商店的同名闭源包，或者过去几年里你曾把订阅链接粘贴给过在线转换站点、截图发给过朋友排查，重置订阅会让旧鉴权 Token 立刻失效。把新生成的地址只导入已核验的活跃开源客户端，能有效降低流量被悄悄盗刷的风险。',
    },
  ],
  relatedLinks: [
    { label: 'v2rayNG 官方档案与配置指南', path: '/clients/v2rayng/' },
    { label: 'FlClash 官方档案与配置指南', path: '/clients/flclash/' },
    { label: 'Hiddify 官方档案与配置指南', path: '/clients/hiddify/' },
    { label: 'sing-box 官方档案与配置指南', path: '/clients/sing-box/' },
    { label: 'Android 客户端选型中心', path: '/clients/android/' },
    { label: '返回 NekoBox 归档档案页', path: '/clients/nekobox/' },
  ],
};
