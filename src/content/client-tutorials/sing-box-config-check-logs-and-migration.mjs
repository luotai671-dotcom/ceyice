export default {
  code: 'CY-CT-SBX5',
  clientId: 'sing-box',
  seriesOrder: 5,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/sing-box/',
  activeNavPath: '/clients/',
  url: '/clients/sing-box/config-check-logs-and-migration/',
  category: 'sing-box',
  badge: '排障迁移',
  verifiedAt: '2026-12-26',
  title: 'sing-box 配置校验、日志判读与大版本迁移指南：安全升级不踩坑',
  seoTitle: 'sing-box 日志排查与 1.12 版本迁移教程｜机场测一测',
  metaDescription: '掌握 sing-box check/format 校验流程、journalctl 日志判读、Clash API 安全本地调试，以及 1.8 至 1.12+ 废弃字段迁移对照。',
  summary: '长期维护 sing-box 最常遭遇的窘境，不是某条线路短暂波动，而是核心例行升级之后原本好端端的配置文件突然报废拒绝启动。本文沉淀了一套可复制的“预检、对比、原子替换、快速回滚”运维流程，手把手教你读懂日志信号、安全开启本地控制接口，并完整对照 1.8 至 1.12+ 阶段的三大核心语法迁移要点。',
  geoSnapshot: {
    whatIsIt: '面向 sing-box 日常运维的静态校验、日志故障树与大版本配置迁移标准指南。',
    publicFacts: 'sing-box 内置 version、format、check 等诊断子命令；版本演进历程中陆续淘汰 GeoIP/Geosite（1.8 弃用、1.12 移除）、内联入站嗅探与特殊出站（1.11 转向 Rule Actions、1.13 移除旧特殊出站）以及旧版 address 型 DNS 服务器（1.12 弃用、1.14 移除）。',
    checkFocus: '重点关注升级前备份旧二进制与配置、用新核心提前执行 check 捕捉 WARN/FATAL 弃用信息，以及确保 experimental.clash_api 仅监听回环地址并启用强随机 secret。',
    basis: '依据 sing-box 官方 Migration 文档、CLI 工具规范及 Linux 服务安全运维实践整理。',
    unknowns: '后续大版本仍可能新增结构重构或废弃更多历史字段，每次跨小版本或大版本升级前请先查阅官方 Release Notes（核验日期 2026-12-26）。'
  },
  sections: [
    {
      id: 'sbx5-prep',
      heading: '使用前准备：建立备份快照与只读核查习惯',
      paragraphs: [
        '和其他偏向保守兼容的代理核心不同，sing-box 的设计哲学非常明确：宁可明确提示弃用并在一两个版本周期后彻底移除旧包袱，也不愿长期背负两套互相冲突的历史语法。正因如此，把“直接覆盖升级二进制再重启”当成习惯几乎必然会在某次大更新时导致断网。',
        '在执行任何排障或升级操作之前，先做好两项准备：第一，复制当前正在正常运行的 config.json 并加上日期后缀（如 config.json.bak-20261226），同时保留一份上一版本的二进制执行文件以便秒级回退；第二，把官方文档站的 Migration 页面加入书签，遇到不认识的 WARN 提示时直接按关键词对照，而非盲目搜索过时的论坛碎片。'
      ],
      list: [
        '在独立临时路径测试新版本二进制（例如 ./sing-box-new check -c config.json），切忌直接覆盖线上程序。',
        '核对远程机场订阅是否已推出兼容目标大版本的新模板，或准备好手动重构局部字段。',
        '确保命令行环境下拥有查看 systemd 日志（journalctl）或图形端日志导出面板的访问条件。'
      ]
    },
    {
      id: 'sbx5-env',
      heading: '适用环境：三大核心演进阶段迁移对照表',
      paragraphs: [
        '目前在网络上流传的老教程大多停留在 1.8 至 1.10 阶段。如果你手头的配置模板包含其中某些旧写法，在新版核心里不是触发警告就是直接拒绝启动。对照下表，可以快速识别自己手里的配置究竟停留在哪一个语法世代。'
      ],
      table: {
        caption: 'sing-box 历史遗留写法向现代规范迁移对照',
        headers: ['迁移维度', '旧版遗留写法（已弃用/移除）', '现代规范替代写法', '关键变化阶段'],
        rows: [
          ['地理规则数据', 'geoip:cn / geosite:cn 数据库', 'rule_set 引用编译态 .srs 二进制', '1.8 弃用，1.12 移除'],
          ['流量嗅探', '入站内写 sniff 与 sniff_override_destination', 'route.rules 顶部写 action 为 sniff', '1.11 引入 Rule Actions'],
          ['DNS 劫持与阻断', '特殊出站 type 为 dns 或 block', '规则写 action 为 hijack-dns 或 reject', '1.11 引入，1.13 移除旧特殊出站'],
          ['DNS 服务器定义', 'address 写协议头配 address_resolver', '显式 type、server、server_port 配 domain_resolver', '1.12 弃用，1.14 移除'],
          ['出站域名解析', '依赖旧式全局或入站 domain_strategy', 'route 中明确配置 default_domain_resolver', '1.12 标准化引导链']
        ]
      }
    },
    {
      id: 'sbx5-steps',
      heading: '详细操作步骤：四步完成无痛排障与版本迁移',
      paragraphs: [
        '无论是排查突发断流，还是准备把运行了半年的服务器平滑升上新大版本，都可以套用下面这套标准化四步流程。'
      ],
      subsections: [
        {
          id: 'sbx5-precheck',
          heading: '第一步：用内置命令行工具执行分层静态检查',
          paragraphs: [
            '先运行 sing-box version 查看当前核心版本号与构建 tag（例如是否包含 with_gvisor、with_clash_api 或 with_utls 等编译选项，缺失特定 tag 会导致对应模块无法启动）。随后对目标配置运行 check 子命令，仔细阅读所有标有 WARN、ERROR 或 FATAL 的输出行——哪怕当前仍能启动，WARN 往往就是下一个大版本直接报错的提前预警。'
          ]
        },
        {
          id: 'sbx5-refactor',
          heading: '第二步：逐项清理废弃语法并重写旧式 DNS 块',
          paragraphs: [
            '遇到 deprecated 相关提示时，按从外到内的顺序修正：先把 geoip 与 geosite 替换成已校验的 SRS rule_set；接着把入站里的 sniff 和指向 dns/block 特殊出站的规则移入 route.rules 改为显式 action；最后重构 dns.servers，把扁平的 address 字符串拆分成清晰的 type（如 https、tls、udp、local）和 server，并为域名型服务器补上 domain_resolver。'
          ]
        },
        {
          id: 'sbx5-logs-api',
          heading: '第三步：结合日志级别与受控本地 Clash API 定位运行态故障',
          paragraphs: [
            '语法过检后若仍无法加载页面，把 log.level 临时调整为 info 或 debug，Linux 守护服务配合 journalctl -u sing-box -f 实时跟踪请求流，移动端则打开客户端内置日志页复现一次失败访问。关注报错关键词属于 DNS 解析超时、TLS 证书/Reality 验证失败，还是规则误命中 direct。如需查看可视化连接表格和策略组测速状态，可临时开启仅绑定 127.0.0.1 且带强 random secret 的 experimental.clash_api 接口。'
          ]
        },
        {
          id: 'sbx5-atomic-upgrade',
          heading: '第四步：原子替换与秒级回滚验证',
          paragraphs: [
            '新配置与新二进制均通过 check 校验后，在测试目录或低峰时段执行切换：先备份旧文件，再把新二进制与新配置通过原子移动替换到位，重启服务并立刻用 curl 或实际业务站点验证国内直连、海外代理与 DNS 解析三项结果。若出现异常，立即恢复备份的旧二进制与旧配置并重启，将排查留到离线环境中从容完成。'
          ]
        }
      ]
    },
    {
      id: 'sbx5-example',
      heading: '实际操作示例：遗留 DNS/嗅探写法重构与安全升级脚本',
      paragraphs: [
        '以下示例先展示一段新旧 DNS 配置的直观差异对照，再附带一段用于 Linux 升级前的安全预检命令序列，提醒如何在不覆盖线上服务的前提下提前暴露弃用风险。'
      ],
      codeBlock: `# --- 配置重构对照：旧版 legacy DNS（勿再用于新版生产）---
# {
#   "tag": "remote-dns",
#   "address": "https://dns.google/dns-query",
#   "address_resolver": "local-dns",
#   "detour": "proxy-select"
# }

# --- 现代规范写法（1.12+ 结构化 DNS 服务器）---
# {
#   "tag": "remote-dns",
#   "type": "https",
#   "server": "dns.google",
#   "domain_resolver": "local-dns",
#   "detour": "proxy-select"
# }

# --- 安全预检与原子升级命令序列（Linux 示例）---
cp /etc/sing-box/config.json /etc/sing-box/config.json.bak
/tmp/sing-box-new version
/tmp/sing-box-new check -c /etc/sing-box/config.json.new

# 仅在上面 check 返回 0 且无致命警告后再替换并重启
sudo install -m 0755 /tmp/sing-box-new /usr/local/bin/sing-box
sudo install -m 0640 -g sing-box /etc/sing-box/config.json.new /etc/sing-box/config.json
sudo systemctl restart sing-box
journalctl -u sing-box -n 40 --no-pager`
    },
    {
      id: 'sbx5-config-notes',
      heading: '配置说明：读懂常见运行日志与 Clash API 配置边界',
      paragraphs: [
        '看日志时抓住“请求起点、DNS 去向、命中规则、出站握手”四段信息就足够诊断八成故障。例如日志出现 router: found process 或 match rule 后直接路由到了 direct，说明规则表顺序需要调整；如果出现 dial tcp ... i/o timeout，多半是远端节点本身端口不通、本地宽带阻断或系统防火墙拦截了出站包；若是 x509 或 tls handshake failure，则应立刻核对本机 NTP 时间、SNI 参数与 Reality 公钥是否失效。',
        '针对使用 experimental.clash_api 的桌面或无头服务器用户，务必记住两个约束：第一，external_controller 应固定写成 127.0.0.1:9090 这类回环地址，绝对不要盲目放开到 0.0.0.0；第二，secret 字段填入长度足够的高熵随机字符串，日常如需要从笔记本远程查看机房服务器的节点状态，通过 SSH 本地端口转发（ssh -L 9090:127.0.0.1:9090 user@host）访问既安全又零公网暴露。'
      ],
      list: [
        '调试结束切记把 log.level 从 debug 调回 info 或 warn，防止高流量场景下日志文件迅速撑满磁盘。',
        '如果配置中存在未使用的可选模块（例如暂不开启 Clash API），可整段移除或将监听关掉，减少攻击面。',
        '每次改动后先运行 sing-box format -c config.json 核查差异，搭配 diff 或 git 私有仓库轻松追踪变化。'
      ]
    },
    {
      id: 'sbx5-troubleshoot',
      heading: '常见故障解决：迁移期最具代表性的报错清单',
      paragraphs: [
        '下面汇集了跨大版本升级后最高频出现的几类报错特征与直接修复方向，方便按图索骥。'
      ],
      list: [
        'legacy DNS servers is deprecated / removed：立即按对照表把 dns.servers 内旧式 address 字段迁移为显式 type、server 与 server_port，并补充 domain_resolver。',
        'special outbound type block/dns is removed：删除 outbounds 中对应的空壳特殊出站，把引用它的 route.rules 条目改为 action 为 reject 或 hijack-dns。',
        'geoip database not found 或 unknown field geoip：改用编译态二进制 rule_set 替代，同时留意配合 experimental.cache_file 减少冷启动耗时。',
        'unknown feature or tag not included in build：运行 sing-box version 检查 Tags 列表，说明你下载了精简编译版或发行版裁剪包，改用官方完整 Release 包即可。',
        '端口已被占用导致 bind address already in use：执行 ss -lntp 查找残留进程或冲突工具，确认是否误留了另一个未退出的客户端正在监听同一端口。'
      ]
    },
    {
      id: 'sbx5-security',
      heading: '安全注意事项：日志脱敏与防泄密运维底线',
      paragraphs: [
        '当你在调试阶段把日志级别调至 debug 后，日志文件中不仅可能记录你的本地访问域名列表，有时还会带出节点服务器真实地址、握手细节乃至控制端口信息。向技术社区提交 Issue 或向客服反馈问题时，必须先做脱敏处理——删减无关的浏览记录，替换 IP、域名、UUID、secret 与个人订阅链接。',
        '同时谨防另一种隐蔽风险：为了图省事，某些自动化脚本会跳过证书校验或直接从不明网盘拉取所谓“预改好的一键兼容旧配置包”。这种来路不明的二进制或配置极可能植入恶意分流规则或木马后门。始终坚持从 SagerNet 官方渠道获取核心，并自己掌控从备份到校验的每一个环节。'
      ]
    },
    {
      id: 'sbx5-summary',
      heading: '总结',
      paragraphs: [
        '把 sing-box 用稳用久的核心秘诀，是尊重它清晰严谨的工程规范：升级前绝不跳过版本说明与静态预检，排错时依靠分级日志与受控回环接口说话，重构配置时顺着 SRS 规则集、显式 Rule Actions 与类型化 DNS 三条演进主线推进。养成备份、check、原子切换与快速回滚的习惯后，无论未来版本如何精进演进，你的代理环境都能保持从容有序。'
      ]
    }
  ],
  faq: [
    {
      q: 'sing-box check 通过了但提示 WARN 弃用警告，还能暂时继续用吗？',
      a: '通常在当前版本内仍可正常运行，但这些 WARN 正是官方发出的迁移倒计时信号。一旦未来你更新到移除了该旧字段的大版本，同一份配置就会从警告直接变成启动失败。建议趁目前业务未中断，安排空闲时间对照官方 Migration 文档逐步完成重构。'
    },
    {
      q: '怎么在命令行安全地查看当前所有实时连接而不把 Clash API 暴露到外网？',
      a: '建议把 experimental.clash_api.external_controller 严格绑定到 127.0.0.1:9090 这类本地回环地址，并配合长度充足的随机 secret 密钥做接口鉴权。如果 sing-box 运行在远端 Linux 服务器上，只需在自己电脑执行 SSH 端口转发将远端 9090 安全映射到本机回环地址，随后即可通过浏览器或 curl 携带 Bearer 令牌放心查询实时连接与切换节点，彻底避免管理端口裸露公网。'
    },
    {
      q: '我同时维护旧电脑和新手机，能用同一份 1.12+ 配置在旧核心上跑吗？',
      a: '通常不能向下兼容。新版本引入的结构化 DNS server 对象（type 与 server 分离）和部分规则动作字段在老版本核心中会被视为未知字段或非法类型导致启动失败。跨设备共用同一套配置时，应尽量让所有终端上的 sing-box 核心保持在同一大版本代际。'
    },
    {
      q: 'systemd 服务因为配置错误重启太多次导致进入 failed 状态怎么恢复？',
      a: '先定位并修正 config.json 中的语法或字段错误，务必在终端运行 sing-box check -c 确认返回零错误且无致命弃用提示；随后执行 systemctl reset-failed sing-box 清除先前累计的失败锁定状态，再运行 systemctl start sing-box 重新拉起守护进程。最后用 systemctl status 与 journalctl 持续观察十余秒，核对监听端口和握手日志是否已经恢复稳定。'
    }
  ],
  relatedLinks: [
    { label: 'sing-box 客户端总览', path: '/clients/sing-box/' },
    { label: '多平台 GUI 与 CLI 部署指南', path: '/clients/sing-box/multi-platform-gui-and-cli-setup/' },
    { label: 'JSON 配置与 VLESS Reality 实战', path: '/clients/sing-box/json-config-and-vless-reality/' },
    { label: 'SRS 二进制规则集与 DNS 分流', path: '/clients/sing-box/rule-set-srs-and-dns-routing/' },
    { label: 'TUN 虚拟网卡、systemd 与 Apple 扩展', path: '/clients/sing-box/tun-systemd-and-apple-extension/' }
  ]
};
