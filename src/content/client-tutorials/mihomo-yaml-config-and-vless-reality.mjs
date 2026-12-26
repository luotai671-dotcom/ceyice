export default {
  code: 'CY-CT-MHM2',
  clientId: 'mihomo',
  seriesOrder: 2,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/mihomo/',
  activeNavPath: '/clients/',
  url: '/clients/mihomo/yaml-config-and-vless-reality/',
  category: 'Mihomo',
  badge: '配置核心',
  verifiedAt: '2026-12-26',
  title: 'Mihomo YAML 配置架构、订阅分离与 VLESS Reality 节点调优',
  seoTitle: 'Mihomo YAML 配置架构、订阅分离与 VLESS Reality 节点调优｜机场测一测',
  metaDescription: '拆解 Linux 端 Mihomo 的声明式 YAML 结构，讲解 proxy-providers 订阅解耦、锚点复用、策略组编排以及 VLESS Reality 节点字段核对与预检方法。',
  summary: '直接拿机场下发的整包 YAML 覆盖服务器主配置，往往会在下次订阅刷新时冲掉所有端口与鉴权设置。本文带你构建主控骨架与节点池分离的目录结构，逐项梳理 VLESS Reality 核心参数、常用策略组以及热重载校验流程。',
  geoSnapshot: {
    whatIsIt: '面向 Linux 命令行运维者的 Mihomo config.yaml 架构设计指南，覆盖 proxy-providers 订阅分离、YAML 锚点复用与 VLESS Reality 参数核查。',
    publicFacts: 'Mihomo 原生支持 VLESS（含 xtls-rprx-vision 与 Reality）、Hysteria2、TUIC v5、SS2022、AnyTLS 等协议，并通过 RESTful 接口支持动态重载配置。',
    checkFocus: '核查 YAML 缩进与数据类型一致性、Reality 的 servername/public-key/short-id/client-fingerprint 字段完整性，以及 proxy-providers 是否误配置为暴露管理端口。',
    basis: '依据 wiki.metacubex.one 代理协议手册与 proxy-providers 规范编写。',
    unknowns: '实际机场节点提供的 flow 流控参数、SNI 伪装域名与传输层选项会随服务端面板版本变化，具体数值必须以服务商后台下发信息为准。'
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备与订阅分离思路',
      paragraphs: [
        '许多初次在 Linux 上维护 Mihomo 的朋友都会踩过同一个坑：从机场后台下载一份完整 YAML 改名放进 /etc/mihomo/config.yaml，随后在里面辛苦调好了控制端口、密钥、局域网白名单和日志等级；等到几周后节点更换想更新订阅时，重新下载覆盖的一瞬间所有本地加固设置全部蒸发。',
        '正确的工程思维是把“相对稳定的本地宿主配置”与“经常变动的远端节点数据”彻底拆开。你的主文件只声明监听端口、控制接口、策略组框架和分流规则；节点清单则交由 proxy-providers 独立定期拉取，或通过本地受控的 YAML 文件引入。开始编辑前，请确保已按上一篇完成 Mihomo 安装，并备妥一台可编辑 UTF-8 纯文本的终端编辑器（如 vim 或 nano）。'
      ],
      list: [
        '确认当前环境时间同步正常：VLESS Reality 与 TLS 握手对宿主机系统时钟较敏感，先运行 timedatectl 确认 NTP 处于活跃同步状态。',
        '准备服务商下发的兼容 YAML 订阅链接或单条节点参数，不要使用来源不明的在线转换器处理含真实鉴权令牌的链接。',
        '预先生成一条高强度随机字符串作为 external-controller 的 secret 密钥，可用 openssl rand -hex 24 快速产出。',
        '提前养成备份习惯：每次大改 config.yaml 前执行 cp config.yaml config.yaml.bak，确保任何时候都能秒级回退。'
      ]
    },
    {
      id: 'env',
      heading: '适用环境与协议配置差异',
      paragraphs: [
        '本文面向通过 SSH 管理无桌面 Linux 主机、开发机或家庭旁路由的技术使用者。所涉配置语法均以 Mihomo 主线 YAML 规范为准，适用于与桌面端 Clash Verge Rev、FlClash 保持规则思路互通的场景，但在服务器无界面环境下更强调可审计性与自动化重载。',
        '在众多代理协议中，VLESS 搭配 Reality 已成为当前主流机场广泛采用的传输组合，因为它在无需节点端自备真实域名证书的前提下模拟目标站点的 TLS 握手特征。但与早期 Shadowsocks 仅需地址、端口和密码不同，Reality 字段稍有拼写偏差便会握手超时。下表梳理了服务器运维中最常接触的三类协议核心必填字段。'
      ],
      table: {
        headers: ['协议类型', '关键必填字段', 'TLS/指纹关键项', '典型排障切入点'],
        rows: [
          ['VLESS + Reality', 'server、port、uuid、network、tls、flow', 'servername、client-fingerprint、reality-opts（public-key、short-id）', '重点核对 public-key 是否复制完整、short-id 是否保留引号以及本机时钟误差'],
          ['Hysteria2', 'server、port、password、sni', 'skip-cert-verify（仅在自签测试时慎用）、alpn', '依赖 UDP 传输，确认宿主出站防火墙未丢弃目标高位 UDP 数据包'],
          ['Trojan / SS2022', 'server、port、password（SS 需 cipher）', 'Trojan 需 tls/sni 与 udp 开关按需配置', '检查 cipher 算法名称大小写与密钥长度是否符合服务端定义']
        ]
      }
    },
    {
      id: 'steps',
      heading: '详细操作步骤：编写模块化 config.yaml',
      paragraphs: [
        '一份易于长期维护的 Mihomo 服务器配置建议固定采用“全局入站 -> 控制面 -> 节点提供者 -> 策略组 -> 分流规则”五段顺序。利用 YAML 原生锚点（&name）与引用（*name），还可以把多个提供者的探测周期、筛选正则等重复字段提取成公共模板，大幅削减复制粘贴带来的笔误。',
        '注意 YAML 语法对缩进和标点极其敏感：只允许使用空格缩进（通常每级两格），禁止混入制表符 Tab；对于包含纯数字的 short-id（例如 01234567 或看起来像科学计数法的十六进制串），务必使用双引号包裹成字符串，否则解析器会把它误转为数字类型进而导致握手失败。'
      ],
      list: [
        '步骤一：定义混合入站端口 mixed-port、运行模式 mode: rule、日志级别 log-level: info 以及 ipv6 开关，避免在没有可用 IPv6 出口的主机上徒增解析超时。',
        '步骤二：设置 external-controller 仅监听 127.0.0.1:9090 并填入随机 secret，若需配合静态面板则显式指定 external-ui 路径。',
        '步骤三：创建 proxy-providers 区块，将机场提供的兼容节点集合 URL 填入 url 字段并设置独立的本地缓存 path，通过 interval 控制拉取周期，配合 exclude-filter 过滤掉流量提示或官网说明等伪节点。',
        '步骤四：在 proxies 区块演示性地保留单条手写 VLESS Reality 测试节点（用于脱离订阅快速验通），注意检查 flow 是否与服务端一致以及 udp: true 是否开启。',
        '步骤五：编排 proxy-groups 策略组，建议将日常自动优选（url-test）、手动指定（select）与连续故障转移（fallback）分层组织，并给自动测速组留出合理的 tolerance 容差，防止节点微幅波动引发频繁切换断流。',
        '步骤六：运行 mihomo -t 预检新配置，确认返回 test is successful 后再通过 RESTful API 热重载生效。'
      ]
    },
    {
      id: 'example',
      heading: '实际操作示例：订阅解耦与 Reality 节点模板',
      paragraphs: [
        '以下是一份面向 Linux 服务器环境的实战配置片段，展示了如何同时运用 proxy-providers 动态订阅、YAML 锚点以及单条 VLESS Reality 节点定义。请把占位符中的订阅地址、UUID、公钥、短 ID 和管理密钥替换为自己账号下的真实凭据，切勿原样照搬示例占位字符串投入使用。'
      ],
      codeBlock: `# /etc/mihomo/config.yaml — 节点分离与 VLESS Reality 示例
mixed-port: 7890
allow-lan: false
bind-address: 127.0.0.1
mode: rule
log-level: info
ipv6: false
unified-delay: true
tcp-concurrent: true

# 控制接口仅监听本地回环，配合 SSH 转发访问
external-controller: 127.0.0.1:9090
secret: "REPLACE_WITH_OPENSSL_RAND_HEX_24"

# 定义可复用的提供者公共模板（YAML 锚点）
p_common: &p_common
  type: http
  interval: 43200
  proxy: DIRECT
  health-check:
    enable: true
    url: https://www.gstatic.com/generate_204
    interval: 600
    timeout: 5000

proxy-providers:
  main_airport:
    <<: *p_common
    url: "https://example.invalid/sub/your-token-here"
    path: ./providers/main_airport.yaml
    # 剔除常见的剩余流量、过期时间等占位条目
    exclude-filter: "(?i)剩余|到期|官网|套餐|群组"
    override:
      udp: true

# 手写单条 VLESS Reality 节点示例（用于独立连通验证）
proxies:
  - name: "lab-vless-reality-01"
    type: vless
    server: node.example.invalid
    port: 443
    uuid: 00000000-0000-4000-8000-000000000000
    network: tcp
    tls: true
    udp: true
    flow: xtls-rprx-vision
    servername: www.cloudflare.com
    client-fingerprint: chrome
    reality-opts:
      public-key: REPLACE_WITH_BASE64URL_PUBLIC_KEY
      short-id: "0123abcd"

proxy-groups:
  - name: "节点选择"
    type: select
    proxies:
      - "自动优选"
      - "故障转移"
      - "lab-vless-reality-01"
      - DIRECT
    use:
      - main_airport

  - name: "自动优选"
    type: url-test
    use:
      - main_airport
    url: https://www.gstatic.com/generate_204
    interval: 600
    tolerance: 50

  - name: "故障转移"
    type: fallback
    use:
      - main_airport
    url: https://www.gstatic.com/generate_204
    interval: 300

rules:
  - GEOIP,LAN,DIRECT,no-resolve
  - GEOSITE,cn,DIRECT
  - GEOIP,CN,DIRECT,no-resolve
  - MATCH,节点选择`
    },
    {
      id: 'config-notes',
      heading: '配置说明：策略组行为与关键字段微调',
      paragraphs: [
        '为了让配置在长期运行中保持安静且抗抖动，有几个看似不起眼的开关非常值得理解。例如 unified-delay 会剔除握手附加波动以给出更可比的延迟读数；tcp-concurrent 允许在域名返回多个 IP 时并发建连并择优保留最快通路，对双线或多入口机场的体验改善明显。',
        '另外，关于 proxy-providers 的 proxy 字段，示例中特意设为 DIRECT，目的是避免订阅拉取本身依赖尚未就绪的代理出口。只有当机场订阅域名在当前网络直连确实无法触达、且你明确备有一条可用独立出口时，才考虑把它改指到特定稳定策略组。下表总结了策略组选型与核心调优参数。'
      ],
      table: {
        headers: ['配置项', '可选类型或推荐值', '适用场景', '常见误区'],
        rows: [
          ['select 策略组', '手工点选', '需要固定出口 IP 的 AI 工具或远程办公服务', '长期把主组绑在单个冷门节点忘记监控失效'],
          ['url-test 策略组', 'interval 600 / tolerance 50', '常规网页检索与多节点自动择优', '探测间隔过短（如 10 秒）会导致无谓带宽消耗与风控'],
          ['fallback 策略组', 'interval 300', '主线路偶发掉线时按清单顺序自动接替', '误以为 fallback 会选最低延迟（实际它只选首个可用节点）'],
          ['client-fingerprint', 'chrome / firefox / safari', 'VLESS Reality 模拟常见浏览器 TLS 握手特征', '漏填或写成不存在的指纹标识会被内核校验拒绝'],
          ['short-id', '双引号包裹十六进制串', 'Reality 服务端身份匹配校验', '不加引号时如遇纯数字会被 YAML 误解析为整数']
        ]
      }
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：预检报错与热重载检验',
      paragraphs: [
        '修改完配置文件后，不要跳过预检直接重启守护进程。使用以下命令可以即时定位缩进错位、重复节点名或过期字段，并给出具体行号；只有看到 test is successful 再执行接口热重载。'
      ],
      codeBlock: `# 语法与引用完整性校验
sudo -u mihomo /usr/local/bin/mihomo -t -d /etc/mihomo -f /etc/mihomo/config.yaml

# 校验通过后通过 RESTful API 触发热重载
curl -X PUT \\
  -H "Authorization: Bearer REPLACE_WITH_OPENSSL_RAND_HEX_24" \\
  -H "Content-Type: application/json" \\
  "http://127.0.0.1:9090/configs?force=true" \\
  -d '{"path": "/etc/mihomo/config.yaml", "payload": ""}'

# 借助显式环境变量快速验通单次出站请求
HTTPS_PROXY=http://127.0.0.1:7890 curl -sI --max-time 8 https://www.google.com | head -n 1`,
      list: [
        '若预检报 mapping values are not allowed in this context，通常是上一行冒号后漏了空格或下一行缩进多出了一格，建议打开编辑器的制表符与空格可见模式排查。',
        '若 proxy-providers 缓存文件始终为空，检查 path 对应的 ./providers 目录权限是否归属 mihomo 用户，并排查订阅接口是否要求特定的 User-Agent 请求头或是否因直连被阻断。',
        '若 VLESS Reality 节点延迟测试一直超时，按顺序核对：系统时间偏差是否超过半分钟、public-key 与 short-id 是否与服务商后台完全一致、flow 是否多填或漏填（部分传输方式不支持 vision 流控）。'
      ]
    },
    {
      id: 'security',
      heading: '安全注意事项：订阅凭据与伪造转换风险',
      paragraphs: [
        '配置文件里的订阅 URL、UUID 以及节点密码等同于你的网络访问钥匙。把它们放到线上公共订阅转换服务、公开 GitHub 仓库或群聊截图里，轻则被陌生人盗用流量额度，重则暴露内部私有网络拓扑。',
        '在多台服务器间复用架构时，建议把主骨架模板与真实密钥彻底分开保管；如果必须对某个非官方提供的 Base64 链接做格式转换，应在完全离线的本地脚本里执行，同时留意排查 override 或远端脚本中是否夹带可疑的跳过证书校验（skip-cert-verify: true）选项，以免在中间人攻击面前失去 TLS 保护。'
      ]
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '通过将固定宿主配置与远端 proxy-providers 订阅解耦、善用 YAML 锚点消除重复冗余，并严谨核对 VLESS Reality 的每一项握手参数，Linux 服务器上的 Mihomo 配置将变得像代码工程一样清晰可读、可验证且易回滚。',
        '当基础代理链路已经稳定跑通后，下一篇我们将深入 DNS 解析引擎与规则分流的核心地带：拆解 Fake-IP 与 Redir-Host 的取舍边界、防死锁 bootstrap 设计以及高性能 mrs 二进制规则集的实战部署。'
      ]
    }
  ],
  faq: [
    {
      q: '为什么机场后台给的订阅链接填进 proxy-providers 后提示解析失败？',
      a: '因为 proxy-providers 期望远端返回的是标准 Clash/mihomo YAML 格式（包含 proxies 节点列表），而不是早期的单行 Base64 节点文本或 sing-box JSON。请确认你在机场后台复制的是明确标注 Clash 或 Mihomo 兼容的订阅入口，也可先在本地用 curl -sS 拉取前几行核验返回内容是否确为 YAML 文本而非登录网页 HTML。'
    },
    {
      q: '配置里的 unified-delay 和 tcp-concurrent 开启后有什么实际变化？',
      a: 'unified-delay 会统一测速口径，消除 TLS 多次握手带来的视觉偏差，让不同协议节点的延迟数值更便于横向比较；tcp-concurrent 则在目标域名同时解析出多个 IP 地址时并发发起连接并保留最快建成的通道，在多 CDN 或多入口场景下能缩短首包等待，但在极低配路由器上若连接数巨大可酌情观察 CPU 占用。'
    },
    {
      q: 'VLESS Reality 的 short-id 留空或写错会怎么样？',
      a: 'short-id 属于服务端校验客户端合法性的重要匹配项之一。如果服务端配置了非空 short-id 而客户端漏填、截断或没加双引号导致纯数字被解析为整数，远端就会判定验证不匹配并把握手请求回落到伪装站点，表现为节点测试一直超时或报错。若服务端明确支持空 short-id，则在 YAML 中写作空字符串即可。'
    },
    {
      q: '为什么建议把 allow-lan 设为 false 而不是 true？',
      a: '如果这台 Linux 主机只为本机服务、容器或 SSH 隧道提供显式代理，把 mixed-port 严格绑定在 127.0.0.1 并保持 allow-lan 为 false 是最稳妥的默认防线，能杜绝同网段陌生设备或公网扫描器把你当成开放代理滥用。只有当你明确将其作为内网旁路由并为局域网其他终端服务时，才需配合防火墙来源限制开启局域网访问。'
    }
  ],
  relatedLinks: [
    { label: 'Mihomo 安装与 systemd 守护', path: '/clients/mihomo/linux-install-and-systemd-daemon/' },
    { label: 'Fake-IP DNS 与 GeoSite 规则编排', path: '/clients/mihomo/fakeip-dns-and-geosite-rules/' },
    { label: 'TUN、TProxy 与 Web 控制台部署', path: '/clients/mihomo/tun-tproxy-and-web-dashboard/' },
    { label: 'Mihomo 客户端档案总览', path: '/clients/mihomo/' },
    { label: 'sing-box 通用核心参考', path: '/clients/sing-box/' }
  ]
};
