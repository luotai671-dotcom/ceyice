export default {
  code: 'CY-CT-CVR8',
  clientId: 'clash-verge-rev',
  seriesOrder: 8,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/clash-verge-rev/',
  activeNavPath: '/clients/',
  url: '/clients/clash-verge-rev/upgrade-backup-and-migration/',
  category: 'Clash Verge Rev',
  badge: '升级迁移',
  verifiedAt: '2026-12-26',
  title: 'Clash Verge Rev升级、备份和配置迁移',
  seoTitle: 'Clash Verge Rev升级、备份和配置迁移｜机场测一测',
  metaDescription: '完整讲解 Clash Verge Rev 安全升级流程、核心切换（verge-mihomo 与 alpha）、本地配置目录打包备份、WebDAV 跨设备同步，以及从旧版 Clash 软件平滑迁移方案。',
  summary: '帮你建立零丢失的版本演进与多机同步习惯：拆解 Windows、macOS 与 Linux 跨平台配置目录结构、升级前 Service 服务处理、WebDAV 应用专用密码配置、从停更 Clash 软件平滑迁移要点以及跨大版本升级后的快速回滚与核验方案。',
  geoSnapshot: {
    whatIsIt: '面向 Clash Verge Rev 用户的日常升级维护、内置核心切换、本地/云端备份与跨客户端平滑迁移指南。',
    publicFacts: 'Clash Verge Rev 默认将用户数据存放在独立应用目录 io.github.clash-verge-rev.clash-verge-rev 中，内置稳定版 verge-mihomo 与测试版 verge-mihomo-alpha 内核，并支持 WebDAV 备份同步。',
    checkFocus: '升级前务必先备份配置并关闭 TUN 与系统代理、留意跨大版本覆写字段变化、配置 WebDAV 时必须使用 HTTPS 与应用专用密码，从停更软件迁移时只迁移逻辑数据不拷旧目录。',
    basis: '依据 clashverge.dev 数据目录与更新文档、WebDAV 安全实践以及桌面端跨客户端迁移经验整理。',
    unknowns: '不同第三方 WebDAV 网盘服务商对单个文件大小、请求频率与目录路径前缀存在限制，同步报错时需对照对应网盘接口文档确认。',
  },
  sections: [
    {
      id: 'mig-prep',
      heading: '使用前准备：养成升级前先留退路的好习惯',
      paragraphs: [
        '开源代理客户端为了跟进新协议、修复安全漏洞以及适配新版操作系统，版本迭代往往比较活跃。大多数常规小版本升级非常顺滑，但一旦遇到跨大版本更新（比如底层界面框架跃迁、Service 服务校验收紧或者合并覆写规则调整），贸然在赶着开会或写代码的当口直接点击覆盖升级，一旦撞上兼容问题就会手忙脚乱。',
        '因此在准备执行升级、切换内核或者更换新电脑之前，花两分钟把现有配置做一次离线备份或云端同步，就能让你随时拥有一键退回可用状态的安全垫。尤其当你自己辛辛苦苦调优过好几段扩展脚本、DNS 策略和内网直连规则时，这份备份比安装包本身珍贵得多。',
      ],
      list: [
        '准备一个只有你自己能访问的私密备份位置（加密硬盘目录、个人移动存储或支持 HTTPS 的私有 WebDAV 空间）。',
        '核对官方 GitHub Releases 页面的版本更新日志，重点扫一眼 Breaking Changes（破坏性变更）以及与 DNS、Merge、Service 相关的提示。',
        '确认手里仍保存着能够登录机场官网控制台的账号凭证，万一旧订阅地址过期或需重置，也能随时重新拿到最新链接。',
      ],
    },
    {
      id: 'mig-env',
      heading: '适用环境：两种备份通道与三类迁移来源对比',
      paragraphs: [
        '无论你是打算定期留存防灾快照、在公司台式机和家用笔记本之间保持同一套分流体验，还是打算告别早已停止维护的旧软件，先选对对应的备份与迁移策略可以大幅减少返工。',
      ],
      table: {
        headers: ['维护或迁移场景', '推荐方案', '实际需要迁移的核心内容', '必须规避的风险做法'],
        rows: [
          ['单机日常防灾备份', '打包本地配置目录关键文件', 'verge.yaml、profiles 目录及自建脚本文件', '连同旧版可执行程序、logs 和临时缓存整盘照搬'],
          ['多台电脑配置同步', '内置 WebDAV 加密通道同步', '软件偏好、订阅元信息、Merge 与 JS 扩展', '使用 HTTP 明文地址或直接填写网盘主登录密码'],
          ['从原版 Clash for Windows 迁移', '重建订阅并手工移植规则逻辑', '最新机场 YAML 订阅、自定义前置直连规则', '直接把旧版 CFW 目录覆盖塞入新目录导致报错'],
          ['从旧版 Clash Verge 升级迁移', '先备份再重装官方新版及服务', '原 profiles 里的自建覆写文件与订阅链接', '保留旧版未卸载的后台服务进程与新版混跑'],
          ['更换至 Clash Party 或 FlClash', '以订阅源与核心规则逻辑跨端同步', '机场 HTTPS 订阅、常用直连域名与策略习惯', '期待两个不同界面客户端的 UI 设置文件完全互通'],
        ],
      },
    },
    {
      id: 'mig-steps',
      heading: '详细操作步骤：备份、安全升级、切换核心与换机恢复',
      paragraphs: [
        '按照下面四组顺序明确的动作执行维护，即使遇到跨大版本调整也能从容应对，最大限度保证网络不中断。',
      ],
      subsections: [
        {
          id: 'mig-step-backup',
          heading: '第一步：本地目录备份与 WebDAV 云端同步配置',
          paragraphs: [
            '离线备份最直观：打开 Clash Verge Rev 设置页面，点击打开配置目录按钮，系统资源管理器会直接跳转到 io.github.clash-verge-rev.clash-verge-rev 文件夹。先完全退出客户端，然后把该目录下的 verge.yaml 与 profiles 文件夹完整复制并打包压缩，存进私人备份文件夹并标注日期与版本号。',
            '如果你有两台以上常用电脑，客户端内置的 WebDAV 备份会更省心：先在支持 WebDAV 的个人网盘或自建存储服务中新建一个专用子目录，并单独生成一份应用专用密码；随后在软件设置的备份与同步栏中填入 WebDAV 服务器地址（必须为 https）、账号与应用密码，先执行一次连接测试确认无误，再点击创建并上传备份。',
          ],
        },
        {
          id: 'mig-step-upgrade',
          heading: '第二步：执行客户端版本的安全覆盖升级',
          paragraphs: [
            '升级前不要图省事直接顶着 TUN 开关去点安装器。稳妥的流程是：先回到首页关闭 TUN 与系统代理开关，在设置页检查如果本次是大版本更新，建议顺手先卸载一次旧版 Clash Verge Service，然后彻底退出主程序托盘进程。接着从官方 GitHub Releases 下载与你当前系统架构匹配的正式版安装包完成覆盖安装。启动新版软件后，如需使用 TUN 再重新安装一遍对应版本的新服务并确认绿灯运行。',
          ],
        },
        {
          id: 'mig-step-core',
          heading: '第三步：在稳定版与 Alpha 核心间安全切换',
          paragraphs: [
            'Clash Verge Rev 同时内置了稳定分支 verge-mihomo 与测试分支 verge-mihomo-alpha。绝大多数日常用户应当长期停留在稳定版核心；只有当你使用的机场刚上线了某个全新传输协议参数、而稳定版暂时报错不兼容，或者官方 Issue 明确提示某项故障已在 Alpha 中修复时，才在设置页的内核选择栏里切换至 Alpha 核心测试。切换后观察日志页确认正常重载，如遇新 bug 随时切回稳定版即可。',
          ],
        },
        {
          id: 'mig-step-restore',
          heading: '第四步：在新电脑上恢复配置与核验差异',
          paragraphs: [
            '在新设备上先按照本系列第一篇指引从官方渠道干净安装好同版本或较新版本的 Clash Verge Rev，首次打开确认内核与端口正常后，再填入刚才配置好的 WebDAV 凭据下载最新备份包恢复，或者退出程序把本地备份压缩包里的 verge.yaml 和 profiles 解压覆盖回同名配置目录。重新启动后务必依次核对：订阅卡片能否正常更新、自建扩展脚本是否处于启用状态、当前混合端口与局域网监听开关是否符合新设备环境。',
          ],
        },
      ],
    },
    {
      id: 'mig-example',
      heading: '实际操作示例：用命令行快速打包不含敏感冗余日志的干净备份',
      paragraphs: [
        '手工在文件夹里点复制容易不小心把几十兆的 logs、service-logs 和旧临时缓存一起塞进备份包，甚至可能漏掉隐藏文件。下面提供 Windows PowerShell 以及 macOS/Linux 终端的一行式干净备份参考命令，只归档核心配置与扩展文件，并自动附上当日日期标签。',
      ],
      codeBlock: `# Windows PowerShell：仅备份 verge.yaml 与 profiles 到桌面带日期归档（执行前先退出软件）
$src = "$env:APPDATA\\io.github.clash-verge-rev.clash-verge-rev"
$dst = "$env:USERPROFILE\\Desktop\\cvr-backup-$(Get-Date -Format 'yyyyMMdd').zip"
Compress-Archive -Path "$src\\verge.yaml", "$src\\profiles" -DestinationPath $dst -Force

# macOS 终端：打包核心配置文件（执行前先退出软件）
CVR_DIR="$HOME/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev"
tar -czf "$HOME/Desktop/cvr-backup-$(date +%Y%m%d).tar.gz" -C "$CVR_DIR" verge.yaml profiles

# Linux 终端：打包 XDG 数据目录下的核心配置文件
CVR_LINUX="\${XDG_DATA_HOME:-$HOME/.local/share}/io.github.clash-verge-rev.clash-verge-rev"
tar -czf "$HOME/cvr-backup-$(date +%Y%m%d).tar.gz" -C "$CVR_LINUX" verge.yaml profiles`,
      list: [
        '生成的备份归档内包含你的机场订阅链接、节点配置以及可能填入的 WebDAV 信息，务必移至私密离线盘或加密压缩后再长期保存，切勿留在公用电脑桌面。',
        '如果新电脑上已装有其他版本的规则或只想取回某一段扩展脚本，解压后只需单独把 profiles 中对应的脚本文件复制出来导入即可，不必整包强行覆盖。',
        '从停更的 Clash for Windows 迁移时，不要复制旧软件文件夹，只需把你过去手写的 parsers 或规则片段改写进 Clash Verge Rev 的 JS 扩展脚本与 Merge 配置即可。',
      ],
    },
    {
      id: 'mig-config-details',
      heading: '从旧版 Clash 系工具平滑迁移的关键映射说明',
      paragraphs: [
        '仍然停留在原版 Clash for Windows 或早期 Clash Verge 的用户，在切换到 Clash Verge Rev 时经常疑惑以前惯用的概念搬到哪里去了。下面这张对照表能帮你一次完成概念对齐。',
      ],
      table: {
        headers: ['旧版 Clash for Windows 概念', 'Clash Verge Rev 对应能力', '迁移时要注意的写法变化'],
        rows: [
          ['Parsers 预处理配置', '全局或单订阅 Merge / Script 覆写', 'JS 脚本入口统一使用 main(config, profileName) 函数返回对象'],
          ['Mixin 混入功能', 'Merge 扩展配置与内置 DNS 覆写', '新版 Merge 中显式 dns/hosts 块会整体替换原配置而非逐条合并'],
          ['Service Mode 服务模式', '设置页内的 Clash Verge Service', '安装路径建议保持默认，跨大版本升级后宜重装一次服务'],
          ['TAP 虚拟网卡模式', '基于 WinTun 的 TUN 模式', '无需再手工安装老旧 TAP 网卡驱动，配合 Service 直接启停'],
          ['Profiles 文件夹订阅', '独立 profiles 子目录与 YAML 管理', '建议重新从机场导入最新 mihomo 规范链接以获完整新协议支持'],
        ],
      },
    },
    {
      id: 'mig-troubleshooting',
      heading: '常见升级、WebDAV 同步与迁移故障解决',
      paragraphs: [
        '如果在升级新版本或跨设备恢复后发现原本流畅的环境突然报出异常，可以对照以下常见原因逐项核验并迅速回滚恢复。',
      ],
      list: [
        'WebDAV 上传或恢复报 401/403/405 错误：检查是否误用了网盘主登录口令而非专用应用密码；部分网盘要求在 URL 末尾先手工建好目标子文件夹再执行同步，或需要检查斜杠路径是否多写少写。',
        '升级客户端后原有自定义 Merge 或脚本报解析失败：首先阅读新版更新日志确认是否存在配置字段调整；临时在订阅页关闭对应扩展项，先让裸订阅恢复正常上网，再按报错行号修正脚本或回退至上一备份稳定版安装包。',
        '覆盖升级时提示文件被占用无法写入：说明后台仍残留 verge-mihomo 或旧版 clash-verge-service 正在运行。先打开软件彻底退出，必要时在任务管理器或系统服务里停止相关进程后再继续安装。',
        '更换至另一台不同操作系统电脑（如 Windows 迁往 macOS）后部分规则失效：重点核查脚本里是否存在系统强相关字段，例如 PROCESS-NAME 中的 .exe 后缀或 interface-name 中写的中文网卡名称（macOS 通常为 en0）。',
      ],
    },
    {
      id: 'mig-security',
      heading: '备份与跨设备迁移阶段的安全注意事项',
      paragraphs: [
        '记住一个核心安全判断：一份包含 verge.yaml 和 profiles 的备份压缩包，其敏感程度等同于你全部机场账户密码与个人上网规则清单的明文合集。绝对不要把这类备份包上传到公开网盘分享链接、团队协作云文档或者通过未加密的聊天群中转。',
        '配置 WebDAV 同步时，除了必须使用 HTTPS 传输和独立应用密码外，如果你打算把一台旧笔记本出借、报废或交还给公司 IT 回收，务必第一时间在软件内清除 WebDAV 凭据、卸载后台服务、删除 io.github.clash-verge-rev.clash-verge-rev 整个配置目录，并在机场后台按需重置一次订阅链接，做到彻底断舍离。',
      ],
    },
    {
      id: 'mig-summary',
      heading: '总结',
      paragraphs: [
        '至此，你已经完整走过了 Clash Verge Rev 从安全下载、订阅管理、分流规则、TUN 权限、DNS 调优、策略组编排、日志排障直到升级备份迁移的全生命周期。真正稳健的长期使用体验，从来不是靠频繁折腾奇技淫巧堆出来的，而是靠干净的官方来源、清晰的覆写分离以及随时可回滚的定期备份维持的。若未来需要对比跨平台四端同步的 FlClash 或内置 Sub-Store 的 Clash Party，也可通过下方相关链接继续查阅对比档案。',
      ],
    },
  ],
  faq: [
    {
      q: '直接卸载旧版 Clash Verge Rev 会把我导入的订阅和自定义脚本全删掉吗？',
      a: '通常情况下，常规卸载程序只会移除安装目录中的主程序文件，而存放在用户配置目录 io.github.clash-verge-rev.clash-verge-rev 中的 verge.yaml 与 profiles 文件夹会被保留下来。不过部分卸载向导或第三方清理软件可能会附带勾选清除用户数据的选项，因此执行卸载或跨大版本覆盖之前，提前花十秒手动备份这两个关键条目依然是最稳妥的做法。',
    },
    {
      q: 'Clash Verge Rev 的内置内核什么时候适合切换到 Alpha 测试版？',
      a: '日常追求稳定的普通用户建议始终留在默认稳定版 verge-mihomo。只有当你所使用的机场刚刚上线了新版 mihomo 才支持的新传输协议参数、或者遇到了某项官方发行说明确认已在 Alpha 分支修复的已知问题时，才需要短时切至 verge-mihomo-alpha 验证。若切换后反而出现异常闪退或丢包，立刻切回稳定版即可。',
    },
    {
      q: '我可以在两台不同系统（Windows 和 macOS）之间直接共享同一份 WebDAV 备份吗？',
      a: '基础的订阅清单、大多数通用 Merge 规则和域名筛选脚本是可以复用的，但并不建议无脑覆盖所有平台级设置。因为 Windows 和 macOS 在混合端口监听之外，诸如物理网卡名 interface-name、进程匹配规则后缀（.exe 与无后缀应用名）、字体与窗口缩放以及默认系统服务参数均有差异，恢复后花半分钟复核一次相关字段更为稳妥。',
    },
  ],
  relatedLinks: [
    { label: 'Clash Verge Rev 详情页', path: '/clients/clash-verge-rev/' },
    { label: '上一篇：日志分析及无法联网解决方案', path: '/clients/clash-verge-rev/logs-and-no-internet-fixes/' },
    { label: '回到第 1 篇：下载安装与首次启动', path: '/clients/clash-verge-rev/install-first-launch/' },
    { label: '对比同核客户端：Clash Party', path: '/clients/mihomo-party/' },
    { label: '对比四端客户端：FlClash', path: '/clients/flclash/' },
    { label: '返回全部客户端教程', path: '/clients/' },
  ],
};
