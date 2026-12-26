export default {
  code: 'CY-CT-NKR5',
  clientId: 'nekoray',
  seriesOrder: 5,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/nekoray/',
  activeNavPath: '/clients/',
  url: '/clients/nekoray/migrate-to-clash-verge-or-v2rayn/',
  category: 'NekoRay',
  badge: '安全迁移',
  verifiedAt: '2026-12-26',
  title: '从 NekoRay 平滑迁移至 Clash Verge Rev、v2rayN 或 sing-box 实战',
  seoTitle: 'NekoRay 替代客户端推荐与迁移教程：Clash Verge Rev、v2rayN｜机场测一测',
  metaDescription: '面向停更 NekoRay 存量用户提供清晰的新工具选型决策、双核链式代理（dialer-proxy 与 detour）语法映射、订阅重导步骤及迁移后七项验收清单。',
  summary: '告别已经只读归档的 NekoRay 并不意味着必须从零重学一套复杂理论。本文按照你的操作系统类型、订阅格式与日常习惯，将存量旧用户拆分为四条清晰迁入路径，重点示范前置中转与落地链式转发在活跃客户端中的等价写法，并附七项迁移验收清单。',
  geoSnapshot: {
    whatIsIt: '帮助停更 NekoRay 用户平稳迁入 Clash Verge Rev、v2rayN、FlClash 或官方 sing-box 的选型决策与配置映射实战教程。',
    publicFacts: '替代目标均为当前活跃维护的开源项目（Clash Verge Rev、v2rayN、FlClash 与官方 sing-box），分别覆盖规则 YAML 生态、双核心表格列表、跨平台统一界面与原生强类型 JSON 体系。',
    checkFocus: '避免在同一时刻同时开启旧版与新版代理接管，重新拉取服务商最新格式订阅，并在涉及链式代理时正确映射 dialer-proxy 或 detour 字段。',
    basis: '基于各大活跃客户端官方仓库公开文档、配置语法规范与桌面端平滑迁移实践编写。',
    unknowns: '实际速度与延迟仍由所接入机场线路和本地宽带决定，迁移客户端仅解决安全性、兼容性和长期维护性问题。'
  },
  sections: [
    {
      id: 'mig-prep',
      heading: '使用前准备：选型前先问自己三个问题',
      paragraphs: [
        '挑选 NekoRay 的接班工具时，切忌盲目跟风“别人用什么我就装什么”。先花一分钟回答三个实际问题，你的最佳迁入目标就会自然浮出水面：第一，你的日常设备只有 Windows 还是同时包含 Linux 桌面；第二，你平时主要拉取商业机场的完整规则订阅，还是经常手工维护大量独立分享链接与自建节点；第三，你是否重度依赖“前置中转 + 落地出口”的链式代理或复杂路由实验。',
        '完成思考并确保前文提到的旧配置离线备份与直连网络恢复均已就绪后，即可对照下方选型矩阵下载唯一的官方活跃发行包。'
      ],
      list: [
        '确认已从机场后台同时检查好它支持的订阅类型（Clash/mihomo YAML、通用 Base64/V2Ray 或 sing-box JSON）。',
        '确认设备当前直连上网畅通，且旧版 NekoRay 已彻底退出并取消了开机自启。',
        '准备好离线抄录的自定义直连域名清单、办公内网网段以及历史链式代理拓扑草图。'
      ]
    },
    {
      id: 'mig-env',
      heading: '适用环境：四大活跃替代客户端选型对照',
      paragraphs: [
        '以下四款项目均为机场测一测档案中当前保持活跃维护的开源工具，分别承接了当年 NekoRay 的不同核心受众。你可以直接按操作系统和使用偏好锁定最顺手的一款，不必同时安装堆叠。'
      ],
      table: {
        headers: ['替代目标客户端', '覆盖核心桌面平台', '最适合哪类原 NekoRay 用户', '主要优势亮点'],
        rows: [
          ['Clash Verge Rev', 'Windows / macOS / Linux', '主要用商业机场订阅、注重规则分流与低内存常驻', 'Tauri 轻量窗口、Service 模式 TUN、Merge/Script 无损覆写'],
          ['v2rayN', 'Windows（主力平台）', '习惯表格化节点清单、手工粘贴分享链接与双核心调试', '可按协议切换 Xray-core 与 sing-box、真连接批量测速'],
          ['FlClash', 'Windows / macOS / Linux / Android', '需要跨多台电脑甚至连同安卓手机保持一致界面逻辑', '响应式卡片设计、四端统一体验、WebDAV 配置同步'],
          ['官方 sing-box', '六端及 Linux 服务器 CLI', '熟悉强类型 JSON、热衷透明网关或极致低开销控制', '原生 SRS 二进制规则集、高度模块化、跨平台语法一致']
        ]
      }
    },
    {
      id: 'mig-steps',
      heading: '详细操作步骤：五步完成无痛切换',
      paragraphs: [
        '无论最终选定哪一款新客户端，推荐都按下面五步闭环执行，避免新旧程序并行抢占本地混合端口或系统路由表。'
      ],
      list: [
        '第一步：核验并获取官方安装包。直接访问所选项目对应的 GitHub 官方仓库 Releases 页面（例如 clash-verge-rev/clash-verge-rev、2dust/v2rayN、chen08209/FlClash 或 SagerNet/sing-box），核对系统位数与处理器架构后下载，切勿借用第三方下载站。',
        '第二步：确认旧端口与接管已清零。启动新客户端前再次确认任务管理器无旧核心子进程，以免默认的混合端口或 SOCKS 端口发生绑定冲突。',
        '第三步：拉取匹配格式的最新订阅链接。迁入 Clash Verge Rev 或 FlClash 时在机场后台复制 Clash/mihomo YAML 订阅；迁入 v2rayN 时复制通用 Base64 或 V2Ray 专用订阅；迁入原生 sing-box 时复制 sing-box JSON 订阅。若有少量自建分享链接，可单独导入对应分组。',
        '第四步：重建个人自定义规则与链式拓扑。对照离线备份的文字备忘，在 Clash Verge Rev 中通过 Merge 覆写补充公司内网直连域名；在 v2rayN 的路由规则面板顶部加入私有网段与定制域名；若过去使用了代理链，按下一节的语法映射在新客户端中重建。',
        '第五步：完成测试验收再彻底移除旧目录。保持新客户端处于规则模式，先以系统代理测试日常浏览与海外目标访问，观察一至两周确认稳定无异常后，删除旧版 NekoRay 解压目录及临时明文备份文件。'
      ]
    },
    {
      id: 'mig-example',
      heading: '实际操作示例：链式代理（前置中转→落地）等价配置映射',
      paragraphs: [
        '很多资深用户之所以迟迟舍不得告别 NekoRay，是因为它在界面里提供了直观的前置节点链式转发能力。实际上，在现代活跃客户端中同样能以更稳定、可持续修补的原生语法表达完全相同的流量拓扑：mihomo 内核（Clash Verge Rev / FlClash）使用 dialer-proxy 字段，而 sing-box 内核使用 detour 字段。以下为虚构占位符示例，展示了两者的核心映射关系。'
      ],
      codeBlock: `# 方式一：Clash Verge Rev / FlClash（mihomo 内核 YAML 片段示例）
proxies:
  - name: "relay-front"
    type: vless
    server: relay.example.invalid
    port: 443
    uuid: 00000000-0000-0000-0000-000000000001
    # 其余 TLS/传输参数按实际节点补齐
  - name: "exit-landing"
    type: shadowsocks
    server: landing.example.invalid
    port: 8388
    cipher: 2022-blake3-aes-128-gcm
    password: "PLACEHOLDER_PASSWORD"
    dialer-proxy: "relay-front"   # 关键字段：指定由前置节点拨号转发

# 方式二：官方 sing-box（outbounds JSON 片段示例）
{
  "outbounds": [
    {
      "type": "vless",
      "tag": "relay-front",
      "server": "relay.example.invalid",
      "server_port": 443,
      "uuid": "00000000-0000-0000-0000-000000000001"
    },
    {
      "type": "shadowsocks",
      "tag": "exit-landing",
      "server": "landing.example.invalid",
      "server_port": 8388,
      "method": "2022-blake3-aes-128-gcm",
      "password": "PLACEHOLDER_PASSWORD",
      "detour": "relay-front"     // 关键字段：等价于链式前置转发
    }
  ]
}`
    },
    {
      id: 'mig-config',
      heading: '配置说明：迁移后必须逐项核对的七项验收清单',
      paragraphs: [
        '新客户端成功连上第一个海外网页只算完成了一半，真正可靠的日常办公环境需要完整通过下面七项验收，才能确保不会在关键时刻掉链子。'
      ],
      table: {
        headers: ['验收序号', '检查项目', '合格标准表现', '异常时的排查方向'],
        rows: [
          ['1', '本地端口与进程洁净度', '仅存在新客户端与对应内核进程，无端口报错', '检查是否有旧版开机自启复活'],
          ['2', '国内直连与办公内网', '国内网站与路由器后台毫秒级直连打开', '核对是否误锁在全局模式或漏配跳过名单'],
          ['3', '海外目标与真连接延迟', '实际网页加载顺畅，真连接测试非超时状态', '核对协议对应的引擎与系统时钟误差'],
          ['4', 'DNS 解析行为', '无明显解析超时、无错误将内网域名送往海外', '检查 DNS 覆写与内网域名排除规则'],
          ['5', '终端与特殊软件接管', '按需开启 TUN 或设置终端代理变量后可正常拉取', '检查 Service 服务权限或杀软拦截日志'],
          ['6', '退出回退安全性', '关闭代理开关并退出新软件后直连立即恢复', '核对新软件的系统代理清理行为'],
          ['7', '订阅自动更新与覆写留存', '手动触发一次订阅刷新后个人规则未被冲掉', '将个人修改迁移至 Merge/Override 覆写中']
        ]
      }
    },
    {
      id: 'mig-troubleshoot',
      heading: '常见故障解决：切换过渡期的高发磕碰',
      paragraphs: [
        '把流量切到新客户端的首日，偶尔会出现一两个与习惯差异相关的小插曲，以下四条经验可以帮助你快速化解。'
      ],
      list: [
        'Clash Verge Rev 导入旧链接提示语法错误：它需要机场提供的 Clash YAML 订阅链接，而非 NekoRay 常用的单行 Base64 或 vless:// 列表；返回机场后台改复制专用 YAML 入口即可。',
        'v2rayN 解压后发现核心被系统安全软件拦截：确认包体源自 2dust 官方 GitHub 仓库且文件校验一致后，在安全中心保护历史中查看记录并做受控目录放行。',
        '链式转发在 mihomo 中出现循环报错：核查 dialer-proxy 或 detour 指向的节点名称是否与前置节点完全一致（区分大小写），并确保没有把落地节点反过来指向前置形成死环。',
        'Linux 桌面下 Clash Verge Rev 启动报错或白屏：检查是否已安装系统对应的 webkit2gtk 与托盘图标依赖库，优先选用与发行版匹配的 deb 或 rpm 包安装。'
      ]
    },
    {
      id: 'mig-security',
      heading: '安全注意事项：利用迁移契机顺带做一次安全升级',
      paragraphs: [
        '每次更换代理客户端都是一次难得的“环境大扫除”机会。既然已经把配置重新梳理了一遍，不妨顺便落实三条长期安全习惯。'
      ],
      list: [
        '如果过去曾经在搜索网站下载过疑似来源不清的 NekoRay 整合包，迁移完成后务必登录所有相关机场重置一遍订阅地址，彻底吊销旧 Token。',
        '若日常会在咖啡厅或公共 Wi-Fi 使用笔记本，确保新客户端中“允许局域网连接”处于默认关闭状态，收紧本地监听端口边界。',
        '在验证新客户端稳定后，及时卸载或删除磁盘上遗留的旧程序文件夹与未加密的临时配置文件，并关闭所有对 NekoRay 历史镜像站的收藏夹记录。'
      ]
    },
    {
      id: 'mig-summary',
      heading: '总结：平滑退场是对历史工具最好的尊重',
      paragraphs: [
        'NekoRay 在其活跃年代以轻巧的 Qt 界面和灵活的双核心设计服务过大量跨系统用户，而如今及时迁出同样是一名理性网络使用者的应有判断。按照自身需求选定 Clash Verge Rev、v2rayN、FlClash 或官方 sing-box 后，你不仅能立刻恢复对现代 VLESS、Reality、Hysteria2 与二进制规则集的完整支持，也能重新获得持续的安全漏洞修复。',
        '完成全部七项验收并彻底清理旧目录后，你的桌面代理环境就已经正式迈入现代活跃生态。后续若需进一步探索多订阅覆写、DNS 优化或跨端协同，可直接前往对应新客户端的专属档案页查阅更深入的操作指南。'
      ]
    }
  ],
  faq: [
    {
      q: '原本在 Windows 和 Linux 双系统都用 NekoRay，现在想只学一款新软件该选谁？',
      a: '如果两台电脑都具备图形桌面且希望操作习惯高度统一，可以优先在 Clash Verge Rev 与 FlClash 之间选择：前者在桌面端脚本覆写与 Service 模式上更加成熟，后者则额外覆盖了 Android 移动端并支持 WebDAV 同步；若偏爱命令行配置与极简轻量，官方 sing-box 则是跨端最一致的底座。'
    },
    {
      q: '迁移到 v2rayN 后能像以前在 NekoRay 里那样同时处理 Xray 和 sing-box 协议吗？',
      a: '完全可以。v2rayN 本身就是活跃维护的多核心前端，支持在核心类型设置中按协议类别分别指派 Xray-core 或 sing-box 驱动引擎，既能兼容常见的 VLESS Reality 特性，也能顺利调度 Hysteria2 与 TUIC 等现代协议，非常适合原 NekoRay 3.26 双核用户平滑迁入。'
    },
    {
      q: '迁入新客户端后，需要立刻把旧电脑上的 NekoRay 文件永久粉碎删除吗？',
      a: '建议采用“短周期冷保留”策略：先彻底退出并关闭旧版开机自启与代理接管，保留离线备份的 config 副本观察一至两周；待确认新客户端覆盖了全部办公内网、自建节点与链式规则且运行稳定后，再彻底删除旧程序目录和明文备份包，既防遗漏又避免敏感凭据长期留存。'
    }
  ],
  relatedLinks: [
    { label: 'NekoRay 历史档案总览', path: '/clients/nekoray/' },
    { label: '旧版配置与节点安全导出', path: '/clients/nekoray/legacy-config-and-node-export/' },
    { label: 'Clash Verge Rev 官方档案', path: '/clients/clash-verge-rev/' },
    { label: 'v2rayN 官方档案与指南', path: '/clients/v2rayn/' },
    { label: 'FlClash 四端统一档案', path: '/clients/flclash/' }
  ]
};
