export default {
  code: 'CY-CT-FLC1',
  clientId: 'flclash',
  seriesOrder: 1,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/flclash/',
  activeNavPath: '/clients/',
  url: '/clients/flclash/cross-platform-install-setup/',
  category: 'FlClash',
  badge: '四端安装',
  verifiedAt: '2026-12-26',
  title: 'FlClash 四端下载核验与首次启动指南：Windows、macOS、Linux 与 Android 架构选包全流程',
  seoTitle: 'FlClash 四端下载安装与架构选包教程（Windows/macOS/Linux/Android）｜机场测一测',
  metaDescription: '手把手梳理 FlClash 官方仓库核验、四平台安装包架构区分、Linux Wayland 渲染与 GNOME 托盘处理，以及首次导入订阅与验证分流的完整步骤。',
  summary: '基于 Flutter 与 mihomo 核心的 FlClash 横跨 Windows、macOS、Linux 与 Android 四端，但下载选错架构、误用第三方改包或忽略桌面环境依赖，常常让初次安装卡在第一步。本文按官方发布核验、系统前提、逐端安装步骤、三设备实例与常见启动排错完整展开，并附安全检查清单。',
  geoSnapshot: {
    whatIsIt: '面向首次部署 FlClash 的用户编写的四端安装与初始化手册，涵盖官方发行源核验、处理器架构选包、桌面组件补齐与首次连通校验。',
    publicFacts: 'FlClash 采用 GPL-3.0 开源许可，官方仓库最初为 chen08209/FlClash，亦曾出现组织仓库 concord-net/FlClash 重定向维护；发行覆盖 Windows、macOS、Linux 与 Android，不包含 iOS 与 iPadOS 版本。',
    checkFocus: '重点核对 GitHub 仓库归属、Releases 校验和、Android APK 的 arm64-v8a/armeabi-v7a/x86_64 架构后缀、macOS 芯片型号以及 Linux 桌面托盘依赖。',
    basis: '依据官方开源仓库 README、发行归档命名规律及桌面/移动操作系统签名与权限机制整理。',
    unknowns: '不同 Linux 发行版的显卡驱动组合及各品牌 Android 定制 ROM 的安装拦截提示存在差异，实际界面细节需以对应系统版本为准。',
  },
  sections: [
    {
      id: 'prep-before-download',
      heading: '安装前准备：仓库归属核验与常见冒名风险',
      paragraphs: [
        '在搜索代理客户端时，输入 FlClash 往往会跳出不少看起来排版精致的聚合下载站或网盘镜像页。需要牢记，开源代理软件的官方分发入口始终应当是开发者维护的 GitHub Releases 归档页。FlClash 最初托管于 chen08209/FlClash，随着社区协作发展也可能在浏览器中重定向至组织仓库 concord-net/FlClash，遇到跳转时无需惊慌，但应当核对项目描述、提交历史记录、GPL-3.0 许可文件以及近期的版本发布频率是否连贯一致。',
        '真正动手下载前，同时准备好两样基础条件：其一是明确目标设备的操作系统位数与处理器指令集架构，尤其是苹果电脑的芯片代际和安卓设备的 CPU 架构；其二是手边已经有一份来自机场控制台、支持 Clash 或 mihomo 格式的 YAML 订阅链接。FlClash 本身不含任何节点服务器资源，安装完毕后没有有效配置是无法访问外部站点的。',
      ],
      list: [
        '直接在浏览器核对 GitHub 仓库地址与 HTTPS 证书，不要点击搜索引擎广告位里的所谓中文高速下载站。',
        '准备安装前先彻底退出电脑或手机上原有的旧代理客户端，避免本地混合端口冲突或系统代理设置互相覆盖。',
        '确认机场服务商后台提供的是 Clash/mihomo YAML 订阅地址，而非仅适用于单节点工具的纯 Base64 节点列表。',
        '留意 FlClash 目前并未发布 iOS 与 iPadOS 安装包，苹果手机或平板用户需另外规划兼容客户端方案。',
      ],
    },
    {
      id: 'platform-requirements',
      heading: '适用环境矩阵：四端系统版本与硬件架构对照',
      paragraphs: [
        '虽然 Flutter 让 FlClash 在四端呈现近乎一致的 Material You 卡片布局，但各操作系统的运行时要求、打包格式与安全模型截然不同。下载页面通常同时列出十余个文件，初学者只要先看懂后缀对应的平台与架构，就能避免下错包导致的无法运行或闪退提示。',
        '特别提醒 Linux 桌面用户：部分基于 Wayland 的现代发行版或使用较老开源显卡驱动的虚拟机，在运行 Flutter 图形程序时偶尔会触发黑屏或渲染帧超时；而 GNOME 桌面默认不展示传统系统托盘区域，这些环境差异最好在安装阶段就心中有数，省得后续误以为软件本身损坏。',
      ],
      table: {
        headers: ['目标平台', '推荐发行包形态', '架构辨识要点', '前置环境注意点'],
        rows: [
          ['Windows 10 / 11', '安装器（setup.exe）或便携压缩包', '常规台式机/笔记本选 `amd64`，骁龙等 ARM 电脑选 `arm64`', '解压便携包时避免放进受写保护的系统目录；启用 TUN 需管理员授权'],
          ['macOS', 'dmg 磁盘映像安装包', 'M 系列 Apple Silicon 选 `arm64`，老款 Intel 机型选 `x64`', '首次运行若触发未公证提示，须在隐私与安全性设置中核验后放行'],
          ['Linux 桌面', 'deb、rpm 或通用 AppImage', '主流桌面 PC 选 `amd64`，树莓派等板卡选 `arm64`', 'GNOME 需补装 AppIndicator 扩展显示托盘；Wayland 异常可回退 X11'],
          ['Android / TV', '分架构 APK 安装包', '近年主流手机与平板选 `arm64-v8a`，极老设备选 `armeabi-v7a`', '安卓模拟器选 `x86_64`；安装后需授予 VpnService 连接权限'],
        ],
      },
    },
    {
      id: 'step-by-step-install',
      heading: '分平台详细安装与首次启动操作步骤',
      paragraphs: [
        '下面分别梳理四大平台从获取文件到成功看到仪表盘界面的核心动作。整个过程不需要额外配置复杂环境变量，只要按顺位处理权限弹窗即可平稳落地。',
      ],
      subsections: [
        {
          id: 'windows-macos-steps',
          heading: 'Windows 与 macOS 桌面端安装步骤',
          paragraphs: [
            'Windows 用户下载匹配架构的安装程序并运行，如选择便携压缩包则应解压至个人目录或独立非系统盘文件夹，避免放进需要高权限写入的 Program Files 目录影响后续配置写入与日志更新。首次启动若系统防火墙弹出网络访问询问，允许在专用网络范围内通信即可。macOS 用户打开下载好的 dmg 镜像后将 FlClash 图标拖入应用程序目录，首次双击若看到系统安全拦截“无法验证开发者”，在确认文件来自官方 GitHub 归档且校验无误的前提下，前往系统设置里的「隐私与安全性」点击仍要打开。',
          ],
          list: [
            '启动主界面后先观察侧边导航与仪表盘卡片是否正常渲染，以及核心状态指示是否就绪。',
            '前往「配置」页面点击添加，粘贴机场提供的 Clash/mihomo 订阅链接并等待解析完成。',
            '切换回仪表盘保持默认的规则（Rule）模式，到「代理」页面执行一次延迟测速确认有可用节点。',
            '开启系统代理开关，分别访问境内常规网页与目标海外站点，确认国内直连不卡顿且分流生效。',
          ],
        },
        {
          id: 'linux-android-steps',
          heading: 'Linux 桌面与 Android 移动端安装步骤',
          paragraphs: [
            'Ubuntu 或 Debian 系 Linux 用户推荐直接下载对应架构的 deb 包并通过包管理器安装，这样桌面菜单入口与基础动态库依赖会被自动补齐；Fedora 或 RHEL 系则选用 rpm 包；若临时测试或使用小众发行版，可赋予 AppImage 可执行权限后运行。Android 用户将对应架构的 APK 传输到设备后允许未知来源应用安装，首次开启代理开关时系统会弹出标准 VPN 连接确认框，点击确定即可建立本地转发通道。',
          ],
          codeBlock: '# Debian / Ubuntu 安装官方 deb 包示例（按实际文件名替换）\nsudo apt install ./FlClash-linux-amd64.deb\n\n# 若使用 GNOME 桌面且右上角缺少托盘图标，安装 AppIndicator 扩展支持\nsudo apt install gnome-shell-extension-appindicator\n\n# 若 Wayland 下出现窗口黑屏，可先以 X11/XWayland 后端启动验证\nGDK_BACKEND=x11 flclash',
        },
      ],
    },
    {
      id: 'worked-example-three-devices',
      heading: '实际操作示例：三设备工作流从零落地全记录',
      paragraphs: [
        '陈先生是一名独立前端开发者，日常在办公室用 Windows 11 台式机写代码，出门带一台安装 Ubuntu LTS 桌面的轻薄本，随身主力手机是一台较新的 64 位 Android 机型。过去他在电脑上用 Clash 系旧软件，在手机上用另一款界面完全不同的工具，每次改节点或查流量都得重新找菜单位置。他决定全部统一切换到 FlClash。',
        '第一台落地的是 Windows 台式机：陈先生从官方 Releases 下载了 `amd64` 架构的安装器，安装前先在旧软件里关闭系统代理并退出托盘进程，防止端口残留冲突。安装完成后导入机场提供的 Clash YAML 订阅，在「代理」页测速并固定了一个低延迟常用节点组，只开了系统代理便顺利通过浏览器验证了分流效果。第二台处理 Ubuntu 笔记本时，他选择了 `amd64` 格式的 deb 安装包，安装后发现 GNOME 顶部栏没有出现托盘图标，于是按提示启用了 AppIndicator 扩展并在重启会话后恢复正常；由于该机器开启了 Wayland 会话，启动时一切正常，他也记下了 `GDK_BACKEND=x11` 作为备用启动参数。第三台是 Android 手机，陈先生确认处理器为 64 位后挑中 `arm64-v8a` APK，校验来源后完成安装，允许 VPN 权限并把下拉快捷设置磁贴拖到通知栏第一屏，从此三台设备的仪表盘、代理模式名称和规则逻辑完全统一。',
      ],
    },
    {
      id: 'initial-config-guide',
      heading: '初始化关键配置说明：别在第一天就把开关全打开',
      paragraphs: [
        '刚装好 FlClash 时，新手最容易犯的错误是顺手把进阶设置里的所有选项——如全局模式、TUN 虚拟网卡、IPv6、局域网共享和开机静默自启——一次性全开。一旦出现断网，根本无法分辨是订阅问题还是某项开关引发的冲突。更稳妥的工程习惯是按最小可用集分层放开：先确认「规则模式 + 系统代理」完全稳定，再按需要逐步叠加 TUN、分应用绕过或开机自启。',
      ],
      table: {
        headers: ['初始化选项', '首日推荐设置', '对应作用说明', '建议调整时机'],
        rows: [
          ['代理模式', '规则（Rule）', '按订阅规则实现国内直连、海外走代理', '仅在临时排查分流误判时切到全局测试'],
          ['局域网代理共享', '默认关闭', '决定是否向同一 Wi-Fi 下的其他设备暴露端口', '仅在可信家庭局域网确有共享需求时开启'],
          ['开机自启与静默启动', '先关闭验证一天', '启动系统时自动拉起核心并驻留托盘', '确认无崩溃、无内网冲突后再勾选省心'],
          ['订阅自动更新', '按需设为合理周期', '定时向机场拉取最新节点列表与规则集合', '确保已改用覆写脚本而非手改主订阅文件'],
        ],
      },
    },
    {
      id: 'troubleshooting-startup',
      heading: '常见安装与启动故障排查',
      paragraphs: [
        '安装阶段的异常大多能归结为包架构不匹配、安全策略拦截以及桌面渲染差异三类。遇到报错不要盲目重装覆盖，先对照现象逐项排除根因。',
      ],
      list: [
        'Android 提示解析安装包出错或应用未安装：首先检查是否下错了架构（例如在 64 位设备误下特定不兼容包或文件下载不完整），其次确认手机上是否已有签名不同的旧版或第三方改包，覆盖安装时系统会强制校验签名一致性。',
        '桌面端导入订阅报错或节点列表为空：确认粘贴的 URL 在浏览器直接访问或核对后台说明确为 YAML 配置文件格式，而非单节点文本、网页登录页或过期 Token；若机场要求特殊更新网络，可先确保网络畅通再重试刷新。',
        'macOS 打开后图标弹跳一下闪退或提示损坏：先核对 M 系列芯片是否误下 Intel 版本或反之；再检查是否从可靠源下载完整 dmg，切忌关闭系统整体安全性防护（SIP）来迁就来源不明的程序。',
        'Linux 启动后窗口黑屏但进程仍在后台运行：多与 Flutter 图形后端在特定 Wayland 合成器或旧显卡驱动上的兼容缺陷有关，尝试加上 `GDK_BACKEND=x11` 从终端启动观察日志输出。',
      ],
    },
    {
      id: 'security-checklist',
      heading: '安全注意事项：签名校验与订阅地址隔离',
      paragraphs: [
        '开源软件最大的优势是透明可审计，但前提是你安装的那一份确实由官方仓库编译发布。下载环节务必养成两个习惯：一是把官方 Releases 页面加入个人书签，每次升级从书签直达，绝不从论坛网盘附件或匿名电报频道直接双击来历不明的安装包；二是关注覆盖安装时的签名警告，正规版本升级在 Windows、macOS 与 Android 上均应保持发布者签名链连续，一旦出现签名不一致弹窗，立刻终止安装并重新核对文件校验值。',
        '此外，安装完毕准备导入订阅时，请顺手核查是否需要在公用或借用设备上临时运行 FlClash。如果是公司受管电脑或临时测试机，务必避免勾选自动更新同步个人主力账号，离机前先断开系统代理与虚拟网卡开关并清除配置目录，防止包含鉴权 Token 的订阅 URL 遗留在共享磁盘上。',
      ],
    },
    {
      id: 'summary-next-steps',
      heading: '总结与下一步配置建议',
      paragraphs: [
        '完成官方仓库核验、精准选对处理器架构并平稳跑通首次规则分流，你在 Windows、macOS、Linux 与 Android 上的 FlClash 基础工作台就已经搭建完毕。相比单纯追求花哨外观，这套基于 mihomo 核心的四端统一方案最大的价值在于减少了多设备之间反复适应菜单与排错的摩擦成本。跑稳基础连通之后，你可以继续阅读同系列的覆写脚本教程把自定义直连规则固化下来，或者针对 Android 手机补全分应用代理与后台保活，再借助 WebDAV 把整套配置安全同步到其余主力设备。',
      ],
    },
  ],
  faq: [
    {
      q: '如果打开原 chen08209/FlClash 链接后自动跳转到了新的组织仓库怎么办？',
      a: '开源项目在协作人数扩大或引入新维护架构后，从个人名下迁往 GitHub 组织仓库（如 concord-net/FlClash）属于常见正常现象。遇到自动重定向时，只要确认 URL 域名仍为官方 github.com、项目完整保留了原有提交历史、Star 轨迹、GPL-3.0 协议与连续 Releases 归档，就可以按正常官方渠道核验校验和后下载，同时警惕独立域名或拼写相似的仿冒镜像站。',
    },
    {
      q: 'Windows 上 FlClash 便携版和安装版有什么区别，普通用户选哪个更好？',
      a: '安装版会自动写入桌面快捷方式、开始菜单项与标准卸载记录，日常双击升级与管理相对省心，适合大多数主力办公电脑；便携版则解压到独立目录即可直接运行，方便放进自定义非系统盘或测试环境，迁移整套程序目录也较灵活。但需注意便携版不要放进 Program Files 等受权限保护路径，否则更新配置、写入日志或调整运行时文件可能遭遇权限拒绝报错。',
    },
    {
      q: 'Android 覆盖更新 FlClash 时提示与现有应用签名冲突该如何处理？',
      a: '签名冲突说明你新下载的 APK 与手机上已安装版本的打包开发者私钥不同。常见原因有两个：一是过去曾经从第三方下载站误装过被二次打包的修改版，二是下载了非官方渠道重新编译的测试包。遇到该提示绝对不要盲目忽略，应先核实新包是否确实来自官方 GitHub Releases，并提前备份机场订阅链接与覆写规则，再彻底卸载旧版、重装官方正版并重新导入配置。',
    },
  ],
  relatedLinks: [
    { label: 'FlClash 客户端完整档案', path: '/clients/flclash/' },
    { label: '下一篇：订阅导入与覆写脚本实战', path: '/clients/flclash/subscription-and-override-rules/' },
    { label: 'Windows 平台客户端指南', path: '/clients/windows/' },
    { label: 'Android 平台客户端指南', path: '/clients/android/' },
    { label: 'Linux 平台客户端指南', path: '/clients/linux/' },
    { label: 'Clash Verge Rev 桌面端对比', path: '/clients/clash-verge-rev/' },
  ],
};
