export default {
  code: 'CY-CT-FLC5',
  clientId: 'flclash',
  seriesOrder: 5,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/flclash/',
  activeNavPath: '/clients/',
  url: '/clients/flclash/dns-and-connection-fixes/',
  category: 'FlClash',
  badge: 'DNS排障',
  verifiedAt: '2026-12-26',
  title: 'FlClash DNS 解析调优与常见连接故障排查：Fake-IP 内网排除、斜杠陷阱与断网恢复',
  seoTitle: 'FlClash DNS 设置（Fake-IP）与连接异常排查指南｜机场测一测',
  metaDescription: '从底层逻辑拆解 FlClash 的 DNS Fake-IP 与 Redir-Host 取舍，覆盖内网域名打不开、系统排除项斜杠错误、协议握手超时、Linux 黑屏与退出断网恢复。',
  summary: '节点延迟显示绿色，网页却转圈超时；开启代理后，路由器后台与公司 GitLab 瞬间失联；软件退出后，浏览器干脆全部打不开。本文沿着“界面状态 → DNS 解析 → 协议握手 → 系统残留”四层逻辑，把 FlClash 最常见的 DNS 冲突与连接疑难逐一拆穿，并附完整的远程办公排障实录。',
  geoSnapshot: {
    whatIsIt: '面向 FlClash 用户的 DNS 配置调优与全链路常见故障定位手册。',
    publicFacts: 'FlClash 在「工具」→「进阶配置」→「DNS」提供解析参数设置，并兼容覆写脚本编辑 config.dns；底层 mihomo 支持 Fake-IP 与 Redir-Host 增强模式、fake-ip-filter 跳过名单及主流加密 DNS 上游。',
    checkFocus: '重点排查 fake-ip-filter 内网域名遗漏、系统代理排除项末尾误加斜杠、VLESS/Reality 与 Hysteria2 握手依赖的系统时钟与 UDP 策略，以及强退后的代理端口残留。',
    basis: '依据 FlClash 公开排障记录、mihomo DNS 工作原理与跨平台系统网络层常见异常经验总结。',
    unknowns: '部分运营商宽带或企业防火墙存在特殊的 UDP 限速或内部 DNS 劫持策略，实际表现需结合现场抓包或连接日志交叉确认。',
  },
  sections: [
    {
      id: 'prep-triage-order',
      heading: '使用前准备：养成由近到远的四层排障习惯',
      paragraphs: [
        '连接异常最容易让人陷入“瞎改参数”的死循环——这边刚刚删掉一条规则，那边又把代理模式从规则改成了全局，结果原本只有一个小问题变成了三四个叠加故障。排查 FlClash 时，建议先拿出五分钟准备两个对照工具：FlClash 界面自带的实时连接面板（观察请求究竟命中了什么规则、走哪个出口、返回什么状态），以及系统自带的命令行测试工具或浏览器无痕窗口（排除浏览器扩展与 DNS 缓存干扰）。',
        '牢记分层定位顺序：先确认本地网络本身直连正常，再确认 FlClash 核心与代理状态无残留冲突，接着检查 DNS 解析是否被 Fake-IP 或错误上游干扰，最后才去怀疑协议版本兼容或机场节点线路故障。按照这个顺序查，通常无需重装软件就能准确找到根因。',
      ],
      list: [
        '先关闭或暂停浏览器里的其他代理扩展，防止和 FlClash 系统代理端口抢占控制权。',
        '确认当前设备的系统日期、时间与时区保持自动校准，严重时钟偏差会直接导致 TLS、Reality 等现代协议握手失败。',
        '准备一个可直连的国内站点（如常规门户）、一个内网或路由器地址以及一个海外测试目标作为三组对照样本。',
        '改动 DNS 或进阶配置前先导出一份本地 `.zip` 备份，方便随时撤销回退到已知状态。',
      ],
    },
    {
      id: 'dns-modes-comparison',
      heading: '适用环境与 DNS 解析模式：Fake-IP 和 Redir-Host 怎么选',
      paragraphs: [
        '在 mihomo 核心体系里，DNS 增强模式主要分为 Fake-IP 与 Redir-Host 两条路线。Fake-IP 会迅速给应用返回一个保留网段内的虚拟 IP（例如 `198.18.x.x`），内核拦截到发往该虚拟地址的数据包时直接还原原始域名并送入分流规则，因此启动快、防 DNS 污染能力强且能大幅减少无意义的本地解析等待；但它的副作用是：某些对虚拟地址敏感的内网工具、路由器后台、校园网登录认证页或硬件局域网发现协议，如果没有被放进 `fake-ip-filter` 跳过名单，就会出现“明明能 ping 通但业务报错或打不开”。',
      ],
      table: {
        headers: ['对比维度', 'Fake-IP 模式（主流推荐）', 'Redir-Host 模式（兼容备选）'],
        rows: [
          ['域名解析响应速度', '极快，直接下发虚拟映射地址', '相对稍慢，需先完成上游真实解析'],
          ['防 DNS 劫持与污染', '强，海外域名可直接交由远端节点解析', '依赖上游加密 DNS 与分流规则严密配合'],
          ['内网/路由器/认证页兼容', '需完善 `fake-ip-filter` 跳过内网后缀', '较贴近传统真实 IP 行为，兼容性略好'],
          ['排查直觉难度', '`ping` 显示 `198.18.x.x` 易让新手困惑', '看到真实 IP，对网络调试工具更友好'],
        ],
      },
    },
    {
      id: 'step-by-step-dns-fix',
      heading: '详细操作步骤：用覆写脚本补齐内网跳过与加密 DNS',
      paragraphs: [
        '如果机场下发的默认 DNS 配置导致你的内网域名、NAS 管理页或本地开发服务异常，可以在「工具」→「进阶配置」→「DNS」先检查当前模式与过滤名单；若希望跨订阅更新长期固化，最干净的做法是在 FlClash 覆写脚本里统一维护 `config.dns` 的跳过列表与国内加密上游。',
      ],
      codeBlock: 'function main(config) {\n  // 仅在原配置基础上按需补全，保留已有的合法字段\n  config.dns = config.dns || {};\n  config.dns.enable = true;\n  config.dns[\'enhanced-mode\'] = \'fake-ip\';\n\n  // 使用国内可靠的加密 DoH 上游解析基础与直连域名\n  config.dns.nameserver = [\n    \'https://dns.alidns.com/dns-query\',\n    \'https://doh.pub/dns-query\',\n  ];\n\n  // 补齐内网、局域网与常见系统连通性检测后缀，防止被 Fake-IP 抢占\n  const existingFilter = Array.isArray(config.dns[\'fake-ip-filter\']) ? config.dns[\'fake-ip-filter\'] : [];\n  const extraBypass = [\n    \'*.lan\',\n    \'*.local\',\n    \'*.internal\',\n    \'+.msftconnecttest.com\',\n    \'+.msftncsi.com\',\n    \'router.asus.com\',\n  ];\n  config.dns[\'fake-ip-filter\'] = Array.from(new Set([...existingFilter, ...extraBypass]));\n\n  return config;\n}',
      ordered: [
        '在修改前确认是全局设置还是覆写脚本正在控制 DNS，排障阶段建议只保留单一配置源避免互相打架。',
        '将上述 `fake-ip-filter` 中的后缀替换为自己真实的内网域名（例如公司内部 GitLab 或 NAS 使用的私有后缀）。',
        '返回「代理」与设置页面重载配置并清理一次系统 DNS 缓存，在 Windows 可运行 `ipconfig /flushdns`，浏览器无痕窗口复测内网地址。',
        '核对网络设置里的「系统代理排除项 / 绕过列表」：特别留意每一项域名或网段**末尾切勿误带斜杠字符**（例如写成 `example.com/` 会导致系统代理写入异常或局部绕过失效）。',
      ],
    },
    {
      id: 'worked-example-remote-work',
      heading: '实际操作示例：远程办公三连故障的联动定位实录',
      paragraphs: [
        '周工程师在家远程办公时同时撞上了三件怪事：连着 FlClash 时路由器后台 `router.lan` 始终转圈打不开；晚间访问某海外 AI 文档站偶尔报握手超时；某次电脑强制关机重启后，哪怕没打开 FlClash，连普通国内网页都全部提示“代理服务器连接失败”。',
        '他没有盲目重装软件，而是按四层顺序逐个拆解。第一步先解决整机断网：打开 Windows 设置里的网络与代理面板，发现手动代理开关依然指向 `127.0.0.1` 的旧端口，关闭该开关后国内网页瞬间恢复——这正是异常退出留下的代理残留。第二步重新启动 FlClash 并打开连接日志，访问 `router.lan` 时看到请求竟然被 Fake-IP 分配了虚拟地址且试图匹配外部规则，于是在覆写脚本把 `*.lan` 与公司域名加入 `fake-ip-filter` 并在顶部插入 `DIRECT` 规则，路由器后台当场秒开；顺手检查排除列表时他还删掉了一条末尾多敲了斜杠的内网域名。第三步排查海外站偶发超时：查看节点信息发现那几条是新增的 Hysteria2 节点，而当地宽带晚高峰对 UDP 存在波动丢包，切换回同地区的 VLESS/Reality TCP 线路后连接立刻稳定下来。',
      ],
    },
    {
      id: 'common-errors-table',
      heading: '配置说明与高频故障速查对照表',
      paragraphs: [
        '遇到陌生报错或反直觉现象时，先对照这张速查表筛选最可能的原因，比在搜索引擎漫无目的地试错节省大量时间。',
      ],
      table: {
        headers: ['典型故障现象', '高频真正根因', '建议核查位置与处理动作'],
        rows: [
          ['退出 FlClash 后所有网页打不开', '强退或断电遗留失效的系统代理地址', '系统网络与代理设置 → 关闭手动代理，或重开客户端后先关开关再退出'],
          ['延迟显示绿色但实际打开网页超时', '纯端口测速不代表远端握手/DNS 正常，或系统时间偏差', '切换真连接检测、校准自动系统时间、排查目标站是否限制当前出口 IP'],
          ['VLESS/Reality 或 Hysteria2 全部失败', '客户端旧版核心缺参数支持，或运营商限制 UDP（Hysteria2）', '升级官方新版 FlClash、核对订阅字段、测试切换 TCP 类节点对照'],
          ['内网、NAS 或校园网认证页打不开', '未加入 `fake-ip-filter` 或被规则误送代理', '补齐跳过后缀、在规则顶部插入直连条目、核对系统排除项末尾无斜杠'],
          ['Linux Wayland 打开窗口全黑', 'Flutter 图形后端在特定驱动或合成器下超时', '终端尝试 `GDK_BACKEND=x11 flclash` 启动，并核对显卡驱动与系统更新'],
          ['GNOME 桌面右上角没有托盘图标', 'GNOME 默认隐藏 StatusNotifierItem 托盘接口', '安装并启用 AppIndicator and KStatusNotifierItem Support 扩展'],
        ],
      },
    },
    {
      id: 'deep-troubleshooting',
      heading: '进阶排查细节：系统排除项斜杠陷阱与 DNS 泄漏自查',
      paragraphs: [
        '有一个非常隐蔽却高频出现的 FlClash 桌面端踩坑点，就是用户在「系统代理排除项 / 绕过列表」里从浏览器地址栏直接复制网址时，连带着末尾的斜杠 `/` 甚至开头的 `https://` 一并贴了进去。系统代理绕过名单接受的是主机名或通配域名（如 `*.mycompany.com`、`localhost`、`127.0.0.1`），一旦混入斜杠字符，不仅该条规则可能失效，部分平台甚至会导致整个系统代理写入失败。',
        '至于大家常关心的 DNS 泄漏排查，核心方法其实很朴素：在保持 FlClash 规则模式运行的前提下，用浏览器无痕窗口打开任意公开的 DNS 泄漏检测页面，观察列出的递归解析服务器归属。如果访问海外检测站时全部出现的是本地宽带运营商 DNS 且远端页面被阻断或加载错误，说明 DNS 规则没有把海外域名送到远端加密通道或代理侧解析，此时检查是否开启了本地强制直连 DNS、或者浏览器是否自行启用了另一套安全 DNS 覆盖了代理路由。',
      ],
    },
    {
      id: 'security-dns-cautions',
      heading: '安全注意事项：不要随意填入来历不明的公共 DNS 地址',
      paragraphs: [
        '不少论坛帖子热衷于推荐陌生的小众公共 DNS IP 号称能“秒开提速”，但 DNS 服务器掌控着你全部明文或加密域名的访问轨迹，把流量指向未知来源的第三方 DNS，相当于把上网记录完整交给了来路不明的中间人，还可能遭遇恶意劫持跳转至钓鱼登录页。日常配置优先选用口碑透明、支持标准 DoH/DoT 加密传输的主流公共解析服务，或者直接使用受信任机场订阅自带且经过核验的 DNS 结构。',
        '此外，排查完故障后记得把日志级别从排障时临时调高的 `debug` 改回常规水平（如 `warning` 或 `info`），以免长期写入庞大明文访问日志占用磁盘空间并增加无谓的隐私留痕。',
      ],
    },
    {
      id: 'summary-dns',
      heading: '总结',
      paragraphs: [
        'FlClash 的绝大多数疑难杂症其实并不神秘：退出断网往往源于代理残留，内网失联多半卡在 `fake-ip-filter` 与规则置顶，排除项报错要盯紧多余的斜杠符号，而新协议超时则需要把系统时钟、核心版本与宽带 UDP 策略放到一起看。学会沿着“系统层 → DNS 层 → 协议层 → 日志核验”的顺序从容排障，你不仅能立刻修好眼前故障，也能顺便摸透整套 mihomo 分流机制。',
      ],
    },
  ],
  faq: [
    {
      q: '在终端 ping 海外域名看到返回 198.18.x.x 是不是电脑中毒或被劫持了？',
      a: '不是中毒，这正是 mihomo 内核 Fake-IP 增强模式的正常特征。`198.18.0.0/15` 是国际标准预留给基准测试与内部转发的特殊地址段，不会与公网或常规家庭局域网（如 `192.168.x.x`）冲突。FlClash 临时给域名分配该段虚拟地址后，在应用发起实际连接时会立刻还原真实域名去匹配分流规则，因此只要网页和业务正常连通就无需担心。',
    },
    {
      q: '遇到个别网站加载异常时，开启全局模式测试有什么诊断价值？',
      a: '全局模式是一个非常高效的二分定位工具。如果某个站点在规则模式下打不开，切到全局模式后立刻恢复正常，就证明机场节点本身和 DNS 通路是好的，问题百分之百出在分流规则漏判或被国内直连规则误命中；反之，如果连全局模式也照样超时或报错，那么重点就应转向节点线路可用性、目标站点风控策略以及本地网络阻断上。验证完毕后记得切回规则模式。',
    },
    {
      q: '为什么在浏览器设置了安全 DNS（DoH）后，FlClash 的部分分流规则似乎不灵了？',
      a: '现代浏览器内置的“安全 DNS / DNS over HTTPS”会把域名解析请求封装成 HTTPS 直接发往浏览器指定的外部服务器，如果这个外部地址绕开了代理规则或干扰了 Fake-IP 映射，FlClash 就可能拿不到准确的域名上下文，从而退化为按纯 IP 匹配规则导致分流偏差。在使用 FlClash 接管系统或 TUN 流量时，通常建议关闭浏览器内部独立的安全 DNS 选项，把加密解析统一收敛到 FlClash 核心层面。',
    },
  ],
  relatedLinks: [
    { label: 'FlClash 客户端完整档案', path: '/clients/flclash/' },
    { label: '上一篇：WebDAV 同步与配置备份', path: '/clients/flclash/webdav-sync-and-backup/' },
    { label: '订阅导入与覆写脚本实战', path: '/clients/flclash/subscription-and-override-rules/' },
    { label: 'TUN 与 Android 分应用控制', path: '/clients/flclash/tun-and-android-per-app/' },
    { label: 'Linux 平台客户端指南', path: '/clients/linux/' },
    { label: 'macOS 平台客户端指南', path: '/clients/macos/' },
  ],
};
