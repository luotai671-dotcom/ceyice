export default {
  code: 'CY-CT-V2A2',
  clientId: 'v2raya',
  seriesOrder: 2,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/v2raya/',
  activeNavPath: '/clients/',
  url: '/clients/v2raya/subscription-import-and-routinga/',
  category: 'v2rayA',
  badge: '订阅与分流',
  verifiedAt: '2026-12-26',
  title: 'v2rayA 订阅导入、多节点测速与 RoutingA 自定义分流规则实战',
  seoTitle: 'v2rayA 订阅导入与 RoutingA 分流语法实战教程｜多设备出口规划｜机场测一测',
  metaDescription: '详述 v2rayA 通用订阅与单节点分享链接导入边界，解析 Ping 与 HTTP 真延迟测速差异，并用工作室多设备案例手写可落地的 RoutingA 分流规则脚本。',
  summary: '系统梳理 v2rayA 兼容与不兼容的机场订阅格式，演示节点批量 HTTP 真连接测速、多选负载均衡调度及 RoutingA 自定义分流规则语法，结合工作室真实局域网分工示例实现开发机、电视盒子与下载机按来源地址与域名精准分流。',
  geoSnapshot: {
    whatIsIt: '帮助用户在 v2rayA 网页控制台高效导入节点订阅并编写 RoutingA 自定义分流脚本的技术指南。',
    publicFacts: 'v2rayA 支持标准 URI 分享链接与 Base64 通用订阅，不直接原样解析 Clash YAML；RoutingA 规则按自上而下顺序编译为底层核心路由 JSON。',
    checkFocus: '确认机场提供 Xray/V2Ray 兼容订阅而非纯 Clash YAML，区分普通 Ping 与 HTTP 测速口径，并在 RoutingA 中为内网网段保留直连优先条目。',
    basis: '依据 v2rayA 官方 RoutingA 文档语法规范、Xray-core 路由编译规则及典型局域网分流实践整理。',
    unknowns: '实际可用节点质量与域名命中准确度取决于订阅服务商节点稳定度及本地 geosite/geoip 数据库更新时效。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：认清订阅格式与核心数据文件',
      paragraphs: [
        '登录 v2rayA 管理界面后，许多刚从 Clash 系桌面客户端转过来的用户遇到的第一道门槛，就是把 Clash 订阅链接原封不动粘贴进去后提示解析失败。根源在于两套生态的配置语法完全不同：Clash 使用包含策略组和正则规则的 YAML 文档，而 v2rayA 围绕 Xray-core 与 v2ray-core 构建，主要接收标准节点 URI（如 `vless://`、`vmess://`、`trojan://`、`ss://`）以及由它们汇聚而成的 Base64 通用订阅。',
        '在导入之前，先登录你的机场用户后台查找明确标注为通用订阅、V2Ray 或 Xray 兼容的链接；同时切记不要贪图方便，随意把携带私密鉴权 Token 的真实订阅地址提交给搜索引擎找来的公共在线转换网站。除此之外，若计划使用按地区域名或大陆 IP 分类的规则预设，也应确保宿主机上的 `geosite.dat` 与 `geoip.dat` 文件存在且能够联网更新。',
      ],
      list: [
        '确认 v2rayA 已正常运行并完成管理员账号初始化，且当前所用底层核心版本足够新以兼容 `VLESS`/`Reality` 参数。',
        '准备一份有效的通用 Base64 订阅 URL，或者若干条用于单点验证的标准节点分享链接。',
        '提前记录局域网内需要差异化分流设备的固定 IP 地址（例如在主路由器 DHCP 静态租约中固定）。',
      ],
    },
    {
      id: 'environment',
      heading: '适用环境与 RoutingA 的真实优势边界',
      paragraphs: [
        '这一工作流适用于所有基于 Linux、Docker 或 OpenWrt 运行 v2rayA 的主机环境，无论是仅开放显式分流端口 `20172`，还是已经开启局域网透明代理。相比死板地在全局代理和大陆白名单之间二选一，v2rayA 内置的 RoutingA 语言就像一层轻量级可读 DSL，用寥寥十几行文本就能替代上百行容易写错括号的原生 JSON 路由配置。',
        '不过也需要客观认识它的适用边界：RoutingA 擅长表达域名、IP、来源主机、端口与传输协议维度的静态分流，它并不能像 Clash 那样直接内嵌 JavaScript 脚本或自动根据外部接口动态重写规则集，也不适合原样照搬机场下发的复杂多级策略组嵌套。如果业务高度依赖数十个外部 Rule Provider 热更新，单独部署 Mihomo 或 sing-box 核心往往更贴合。',
      ],
    },
    {
      id: 'steps',
      heading: '详细操作步骤：导入、验真测速与启用自定义规则',
      paragraphs: [
        '为了避免把失效节点误选为默认出口，同时保证规则切换时随时能退回已知可用状态，建议按照“先导入测速、再验证预设、最后接入 RoutingA”的节奏推进。',
      ],
      ordered: [
        '点击界面右侧的「导入」按钮，将机场提供的通用订阅地址粘贴进输入框并确认；导入成功后会在节点列表上方出现独立的订阅标签页，方便与手动添加的单节点区分。',
        '在订阅页可设置定期自动更新间隔（例如每日更新或按服务商推荐频率），同时检查是否误拉入了提示流量剩余天数或官网公告的虚假信息节点。',
        '勾选拟测试的节点条目，先点击工具栏中的「HTTP 测试」获取真实端到端可用延迟，尽量忽略仅反映端口 TCP 握手速度的普通 Ping 结果。',
        '选中 1 个或多个状态健康的主力节点（多选时可配合透明代理或端口分流形成基础负载分配），随后点击左上角「就绪」或启动开关使服务生效。',
        '进入右上角「设置」，将「规则端口的分流模式」切换为「RoutingA」并点击其旁边的「配置」入口，粘贴编写好的规则文本保存。',
        '如配置中引用了自定义出站节点名或新入站监听端口，保存后重启一次代理开关并查阅左上角日志面板，确认没有出现语法解析报错或出站引用缺失。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：小型工作室局域网多设备分流脚本',
      paragraphs: [
        '假设一间远程协作工作室的内网网段为 `192.168.10.0/24`，旁路由主机运行 v2rayA，内网里有三类截然不同的终端设备：`192.168.10.12` 是需要稳定访问海外代码托管与 AI 平台的开发工作站，`192.168.10.35` 是主要用于观看国内流媒体的客厅电视盒子，`192.168.10.50` 是常年挂机拉取 PT/同步备份文件的下载机。我们希望内网互访与国内流量全部直连、广告统计或恶意跟踪域名阻断、开发机默认走代理，而电视盒子与下载机全部绕过代理避免白白消耗机场流量。',
        '下面这份 RoutingA 脚本展示了如何通过 `default`、`source`、`domain`、`ip` 与 `inbound` 组合干净利落地完成上述诉求。注意脚本里的自定义本地入站端口可以单独供某款终端软件指定使用，而无需改动全屋默认网关。',
      ],
      codeBlock: `# ===== 1. 定义默认出站方向 =====
default: proxy

# ===== 2. 可选：单独开一个强制直连的本地调试入站 =====
# inbound: direct_socks = socks(address: 127.0.0.1, port: 20180, udp: true)
# inbound(direct_socks) -> direct

# ===== 3. 最高优先级：内网与私有网段一律直连 =====
ip(geoip:private) -> direct
ip(192.168.10.0/24) -> direct
domain(suffix:local) -> direct
domain(suffix:lan) -> direct

# ===== 4. 业务与设备精细分流 =====
# 下载机与客厅电视盒子：全部直连，保护机场月流量额度
source(192.168.10.35) -> direct
source(192.168.10.50) -> direct

# 公司内部系统或特定域名直连，避免触发异地风控
domain(suffix:internal.example.com) -> direct
domain(keyword:alipay) -> direct

# 常用开发与 AI 工具域名明确走代理
domain(geosite:github) -> proxy
domain(geosite:openai) -> proxy
domain(full:dns.google) -> proxy

# ===== 5. 大陆主流域名与 IP 白名单直连 =====
domain(geosite:cn) -> direct
ip(geoip:cn) -> direct

# ===== 6. 可选：显式阻断某些无用或异常端口 =====
port(443) && network(udp) && domain(geosite:cn) -> direct`,
      subsections: [
        {
          id: 'example-multi-outbound',
          heading: '进阶提示：为特定域名绑定独立前置或备用出口',
          paragraphs: [
            'RoutingA 除了内置的 `proxy`、`direct` 与 `block` 三个保留标签外，也支持借助 `outbound:` 关键字声明外部标准 SOCKS 或 HTTP 代理目标，随后再把特定域名的流量精准交给这个外部出站。比如某台开发机同时跑着公司自建的内网跳板 SOCKS 代理 `127.0.0.1:1088`，就可以在脚本顶部定义它，仅让公司域名走这条隧道而不干扰其他海外站点。',
          ],
          codeBlock: `# 声明外部公司跳板出站并绑定内网专属域名
outbound: corp_socks = socks(address: 127.0.0.1, port: 1088)
domain(suffix:corp-private.net) -> corp_socks`,
        },
      ],
    },
    {
      id: 'config-notes',
      heading: '配置说明：RoutingA 常用匹配器与优先级原则',
      paragraphs: [
        'v2rayA 在启动底层核心前，会把 RoutingA 文本按书写顺序从上到下逐条编译成 Xray-core 的路由规则数组。这意味着规则匹配遵循“先命中先执行”原则：越具体的例外放行（如内网网段、指定设备 IP、公司域名）越必须放在最前面，而范围最宽泛的 `geosite:cn` 或 `geoip:cn` 兜底规则则应靠近尾部。',
      ],
      table: {
        headers: ['匹配器写法', '匹配维度', '典型应用场景'],
        rows: [
          ['`domain(suffix:example.com)`', '域名后缀匹配', '放行某个主域名及其全部子域名'],
          ['`domain(full:api.example.com)`', '完整域名精确匹配', '精准控制单一 API 或 DNS 主机名'],
          ['`domain(keyword:stripe)`', '关键词模糊匹配', '快速覆盖同系列服务域名，注意防误伤'],
          ['`domain(geosite:cn)`', '内置域名库分类', '批量覆盖主流国内网站与服务'],
          ['`ip(geoip:private)` / `ip(CIDR)`', '目标 IP 或网段', '确保路由器、NAS 与容器内网直连'],
          ['`source(192.168.10.35)`', '来源设备 IP', '在透明代理下区分电视盒子与开发机'],
          ['`port(22)` / `network(udp)`', '目标端口与传输层协议', '单独放行 SSH 或处理 QUIC/UDP 流量'],
        ],
      },
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：规则不生效与订阅更新异常',
      paragraphs: [
        '编辑完自定义脚本却发现流量没有按照设想走动，通常并非浏览器缓存，而是规则顺序、拼写语法或底层数据库缺失造成的。逐条核对下面四个高发问题能够省下大量抓包时间。',
      ],
      list: [
        '导入订阅返回空列表或报错：核实链接是否为 Base64 通用订阅而非 Clash YAML；若域名在宿主机上被污染或无法直连，先在终端用 `curl -v` 测试下载响应头。',
        '电视盒子直连规则没有生效：检查 `source(...)` 规则是否被错放到了宽泛代理规则后面，以及路由器是否给电视盒子重新分配了新的 DHCP 动态 IP。',
        '保存 RoutingA 时报错提示未知标签：常见原因是在规则右侧写了自定义出站名却忘记先用 `outbound:` 声明，或者把 `direct` 误拼成了 `DIRECT`（需留意大小写敏感性）。',
        'HTTP 测速全部显示超时但单独换台手机能用：首先校验 Linux 宿主机系统时间是否偏差超过数十秒（Reality/VMess/TLS 握手对时钟敏感），其次确认 Xray-core 版本是否过老。',
      ],
    },
    {
      id: 'security',
      heading: '安全注意事项：保护订阅 Token 与防止误放行',
      paragraphs: [
        '订阅链接本质上相当于一段无需二次登录即可拉取节点密钥的访问凭证。在管理与编写规则的过程中，应保持最小暴露原则，避免无意间把个人账号暴露给第三方平台或放宽内网安全边界。',
      ],
      list: [
        '不要随意使用不知运营方的公开在线订阅转换站点把 Clash 链接转成 v2rayA 格式，优先向机场索要官方原生通用订阅。',
        '在多设备共享网关中谨慎使用 `keyword:` 模糊关键词做大面积 `direct` 或 `proxy`，以免支付接口或企业认证域名被错误分流导致账号异地风控。',
        '将包含私密节点或公司内网域名列表的 RoutingA 文本备份至私有仓库或本地加密盘，不要带真实 IP 原样张贴到公开论坛求助。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '掌握通用订阅核验、HTTP 真连接测速以及 RoutingA 分流脚本，就已经抓住了 v2rayA 日常调度能力的精髓。与盲目堆积庞大第三方规则集相比，一份逻辑清晰、优先放行私有网段、按来源 IP 精准划清业务边界的短小脚本，在稳定性和可维护性上反而更有优势。',
        '当显式端口 `20172` 下的规则验证完全符合预期后，下一篇我们可以把这套规则平滑拓展到基于现代 `nftables` 与 `TProxy` 的透明代理层，让局域网所有设备免装软件即可自动享受分流。',
      ],
    },
  ],
  faq: [
    {
      q: '在 v2rayA 里同时勾选多个节点启动时，流量会怎么分配？',
      a: '当你勾选多个可用节点并开启服务后，v2rayA 会把这些节点编组交由底层核心进行基础策略调度（具体取决于所选的透明代理或端口分流设置及负载均衡模式）。如果发现访问某个对出口 IP 一致性敏感的 AI 或网银平台频繁跳验证，建议改回只勾选单个稳定节点，避免同一会话在多个国家或出口之间切换。',
    },
    {
      q: 'RoutingA 里的 default 应该写成 proxy 还是 direct 更安全？',
      a: '这取决于你的分流思路。如果采用白名单逻辑（把私有网段、大陆域名和大陆 IP 都明确写成 direct，其余未知境外站点自动走代理），那么 default: proxy 最省心；如果只希望极少数指定海外域名走代理，其余全部维持原网络环境直连，则更适合写成 default: direct 并单独列出代理域名列表。',
    },
    {
      q: '更新订阅后原来在列表里选中的主力节点突然失效或取消勾选怎么办？',
      a: '订阅每次拉取都会按机场最新下发的列表覆盖节点元数据。若服务商调整了节点域名、端口或修改了备注名称，旧选中引用可能被判定变更。建议更新后先做一次批量 HTTP 测速，重新勾选健康节点并点击启动；如果发现某个机场订阅频繁改动节点命名，也可以手动把常用的几条稳妥 URI 复制为固定单节点备份。',
    },
  ],
  relatedLinks: [
    { label: '返回 v2rayA 详情页', path: '/clients/v2raya/' },
    { label: '上一篇：Linux 与 Docker 部署', path: '/clients/v2raya/linux-docker-install-and-webui/' },
    { label: '下一篇：nftables 与 TProxy 透明代理', path: '/clients/v2raya/transparent-proxy-nftables-setup/' },
    { label: 'Windows 端 Xray 搭档 v2rayN', path: '/clients/v2rayn/' },
  ],
};
