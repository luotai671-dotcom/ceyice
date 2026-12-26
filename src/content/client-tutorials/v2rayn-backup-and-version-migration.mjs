export default {
  code: 'CY-CT-V2N8',
  clientId: 'v2rayn',
  seriesOrder: 8,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/v2rayn/',
  activeNavPath: '/clients/',
  url: '/clients/v2rayn/backup-and-version-migration/',
  category: 'v2rayN',
  badge: '备份迁移',
  verifiedAt: '2026-12-26',
  title: 'v2rayN配置备份与版本迁移：guiNDB数据库保护、旧JSON过渡与换机恢复实操',
  seoTitle: 'v2rayN配置备份与版本迁移：SQLite备份、跨大版本升级与脱敏指南｜机场测一测',
  metaDescription: '详述v2rayN便携目录备份清单、guiNConfig.json向SQLite数据库guiNDB.db的架构演变、跨大版本平滑升级步骤、换机恢复验证及敏感配置加密存放规范。',
  summary: '掌握可靠的备份与迁移策略，能让你在重装系统、更换新电脑或跨代升级v2rayN时彻底告别节点丢失与规则重写。本文梳理核心数据文件清单、SQLite锁定注意点、新旧版本数据结构差异、加密归档操作示例及迁移后逐项核验清单。',
  geoSnapshot: {
    whatIsIt: '指导Windows用户安全备份、恢复与跨版本迁移v2rayN配置数据的完整操作手册。',
    publicFacts: 'v2rayN所有主要用户数据集中存于程序目录guiConfigs下；早期版本节点存于guiNConfig.json，后续大版本迁移至SQLite数据库guiNDB.db。',
    checkFocus: '备份前彻底退出进程防SQLite文件锁定、区分主程序二进制与用户数据目录、加密存放含敏感Token的归档包。',
    basis: '依据v2rayN便携目录规范、SQLite并发锁特征及从JSON到guiNDB.db的数据迁移规律整理。',
    unknowns: '极老历史版本直跳最新大版本时自动迁移兼容度可能存在差异，推荐保留旧版目录并核对官方Wiki过渡说明。',
  },
  sections: [
    {
      id: 'bak-prep',
      heading: '使用前准备：认清真正需要备份的数据资产',
      paragraphs: [
        '不少人重装电脑前习惯把整个几百兆的v2rayN文件夹原封不动拷进U盘，其实这既浪费空间，也可能把旧版本不再需要的过期核心、庞大日志文件和临时缓存一并搬到新环境。真正决定你个人工作习惯的核心资产体积往往只有几百KB到几MB，全部集中在 guiConfigs 文件夹中。',
        '另外必须明确一个极易踩坑的前提：执行备份前务必先从系统托盘彻底退出v2rayN。因为现代版本使用SQLite数据库（guiNDB.db）保存节点、订阅和路由条目，运行过程中数据库可能仍持有临时写入日志（如 -wal 或 -shm 伴随文件），如果在软件运行时强行拷走主文件，容易在新机器上打开时提示数据库损坏或丢失最新改动。',
      ],
      list: [
        '完全关闭v2rayN主程序及后台残留核心进程，确认任务栏托盘图标已消失。',
        '定位真实需要保存的核心子项：guiConfigs 整个目录（含 guiNConfig.json 与 guiNDB.db 等）。',
        '如果你曾手工编辑并外挂过独立的自定义JSON配置或外部规则文件，也一并记录路径并纳入打包。',
        '备好密码管理器或可信本地加密压缩工具，绝对不要明文把备份包丢进公共网盘或群文件。',
      ],
    },
    {
      id: 'bak-diff',
      heading: '适用环境：不同版本数据结构差异与迁移路径',
      paragraphs: [
        '跨大版本迁移之所以容易让人发懵，核心原因在于v2rayN在演进过程中完成了一次底层持久化改造：早期v5/v6初期版本把软件偏好、订阅和服务器节点列表全部塞在 guiNConfig.json 单个大文件里；随着节点数量膨胀，后续版本将服务器节点、订阅分组、路由规则集和DNS记录迁入了结构化更强的 SQLite 数据库 guiNDB.db，而 guiNConfig.json 仅保留轻量的前端参数与核心设置。',
      ],
      table: {
        headers: ['迁移场景', '原数据主要文件', '推荐迁移策略'],
        rows: [
          ['同大版本换机或重装系统', 'guiConfigs\\（guiNConfig.json + guiNDB.db）', '新机部署同系新版后，退出状态直接拷贝还原guiConfigs'],
          ['旧版纯JSON过渡至SQLite新版', 'guiNConfig.json（含大量旧节点数组）', '保留完整旧目录，先查官方Wiki过渡说明，必要时重拉订阅'],
          ['跨目录平滑升级主程序', '新目录解压新包 + 旧目录guiConfigs', '切勿原地盲覆，先双目录隔离验证成功再归档旧目录'],
          ['迁移至Clash Verge Rev / sing-box', '机场订阅URL与自定直连域名笔记', '仅迁移订阅与规则逻辑，勿直接搬运v2rayN数据库文件'],
        ],
      },
    },
    {
      id: 'bak-steps',
      heading: '详细操作步骤：冷备份、加密归档与新机平滑恢复',
      paragraphs: [
        '无论是每月例行存档还是更换新笔记本，遵循“先退进程、再冷备、加密存、新目录验真”四步原则，能保证即使遇到突发故障也能零损失回退。',
      ],
      ordered: [
        '准备退场：在旧版v2rayN里先将系统代理设为“清除系统代理”，如有需要记录当前主用分组与自定义路由名称，随后右键托盘执行彻底退出。',
        '执行完整目录快照：复制旧程序根目录下的 guiConfigs 整个文件夹（连同里面的 guiNDB.db、guiNConfig.json 以及可能存在的规则子目录）到临时打包目录；千万不要打包 guiLogs 日志目录或 binConfigs 临时缓存。',
        '制作加密备份：使用支持AES-256加密的归档工具（如7-Zip）给备份包设置强口令并启用文件名加密，文件名标注日期与版本号（例如 v2rayn-cfg-20261226.7z），存入离线U盘或私有加密空间。',
        '在新机器部署新版外壳：按第一篇安装教程从官方GitHub仓库获取匹配架构的新版v2rayN并校验SHA-256，解压至全新的独立英文路径，先确认未触发杀软拦截。',
        '导入历史数据：在确保新版v2rayN处于未启动状态时，将备份里的 guiConfigs 文件夹完整放入新版根目录（若新版目录已初次运行生成了空数据库，先将空的改名备存再放入旧目录）。',
        '首次启动与逐项验真：启动新版v2rayN，重点核查五项结果——订阅分组是否齐全、节点数量是否吻合、自定义路由规则优先级是否正确、本地监听端口是否符合习惯、真连接测速与国内直连分流是否正常。',
      ],
    },
    {
      id: 'bak-example',
      heading: '实际操作示例：PowerShell安全冷备份与回滚脚本参考',
      paragraphs: [
        '下面这段简洁的PowerShell脚本演示了如何在备份前自动检查进程是否仍在运行、只精准拷贝核心配置目录并附加时间戳，避免误拷临时垃圾或因数据库被锁定生成残缺快照。',
      ],
      codeBlock: `# 1. 设定源目录与备份存放目录（请按本机实际路径修改）
$src = "D:\\Apps\\v2rayN\\guiConfigs"
$stamp = Get-Date -Format "yyyyMMdd-HHmm"
$dst = "D:\\Backups\\v2rayN-$stamp\\guiConfigs"

# 2. 安全前提检查：确认 v2rayN 进程已完全退出，避免 SQLite 文件锁冲突
if (Get-Process -Name "v2rayN" -ErrorAction SilentlyContinue) {
  Write-Error "检测到 v2rayN 仍在运行，请先彻底退出后再执行备份。"
  exit 1
}

# 3. 精准复制 guiConfigs 目录并校验输出文件清单
New-Item -ItemType Directory -Force -Path $dst | Out-Null
Copy-Item -Path "$src\\*" -Destination $dst -Recurse -Force
Get-ChildItem -Path $dst -Recurse | Select-Object Name, Length, LastWriteTime

# 4. 提示：生成目录后请立即用 7-Zip 设置 AES-256 密码打包再做异机存储`,
    },
    {
      id: 'bak-config',
      heading: '配置说明：跨客户端切换时哪些能搬、哪些要重配',
      paragraphs: [
        '不少用户在电脑上同时考察v2rayN与其他客户端（例如想在另一台电脑改用Clash Verge Rev，或与手机端v2rayNG保持协同）。此时切忌试图寻找什么“万能数据库转换器”去硬转guiNDB.db，而是分清“通用数据”与“软件私有状态”。',
      ],
      list: [
        '可以直接跨软件复用的信息：服务商后台的订阅链接（注意Clash系需取YAML链接，v2rayN/v2rayNG取通用Base64链接）、单条标准分享URI、自定义直连内网网段与域名列表。',
        '不宜强行搬运的数据：各软件各自的端口偏好、WinTun服务注册状态、旧版本编译的规则二进制文件以及SQLite内部索引表。',
        '跨平台延伸说明：虽然v2rayN官方仓库近年基于Avalonia发布了面向macOS与Linux的跨平台版本，但Windows下的目录分隔符、系统代理机制与WinTun参数并不直接适用于Unix环境，跨系统迁移时更推荐重新导入订阅并重建平台专属设置。',
      ],
    },
    {
      id: 'bak-fix',
      heading: '常见故障解决：迁移后节点消失、报错与数据库损坏',
      paragraphs: [
        '如果新版本启动后界面空空如也或者直接弹出数据库异常提示，不要惊慌，只要你手里保留了原封未动的旧备份，就能迅速查清问题并无损恢复。',
      ],
      list: [
        '迁移后启动发现节点列表完全空白：首先核对目录层级是不是套娃了（例如变成了 guiConfigs\\guiConfigs\\guiNDB.db）；其次确认旧数据是否属于纯 guiNConfig.json 早期年代，新版未自动读取时可先在同代旧版打开核对，再导出链接或重新从机场刷新订阅。',
        '提示 database is locked 或只读错误：检查新目录是不是放进了受限系统路径、OneDrive实时同步目录，或者后台还挂着上一个没退干净的v2rayN进程；移至普通可读写目录并结束残留进程即可。',
        '迁移后原自定义路由规则失效或报错：大版本更新可能调整了某些路由标签名称或核心默认值，切回“绕过大陆”临时验证网络正常后，再对照当前版本编辑器逐条核实自定义条目语法。',
        '换机后旧机场订阅能看到但更新失败：检查新电脑系统时间是否已同步、防火软件是否放行了新目录里的主程序与核心，以及是否把旧机上原本设置的“通过代理更新”带到了尚无可用代理的新机环境。',
      ],
    },
    {
      id: 'bak-security',
      heading: '安全注意事项：把guiNDB当作高敏密码库对待',
      paragraphs: [
        '很多用户防范意识只停留在“别把订阅链接贴给陌生人”，却随意把 guiNDB.db 或 guiNConfig.json 丢进明文同步网盘、微信文件传输助手或者技术求助帖附件里。事实上，这两个文件里用可逆结构明文存放着你全部机场的订阅Token、所有自建节点的UUID、Reality公钥与服务器地址。',
        '任何备份都必须满足三条安全底线：一是离机存储必须强加密；二是在换掉旧电脑或重装出售前，务必彻底删除磁盘上的旧v2rayN目录及临时备份并清空回收站；三是如果备份文件不慎发生过外泄或同步到不信任云盘，第一时间去机场后台重置全部订阅链接并轮换自建节点密钥。',
      ],
    },
    {
      id: 'bak-summary',
      heading: '总结',
      paragraphs: [
        '一套成熟的v2rayN日常运维闭环，应该始于“官方核验与干净部署”，终于“可回滚的加密备份与跨代平滑迁移”。牢记备份前彻底退出防SQLite锁损、只打包核心 guiConfigs 资产、升级采用双目录隔离验证、离机存储严格加密并保护好节点凭据。至此，v2rayN从安装到维护的八篇独立深度教程已全部完结，随时可返回详情页或对照其他客户端档案拓展选型视野。',
      ],
    },
  ],
  faq: [
    {
      q: '如果我只把guiNDB.db拷走了，漏掉了guiNConfig.json，换机后节点还在吗？',
      a: '在采用SQLite架构的新版本v2rayN中，绝大多数服务器节点、订阅分组、路由规则集和DNS记录确实存放在guiNDB.db里，因此节点数据大概率还在。但本地监听端口、系统代理偏好、界面语言、测速网址、核心类型指派等全局设置通常保存在guiNConfig.json中，漏拷会导致软件按默认参数重新生成该文件，所以始终建议直接备份整个guiConfigs目录。',
    },
    {
      q: '我可以把v2rayN的guiConfigs直接放在OneDrive或百度网盘同步盘里实现多台电脑同步吗？',
      a: '非常不推荐这样做。原因有两点：一是SQLite数据库在读写时会生成锁定与临时日志文件，云盘客户端高频扫描同步极易引发“database is locked”甚至数据库文件损坏分叉；二是包含订阅Token与节点凭据的文件若在未加密状态下实时上传第三方云盘，会显著放大隐私泄露面。多机同步更稳妥的方式是各自独立拉取加密备份或按需在各自机器维护订阅。',
    },
    {
      q: '从非常老的v2rayN升级到新版时，最省心且不易出错的迁移方式是什么？',
      a: '如果你的节点绝大部分都来自机场订阅（而非上百条手写参数），最干净且无历史包袱的方式是直接在全新目录安装最新Official版v2rayN，然后从机场用户中心复制最新通用订阅URL重新导入并更新，再花几分钟补回你常用的几条自定义内网直连规则。这种方式彻底避开了老版本配置格式残留和废弃字段冲突。',
    },
    {
      q: '以后如果我想从v2rayN彻底切换到Clash Verge Rev或手机v2rayNG，数据怎么带走？',
      a: '切到同系的Android端v2rayNG时，很多单条分享链接和通用订阅可以直接复用，甚至可通过导出二维码或剪贴板导入少数节点；切到Clash Verge Rev等mihomo内核软件时，不要试图转换v2rayN数据库，而是直接回到机场用户中心获取原生的Clash/mihomo YAML订阅地址，再把平时积累的内网直连域名整理进覆写规则即可。',
    },
  ],
  relatedLinks: [
    { label: '返回 v2rayN 详情页', path: '/clients/v2rayn/' },
    { label: '上一篇：连接失败、超时和DNS排错', path: '/clients/v2rayn/connection-timeout-and-dns/' },
    { label: '回看第 1 篇：下载安装与运行环境配置', path: '/clients/v2rayn/install-and-runtime-env/' },
    { label: '核心更新与运行异常排查', path: '/clients/v2rayn/core-updates-and-runtime-fixes/' },
    { label: 'Clash Verge Rev 迁移了解', path: '/clients/clash-verge-rev/' },
    { label: 'Android 端同系工具 v2rayNG', path: '/clients/v2rayng/' },
  ],
};
