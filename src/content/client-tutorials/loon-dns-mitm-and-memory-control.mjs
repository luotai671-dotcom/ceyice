export default {
  code: 'CY-CT-LON4',
  clientId: 'loon',
  seriesOrder: 4,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/loon/',
  activeNavPath: '/clients/',
  url: '/clients/loon/dns-mitm-and-memory-control/',
  category: 'Loon',
  badge: 'DNS调优',
  verifiedAt: '2026-12-26',
  title: 'Loon DNS 加密解析、MitM 安全边界与后台内存防强杀实务',
  seoTitle: 'Loon DNS、MitM 与内存防强杀实务｜机场测一测',
  metaDescription: '详解 Loon 的 DoH/DoQ/DoH3 加密解析、hijack-dns 与 real-ip 局域网绕过、MitM 最小范围授权及 iOS 网络扩展后台内存防强杀实务。',
  summary: '网页首包解析偏慢、家里路由器后台打不开、银行 App 提示网络风险、锁屏几分钟后代理图标突然掉线？本文深入讲透 Loon 底层异步加密 DNS、TUN 局域网绕过、MitM 证书最小边界与应对苹果沙盒内存红线的实用调优手法。',
  geoSnapshot: {
    whatIsIt: '系统阐述 Loon 通用段 DNS 加密上游选型、Fake IP 与 real-ip 协调、bypass-tun 绕过规则、MitM 最小化授权与 iOS 网络扩展内存优化。',
    publicFacts: 'General 段支持 dns-server、doh-server、doq-server、doh3-server、hijack-dns、skip-proxy、bypass-tun 与 real-ip；Mitm 段支持 hostname 通配与负向排除及 ca-p12/ca-passphrase 证书参数。',
    checkFocus: '核查受限网络下是否因强行使用 UDP 类加密 DNS（DoQ/DoH3）导致解析超时，以及 MitM 主机名是否误含通配符或金融域名。',
    basis: '依据 Loon 官方文档（nsloon.app）General 与 Mitm 配置规范以及苹果 iOS 网络扩展运行约束整理，核验日期为 2026-12-26。',
    unknowns: '不同运营商与公司内网对 UDP 端口和公共 DoH 域名的放行策略差异明显，最优解析组合需按实际网络环境对照测试。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：认识移动沙盒与三大底层开关',
      paragraphs: [
        '在桌面电脑上，代理软件通常可以同时选择宽松的系统 HTTP 代理或强大的虚拟网卡，即便内存多占两三百兆也很少出事。但 iPhone、iPad 与 Apple TV 完全不同：苹果只允许 Loon 通过 Network Extension 框架在严格受限的后台沙盒里运行，系统给代理扩展分配的内存上限非常克制。一旦规则过度臃肿、DNS 频繁超时堆积连接，或者 MitM 解密了大量高并发流量，系统就会毫不留情地杀掉扩展进程。',
        '因此在折腾加密 DNS 与 HTTPS 抓包之前，先明确你到底想解决什么痛点：如果只是网页打开偶发抢答污染，精简清晰的 DoH 上游加上合理的 hijack-dns 就足够；如果是内网 NAS 或路由器后台连不上，核心矛盾通常在 real-ip 和 bypass-tun；只有当你确实需要调试某个具体接口或启用少数可信重写插件时，才应该触碰 MitM 根证书。',
      ],
      list: [
        '提前记下你当前家庭路由器网关网段（例如 192.168.1.0/24）及办公内网域名后缀。',
        '准备好一份当前稳定运行的完整配置导出副本，方便调整 General 段参数后快速对照回退。',
        '确认平时使用的网络环境是否限制 UDP（例如校园网、公司访客 Wi-Fi 或某些酒店宽带）。',
        '如果计划测试 MitM 抓包调试，提前明确只针对哪一两个具体测试域名操作，绝不全局放开。',
      ],
    },
    {
      id: 'environment',
      heading: '适用环境与加密 DNS 上游特性对照',
      paragraphs: [
        'Loon 的异步 DNS 引擎同时支持传统明文与三种现代加密协议。很多人存在一个直觉误区，觉得协议名字带 3 或者基于 QUIC 就一定最快最稳，但在国内复杂的运营商与内网策略下，兼容性差异往往比纸面延迟更关键。',
      ],
      table: {
        headers: ['配置字段', '传输载体与形态', '核心优势', '主要局限与适用建议'],
        rows: [
          ['dns-server', '普通明文 UDP 53（支持 system）', '兼容性最高，可读取局域网内网 DNS', '容易在公网链路受到抢答或监听，建议仅搭配 system 辅助局域网与初始引导。'],
          ['doh-server', 'DNS over HTTPS（TCP/443）', '伪装在标准 HTTPS 端口下，穿透企业网与校园网最稳妥', '弱网丢包时可能受队头阻塞影响；仍是日常跨网络首选主力加密上游。'],
          ['doq-server', 'DNS over QUIC（UDP，默认 784）', '握手轮次少、支持连接迁移，切网场景表现轻快', '部分运营商或公司防火墙会限速或阻断陌生 UDP 端口，务必先测通再设为唯一上游。'],
          ['doh3-server', 'DNS over HTTP/3（QUIC/UDP）', '兼具 HTTP/3 多路复用与 HTTPS 语义', '受限 UDP 环境下同样易超时，建议作为确认 UDP 通畅后的进阶备选。'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '详细操作步骤：稳妥部署 DNS、绕过与可选 MitM',
      ordered: [
        '打开 Loon 配置文件或通用设置界面，先保留可靠的国内加密 DoH 作为主力上游（可在 doh-server 中填入一到两个不同服务商的地址并用英文逗号分隔），并视网络情况在 dns-server 保留 system 以照顾内网引导解析。',
        '按需配置 hijack-dns：当你的局域网内有设备或 App 习惯绕过系统默认设置强行直连硬编码的 53 端口 DNS（如 8.8.8.8）时，劫持这些查询有助于统一交回 Loon 的异步引擎处理，减少污染结果。',
        '完整检查 skip-proxy 与 bypass-tun 列表，确保常用私有网段（如 10.0.0.0/8、172.16.0.0/12、192.168.0.0/16）、localhost 与 *.local 已经写入，让局域网投屏、打印机、NAS 管理页与开发机直接走本地物理网卡。',
        '在 real-ip 列表中补齐对 Fake IP 敏感的系统域名或局域网设备域名（例如常见的 *.apple.com、*.icloud.com 或公司内网域名后缀），避免相关服务因为拿到虚拟 IP 而出现校验失败或缓存错乱。',
        '如果你确实需要启用 MitM，先在配置页生成自己设备独享的新 CA 根证书并设置好密码，再依次到系统设置安装描述文件、进入关于本机的证书信任设置中手动打开完全信任开关；随后只在 hostname 中填写经过核实的少数目标域名，必要时使用前缀减号显式排除子域名。',
        '做一次内存体检：检查插件数量、远程规则总行数以及是否同时开启了多个常驻抓包或日志记录功能。日常不调试问题时，关闭高频详细日志输出与多余脚本，把后台网络扩展留在安全余量内。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：兼顾内网办公与低内存的 General 与 MitM 片段',
      paragraphs: [
        '工程师阿哲白天在公司 Wi-Fi 环境下用 iPad 连接内网测试服务器，晚上回家用 iPhone 正常访问海外开发文档，偶尔在调试某个测试接口时临时开一下 MitM。下面这份精炼配置展示他如何把加密解析、局域网豁免与证书最小范围约束组合在一起：',
      ],
      codeBlock: `[General]
# 基础引导保留 system，并搭配可靠 DoH；仅在确认 UDP 通畅的环境另行追加 DoQ/DoH3
dns-server = system, 223.5.5.5
doh-server = https://dns.alidns.com/dns-query, https://doh.dns.apple.com/dns-query

# 仅在需要统一收管绕过系统设置的明文 DNS 查询时启用劫持
hijack-dns = *:53, 8.8.8.8

# 局域网与本地回环绕过 HTTP 代理及 TUN 虚拟网卡
skip-proxy = 192.168.0.0/16, 10.0.0.0/8, localhost, *.local
bypass-tun = 192.168.0.0/16, 10.0.0.0/8, 172.16.0.0/12, localhost, *.local

# 对 Fake IP 敏感的苹果系统服务与公司内网后缀强制返回真实 IP
real-ip = *.apple.com, *.icloud.com, *.corp.example.com

[Mitm]
# 仅填写确实需要调试的测试域，并通过前置减号排除认证子域；绝不使用单星号通配符
hostname = api-sandbox.example.com, -auth.example.com
# ca-p12 与 ca-passphrase 由客户端本地生成并妥善保密，切勿将真实私钥贴到公开文档或仓库`,
      subsections: [
        {
          id: 'example-discipline',
          heading: '日常运维的用完即关习惯',
          paragraphs: [
            '值得注意的是，阿哲没有把整段公司内网域名直接丢进代理规则里，也没有为了省事在 hostname 里写一个星号通配全部域名。调试任务一结束，他还会立刻把 MitM 总开关拨回关闭状态。这种用完即关的习惯，同时换来了更低的耗电、更高的银行 App 兼容率以及显著更少的内存抖动。',
          ],
        },
      ],
    },
    {
      id: 'config-notes',
      heading: '配置说明：别让好心优化反噬稳定性',
      list: [
        '多个 DoH、DoQ 或 DoH3 上游并行填写时用英文逗号分隔即可，不要填成七八个地址互相竞速；过多的冗余上游既增加无谓握手开销，也容易把国内域名意外解析出绕远的 CDN 节点。',
        'bypass-tun 让匹配网段直接跳过虚拟网卡交给系统底层网络处理，而 include-tun 则作用相反，用于强行把特定目标纳入 Loon 接管；两者不要针对同一网段同时乱写以免引起路由困惑。',
        '在 Mitm 段中，ca-p12 保存的是 CA 证书和私钥经过标准 Base64 编码后的单行文本，ca-passphrase 是导出密码。一旦这个文件外泄，任何拿到它且与你处于受控证书信任环境中的人都有能力伪造受信任证书，因此务必视同高危私钥保管。',
        '关于 iOS 与 iPadOS 后台内存控制：真正最吃内存的往往是三个因素——超大明文规则集、同时挂着十几个带复杂正则与 JS 运行时的插件，以及长期开着高并发 MitM 解密（尤其当误匹配了视频或图片流域名时）。',
      ],
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：证书锁定报错、内网失联与扩展闪退',
      table: {
        headers: ['故障现象', '根因定位', '处理步骤'],
        rows: [
          ['切到 DoQ 或 DoH3 后所有网页解析超时', '当前 Wi-Fi 或运营商封禁了对应 UDP 端口', '立即切回纯 doh-server（TCP 443），验证恢复后再决定是否保留备用 UDP 解析。'],
          ['家里路由器后台或 AirDrop 投屏异常', '局域网网段或 *.local 未加入 bypass-tun 与 real-ip', '在 General 段补全 192.168.0.0/16 与 *.local，并在 real-ip 中豁免内网域名后重连。'],
          ['银行或社交 App 提示网络不安全并断连', 'App 启用了证书锁定（SSL Pinning）且被 MitM 命中', '立刻把对应域名从 hostname 列表移除或加前置减号排除，日常直接关闭 MitM 开关。'],
          ['锁屏几分钟后代理图标消失或断流重启', '规则/插件/抓包并发占用逼近系统内存上限', '停用多余插件、瘦身超大远程规则、关闭不用的抓包记录开关后再观察后台留存。'],
        ],
      },
    },
    {
      id: 'security',
      heading: '安全注意事项：把根证书私钥锁在自己的设备里',
      paragraphs: [
        '使用任何支持 HTTPS 解密的代理工具，都要牢记“信任根证书意味着把解密权交给证书持有者”。绝对不要导入陌生网友打包分享的现成 ca-p12 文件，因为那意味着对方手里也握着同一把根私钥；更不要在导出配置文件截图或上传云端排障日志时顺手把 ca-p12 和 ca-passphrase 暴露出去。',
        '若怀疑本地 CA 证书可能发生过泄露，或者你把旧配置误发给了他人，应第一时间在 Loon 内重新生成一套全新的 CA 证书，并进入 iOS 设置里的描述文件管理页面彻底删除旧证书记录，重新安装并确认信任新证书。对于平时根本用不到抓包与正文重写的用户而言，保持 MitM 关闭就是最省心也最安全的最佳实践。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '稳健运行 Loon 的底层秘诀其实非常朴素：DNS 选型以稳定兼容的 DoH 打底，不盲目迷信容易被 UDP 策略拦住的新协议；涉及内网和系统校验的域名老老实实交给 bypass-tun 与 real-ip 放行；MitM 坚持最小域名名单、绝不外传私钥且调试完即刻关闭；时刻敬畏苹果后台内存红线，少堆冗余插件和超大规则。下一篇作为本系列收官之作，我们将整理一套可直接照做的故障排查清单与跨设备备份迁移方案。',
      ],
    },
  ],
  faq: [
    {
      q: '在 Loon 里把 DoH、DoQ 和 DoH3 全都同时写上会更快吗？',
      a: '并不一定更快，反而可能让排障变得更复杂。Loon 确实支持并行异步查询多个上游，但如果在限制 UDP 端口的网络环境下同时挂载 DoQ 与 DoH3，它们会频繁触发握手超时与重试开销。最务实的策略是日常只保留一到两个低延迟、跨网兼容好的 DoH 服务器，确认自身宽带与蜂窝网络对 UDP 非常友好时再按需尝试 DoQ 或 DoH3。',
    },
    {
      q: '只开启常规分流和插件重写，为什么某些国内银行 App 还是提示处于不安全网络环境？',
      a: '除了 MitM 触发 SSL Pinning 校验外，部分金融与政务 App 还会主动检测系统是否存在活跃 VPN 通道，或对代理出口 IP 归属非常敏感。遇到这类情形，先确认它们没有被放进 MitM hostname 解密范围，再把相关域名加入本地直连规则与 real-ip 列表；若仍受系统 VPN 状态风控限制，临时关闭代理完成关键操作即可。',
    },
    {
      q: '我已经删掉了不用的插件，为什么怀疑 Loon 后台内存还是偏高？',
      a: '除了插件数量外，主配置里挂载的大型远程规则集、长期开启的详细 HTTP 抓包日志以及部分持续产生大量高并发连接的视频或下载任务都会推高内存占用。建议检查并瘦身多余远程规则文件，在不调试问题时关闭详细请求体抓包开关，再完整断开并重新连接一次 VPN 扩展观察稳定性。',
    },
  ],
  relatedLinks: [
    { label: '返回 Loon 详情页', path: '/clients/loon/' },
    { label: '第 3 篇：插件生态与脚本权限', path: '/clients/loon/plugin-ecosystem-and-scripts/' },
    { label: '第 5 篇：排障清单与备份迁移', path: '/clients/loon/connection-fixes-and-backup/' },
    { label: 'iOS 客户端总览', path: '/clients/ios/' },
    { label: 'iPadOS 客户端总览', path: '/clients/ipados/' },
  ],
};
