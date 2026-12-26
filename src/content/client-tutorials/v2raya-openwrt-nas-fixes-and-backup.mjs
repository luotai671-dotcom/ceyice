export default {
  code: 'CY-CT-V2A5',
  clientId: 'v2raya',
  seriesOrder: 5,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/v2raya/',
  activeNavPath: '/clients/',
  url: '/clients/v2raya/openwrt-nas-fixes-and-backup/',
  category: 'v2rayA',
  badge: '路由与备份',
  verifiedAt: '2026-12-26',
  title: 'OpenWrt 与 NAS 运行 v2rayA 实务：旁路由排障、模块缺失应对与备份加固',
  seoTitle: 'OpenWrt 与 NAS 部署 v2rayA 排障与备份指南｜firewall4 旁路由实务｜机场测一测',
  metaDescription: '针对 OpenWrt 23.05/24.10（fw4）与群晖/飞牛等 NAS 环境的 v2rayA 实战排障，覆盖 kmod-nft-tproxy 核查、旁路由接入、配置备份恢复及密码重置加固。',
  summary: '针对 OpenWrt 23.05/24.10（firewall4）与家用商用 NAS 环境，梳理闪存空间不足、内核裁剪缺失 TProxy 模块、旁路由网关与 DHCP 分发以及升级丢配置等高频问题，提供完整的 /etc/v2raya 备份迁移、口令重置与公网零暴露加固流程。',
  geoSnapshot: {
    whatIsIt: '面向 OpenWrt 软路由与家用 NAS 设备的 v2rayA 长期运维手册，聚焦兼容性排障、备份迁移与安全加固。',
    publicFacts: 'OpenWrt 23.05 起全面转向基于 nftables 的 firewall4（fw4），需核查 kmod-nft-tproxy 等模块；v2rayA 持久化配置默认存放于 /etc/v2raya。',
    checkFocus: '确认固件可用 Overlay 闪存空间与内存余量、检查目标内核是否提供 TProxy 模块、排查旁路由与主路由网关/DNS 分发关系，并验证冷备份可恢复性。',
    basis: '依据 OpenWrt firewall4 官方体系特征、常见 ARM/x86 NAS Docker 部署限制及 v2rayA 备份重置命令规范整理。',
    unknowns: '不同品牌商用 NAS 与第三方精简 OpenWrt 固件裁剪内核模块的程度差异很大，无法保证所有设备均可启用 UDP TProxy。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：认清嵌入式固件与商用 NAS 的硬限制',
      paragraphs: [
        '在标准 x86 物理机 Ubuntu 上运行 v2rayA 往往一路顺畅，但一旦把它搬进 128 MB 闪存的家用硬路由 OpenWrt，或者放进群晖、飞牛等定制内核 NAS 的 Docker 套件里，硬件资源与内核裁剪就会立刻暴露出来。动手部署或升级之前，务必先量体裁衣检查三项指标。',
        '第一是存储余量：Xray-core 二进制加上 `geosite.dat` 与 `geoip.dat` 数据库往往就要吃掉数十兆空间，小闪存硬路由极易因为 Overlay 分区爆满导致配置无法保存；第二是内核模块：很多商用 NAS 的 Linux 内核为了精简与稳定默认并未编译 `nft_tproxy` 或 `xt_TPROXY`，盲目照抄标准 Docker 透明代理参数只会反复报错；第三是业务隔离：NAS 上如果跑着重要的家庭照片与办公文档，切忌让激进的旁路由实验直接把整个存储系统卷进断网风险。',
      ],
      codeBlock: `# 在 OpenWrt 终端核查闪存余量、内存与 firewall4 TProxy 模块
df -h /overlay /tmp
free -m
opkg list-installed | grep -E 'v2raya|xray|kmod-nft-tproxy|kmod-ipt-tproxy'

# 在 NAS Linux SSH 终端核查内核版本与 TProxy 模块可用性
uname -r
lsmod | grep -i tproxy || find /lib/modules/$(uname -r) -iname '*tproxy*'`,
    },
    {
      id: 'environment',
      heading: '适用环境与三类典型家庭宿主定位',
      paragraphs: [
        '本篇建议适用于 OpenWrt 23.05/24.10（`firewall4` / `nftables` 架构）主旁路由以及运行 Docker Engine 的常见家用 NAS（如群晖 DSM、飞牛 fnOS 或 Debian 自建 NAS）。根据设备职责不同，推荐采取差异化运行姿态，避免“一台小设备什么都干”拖垮全屋网络。',
      ],
      table: {
        headers: ['设备类型', '推荐运行模式', '主要瓶颈与风险点', '运维优先级建议'],
        rows: [
          ['x86 OpenWrt 软路由', '原生包 + `fw4`/nftables TProxy', '内存充裕，重点防 `dnsmasq` 回环', '独立担任旁路由，保留主路由兜底'],
          ['小闪存 ARM OpenWrt', '精简规则或仅显式代理', 'Overlay 空间与 CPU 算力吃紧', '裁剪多余 Geo 数据，定期清日志'],
          ['群晖 / 飞牛等 NAS', 'Docker `bridge` 显式代理（优先）', '定制内核常缺 TProxy 模块', '无模块时勿硬开透明代理，改供 `20170/20172`'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '详细操作步骤：旁路由稳态接入与定时冷备份',
      paragraphs: [
        '如果你想用 OpenWrt 软路由给家中电视盒子和笔记本提供无感代理，强烈推荐采用“主路由继续负责拨号与 DHCP，软路由作为同网段旁路由按需接管指定设备”的方式，这样哪怕软路由升级或重启，全屋基础宽带依然不会瘫痪。',
      ],
      ordered: [
        '为 OpenWrt 旁路由设置与主路由同网段的静态 LAN IP（例如主路由 `192.168.1.1`，旁路由 `192.168.1.2`），关闭旁路由自身的 DHCP 服务以免抢答分配地址。',
        '在旁路由上安装匹配版本的 `v2raya` 与 `xray-core`（若运行透明代理，提前补装 `kmod-nft-tproxy` 等必要内核包并确认无闪存告警）。',
        '启动 v2rayA 并导入通用订阅，完成基础分流与防污染 DNS 调试，确认旁路由自身访问国内外站点均稳定流畅。',
        '仅在需要代理的终端设备（如 Apple TV 或工作电脑）中手动将默认网关与 DNS 服务器填写为 `192.168.1.2`，验证多日无断流与掉线。',
        '每次大改规则或准备升级镜像/固件之前，把 `/etc/v2raya`（或宿主机挂载的持久化目录）完整打包备份到离线位置，防止配置损坏无从恢复。',
        '建立月度巡检习惯：检查剩余空间、更新过期的 `geosite`/`geoip` 文件、确认管理员密码强度与公网零端口映射。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：配置备份恢复与忘记密码安全重置',
      paragraphs: [
        '由于 v2rayA 把订阅源、节点勾选状态、设置参数、管理员口令哈希与自定义 RoutingA 脚本统一保存在配置目录中（默认 `/etc/v2raya`），无论是升级 Docker 镜像、更换软路由硬件还是误改坏配置，掌握一套标准冷备份与无损重置命令都能让你在几分钟内原地复活。',
      ],
      codeBlock: `# 1. 停止服务并打包备份配置目录（Linux / OpenWrt 通用）
# 若为 Docker 部署，请先把 /etc/v2raya 替换为宿主机实际挂载目录
BACKUP_FILE="/root/v2raya-backup-$(date +%F).tar.gz"
tar -czf "$BACKUP_FILE" -C /etc v2raya
ls -lh "$BACKUP_FILE"

# 2. 需要回滚恢复时：先停服、解包覆盖、再启动
# systemctl stop v2raya   （或 OpenWrt: /etc/init.d/v2raya stop）
tar -xzf "$BACKUP_FILE" -C /etc
# systemctl start v2raya  （或 OpenWrt: /etc/init.d/v2raya start）

# 3. 忘记 Web 管理密码时：无损重置口令而不丢失订阅与规则
# 原生部署（先停服务）：
v2raya --reset-password -c /etc/v2raya

# Docker 部署示例（假设容器名为 v2raya）：
docker stop v2raya
docker run --rm -v /opt/v2raya/config:/etc/v2raya v2raya/v2raya:latest --reset-password
docker start v2raya`,
    },
    {
      id: 'config-notes',
      heading: '配置说明：NAS 容器无 TProxy 模块的替代思路与升级规范',
      paragraphs: [
        '在许多商业 NAS 系统上，当你尝试以 `host` 模式启动 v2rayA 并切换 `tproxy` 时，常会遇到防火墙表创建失败或找不到模块的报错。与其冒险刷入非官方内核驱动破坏 NAS 数据可靠性，不如结合实际场景选用更稳妥的替代策略：',
      ],
      list: [
        '如果只是想让 NAS 上的下载器、媒体刮削器或 Docker 服务走代理：保持 v2rayA 运行在最小权限 `bridge` 模式下，直接向这些应用填入 `http://NAS_IP:20172` 或 `socks5://NAS_IP:20170` 显式代理环境变量即可，稳定度远高于透明代理。',
        '如果内核确实支持 `iptables`/`nftables` 重定向但缺少 `TProxy`：可以暂且把透明代理实现方式退回 `redirect` 接管 TCP 网页流量，或把全屋透明代理职责迁往一台轻量 OpenWrt 旁路由主机。',
        '升级镜像与核心的版本节奏：先查官方 GitHub Release 说明确认是否有环境变量或数据库迁移变更，拉取新镜像重建容器前务必留好上文生成的 `.tar.gz` 备份；切勿盲目启用无人值守自动更新（例如随意配 Watchtower）自动重启你的网络网关。',
      ],
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：OpenWrt 与 NAS 高频踩坑速查',
      paragraphs: [
        '下面汇总了路由器与存储设备部署中最常出现且最耗费精力的四类典型故障现象与直接处置动作。',
      ],
      list: [
        'OpenWrt 安装包或更新规则提示 `No space left on device`：查看 `/overlay` 使用率，清理多余旧日志（如 `/tmp/v2raya.log`）、卸载不再使用的插件主题，或把体量较大的 Geo 数据库移往外置挂载盘并做好软链接。',
        '旁路由接管后微信发图慢、国内网盘或银行 App 异常：优先核对旁路由 `dnsmasq` 与 v2rayA 的 DNS 转发有没有打架或漏勾大陆白名单；同时留意 OpenWrt 是否在「网络 -> 防火墙 -> 常规设置」中对 `LAN` 区域错误启用了不对称转发拦截。',
        'NAS 系统大版本升级后 v2rayA 容器起不来：部分 NAS 升级后会重置自定义 `sysctl` 参数、卸载手动加载的内核模块或调整 Docker 权限边界；升级完成后先复查 `lsmod`、`ip_forward` 和挂载目录权限。',
        '备份文件恢复到新设备后提示订阅更新异常或核心路径缺失：新老主机安装的底层 `xray` 路径可能不同（如 `/usr/bin/xray` 与 `/usr/local/bin/xray`），登录新机后首先核验 `V2RAYA_V2RAY_BIN` 环境变量及文件执行权限。',
      ],
    },
    {
      id: 'security',
      heading: '安全注意事项：NAS 与路由器控制面绝对红线',
      paragraphs: [
        '家用 NAS 往往同时存放着个人证件备份与家庭隐私文件，而 OpenWrt 则是全屋流量的第一道门关。给这两类设备部署 v2rayA 时，必须守住如下安全红线：',
      ],
      list: [
        '严禁在主路由的「端口转发 / 虚拟服务器」规则里把 NAS 或旁路由的 `2017`、`20170`、`20171`、`20172` 端口映射到公网。',
        '如果确实需要在外网远程管理家里的 v2rayA，先搭建加密回连通道（如 WireGuard 或 Tailscale），经由虚拟内网 IP 访问控制台。',
        '备份生成的 `v2raya-backup-*.tar.gz` 压缩包内含你的订阅地址、节点凭据和管理员密码哈希，应妥善存放在本地加密盘或私密离线介质，切勿直接上传至公开网盘分享或随意发在群聊里。',
        '切忌为了图省事从不明博客下载来路不明的预装整合包固件，或给容器开启无必要的公网访问映射。',
      ],
    },
    {
      id: 'summary',
      heading: '总结：构建可长期值守的家庭与工作室网关',
      paragraphs: [
        '在 OpenWrt 与 NAS 上长期稳健运行 v2rayA 的核心心法在于“认清硬件边界、保持职责分离、勤做离线冷备份”。性能充裕的软路由专心担任旁路由透明转发，定制内核的 NAS 优先以最小权限提供显式代理，再配合严格的公网零暴露原则与一键重置/恢复手段，才能真正把这套开源工具变成省心可靠的日常基础设施。',
        '至此，v2rayA 系列五篇核心教程已经完整覆盖了安装部署、订阅与 RoutingA、nftables 透明代理、DNS 防污染以及路由/NAS 长期运维。如需横向对比无界面 YAML 核心或其他 Linux 方案，可随时返回详情页或 Linux 专题继续浏览。',
      ],
    },
  ],
  faq: [
    {
      q: '把 v2rayA 备份包复制到另一台新 OpenWrt 或 Debian 主机后能直接用吗？',
      a: '大多数情况下可以直接平滑恢复订阅、管理员账户、设置偏好与 RoutingA 脚本。只需提前注意两点差异：一是新主机的防火墙后端（iptables 或 nftables）与内核模块状态需正确配置对应环境变量；二是检查新机中 Xray-core 的绝对路径是否一致，避免因 V2RAYA_V2RAY_BIN 路径变动导致核心启动报错。',
    },
    {
      q: '群晖或飞牛 NAS 提示内核缺少 tproxy 模块，是不是就不能用 v2rayA 了？',
      a: '并非不能使用，只是不能强行开启依赖 TProxy 的 UDP 透明代理。你依然可以在 NAS 中用常规 Docker bridge 模式运行 v2rayA，把 20170（SOCKS5）与 20172（分流 HTTP）端口开放给同网段的可信容器和设备作为显式代理使用；或者退回兼容性更宽的 TCP redirect，如确有全屋透明代理需求再搭配一台小主机做旁路由。',
    },
    {
      q: '在 OpenWrt 上升级 v2rayA 或固件前，最怕丢掉哪些数据？',
      a: '最关键的数据全部集中在配置目录 /etc/v2raya 内，包括你的机场订阅地址、手动添加的单节点、自写的 RoutingA 分流规则以及高级 DNS 上游设定。如果固件开启了升级不保留配置或重置 Overlay，这些信息会被彻底清空，因此强烈建议每次变更或刷机前单独将 /etc/v2raya 打包保存到个人电脑硬盘上。',
    },
  ],
  relatedLinks: [
    { label: '返回 v2rayA 详情页', path: '/clients/v2raya/' },
    { label: '上一篇：DNS 防污染与解析模式', path: '/clients/v2raya/dns-anti-pollution-and-modes/' },
    { label: '回到第 1 篇：Linux 与 Docker 部署', path: '/clients/v2raya/linux-docker-install-and-webui/' },
    { label: '对比无界面内核 Mihomo', path: '/clients/mihomo/' },
    { label: '查看全部客户端导航', path: '/clients/' },
  ],
};
