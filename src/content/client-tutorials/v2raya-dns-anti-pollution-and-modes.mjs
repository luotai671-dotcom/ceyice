export default {
  code: 'CY-CT-V2A4',
  clientId: 'v2raya',
  seriesOrder: 4,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/v2raya/',
  activeNavPath: '/clients/',
  url: '/clients/v2raya/dns-anti-pollution-and-modes/',
  category: 'v2rayA',
  badge: 'DNS 防污染',
  verifiedAt: '2026-12-26',
  title: 'v2rayA 防止 DNS 污染与多模式解析配置：端口 53 冲突与死循环排查',
  seoTitle: 'v2rayA DNS 防污染配置指南｜高级 DNS 语法与 AdGuard Home 共存｜机场测一测',
  metaDescription: '详解 v2rayA 防止 DNS 污染选项与高级分流上游语法，解决 systemd-resolved 与 dnsmasq 53 端口占用、DNS 查询死循环及 IPv6 AAAA 泄漏问题。',
  summary: '深入梳理 Linux 透明代理环境下域名解析污染、53 端口抢占与 DNS 死循环的常见根因，提供国内外分流上游 DNS 高级语法范例、与 systemd-resolved 或 AdGuard Home 及 dnsmasq 的清晰协作架构以及命令行 dig 实测验证步骤。',
  geoSnapshot: {
    whatIsIt: '专门解决 v2rayA 透明代理环境中域名污染、53 端口抢占与 DNS 循环依赖的深度配置教程。',
    publicFacts: 'v2rayA 高级 DNS 设置支持 [协议://]服务器[:端口] -> [出站标签] 语法，按自上而下顺序分流与回落；可选择开启内置防污染或交由外部工具接管。',
    checkFocus: '核查宿主机 53 端口占用进程、确保国内域名由直连上游解析而境外加密 DNS 走代理通道、避免 DNS 服务相互指回形成查询死循环。',
    basis: '依据 v2rayA 官方高级 DNS 说明、Linux systemd-resolved 运行规律及常见透明网关防泄漏测试流程整理。',
    unknowns: '运营商对 UDP 53 端口劫持与公共 DoH 服务可达性随地区和网络时段存在变化，宜以本机实测为准。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：查清宿主机谁在监听 53 端口',
      paragraphs: [
        '在 Linux 透明代理的所有故障里，超过一半表面上看起来像“节点突然断了”或“国外网站转圈打不开”，剥开日志一看其实都是 DNS 出了问题。例如 Ubuntu 桌面和服务器默认运行着 `systemd-resolved` 并占用 `127.0.0.53:53`；OpenWrt 默认由 `dnsmasq` 掌管 `53` 端口；很多家庭用户还在同台 NAS 上装了 `AdGuard Home` 做广告过滤。',
        '如果不在动手前厘清“宿主机到底是谁在监听 53 端口、最终又把查询发给谁”，开启 v2rayA 的内置防污染后就极易出现端口绑定失败、查询互相转发成死循环，或者本地域名解析超时拖垮整个网页加载。',
      ],
      codeBlock: `# 1. 检查当前占用 TCP/UDP 53 端口的具体进程
sudo ss -tulnp | grep ':53 '

# 2. 查看宿主机当前的系统解析配置（留意是否为指向 127.0.0.53 的软链接）
ls -l /etc/resolv.conf
cat /etc/resolv.conf`,
    },
    {
      id: 'environment',
      heading: '适用环境与三类 DNS 协作架构对比',
      paragraphs: [
        '本文面向已开启或准备开启 v2rayA 透明代理的 Linux 主机、软路由及旁路由环境。根据你是否额外运行外部 DNS 组件，可以把 DNS 架构清晰划分为三种分工方案：不要让两套程序同时抢着拦截同一个 `53` 端口，明确单一入口与唯一上游才是长期稳定的秘诀。',
      ],
      table: {
        headers: ['架构方案', '谁负责对内接收 DNS 查询', 'v2rayA 防污染选项建议', '适合人群与特点'],
        rows: [
          ['方案一：v2rayA 独立接管', 'v2rayA 透明拦截并分流转发', '开启（选「仅防污染」或高级分流）', '纯净单机或简单网关，配置最少'],
          ['方案二：配合 systemd-resolved / dnsmasq', '系统服务监听本地，上游按需转发', '视端口冲突关闭抢占或明确 Upstream', 'Ubuntu/OpenWrt 默认环境，兼顾本地域名'],
          ['方案三：配合 AdGuard Home / dnsproxy', 'AdGuard Home 统一监听 `53` 做去广告', '关闭内置防污染，改由 RoutingA 放行上游', '进阶全屋网关，去广告与分流各司其职'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '详细操作步骤：理顺内置防污染与分流上游',
      paragraphs: [
        '在 v2rayA 的「设置」页面中，与解析直接相关的核心选项主要是「防止 DNS 污染」以及展开后的「高级设置」（自定义上游 DNS 规则）。下面的步骤适用于主流单机与纯净旁路由场景，让你既能避免国内网站被错解到海外 CDN，也能保证境外域名拿到真实未被污染的 IP。',
      ],
      ordered: [
        '先在终端确认没有两个服务同时争抢 `53` 端口；若 `systemd-resolved` 干扰 Docker 容器或本机解析，按需在 `/etc/systemd/resolved.conf` 中评估 `DNSStubListener=no`（修改前先备好静态 `/etc/resolv.conf` 避免断网）。',
        '登录 v2rayA 管理页面进入「设置」，确认「透明代理」已处于稳定运行模式，先观察默认状态下的 DNS 响应是否正常。',
        '根据自身网络选择「防止 DNS 污染」档位：如果只想避免海外域名被抢答污染而无特殊定制需求，可先选用内置推荐的分流防污染选项。',
        '若有精细化需求（例如优先走国内 TCP DNS 防 UDP 劫持、境外走加密 DoH 走代理通道），切换为「高级设置」模式并填入逐行分流规则。',
        '检查「RoutingA」或白名单规则，确保上面指定给代理通道的境外 DoH/DoT 域名（例如 `dns.google`）明确走向 `proxy`，而国内直连 DNS IP（例如 `223.5.5.5`）明确走向 `direct`。',
        '保存应用并重启一次代理主开关，随后用命令行工具分别测试国内 CDN 域名、海外域名以及局域网内主机名解析是否准确快速。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：高级 DNS 分流语法与外部 AdGuard Home 协同',
      paragraphs: [
        'v2rayA 的高级 DNS 配置框采用非常直观的一行一条规则写法，格式为 `[协议://]服务器地址[:端口] -> [出站标签]`。核心会按照从上到下的顺序尝试并结合目标标签决定请求是直接发出还是穿过代理隧道。下面是一份兼顾国内解析速度与境外防污染的经典示例：',
      ],
      codeBlock: `# ===== v2rayA 高级 DNS 设置示例 =====
# 国内公共 DNS 走直连（tcp:// 可减少运营商对明文 UDP 53 的随机劫持）
tcp://223.5.5.5 -> direct
119.29.29.29 -> direct

# 境外加密 DNS（DoH / DoT）经由代理节点转发，规避污染与跨区误判
https://dns.google/dns-query -> proxy
tls://1.1.1.1 -> proxy`,
      subsections: [
        {
          id: 'example-adguard-home',
          heading: '进阶场景：与 AdGuard Home 共存时如何防止死循环',
          paragraphs: [
            '许多家庭管理员喜欢把 AdGuard Home 跑在局域网 `53` 端口做设备级广告过滤和统计面板。此时切忌两边互相把对方填成上游，也不要让 v2rayA 强行拦截并改写 AdGuard Home 发出的查询。最清晰的拓扑是：关闭 v2rayA 的「防止 DNS 污染」接管开关，并在 v2rayA 的 RoutingA 脚本中为 AdGuard Home 所选的境外/国内上游 DNS 显式写好直连或代理规则。',
          ],
          codeBlock: `# 当 AdGuard Home 占用 53 端口且 v2rayA 关闭内置 DNS 防污染时
# 在 RoutingA 中显式指定上游 DNS 出口，杜绝循环拦截
ip(223.5.5.5) -> direct
ip(119.29.29.29) -> direct
domain(full:one.one.one.one) -> direct
ip(1.1.1.1) -> proxy
ip(8.8.8.8) -> proxy`,
        },
        {
          id: 'example-verify-dig',
          heading: '用 dig 与 curl 实测 DNS 解析质量',
          paragraphs: [
            '配置生效后不要只凭浏览器感觉判断，用命令行工具能瞬间看清返回 IP 是否异常以及耗时多少。如果国内域名返回了境外 IP 或明显变慢，说明国内 DNS 被错误送进了代理；如果海外域名瞬间返回显然不属于目标平台的异常 IP，说明防污染分流没有生效。',
          ],
          codeBlock: `# 测试国内域名解析归属与响应延迟
dig +time=3 www.taobao.com A

# 测试常见海外域名解析结果
dig +time=3 github.com A

# 核验主机访问境外站点时使用的实际出口与地区
curl -s --max-time 8 https://cloudflare.com/cdn-cgi/trace | grep -E '^(ip|loc|warp)='`,
        },
      ],
    },
    {
      id: 'config-notes',
      heading: '配置说明：转发 DNS 请求、DoH/DoT 与 IPv6 AAAA 细节',
      paragraphs: [
        '除上游列表之外，以下三个开关或现象在实际运维中极易引发隐蔽故障，提前理解原理可以大幅减少反复切换排错的时间。',
      ],
      list: [
        '纯 UDP 53 容易被本地链路抢答：即便你把 DNS 地址写成了 `8.8.8.8`，如果以明文 UDP 发送且走的是直连出口，结果依然会被污染。境外 DNS 要么走 `-> proxy`，要么配合 `https://`（DoH）或 `tls://`（DoT）加密传输。',
        '内网本地域名解析不能全部丢给公网 DNS：路由器后台（如 `router.lan`）、开发测试域名（`.local`）或公司内网主机只能由本地路由器/dnsmasq 回答，一旦被公共 DoH 接管就会返回 `NXDOMAIN`。',
        'IPv6 `AAAA` 记录与双栈泄漏：若局域网设备同时拿到公网 IPv6 地址与 IPv6 DNS 服务器，部分系统会绕过仅监听 IPv4 的透明代理 DNS 直接发起查询，导致明明配好了防污染却依然偶发打不开页面。必要时应确保路由器正确通告 IPv6 DNS 或在双栈环境下统一规划 v2rayA 的拦截范围。',
      ],
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：域名死循环与国内 CDN 绕远',
      paragraphs: [
        '遇到解析报错时，按现象对照下面的特征清单即可迅速定位问题出在端口、环路还是分流规则。',
      ],
      list: [
        '日志刷屏出现大量 DNS 超时、CPU 占用突然飙高：典型死循环信号，多为 `dnsmasq` 上游指向 v2rayA、而 v2rayA 又把未知或国内域名交回本机 `127.0.0.1:53` 所致，立即断开互指关系并指定明确公网 IP 上游。',
        '国内网盘、直播或视频站突然卡顿且延迟变高：检查是否把国内主流域名误发给了 `-> proxy` 的境外 DNS，导致解析到了北美或欧洲 CDN 节点；核查 `tcp://223.5.5.5 -> direct` 及 `geosite:cn` 直连条目。',
        '修改 `systemd-resolved` 后宿主机连 `apt update` 都报错：多半是删除或错误覆盖了 `/etc/resolv.conf` 软链接而未填回可用 DNS；先临时写入 `nameserver 223.5.5.5` 恢复连通后再按规范重建。',
        'DoH 上游 `https://dns.google/dns-query` 无法启动解析：首次引导域名本身需要依赖引导 DNS 或直接改用 IP 形式（如 `https://8.8.8.8/dns-query -> proxy`）来打破鸡生蛋死结。',
      ],
    },
    {
      id: 'security',
      heading: '安全注意事项：避免把内网解析服务暴露到公网',
      paragraphs: [
        '无论是 v2rayA 转发端口还是搭配的 AdGuard Home/dnsmasq，都必须严格限制监听与访问来源。若宿主机处于公网环境却不小心放开了 `53` 端口对外响应，极易沦为 DNS 放大攻击的反射跳板；同时不要在配置日志中长期开启逐条完整域名审计输出，防止敏感业务域名与内网拓扑留存在明文临时文件中。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '一套令人省心的 v2rayA DNS 方案并不需要堆砌十几个冷门上游，关键在于守住三条底线：端口归属单一清晰不抢占、国内域名直连解析保速、境外域名加密并经代理通道防污染。完成上述核验后，无论是单机开发还是全屋多设备漫游，解析耗时与连接成功率都会明显更稳。',
        '下一篇我们将把目光转向资源更受限、环境更多变的 OpenWrt 固件与群晖/飞牛 NAS 场景，讲解模块缺失应对、旁路由接入以及 `/etc/v2raya` 备份加固策略。',
      ],
    },
  ],
  faq: [
    {
      q: 'v2rayA 的高级 DNS 里写了多个上游服务器，它是并发查询还是按顺序回落？',
      a: '按官方文档机制，高级 DNS 中的规则条目是自上而下依次生效的：当排名靠前的上游服务器无法正常响应或超时时，才会继续尝试后续条目。因此通常建议把速度最快、最稳定的首选国内直连或加密 DNS 写在对应分组最前排，把备用公共 DNS 紧随其后。',
    },
    {
      q: '为什么把国内 DNS 写成 tcp://223.5.5.5 而不是直接写 223.5.5.5？',
      a: '常规明文 UDP 53 查询在某些宽带或校园网链路下更容易遭遇运营商抢答、缓存干扰或丢包，加上 tcp:// 前缀后查询会改走可靠的 TCP 连接，往往能够降低偶发解析异常的概率。如果实测当前网络环境下 TCP DNS 响应偏慢，也可以随时改回无前缀的普通写法作为主备搭配。',
    },
    {
      q: '在 Docker 部署 v2rayA 时，宿主机 systemd-resolved 占用了 53 端口会影响我吗？',
      a: '只有当容器采用 host 网络模式并且开启了接管本地 53 端口的内置防污染选项时，才容易与 systemd-resolved 产生端口冲突或解析异常。若仅用 bridge 模式开放 20170 至 20172 显式代理端口，完全不受宿主机 53 端口影响；若必须启用 host 透明代理，需提前核实监听端口或交由单一服务统筹。',
    },
  ],
  relatedLinks: [
    { label: '返回 v2rayA 详情页', path: '/clients/v2raya/' },
    { label: '上一篇：nftables 与 TProxy 透明代理', path: '/clients/v2raya/transparent-proxy-nftables-setup/' },
    { label: '下一篇：OpenWrt/NAS 排障与备份', path: '/clients/v2raya/openwrt-nas-fixes-and-backup/' },
    { label: 'Linux 客户端专题页', path: '/clients/linux/' },
  ],
};
