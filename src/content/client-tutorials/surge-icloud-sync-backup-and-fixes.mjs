export default {
  code: 'CY-CT-SRG5',
  clientId: 'surge',
  seriesOrder: 5,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/surge/',
  activeNavPath: '/clients/',
  url: '/clients/surge/icloud-sync-backup-and-fixes/',
  category: 'Surge',
  badge: '同步排障',
  verifiedAt: '2026-12-26',
  title: 'Surge 多端 iCloud 同步、版本更新备份与高频故障六步排查清单',
  seoTitle: 'Surge iCloud 同步、备份策略与故障排查清单｜机场测一测',
  metaDescription: '整理 Surge 在 Mac、iPhone 与 iPad 间的 iCloud Drive 同步最佳实践、大版本升级前备份与 Git 管理策略，以及覆盖权限、DNS、协议、模块与 Ponte 的六步故障收敛清单。',
  summary: '本系列收官实战篇：详解如何规避 Mac、iPhone 与 iPad 多端 iCloud Drive 同步冲突、利用私有 Git 妥善备份自建模块与配置快照、理性评估 Surge Mac 维护更新续费，并附上按层拆解的高频故障排查手册。',
  geoSnapshot: {
    whatIsIt: '面向长期使用 Surge 多端生态用户的配置同步治理、更新备份习惯与系统化排障收官手册。',
    publicFacts: 'Surge 原生支持借助 iCloud Drive 同步本地配置、模块与脚本；Surge Mac 授权永久有效，到期不续费仍可继续运行维护期内最后发布的版本。',
    checkFocus: '区分需同步的自建资产与无需手工同步的远程托管配置；严防 CA 私钥与含 Token 的链接进入公开仓库；按接管层至权限层逐级定位故障。',
    basis: '依据 Surge 官方使用手册（manual.nssurge.com）及官方维护说明（nssurge.com）综合整理，核验日期 2026-12-26。',
    unknowns: 'iCloud Drive 同步延迟受苹果云端服务节点与设备省电策略影响，离线状态下多端并发修改仍可能触发副本冲突。',
  },
  sections: [
    {
      id: 'prep',
      heading: '一、使用前准备：盘点哪些资产真正值得同步与备份',
      paragraphs: [
        '使用 Surge 超过半年后，许多老玩家最头疼的往往不再是“怎么连上网”，而是手机改了一行规则、Mac 上却还是旧的，或者一次大版本更新后忘记某个自建模块放在哪里。想要彻底理顺多端维护，第一步是分清“易变托管数据”和“个人核心资产”。',
        '由机场提供的托管配置（MANAGED-CONFIG）本身保存在远端服务器，每台设备按周期自动刷新即可，根本没必要塞进网盘反复手工备份。真正值得纳入 iCloud Drive 或私有版本库长期守护的，是你自己精心整理的本地 Profile、.sgmodule 增量模块、自定义 [Host] 映射、排查脚本以及个人排除网段清单。',
      ],
      table: {
        headers: ['资产类别', '推荐存放方式', '敏感级别', '是否适合跨端同步'],
        rows: [
          ['机场托管配置 (.conf)', '各端独立填入远程 URL 自动拉取', '高（内含个人鉴权 Token）', '不建议复制文件覆盖，各端独立拉取'],
          ['自建 .sgmodule 模块', 'iCloud Drive 专属目录或私有 Git', '中（可能含内网域名）', '强烈推荐，方便 Mac 与 iPhone 一致维护'],
          ['本地自定义脚本 (.js)', '与模块同目录集中归档', '中低（视业务而定）', '推荐，需留意桌面端与移动端 API 差异'],
          ['MITM CA 证书私钥', '仅保留本机或加密离线性备份', '极高（可解密加密流量）', '严禁明文同步至公开云盘或 Git 仓库'],
        ],
      },
    },
    {
      id: 'env',
      heading: '二、适用环境与维护更新决策思路',
      paragraphs: [
        '多端同步场景主要面向同时持有 Surge Mac 与 Surge iOS（iPhone/iPad）的苹果生态用户，要求各台设备登录同一个 iCloud 账户并在系统设置里允许 Surge 访问 iCloud Drive。若你手头只有单台 Mac 或单台手机，也建议定期把自建配置目录复制一份本地快照。',
        '关于版本升级，Surge Mac 的维护机制非常透明：购买后含一年免费更新维护期，期满后即便不续费，软件依然能够永久运行已获得的大版本。因此每年临近维护期截止时，可以对照官网发行日志核查自己是否刚需新增特性（例如新的传输协议支持、新版 macOS 系统兼容修复或 Smart 策略组演进），按实际需求决定是否续费或暂留当前稳定版本。',
      ],
    },
    {
      id: 'steps',
      heading: '三、详细操作步骤：建立防冲突同步与升级备份流程',
      paragraphs: [
        '为了避免 iCloud Drive 偶尔出现的“旧缓存覆盖新修改”，推荐遵循“单点编辑、单向分发、重大变更前快照”的运维纪律。',
      ],
      ordered: [
        '确定唯一主编辑设备：平时尽量只在主力 Mac 上修改本地 .conf 骨架和自建 .sgmodule 模块，移动端主要负责切换策略组、开启调试开关与验证真机体验，从源头杜绝双端同时写冲突。',
        '核验 iCloud Drive 容器权限：在 Mac 系统设置的 Apple 账户 iCloud 面板以及 iPhone 的 iCloud 设置中，确认 iCloud Drive 总开关与 Surge 专属云盘权限均已启用，且本地剩余存储空间充足以免触发自动卸载云端副本。',
        '把敏感与通用配置拆离：将包含桌面端独有 PROCESS-NAME 或局域网网关指令的设置单独存为 mac-only.sgmodule；跨端共用的直连域名、加密 DNS 或调试补丁放在通用模块中，减少 iPhone 导入后出现冗余警告。',
        '升级大版本前保留离线快照：在点击 Surge Mac 更新按钮或升级 macOS 大版本前，先导出当前运行正常的所有本地配置文件与自建模块至桌面备份文件夹（或提交至私有 Git 仓库打上日期标签）。',
        '更新后执行三项快速回归测试：升级重启完成后，依次检查增强模式系统扩展状态是否正常、国内外基础站点分流是否符合预期，以及是否出现新版本废弃参数警告提示。',
      ],
    },
    {
      id: 'example',
      heading: '四、实际操作示例：用私有 Git 与脱敏模板管理个人规则',
      paragraphs: [
        '如果你既想享受版本回滚的踏实感，又担心误把机场订阅令牌或证书私钥写进版本历史，可以在 Mac 本地给自建模块目录建立一份极简的忽略规则（.gitignore）并定期备份。下面这段终端操作演示了标准的目录结构与自检思路（不含任何真实私钥或凭据）。',
      ],
      codeBlock: `# 示例目录结构：集中管理可公开审计的自建模块，彻底隔离私钥与托管文件
# ~/Surge-Backup/
#   modules/
#     company-direct.sgmodule
#     dev-dns-tweaks.sgmodule
#   scripts/
#     health-check.js
#   .gitignore

# .gitignore 内容示例：坚决屏蔽敏感资产
*.p12
*.pem
*.key
*managed*.conf
*secret*
.DS_Store

# 升级前快速检查备份仓库状态并打快照标签
cd ~/Surge-Backup
git status
git add modules/ scripts/ .gitignore
git commit -m "chore: snapshot surge modules before macOS upgrade"
git tag -a backup-2026-12 -m "verified stable modules"`,
      list: [
        '将 *managed*.conf 与 *.p12、*.key 写入忽略名单，即便日后不小心把文件拖进文件夹，也不容易意外提交到仓库历史。',
        '在每次系统大版本升级或 Surge 客户端更新前打上带日期的 tag，一旦发现新规则引起异常，随时可以用 git diff 对照到底改了哪一行。',
        '若该仓库需要托管至云端代码平台，务必设置为 Private 私有仓库并开启账户双重认证，切勿设为公开。',
      ],
    },
    {
      id: 'config',
      heading: '五、配置说明：高频故障六步收敛排查表',
      paragraphs: [
        '当 Surge 突然无法访问网页、部分 App 卡顿或终端失联时，胡乱反复切换节点往往事倍功半。建议对照下表从底层接管模式开始逐层排除，通常两分钟内就能精准锁定根因。',
      ],
      table: {
        headers: ['排查步骤', '重点检查对象', '常见异常表象', '对应快速修复动作'],
        rows: [
          ['第 1 步：接管模式', '系统代理 / 增强模式 / VPN 开关', '浏览器能通但终端与命令行不通', 'Mac 端开启增强模式；退出前先关闭接管防止残留代理'],
          ['第 2 步：配置语法', '日志警告与托管配置返回格式', '刷新后节点为空或报错无法启动', '核实机场返回文本非 HTML 登录页或 Clash YAML'],
          ['第 3 步：DNS 与排除', 'always-real-ip、skip-proxy、tun-excluded-routes', '路由器、NAS 或公司内网打不开', '检查是否拿到 198.18 虚拟 IP 并补入真实解析与排除项'],
          ['第 4 步：策略与协议', '真连接测试、系统时间与版本兼容', '全部节点超时或新协议无法握手', '校准系统时钟、确认当前版本是否支持 VLESS/REALITY 等参数'],
          ['第 5 步：模块与 MITM', '近期新增 .sgmodule 与 hostname', '银行或社交 App 报 SSL 错误或白屏', '二分法逐个关闭新增模块，移除敏感域名解密项'],
          ['第 6 步：权限与互联', '系统网络扩展授权、iCloud 与 UDP', '大更新后增强模式灰显、Ponte 断连', '重新放行网络扩展；核验家中 Mac 未休眠且中转支持 udp-relay'],
        ],
      },
    },
    {
      id: 'troubleshooting',
      heading: '六、常见故障解决：同步冲突与卸载残留处理',
      paragraphs: [
        '除了常规连通性故障，iCloud 同步与设备迁移期间也经常出现一些令人迷惑的边角问题，处理起来其实并不复杂。',
      ],
      list: [
        'iPhone 上迟迟看不到 Mac 新建的模块：先确认两端 iCloud Drive 网络畅通且剩余空间充足，在手机 Surge 配置页下拉刷新或切换至“文件”App 浏览 Surge 专属目录主动触发下载，若仍无反应可在 Mac 上对文件做一次微小重命名再改回以唤醒云端索引。',
        '同一份配置文件突然冒出带“2”或“副本”后缀的冲突文件：这说明两台设备曾先后在未同步完成的状态下保存了文件。切勿盲目删除任意一份，先用对比工具查看两份文本差异，合并保留最新改动后删去多余副本。',
        '准备卸载或更换 Surge Mac 后电脑完全断网：通常是软件异常崩溃或强制退出导致 macOS 网络偏好里的系统代理设置仍指向已关闭的本地端口。打开系统设置里的网络界面，找到当前 Wi-Fi 或以太网详情中的代理选项，手动关闭 HTTP/HTTPS/SOCKS 代理即可立刻恢复直连。',
        '从旧版升级到新大版本后出现“协议或参数未知”：查看软件内变更提示，确认机场配置是否超前于本机维护期版本，或清理早已废弃的旧字段（如增强模式旧式 vif-mode 参数）。',
      ],
    },
    {
      id: 'security',
      heading: '七、安全注意事项：收紧备份与退网边界',
      paragraphs: [
        '配置备份与故障求助是整个使用周期中最容易发生隐私泄漏的两个时刻。养成以下习惯可以帮你避开绝大多数无谓损失。',
      ],
      list: [
        '在社区、工单或聊天群粘贴报错截图及配置文本求助前，务必先隐去订阅 URL 鉴权令牌、服务器密码、真实家庭公网 IP 以及公司内部私有域名。',
        '退役或出售旧 Mac 与旧 iPhone 前，记得先在 Surge 官网授权门户解绑旧 Mac 激活席位，并在设备上注销 iCloud、移除已安装的 MITM 根证书以及清空本地缓存配置。',
        '如果确实怀疑某份配置文件连同机场订阅链接不慎流出，最彻底的止损方法不是改客户端，而是立刻登录机场服务商后台执行“重置订阅链接”。',
      ],
    },
    {
      id: 'summary',
      heading: '八、总结：构建长期省心的苹果网络工具箱',
      paragraphs: [
        '回顾整个五篇 Surge 系列教程，我们从双端独立授权与首份最小配置起步，依次搭建了双层策略组与无泄漏分流骨架、打通了加密 DNS 与 Surge Ponte 跨公网直连、掌握了模块增量补丁与精准受控的 HTTPS MITM 抓包联调，最后落脚在可防冲突的 iCloud 同步、私有版本备份与六步故障收敛体系。',
        '真正成熟的 Surge 用法，绝不是追求炫耀上千条脚本或不断堆叠复杂插件，而是保持结构干净、职责分离、权限克制、随时能在一分钟内定位异常。当你把它磨合成自己工作流中安静可靠的基础设施后，无论是跨平台研发、远程办公还是家庭网络互联，都能长期省心运转。',
      ],
    },
  ],
  faq: [
    {
      q: '如果多台苹果设备只用来连同一家机场，还有必要开启 iCloud 配置同步吗？',
      a: '如果只是日常使用机场现成的托管配置，各端分别粘贴远程订阅 URL 自动更新通常比开启文件同步更省心，还能避免两端覆盖冲突。只有当你自己编写了多个自定义 .sgmodule 模块、专属 [Host] 内网映射或 JavaScript 调试脚本，并且希望 Mac 和 iPhone 实时共用时，才最推荐启用 iCloud Drive 同步这些自建资产。',
    },
    {
      q: '把 Surge Mac 卸载掉之后，浏览器提示代理服务器连接失败怎么恢复？',
      a: '这多半是因为退出或删除程序前没有先关闭“设置为系统代理”选项，导致 macOS 网络偏好中仍残留指向本地失效端口的代理地址。只需打开系统设置里的网络菜单，进入当前连接的 Wi-Fi 或以太网详细信息，切换至代理标签并手动关闭网页代理、安全网页代理与 SOCKS 代理，保存应用后即可立即恢复正常上网。',
    },
    {
      q: '旧 Mac 换新 Mac 时，原来的 Surge Mac 授权席位怎么转移过去？',
      a: '无需重复购买新授权。登录 Surge 官方网站的授权管理门户（使用当初购买时绑定的电子邮箱验证身份），在已激活设备列表中找到退役或即将重装的旧 Mac 记录并执行解绑释放席位，随后在新 Mac 上从官网下载正版安装包并用原邮箱与授权信息完成激活即可。',
    },
    {
      q: '遇到排查不出的怪问题，向别人求助时最该隐藏哪些配置内容？',
      a: '必须重点遮挡四类敏感信息：第一是托管配置首行和 policy-path 里的完整订阅 URL（内含你的个人鉴权 Token）；第二是 [Proxy] 段里每条节点的服务器密码、UUID 或私钥；第三是自建家庭网络的真实公网 IP 与公司内部私有域名；第四是任何与 MITM CA 证书私钥相关的数据文件。',
    },
  ],
  relatedLinks: [
    { label: '返回 Surge 客户端详情页', path: '/clients/surge/' },
    { label: '上一篇：Modules 模块、MITM 与调试', path: '/clients/surge/modules-mitm-and-debugging/' },
    { label: '重温第 1 篇：安装授权与首份配置', path: '/clients/surge/install-license-and-first-profile/' },
    { label: 'macOS 客户端总览', path: '/clients/macos/' },
    { label: 'iOS 客户端总览', path: '/clients/ios/' },
  ],
};
