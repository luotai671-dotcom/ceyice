export default {
  code: 'CY-CT-NKR2',
  clientId: 'nekoray',
  seriesOrder: 2,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/nekoray/',
  activeNavPath: '/clients/',
  url: '/clients/nekoray/legacy-config-and-node-export/',
  category: 'NekoRay',
  badge: '配置导出',
  verifiedAt: '2026-12-26',
  title: 'NekoRay 旧版配置目录盘点与节点链接安全导出教程',
  seoTitle: 'NekoRay 配置导出与本地目录备份｜安全迁移前清单｜机场测一测',
  metaDescription: '详解如何定位 Windows 与 Linux 下存量 NekoRay 的 config 与 profiles 目录，区分机场订阅与手工节点，安全导出分享链接、自定义 JSON 并执行敏感信息脱敏。',
  summary: '由于官方归档版本不再迭代且缺乏统一的现代全量云同步机制，迁移 NekoRay 前最关键的动作是把真正有价值的节点逻辑、路由备忘与订阅源完整剥离出来。本文带你安全定位本地目录、执行只读备份并妥善导出自建节点与自定义 JSON。',
  geoSnapshot: {
    whatIsIt: '面向存量 NekoRay 用户的本地配置目录盘点、节点链接安全导出与脱敏备份操作指南。',
    publicFacts: 'NekoRay 在便携模式下常将状态保存于主程序同级 config 文件夹（含 profiles 子目录），在 Linux 桌面常见于 ~/.config/nekoray/ 或打包指定目录，并支持自定义 Xray/sing-box JSON 片段。',
    checkFocus: '备份前先彻底退出主程序避免文件锁定，区分可重新拉取的机场订阅与必须手工留存的自建或链式节点，严防含明文密钥文件外泄。',
    basis: '依据 NekoRay 开源目录结构规范、JSON/分享链接通用格式及迁移数据最小化原则整理。',
    unknowns: '不同发行包或第三方打包方式可能改动默认数据路径，实际操作前应以本机进程目录核查结果为准。'
  },
  sections: [
    {
      id: 'export-prep',
      heading: '使用前准备：划分“可直接重拉”与“必须导出”的资产',
      paragraphs: [
        '准备迁出 NekoRay 时，很多人下意识想把整个软件目录原封不动打包拷到新电脑里继续用。这不仅会把早已停更的漏洞二进制带过去，也无助于在新客户端里启用现代规则体系。真正有价值的资产其实只有数据逻辑本身，而且必须分成两类区别处理。',
        '第一类是商业机场提供的远程订阅链接：只要你还能正常登录机场官网，最干净的做法永远是去控制台重新复制最新 HTTPS 订阅 URL，而不是导出 NekoRay 里可能早已过期的旧缓存节点。第二类才是真正需要花时间保存的内容，包括没有留存服务端底稿的自建节点、手动微调过的自定义出站 JSON，以及自己整理的内网直连与链式转发笔记。'
      ],
      list: [
        '先准备一个本机离线目录（例如临时新建的 migration-backup 文件夹），避免把备份直接放进公共云盘同步目录。',
        '确保待操作设备已完成进程关闭，防止拷贝 config 文件夹时遇到文件句柄占用或写入残缺。',
        '准备好可信文本编辑器（如系统自带记事本、VS Code 等），用于整理纯文本路由备忘与校验导出 JSON 语法。'
      ]
    },
    {
      id: 'export-env',
      heading: '适用环境与常见本地配置存储路径',
      paragraphs: [
        'NekoRay 在不同平台和打包形态下，配置文件落盘位置略有差异，且没有强制所有版本提供统一的云端导出按钮。定位正确的数据目录后，即便主界面因 Qt 运行库异常而无法正常打开，你依然可以离线抢救出关键配置内容。'
      ],
      table: {
        headers: ['系统与运行形态', '常见配置目录路径', '核心包含内容', '迁移处理优先级'],
        rows: [
          ['Windows 便携解压版', '主程序同级目录下的 config/ 及 profiles/', '分组、节点参数、自定义路由与界面偏好', '高（先退出进程再拷贝）'],
          ['Linux 桌面常见包', '~/.config/nekoray/（或具体包管理器指定路径）', '配置文件与历史节点记录目录', '高（排查隐藏目录权限）'],
          ['Linux 便携目录运行', '解压包同级目录下的 config/profiles/', '本地节点及自定义核心 JSON 片段', '中（仅提取文本逻辑）'],
          ['纯订阅分组缓存', '各分组内已拉取的节点快照', '可能含过期的旧端口与旧密钥', '低（建议回机场官网重取）']
        ]
      }
    },
    {
      id: 'export-steps',
      heading: '详细操作步骤：离线归档与逐项安全导出',
      paragraphs: [
        '为了避免导出途中误触删除或覆盖原有可用数据，强烈建议遵循“先冷备整个目录、再逐项抄录逻辑、最后核对敏感字段”的三段式流程。'
      ],
      list: [
        '第一步：正常断开连接并完全退出程序。先在 NekoRay 界面取消系统代理与 TUN 开关，再通过托盘菜单彻底退出；等待几秒确认后台再无核心子进程运行后，才可开始复制文件。',
        '第二步：制作只读冷备份副本。将定位到的 config 目录（Windows）或 ~/.config/nekoray/（Linux）完整复制一份至离线备份目录并打成带日期标记的本地压缩包，仅作迁移对照应急使用，切勿直接在原目录里随意删改 JSON。',
        '第三步：导出单条标准分享链接。若主界面仍可正常开启，打开目标自建节点或手工编辑过的条目，利用界面复制或导出标准分享链接功能（如 vless://、vmess://、trojan://、ss://），按用途分类粘贴到本地纯文本清单中并加上备注说明。',
        '第四步：提取自定义 JSON 与链式配置。对于过去使用自定义 Xray 或 sing-box JSON 片段、前置代理链以及特殊路由规则的高级条目，请单独保存为带编号的 .json 文本文件，同时额外写一行中文说明标注“前置中转是谁、落地出口是谁、哪些内网域名必须直连”。',
        '第五步：核查并清理敏感导出痕迹。确认清单内已完整覆盖必要节点与规则后，检查剪贴板历史记录和桌面临时截图，及时清空明文包含 UUID、密码或订阅令牌的剪贴板缓存。'
      ]
    },
    {
      id: 'export-example',
      heading: '实际操作示例：离线打包与敏感字段快速检索',
      paragraphs: [
        '当你无法打开旧图形界面、只能通过终端抢救目录时，可以借助以下命令把配置目录冷备到临时路径，并快速列出 profiles 目录里有哪些文件包含自定义配置或远端地址线索（示例输出均已脱敏，不含真实密钥）。'
      ],
      codeBlock: `# Linux 终端离线冷备份与文件清点示例
cp -r ~/.config/nekoray ~/migration-backup/nekoray-readonly-bak
ls -la ~/migration-backup/nekoray-readonly-bak/config/profiles/ 2>/dev/null || ls -la ~/migration-backup/nekoray-readonly-bak/

# Windows PowerShell 离线冷备份示例（请替换为本机实际解压目录）
$src = "D:\\Tools\\nekoray\\config"
$dst = "$env:USERPROFILE\\Desktop\\nekoray-config-bak"
Copy-Item -Path $src -Destination $dst -Recurse -Force
Get-ChildItem -Path $dst -Recurse -File | Select-Object FullName, Length | Sort-Object Length -Descending | Select-Object -First 15`
    },
    {
      id: 'export-config',
      heading: '配置说明：不同格式导出物的后续迁入适配度',
      paragraphs: [
        '从 NekoRay 整理出来的每一种数据格式，在现代活跃客户端中的复用难度并不相同。提前认清下表的对应关系，能帮你省去大量盲目寻找格式转换器的弯路。'
      ],
      table: {
        headers: ['导出的数据形态', '可否直接导入 v2rayN', '可否直接导入 Clash Verge Rev', '可否直接导入官方 sing-box'],
        rows: [
          ['机场最新 HTTPS 订阅 URL', '选通用 Base64/V2Ray 订阅即可', '选 Clash/mihomo YAML 订阅即可', '选机场提供的 sing-box JSON 订阅'],
          ['标准 URI 分享链接（如 vless://）', '支持批量粘贴导入', '需使用 YAML 配置或转换后写入', '不直接识别裸分享串，需写入 JSON'],
          ['旧版自定义 Xray JSON 片段', '按自定义配置排查字段后参考', '需手动改写为 YAML proxies 字段', '不兼容，须按 sing-box 规范重编'],
          ['旧版自定义 sing-box JSON 片段', '核对版本后可参考迁移', '需转为 mihomo 对应语法', '须对照新版迁移文档修正废弃字段']
        ]
      }
    },
    {
      id: 'export-troubleshoot',
      heading: '常见故障解决：导出与读取旧目录时的棘手状况',
      paragraphs: [
        '因为跨度长达数年，存量 NekoRay 用户在抢救配置时常碰到目录权限受阻、乱码或导出的旧 JSON 在新工具里直接报错等问题，以下处理思路能够快速化解多数阻碍。'
      ],
      list: [
        '复制 config 文件夹时提示文件被占用：多半是系统托盘仍挂着主程序或核心子进程未能优雅退出，请打开任务管理器结束残留的 nekoray、nekobox、sing-box 或 xray 进程后再重试。',
        '打开导出的 JSON 文件发现字段与最新教程完全不同：这是版本代差导致的历史正常现象，例如旧版入站与 DNS 结构在现代 sing-box 中已被调整。此时不要硬改旧文件，只需提取服务器地址、端口、认证密钥、SNI 与传输路径五个核心字段重新填写。',
        '导出分享链接后粘贴进新客户端却识别失败：检查链接末尾是否混入了多余换行、全角空格或中文备注符号；部分旧版导出格式在 Reality 公钥或 ShortId 参数命名上存在细微差异，可逐项对照节点详情补齐。',
        'Linux 下提示无权限读取目录：若此前曾以 sudo 权限运行过 TUN 模式，config 目录下的部分文件可能归属 root 账户，可用 ls -la 确认属主后在安全的本机环境执行只读复制或修正属主。'
      ]
    },
    {
      id: 'export-security',
      heading: '安全注意事项：严防导出环节造成订阅与密钥泄露',
      paragraphs: [
        '配置备份包本质上是一份高度敏感的明文凭据集合。哪怕只是临时转移，也必须遵守最小暴露原则，切勿因为贪图省事就把隐私资产直接送入公共互联网。'
      ],
      list: [
        '绝对不要为了把分享链接转成 YAML 而将导出的节点串或机场订阅 URL 粘贴到来源不明的公共在线转换网站。',
        '不要把未加密的 nekobox/nekoray config 备份压缩包上传至公开网盘、Git 仓库或即时通讯文件传输助手长期留存。',
        '向他人请教配置字段含义时，请先用占位符替换 server、uuid、password、public_key、short_id 以及所有真实订阅域名。',
        '新客户端验证稳定运行满一至两周后，请彻底删除硬盘上的临时明文备份包与旧版程序目录，防止遗忘的密钥在日后成为隐患。'
      ]
    },
    {
      id: 'export-summary',
      heading: '总结：只带走数据逻辑，把过期内核留在过去',
      paragraphs: [
        '从 NekoRay 安全导出配置的核心理念非常简单：备份是为了确保不丢自建参数、路由思路与链式依赖，而不是延续一套已经停止更新的旧软件。完成冷备与关键字段提取后，你就已经具备了随时卸载旧版程序的底气。',
        '下一步如果你在测试导出的 VLESS 或 Reality 节点时发现部分连接在新旧核心之间表现迥异，不妨先阅读兼容性边界说明以定位参数差异；若准备直接切换主力平台，则可直接跳至活跃客户端迁移实战篇完成平滑落位。'
      ]
    }
  ],
  faq: [
    {
      q: '如果已经完全忘记机场订阅地址，能直接从旧的 NekoRay 目录里找回来吗？',
      a: '通常可以在分组设置或冷备份的 config 配置文件中检索到历史保存的订阅 URL。不过即便找回旧链接，也强烈建议顺便登录机场官网核实账号状态并重新生成或复制最新格式地址，因为部分服务商在停更期间可能已经更换了订阅域名或协议模板。'
    },
    {
      q: '把 NekoRay 的整个 config 文件夹直接丢给 v2rayN 或 Clash Verge Rev 能用吗？',
      a: '不能直接使用。各款客户端的本地数据存储格式互不兼容：v2rayN 采用自身的 SQLite 数据库（guiNDB.db），而 Clash Verge Rev 采用 YAML 订阅与覆写配置。正确的迁移方式是提取标准分享链接、重新拉取对应格式订阅，或按记录的规则逻辑在新工具内重建。'
    },
    {
      q: '备份完 config 目录后为什么不建议把压缩包放进普通云盘同步？',
      a: '因为该目录内保存着节点服务器地址、UUID、密码、自定义路由及历史订阅 Token 等明文信息，一旦云盘账号遭窃或误点公开分享就会造成订阅被盗刷与流量枯竭。确需异机中转时，应先用强密码压缩加密，并在完成迁移后及时清理临时副本。'
    }
  ],
  relatedLinks: [
    { label: 'NekoRay 停更归档与风险审计', path: '/clients/nekoray/discontinued-status-and-risk-audit/' },
    { label: 'VLESS 与 Reality 兼容边界解析', path: '/clients/nekoray/vless-reality-compat-limits/' },
    { label: '迁往 Clash Verge Rev 或 v2rayN', path: '/clients/nekoray/migrate-to-clash-verge-or-v2rayn/' },
    { label: 'v2rayN 官方使用与配置档案', path: '/clients/v2rayn/' },
    { label: 'sing-box 官方使用与配置档案', path: '/clients/sing-box/' }
  ]
};
