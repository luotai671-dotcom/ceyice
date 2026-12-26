export default {
  code: 'CY-CT-SBX2',
  clientId: 'sing-box',
  seriesOrder: 2,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/sing-box/',
  activeNavPath: '/clients/',
  url: '/clients/sing-box/json-config-and-vless-reality/',
  category: 'sing-box',
  badge: '配置实战',
  verifiedAt: '2026-12-26',
  title: 'sing-box JSON 配置结构精讲：编写现代 VLESS Reality 出站与策略组骨架',
  seoTitle: 'sing-box JSON 配置与 VLESS Reality 写法教程｜机场测一测',
  metaDescription: '逐段拆解 sing-box 强类型 JSON 顶层模块、VLESS 与 Reality 出站参数、selector/urltest 策略组及 detour 链式拓扑，附可校验示例。',
  summary: '离开黑盒转换器后，读懂并亲手修改一份 sing-box 配置文件，是排查连接异常与定制私有拓扑的关键能力。本文避开过时废弃语法，聚焦现代 sing-box JSON 的六大顶层模块，细致讲清 VLESS Reality 客户端字段层级、uTLS 指纹、自动测速组容差以及链式代理 detour 的编排方法，并给出一套可直接执行静态检查的完整示例骨架。',
  geoSnapshot: {
    whatIsIt: '面向进阶用户的 sing-box 强类型 JSON 配置架构详解，涵盖 VLESS Reality 客户端节点参数与策略组编排方法。',
    publicFacts: 'sing-box 使用声明式 JSON 描述 log、dns、inbounds、outbounds、route 与 experimental 模块；内置 selector、urltest 复合出站及 detour 链式转发字段；支持 sing-box generate reality-keypair 等辅助工具命令。',
    checkFocus: '核对 JSON 严格语法（无尾随逗号与注释）、VLESS flow 与 tls.reality 子对象层级、public_key 与 short_id 长度匹配以及 route.final 兜底标签有效性。',
    basis: '依据 sing-box 官方配置规范与现代 1.12+ 语法标准撰写，示例中所有地址与密钥均采用占位符。',
    unknowns: '不同机场或服务端下发的传输层细节（如是否启用 XTLS Vision flow、具体 SNI 目标域名）可能各异，录入时请以实际连接参数为准（核验日期 2026-12-26）。'
  },
  sections: [
    {
      id: 'sbx2-prep',
      heading: '使用前准备：工具与参数清单确认',
      paragraphs: [
        '手写或审计 sing-box 配置时，最忌讳在系统自带记事本里直接拼凑字符串——少一个引号或末尾多一个逗号，整份文件就会校验失败。开始编写之前，请先准备一款支持 JSON 语法高亮与括号匹配的编辑器（如 VS Code 或其他代码编辑器），同时把本地 sing-box 命令行程序加入终端环境变量，以便随时运行 check 与 format 命令。',
        '若打算把某个现有的 VLESS Reality 节点转写成 sing-box 出站对象，需提前从服务商后台或自己的安全笔记中整理出五项核心参数：服务器地址或域名、目标端口、用户 UUID、伪装目标域名（server_name / SNI）、Reality 公钥（public_key）以及短标识（short_id）。如果该节点使用 TCP 搭配 XTLS Vision 流控，还需要确认 flow 字段是否标明为 xtls-rprx-vision。'
      ],
      list: [
        '确保本地 sing-box 核心版本处于较新分支，避免因旧核心不识别新版字段而误报错误。',
        '准备一份独立的测试配置目录，避免直接在正在承担日常上网的生产 config.json 上原地试错。',
        '严格遵守标准 JSON 语法：不支持 // 注释、不支持单引号、数组与对象末尾禁止出现多余逗号。'
      ]
    },
    {
      id: 'sbx2-env',
      heading: '适用环境：强类型六大顶层模块职责边界',
      paragraphs: [
        '理解顶层模块的分工，就能快速定位任意一项功能应该往哪里写。sing-box 不把端口监听、节点定义和域名策略揉成一团，而是把它们清晰切分为六个彼此通过 tag 标签引用的区块。任何一个出站或 DNS 标签拼写不一致，静态检查器都会在启动前直接拦截。'
      ],
      table: {
        caption: 'sing-box 现代 JSON 配置核心顶层模块说明',
        headers: ['顶层模块', '核心职责', '常见关键字段'],
        rows: [
          ['log', '控制日志输出级别、时间戳与文件路径', 'disabled、level、output、timestamp'],
          ['dns', '定义类型化解析服务器与分流规则', 'servers、rules、final、strategy'],
          ['inbounds', '声明本地或网关流量入口监听方式', 'type（mixed / tun）、tag、listen、listen_port'],
          ['outbounds', '定义直连、代理节点与策略组出口', 'type、tag、outbounds、detour、tls'],
          ['route', '编排流量嗅探、DNS 劫持与路由匹配', 'rules、rule_set、final、default_domain_resolver'],
          ['experimental', '提供规则缓存持久化与本地调试接口', 'cache_file、clash_api']
        ]
      }
    },
    {
      id: 'sbx2-steps',
      heading: '详细操作步骤：从零拼装出站节点与策略组',
      paragraphs: [
        '编写完整配置的最佳节奏是由内向外逐层推进：先打通最简洁的日志与入站入口，再录入单条节点并核对 TLS 与 Reality 参数，接着包裹策略组，最后补齐最小路由兜底规则。'
      ],
      subsections: [
        {
          id: 'sbx2-inbounds',
          heading: '第一步：定义清晰的 mixed 本地入站与日志级别',
          paragraphs: [
            '调试单节点阶段建议优先采用 mixed 入站而非立刻开启全局 TUN，因为前者可以同时接收 HTTP 和 SOCKS5 请求，而且不会改写宿主机的系统路由表，即便配置出错也不会把本机网络切断。listen 字段务必限定为 127.0.0.1 回环地址，搭配一个未与其他程序冲突的端口（例如 2080）；log.level 在排错期可设为 info，日常稳定后再调整为 warn 减少磁盘写入。'
          ]
        },
        {
          id: 'sbx2-vless-reality',
          heading: '第二步：按强类型层级填写入站之外的 VLESS Reality 出站',
          paragraphs: [
            'sing-box 与其他工具在 Reality 字段位置上的差异是新手最常踩坑之处。正确写法中，protocol 类参数（uuid、flow、packet_encoding）位于出站对象顶层；而 tls 是一个独立嵌套子对象，其下包含 enabled、server_name，再内嵌 utls 对象（指定 fingerprint 如 chrome）与 reality 对象（放入 enabled、public_key 与 short_id）。若服务端使用自定义密钥对，亦可通过 sing-box generate reality-keypair 命令生成核对。'
          ]
        },
        {
          id: 'sbx2-groups-detour',
          heading: '第三步：编排 selector、urltest 与 detour 链式代理',
          paragraphs: [
            '当节点数量增多后，不要把单个节点标签直接写死进 route.final，而应在 outbounds 中加入一个 selector 手动选择组（把常用节点和 urltest 自动测速组一并放入其数组），再让路由规则统一指向该选择组。若需要构建“先连国内/中转入口、再经由落地节点出海”的双跳链式代理，只需在落地节点的 JSON 对象内添加 detour 字段，值为前置中转节点的 tag 即可，sing-box 会自动完成嵌套隧道封装。'
          ]
        },
        {
          id: 'sbx2-format-check',
          heading: '第四步：使用内置命令格式化并验证引用闭环',
          paragraphs: [
            '保存文件后不要急于投入使用，先依次运行 sing-box format 检查缩进与结构排版，再运行 sing-box check 执行完整语义校验。校验器会逐条核对是否存在拼错的字段名、重复的 tag 标识、未定义的出站引用以及无效的密钥编码。只有控制台零报错返回时，才能视为语法合格的配置骨架。'
          ]
        }
      ]
    },
    {
      id: 'sbx2-example',
      heading: '实际操作示例：现代最小可用 VLESS Reality 骨架配置',
      paragraphs: [
        '下方是一份遵循 sing-box 1.12+ 规范的脱敏配置示例，包含本地回环 mixed 入站、结构化 DNS、一条采用占位符的 VLESS Reality 节点、urltest 自动测速组、selector 主切换组以及显式 rule action 路由骨架。将其中示例地址、UUID 与公钥替换为真实参数后即可通过静态校验测试。'
      ],
      codeBlock: `{
  "log": {
    "level": "info",
    "timestamp": true
  },
  "dns": {
    "servers": [
      {
        "tag": "local-dns",
        "type": "local"
      }
    ],
    "final": "local-dns"
  },
  "inbounds": [
    {
      "type": "mixed",
      "tag": "mixed-in",
      "listen": "127.0.0.1",
      "listen_port": 2080
    }
  ],
  "outbounds": [
    {
      "type": "selector",
      "tag": "proxy-select",
      "outbounds": ["auto-best", "node-hk-01", "direct"]
    },
    {
      "type": "urltest",
      "tag": "auto-best",
      "outbounds": ["node-hk-01"],
      "url": "https://www.gstatic.com/generate_204",
      "interval": "5m",
      "tolerance": 50
    },
    {
      "type": "vless",
      "tag": "node-hk-01",
      "server": "EXAMPLE_SERVER.example.com",
      "server_port": 443,
      "uuid": "00000000-0000-0000-0000-000000000000",
      "flow": "xtls-rprx-vision",
      "tls": {
        "enabled": true,
        "server_name": "www.example.com",
        "utls": {
          "enabled": true,
          "fingerprint": "chrome"
        },
        "reality": {
          "enabled": true,
          "public_key": "EXAMPLE_PUBLIC_KEY_BASE64URL",
          "short_id": "01234567"
        }
      }
    },
    {
      "type": "direct",
      "tag": "direct"
    }
  ],
  "route": {
    "default_domain_resolver": "local-dns",
    "rules": [
      {
        "action": "sniff"
      },
      {
        "ip_is_private": true,
        "outbound": "direct"
      }
    ],
    "final": "proxy-select"
  }
}`
    },
    {
      id: 'sbx2-config-notes',
      heading: '配置说明：易错字段细节与现代语法提示',
      paragraphs: [
        '对比早年社区流传的各类教程，现代 sing-box 在出站与路由之间划清了更严谨的界限。首先，过去用来充当黑洞或 DNS 劫持的特殊出站类型（如 block、dns）已被显式路由动作替代，阻断请求应在 route.rules 中直接声明 action 为 reject，而非再塞入一个无意义的特殊出站对象。',
        '其次，VLESS Reality 场景下必须确认 uTLS 已开启（enabled 为 true），因为 Reality 握手依赖模拟真实浏览器的 TLS ClientHello 指纹特征；同时若节点服务器地址填写的是域名而非纯 IPv4/IPv6 地址，就必须在 route 中配置 default_domain_resolver 指向一个能够直连引导解析的 DNS 服务器标签，否则核心在连接节点本身时会陷入解析失败。至于 urltest 的 tolerance 容差，建议控制在合理区间（例如 30 至 80 毫秒），防止几毫秒的正常网络波动触发出口频繁跳变导致网页登录态失效。'
      ],
      list: [
        'packet_encoding 字段按服务端兼容性设置（常见为 xudp），若遇到部分 UDP 业务异常可对照服务商参数核实。',
        '链式代理使用 detour 时，务必注意不要把 A 指向 B 又把 B 指向 A，形成闭环会导致校验报错或连接死锁。',
        'selector 对象可配合 default 字段指定首次启动时的默认出口标签，提升多节点管理确定性。'
      ]
    },
    {
      id: 'sbx2-troubleshoot',
      heading: '常见故障解决：JSON 节点配置高频报错排查',
      paragraphs: [
        '编写完成后若遇到能通过 check 却无法正常上网，或者直接被校验器退回，可按以下现象逐条核对。'
      ],
      list: [
        '报错 unknown field 或 invalid type：检查是否把其他内核的参数名（如 Clash 的 short-id 短横线写法或 Xray 的 encryption 字段）直接复制进了 sing-box，sing-box 统一使用下划线命名。',
        'TLS 握手报错 reality verification failed：重点核对 public_key 是否误填成服务端私钥、short_id 是否存在大小写或多余空格，以及 server_name 是否与服务端白名单严格一致。',
        '节点端口通畅但一发网页请求就断开：先检查 flow 字段是否多填或少填（只有 TCP 非加密传输层搭配服务端启用 Vision 时才需要 xtls-rprx-vision），其次核对本机 NTP 时间误差是否超过数分钟。',
        '启动报错 missing default_domain_resolver：说明出站 node 使用了域名地址，而新版 route 模块要求显式告知用哪个 DNS 解析出站服务器域名，补齐对应标签即可。'
      ]
    },
    {
      id: 'sbx2-security',
      heading: '安全注意事项：脱敏习惯与密钥边界保护',
      paragraphs: [
        '手写配置文件意味着你会直接接触节点的 UUID、服务器真实域名、Reality 公钥以及可能存在的 SOCKS/HTTP 入站密码。向社群论坛或他人求助排查报错时，切忌直接截图或整段粘贴原始 config.json，必须先把真实域名、端口、UUID、short_id 与鉴权信息替换为明显占位符。',
        '此外，不要把测试用的 mixed 入站监听地址随便改成 0.0.0.0。如果确有同局域网平板借用电脑代理的临时需求，不仅要确认当前处于可信家庭 Wi-Fi，还应为入站添加 users 用户名密码鉴权，并在使用结束后立刻恢复为仅监听本地回环地址，防止内网其他设备随意蹭用你的节点流量。'
      ]
    },
    {
      id: 'sbx2-summary',
      heading: '总结',
      paragraphs: [
        '掌握 sing-box JSON 配置并没有想象中晦涩，只要牢记六个顶层模块各司其职、以 tag 串联引用，并坚持“写一段、format 一次、check 一次”的工程习惯，就能稳健掌控从单节点 VLESS Reality 到多跳链式策略组的全部细节。打通基础出站骨架后，下一步即可在此基础上引入二进制 SRS 规则集与类型化加密 DNS 分流策略，实现真正精致的国内外精准分治。'
      ]
    }
  ],
  faq: [
    {
      q: 'sing-box 的 VLESS 节点必须填写 flow 为 xtls-rprx-vision 吗？',
      a: '不是必须，必须与服务端配置严格对应。当远端节点采用标准 TCP 传输并开启了 XTLS Vision 流控时，客户端才需要填写 xtls-rprx-vision；如果节点底层走的是 WebSocket、gRPC 或未开启 Vision，强行填写该字段反而会导致握手后连接立刻中断。'
    },
    {
      q: '同一个配置文件里可以把 VLESS、Hysteria2 和 Shadowsocks 放进同一个 urltest 组吗？',
      a: '完全可以。sing-box 的出站调度器对协议类型是解耦的，无论是 selector 还是 urltest，都只关心成员 tag 是否指向有效的出站对象。通过统一探测地址定期测速，就能在多协议混合节点池中自动选用当前响应更理想的线路。'
    },
    {
      q: '为什么我在 JSON 里写双斜杠注释后 sing-box check 直接报错？',
      a: '因为标准 JSON 规范本身不支持行内注释或块注释，也不容忍尾随逗号。虽然部分图形编辑器允许以 jsonc 预览模式打开，但 sing-box 解析器严格遵循标准格式。如需记录节点备注，建议把说明信息写在富有辨识度的 tag 名称中，或单独维护说明文档。'
    },
    {
      q: '如何快速核对自己写的 JSON 是否符合规范格式并自动美化缩进？',
      a: '无需借助网页 JSON 格式化站（以免节点凭据外泄），直接在本机终端运行 sing-box format -c config.json 即可在屏幕上预览标准缩进结果；确认无误后加上 -w 参数即可原地写回，随后再执行一次 sing-box check 复核语义引用是否完整。'
    }
  ],
  relatedLinks: [
    { label: 'sing-box 客户端总览', path: '/clients/sing-box/' },
    { label: '多平台 GUI 与 CLI 部署指南', path: '/clients/sing-box/multi-platform-gui-and-cli-setup/' },
    { label: 'SRS 二进制规则集与 DNS 分流', path: '/clients/sing-box/rule-set-srs-and-dns-routing/' },
    { label: '配置预检、日志排查与版本迁移', path: '/clients/sing-box/config-check-logs-and-migration/' },
    { label: '全部客户端教程中心', path: '/clients/' }
  ]
};
