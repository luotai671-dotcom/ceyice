export default {
  code: 'CY-CT-CVR5',
  clientId: 'clash-verge-rev',
  seriesOrder: 5,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/clash-verge-rev/',
  activeNavPath: '/clients/',
  url: '/clients/clash-verge-rev/dns-config-and-troubleshooting/',
  category: 'Clash Verge Rev',
  badge: 'DNS调优',
  verifiedAt: '2026-12-26',
  title: 'Clash Verge Rev DNS设置与解析故障处理',
  seoTitle: 'Clash Verge Rev DNS设置与解析故障处理｜机场测一测',
  metaDescription: '深入解读 Clash Verge Rev 中 fake-ip 与 redir-host 增强模式原理、DNS 覆写开关注意事项、防 DNS 泄漏与内网域名解析失败修复，附可直接参考的 YAML 示例。',
  summary: '拆解域名解析从本地系统到 mihomo 内核的完整流转路径，对比 fake-ip 与 redir-host 的取舍，演示如何补齐 fake-ip-filter 跳过内网域名并解决开启覆写后网页超时、企业域名失联与 DNS 泄漏问题。',
  geoSnapshot: {
    whatIsIt: '面向 Clash Verge Rev 用户的 mihomo DNS 解析配置、分流优化与常见解析异常定位手册。',
    publicFacts: 'Clash Verge Rev 提供内置可视化 DNS 覆写开关，也支持在 Merge 配置中编写完整 dns 段；新版合并逻辑中显式声明的 dns 与 hosts 会整体覆盖原订阅对应段落。',
    checkFocus: '区分 fake-ip 与 redir-host 的工作差异、核验 default-nameserver 可直连性、避免在内网和路由器后台域名上误用虚拟 IP，并防范域名污染与递归超时。',
    basis: '依据 mihomo 官方 DNS 架构规范、clashverge.dev 覆写说明以及多网卡桌面解析故障排查实践整理。',
    unknowns: '不同宽带运营商对明文 UDP 53 与海外 DoH/DoT 端口的干扰强度差异显著，具体上游服务器可达性需在本地实际网络下验证。',
  },
  sections: [
    {
      id: 'dns-prep',
      heading: '使用前准备：为什么代理配置正常却还是打不开网页',
      paragraphs: [
        '网络工程界有一句常见经验：半数以上的疑难断网最终都能追溯到域名解析。当你发现 Clash Verge Rev 里的节点延迟显示绿字、直连 IP 地址能 ping 通，但浏览器却不断转圈或报出 DNS_PROBE_FINISHED_NXDOMAIN 与解析超时，核心病灶往往就藏在 DNS 配置链路里。',
        '动手调整 DNS 参数前，建议先确认三件基本前提：第一，当前机场订阅本身已经自带了一套经过测试的 dns 区块；第二，在排查之前先记录下浏览器与系统网卡原本使用的 DNS 是自动获取还是手动写死；第三，确认软件里没有同时开启两套相互冲突的第三方加密 DNS 工具（例如浏览器独立 DoH 与本地代理内核强行抢夺解析权）。',
      ],
      list: [
        '关闭其他桌面抓包工具、旧版广告过滤本地 DNS 服务或未受控的自定义 hosts 重定向条目。',
        '提前在操作系统终端备好 nslookup 或 dig 命令，用于直观对比开启覆写前后的解析返回地址（是否落入 198.18.x.x 虚拟段）。',
        '若日常需要连接公司内网或家庭软路由管理页，先整理出这些内部使用的域名后缀（例如 .lan、.corp、.internal）。',
      ],
    },
    {
      id: 'dns-env',
      heading: '适用环境：fake-ip 与 redir-host 模式深度对比',
      paragraphs: [
        '在 mihomo 内核的 DNS 体系里，决定客户端如何响应应用程序域名请求的核心选项是 enhanced-mode。新手经常在软件面板里看到 fake-ip 与 redir-host 两个名词却拿不准该选哪一个，其实结合它们对真实 IP 的处理时机就能立刻看懂差异。',
      ],
      table: {
        headers: ['增强模式（enhanced-mode）', '响应域名请求时的行为', '实际体验优势', '典型副作用与适用环境'],
        rows: [
          ['fake-ip（默认主流）', '立即向系统返回一个 198.18.0.0/16 保留段虚拟地址并记住域名映射', '省去海外域名本地预解析往返，首包响应更快且有效阻断本地污染', '部分依赖真实 IP 校验的内网认证、游戏或局域网设备必须加入过滤名单'],
          ['redir-host（传统兼容）', '先向真实上游 DNS 询问真实 IP，再交给路由规则匹配转发', '本机软件能直接看到真实目标 IP，兼容部分老旧内网客户端', '容易多出一跳解析延迟，若配置不当更容易触发 DNS 泄漏或污染'],
        ],
      },
    },
    {
      id: 'dns-steps',
      heading: '详细操作步骤：理顺订阅 DNS 与客户端覆写开关',
      paragraphs: [
        '很多人升级 Clash Verge Rev 或导入新机场订阅后突然解析瘫痪，是因为忽略了一个关键事实：客户端设置里内置的 DNS 覆写开关与每个订阅自身的 dns 段是会互相取代的。按照下面三步操作，可以把解析链路梳理得一清二楚。',
      ],
      subsections: [
        {
          id: 'dns-step-1',
          heading: '第一步：核验原生订阅是否已包含完整 DNS 配置',
          paragraphs: [
            '前往订阅页右键当前激活的配置文件选择查看文件，往下滑动寻找顶层 dns 字段。如果机场已经为你配置好 enable: true、default-nameserver、nameserver 以及针对国内直连域名的策略，那么在绝大多数家庭宽带环境下，并不需要急着打开客户端里额外的 DNS 覆写开关，保持原订阅自带方案往往最稳妥。',
          ],
        },
        {
          id: 'dns-step-2',
          heading: '第二步：按需启用可视化 DNS 覆写面板并填准引导解析',
          paragraphs: [
            '只有当机场未提供 DNS 区块、或者你确需统一覆盖多份订阅的解析策略时，才前往设置页面开启 DNS 覆写。在配置上游时务必分清两类角色：default-nameserver 必须填写纯数字 IP 地址（如国内公共 DNS 的 IP），它的唯一任务是帮内核解析后续 DoH 或 DoT 上游域名本身，绝不能写成域名形式，否则会陷入鸡生蛋死循环导致全机解析失败。',
          ],
        },
        {
          id: 'dns-step-3',
          heading: '第三步：补齐 fake-ip-filter 与验证防泄漏效果',
          paragraphs: [
            '启用 fake-ip 时，记得把本地局域网域名、操作系统联网探测域名（如 Windows 的 msftconnecttest 与 Apple 的 captive 检测）以及公司内网后缀填入 fake-ip-filter 跳过名单，这样系统才不会因为收到虚拟 IP 而误判当前 Wi-Fi 没网或弹出感叹号。配置完毕后重载一次订阅，用终端查询海外域名确认返回 198.18 段的虚拟地址，再访问知名 DNS 泄漏检测页面核对出口解析服务器是否归属于海外代理侧而非本地宽带运营商。',
          ],
        },
      ],
    },
    {
      id: 'dns-example',
      heading: '实际操作示例：兼顾防污染与内网直连的完整 DNS 配置块',
      paragraphs: [
        '记住一个重要提醒：在较新版本的 Clash Verge Rev 中，写进 Merge 扩展配置的 dns 段会整体替换原订阅的 dns 配置，而不是逐条追加。因此如果你决定自行覆写 DNS，就应当提供一段完整且自洽的配置块。下方示例演示了一套适用于国内宽带桌面环境、兼顾 fake-ip 高效分流与内部域名跳过逻辑的规范模板。',
      ],
      codeBlock: `# 完整 DNS 覆写示例（注意：新版 Merge 中 dns 字段会整体替换原订阅配置）
dns:
  enable: true
  ipv6: false
  listen: 0.0.0.0:1053
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  respect-rules: true
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  proxy-server-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver-policy:
    "geosite:cn,private":
      - https://dns.alidns.com/dns-query
      - https://doh.pub/dns-query
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "*.corp.internal"
    - "localhost.ptlogin2.qq.com"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    - "time.*.com"
    - "ntp.*.com"`,
      list: [
        'proxy-server-nameserver 专门用于解析机场节点本身填写的服务器域名，保持指向可靠的国内数字 IP，能彻底杜绝因鸡生蛋循环造成的节点全超时。',
        '若你的本地网络不支持 IPv6 或机场节点仅走 IPv4 出口，保持 ipv6: false 可避免某些软件优先解析 AAAA 记录后陷入漫长超时回退。',
        'respect-rules: true 会让 DNS 上游连接遵循分流规则，因此启用它时务必同时配妥 proxy-server-nameserver，否则节点域名解析可能卡死。',
      ],
    },
    {
      id: 'dns-config-details',
      heading: '关键字段含义与浏览器加密 DNS 协调说明',
      paragraphs: [
        '很多用户已经按照示例配好了 mihomo 的 DNS，但在日常使用中仍感觉个别网站解析很慢或者泄露了本地位置，此时通常要检查内核外部的几个关联项。',
      ],
      list: [
        '浏览器安全 DNS（DoH）：Chrome、Edge 与 Firefox 默认可能启用自带的安全 DNS 功能，如果浏览器跳过本地 53 端口直接向外部发起加密解析，不仅会绕开 fake-ip 机制造成分流规则失准，还可能在某些国内宽带下直接超时。排查期间可先将浏览器安全 DNS 设为使用当前服务提供商或关闭测试。',
        'listen 监听端口冲突：示例中的 1053 端口专供 TUN 劫持或内网查询使用；若你打算直接监听 53 端口，在 Linux 上常会与系统自带的 systemd-resolved 发生冲突，在桌面环境无必要时建议留用非特权高位端口。',
        'cache.db 旧映射清理：当你调整了 fake-ip-filter 或切换过节点域名归属后，如果旧的解析缓存仍卡在本地，可以退出软件后清理配置目录下的 cache.db，重启让内核重新建立干净的映射表。',
      ],
    },
    {
      id: 'dns-troubleshooting',
      heading: '常见 DNS 解析故障与修复速查',
      paragraphs: [
        '遭遇解析报错时，用终端执行一次简单查询观察返回值属于真实国内 IP、海外真实 IP、198.18.x.x 虚拟 IP 还是超时报错，就能立刻把问题归入下列四类之一。',
      ],
      table: {
        headers: ['故障现象', '根因定位方向', '具体修复措施'],
        rows: [
          ['开启 DNS 覆写后所有节点同时 timeout', '缺少 proxy-server-nameserver 或 default-nameserver 误填域名', '补齐纯数字 IP 的 default-nameserver 与 proxy-server-nameserver'],
          ['Windows 右下角网络图标变小地球无网', 'fake-ip 拦截了系统联网探测域名 msftconnecttest', '将 +.msftconnecttest.com 与 +.msftncsi.com 补进 fake-ip-filter'],
          ['公司内网 OA 或 NAS 域名无法解析', '公共 DoH 无法识别私有内网后缀，返回 NXDOMAIN', '在 nameserver-policy 中把公司内网域名指定给公司内网 DNS IP'],
          ['检测页显示海外网站泄露了本地运营商 DNS', '浏览器启用了独立 DoH，或规则漏写触发本地解析', '给 IP 规则补充 no-resolve，检查浏览器安全 DNS 及系统 IPv6 DNS 泄漏'],
          ['部分视频或软件提示无法建立 TLS 连接', '域名与假 IP 映射在切网后错位或存在 Sniffer 嗅探误判', '刷新浏览器与系统 DNS 缓存，必要时重启 TUN 或清理 cache.db'],
        ],
      },
    },
    {
      id: 'dns-security',
      heading: 'DNS 配置中的安全与隐私注意事项',
      paragraphs: [
        '域名查询记录会忠实反映你的访问意图，因此选择上游 DNS 服务器时应当优先选用运营主体清晰、支持加密传输（DoH 或 DoT）的知名公共解析服务或可信企业内网解析器，避免在网络论坛复制来历不明的野路子 DNS IP 地址，因为恶意上游完全可以通过篡改应答把你引导至钓鱼登录页面。',
        '另外，如果不需要向同一局域网里的手机或电视提供代理 DNS 服务，请不要将 listen 长时间绑在 0.0.0.0:53 上对外暴露，改用 127.0.0.1 回环监听更为稳妥。一旦发现修改 DNS 后出现异常劫持或反复弹证书警告，第一时间关闭自定义覆写并切回默认订阅排查。',
      ],
    },
    {
      id: 'dns-summary',
      heading: '总结',
      paragraphs: [
        '调好 Clash Verge Rev 的 DNS 并没有想象中玄乎，核心就是四条纪律：优先沿用可靠机场已配好的原订阅 DNS、如需自行覆写务必提供包含 proxy-server-nameserver 的完整结构、在 fake-ip 模式下把内网与系统探测域名写入跳过名单、同时关闭浏览器抢权的独立加密 DNS。掌握了域名解析的来龙去脉后，下一篇我们将把目光转向节点分组与策略组管理，教你更有条理地调度多地区节点。',
      ],
    },
  ],
  faq: [
    {
      q: '为什么开启 fake-ip 后我在命令行 ping 任何海外网站都只显示 198.18 开头的地址？',
      a: '这是 fake-ip 模式完全正常的表现，并非中毒或被劫持。mihomo 会把 198.18.0.0/16 这一专门用于基准测试的保留网段作为虚拟地址池，当系统查询海外域名时立刻返回一个假 IP 并在内核内存里记住它对应的真实域名，等实际连接抵达后再由代理节点在远端解析并访问，因此本地 ping 只能看到假 IP。',
    },
    {
      q: '我在 Merge 扩展配置里只写了一行 fake-ip-filter，为什么原来的其他 DNS 设置全消失了？',
      a: '因为 Clash Verge Rev 在较新版本的配置合并机制中，对 dns 与 hosts 这两个顶层字段采用了整体替换策略而非逐项深度合并。如果你只想增删几条 filter 却在 Merge 里只写了局部 dns 块，原有上游服务器就会被抹除。正确做法是写入完整 dns 块，或改用 JavaScript 扩展脚本向数组追加元素。',
    },
    {
      q: '如何判断自己是不是真的遇到了 DNS 泄漏问题？',
      a: '在保持代理开启的情况下，打开浏览器访问具备权威检测能力的 DNS 泄漏测试站点运行扩展测试，重点观察列出的解析服务器国家归属与运营商名称。如果明确出现了你本地宽带的国内运营商 IP 且正在代理海外域名，说明存在泄漏；若是访问国内直连域名时看到国内 DNS 则属于正常的智能分流。',
    },
  ],
  relatedLinks: [
    { label: 'Clash Verge Rev 详情页', path: '/clients/clash-verge-rev/' },
    { label: '上一篇：TUN 模式配置与权限排查', path: '/clients/clash-verge-rev/tun-mode-and-permissions/' },
    { label: '下一篇：节点分组与策略组管理', path: '/clients/clash-verge-rev/node-groups-and-policies/' },
    { label: '延伸阅读：代理模式及规则模式实战', path: '/clients/clash-verge-rev/proxy-modes-and-rules/' },
    { label: '返回全部客户端教程', path: '/clients/' },
  ],
};
