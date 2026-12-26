export default {
  code: 'CY-CT-SFB1',
  clientId: 'surfboard',
  seriesOrder: 1,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/surfboard/',
  activeNavPath: '/clients/',
  url: '/clients/surfboard/install-and-surge-profile-import/',
  category: 'Surfboard',
  badge: '入门部署',
  verifiedAt: '2026-12-26',
  title: 'Surfboard 安卓安装核验与 Surge 风格托管配置导入教程',
  seoTitle: 'Surfboard 安卓安装与 Surge 风格配置导入指南｜机场测一测',
  metaDescription: '详述 Surfboard 安卓客户端官方下载核验、Android 7.0+ 环境要求、闭源条款边界及 Surge 风格 MANAGED-CONFIG 托管配置导入步骤，附脱敏文本示例与报错排查。',
  summary: '面向首次接触 Surfboard 的 Android 用户，系统拆解安装渠道核验、系统兼容前提、托管配置头部指令规则（含 interval 秒级下限）以及从苹果 Surge 配置迁移至安卓备用机时的字段删改实操，帮助你安全完成首次规则分流部署。',
  geoSnapshot: {
    whatIsIt: 'Surfboard 官方部署与首次订阅导入操作指南，涵盖安装包来源核验、文本分节语法认知与托管配置自动更新配置方法。',
    publicFacts: 'Surfboard 仅面向 Android 7.0 及以上系统分发，采用免费闭源个人许可，官方入口为 getsurfboard.com 与 GitHub 的 getsurfboard/surfboard 发行页，原生支持 Surge 风格分节配置。',
    checkFocus: '确认 APK 来自官方渠道且签名连贯、检查订阅格式是否为 Surge/Surfboard 纯文本而非 Clash YAML、核对 MANAGED-CONFIG 的 interval 是否以秒为单位且不低于 900。',
    basis: '依据 getsurfboard.com 产品说明、manual.getsurfboard.com 官方手册及 Android VpnService 运行机制编写。',
    unknowns: '各家机场后台对 Surge 与 Surfboard 模板字段的同步频率不同，若服务商下发了实验性传输字段仍需以实机解析日志为准。'
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备与许可边界确认',
      paragraphs: [
        '在动手安装任何网络工具之前，明确软件定位与授权属性是避免后续踩坑的第一步。Surfboard 并非自带线路的代理服务商，它只是一套运行在本地安卓设备上的规则引擎前端，真正决定网络延迟、地区解锁和流量计费的仍是用户自行接入的节点订阅。因此，部署前需要确保手头已经备好有效的服务商后台账号，并且清楚对方是否提供兼容 Surge 或 Surfboard 格式的托管配置链接。',
        '从合规与安全审计角度看，Surfboard 与常见的开源工具 v2rayNG、FlClash 有明显区别：它属于免费但闭源的专有应用。官方条款授予个人用户在合规安卓设备上使用的权利，并明确禁止逆向工程或提取源码。如果你所在的工作环境把源代码完全可审计列为硬性要求，或者你更习惯通用链接与 YAML 生态，建议提前对比本站的开源客户端档案再做取舍。',
        '准备阶段还要顺手核对三项基础条件：确认设备系统时间处于自动同步状态，因为 TLS 与现代加密传输对时间偏差极度敏感；准备一份只读的记事本应用用于临时检查纯文本订阅头部是否合法；确认手机里未同时开启其他基于虚拟网卡接口的安全软件或企业移动办公隧道，避免稍后授权时互相抢占通道。'
      ],
      list: [
        '确认机场后台提供 Surfboard 或 Surge 风格纯文本托管配置地址，而非仅提供 Clash YAML。',
        '核对手机系统时间为网络自动校准，时区误差过大会直接引发握手失败。',
        '提前记录旧客户端正在使用的关键自定义直连域名，便于稍后平稳衔接。',
        '了解 Surfboard 为免费闭源个人许可软件，确认自己接受该安全审计边界。'
      ]
    },
    {
      id: 'environment',
      heading: '适用环境与官方安装渠道核验',
      paragraphs: [
        'Surfboard 官方明确要求设备运行 Android 7.0（Nougat）或更高版本，既涵盖主流手机和平板，也包含部分发行说明里标注的 Android TV 形态适配包。它不提供 Windows、macOS、Linux 或 iOS 客户端；如果用户同时使用苹果手机或电脑，通常需要把 Surfboard 作为安卓侧搭档，与苹果生态的 Surge 或 Stash 共享相似的纯文本规则心智。',
        '下载渠道的纯净度直接关系到订阅链接与本机流量安全。建议始终从官方网站 getsurfboard.com 出发，沿官方指引前往 GitHub 的 getsurfboard/surfboard 发布页获取对应 APK 安装包。搜索引擎结果前排常夹杂第三方下载站或所谓汉化修改版，这类打包文件不仅可能捆绑广告，还存在擅自篡改默认规则、回传配置链接的风险。',
        '在下载界面里，需要区分移动端主包（文件名常带有 mobile 版本号标记）与电视端安装包。若设备已安装过官方旧版，直接下载同源发行页的新版本覆盖安装即可保留现有配置文件；切勿混装来历不明的不同签名安装包，否则系统会强制要求卸载旧版，导致本地草稿与分应用列表一并清空。'
      ],
      table: {
        headers: ['核验维度', '官方规范要求', '常见误区与核查要点'],
        rows: [
          ['操作系统', 'Android 7.0 及以上', '更早的安卓老机型无法正常调用新版后台网络服务与界面组件'],
          ['获取来源', 'getsurfboard.com 或官方 GitHub Releases', '警惕网盘转发、第三方聚合市场及号称解锁特权的魔改安装包'],
          ['软件许可', '免费闭源（禁止逆向工程）', '无法从源码自行编译验证，需依赖官方发行源与系统权限沙盒'],
          ['包类型区分', 'Mobile 手机平板包 / TV 电视端包', '日常手机切勿误装 TV 版，否则触控交互与菜单布局会出现不适']
        ]
      }
    },
    {
      id: 'steps',
      heading: '从零安装到导入托管配置的详细操作步骤',
      paragraphs: [
        '下载完匹配的安装包后，按顺序完成安装授权与配置拉取。安卓系统默认拦截来自浏览器或文件管理器的未知应用安装请求，只需针对当前可信文件管理器临时放行安装权限，完成安装后随手收回该权限即可，没必要长期向所有应用敞开侧载通道。',
        '初次启动 Surfboard 后，主界面结构相对直观：底部导航通常划分出仪表盘、配置页、策略或工具等核心入口。进入配置管理页面并选择添加远端配置前，先检查你复制的订阅地址是否以 https 开头，且确认没有前后多余空格或中文引号。如果机场后台同时提供了二维码，直接扫码导入可以降低移动端长链接粘贴出错的概率。',
        '拉取成功后不要急着盲目开启连接，先点开刚导入的配置文件做一次快速体检：重点查看是否完整解析出 General、Proxy、Proxy Group 与 Rule 四个主区块，是否有任何红色警告提示语法未知或参数缺失。确认无误后返回仪表盘，勾选目标配置并点击启动按钮，在系统弹出的网络连接请求框中允许创建隧道。'
      ],
      list: [
        '步骤一：通过官方渠道下载最新版 Mobile APK，安装完成后关闭浏览器的未知来源安装授权。',
        '步骤二：登录机场用户中心，找到标注 Surfboard 或兼容 Surge 的订阅入口并复制完整链接。',
        '步骤三：打开 Surfboard 配置页面，选择新增远端 URL 配置并粘贴地址，耐心等待首次拉取与解析结束。',
        '步骤四：在配置详情中核验是否出现节点列表与代理分组，确认没有解析报错提示后再设为当前激活配置。',
        '步骤五：切回首页点击连接开关并同意系统 VPN 授权，随后执行一次策略组测速以确认节点可用性。',
        '步骤六：打开国内常用网站与海外测试站点，回到请求日志面板验证分流命中是否符合预期。'
      ]
    },
    {
      id: 'example',
      heading: '实际操作示例：双持用户迁移精简 Surge 托管配置',
      paragraphs: [
        '假设一名读者日常主力机是 iPhone，长期使用 Surge 维护一套涵盖工作站点与常见海外工具的规则，近期新增一台 Android 备用机安装 Surfboard。如果直接把 iPhone 上的整份配置文件原样搬过来，里面往往混杂着苹果专属模块引用、JavaScript 脚本重写、MITM 证书声明以及桌面版调试开关，在安卓侧直接导入大概率会出现部分指令被忽略甚至解析终止。',
        '更稳妥的做法是保留通用核心骨架，剥离平台专属扩展。首先把原文件中负责定时刷新的首行指令改为合法的托管配置格式，注意更新间隔以秒计算；其次在 General 区块中保留 DNS、局域网绕过与测速链接；接着把节点声明放进 Proxy，分组放进 Proxy Group，常规分流留在 Rule。下面是一份已经完全脱敏的最小可运行教学示例，用来帮助你对照核查机场下发文件的结构是否正确。',
        '导入这份精简文本并启动后，我们可以先在手机上访问一个国内门户站，在仪表盘日志里应该看到该请求命中 GEOIP 直连策略；再访问海外示例域名，日志应清晰显示流量转入主选择组所指向的节点。确认两端基础体验打通后，再逐步把需要长期维护的规则片段补回即可。'
      ],
      codeBlock: `#!MANAGED-CONFIG https://example.com/sub/surfboard.conf interval=43200 strict=false

[General]
loglevel = notify
ipv6 = false
dns-server = system, 223.5.5.5
encrypted-dns-server = https://9.9.9.9/dns-query
skip-proxy = 127.0.0.1, 192.168.0.0/16, 10.0.0.0/8, localhost, *.local
proxy-test-url = http://www.gstatic.com/generate_204
test-timeout = 5

[Proxy]
Demo-HK = ss, 203.0.113.10, 8388, encrypt-method=aes-128-gcm, password=REPLACE_ME
Demo-SG = trojan, sg.example.net, 443, password=REPLACE_ME, sni=sg.example.net
Demo-JP = vmess, jp.example.net, 443, username=00000000-0000-0000-0000-000000000000, tls=true, ws=true

[Proxy Group]
ProxySelect = select, AutoBest, Demo-HK, Demo-SG, Demo-JP, DIRECT
AutoBest = url-test, Demo-HK, Demo-SG, Demo-JP, url=http://www.gstatic.com/generate_204, interval=300, tolerance=50

[Rule]
DOMAIN-SUFFIX, example.org, ProxySelect
IP-CIDR, 192.168.0.0/16, DIRECT
GEOIP, CN, DIRECT
FINAL, ProxySelect`
    },
    {
      id: 'config-notes',
      heading: '核心配置说明：MANAGED-CONFIG 与区块分工',
      paragraphs: [
        '理解首行托管配置指令，是避免日后更新冲突的关键。Surfboard 沿用 Surge 的文本头部规范，以叹号开头的托管声明用于告诉客户端定期向哪个远端地址重新拉取文件。官方文档明确规定 interval 的计量单位为秒，且最低允许值通常为 900 秒；新手常犯的错误是照搬某些教程误把 60 当作分钟数填进去，结果触发异常告警或无意义地高频刷新订阅。',
        '另一个容易被忽略的参数是 strict。当机场在文件头写入 strict=true 时，客户端会严格依据远端配置控制运行状态，尽量防止用户对托管文件做持久化手改，因为任何直接编辑都会在下一次周期更新时被全盘覆盖。如果你习惯针对公司内网添加几条本地专用规则，建议先复制一份独立副本进行调试，或者选用允许配合个人规则维护的模板结构。',
        '配置文件内部采用方括号划分职责清晰的区块。General 管控日志等级、IPv6 开关、基础及加密 DNS 解析、局域网绕过名单和测速探针；Proxy 集中放置各个节点服务器参数，涵盖 VMess、Trojan、SS2022、VLESS 与 Reality、Hysteria2 等协议写法；Proxy Group 决定节点如何组合切换；Rule 则按从上到下的顺序逐条匹配流量去向。阅读机场模板时抓住这四个区块，就能快速分辨报错究竟出在参数格式还是分流逻辑。'
      ],
      table: {
        headers: ['指令或区块', '作用说明', '初次部署注意事项'],
        rows: [
          ['interval', '托管配置后台自动更新周期', '单位为秒而非分钟，官方最低值 900，日常建议设为 43200 或 86400'],
          ['strict', '严格托管模式开关', '设为 true 时本地改动会被远端刷新覆盖，不宜直接手改主文件'],
          ['proxy-test-url', '延迟探测访问的目标地址', '选用轻量的 204 无内容响应接口可减少测速流量并提升准确度'],
          ['skip-proxy', '绕过代理层的地址与网段列表', '务必保留回环地址与常见局域网段，避免影响路由器后台与投屏'],
          ['[Rule] 顺序', '自上而下依次判定流量走向', '精确域名应置于宽泛后缀之前，GEOIP 与 FINAL 通常放在底部兜底']
        ]
      }
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：格式报错、解析异常与空节点排查',
      paragraphs: [
        '初次导入时最常见的拦路虎，是把格式完全不同的订阅地址塞进了 Surfboard。部分主打新手体验的服务商默认复制按钮导出的是 Clash YAML 文件，或者是一长串经过 Base64 编码的通用节点列表，Surfboard 原生引擎无法识别这类结构，往往直接提示配置无效或读取不到节点。遇到这种提示时，首先用浏览器或安全文本环境确认订阅响应的真实内容开头，检查是否带有标准方括号区块。',
        '第二种高频故障是网络拉取失败或返回空白文件。如果当前安卓设备本身处于未代理直连状态，而部分服务商的订阅域名在境内访问受阻或出现 DNS 污染，就会表现为一直转圈超时。此时可以核对手机是否能正常登录机场官网，确认订阅令牌是否因重置或套餐到期而失效，或者在可信网络环境下导出纯文本 .conf 文件后再通过本地导入方式载入。',
        '如果配置导入顺利、节点列表完整且延迟测试显示数值，但打开浏览器依然提示无法连接，优先检查三个地方：一是手机系统时间与实际标准时间是否相差超过一分钟；二是新版本机场下发的特定协议字段（比如 Reality 公钥或新传输选项）是否存在拼写差异；三是当前激活的配置是否错把默认规则写成了 REJECT 或将代理组手动停留在了 DIRECT 上。'
      ],
      list: [
        '提示格式错误或解析失败：先检查是否误用了 Clash YAML 或 Base64 通用订阅，再核查有无多余网页 HTML 登录提示。',
        '导入后代理组里为空白：核对 [Proxy] 下的节点命名是否与 [Proxy Group] 引用的名称逐字一致（区分大小写与空格）。',
        '测速显示正常但网页打不开：检查系统时间自动校准是否开启，并用日志视图核实请求实际落入的策略名。',
        '含 iOS 扩展字段的旧文件报错：对照 manual.getsurfboard.com 删除不支持的苹果平台专属脚本或重写入口。'
      ]
    },
    {
      id: 'security',
      heading: '安全注意事项与订阅隐私保护',
      paragraphs: [
        '订阅 URL 本质上是携带个人鉴权令牌的钥匙，任何拿到完整链接的人都可以消耗你的套餐流量并获取节点列表。因此，当服务商后台暂未提供原生 Surfboard 订阅时，切勿随手把私密链接粘贴到搜索引擎找来的免费在线订阅转换网页中，因为第三方站点完全可能记录并转存这些请求地址。更安全的路径是直接联系服务商确认是否支持官方导出，或者退一步在安卓上改用原生支持该格式的开源客户端。',
        '安装环节还要坚持两个最小化原则：不从社交群组或陌生网盘下载声称自带免费节点或去除了某些限制的修改版 Surfboard，也不长期保留浏览器和即时通讯软件的安装未知应用权限。对于闭源软件而言，官方渠道签名是验证包未被中途篡改的核心防线。',
        '此外，首次截图求助论坛或技术群组排查语法报错时，务必先用马赛克或文本替换遮盖托管 URL 里的 token、服务器真实 IP、连接密码与 UUID 字段。脱敏后再公开求助，既能高效定位字段问题，也能避免账户凭据外泄。'
      ]
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        '完成官方渠道核验、系统兼容确认以及 Surge 风格托管配置导入之后，Surfboard 已经具备稳定运行的基础条件。回看整个部署脉络，核心要点只有三项：只从可信官方发行源获取 APK、确保订阅文件符合分节纯文本规范并正确理解 MANAGED-CONFIG 的秒级更新机制，以及在启用前用仪表盘日志做一次国内直连与海外代理的双向核验。',
        '如果你已经顺利跑通基础连接，下一步可以继续深入规划策略分组与高效分流规则，或者根据个人移动办公需求配置加密 DNS 与分应用绕过名单，让这台安卓终端在省电、安全与分流精准度之间达到更顺手的平衡。'
      ]
    }
  ],
  faq: [
    {
      q: '可以从第三方软件站下载 Surfboard 的所谓汉化版或历史旧版吗？',
      a: '不建议这样做。Surfboard 属于闭源软件，用户无法通过自行编译源码来审计安装包是否被植入后门或窃密脚本。第三方网站与网盘流传的魔改版不仅签名与官方不一致、无法平滑覆盖升级，还可能暗中替换默认分流规则或盗取托管配置中的鉴权令牌，始终应以 getsurfboard.com 与官方 GitHub Releases 为准。'
    },
    {
      q: '为什么我在 Surge 上正常运行的脚本重写搬到 Surfboard 后没有生效？',
      a: '虽然 Surfboard 高度兼容 Surge 的核心分节配置语法，但两者并不是同一份源码，在苹果平台专属模块、完整 JavaScript 重写与高权限 HTTPS 解密调试方面存在能力边界差异。迁移配置文件时应先剥离平台专属扩展并查阅官方手册核对字段支持清单，确保基础规则分流与节点调度正常稳定运行。'
    },
    {
      q: '托管配置提示 interval 数值异常或更新过频应该怎么处理？',
      a: '按照官方配置规范，MANAGED-CONFIG 头部的 interval 参数按秒计算，且最小允许值为 900 秒（即 15 分钟）。如果误把分钟数字填入或服务商模板写得过低，既容易触发告警，也会在移动网络下造成无谓的流量消耗与耗电。你可以向服务商反馈调整，或将其维持在 43200 秒（12 小时）至 86400 秒之间。'
    },
    {
      q: '手机上已经安装了另一款代理工具，能不能同时开启 Surfboard？',
      a: '不可以同时运行。Android 系统的安全机制限定同一时刻只能激活一个基于 VpnService 接口建立的虚拟隧道。如果强行启动 Surfboard，系统会自动断开此前正在工作的代理或部分企业 VPN。切换测试前建议先手动关闭旧软件开关并退出后台，以免旧路由或系统 DNS 状态滞留干扰验证结果。'
    }
  ],
  relatedLinks: [
    { label: 'Surfboard 客户端档案', path: '/clients/surfboard/' },
    { label: '策略组与分流规则进阶', path: '/clients/surfboard/policy-groups-and-split-rules/' },
    { label: '配置文件备份与报错排查', path: '/clients/surfboard/profile-backup-and-error-fixes/' },
    { label: 'Surge 客户端档案', path: '/clients/surge/' },
    { label: 'Android 客户端总览', path: '/clients/android/' }
  ]
};
