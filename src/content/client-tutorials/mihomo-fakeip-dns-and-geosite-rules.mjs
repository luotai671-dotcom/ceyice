export default {
  code: 'CY-CT-MHM3',
  clientId: 'mihomo',
  seriesOrder: 3,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/mihomo/',
  activeNavPath: '/clients/',
  url: '/clients/mihomo/fakeip-dns-and-geosite-rules/',
  category: 'Mihomo',
  badge: '解析分流',
  verifiedAt: '2026-12-26',
  title: 'Mihomo Fake-IP DNS 防泄漏配置与 mrs 二进制规则集实战',
  seoTitle: 'Mihomo Fake-IP DNS 防泄漏配置与 mrs 二进制规则集实战｜机场测一测',
  metaDescription: '面向 Linux 网关与常驻主机，深入讲解 Mihomo Fake-IP 与 Redir-Host 机制、proxy-server-nameserver 防死锁、fake-ip-filter 跳过表以及高性能 mrs 规则集分流。',
  summary: '节点能连通却频繁遭遇网页首包卡顿、内网域名失联或海外解析污染，根源大多藏在 DNS 分流层。本文详解 Mihomo Fake-IP 工作原理、防自锁解析链路、respect-rules 注意边界，并演示如何用紧凑的 mrs 二进制规则集替代臃肿明文清单。',
  geoSnapshot: {
    whatIsIt: '围绕 Linux 无桌面环境下 Mihomo 内核 DNS 模块与 rule-providers（mrs 格式）的精细化编排与防泄漏验证指南。',
    publicFacts: 'Mihomo 支持 Fake-IP 与 Redir-Host 增强模式、fake-ip-filter-mode（blacklist/whitelist/rule）、proxy-server-nameserver 专用引导解析，以及 format 为 mrs 的二进制规则集合。',
    checkFocus: '核查宿主机 53 端口是否与 systemd-resolved 冲突、是否已排除内网后缀与 NTP 域名、respect-rules 开启时是否避开 prefer-h3，以及 IP 规则是否附加 no-resolve。',
    basis: '依据 wiki.metacubex.one DNS 配置章节、rule-providers mrs 文档及 MetaCubeX/meta-rules-dat 公开规则仓库结构整理。',
    unknowns: '加密 DNS（DoH/DoT）在各运营商宽带与云机房网络下的连通率差异明显，最终响应延迟需结合目标宿主实际测试判断。'
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备与解析链路排查基础',
      paragraphs: [
        '在 Linux 旁路由与开发服务器上，代理速度体感差、偶发“DNS_PROBE_FINISHED_NXDOMAIN”或者公司私有 Git 仓库突然连不上，往往不是远端机场线路故障，而是本机 DNS 陷入了污染、循环查询或误分配虚拟 IP。只有先把域名解析这条暗线理清，透明代理与多规则分流才能真正既快又稳。',
        '动手修改 DNS 模块前，请准备好 dig 或 drill 等命令行解析诊断工具（Debian/Ubuntu 可通过 dnsutils 包安装），并在终端先确认宿主机原有的 53 端口归属与 /etc/resolv.conf 指向。这一步能让你清晰知道系统默认的解析器究竟是 systemd-resolved、dnsmasq 还是直指云厂商内网 DNS。'
      ],
      list: [
        '确认当前 53 端口监听进程：执行 sudo ss -tulnp | grep ":53 "，判断是否需要让 Mihomo 的 dns.listen 改用高位端口（如 1053）并配合转发，或停用多余 stub 监听。',
        '备份现有系统解析文件：记录 /etc/resolv.conf 当前真实指向与上游内网 DNS 地址，避免实验失误后连软件包镜像站都解析不了。',
        '明确内网私有后缀：整理好家庭路由器、NAS、公司域控以及 Kubernetes 集群正在使用的本地域名清单（如 .lan、.home.arpa、.local 或 .corp.internal）。',
        '确认可直连的加密或传统国内 DNS：准备至少两组稳定可达的公共解析入口，用于引导解析代理节点自身域名。'
      ]
    },
    {
      id: 'env',
      heading: '适用环境：Fake-IP 与 Redir-Host 机制取舍',
      paragraphs: [
        'Mihomo 提供两类主力增强解析模式，各自面向不同的运维诉求。Fake-IP 的核心思路非常巧妙：内核截获应用发出的 DNS 查询后，不急着等远端服务器给出真实公网 IP，而是立刻从 198.18.0.1/16 保留地址段中吐出一个临时虚拟 IP，并把“虚拟 IP -> 真实域名”保存在内存映射表里；随后应用直接拿这个假地址建立 TCP/UDP 连接，Mihomo 再凭映射表还原出原始域名进行精准规则匹配，并交由远端代理节点去解析真实 IP。',
        '这种做法不仅抹平了本机等待海外 DNS 往返的延迟，也几乎根除了基于本地 UDP 查询的 DNS 泄漏与污染。相较之下，Redir-Host 会向真实上游完成域名查询再返回真实 IP 给应用，兼容性直观，但在透明网关场景下需要额外维护域名嗅探与防污染分流。下表帮助你按真实环境快速抉择。'
      ],
      table: {
        headers: ['对比维度', 'Fake-IP 模式', 'Redir-Host 模式'],
        rows: [
          ['首包响应速度', '立即返回 198.18.x.x，无须阻塞等待海外解析', '需等待上游返回真实 IP，跨境查询可能多出一次往返'],
          ['防 DNS 污染能力', '极强，海外目标域名实际在远端代理服务器解析', '依赖精准分流 nameserver 与加密查询协议'],
          ['局域网与特殊程序兼容', '部分依赖真实 IP 校验的软件或 ping 诊断需进跳过表', '对需要看到真实目标 IP 的脚本与监控工具更友好'],
          ['进程重启影响', '重启瞬间内存映射清空，旧连接需重新发起查询', '真实 IP 仍有效，短暂重载对老连接扰动更小'],
          ['推荐 Linux 场景', '家庭旁路由、无桌面代理网关、追求低泄漏环境', '高度依赖真实 IP 抓包或内网服务交叉验证的开发机']
        ]
      }
    },
    {
      id: 'steps',
      heading: '详细操作步骤：搭建防死锁 DNS 与 mrs 规则层',
      paragraphs: [
        '要让 DNS 子系统既不掉进“先连上代理才能查出代理 IP”的鸡生蛋死锁，又能快速匹配数万条海内外域名，建议按下面六个环节逐步启用配置。'
      ],
      list: [
        '第一，配置 default-nameserver 作为纯 IP 的启动引导解析器，它专门用来解析你在后续 DoH/DoT 地址里写下的 DNS 主机名（例如 dns.alidns.com）。',
        '第二，显式填写 proxy-server-nameserver，指定国内稳定加密解析地址专门负责查询机场节点服务器的域名，彻底斩断节点初始化与代理规则之间的循环依赖。',
        '第三，将 enhanced-mode 设为 fake-ip 并指定 fake-ip-range: 198.18.0.1/16，同时务必配置 fake-ip-filter-mode 与 fake-ip-filter 跳过表，把私有后缀、时间同步域名以及局域网探测域名放回真实解析路径。',
        '第四，启用 nameserver-policy 按域名集合精确分流，让国内域名及私有后缀始终走直连解析器，其余域名由默认策略处理。',
        '第五，引入 rule-providers 并指定 format: mrs，拉取由 MetaCubeX/meta-rules-dat 编译好的二进制规则集替代老旧纯文本 YAML 清单，大幅缩短冷启动耗时并压低内存开销。',
        '第六，在 rules 区块遵循“局域网直连 -> 业务自定义例外 -> mrs 域名集 -> mrs IP 集（附带 no-resolve）-> MATCH 兜底”的严格顺序编排规则。'
      ]
    },
    {
      id: 'example',
      heading: '实际操作示例：完整 DNS 与 mrs 规则片段',
      paragraphs: [
        '以下配置摘自一套典型的 Linux 常驻网关模板，直接演示了防死锁引导链、Fake-IP 过滤清单以及基于 .mrs 二进制规则集的高效分流写法。合并到主 config.yaml 前，请确认你本地的节点策略组名称（本例沿用“节点选择”）与既有配置保持一致。'
      ],
      codeBlock: `# /etc/mihomo/config.yaml — DNS 与 mrs 规则集核心片段
dns:
  enable: true
  listen: 0.0.0.0:1053
  ipv6: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  # blacklist 模式下命中列表的域名返回真实 IP，其余分配 Fake-IP
  fake-ip-filter-mode: blacklist
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "*.home.arpa"
    - "localhost.ptlogin2.qq.com"
    - "time.*.com"
    - "ntp.*.com"
    - "+.stun.*.*"
    - "rule-set:private_domain"

  # 仅允许填纯 IP，用来解析 DoH/DoT 域名本身
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29

  # 专门解析代理节点域名，杜绝启动死锁
  proxy-server-nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query

  # 如需让 DNS 查询跟随下方 rules，可设 respect-rules: true
  # 注意：官方建议开启 respect-rules 时不要启用 prefer-h3
  respect-rules: false

  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query

  nameserver-policy:
    "rule-set:private_domain": system
    "rule-set:cn_domain":
      - https://dns.alidns.com/dns-query
      - https://doh.pub/dns-query

# 二进制规则集（mrs 格式），低内存、冷启动极快
rule-providers:
  private_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/private.mrs"
    path: ./rules/private_domain.mrs
    interval: 86400

  cn_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/cn.mrs"
    path: ./rules/cn_domain.mrs
    interval: 86400

  cn_ip:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/cn.mrs"
    path: ./rules/cn_ip.mrs
    interval: 86400

  private_ip:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/private.mrs"
    path: ./rules/private_ip.mrs
    interval: 86400

rules:
  - RULE-SET,private_domain,DIRECT
  - RULE-SET,private_ip,DIRECT,no-resolve
  - RULE-SET,cn_domain,DIRECT
  - RULE-SET,cn_ip,DIRECT,no-resolve
  - MATCH,节点选择`
    },
    {
      id: 'config-notes',
      heading: '配置说明：no-resolve、mrs 行为与常见约束',
      paragraphs: [
        '在整套分流体系里，有三个细节最容易被新手忽略，却直接决定了日常流畅度与稳定性。第一个是 IP 类规则后面的 no-resolve 标记：当某条未知域名请求自上而下流经规则列表时，如果不加 no-resolve，Mihomo 会在命中 IP 规则前被迫在本地执行一次真实域名解析去比对网段，不仅拖慢首包响应，还可能把本该由远端节点解析的海外域名提前暴露给本地网络。加上 no-resolve 后，只有原本就是纯 IP 的流量才会去比对 CIDR 清单，域名流量则直接继续往下匹配或走兜底策略。',
        '第二个是 mrs 规则集的 behavior 字段必须严格与数据内容一致：域名清单只能配 domain，IP 网段清单只能配 ipcidr，混写会导致校验直接失败，并且 mrs 格式目前不支持 classical 复合语法。第三个是 dns.respect-rules 与 prefer-h3 的组合限制：官方文档明确提示开启 respect-rules 时应尽量避开 HTTP/3 加密查询，防止代理隧道上的 QUIC/UDP 协商引发不稳定超时。',
        '此外，对于初次接触 Mihomo 的主机，如果所在网络直连 raw.githubusercontent.com 不够顺畅，既可以在本地提前下载好对应 .mrs 文件改为 type: file 离线加载，也可以在规则稳定后将拉取间隔 interval 设为一到七天，减少无效重试。'
      ],
      table: {
        headers: ['诊断验证命令', '预期正常现象', '若结果异常说明什么'],
        rows: [
          ['dig @127.0.0.1 -p 1053 www.baidu.com +short', '返回百度真实境内 IP 地址（如非 198.18 网段视过滤策略）', '无响应说明 1053 端口未监听或 upstream DNS 不可达'],
          ['dig @127.0.0.1 -p 1053 www.github.com +short', 'Fake-IP 模式下迅速返回 198.18.x.x 地址', '若返回明显错乱公网地址，说明查询绕过了 Mihomo 解析入口'],
          ['dig @127.0.0.1 -p 1053 router.lan +short', '命中 *.lan 跳过表并交由内网解析返回局域网地址', '若返回 198.18.x.x，表明 fake-ip-filter 漏写了本地后缀'],
          ['ls -lh /etc/mihomo/rules/', '四个 .mrs 文件体积非零且修改时间近期更新', '文件缺失或为 0 字节，多为拉取 URL 超时或目录无写权限']
        ]
      }
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：DNS 死锁与内网域名失效',
      paragraphs: [
        '故障现象一：开机后国内网站和海外网站同时全部超时，查看日志反复出现 lookup proxy domain timeout。这几乎是典型的引导死锁——你的节点地址是个域名，而解析它所用的 nameserver 又被某种策略或防火墙导回了尚未建立连接的代理隧道里。解决办法是核对 proxy-server-nameserver 是否明确写成了国内直连可达的加密或纯 IP DNS，并检查系统防火墙没有拦截 mihomo 进程发出的出站查询。',
        '故障现象二：接入网关后，手机或电脑连不上内网 NAS、打印服务器或企业 VPN 域名。原因多半是 Fake-IP 把原本只在内网存在的域名截获并吐出了 198.18.x.x。把对应私有后缀补入 fake-ip-filter，并在 nameserver-policy 中将它们明确指派为 system 或公司内网 DNS 服务器 IP，热重载后刷新客户端本地 DNS 缓存即可恢复。',
        '故障现象三：配置了 respect-rules: true 之后加密 DNS 查询偶发成片超时。先检查是否误开了 prefer-h3: true，再检查代理节点本身是否支持 UDP 转发或出站规则中是否把国内 DoH 地址误送往了海外慢节点。实在拿不准时，保持 respect-rules: false 并依靠精准的 nameserver-policy 分流，往往更简单可靠。'
      ]
    },
    {
      id: 'security',
      heading: '安全注意事项：防范开放解析器与规则投毒',
      paragraphs: [
        '示例中的 listen: 0.0.0.0:1053 是为了方便后续做旁路由或防火墙 DNS 重定向；如果你的主机拥有公网 IP 且仅服务本机，请立刻将其收紧为 127.0.0.1:1053，并借助宿主防火墙封堵外网对 1053/53 端口的入站探测。暴露在公网的开放 DNS 解析器极易被恶意利用发起放大反射攻击，导致服务器带宽瞬间打满甚至被机房封停。',
        '同时，远程 rule-providers 的可信度直接决定了你的流量走向。只应引用仓库历史清晰、社区公开审计的官方或主流规则数据（如 MetaCubeX/meta-rules-dat），切勿盲目订阅来源不明的第三方短链规则集，以防恶意规则把敏感金融或运维域名悄悄导向受控节点。'
      ]
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '一份稳健的 Mihomo DNS 与规则方案讲究“边界清晰、各司其职”：纯 IP 引导解析打底，proxy-server-nameserver 打破环路，Fake-IP 配合严谨的跳过表保障低延迟与低泄漏，再由二进制 .mrs 规则集与 no-resolve 标兵把关分流效率。',
        '当本机代理端口和 DNS 解析都已经调理顺畅，接下来就该打通最后一块拼图——如何在无桌面 Linux 上利用 TUN 虚拟网卡或 TProxy 透明代理接管全机乃至局域网流量，并安全挂载 metacubexd Web 控制台实现实时排障。'
      ]
    }
  ],
  faq: [
    {
      q: '在 Linux 主机上使用 Fake-IP 后，用 ping 命令测试海外域名显示的都是 198.18 开头地址正常吗？',
      a: '完全正常，这正是 Fake-IP 机制的工作表现。因为内核立刻从保留地址段分配了一个映射 IP 给操作系统，而不是把真实远端 IP 返回给本地终端。需要注意这种模式下 ping 的毫秒数只反映本机虚拟网卡或内核响应时间，并不能代表真实远端延迟；想检验真实线路延迟应借助控制面板的 URL 测速或 curl 请求耗时。'
    },
    {
      q: '如果我的系统里已经运行了 systemd-resolved，监听 53 端口冲突怎么处理最稳妥？',
      a: '有两种主流做法：若 Mihomo 只配合透明代理拦截规则使用，直接把 dns.listen 设为非特权高位端口（例如 1053 或 5353），完全不动系统自带服务；若确需让旁路由直接向局域网其他终端提供 53 端口 DNS 服务，再修改 /etc/systemd/resolved.conf 将 DNSStubListener 设为 no，重启服务并妥善更新 /etc/resolv.conf 指向。'
    },
    {
      q: '把规则集从传统 yaml 切换到 mrs 格式后，旧规则里的 DOMAIN-KEYWORD 还能放进去吗？',
      a: '不行，这是 mrs 的明确设计取舍。二进制 mrs 格式目前面向高效的 domain（域名精确/后缀匹配）与 ipcidr（网段匹配）两类集合构建，并不承接包含进程名、关键词或复合逻辑的 classical 类型规则。少量自定义关键词或进程规则直接写在 config.yaml 的 rules 区块顶部即可，主体大清单交给 mrs 负责。'
    },
    {
      q: '使用 nameserver-policy 把国内规则集指向 system，有什么需要注意的？',
      a: '指向 system 代表这部分查询将回落到宿主机的 /etc/resolv.conf。若你在本机配置了 DNS 劫持或已把 /etc/resolv.conf 改指回 Mihomo 自己监听的地址，就会瞬间酿成 DNS 无限递归死循环。因此只有在确认宿主机系统解析器指向外部真实国内或内网 DNS 时，才适合使用 system 关键字。'
    }
  ],
  relatedLinks: [
    { label: 'YAML 配置与 VLESS Reality 实战', path: '/clients/mihomo/yaml-config-and-vless-reality/' },
    { label: 'TUN、TProxy 与 Web 控制台部署', path: '/clients/mihomo/tun-tproxy-and-web-dashboard/' },
    { label: '日志诊断、安全升级与配置备份', path: '/clients/mihomo/logs-updates-and-config-backup/' },
    { label: 'v2rayA 透明代理方案对比', path: '/clients/v2raya/' },
    { label: 'Mihomo 客户端档案总览', path: '/clients/mihomo/' }
  ]
};
