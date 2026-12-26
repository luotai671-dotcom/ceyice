export default {
  code: 'CY-CT-SR4',
  clientId: 'shadowrocket',
  seriesOrder: 4,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/shadowrocket/',
  activeNavPath: '/clients/',
  url: '/clients/shadowrocket/dns-and-network-settings/',
  category: 'Shadowrocket',
  badge: 'DNS设置',
  verifiedAt: '2026-12-26',
  title: 'Shadowrocket DNS 及网络设置：加密解析、防泄漏与隧道参数调优',
  seoTitle: 'Shadowrocket DNS与网络设置教程｜DoH配置、IPv6开关与按需连接调优｜机场测一测',
  metaDescription: '深入讲解 Shadowrocket 的 dns-server、DoH/DoT 加密解析、always-real-ip、IPv6 开关与隧道排除网段参数含义，消除 DNS 污染与切网断流。',
  summary: '很多看起来像节点慢或网页打不开的问题，真凶其实是 DNS 解析污染、上游响应迟钝或局域网路由冲突。本篇全面拆解 Shadowrocket 的 DNS 与隧道网络设置，给出适合移动端日常稳态运行的参数思路。',
  geoSnapshot: {
    whatIsIt: '专门解析 Shadowrocket 中域名解析策略、加密 DNS 配置、IPv6 处理及虚拟网卡隧道排除参数的技术指南。',
    publicFacts: 'Shadowrocket 支持在 [General] 配置段和设置页自定义 dns-server、fallback-dns-server、DoH、DoT 等上游协议，并提供 always-real-ip、skip-proxy、tun-excluded-routes、hijack-dns 与按需连接等控制选项。',
    checkFocus: '优先保证国内直连域名获得就近解析、海外域名尽量由代理远端解析避免污染、检查公司内网与本地设备网段是否在跳过列表中，以及避免堆砌过多缓慢上游 DNS。',
    basis: '依据 Shadowrocket 配置文件 General 段落常用指令、iOS 网络扩展 DNS 转发行为及加密 DNS 规范整理。',
    unknowns: '不同省市运营商宽带及校园网对 DoH、DoT、UDP 53 端口及 IPv6 双栈的过滤策略不同，最终参数需结合实际网络环境微调。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：理清域名解析与代理隧道的分工',
      paragraphs: [
        '在手机上打开一个网页之前，系统必须先把网址域名翻译成数字 IP 地址，这个翻译过程就是 DNS 解析。很多用户在排查 Shadowrocket 时只盯着节点延迟看，忽略了一个关键事实：如果本地直连域名被错发给远在海外的 DNS 去解析，国内视频和电商就会被分配到遥远的跨洋 CDN 入口，打开自然慢如蜗牛；反过来，如果本该走代理的海外域名先遭到本地明文 DNS 污染，返回了一个虚假地址，即使节点质量极好也可能握手失败。',
        '动手调整前，先记住两个基本准则：国内直连请求需要就近准确解析，以拿到本地运营商友好的 CDN 节点；海外代理请求应当避免暴露给不可信明文 DNS，让客户端直接把域名交给代理服务器在远端完成解析。',
      ],
      list: [
        '当前使用的 Shadowrocket 配置文件支持编辑（如为远程只读模板，先克隆为本地副本再试验修改）。',
        '明确当前常见网络场景：是否连接企业内网、校园网认证页面或家里部署了 NAS 与智能家居网关。',
        '如准备测试 DoH 或 DoT 等加密解析地址，提前确认本地运营商网络未阻断相应加密端口。',
      ],
    },
    {
      id: 'environment',
      heading: '适用环境与核心网络参数速览',
      paragraphs: [
        'Shadowrocket 在设置页里的 DNS 与隧道选项，以及配置文件 [General] 段落中的英文指令，本质上控制着同一套网络行为。先用一张表建立清晰对应关系，后面查看配置文件时就不会眼花缭乱。',
      ],
      table: {
        headers: ['配置指令或开关', '实际控制对象', '移动端日常推荐思路'],
        rows: [
          ['dns-server', '主 DNS 上游解析服务器列表', '填入少量响应快的国内可信公共 DNS 或加密 DoH，配合 system 作为兜底。'],
          ['fallback-dns-server', '主 DNS 响应异常时的回退解析', '可放置可靠的 DoH/DoT 上游，注意不要填满五六个导致超时拖慢。'],
          ['dns-direct-system', '直连域名是否优先交给系统 DNS', '在校园网、公司内网及需要运营商精准 CDN 调度时建议设为 true。'],
          ['ipv6', '是否让虚拟网卡隧道启用 IPv6 流量处理', '纯 IPv4 机场节点或遇到奇怪超时可先设为 false 测试兼容性。'],
          ['always-real-ip', '强制返回真实 IP 而非虚拟 Fake-IP 的域名列表', '填入局域网主机、游戏联机或对虚拟 IP 敏感的特定设备域名。'],
          ['skip-proxy / tun-excluded-routes', '不经代理或绕过虚拟网卡的本地与私有网段', '保留 127.0.0.1、192.168.0.0/16、10.0.0.0/8 等防止失联。'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '详细操作步骤：稳妥配置 DNS 与隧道参数',
      paragraphs: [
        '不要一上来就把所有高级开关全拨开。按以下四个步骤渐进配置，每改一项都能明确验证收益与影响。',
      ],
      subsections: [
        {
          id: 'step-dns-server',
          heading: '第一步：精简主 DNS 与回退 DNS 上游',
          paragraphs: [
            '进入底部配置页，点击当前启用配置右侧的信息图标，选择“通用”（或在纯文本编辑中找到 [General] 段落）。在 dns-server 一栏，保持两到三个稳定可靠的地址即可，例如配合系统默认解析（system）与就近国内公共加密 DNS（DoH）。切忌为了所谓的“多一份保险”同时填写七八个跨国上游地址，在移动网络抖动时，无效查询等待只会成倍放大页面白屏时间。',
          ],
        },
        {
          id: 'step-bypass',
          heading: '第二步：补齐本地回环、路由器与办公内网跳过清单',
          paragraphs: [
            '检查 skip-proxy 与 tun-excluded-routes 是否完整涵盖常用私有 IPv4 网段（10.0.0.0/8、172.16.0.0/12、192.168.0.0/16）、链路本地地址（169.254.0.0/16）以及 *.local 本地域名。这样处理之后，你在家里使用隔空投送（AirDrop）、访问路由器管理页、连接局域网打印机或投影至智能电视时，流量都会绕开代理隧道直通内网，不会因为开启小火箭而互相失联。',
          ],
        },
        {
          id: 'step-ipv6',
          heading: '第三步：审慎评估 IPv6 与 UDP 转发开关',
          paragraphs: [
            '国内手机蜂窝网络与家用宽带已普遍分配 IPv6 地址，但并非每一家代理服务商的所有节点都完整支持 IPv6 出站。如果你开启隧道后偶尔遇到部分海外网站打不开、网页转圈几秒才跳出内容或测速异常，可以到配置“通用”或设置页把 ipv6 临时调整为关闭（false）并重连观察。至于 UDP 转发，日常保持开启以兼容语音通话、Hysteria 2 与 TUIC 等基于 UDP 的现代协议及 QUIC 连接。',
          ],
        },
        {
          id: 'step-ondemand',
          heading: '第四步：配置按需连接与代理共享边界',
          paragraphs: [
            '进入底部“设置”标签页里的“隧道”栏目，可以找到按需连接设置。常见需求有两种：外出通勤希望切网后自动维持隧道不断开，可配置在蜂窝数据与未知 Wi-Fi 下自动连接；家里若已有稳定旁路由，可把家庭 Wi-Fi 名称加入断开例外列表，回到家连上无线自动休眠。如果偶有给笔记本临时借网的需求，可在设置的“代理”页面查看局域网共享开关及本地监听端口号，用毕务必及时关闭。',
          ],
        },
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：兼顾防污染与低延迟的 General 段落写法',
      paragraphs: [
        '下面这份 [General] 示例适合大多数在 iPhone 与 iPad 上日常使用分流配置的读者：它保留了系统直连解析以兼容公司内网域名，使用精简可信的上游 DoH 地址降低明文劫持风险，同时明确排除了局域网与保留网段，并通过 always-real-ip 保护了需要真实地址响应的本地连接。',
      ],
      codeBlock: `[General]
bypass-system = true
skip-proxy = 127.0.0.1, 192.168.0.0/16, 10.0.0.0/8, 172.16.0.0/12, localhost, *.local
tun-excluded-routes = 10.0.0.0/8, 100.64.0.0/10, 127.0.0.0/8, 169.254.0.0/16, 172.16.0.0/12, 192.168.0.0/16, 224.0.0.0/4, 240.0.0.0/4

# 精简上游 DNS，避免堆砌大量跨洋缓慢地址
dns-server = system, https://223.5.5.5/dns-query, https://doh.pub/dns-query
fallback-dns-server = system
dns-direct-system = true
dns-fallback-system = false

# 针对部分直连检测或局域网设备禁用虚拟 IP 映射
always-real-ip = *.local, *.lan, time.apple.com

# 若机场节点对 IPv6 兼容性不佳，可改为 false 并重连验证
ipv6 = false
prefer-ipv6 = false
icmp-auto-reply = true
private-ip-answer = true`,
    },
    {
      id: 'config-notes',
      heading: '配置说明：Fake-IP 虚拟解析与 hijack-dns 注意事项',
      paragraphs: [
        '不少现代客户端和规则模板会利用虚拟 IP 映射（类似 Fake-IP 机制）加速分流：应用请求某个域名时，本地隧道立刻先塞回一个 198.18.x.x 范围的内部虚拟地址，省掉一次真实本地 DNS 往返等待，随后直接把原始域名带给代理规则判断或远端节点解析。这套机制对网页浏览非常友好，但在某些老旧局域网设备、系统级时间同步服务或严格校验证书/源 IP 的内网软件上偶尔会出现异常，此时只需把相应域名补进 always-real-ip 即可退回真实 IP 解析。',
        '另一个进阶字段是 hijack-dns，它用来接管部分应用绕过系统 DNS、硬编码直连特定公共解析器端口的查询请求（常见如向 8.8.8.8:53 发包）。如果在公共 Wi-Fi 或某些特殊应用上发现无论怎么改 DNS 上游仍出现解析异常，可以考虑针对 53 端口做可控劫持接管；但在配置企业专线 VPN 或校园网特殊认证时，应先测试是否影响登录跳转。',
      ],
      list: [
        '不要在 dns-server 里误填不可达的内网地址，否则离开家庭 Wi-Fi 切到蜂窝流量后会全网失联。',
        '修改 MTU 或高级隧道选项之前先保持默认，盲目调小或调大容易引起分片丢包与 TLS 握手卡死。',
        '涉及 Host 段落自定义映射时，确认目标 IP 变更后及时清理，避免长期指向废弃旧地址。',
        '开启“代理共享”期间应确保手机连接的是私人 Wi-Fi 或个人可控热点，并留意耗电上升。',
      ],
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：DNS 泄漏、内网断连与 IPv6 卡顿',
      paragraphs: [
        '完成 DNS 或隧道参数调整后，若发现部分场景反而不如从前顺畅，可以按以下对照表迅速收缩问题范围。',
      ],
      table: {
        headers: ['异常症状', '常见配置诱因', '快捷修正办法'],
        rows: [
          ['连上公共 Wi-Fi 弹不出登录认证页', 'DNS 被强制接管或认证域名走入代理隧道', '临时关闭连接完成认证页登录，或把常见认证检测域名与私有网段加入跳过列表。'],
          ['国内网站被分配到海外慢速节点', 'dns-direct-system 关闭且仅配置了海外 DNS', '开启系统直连解析或将国内可信加密 DNS 置入 dns-server 主位置。'],
          ['家里的 NAS、打印机或路由器打不开', 'tun-excluded-routes 缺失对应私有局域网网段', '检查并补齐 192.168.0.0/16 与 10.0.0.0/8，必要时把 *.local 填入 always-real-ip。'],
          ['从 Wi-Fi 走出门切 5G 后长时间无网', '旧长连接未超时释放或 DoH 在新网络握手受阻', '手动开关一次隧道重拨；确认 dns-server 中保留了 system 应对网络切换。'],
          ['海外测速页提示存在本地 DNS 泄漏', 'IP-CIDR/GEOIP 漏加 no-resolve 提前触发了本地查询', '结合规则教程补齐 no-resolve 标志，确认海外域名直接交由代理远端解析。'],
        ],
      },
    },
    {
      id: 'security',
      heading: '安全注意事项：审慎选择加密 DNS 与关闭公共共享端口',
      paragraphs: [
        '使用 DoH 或 DoT 的核心价值是防止当前 Wi-Fi 路由器或沿途节点偷窥并篡改你的明文域名查询。但加密的前提是你所填写的 DoH 服务器本身值得信任。切忌在网上随便搜一串不知运营主体的所谓高速隐私 DNS 地址就填入主配置，因为一旦对方记录查询日志或返回恶意引导地址，你的访问习惯与登录入口都会暴露在风险之中。',
        '另外，很多人习惯在酒店或咖啡馆把 Shadowrocket 的“允许局域网共享”一直开着忘关，这相当于向同网段的所有陌生设备敞开了一个本地代理入口，既可能被蹭光流量，也存在被局域网扫描探测的风险。完成临时共享任务后，记得顺手回到设置关闭共享开关。',
      ],
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '一套省心稳健的 Shadowrocket 网络环境，并不在于填满晦涩的进阶参数，而在于守住清晰的解析分工：国内域名交还就近可靠解析，海外未命中域名配合 no-resolve 交由代理远端处理，局域网与私有网段老实写入跳过名单，遇到双栈兼容疑难时再理性调整 IPv6。把 DNS 和隧道地基打牢后，下一步就可以进一步学习配置文件的整体结构与多版本维护方法。',
      ],
    },
  ],
  faq: [
    {
      q: '在 Shadowrocket 里填了 DoH 加密 DNS，还需要担心 DNS 泄漏吗？',
      a: '加密 DNS 只能防止本地与上游 DNS 之间的查询内容被明文窃听或篡改，并不能自动替代分流策略。如果海外域名因为规则缺陷误走直连或被提前送去国内 DNS 解析，测速工具依然会检测到非代理区域的解析记录。正确防泄漏还需要配合规则中的 no-resolve 标志，让代理流量直接交由节点远端解析。',
    },
    {
      q: '为什么把 dns-server 全改成海外公共 DNS 后国内淘宝微信反而变慢了？',
      a: '因为海外公共 DNS 看不到你真实的国内运营商出口信息，往往无法为你返回离你最近的省市 CDN 节点地址，而是给出绕远甚至跨网的服务器 IP，从而大幅拖慢图片加载和短视频起播。日常配置仍应确保直连域名使用国内可信或系统 DNS 解析。',
    },
    {
      q: 'iOS 已经开了系统级的描述文件加密 DNS，再开小火箭会有冲突吗？',
      a: '两层同时叠加上游加密解析往往会增加排障难度，某些情况下甚至会导致公司内网域名解析失败或特定网站超时。建议在使用 Shadowrocket 接管网络时，尽量把 DNS 策略统一交给客户端配置文件管理，避免系统层描述文件与隧道规则各走各的。',
    },
    {
      q: '关闭 IPv6 选项会影响我的手机正常接收 5G 信号或接打电话吗？',
      a: '完全不会。配置文件里的 ipv6 开关仅控制 Shadowrocket 虚拟网卡隧道内部如何处理 IPv6 流量，不会更改你的手机基带设置、蜂窝通话或 VoLTE 功能。若你所使用的代理节点仅支持 IPv4 出口，关闭隧道 IPv6 反而常常能让网页握手更加利落稳定。',
    },
  ],
  relatedLinks: [
    { label: '上一篇：规则配置与分流', path: '/clients/shadowrocket/rules-and-split-routing/' },
    { label: '下一篇：配置文件管理', path: '/clients/shadowrocket/config-file-management/' },
    { label: '故障排查：连接失败与解决', path: '/clients/shadowrocket/connection-failure-fixes/' },
    { label: '返回 Shadowrocket 详情页', path: '/clients/shadowrocket/' },
    { label: '对比备选：Surge', path: '/clients/surge/' },
  ],
};
