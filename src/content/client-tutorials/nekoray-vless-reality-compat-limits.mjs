export default {
  code: 'CY-CT-NKR3',
  clientId: 'nekoray',
  seriesOrder: 3,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/nekoray/',
  activeNavPath: '/clients/',
  url: '/clients/nekoray/vless-reality-compat-limits/',
  category: 'NekoRay',
  badge: '兼容边界',
  verifiedAt: '2026-12-26',
  title: 'NekoRay 面对现代 VLESS 与 Reality 协议的兼容边界与报错解析',
  seoTitle: 'NekoRay 旧核兼容边界：VLESS Reality 握手失败诊断｜机场测一测',
  metaDescription: '拆解 NekoRay v3.26 与 v4.0.1 在停更后面对 VLESS、XTLS-Reality、uTLS 指纹、XHTTP 与 Hysteria2 新参数时的兼容性限制，教你区分旧核失效与机场故障。',
  summary: '存量 NekoRay 用户在遇到节点突然大面积超时或握手拒绝时，常常误以为是宽带或机场线路出故障。本文从 v3.26 双核断点与 v4.0.1 单核冻结出发，逐项拆解现代传输协议在归档客户端上的兼容天花板。',
  geoSnapshot: {
    whatIsIt: '分析已归档的 NekoRay 旧版核心面对现代 VLESS、Reality、XHTTP、Hysteria2 与 TUIC 协议演进时的兼容局限与排障手册。',
    publicFacts: 'v3.26（2023 年 12 月）是最后保留 Xray-core 的主流 3.x 分支；v4.0.1（2024 年 12 月）彻底移除了 Xray-core，锁定于 2024 年底的 sing-box 版本，2025 年 3 月 17 日仓库只读归档后不再跟进任何上游协议更新。',
    checkFocus: '重点核查节点是否依赖新版传输扩展、Reality 字段完整性、uTLS 指纹匹配以及本地系统时钟偏差，并通过活跃客户端做对照验证。',
    basis: '基于 Xray-core、sing-box 与 NekoRay 历史分支变更记录及常见 TLS/Reality 握手失败特征整理。',
    unknowns: '不同机场后台下发的协议扩展字段各不相同，单次报错的具体根因仍需结合交叉对照测试与脱敏日志确认。'
  },
  sections: [
    {
      id: 'compat-prep',
      heading: '使用前准备：避免把“旧核脱节”误判为“机场跑路”',
      paragraphs: [
        '在社区排查工单中，一类高频误判是用户依然守着两三年前下载的 NekoRay 压缩包，更新订阅后发现延迟测试全部变红或提示未知协议，于是立即怀疑宽带运营商封锁或者服务商节点全挂。实际上，近两年代理协议栈的演进节奏远比普通软件快，停更前端与上游服务端之间早已拉开显著代差。',
        '展开本轮兼容性核查前，请先确保手边已经准备好至少一款仍在活跃维护的对比工具（例如 Windows 上的 v2rayN、Clash Verge Rev，或跨平台 FlClash），用于对同一批订阅节点执行对照测试。只有在同一台电脑、同一条宽带下完成双客户端交叉比对，才能客观定性究竟是线路问题还是旧核兼容极限。'
      ],
      list: [
        '记录当前 NekoRay 的精确版本号，并确认本机运行的是 v3.26（双核）还是 v4.0.1（纯 sing-box）。',
        '准备同一家服务商的官方最新订阅链接，分别核对它提供的格式类型（通用 Base64、Clash YAML 或 sing-box JSON）。',
        '确认操作系统时钟已开启自动网络时间同步，排除因本地时间偏移超过阈值导致的 TLS/Reality 假性失败。',
        '提前记下待测试节点的协议名称、传输方式（TCP、gRPC、WS、XHTTP 等）与安全层类型（TLS 或 Reality）。'
      ]
    },
    {
      id: 'compat-env',
      heading: '适用环境：双核冻结状态下的协议支持矩阵',
      paragraphs: [
        '由于 MatsuriDayo 在 4.x 阶段彻底剥离了 Xray-core，而整个项目又在 2025 年 3 月彻底归档，今天留存在桌面硬盘上的任何一份 NekoRay 都面临着“两条路各缺一半”的尴尬局面。下面这张对照表清晰呈现了两个历史版本线面对当前常见协议时的真实表现边界。'
      ],
      table: {
        headers: ['现代协议与传输特性', 'NekoRay v3.26（旧双核）', 'NekoRay v4.0.1（旧 sing-box）', '推荐迁入的活跃方案'],
        rows: [
          ['常规 VMess / Trojan / SS', '基本可用，但缺乏后续安全补丁', '基本可用，受限于旧版核心行为', 'v2rayN / Clash Verge Rev'],
          ['基础 VLESS + Reality + Vision', '早期参数可握手，对新扩展敏感', '仅支持当时 sing-box 解析范围', 'v2rayN（Xray）/ sing-box'],
          ['XHTTP / 新式传输变体', '通常无法识别或参数被静默丢弃', '无对应 Xray 专属传输实现', 'v2rayN（新版 Xray-core）'],
          ['Hysteria2 端口跳跃与新选项', '内置核心过老，新字段易解析报错', '仅限 2024 年底前已有旧特性', 'Clash Verge Rev / FlClash / sing-box'],
          ['SRS / MRS 新版规则集格式', '无法支持新版二进制规则语法', '与新版 sing-box 规则演进脱节', '官方 sing-box / mihomo 前端']
        ]
      }
    },
    {
      id: 'compat-steps',
      heading: '详细操作步骤：四步定位兼容故障还是链路异常',
      paragraphs: [
        '不要在旧版 NekoRay 的高级选项里反复盲猜切换参数，按照下面四步在十分钟内即可得出确切结论。'
      ],
      list: [
        '第一步：核验节点原始参数字段。右键查看超时节点的配置详情或对应的分享链接，重点留意是否包含 type=xhttp、较新的 uTLS 指纹值、Hysteria2 端口范围参数或新版流控字段，若出现 NekoRay 界面上根本没有输入框的新选项，即可直接判定为前端解析盲区。',
        '第二步：排查底层日志中的核心拒载信号。开启软件底部日志窗口，在发起单节点真连接测试时观察是否出现“unknown transport”、“invalid flow”、“unsupported field”或 TLS 握手被远端直接重置等关键词。',
        '第三步：执行活跃客户端同环境对照。完全关闭 NekoRay 系统代理后，打开最新安装的 v2rayN 或 Clash Verge Rev（切勿同时开启两个客户端的 TUN 接管），导入同一份机场最新订阅并测试相同地区节点。',
        '第四步：依据对照结果做最终裁决。若新客户端秒开网页而 NekoRay 持续报错，说明 100% 属于归档旧核兼容限制，应直接卸载旧客户端结束排查；若两边均超时，再回头核查机场账户余额、节点维护公告或本地运营商宽带状态。'
      ]
    },
    {
      id: 'compat-example',
      heading: '实际操作示例：辨析旧版解析失败的典型 VLESS 参数差异',
      paragraphs: [
        '在实际运维中，现代机场下发的 VLESS 加 Reality 链接往往同时包含流控、公钥、ShortId 与特定传输层标记。以下脱敏示例对比了旧版 NekoRay 容易踩坑的关键字段与核查要点（示例域名与 UUID 均为虚构占位符，不可用于真实连接）。'
      ],
      codeBlock: `# 典型现代 VLESS + Reality 分享链接脱敏结构示例
vless://00000000-0000-0000-0000-000000000000@example-node.invalid:443
  ?encryption=none
  &security=reality
  &sni=example.com
  &fp=chrome
  &pbk=DEMO_PUBLIC_KEY_PLACEHOLDER
  &sid=a1b2c3d4
  &type=tcp
  &flow=xtls-rprx-vision#Demo-Node

# 常见在旧版 NekoRay 失效的变动情况：
# 1) type 变为新版 Xray 专属传输（如 xhttp），v4.0.1（纯 sing-box）无法处理
# 2) fp（uTLS 指纹）或流控规则依赖新版核心更新，v3.26 旧核可能握手被拒
# 3) 机场改为下发新版 sing-box JSON 模板，旧前端读取后直接提示未知字段`
    },
    {
      id: 'compat-config',
      heading: '配置说明：为什么不能靠“强塞新版核心文件”强行修复',
      paragraphs: [
        '部分动手能力较强的使用者听说 NekoRay 底层也是调用 sing-box 或 xray，便试图从其他 GitHub 仓库单独下载最新的核心二进制文件，直接覆盖进旧版 NekoRay 的程序目录。在停更之前，偶尔小版本热替换确实能救急；但放在仓库已经归档的今天，这种做法的成功率极低且暗藏隐患。',
        '原因在于上游 sing-box 在多个大版本演进中果断清理了大量历史遗留的 DNS、入站嗅探与路由匹配字段，而已经冻结代码的 NekoRay 图形前端依然按照 2024 年及更早的老模板拼接启动 JSON。当新核心读取到这些被废弃的键名时，往往直接拒绝启动并吐出一连串令人困惑的 schema 错误。因此，前端与核心必须协同演进，单独替换单文件既治标不治本，又容易在升级后造成整个配置环境崩溃。'
      ]
    },
    {
      id: 'compat-troubleshoot',
      heading: '常见故障解决：Reality 与新协议典型报错速查',
      paragraphs: [
        '若你在迁出前仍需快速看懂旧版日志到底在报什么错，可以参考以下四种极具代表性的故障现象与本质解释。'
      ],
      list: [
        '现象一：TCP 测速有毫秒数值，但真实网页请求始终超时或重置。解释：这说明节点 IP 与端口可达，但协议层握手被远端拒绝，常见于系统时间误差过大、Reality 公钥/ShortId 参数解析残缺或旧核 TLS 指纹被服务端策略拒绝。',
        '现象二：更新订阅后新节点数量明显比网页后台少了一半。解释：NekoRay 的订阅解析器静默跳过并丢弃了它不认识的新协议链接或扩展参数（例如新版传输或特殊字段），导致列表看起来残缺不全。',
        '现象三：从 v3.26 升级到 v4.0.1 后原本可用的节点突然全部报错。解释：4.x 彻底移除了 Xray-core，旧版里依赖 Xray 特定行为或自定义 Xray JSON 的条目失去驱动引擎，无法直接被 sing-box 接管。',
        '现象四：Hysteria2 节点在弱网下频繁断流或直接提示参数非法。解释：早期内置 sing-box 版本对后续新增的拥塞控制或端口跳跃参数支持不完整，换用现代 mihomo 或新版 sing-box 客户端即可验证恢复。'
      ]
    },
    {
      id: 'compat-security',
      heading: '安全注意事项：警惕兼容补丁名义下的风险',
      paragraphs: [
        '面对协议兼容报错，最忌讳在焦虑之下四处寻找所谓“绕过限制补丁”或“免更新核心整合包”。越是号称能让停更老软件支持最新协议的第三方魔改压缩包，越容易在核心二进制层面做手脚。'
      ],
      list: [
        '不要随意下载匿名网盘分享的“NekoRay 专用新版内核替换包”，所有活跃内核均应通过对应开源项目的官方 Releases 校验获取。',
        '切勿在未确认真实原因前频繁把 TLS 安全开关改为跳过证书验证（allowInsecure），这会直接破坏加密校验并引入中间人窃听风险。',
        '排查日志时如遇到握手密钥或服务端真实 IP，务必完成打码脱敏再向机场客服或社区反馈。'
      ]
    },
    {
      id: 'compat-summary',
      heading: '总结：认清技术代差，把排障时间省下来用于迁移',
      paragraphs: [
        '代理协议与加密握手特征是一场持续演进的攻防工程，客户端前端不可能在停止代码维护的情况下长期保持百分百兼容。NekoRay v3.26 与 v4.0.1 各自定格在 2023 年底与 2024 年底的技术切片上，今天出现 VLESS Reality、XHTTP、Hysteria2 或规则集不兼容只是时间问题，而非偶然运气不好。',
        '与其花费数小时在过期界面里反复试错，不如用活跃维护的新版 v2rayN 或 Clash Verge Rev 做一次五分钟交叉验证：若确认节点本身完全健康，直接完成彻底迁出与旧环境清理，就能一次性告别绝大部分莫名其妙的握手报错。'
      ]
    }
  ],
  faq: [
    {
      q: '为什么同一条 VLESS Reality 节点在 v2rayN 上秒连，在 NekoRay v4.0.1 上却报错？',
      a: '因为两者的内核版本与引擎类型已经拉开明显差距。v2rayN 默认可调度持续更新的 Xray-core 处理 XTLS-Reality 与新版传输选项，而停更的 NekoRay v4.0.1 既移除了 Xray-core，内置的 sing-box 也停留在 2024 年底的历史版本，面对后续新参数自然会出现解析或握手失败。'
    },
    {
      q: '本地系统时间差了几分钟真的会导致 Reality 连接失败吗？',
      a: '确实如此。无论是标准 TLS 还是 Reality 机制，在校验会话有效期和防止重放攻击时都对客户端与服务端的时间同步十分敏感。若电脑 CMOS 电池耗尽或双系统切换导致时间偏移超过允许窗口，即便配置完全正确也会反复握手超时，建议始终开启自动校时。'
    },
    {
      q: '机场只给了一份新版 sing-box JSON 订阅，旧版 NekoRay 能直接导入吗？',
      a: '大多无法正常加载。随着上游 sing-box 大版本迭代，新版 JSON 模板广泛使用 SRS 二进制规则集与重构后的 DNS 和入站字段，归档的 NekoRay 前端与旧版核心往往无法识别这些新写法。最稳妥的方案是改用官方 sing-box 客户端或原生支持最新格式的活跃前端。'
    }
  ],
  relatedLinks: [
    { label: 'NekoRay 停更归档与风险审计', path: '/clients/nekoray/discontinued-status-and-risk-audit/' },
    { label: '旧版配置与节点安全导出', path: '/clients/nekoray/legacy-config-and-node-export/' },
    { label: '残留 TUN 与 DNS 故障修复', path: '/clients/nekoray/legacy-tun-and-dns-fixes/' },
    { label: 'v2rayN 双核心切换指南', path: '/clients/v2rayn/' },
    { label: 'sing-box 官方档案与兼容说明', path: '/clients/sing-box/' }
  ]
};
