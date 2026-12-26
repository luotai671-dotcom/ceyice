/**
 * AI 工具导航中心、AI 工具深度教程、客户端教程中心与五端教程原创内容（8 个独立页面）
 */

export const AI_AND_CLIENT_PAGES = [
  {
    path: '/ai-tools/',
    groupId: 'ai-hub',
    navLabel: 'AI工具导航',
    eyebrow: 'AI DIRECTORY · 11 CATEGORIES',
    title: 'AI 工具导航：11 大核心分类入口、场景分工与网络配置要点',
    metaTitle: 'AI 工具导航：ChatGPT/Claude/Gemini/Cursor 等 11 类索引｜机场测一测',
    metaDescription:
      '机场测一测独立打造的 AI 工具导航中心，完整覆盖 ChatGPT、Claude、Gemini、Perplexity、Cursor、GitHub Copilot、Codex、AI编程、图像、视频与语音 11 个真实可点击分类。',
    lead: '与单纯堆放外链图标的导航站不同，这里的每一个 AI 工具分类都对应独立的说明页、网络访问注意要点、常见误区与 FAQ。点击下方任意分类卡片即可进入对应专题。',
    updatedAt: '2026-12-25',
    badge: '11 大分类',
    showAiDirectory: true,
    sections: [
      {
        id: 'ai-directory-how',
        heading: '按“工作任务”而非热度挑选 AI 工具',
        paragraphs: [
          '面对层出不穷的大模型与生成式应用，普通用户最容易陷入同时订阅四五款重叠服务的误区。把工具按“通用对话”“带引用的研究搜索”“代码与终端协作”“图像/视频/语音多模态”四组来分工，既能减少切换成本，也更容易针对每类工具的网络需求匹配合适节点。',
        ],
        list: [
          '通用对话与推理：ChatGPT、Claude、Gemini 均具备强综合能力，日常保留 1–2 款主力即可。',
          '实时调研与文献检索：Perplexity 以检索优先和角标引用见长，适合事实初筛。',
          '开发编程与自动化：Cursor、GitHub Copilot、Codex 覆盖编辑器内与终端侧不同深度。',
          '多模态创作：图像、视频与语音工具对 CDN、上行带宽与 UDP 转发各有侧重。',
        ],
      },
      {
        id: 'ai-network-principle',
        heading: '稳定使用海外 AI 服务的三条通用网络习惯',
        paragraphs: [
          '不论你使用哪一类 AI 工具，减少故障和账号风控的核心逻辑高度一致：保持**固定且受支持区域的干净出口**、为 **IDE 与终端单独核验代理穿透**、并在大文件创作任务中**留意流量倍率与 CDN 域名完整性**。关于更系统的配置方法，可以继续阅读《AI 工具深度教程》。',
        ],
      },
    ],
    faq: [
      {
        q: '这 11 个 AI 工具分类都能直接点击进入详情吗？',
        a: '可以。每个分类都建立了独立静态页面（如 `/ai-tools/chatgpt/`、`/ai-tools/claude/`、`/ai-tools/cursor/` 等），内含功能定位、适用场景、网络注意要点、避坑清单与专属 FAQ。第三阶段还将为每个分类继续扩写 ≥2 篇长篇深度教程。',
      },
      {
        q: '是否需要为每一款 AI 工具单独买一条不同的机场线路？',
        a: '通常不需要。只要你的主力线路具备稳定低风控的受支持区域出口、良好的 HTTP/2 长连接兼容性以及完善的 UDP 支持，就能同时覆盖绝大多数 AI 工具。真正需要单独规划的是备用节点与大流量下载所用的 1x 倍率线路。',
      },
    ],
    related: [
      { label: 'AI 工具深度教程', path: '/ai-guides/' },
      { label: 'AI 账号地区不匹配排查', path: '/articles/ai-account-region-mismatch-diagnosis/' },
      { label: '开发者终端与 IDE 代理踩坑', path: '/articles/developer-terminal-git-proxy-pitfalls/' },
      { label: '客户端教程中心', path: '/clients/' },
    ],
  },
  {
    path: '/ai-guides/',
    groupId: 'ai-hub',
    navLabel: 'AI工具深度教程',
    eyebrow: 'AI WORKFLOW GUIDES',
    title: 'AI 工具深度教程：网络隔离、终端穿透、多模态流量管理与故障排查',
    metaTitle: 'AI 工具深度教程：工作流配置与网络稳态实务｜机场测一测',
    metaDescription:
      '系统梳理海外 AI 工具从账号环境隔离、浏览器分流、终端代理穿透到图像/视频大文件传输的实操要点与排查顺序，拒绝泛泛而谈。',
    lead: '用好海外 AI 工具，往往卡在两类问题：一是不知道如何把不同工具串进真实工作流，二是反复遭遇地区限制、连接重置与终端不走代理。本页把跨平台通用的 AI 实战原则整理为可执行的步骤。',
    updatedAt: '2026-12-25',
    badge: '深度实操',
    sections: [
      {
        id: 'env-isolation',
        heading: '第一课：建立干净独立的浏览器与账号环境',
        paragraphs: [
          '如果你长期在同一个浏览器窗口混用办公账号、国内站点与多家海外 AI 工具，插件冲突、Cookie 污染与地区跳转异常会变得极难定位。为高频使用的 AI 平台建立单独的浏览器用户配置文件（Profile），并固定选择同一国家/区域的低复用节点，是最省心的起手式。',
        ],
      },
      {
        id: 'terminal-and-ide',
        heading: '第二课：让 IDE、终端与浏览器走通同一条链路',
        paragraphs: [
          '使用 Cursor、GitHub Copilot 或 Codex 等研发工具时，经常出现“网页版正常，命令行报 timeout”的割裂。原因是终端进程与部分底层库默认不读取系统的图形 HTTP 代理。此时有两种成熟路线：',
        ],
        list: [
          '精细环境变量法：在当前终端会话显式设置 `HTTPS_PROXY`、`HTTP_PROXY` 和 `NO_PROXY`，适合按需控制、不影响内网。',
          '虚拟网卡 TUN 法：在客户端开启 TUN 模式接管所有进程流量，同时严格配置局域网、WSL2 与内网域名绕过清单。',
        ],
      },
      {
        id: 'multimodal-quota',
        heading: '第三课：多模态任务的流量与带宽管理',
        paragraphs: [
          '纯文字对话的流量消耗极低，但涉及 AI 绘图大图预览、视频参考素材上传和 4K 成片下载时，流量账单会迅速放大。建议把“低延迟对话组”和“1x 低倍率下载组”分开维护，既保证交流顺滑，又不把昂贵的专线额度消耗在重复拉取视频成片上。',
        ],
      },
      {
        id: 'roadmap-stage3',
        heading: '11 大分类双轨教程体系说明',
        paragraphs: [
          '目前 11 大 AI 工具分类已建成 15 个独立专题页与 43 篇原创深度教学文章（其中 ChatGPT、Claude、Gemini、Cursor 等重点工具各 3 篇，全部正文 ≥ 2,300 汉字并标注核验日期），可直接从本页上方目录或 AI 工具导航中心点击进入。',
        ],
      },
    ],
    faq: [
      {
        q: '浏览器提示地区不支持时，应该先换节点还是先清缓存？',
        a: '推荐按固定顺序排查：第一步确认当前出口 IP 归属地与是否启用了正确的代理策略组；第二步用无痕窗口验证，区分是不是旧 Cookie 或本地存储记录了此前的地区状态；第三步核查账号注册地与支付账单区域是否本身就在受限列表。',
      },
      {
        q: '在公司电脑上给终端配置代理有什么安全提醒？',
        a: '务必先确认公司 IT 合规要求，并将企业内部域名、代码仓库、数据库内网地址与 `127.0.0.1` 加入 `NO_PROXY` 绕过列表，避免内部流量异常外泄或导致内网访问彻底失效。',
      },
      {
        q: '是否推荐使用第三方的“镜像站”代替官方 AI 入口？',
        a: '涉及工作文档、私人对话、源代码与 API 密钥时，应优先使用官方渠道。不明来源的第三方中转站无法核实数据留存策略，存在信息泄露与账号封禁风险。',
      },
    ],
    related: [
      { label: 'AI 工具导航（11 分类）', path: '/ai-tools/' },
      { label: '开发者终端与 Git 代理踩坑', path: '/articles/developer-terminal-git-proxy-pitfalls/' },
      { label: 'AI 账号地区不匹配排查', path: '/articles/ai-account-region-mismatch-diagnosis/' },
      { label: 'UDP 与 HTTP/3 对语音的影响', path: '/articles/udp-forwarding-quic-voice-impact/' },
    ],
  },
  {
    path: '/clients/',
    groupId: 'clients',
    navLabel: '客户端教程中心',
    eyebrow: 'CLIENT HUB · 5 PLATFORMS',
    title: '客户端教程中心：五端开源代理工具选型、模式对比与基础配置规范',
    metaTitle: '客户端教程中心：Windows/macOS/Linux/Android/iOS 总览｜机场测一测',
    metaDescription:
      '系统梳理五大操作系统的客户端生态、mihomo（Clash Meta）/sing-box/Xray 核心差异、系统代理与 TUN 模式取舍及订阅安全习惯。',
    lead: '再好的线路，如果配错客户端内核、漏开系统权限或混用了过期规则，体验也会大打折扣。本中心汇总五端选型矩阵与通用操作规范，点击各平台入口即可查看系统专属指南。',
    updatedAt: '2026-12-25',
    badge: '五端总览',
    sections: [
      {
        id: 'platform-matrix',
        heading: '五端核心生态与排查侧重点对照',
        paragraphs: [
          '不同操作系统在网络权限模型、后台保活机制与代理接管方式上差异明显，下表帮助你快速定位自己要优先关注的技术环节。',
        ],
        table: {
          headers: ['平台', '常用生态方向', '接管机制要点', '最常见踩坑点'],
          rows: [
            ['Windows', 'mihomo 系 GUI、sing-box 客户端、v2rayN', '系统 HTTP 代理 / TUN 虚拟网卡', '系统代理残留、杀软拦截内核、WSL2 隔离'],
            ['macOS', 'mihomo 系 GUI、sing-box、Surge/Stash', '系统代理 / Network Extension', '首次授权拒绝、休眠唤醒后断流、终端未生效'],
            ['Linux', 'sing-box、mihomo CLI、桌面客户端', '环境变量 / TUN / TProxy 透明代理', 'systemd 守护配置、权限能力（CAP_NET_ADMIN）'],
            ['Android', 'sing-box、Clash Meta 分支、v2rayNG', 'Android VpnService 通道', '国产 ROM 杀后台、私人 DNS 冲突、分应用漏勾'],
            ['iOS', 'Shadowrocket、Stash、Loon、sing-box', 'iOS NEPacketTunnelProvider', '规则集过大触发内存回收、Apple ID 区域限制'],
          ],
        },
      },
      {
        id: 'core-choice',
        heading: '为什么现在优先选择支持 VLESS 与 Reality 的现代内核',
        paragraphs: [
          '早已停止维护的早期原版内核无法解析 VLESS、Reality、`xtls-rprx-vision` 等主流字段，直接后果是导入新订阅后“列表空空如也”或大量节点报错。确认客户端底层基于持续维护的 mihomo（Clash Meta）、sing-box 或 Xray-core，能一次性避免大多数协议兼容问题。',
        ],
      },
      {
        id: 'subscription-safety',
        heading: '保护订阅链接与配置安全的三个好习惯',
        paragraphs: [
          '订阅 URL 本质上是携带个人鉴权 Token 的钥匙，任何人拿到它都可能盗用你的流量额度。请勿将订阅链接发到公开群聊或代码仓库，谨慎使用来路不明的在线订阅转换网站；如怀疑泄露，应立即在服务商面板重置订阅地址。',
        ],
      },
    ],
    faq: [
      {
        q: '系统代理模式和 TUN 虚拟网卡模式应该怎么选？',
        a: '如果你只用浏览器和少量支持系统代理的软件，系统代理更轻量、不易与内网 VPN 冲突；如果你需要让命令行工具、桌面客户端、游戏或所有软件统一按规则分流，TUN 模式更彻底，但要注意配置好局域网和内网网段绕过。',
      },
      {
        q: '同一个账号可以在手机和电脑上同时使用一个订阅吗？',
        a: '通常可以，但请先查看服务商套餐的「同时在线设备数限制」。若家中多台设备同时开启，注意不要超出并发上限以免触发连接踢出或风控提醒。',
      },
      {
        q: '客户端应该从哪里下载才最安全？',
        a: '优先从项目官方 GitHub Releases 页面或官方应用商店下载，并核对发布者与版本说明。严禁下载搜索引擎广告位或陌生网盘分享的“破解版”“整合加速版”。',
      },
    ],
    related: [
      { label: 'Windows 教程', path: '/clients/windows/' },
      { label: 'macOS 教程', path: '/clients/macos/' },
      { label: 'Linux 教程', path: '/clients/linux/' },
      { label: 'Android 教程', path: '/clients/android/' },
      { label: 'iOS 教程', path: '/clients/ios/' },
    ],
  },
  {
    path: '/clients/windows/',
    groupId: 'clients',
    navLabel: 'Windows教程',
    eyebrow: 'CLIENT · WINDOWS',
    title: 'Windows 客户端教程：内核核验、TUN 接管、代理残留修复与 WSL2 协同',
    metaTitle: 'Windows 机场客户端教程：系统代理、TUN 与 WSL2 配置｜机场测一测',
    metaDescription:
      '详解 Windows 10/11 下现代代理客户端的安装检查、系统 HTTP 代理与 TUN 模式差异、异常退出导致无法上网修复及 WSL2/终端代理协同方案。',
    lead: 'Windows 桌面环境软件种类繁杂，代理问题往往出现在“浏览器能用但终端超时”“关掉软件后整个电脑断网”以及“WSL2 找不到宿主机代理”三个典型环节。',
    updatedAt: '2026-12-25',
    badge: 'Windows 实操',
    sections: [
      {
        id: 'win-setup',
        heading: '基础配置与内核检查步骤',
        paragraphs: [
          '首次在 Windows 部署现代客户端（如基于 mihomo、Xray-core 或 sing-box 的开源图形界面）时，建议按以下顺序建立基线：',
        ],
        list: [
          '从官方发布渠道获取安装包，确认解压或安装路径不包含特殊异常权限目录。',
          '检查系统日期时间是否已开启“自动设置时间”，减少 TLS / VMess 校验异常。',
          '导入订阅并刷新成功后，先在“规则模式”下验证国内外站点分流，而非一上来直接开启全局。',
          '若需使用 TUN 模式接管全部进程，需确认以合适权限安装并启动虚拟网卡服务，且将内网网段设为直连。',
        ],
      },
      {
        id: 'win-residual',
        heading: '软件崩溃或关机后“完全上不了网”怎么修',
        paragraphs: [
          '这是 Windows 系统代理最常见的小故障：客户端非正常退出时，未能把注册表中的系统代理开关恢复为关闭，导致浏览器继续把请求发向已经关闭的本地端口（例如 `127.0.0.1:7890`）。只需打开「Windows 设置 → 网络和 Internet → 代理 → 手动设置代理」，将“使用代理服务器”关闭即可立即恢复。',
        ],
      },
      {
        id: 'win-wsl-terminal',
        heading: 'PowerShell、Git 与 WSL2 协作要点',
        paragraphs: [
          '在未开启 TUN 模式的情况下，PowerShell 和 Git 往往需要显式指定代理变量；若开启了 WSL2 并使用默认的 NAT 网络模式，WSL2 内部访问宿主机端口需要注意防火墙放行或改用 Mirrored（镜像）网络模式（Windows 11 较新版本支持），这样既简化 localhost 互通，也避免每次重启 IP 变化。',
        ],
      },
    ],
    faq: [
      {
        q: 'Windows 安全中心误报删除了客户端内核怎么办？',
        a: '部分开源代理核心二进制文件偶尔会触发启发式误报。首先务必确认你的安装包确实来自官方 GitHub Releases（可核对 SHA-256 校验值）；在确认来源可信的前提下，再按需将软件安装目录加入本地排除项，切忌对来路不明的安装包关闭防护。',
      },
      {
        q: 'UWP 应用或部分微软商店软件不走系统代理怎么解决？',
        a: 'Windows 的 UWP 应用默认运行在沙盒隔离环境中，禁止访问 `127.0.0.1` 回环地址。最直接的做法是使用客户端提供的回环豁免工具（Loopback Exempt），或改用 TUN 虚拟网卡模式在系统网络层统一转发。',
      },
      {
        q: '同时运行公司 VPN 和个人代理客户端会不会冲突？',
        a: '如果两者同时开启虚拟网卡接管路由，极易出现路由抢占、断网或内网不可达。建议在需要连接公司内网时优先关闭个人 TUN 模式，或精细配置静态路由绕过清单避免彼此重叠。',
      },
    ],
    related: [
      { label: '客户端教程中心', path: '/clients/' },
      { label: '分应用代理与全局模式选择', path: '/articles/when-to-use-per-app-over-global-mode/' },
      { label: '开发者终端与 Git 代理踩坑', path: '/articles/developer-terminal-git-proxy-pitfalls/' },
      { label: '网络故障诊断手册', path: '/diagnostics/' },
    ],
  },
  {
    path: '/clients/macos/',
    groupId: 'clients',
    navLabel: 'macOS教程',
    eyebrow: 'CLIENT · MACOS',
    title: 'macOS 客户端教程：权限放行、休眠重连稳定性与开发终端联动',
    metaTitle: 'macOS 机场客户端教程：系统扩展、TUN 与终端配置｜机场测一测',
    metaDescription:
      '讲解 macOS（含 Apple Silicon）下代理软件的安全放行、系统代理与 Network Extension 差异、合盖唤醒后断流处理及 Zsh 终端代理技巧。',
    lead: 'macOS 对网络扩展与未签名应用的权限管控较为严格，加上笔记本频繁合盖休眠与切换 Wi-Fi，掌握几项核心设置能省下大量反复重装软件的时间。',
    updatedAt: '2026-12-25',
    badge: 'macOS 实操',
    sections: [
      {
        id: 'mac-install',
        heading: '区分芯片架构与首次安全放行',
        paragraphs: [
          '下载客户端时优先匹配 Apple Silicon（`arm64`）或 Intel（`x86_64`）对应版本，既降低内存与功耗开销，也避免转译环境下的偶发异常。若开源软件提示“无法验证开发者”，在确认来源为官方 Release 后，可在「系统设置 → 隐私与安全性」中查看并决定是否放行。',
        ],
      },
      {
        id: 'mac-dns-sleep',
        heading: '合盖休眠唤醒后无法联网的常见原因',
        paragraphs: [
          'macOS 切换无线网络或从深度休眠恢复时，系统 DNS 缓存和增强模式（TUN / Network Extension）虚拟网卡偶发短暂不同步。排查时可先查看客户端是否显示已重新接管系统代理，必要时重启核心服务或切换一次增强模式开关，并在规则模式下核对 Wi-Fi 网卡本身的 DNS 是否被异常锁定为旧值。',
        ],
      },
      {
        id: 'mac-terminal',
        heading: 'Zsh / Homebrew 与开发工具代理联动',
        paragraphs: [
          '在 `~/.zshrc` 中建议定义两个简短的 `proxy_on` 与 `proxy_off` 函数按需启用 `http_proxy`、`https_proxy` 和 `all_proxy`，而不是无条件全局写死。这样既方便 Homebrew、Git 和 CLI 工具拉取海外依赖，也能在关掉代理软件时保持本地终端随时畅通。',
        ],
      },
    ],
    faq: [
      {
        q: 'macOS 开启代理后 Safari 正常，但 Chrome 或命令行没走代理？',
        a: '检查 Chrome 是否安装了其他冲突的代理管理扩展（插件优先级通常高于系统代理）；命令行工具则默认不读取 macOS 系统代理设置，需要配合增强模式（TUN）或显式导出 `https_proxy` 环境变量。',
      },
      {
        q: '为什么升级 macOS 大版本后，原本正常的增强模式突然连不上？',
        a: '系统大版本更新有时会重置网络扩展授权或变更底层权限规则。通常需要先升级客户端到兼容新系统的版本，再进入系统设置的登录项/网络扩展面板重新允许权限。',
      },
      {
        q: 'macOS 上的代理客户端如何避免长期后台高耗电？',
        a: '尽量选用原生支持 Apple Silicon 的轻量客户端，精简过于庞大的冗余远程规则集，并在不需要抓包或调试时关闭详细 Debug 日志落盘，能显著降低后台 CPU 唤醒频率。',
      },
    ],
    related: [
      { label: '客户端教程中心', path: '/clients/' },
      { label: 'Reality 协议研究', path: '/tech/reality/' },
      { label: '开发者终端与 Git 代理踩坑', path: '/articles/developer-terminal-git-proxy-pitfalls/' },
      { label: 'AI 工具深度教程', path: '/ai-guides/' },
    ],
  },
  {
    path: '/clients/linux/',
    groupId: 'clients',
    navLabel: 'Linux教程',
    eyebrow: 'CLIENT · LINUX',
    title: 'Linux 客户端教程：CLI 核心配置、systemd 守护与透明代理边界',
    metaTitle: 'Linux 机场客户端教程：sing-box/mihomo 与终端代理｜机场测一测',
    metaDescription:
      '面向开发者与桌面用户的 Linux 代理实务：环境变量代理、sing-box 与 mihomo 内核守护进程管理、TUN 权限配置与五层故障排查思路。',
    lead: 'Linux 环境缺乏统一的系统级代理抽象，不同发行版、桌面环境与容器工具各有自己的读取规则。理解“环境变量”“TUN 虚拟网卡”与“systemd 服务”三件事，就能稳定掌控大部分场景。',
    updatedAt: '2026-12-25',
    badge: 'Linux 实操',
    sections: [
      {
        id: 'linux-cli-modes',
        heading: 'Linux 下三种常见代理接入方式',
        paragraphs: [
          '根据你是图形桌面办公、纯命令行开发服务器，还是局域网网关节点，选择对应粒度的接入方式最为稳妥：',
        ],
        list: [
          '会话级环境变量：通过 `HTTP_PROXY` / `HTTPS_PROXY` / `NO_PROXY` 控制 `curl`、`git`、`apt` 或构建工具，最安全且便于随时撤销。',
          'TUN 虚拟网卡：依托内核 TUN 设备与 `CAP_NET_ADMIN` 能力接管全部 TCP/UDP 流量，适合桌面综合使用。',
          'TProxy / Redirect 透明代理：多用于家庭网关或旁路路由器，排障复杂度更高，需严格核对 nftables/iptables 与回环防死循环规则。',
        ],
      },
      {
        id: 'linux-systemd',
        heading: '用 systemd 管理内核的规范习惯',
        paragraphs: [
          '无论使用 `sing-box` 还是 `mihomo`，在生产桌面或实验主机上都建议通过 `systemd` unit 文件集中管理，配合 `Restart=on-failure` 与配置文件语法预校验（如 `sing-box check -c config.json`）。修改订阅或分流策略后先检查配置语法再重载服务，可避免配置错误直接导致整机断联。',
        ],
      },
      {
        id: 'linux-dns',
        heading: '避免 systemd-resolved 与本地 DNS 端口冲突',
        paragraphs: [
          'Ubuntu、Fedora 等主流发行版默认由 `systemd-resolved` 监听本地 `127.0.0.53:53`。部署代理内置 DNS 时若强行抢占 `53` 端口会导致服务启动失败。更稳妥的做法是让代理 DNS 监听高位端口（如 `1053`）或通过 TUN Fake-IP 接管查询，并做好清晰的国内/海外域名分流。',
        ],
      },
    ],
    faq: [
      {
        q: '为什么设置了 HTTP_PROXY，`sudo apt update` 却依然没走代理？',
        a: '因为 `sudo` 出于安全策略默认会清理普通用户的环境变量。可以在执行时显式使用 `sudo -E apt update`，或在 `apt` 配置文件中为指定操作单独设置代理选项。',
      },
      {
        q: 'Linux 服务器开启代理后 SSH 突然断开了怎么办？',
        a: '常见原因是启用了全局 TUN 或错误路由规则，把原本直连的 SSH 回包流量也转发进了隧道或误改了默认网关。调试远程主机路由前一定要准备回退方案（如控制台 VNC、定时自动撤销脚本），并优先排除管理端 SSH 端口与局域网段。',
      },
      {
        q: 'Docker 容器里需要怎么访问宿主机的代理？',
        a: '容器内部有独立的网络命名空间，`127.0.0.1` 指向容器自身而非宿主机。需要让代理监听适合的网桥地址并严格限制防火墙仅允许容器网段访问，切勿无鉴权地把代理端口直接暴露在公网网卡上。',
      },
    ],
    related: [
      { label: '客户端教程中心', path: '/clients/' },
      { label: 'VLESS 协议研究', path: '/tech/vless/' },
      { label: '网络故障诊断手册', path: '/diagnostics/' },
      { label: '长连接中断与 NAT 超时排查', path: '/articles/keepalive-and-nat-timeout-disconnects/' },
    ],
  },
  {
    path: '/clients/android/',
    groupId: 'clients',
    navLabel: 'Android教程',
    eyebrow: 'CLIENT · ANDROID',
    title: 'Android 客户端教程：分应用代理、私人 DNS 协同与防后台查杀',
    metaTitle: 'Android 机场客户端教程：分应用、私人DNS与保活设置｜机场测一测',
    metaDescription:
      '详解 Android 手机代理客户端的分应用设置、系统私人 DNS（DoT）冲突排查、国产定制系统防后台清理与 Wi-Fi/5G 切换恢复习惯。',
    lead: '手机端网络环境比桌面端更复杂：随时在蜂窝流量与无线网络之间切换，还有各家厂商激进的省电查杀机制。做好分应用白名单与后台保活，是移动端稳定体验的关键。',
    updatedAt: '2026-12-25',
    badge: 'Android 实操',
    sections: [
      {
        id: 'android-per-app',
        heading: '善用「分应用代理」减少误伤与省电',
        paragraphs: [
          'Android 系统提供的 `VpnService` 接口允许客户端精细决定哪些应用走代理、哪些应用完全绕过。把网银、外卖、打车、国内视频和办公考勤等应用直接排除在代理之外，不仅能避免触发异地登录风控和位置漂移，也能减少不必要的规则匹配功耗。',
        ],
      },
      {
        id: 'android-private-dns',
        heading: '注意系统「私人 DNS」与客户端分流的协调',
        paragraphs: [
          '如果在 Android 系统设置中开启了第三方“私人 DNS”（DNS-over-TLS），部分应用可能会绕过客户端内部的域名分流或 Fake-IP 机制，表现为“明明写了分流规则却不起作用”或境外站点解析缓慢。排障时可将系统私人 DNS 暂设为“关闭”或“自动”进行对照测试。',
        ],
      },
      {
        id: 'android-keepalive',
        heading: '防止国产 ROM 后台自动断开的三项设置',
        paragraphs: [
          '如果你发现锁屏十几分钟后代理就自动掉线，通常不是节点不稳定，而是手机系统省电策略回收了后台进程。按需依次设置：电池优化设为“无限制”、在多任务界面给客户端加锁、以及在系统设置里允许自启动与后台驻留。',
        ],
      },
    ],
    faq: [
      {
        q: 'Android 切换 Wi-Fi 到 5G 后突然断流怎么办？',
        a: '蜂窝网络与无线网切换涉及底层 IP 与 DNS 变更，部分客户端的旧长连接尚未及时重置。可确认客户端是否开启了网络切换自动重载，若遇临时卡死，开关一次连接按钮即可快速重建隧道。',
      },
      {
        q: '手机端应该从哪里安装代理客户端 APK？',
        a: '优先通过项目官方 GitHub Releases 下载并核对架构（绝大多数现代手机为 `arm64-v8a`），或通过 Google Play 官方商店获取。不要安装论坛转存的未知修改版 APK。',
      },
      {
        q: '为什么开启代理后国内某些银行 App 提示安全风险？',
        a: '部分金融应用会主动检测设备是否启用了系统 VPN 接口。解决办法是在客户端的「分应用代理」中将这些应用勾选为绕过/直连，或仅在需要时临时关闭代理。',
      },
    ],
    related: [
      { label: '客户端教程中心', path: '/clients/' },
      { label: '移动端出差弱网稳态习惯', path: '/articles/mobile-roaming-5g-hotel-wifi-proxy-habits/' },
      { label: '分应用代理与全局模式选择', path: '/articles/when-to-use-per-app-over-global-mode/' },
      { label: '网络故障诊断手册', path: '/diagnostics/' },
    ],
  },
  {
    path: '/clients/ios/',
    groupId: 'clients',
    navLabel: 'iOS教程',
    eyebrow: 'CLIENT · IOS',
    title: 'iOS 客户端教程：规则精简、内存红线管理与稳态后台设置',
    metaTitle: 'iOS 机场客户端教程：规则优化、内存控制与连接排查｜机场测一测',
    metaDescription:
      '讲解 iPhone/iPad（iOS/iPadOS）下代理扩展的内存限制、主流客户端配置要点、连接酒店 Wi-Fi 认证页技巧及省电稳定建议。',
    lead: 'iOS 系统的网络扩展进程（Network Extension）拥有严格的系统内存上限。许多“用着用着自己断开”的困扰，根源并不是线路差，而是规则集与图标重写插件塞得太满触发了系统强制回收。',
    updatedAt: '2026-12-25',
    badge: 'iOS 实操',
    sections: [
      {
        id: 'ios-memory',
        heading: '理解 iOS 网络扩展的内存红线',
        paragraphs: [
          '不同于桌面端动辄可用数百 MB 内存，iOS 分配给 VPN 网络扩展的常驻内存非常克制。如果同时订阅了十几个动辄数万条规则的远程列表、开启了复杂 HTTPS 解密重写和大量脚本，后台极易因触碰内存阈值而被系统静默终止并重新拉起，造成瞬时断流与耗电上升。',
        ],
      },
      {
        id: 'ios-lean-setup',
        heading: '保持长期稳定的精简配置习惯',
        paragraphs: [
          '让 iOS 端像系统内置功能一样省心，通常只需坚持四件事：',
        ],
        list: [
          '只保留确实需要的分流规则与轻量 GeoIP/Geosite 库，定期清理失效订阅。',
          '无特殊抓包调试需求时，关闭常驻的 HTTPS 解密与多余重写脚本。',
          '在连接机场、酒店或高铁等需要弹窗认证的公共 Wi-Fi 前，先暂停代理完成网页认证。',
          '将客户端更新频率设为合理间隔（如每天一次或手动），减少不必要的后台唤醒。',
        ],
      },
      {
        id: 'ios-appstore',
        heading: '账号安全与跨区安装提醒',
        paragraphs: [
          '由于不同地区商店上架情况不同，若需切换商店账号获取正版客户端，**务必仅在 App Store 商店入口内临时切换，切勿在系统「iCloud」主账户处登录陌生共享账号**，以防锁机或个人照片/通讯录泄露风险。',
        ],
      },
    ],
    faq: [
      {
        q: '为什么 iPhone 锁屏后连接偶尔会自动断开？',
        a: '常见原因有三类：一是规则过多引发网络扩展内存溢出重启；二是系统“低电量模式”或后台限制干扰；三是所处 Wi-Fi 与蜂窝数据自动切换（如无线局域网助理）引发短时重连。先精简规则再观察通常能显著改善。',
      },
      {
        q: 'iOS 上导入订阅后提示格式不支持怎么办？',
        a: '先确认订阅来源下发的是否为当前客户端兼容格式，其次检查 iOS 客户端本身是否为较新版本（旧版本可能不支持 VLESS 或 Reality 参数）。更新客户端后再次拉取订阅即可排查。',
      },
      {
        q: '按需连接（On Demand）要不要一直开着？',
        a: '在日常固定家庭 Wi-Fi 和蜂窝环境下，合理设置按需规则能自动恢复连接；但在频繁进出商场/酒店认证网络时，有时会干扰弹出认证页面，必要时知道如何一键暂停即可。',
      },
    ],
    related: [
      { label: '客户端教程中心', path: '/clients/' },
      { label: 'iPadOS 教程', path: '/clients/ipados/' },
      { label: '移动端出差弱网稳态习惯', path: '/articles/mobile-roaming-5g-hotel-wifi-proxy-habits/' },
      { label: 'VLESS 协议研究', path: '/tech/vless/' },
    ],
  },
  {
    path: '/clients/ipados/',
    groupId: 'clients',
    navLabel: 'iPadOS教程',
    eyebrow: 'CLIENT · IPADOS',
    title: 'iPadOS 客户端教程：大屏分屏办公、台前调度与扩展内存稳态指南',
    metaTitle: 'iPadOS 机场客户端教程：分屏配置、内存控制与排查｜机场测一测',
    metaDescription:
      '面向 iPad 用户的 iPadOS 代理客户端实操说明，覆盖大屏分屏/台前调度协作、NEPacketTunnelProvider 内存限制、外接键鼠与 Wi-Fi/蜂窝切换排查。',
    lead: 'iPadOS 看似与 iOS 同源，但在台前调度多窗口、外接显示器、长时间视频会议及大屏查阅海外技术文档的场景下，网络稳定性与内存占用特征有其独特注意点。',
    updatedAt: '2026-12-25',
    badge: 'iPadOS 实操',
    sections: [
      {
        id: 'ipados-diff',
        heading: 'iPadOS 与 iPhone 日常使用习惯的三点差异',
        paragraphs: [
          '平板端往往同时开启多个后台文档、笔记、视频会议与浏览器标签页，因此除了遵守与 iOS 相同的规则精简原则外，还需要特别留意长时间分屏与外接电源/休眠唤醒的连续性。',
        ],
        list: [
          '多窗口并行流量集中：分屏浏览网页加后台同步云文档时，确保国内站点与 iCloud 直连规则清晰以免误耗流量。',
          '外接键盘与局域网协作：使用隔空投送（AirDrop）或随航（Sidecar）功能时，保持绕过局域网与 Apple 本机发现规则正常。',
          '同样受网络扩展内存红线约束：避免堆砌过大的远程脚本或无关重写规则。',
        ],
      },
      {
        id: 'ipados-check',
        heading: '从安装到长期维护的关键核对项',
        paragraphs: [
          '与 iPhone 一致，跨区获取官方客户端时请仅在 App Store 商店入口操作，切勿在系统 iCloud 主账户登录陌生共享账号；若外出使用酒店或咖啡馆公共 Wi-Fi，记得先暂停代理完成门户页认证后再恢复连接。',
        ],
      },
    ],
    faq: [
      {
        q: 'iPadOS 可以直接复用 iPhone 上精简好的配置吗？',
        a: '可以，绝大多数同款客户端支持通过本地加密导入或个人私密同步方式迁移规则与节点分组。迁移后建议先在分屏办公和视频播放场景验证一次，确保局域网与国内服务直连正常。',
      },
      {
        q: '为什么 iPad 连接蓝牙或 USB-C 拓展坞有线网卡后代理断流？',
        a: '网络接口从 Wi-Fi 切换至有线以太网会改变底层默认路由与 DNS 分配，部分网络扩展需几秒钟重新绑定接口；若出现僵死，手动重开一次连接开关即可恢复。',
      },
      {
        q: '哪里查看 iPadOS 的完整 12 步实操教程？',
        a: '请直接点击本页下方“本平台完整实操教程”卡片进入独立长文，完整覆盖安装、导入、更新、系统代理、DNS 排障与卸载清理全部步骤。',
      },
    ],
    related: [
      { label: '客户端教程中心', path: '/clients/' },
      { label: 'iOS 教程', path: '/clients/ios/' },
      { label: 'macOS 教程', path: '/clients/macos/' },
      { label: '移动端出差弱网稳态习惯', path: '/articles/mobile-roaming-5g-hotel-wifi-proxy-habits/' },
    ],
  },
];
