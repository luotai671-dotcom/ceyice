export default {
  code: 'CY-CT-V2A1',
  clientId: 'v2raya',
  seriesOrder: 1,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/v2raya/',
  activeNavPath: '/clients/',
  url: '/clients/v2raya/linux-docker-install-and-webui/',
  category: 'v2rayA',
  badge: '安装部署',
  verifiedAt: '2026-12-26',
  title: 'Linux 与 Docker 部署 v2rayA 全流程：宿主机准备、容器参数与 Web UI 初始化',
  seoTitle: 'Linux 与 Docker 部署 v2rayA 教程｜Web UI 端口初始化与安全加固｜机场测一测',
  metaDescription: '面向 Ubuntu 24.04 与 Debian 12 的 v2rayA 部署实战，对比原生 systemd 与 Docker Compose 方案，拆解持久化卷、nftables 变量及 2017 端口安全初始化。',
  summary: '从零在无桌面 Linux 主机部署 v2rayA 网页控制台，完整覆盖底层核心依赖核验、Docker host 与 bridge 两种网络模式抉择、Compose 持久化示例、20170 至 20172 显式端口分工以及首次管理员账号加固与 SSH 隧道访问流程。',
  geoSnapshot: {
    whatIsIt: '指导用户在无图形界面 Linux 服务器或家庭主机上规范安装 v2rayA 并完成首次 Web UI 初始化的操作手册。',
    publicFacts: '默认 Web 管理端口为 2017，显式入站端口为 20170（SOCKS5）、20171（全局 HTTP）、20172（规则 HTTP），配置目录默认位于 /etc/v2raya。',
    checkFocus: '核验官方镜像 v2raya/v2raya 与宿主机 CPU 架构匹配度、Xray-core 是否正常调用、防火墙后端是否为 nftables 以及 2017 端口是否被暴露至公网。',
    basis: '依据 v2rayA 官方 GitHub 仓库、v2raya.org 部署手册及 Debian/Ubuntu 容器网络实践整理。',
    unknowns: '不同发行版或精简镜像自带内核模块存在差异，开启透明代理前的模块验证需在目标宿主机实测。',
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：核验系统状态与核心来源',
      paragraphs: [
        '在无显示器的小主机或家庭服务器上启动代理服务前，最容易踩的坑并非软件本身难装，而是宿主机环境不透明导致的端口撞车与镜像拉取混乱。开始敲命令之前，建议先通过 SSH 登录目标主机，确认系统版本、CPU 架构、现有防火墙工具以及目标端口空闲状态。',
        'v2rayA 采用前后端一体的 Go 服务架构，虽然它提供了极佳的网页控制体验，但它本身只是调度层，真正承担节点加密握手的底层引擎仍是 Xray-core 或 v2ray-core。使用官方 Docker 镜像时，镜像内通常已经打包了可用核心；若走 Linux 原生包管理器部署，则需要单独确认宿主机已安装版本匹配的 Xray-core 可执行文件。',
      ],
      list: [
        '核对 CPU 架构（常见为 `x86_64` / `amd64` 或 `aarch64` / `arm64`），避免下错二进制安装包。',
        '准备至少 128 MB 可用内存与 200 MB 以上剩余磁盘空间，用于存放二进制、数据库及 `geosite`、`geoip` 规则文件。',
        '检查默认端口 `2017`、`20170`、`20171`、`20172` 是否已被其他应用占用。',
        '确认当前账户拥有 `sudo` 权限，并明确这次部署是仅提供显式 HTTP/SOCKS 代理，还是打算进一步开启全机透明代理。',
      ],
      codeBlock: `# 一键核查宿主机架构、防火墙后端与端口占用
uname -m
cat /etc/os-release | grep PRETTY_NAME
which nft iptables
ss -tulnp | grep -E ':(2017|20170|20171|20172)\\b'`,
    },
    {
      id: 'environment',
      heading: '适用环境与两种部署形态对比',
      paragraphs: [
        '本文操作基于 Debian 12 与 Ubuntu 24.04 LTS 验证整理，同样适用于绝大多数运行 systemd 与 Docker Engine 的 Linux 服务器、工控迷你主机及树莓派系统。在决定采用原生安装还是 Docker 容器时，建议优先结合后续是否要频繁迁移机器以及是否需要高权限操作防火墙来权衡。',
        '如果该主机是一台专门充当家庭或工作室网络枢纽的软路由主机，原生 systemd 部署少了一层容器网络隔离，排查内核日志和升级 Xray-core 二进制也更直观；如果该主机同时承载网盘、相册、监控与反向代理等十余个家庭服务，使用 Docker Compose 隔离依赖并统一管理持久化目录 `/etc/v2raya` 会清晰得多。',
      ],
      table: {
        headers: ['对比维度', '原生包管理 / systemd 部署', 'Docker Compose（bridge 显式模式）', 'Docker Compose（host 透明模式）'],
        rows: [
          ['适用目标', '专用 Linux 网关或轻量化桌面', '仅给浏览器、下载器或内网设备提供显式代理', '需接管整机及局域网设备流量的网关/NAS'],
          ['网络权限要求', '按 systemd 服务权限运行', '最低（无需特权，仅映射指定端口）', '较高（需 `host` 网络与网络管理能力）'],
          ['透明代理支持', '完整支持（`iptables`/`nftables`）', '不支持内核透明接管', '支持（需正确传递内核模块与环境变量）'],
          ['升级与回滚便利度', '依赖包管理器或手动备份目录', '拉取新镜像重建即可，回滚极快', '依赖持久化卷，重建时注意瞬时断流'],
        ],
      },
    },
    {
      id: 'steps',
      heading: '详细操作步骤：从零拉起服务到首次登录',
      paragraphs: [
        '在正式创建容器或服务之前，先选定一个专门用来存放配置文件的宿主机目录，例如 `/opt/v2raya/config`，这样既便于统一备份，也能确保未来重装系统或更换镜像版本时订阅与分流脚本不丢失。',
      ],
      ordered: [
        '确认 Docker 与 Docker Compose 插件可用；若打算使用原生部署，先按 v2rayA 官方仓库指南安装最新 Xray-core 与 v2rayA 安装包。',
        '依据本篇后面的实际示例编写 `docker-compose.yml` 文件，明确挂载 `/etc/v2raya` 数据卷，并核对是否处于 `nftables` 默认环境中。',
        '启动容器后立即使用 `docker logs` 或 `systemctl status v2raya` 观察启动输出，确认界面服务已经成功监听在预期地址与 `2017` 端口。',
        '切忌第一时间放行公网访问 `2017` 端口；若机器位于远端机房，先在本地电脑通过 SSH 建立加密本地端口转发隧道。',
        '在浏览器打开 `http://127.0.0.1:2017`（或可信内网 IP 的 `2017` 端口），按照首次向导创建高强度管理员账号与密码。',
        '进入设置页面核对底层核心版本号，确认透明代理状态保持在符合当前规划的模式，再开始导入订阅或测试显式代理端口连通性。',
      ],
    },
    {
      id: 'example',
      heading: '实际操作示例：Ubuntu 24.04 双场景 Compose 与原生服务',
      paragraphs: [
        '下面以一台运行 Ubuntu 24.04 LTS（默认采用 nftables 防火墙框架）的局域网工控机为例，分别给出“仅做显式代理”的最小权限容器配置，以及“预备启用透明代理”的宿主网络配置。你只需根据实际需求挑选其一保存为 `docker-compose.yml` 即可。',
        '如果只是想在局域网内给开发笔记本、容器构建机或下载软件提供 `SOCKS5`/`HTTP` 显式代理，强烈建议选择第一份最小权限方案，它既不会改动宿主机路由表，也能把安全暴露面压到最低。',
      ],
      codeBlock: `# 方案 A：最小权限 bridge 模式（仅提供显式代理，不开启透明代理）
services:
  v2raya:
    image: v2raya/v2raya:latest
    container_name: v2raya
    restart: unless-stopped
    ports:
      - "127.0.0.1:2017:2017"   # 仅本机可访问，配合 SSH 隧道更安全
      - "20170:20170"           # SOCKS5 入站
      - "20171:20171"           # 全局 HTTP 入站
      - "20172:20172"           # 按规则分流 HTTP 入站
    environment:
      - V2RAYA_LOG_FILE=/tmp/v2raya.log
      - V2RAYA_CONFIG=/etc/v2raya
    volumes:
      - /opt/v2raya/config:/etc/v2raya

# 方案 B：host 网络模式（适用于后续在 Debian 12/Ubuntu 24.04 开启透明代理）
# services:
#   v2raya:
#     image: v2raya/v2raya:latest
#     container_name: v2raya
#     restart: unless-stopped
#     privileged: true
#     network_mode: host
#     environment:
#       - V2RAYA_LOG_FILE=/tmp/v2raya.log
#       - V2RAYA_CONFIG=/etc/v2raya
#       - V2RAYA_ADDRESS=192.168.10.20:2017
#       - V2RAYA_NFTABLES_SUPPORT=on
#     volumes:
#       - /lib/modules:/lib/modules:ro
#       - /etc/resolv.conf:/etc/resolv.conf
#       - /opt/v2raya/config:/etc/v2raya`,
      subsections: [
        {
          id: 'example-ssh-tunnel',
          heading: '利用 SSH 端口转发安全访问远端 Web UI',
          paragraphs: [
            '当容器监听地址被收紧为 `127.0.0.1:2017` 后，哪怕服务器在公网上也无人能直接扫描到管理页面。日常需要添加节点或微调规则时，只需在个人电脑终端运行如下 SSH 转发命令，随后直接打开本机浏览器访问 `http://127.0.0.1:2017` 即可完成加密管理。',
          ],
          codeBlock: `# 将本地 12017 端口安全转发至远端主机的 127.0.0.1:2017
ssh -N -L 12017:127.0.0.1:2017 admin@your-linux-host`,
        },
        {
          id: 'example-systemd',
          heading: '原生 systemd 管理与环境变量微调',
          paragraphs: [
            '如果你选择直接把 v2rayA 装在宿主机而非容器内，可以通过 `systemctl edit v2raya` 写入覆盖配置，避免直接改动发行版自带的 unit 主文件导致升级被覆写。例如限制 Web UI 只监听内网网卡，并显式指定底层 Xray-core 路径与日志位置。',
          ],
          codeBlock: `# 执行 sudo systemctl edit v2raya 后加入以下内容
[Service]
Environment="V2RAYA_ADDRESS=192.168.10.20:2017"
Environment="V2RAYA_NFTABLES_SUPPORT=on"
Environment="V2RAYA_V2RAY_BIN=/usr/local/bin/xray"

# 使配置生效并核验状态
sudo systemctl daemon-reload
sudo systemctl restart v2raya
sudo systemctl status v2raya --no-pager`,
        },
      ],
    },
    {
      id: 'config-notes',
      heading: '配置说明：环境变量与默认入站端口职责',
      paragraphs: [
        '理解 v2rayA 几个核心环境变量与端口分工，能避免日后在反向代理、防火墙放行或局域网终端配置里来回猜参数。启动后如果没有通过 `V2RAYA_ADDRESS` 改写绑定地址，Web UI 默认会监听所有网卡的 `2017` 端口，这在缺乏防火墙拦截的云主机上非常危险。',
      ],
      table: {
        headers: ['参数或端口', '默认值 / 示例', '实际作用与建议'],
        rows: [
          ['`V2RAYA_ADDRESS`', '`0.0.0.0:2017`', '控制管理界面监听 IP 与端口；建议改绑 `127.0.0.1` 或可信内网地址'],
          ['`V2RAYA_CONFIG`', '`/etc/v2raya`', '保存订阅、账号口令与路由规则的数据目录，容器务必持久化挂载'],
          ['`V2RAYA_V2RAY_BIN`', '自动探测', '显式指向 `xray` 或 `v2ray` 可执行文件，防止误调旧版内核'],
          ['`V2RAYA_NFTABLES_SUPPORT`', '`off`', '现代 nftables 系统需改为 `on`，避免注入兼容层命令失败'],
          ['`20170` 端口', 'SOCKS5 入站', '支持 TCP 与 UDP 的显式代理端口，适合命令行及局域网工具'],
          ['`20171` 端口', '全局 HTTP 入站', '不经过分流规则，所有请求统一走当前选中的代理出口'],
          ['`20172` 端口', '分流 HTTP 入站', '按当前所选分流模式自动决定直连或代理，适合日常浏览器'],
        ],
      },
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：启动失败与网页打不开',
      paragraphs: [
        '初次部署完成却无法打开管理页面，或启动后核心按钮呈灰色报错状态，通常集中在以下三类原因。排查时先看进程存活状态，再读日志最后十行报错信息，往往比盲目重装容器更快定位根因。',
      ],
      list: [
        '容器反复重启并报核心不存在：检查宿主机挂载是否覆盖了镜像默认路径，或误设了错误的 `V2RAYA_V2RAY_BIN`；可进入容器执行 `which xray` 与 `xray version` 复核。',
        '访问 `http://IP:2017` 超时拒绝：确认 `V2RAYA_ADDRESS` 绑定的 IP 是否确实存在于该主机网卡上，同时核查 `ufw`、`firewalld` 或云安全组是否拦住了内网流量。',
        '局域网其他电脑连不上 `20170`/`20172` 端口：检查是否把端口映射误写成了 `127.0.0.1:20170:20170`，或是否忘记在 v2rayA 网页设置里开启局域网分享与服务主开关。',
        '首次打开网页提示密码已存在：说明旧测试留下的持久化目录 `/opt/v2raya/config` 里仍保存着历史数据库；如确实无人知晓旧口令，停止服务后执行带 `--reset-password` 参数的命令即可重新初始化，不必粗暴删库。',
      ],
    },
    {
      id: 'security',
      heading: '安全注意事项：收口控制面与特权边界',
      paragraphs: [
        '不少新手在家庭路由器里做端口映射时，为了出门方便顺手把 `2017` 端口转到了公网，这是整套方案中风险最高的操作。v2rayA 控制面板掌握着机场订阅链接、管理员凭证以及直接下发内核防火墙规则的能力，一旦遭弱口令爆破或未修复接口漏洞波及，损失远超单台主机被入侵。',
      ],
      list: [
        '不要在无加密 HTTP 通道的公网环境暴露 `2017` 管理端口，远程管理统一走 WireGuard、Tailscale 或 SSH 隧道。',
        '首次初始化管理员密码应使用 12 位以上大小写字母、数字与符号组合，避免沿用 `admin` 或简单生日数字。',
        '在非透明代理场景下坚持使用 `bridge` 网络与端口映射，不要习惯性为每个容器加上 `privileged: true`。',
        '定时检查宿主机 `/tmp/v2raya.log` 与 Docker 日志轮转策略（`max-size`），防止详尽调试日志塞满小容量闪存盘。',
      ],
    },
    {
      id: 'summary',
      heading: '总结与下一步配置衔接',
      paragraphs: [
        '完成安装与首次 Web UI 安全初始化后，你的 Linux 主机已经具备了一个稳定可控、支持多协议底层核心的显式代理入口。此时无需急着立刻打开透明代理，先利用 `20170` 与 `20172` 端口配合 curl 或桌面浏览器确认基础连通性，远比一步到位改写防火墙更容易排错。',
        '接下来可以进入订阅导入与 RoutingA 分流编写环节，为不同内网终端规划精确的直连与代理规则；如果后续确认要把这台机器升级为全屋网关，再结合宿主机 `nftables` 模块状态切入 TProxy 透明代理。',
      ],
    },
  ],
  faq: [
    {
      q: '在 Docker Compose 里运行 v2rayA 时，如果不启用透明代理需要挂载内核模块吗？',
      a: '完全不需要。只要你只使用 20170、20171 与 20172 这三个显式代理端口，而不打算让容器向宿主机写入 iptables 或 nftables 拦截规则，就可以省去 privileged 特权模式、host 网络以及 /lib/modules 只读挂载，改用最常规的 bridge 桥接网络与端口映射，安全隔离性更好。',
    },
    {
      q: '为什么官方 Docker 文档示例里经常把 V2RAYA_V2RAY_BIN 显式指定为 xray？',
      a: '因为 v2rayA 既支持 v2ray-core 也支持 Xray-core，而当前主流机场广泛使用的 VLESS 与 Reality 传输特性主要依托 Xray-core 提供完整兼容。显式设置该环境变量可以防止容器或宿主机里同时存在多套核心时误选到功能较旧的分支，减少导入新协议节点时出现握手失败的概率。',
    },
    {
      q: 'Web 管理界面打开后提示必须创建管理员账户，这会影响显式代理端口使用吗？',
      a: '不会影响后续使用，这只是 v2rayA 强制的安全初始化机制。必须在首次访问时设定管理员用户名与强口令并登录后台，才能解锁订阅导入、设置调整以及启动代理服务的主开关。在服务尚未于界面中点击左上角启动之前，20170 至 20172 端口不会对外正常转发代理流量。',
    },
  ],
  relatedLinks: [
    { label: '返回 v2rayA 详情页', path: '/clients/v2raya/' },
    { label: '下一篇：订阅导入与 RoutingA', path: '/clients/v2raya/subscription-import-and-routinga/' },
    { label: 'Linux 客户端专题页', path: '/clients/linux/' },
    { label: '对比无界面内核 Mihomo', path: '/clients/mihomo/' },
  ],
};
