export default {
  code: 'CY-AICLI-LNX',
  domain: 'ai-client',
  groupId: 'ai-hub',
  hubPath: '/ai-clients/',
  activeNavPath: '/ai-clients/',
  url: '/ai-clients/linux/',
  category: 'AI客户端',
  badge: 'Linux',
  verifiedAt: '2026-12-25',
  title: 'Linux AI 工具实战布局：官方包体、PWA 窗口与依赖排障清单',
  seoTitle: 'Linux AI 客户端与浏览器 PWA 使用指南｜机场测一测',
  metaDescription: '如实梳理截至 2026-12-25 Linux 平台各 AI 工具官方支持现状，覆盖 Cursor AppImage、VS Code Copilot、CLI 工具、PWA 隔离窗口、代理环境变量与 FUSE/Wayland 排障。',
  summary: '在 Ubuntu、Fedora、Debian 或 Arch 等 Linux 桌面环境下用 AI 工具，最容易踩的坑是轻信搜索引擎里冒出来的“ChatGPT/Claude Linux 官方一键包”。截至 2026-12-25 核对结果，对话类三大主流平台并未发布官方原生 Linux 桌面客户端，真正的可靠组合是由官方编辑器包体、终端 CLI 工具与浏览器 PWA 独立窗口共同组成。本文把选型矩阵、依赖安装、命令行代理、显示协议冲突和安全边界一次理清。',
  geoSnapshot: {
    whatIsIt: '针对 Linux 发行版桌面与开发终端环境整理 AI 官方支持真相、PWA 替代部署、命令行协作及图形依赖排障手册。',
    publicFacts: '截至 2026-12-25，Cursor 提供官方 AppImage 等桌面构建，VS Code（配合 GitHub Copilot）提供官方 .deb/.rpm 软件包，Codex 与 Claude Code 提供官方终端 CLI；ChatGPT、Claude、Gemini 均无官方原生 Linux 桌面客户端，应通过现代浏览器或 PWA 独立窗口访问。',
    checkFocus: '避免安装第三方来路不明的 Electron/Tauri 账号套壳包，重点排查 FUSE 运行库、共享动态库、Wayland 与 X11 输入法/缩放差异、沙箱权限以及终端 HTTP_PROXY/HTTPS_PROXY 环境变量与 TUN 路由。',
    basis: '依据主流 Linux 发行版包管理机制、AppImage 与 Chromium PWA 运行特性以及命令行代理排障实务撰写，不虚构未发布的原生桌面客户端或内部限额数字。',
    unknowns: '部分厂商未来是否会立项官方 Linux 桌面端或推出 Flatpak 正式包，需持续留意各自官方博客与下载页面公告。',
  },
  sections: [
    {
      id: 'lnx-reality-check',
      heading: '先澄清事实：哪些工具真有 Linux 原生客户端',
      paragraphs: [
        '打开任何搜索引擎查询“Linux AI 桌面客户端”，结果里常混杂着大量个人爱好者打包的非官方 Electron 套壳项目，甚至还有冒充官网诱导输入登录密码或抓取 Cookie 的恶意仓库。写这篇指南之前必须先把边界划得清清楚楚：截至 2026-12-25 复核公开下载渠道，ChatGPT、Claude 和 Gemini 三大主流对话平台目前都没有推出官方原生 Linux 桌面客户端。',
        '反观开发与编程赛道，Linux 却是受重视的核心阵地：Cursor 提供官方 AppImage 桌面构建，VS Code（搭配 GitHub Copilot 官方扩展）提供完善的 `.deb` 与 `.rpm` 软件包及软件源，而 Codex 与 Claude Code 等智能编程助手则直接走官方终端 CLI 路线。看清这份真实版图后，你就不会浪费时间去折腾来路不明的套壳包，而是能搭出既安全又贴合 Linux 习惯的效率组合。若各厂商后续宣布新增官方 Linux 桌面包，请以对应官方站点公告为准。',
      ],
      table: {
        headers: ['AI 工具', 'Linux 官方支持状态（2026-12-25）', '推荐部署方式', '主要注意事项'],
        rows: [
          ['ChatGPT', '无官方原生 Linux 桌面客户端', '现代浏览器网页版或 PWA 独立窗口', '切勿安装第三方账号套壳安装包'],
          ['Claude', '无官方原生 Linux 桌面客户端', '现代浏览器网页版或 PWA 独立窗口', '独立配置文件可隔开工作与个人号'],
          ['Gemini', '无官方原生 Linux 桌面客户端', '现代浏览器网页版或 PWA 独立窗口', '确认使用官方域名并开启两步验证'],
          ['Cursor', '提供官方 AppImage 等桌面构建', '下载官方 AppImage 赋予执行权限', '排查 FUSE 依赖与 Wayland 渲染参数'],
          ['VS Code + Copilot', '提供官方 .deb / .rpm 包与仓库', '通过发行版包管理器安装并登录授权', '优先用官方源便于跟随安全更新'],
          ['Codex / Claude Code', '提供官方终端 CLI 工具', '按官方指引通过 npm 等受信任渠道安装', '重点检查 Node 版本与终端代理变量'],
        ],
      },
    },
    {
      id: 'lnx-env-prep',
      heading: '环境准备：发行版检查与基础依赖清单',
      paragraphs: [
        '在动工安装前，花两分钟确认你的 Linux 桌面环境基础信息，能避免后续撞上一堆摸不着头脑的共享库报错。不同发行版（Debian/Ubuntu 系、Fedora/RHEL 系、Arch 系）在包管理器名称和默认图形会话上差别很大。',
      ],
      list: [
        '核对系统架构与发行版代号：终端运行 `uname -m` 与 `cat /etc/os-release`，确认自己使用的是 `x86_64` 还是 `aarch64`，避免误下错位二进制文件。',
        '确认当前图形会话类型：运行 `echo $XDG_SESSION_TYPE` 查看当前处于 `wayland` 还是 `x11`，这直接决定了输入法、剪贴板互通和高分屏缩放的排查方向。',
        '安装保持更新的现代浏览器：无论是否使用编辑器，日常登录 OAuth 回调与打开对话平台都离不开 Chromium/Chrome 或 Firefox，建议通过发行版官方源或厂商正式仓库安装，慎用来源不明的重打包版本。',
        '备好基础开发工具与证书包：确保 `ca-certificates`、`curl`、`git` 以及最新 LTS 版本的 Node.js 运行环境（按具体 CLI 官方文档要求）已就绪，并检查系统时间已通过 NTP 自动同步。',
      ],
    },
    {
      id: 'lnx-pwa-vs-desktop',
      heading: '浏览器 PWA 独立窗口部署：替代套壳客户端的安全做法',
      paragraphs: [
        '对于 ChatGPT、Claude 与 Gemini 这三类没有官方 Linux 原生桌面端的服务，把它们封装成浏览器原生的 PWA（渐进式网页应用）独立窗口，是最干净、安全且与官方更新零时差的方案。PWA 本质上仍然运行在你本机受官方安全补丁保护的浏览器引擎里，不引入任何第三方中介代码，却能去掉多余的标签栏和书签栏，在桌面任务栏或应用启动器里像独立软件一样一键唤起。',
        '在 Chrome 或 Edge 中操作非常直观：先打开对应 AI 官网并完成账号登录，点击地址栏右侧的“安装应用”图标，或从右上角菜单选择“保存并分享 > 将网页作为应用安装”，勾选创建桌面或应用菜单快捷方式即可。如果同时拥有公司和个人两个账号，还可以先新建一个独立浏览器配置文件，再在各自配置档里安装独立窗口，彻底隔开历史记录、Cookie 与导出目录。Firefox 用户若暂无内置单站应用按钮，也可以固定标签页并配合窗口管理器的工作区规则达成近似体验。',
      ],
    },
    {
      id: 'lnx-official-install',
      heading: 'Cursor 与 VS Code Copilot 官方安装方式',
      paragraphs: [
        '代码编辑类工具在 Linux 上拥有正式构建包，但安装与维护方式各有诀窍。选对渠道可以让你在后续版本更新时少走不少弯路。',
      ],
      subsections: [
        {
          id: 'lnx-vscode-pkg',
          heading: 'VS Code（.deb / .rpm）与 GitHub Copilot 扩展',
          paragraphs: [
            '在 Ubuntu/Debian 系上直接从 VS Code 官网下载官方 `.deb` 包，使用 `sudo apt install ./code_*.deb` 安装，系统会自动配置官方软件源，日后跟随 `apt upgrade` 就能同步安全补丁与版本升级；Fedora/RHEL 系则对应下载 `.rpm` 包并用 `sudo dnf install` 部署。装好后打开编辑器扩展市场，搜索由 GitHub 官方发布的 Copilot 扩展并确认蓝标发布者，完成 GitHub 网页 OAuth 授权回跳即可开始行内补全与侧栏对话。',
          ],
        },
        {
          id: 'lnx-cursor-appimage',
          heading: 'Cursor 官方 AppImage 的规范安置',
          paragraphs: [
            '从 Cursor 官网下载对应架构的 AppImage 文件后，不要随手留在“下载”目录里到处乱挪。建议在用户目录下建一个统一的 `~/Applications/` 目录存放文件，用 `chmod +x Cursor-*.AppImage` 赋予可执行权限后再启动测试。若希望在应用启动器里直接搜到图标，可以手动编写一份 `.desktop` 快捷方式文件放入 `~/.local/share/applications/`，把 `Exec=` 指向规范路径，将来换新版本时只需更新文件名或软链接即可。',
          ],
        },
      ],
    },
    {
      id: 'lnx-cli-usage',
      heading: '命令行工具（Codex / Claude Code）部署与日常姿势',
      paragraphs: [
        '在 Linux 工作流里，真正把 AI 效率拉满的往往不是图形窗口，而是能直接读取仓库状态、运行测试命令并输出差异补丁的终端 CLI 工具。安装前先核对官方 README 给出的包名与最低 Node.js 版本要求，优先在用户级路径安装（如配合 `nvm` 管理 Node 版本），避免动不动使用 `sudo npm install -g` 把系统目录权限搞乱。',
        '日常使用 CLI 工具时遵循三条原则：第一，每次启动前先 `cd` 进入明确的项目子目录，千万不要在用户家目录 `$HOME` 或系统根目录 `/` 下直接唤醒智能体；第二，开启操作前先跑一遍 `git status` 确保工作区干净，这样一旦模型修改跑偏，一行命令就能无痛回滚对比；第三，涉及自动运行 Shell 命令或网络请求时仔细审阅终端里的确认提示，特别是包安装和删除文件类操作，绝不盲目全部放行。',
      ],
    },
    {
      id: 'lnx-network-and-proxy',
      heading: '网络访问与环境变量：为什么终端总是连不上',
      paragraphs: [
        'Linux 桌面与浏览器、终端之间的代理策略往往是各自独立的。你经常会碰到“Chrome 里的 ChatGPT 网页秒开，但终端里的 `curl`、Claude Code 或 Codex 却一直超时卡死”。核心原因在于 Linux 的 GNOME/KDE 系统代理设置并不会自动导出为终端会话里的环境变量，许多 CLI 工具和 Node/Python 子进程只认 `HTTP_PROXY`、`HTTPS_PROXY` 和 `NO_PROXY`，或者干脆依赖透明代理 / TUN 虚拟网卡。',
        '排查与配置时可以按两种思路取舍：轻量场景下，在当前终端或专用脚本里按需临时导出 `export HTTPS_PROXY=http://127.0.0.1:你的代理端口` 以及 `export NO_PROXY=localhost,127.0.0.1`，注意避免把公司内网 Git 仓库地址也错送出去，同时留意部分程序区分大小写，需要一并检查 `https_proxy`；重度多工具场景下，直接启用代理客户端的 TUN 模式通常更省心，但启用前务必核对 DNS 分流与公司路由表规则，确保内网 SSH 和局域网设备访问不受波及。',
      ],
    },
    {
      id: 'lnx-deps-wayland-sandbox',
      heading: 'FUSE、共享库、Wayland/X11 与沙箱权限排查',
      paragraphs: [
        '在 Linux 上跑 AppImage 或 Electron 类 AI 编辑器，最经典的启动报错几乎都集中在四类系统依赖上，逐条对照能迅速定位根因。',
      ],
      list: [
        'FUSE 缺失导致 AppImage 无法启动：较新的 Ubuntu 等发行版默认未预装兼容库，运行 AppImage 时若提示 `dlopen(): error loading libfuse.so.2`，可通过系统包管理器补充 `libfuse2`（新版本如 `libfuse2t64`），或在确认文件来源可靠时使用 `--appimage-extract-and-run` 临时解包运行。',
        '缺少共享动态库报错：在精简服务器或最小化桌面安装中启动编辑器，可能出现缺少 `libnspr4`、`libnss3`、`libgbm1` 或音频相关库。对照终端输出的缺失库名搜索发行版对应包安装即可，不要手动乱拷其他系统的 `.so` 文件。',
        'Wayland 与 X11 输入法及模糊缩放：在 Wayland 会话下，部分 Electron 应用默认走 XWayland 渲染，可能出现高分屏字体发虚、中文输入法候选框位置错乱或屏幕共享黑屏。可按官方文档尝试添加 `--ozone-platform-hint=auto` 或对应输入法环境变量测试，切勿盲目堆砌过时参数。',
        '沙箱权限报错（SUID sandbox）：若终端打印 Chrome 沙箱权限错误，先确认你是在普通桌面用户下启动而非 `root` 身份；若确因特定发行版 AppArmor 用户命名空间策略收紧导致受阻，优先查阅官方已知问题公告核实合规配置方案，避免养成长期无脑加 `--no-sandbox` 的危险习惯。',
      ],
    },
    {
      id: 'lnx-real-case',
      heading: '实际使用案例：Ubuntu 工作站上串联文档分析与代码重构',
      paragraphs: [
        '一名后端工程师在 Ubuntu 桌面机上处理旧服务迁移时，整个协作流完全不需要任何非官方桌面壳：左侧桌面工作区开着 Chrome PWA 独立窗口里的 Claude，用于消化外部协议 PDF、核对接口字段边界并起草迁移检查清单；主屏幕打开 VS Code（或 Cursor 官方 AppImage），在隔离的 Git 功能分支里完成类型定义重写与单元测试编写；底部终端则按需导出代理变量调用 CLI 工具检查跨文件调用关系与差异摘要。',
        '每次生成一批修改后，她都在本地 Docker 环境里跑完真实集成测试，再把脱敏后的失败日志片段贴回对话框核查原因。整套环境里只有官方签名包、官方仓库插件与原生浏览器引擎，既避开了第三方套壳盗号风险，也能把网络代理问题干净地拆解在浏览器与终端两层，排查效率远高于在不明软件里碰运气。',
      ],
    },
    {
      id: 'lnx-security-notes',
      heading: '安全注意事项：远离非官方套壳与高危命令',
      paragraphs: [
        'Linux 社区素来推崇开放协作，但这恰恰也让仿冒客户端更容易借着“开源脚本”“社区整合版”的名义流传。凡是要求你直接 `curl ... | sudo bash` 执行来路不明脚本、或者声称“已破解 ChatGPT/Claude Linux 官方原生端”的非官方打包仓库，都应第一时间远离。即便在 AUR、Snap 或 Flatpak 等社区汇总生态里看到非官方维护的打包项，也务必看清维护者说明和上游来源，确认只是自己核对过的合法链接再作决定。',
        '另外别忘了保护好本机的 `~/.ssh/` 私钥、`~/.aws/` 凭据、`.env` 密钥以及代理订阅链接。在命令行里跑 AI 工具时，尽量只给目标项目目录创建最小权限范围，定期检查 `~/.bashrc` 或 `~/.zshrc` 中有没有残留明文代理密码或测试 API Key；一旦在公共实验机或临时容器里登录过个人账号，使用完毕后务必在网页设置里主动撤销会话并清理浏览器配置档。',
      ],
    },
    {
      id: 'lnx-summary',
      heading: '结语：拥抱官方组件与透明命令行',
      paragraphs: [
        'Linux 桌面用 AI 的最佳姿态，恰恰是发挥系统自身“透明、可控、模块化”的优势：把无官方原生包的对话服务安心交给现代浏览器与 PWA 独立窗口，把真正提供正式构建的 Cursor 与 VS Code Copilot 通过规范路径装好，再配合边界清晰的终端 CLI 完成代码与自动化任务。守住官方来源、代理分层和依赖排查这三道关，即便没有花哨的第三方桌面壳，Linux 依然是最趁手的 AI 生产力环境之一。',
      ],
    },
  ],
  faq: [
    {
      q: '在网上看到所谓“ChatGPT 或 Claude Linux 官方原生桌面版”，可以下载吗？',
      a: '截至 2026-12-25 核对官方渠道，ChatGPT、Claude 与 Gemini 均未推出官方原生 Linux 桌面客户端。网络上流传的各类安装包几乎都是第三方非官方套壳程序，甚至可能夹带钓鱼与窃取会话令牌的恶意代码。为了账号安全，请坚持使用主流现代浏览器访问官方网页版，或通过浏览器自身功能将其安装为 PWA 独立窗口。',
    },
    {
      q: '双击运行 Cursor AppImage 毫无反应或报错 libfuse.so.2 找不到怎么办？',
      a: '先在终端手动进入存放目录并运行该 AppImage，这样才能看到具体错误输出。若提示缺乏 `libfuse.so.2`，属于较新发行版未预装旧版 FUSE 兼容库，使用系统包管理器安装对应的 `libfuse2` 包即可；在受限环境里也可加 `--appimage-extract-and-run` 测试启动。同时确认已通过 `chmod +x` 授予执行权限且芯片架构匹配。',
    },
    {
      q: '为什么浏览器里 AI 网页能正常聊，终端里的 CLI 工具却报超时或连接被拒绝？',
      a: 'Linux 图形桌面的代理开关和浏览器扩展设置不会自动注入 Shell 终端进程。排查时先在终端检查 `echo $HTTPS_PROXY` 是否为空、监听地址和端口是否与当前运行的代理软件一致，并留意部分工具区分环境变量大小写。如果不想为每个终端会话反复导出变量，可在确认不影响内网 SSH 的前提下启用代理软件的 TUN 接管模式。',
    },
    {
      q: 'Wayland 桌面下使用 AI 编程编辑器遇到文字模糊或中文输入法失效怎么调？',
      a: '这通常与 Electron 应用默认走 XWayland 兼容层运行有关。建议先将编辑器更新至官方最新版本，再参考官方说明测试添加 `--ozone-platform-hint=auto` 启动参数；如果涉及 Fcitx5 或 IBus 中文输入法候选框异常，需结合当前发行版桌面环境核对输入法环境变量配置。尽量逐项测试修改，不要一次性盲抄大量不明启动参数。',
    },
    {
      q: '在 Linux 里使用 PWA 独立窗口打开 AI 网页，和原生客户端相比少了哪些能力？',
      a: 'PWA 独立窗口主要少了系统级全局热键呼出、跨软件无缝截图取词以及后台常驻托盘图标等深度操作系统集成能力，但在核心文字对话、文件上传、多模态提问以及获取官方新功能灰度推送上几乎没有短板，而且能直接复用浏览器的安全更新、密码管理器与独立配置档隔离，在安全透明与维护省心度上反而是更均衡的选择。',
    },
  ],
  relatedLinks: [
    { label: 'AI 客户端下载与部署总入口', path: '/ai-clients/' },
    { label: 'Linux 代理客户端配置教程', path: '/clients/linux/' },
    { label: '开发终端与 Git 代理避坑指南', path: '/articles/developer-terminal-git-proxy-pitfalls/' },
    { label: 'DNS、DoH 与 Fake-IP 分流指南', path: '/knowledge/dns-doh-fakeip-routing-guide/' },
    { label: 'AI 常见问题 FAQ 知识库', path: '/ai-faq/' },
  ],
};
