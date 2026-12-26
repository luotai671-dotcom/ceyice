export default {
  code: 'CY-CT-MHM1',
  clientId: 'mihomo',
  seriesOrder: 1,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/mihomo/',
  activeNavPath: '/clients/',
  url: '/clients/mihomo/linux-install-and-systemd-daemon/',
  category: 'Mihomo',
  badge: '守护部署',
  verifiedAt: '2026-12-26',
  title: 'Mihomo Linux 无桌面安装与 systemd 最小权限守护实战',
  seoTitle: 'Mihomo Linux 无桌面安装与 systemd 最小权限守护实战｜机场测一测',
  metaDescription: '面向 Linux 服务器与软路由，详述 Mihomo 二进制架构甄别、SHA256 哈希核验、专用非登录账号创建以及基于 systemd AmbientCapabilities 的稳定守护配置。',
  summary: '在没有图形桌面的 Debian、Ubuntu 或树莓派主机上部署 Mihomo 内核，不能简单丢进后台了事。本篇完整梳理架构与指令集匹配、目录权限隔离、systemd 单元编写、配置预检、journald 日志观测与常见启动排障，让服务长期稳妥常驻。',
  geoSnapshot: {
    whatIsIt: '针对无桌面 Linux 主机的 Mihomo 单文件二进制部署与 systemd 服务化运维指南，强调最小权限网络能力授权与启动前校验流程。',
    publicFacts: '官方发行包托管于 MetaCubeX/mihomo 的 GitHub Releases；Go 编译产物区分 amd64 的 v3 与 v1（compatible）指令集级别及 arm64、armv7 等架构；systemd 支持通过 AmbientCapabilities 精细授予网络能力。',
    checkFocus: '核查宿主机 CPU 是否支持 AVX2 指令集、/usr/local/bin/mihomo 校验哈希是否吻合官方发布清单、53 与 7890/9090 端口是否冲突以及工作目录属主权限。',
    basis: '依据 MetaCubeX/mihomo 官方发布说明、wiki.metacubex.one 命令行参数文档与 Linux systemd capabilities 规范整理。',
    unknowns: '不同发行版与云厂商定制镜像对 SELinux、AppArmor 及默认防火墙策略的裁剪差异较大，实际启动报错需结合目标主机日志逐项定位。'
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备与架构核查清单',
      paragraphs: [
        '把代理内核放进生产型开发机或家庭网关之前，先花两分钟摸清宿主机的硬件与系统底牌，能省去后续一半的折腾。与带有图形向导的桌面客户端不同，Mihomo 是纯命令行可执行程序，一旦选错处理器微架构变体或者忽略了默认目录权限，终端只会在启动瞬间吐出一行报错便直接退出。',
        '在动手拉取发行包前，请通过 SSH 登录目标主机并确认具备 sudo 提权条件、稳定的基础网络连通性以及 gzip 或 unzip 等解压工具。若计划在后续教程中启用虚拟网卡或透明转发，还需提前确认当前内核是否包含 tun 模块以及系统防火墙后端类型。'
      ],
      list: [
        '核对发行版与 init 系统：确保系统运行 systemd（Debian 10+、Ubuntu 20.04+、Fedora、Arch Linux 均默认采用），可通过 ps -p 1 -o comm= 验证 PID 1 进程名。',
        '确认处理器架构：运行 uname -m，常见返回为 x86_64（对应 amd64）或 aarch64（对应 arm64），老旧 32 位 ARM 盒子可能显示 armv7l。',
        '辨别 x86-64 微架构级别：对 amd64 主机检查 grep -m1 -o avx2 /proc/cpuinfo，有输出即可使用默认 v3 优化构建，无输出必须改选 v1 或 compatible 兼容包。',
        '检查端口占用情况：使用 ss -tulnp 留意 7890、9090、1053 以及 53 端口是否已被 docker-proxy、nginx 或 systemd-resolved 等进程提前占用。',
        '准备最小可用配置草稿：提前备妥可信的代理节点参数或机场提供的兼容订阅地址，切勿从来源不明的论坛直接粘贴整份未经审阅的脚本。'
      ]
    },
    {
      id: 'env',
      heading: '适用环境与构建版本对照',
      paragraphs: [
        '本方案专为无桌面 Linux 服务器、内网构建机、树莓派、N1 或 X86 小主机旁路由设计。若你使用的是一台配备显示器的日常办公电脑并希望点击托盘图标切换节点，转去了解 Clash Verge Rev 等桌面前端会更契合习惯；而当设备需要开机无人工干预自动拉起、长期稳定转发并接受版本控制管理时，独立 Mihomo 搭配 systemd 才是更干净的架构选择。',
        '官方 GitHub Releases 页面通常同时列出十余种 Linux 归档文件，命名规则直观体现平台、架构、指令集与编译选项。下表整理了日常最容易混淆的四类选择，下载前请逐一比对。'
      ],
      table: {
        headers: ['主机类型示例', 'uname -m 输出', '推荐选用的发行包标识', '常见误选后果与注意点'],
        rows: [
          ['近十年主流物理服务器与云主机', 'x86_64（含 AVX2）', 'linux-amd64（或显式 v3）', '若误下 arm64 包会提示无法执行二进制格式'],
          ['老款 Xeon、低端工控机或裁剪虚拟 CPU', 'x86_64（无 AVX2）', 'linux-amd64-v1 / compatible', '误装 v3 构建将在启动时触发非法指令核心转储'],
          ['树莓派 4/5、ARM 云主机、64 位软路由', 'aarch64', 'linux-arm64', '须确认操作系统本身为 64 位用户态而非 32 位镜像'],
          ['较早 32 位 ARM 嵌入式板卡', 'armv7l', 'linux-armv7', '需留意闪存余量，规则集强烈建议改为 mrs 二进制格式']
        ]
      }
    },
    {
      id: 'steps',
      heading: '详细操作步骤：从下载校验到服务上线',
      paragraphs: [
        '整个部署过程按“获取校验、账号隔离、目录初始化、单元测试、守护托管”五段推进，每一步都有明确的验收命令。遵循这一顺序的最大好处是，哪怕中间遇到权限或缩进失误，也能立刻把故障定位在单一环节里，而不必面对一个不断崩溃重启的黑盒服务。',
        '建议把可执行文件放在 /usr/local/bin/mihomo，把配置、规则缓存与面板静态资源集中归档到 /etc/mihomo 或 /var/lib/mihomo。这里我们采用清晰紧凑的 /etc/mihomo 作为工作目录（通过 -d 参数显式指定），同时将二进制文件属主保留为 root 并设为 755 权限，避免服务账号被篡改主程序本体。'
      ],
      list: [
        '第一步：前往 github.com/MetaCubeX/mihomo/releases 核对最新稳定版本标签，下载对应架构的 .gz 压缩包以及同版本的校验信息，避免拉取来源可疑的镜像加速站点文件。',
        '第二步：使用 sha256sum 对比本地压缩包哈希与官方发布页面公布数值，确认字节完全一致后再执行解压与安装动作。',
        '第三步：创建不可登录的专用系统账号 mihomo（useradd --system --no-create-home --shell /usr/sbin/nologin mihomo），为后续最小权限运行打好隔离基础。',
        '第四步：建立 /etc/mihomo 配置目录及 ui 子目录，放入基础 config.yaml 后将目录属主交予 mihomo:mihomo，同时收紧主配置文件权限为 640 防止同机其他普通账号偷窥订阅令牌。',
        '第五步：在写入 systemd 之前，先以 sudo -u mihomo /usr/local/bin/mihomo -t -d /etc/mihomo -f /etc/mihomo/config.yaml 执行语法与路径预检，确认终端返回测试成功信息。',
        '第六步：创建 /etc/systemd/system/mihomo.service 单元文件，配置按需网络能力、文件描述符上限与自动重启策略，然后执行 systemctl daemon-reload 与 systemctl enable --now mihomo。',
        '第七步：利用 systemctl status mihomo 与 journalctl -u mihomo -n 50 --no-pager 核验守护状态，并确认监听端口已按预期绑定到回环或指定内网地址。'
      ]
    },
    {
      id: 'example',
      heading: '实际操作示例：终端命令与 systemd 单元模板',
      paragraphs: [
        '下面以一台配备 Ubuntu 24.04 x86_64（支持 AVX2）的无桌面实验机为例，演示从验证压缩包、建立系统账号到编写加固版 systemd 服务单元的完整命令序列。实际操作时请将示例版本号与校验值替换为官方发布页当前展示的真实值。',
        '值得特别留意的是单元文件中的 AmbientCapabilities 与 CapabilityBoundingSet 组合。借助 Linux 内核能力机制，我们不必把整套代理程序裸跑在完整 root 身份下，只需精准放开创建虚拟网卡与修改路由所需的 CAP_NET_ADMIN、绑定低位端口（例如 53 端口）所需的 CAP_NET_BIND_SERVICE，以及部分透明转发场景涉及的 CAP_NET_RAW。'
      ],
      codeBlock: `# 1. 确认架构与 AVX2 指令集支持
uname -m
grep -m1 -o avx2 /proc/cpuinfo || echo "未检测到 AVX2，请改用 v1/compatible 构建"

# 2. 假设已从官方 Releases 下载 mihomo-linux-amd64-v3-<ver>.gz
sha256sum mihomo-linux-amd64-v3-<ver>.gz
gzip -d mihomo-linux-amd64-v3-<ver>.gz
sudo install -m 0755 -o root -g root mihomo-linux-amd64-v3-<ver> /usr/local/bin/mihomo
/usr/local/bin/mihomo -v

# 3. 创建无登录 Shell 专用系统用户并准备目录
sudo useradd --system --no-create-home --shell /usr/sbin/nologin mihomo
sudo mkdir -p /etc/mihomo/ui
sudo chown -R mihomo:mihomo /etc/mihomo
sudo chmod 0750 /etc/mihomo

# 4. 写入最小可验证的 config.yaml 后收紧权限并预检
sudo chmod 0640 /etc/mihomo/config.yaml
sudo chown mihomo:mihomo /etc/mihomo/config.yaml
sudo -u mihomo /usr/local/bin/mihomo -t -d /etc/mihomo -f /etc/mihomo/config.yaml

# 5. 编写 /etc/systemd/system/mihomo.service
sudo tee /etc/systemd/system/mihomo.service > /dev/null <<'EOF'
[Unit]
Description=Mihomo Proxy Daemon
Documentation=https://wiki.metacubex.one/
After=network-online.target nss-lookup.target
Wants=network-online.target

[Service]
Type=simple
User=mihomo
Group=mihomo
WorkingDirectory=/etc/mihomo
Environment="SAFE_PATHS=/etc/mihomo"
ExecStart=/usr/local/bin/mihomo -d /etc/mihomo -f /etc/mihomo/config.yaml
ExecReload=/bin/kill -HUP $MAINPID
Restart=on-failure
RestartSec=5s
LimitNOFILE=1048576

# 最小必要网络能力与基础沙箱加固
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_NET_RAW
CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_NET_RAW
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ReadWritePaths=/etc/mihomo

[Install]
WantedBy=multi-user.target
EOF

# 6. 重载 systemd 配置并启动守护服务
sudo systemctl daemon-reload
sudo systemctl enable --now mihomo
sudo systemctl status mihomo --no-pager`
    },
    {
      id: 'config-notes',
      heading: '配置说明：核心启动参数与沙箱选项解析',
      paragraphs: [
        'Mihomo 命令行入口保持得非常克制，日常运维主要围绕四个核心标志展开，配合 systemd 单元内的路径约束与文件句柄限制，可以有效降低高并发连接下的异常概率。下表逐项说明这些参数的实际行为以及调整建议。'
      ],
      table: {
        headers: ['参数或单元指令', '典型取值', '核心作用说明', '误配风险提示'],
        rows: [
          ['-d <目录>', '/etc/mihomo', '指定工作目录（HomeDir），用于存放缓存数据库、Geo 规则文件及相对路径资源', '若工作目录只读，缓存写入与自动更新规则将失败'],
          ['-f <文件>', '/etc/mihomo/config.yaml', '显式指定主配置文件绝对路径，便于多实例部署', '混用相对路径时受 WorkingDirectory 影响易找错文件'],
          ['-t', '无参数标志', '仅执行配置解析与字段校验，完成后立刻退出而不占用端口', '忽略测试直接上线容易因单个缩进错误引发反复重启'],
          ['-v', '无参数标志', '输出当前内核版本号、Go 工具链信息与架构标识', '排查兼容性与上报问题前应先留存该命令输出'],
          ['SAFE_PATHS', '/etc/mihomo', '限定 RESTful API 热重载接口允许读取的配置文件白名单目录', '未设置时通过 API 指定外部路径会被安全校验拒绝'],
          ['LimitNOFILE', '1048576', '抬高进程最大打开文件描述符数量，应对大量并发 TCP/UDP 套接字', '默认值过低时高负载旁路由容易触发 too many open files'],
          ['ProtectSystem=strict', 'strict', '将除 ReadWritePaths 外的大部分系统路径以只读方式挂载给服务进程', '若后续将 UI 或规则缓存移至新目录，须同步加入 ReadWritePaths']
        ]
      }
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：启动即退与权限拒接排查',
      paragraphs: [
        '刚完成服务化部署时，最典型的挫败感莫过于 systemctl status 显示 activating (auto-restart) 甚至 failed。其实只要借助 journalctl -u mihomo -b --no-pager 翻看最后二十行输出，绝大多数故障都会明明白白地指出根因。',
        '第一种高频报错是 status=4/NOPERMISSION 或 Operation not permitted，这往往是因为系统开启了非默认安全模块，或者某些精简容器环境禁用了 AmbientCapabilities。遇到这种情况，先确认宿主机内核与 Docker 运行参数是否剥夺了 NET_ADMIN 能力，再核对 /etc/mihomo 及其下缓存文件是否真的归属 mihomo 账号。',
        '第二种常见状况是 bind: address already in use。当混合端口、控制端口或 DNS 监听端口被旧进程抢占时，直接运行 sudo ss -tulnp | grep -E "7890|9090|53" 就能揪出占用者。例如 Ubuntu 桌面或云镜像普遍自带 systemd-resolved 监听本地 127.0.0.53:53，此时要么让 Mihomo 的 DNS 改听 1053 等非特权高位端口，要么妥善调整 systemd-resolved 的 stub listener 配置。',
        '第三种则是启动瞬间抛出 Illegal instruction，几乎百分之百意味着在缺乏 AVX2 的老旧 CPU 上误运行了 v3 优化包，直接替换为 official Releases 中的 v1 或 compatible 变体即可根治。此外，首次启动如果卡在下载 GeoIP 或 GeoSite 数据库，多半是主机直连 GitHub 超时所致，应先离线预置规则文件或确认本地解析环境正常。'
      ]
    },
    {
      id: 'security',
      heading: '安全注意事项：最小权限与控制面收敛',
      paragraphs: [
        '相比偶尔打开使用的桌面软件，常驻 Linux 服务器或家庭主干网上的代理守护进程暴露时间极长，任何一个小疏忽都会被自动化扫描工具放大。在把服务设为开机自启之后，务必复核下面四道安全基线。',
        '其一是坚决不要把未加认证的 external-controller 绑定到 0.0.0.0 并暴露在公网安全组上，控制台接口应优先绑定 127.0.0.1:9090 或仅对受控管理网段开放，并设定足够长度的随机 secret。其二是定期清理下载目录中的旧压缩包与临时明文节点笔记，确保 /etc/mihomo/config.yaml 始终保持 640 或更严格权限，避免其他系统账户读取订阅链接。',
        '其三是警惕第三方“一键安装脚本”。网上不少自动脚本会直接下载未验证来源的二进制、关闭宿主防火墙、顺带写入可疑定时任务或以 root 身份全网卡放开代理端口。自己理解上述二十行命令手动部署一次，既能确信二进制来源干净，日后排障也心中有数。其四是记住 Mihomo 遵循 GPL-3.0-or-later 开源许可并带有非关联项目命名限制，勿随意信任改头换面的闭源二次打包版。'
      ]
    },
    {
      id: 'summary',
      heading: '总结与下一步编排建议',
      paragraphs: [
        '完成上述流程后，你的 Linux 主机就已经具备了一套来源可验、权限隔离、自动拉起且日志可查的 Mihomo 常驻服务底座。这种“核心程序与桌面外观彻底解耦”的部署方式，不仅内存占用极低，还为后续的版本升级、故障回滚与配置模板化打下了坚实基础。',
        '不过，此时它还只是运行在最小骨架配置下。接下来你可以继续阅读本系列的第二篇教程，系统掌握 YAML 配置分段结构、VLESS Reality 节点字段核对与 proxy-providers 动态订阅分离技巧，再逐步叠加 Fake-IP DNS 优化与透明代理转发能力。'
      ]
    }
  ],
  faq: [
    {
      q: '用 systemd 托管 Mihomo 时，ExecReload 发送 HUP 信号是否一定能热重载全部配置？',
      a: '并非所有底层改动都适合靠单一信号无痛生效，尤其涉及入站监听端口变更、TUN 虚拟网卡新建或权限边界调整时，完整重启或通过 RESTful 接口调用 PUT /configs 更为直观可控。日常变更后应先运行 mihomo -t 做预检，再观察 journald 日志确认新参数实际加载且未出现旧连接阻塞。'
    },
    {
      q: '为什么我在老旧 VPS 上执行 mihomo -v 立刻提示 Illegal instruction？',
      a: '这是因为 Go 语言默认 v3 编译的 amd64 二进制依赖 AVX2 等现代处理器指令集，而部分早期云主机或宿主机屏蔽指令集透传的虚拟化环境只支持基础 x86-64 指令。解决方法很简单，前往官方 Releases 改下带 v1 或 compatible 标识的 amd64 归档包重新安装即可。'
    },
    {
      q: '同一台服务器上能不能同时跑两个独立的 Mihomo systemd 实例？',
      a: '完全可以，只要做好三处隔离：分别为两个实例准备独立的工作目录（-d 参数）与配置文件（-f 参数）、错开 mixed-port/tproxy-port/external-controller/dns 监听端口、以及使用不同的 systemd 服务名和防火墙标记。如果双方都试图抢占同一个 TUN 设备名或默认路由表，就会发生严重冲突。'
    },
    {
      q: 'Debian 或 Ubuntu 开启 ProtectSystem=strict 后为什么面板自动更新失败？',
      a: '该沙箱选项会把系统绝大部分目录设为只读挂载，只有明确列在 ReadWritePaths 里的路径才允许写入。如果你把外部 Web UI 或自定义规则集存放在 /opt/mihomo-ui 等工作目录之外的位置，务必把对应目录也补写进 ReadWritePaths 并赋予 mihomo 用户写权限，否则下载更新会因只读文件系统报错。'
    }
  ],
  relatedLinks: [
    { label: 'Mihomo 客户端档案总览', path: '/clients/mihomo/' },
    { label: 'YAML 配置与 VLESS Reality 实战', path: '/clients/mihomo/yaml-config-and-vless-reality/' },
    { label: 'Fake-IP DNS 与 GeoSite 规则编排', path: '/clients/mihomo/fakeip-dns-and-geosite-rules/' },
    { label: 'Linux 客户端专题导览', path: '/clients/linux/' },
    { label: 'Clash Verge Rev 桌面端参考', path: '/clients/clash-verge-rev/' }
  ]
};
