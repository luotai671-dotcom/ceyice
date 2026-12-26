export default {
  code: 'CY-CT-SRG4',
  clientId: 'surge',
  seriesOrder: 4,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/surge/',
  activeNavPath: '/clients/',
  url: '/clients/surge/modules-mitm-and-debugging/',
  category: 'Surge',
  badge: '模块调试',
  verifiedAt: '2026-12-26',
  title: 'Surge Modules 模块化补丁、HTTPS MITM 解密与接口联调抓包实战',
  seoTitle: 'Surge Modules 模块、MITM 解密与抓包联调指南｜机场测一测',
  metaDescription: '教你编写 .sgmodule 增量模块，规范配置 HTTPS MITM 自签 CA 证书与精确 hostname，并用 Map Local、Header Rewrite 和 Dashboard 排查接口。',
  summary: '面向开发者与进阶玩家的 Surge 调试核心课：讲解如何通过独立 .sgmodule 模块隔离个人规则与重写补丁、安全配置 HTTPS 中间人解密与排除名单，并通过真实联调示例演示请求头改写与本地响应映射。',
  geoSnapshot: {
    whatIsIt: '系统阐述 Surge .sgmodule 模块机制、HTTPS MITM 证书边界以及接口抓包联调工作流的实操教程。',
    publicFacts: 'Modules 可覆写 [General]、[Rule]（支持 %INSERT%/%APPEND%）、[MITM]、[URL Rewrite]、[Header Rewrite]、[Map Local] 与 [Script] 等段落，但不能重新定义自定义代理节点或策略组。',
    checkFocus: '严禁使用全局通配符盲目解密全部 HTTPS 流量；为存在 SSL Pinning 的银行、支付与社交应用配置排除；严格审查第三方模块源码。',
    basis: '依据 Surge 官方使用手册（manual.nssurge.com）Modules 与 MITM 参数规范整理，核验日期 2026-12-26。',
    unknowns: '不同第三方 App 部署证书锁定与 HTTP/3 QUIC 的策略各异，即使精确填入 hostname，受保护接口仍可能主动拒绝自签 CA 握手。',
  },
  sections: [
    {
      id: 'prep',
      heading: '一、使用前准备：划分调试环境与证书认知',
      paragraphs: [
        'Surge 在苹果开发者圈子里经久不衰的杀手锏，正是它把网络代理与专业调试控制台无缝揉在了一起。哪怕没有重启模拟器或重新打包应用，你也能直接查看某一笔 HTTPS 请求的响应耗时瀑布流、修改返回 JSON 字段，或把特定线上接口映射到本地调试文件。',
        '在打开 HTTPS 解密和导入模块之前，必须先建立一条清晰的安全底线：日常用于处理金融账户、工作核心凭据的主力设备，应将 MITM 作用域压到极小；如果只是想长期微调分流规则而不需要抓包，根本无需安装或信任自签 CA 根证书。',
      ],
      list: [
        '确认目标测试域名与自有调试接口清单，避免在排查途中一时图省事填写全局通配符。',
        '提前关闭其他可能冲突的抓包工具（如独立 HTTP 调试代理），以免本地监听端口或系统证书链互相干扰。',
        '为即将编写的模块准备一个清晰的命名习惯（例如 dev-api-debug.sgmodule），方便日后一键启停。',
      ],
    },
    {
      id: 'env',
      heading: '二、适用环境与平台能力边界',
      paragraphs: [
        'Modules 模块体系在 Surge Mac、Surge iOS 与 Surge iPadOS 上均受原生支持，非常适合把常用补丁跨设备复用。不过在“抓包观察体验”上，桌面端拥有明显更宽敞的 Dashboard 实时请求列表、瀑布图、多条件过滤与本地磁盘 Map Local 路径支持；移动端则受限于屏幕尺寸与后台扩展内存上限，只建议在复现真机问题时临时开启少量解密规则，调试完毕立即关闭。',
        '此外要牢记一个常见限制：按照官方手册规范，.sgmodule 模块设计初衷是做规则与参数补丁，能够安全修改 [General]、[Rule]、[MITM]、重写与脚本段落，但不能用来新增自定义 [Proxy] 代理服务器或重定义完整的 [Proxy Group] 策略组。',
      ],
    },
    {
      id: 'steps',
      heading: '三、详细操作步骤：从编写模块到安全开启 MITM',
      paragraphs: [
        '为了避免每次主托管配置更新就冲掉调试规则，下面将个人调整与接口联调全部封装进独立的 .sgmodule 文件，并按最小权限原则启用证书。',
      ],
      ordered: [
        '创建独立 .sgmodule 文件：在模块管理界面新建本地模块，头部写明 #!name 与 #!desc 以便辨识用途；需要往主配置列表顶部插入的高优先级规则或排除项，使用 %INSERT% 或 %APPEND% 声明。',
        '生成并受控信任本地 CA 证书：仅在确需查看或修改 HTTPS 报文内容时，才在 Surge 的 MITM 设置中生成全新自签根证书。Mac 端将其加入钥匙串并设为信任（SSL）；iOS/iPadOS 端先安装描述文件，再前往系统设置关于本机底部的证书信任设置中手动开启完全信任。',
        '精确配置 hostname 列表：在 [MITM] 段落的 hostname 行只填写本次调试涉及的 API 域名（如 api.staging.example），并用减号前缀显式剔除不需要触碰的子域名或高敏感服务。',
        '启用 Dashboard 捕获与验证报文：开启捕获流量开关并在目标应用复现请求，回到 Surge 请求列表按域名过滤，核对 HTTPS 请求是否已正确解密呈现请求头、状态码与响应载荷，而非仅显示一条 CONNECT 隧道。',
        '调试结束后及时收尾：联调一旦完毕，立即在模块开关中停用调试模块，并关闭不再需要的 HTTPS 解密总开关或清空临时 hostname，减少设备 CPU 损耗与证书暴露面。',
      ],
    },
    {
      id: 'example',
      heading: '四、实际操作示例：前端联调测试环境模块',
      paragraphs: [
        '假设一名移动端前端工程师正在真机上排查某测试接口的异常状态码，同时希望在不更改机场主托管配置的前提下，为内网测试域补充一条直连规则并注入调试请求头、把某个配置接口响应映射为本地 JSON。下面是一份规范的调试模块示例：',
      ],
      codeBlock: `#!name=移动端接口联调补丁
#!desc=仅在联调 staging 测试环境时启用，完成后请立即关闭
#!system=ios,mac

[General]
always-real-ip = %APPEND% api.staging.example

[Rule]
# 确保内部测试域始终走直连，不进入海外节点
DOMAIN,api.staging.example,DIRECT

[Header Rewrite]
# 为特定测试接口追加调试标识头
^https://api\\.staging\\.example/v2/ header-add X-Debug-Client surge-local

[Map Local]
# 将远端功能开关接口替换为本地模拟 JSON（按需取消注释并准备文件）
^https://api\\.staging\\.example/v2/feature-flags$ data="{\\"betaBanner\\":true}" header="Content-Type: application/json"

[MITM]
# 仅解密目标测试域，并显式排除支付相关子域
hostname = %APPEND% api.staging.example, -pay.staging.example`,
      list: [
        '使用了 %APPEND% 修饰符，确保模块不会把主配置文件里原有的 always-real-ip 或 hostname 列表清空覆盖，而是安全追加到末尾。',
        '利用负号前缀 -pay.staging.example 双重保险排除敏感子域，哪怕日后把域范围改为通配符 *.staging.example 也能保护支付链路。',
        'Map Local 使用内联 data 快速模拟功能开关，避免频繁改动测试后端数据库，同时让 iPhone 真机与 Mac 都能零依赖复用。',
      ],
    },
    {
      id: 'config',
      heading: '五、配置说明：常见重写与调试指令对照',
      paragraphs: [
        '在真实工程排障中，很多用户分不清应该用 URL Rewrite、Header Rewrite、Map Local 还是 JavaScript Script。优先选用最轻量、最可读的声明式指令，往往比动辄挂脚本更省电也更容易排查。',
      ],
      table: {
        headers: ['指令段落', '作用时机与能力', '是否依赖 MITM', '典型合法调试场景'],
        rows: [
          ['[URL Rewrite]', '对匹配 URL 执行 302/307 重定向或直接 reject 阻断', 'HTTPS 需开启 MITM', '将测试域名临时重定向至新路径、屏蔽无效埋点'],
          ['[Header Rewrite]', '增删改 HTTP 请求头或响应头字段', 'HTTPS 需开启 MITM', '注入灰度测试 Header、临时修正缓存控制头'],
          ['[Map Local]', '拦截请求并直接返回本地文件或内联 mock 数据', 'HTTPS 需开启 MITM', '前端复现空列表、异常状态码与边界数据界面'],
          ['[Script]', '调用 JavaScript 钩子动态加工请求体、响应体或定时任务', 'http-request/response 需 MITM', '复杂动态签名调试、自定义网络状态探测'],
        ],
      },
    },
    {
      id: 'troubleshooting',
      heading: '六、常见故障解决：开启解密后依然看不到报文',
      paragraphs: [
        '配置好 MITM 后依然只看到空白、报 SSL 握手失败或直接无法联网，通常源于以下四类典型原因，逐条比对即可快速定位。',
      ],
      list: [
        '只看到 CONNECT 隧道且无法展开内容：首先检查 iOS/iPadOS 关于本机的“证书信任设置”是否已打开完全信任（很多人只装了描述文件却漏了这一步）；其次确认该域名已准确写进 [MITM] hostname 且没有拼写误差。',
        '目标银行、券商或社交 App 直接提示无网络：这是应用启用了证书锁定（SSL Pinning）拒绝自签 CA 的正常防护现象。切勿强行折腾，立即把对应域名从 hostname 中移除或用减号排除即可恢复。',
        '新系统或新浏览器启用了 HTTP/3 (QUIC) 导致抓包遗漏：部分客户端优先走 UDP QUIC 绕过传统 HTTP 解密钩子，可在调试测试时确认是否需要在模块测试环境中短暂阻止该测试域的 UDP 443 流量以回落到 TCP HTTPS（仅限测试域）。',
        '启用第三方脚本模块后手机发热耗电：打开活动日志检查是否有脚本高频重试报错或匹配了过于宽泛的正则表达式，立即停用对应模块并逐项缩小匹配路径。',
      ],
    },
    {
      id: 'security',
      heading: '七、安全注意事项：守护自签根证书私钥',
      paragraphs: [
        'HTTPS 之所以能保护网银密码与私密聊天，全赖终端对合法证书颁发机构的信任校验。当你主动安装并信任了 Surge 自签 CA，等于在设备信任链里新增了一把可以解开任何加密连接的“万能钥匙”。',
      ],
      list: [
        '绝对不要把开启密码或未加密的 MITM CA 私钥文件导出发送给他人，也严禁将其提交至 GitHub、公共网盘或群聊记录。',
        '如果怀疑 CA 私钥曾经外泄，请立即在系统钥匙串与移动端描述文件中删除旧证书，并在 Surge 内重新生成全新的根证书。',
        '安装网上搜到的第三方 .sgmodule 模块或远程脚本前，务必打开纯文本逐行检查，拒绝运行代码被故意混淆、来源不明或动辄申请全局 hostname 解密的插件。',
      ],
    },
    {
      id: 'summary',
      heading: '八、总结',
      paragraphs: [
        '善用 .sgmodule 增量模块与精准受控的 HTTPS MITM，是把 Surge 用出专业价值的分水岭。遵循“模块隔离主配置、证书仅解测试域、调试完毕即关停”三项纪律，你就能在不牺牲日常安全与系统稳定性的前提下，获得远超普通代理软件的开发排查效率。',
        '当你积累了一套趁手的配置骨架、常用模块与本地脚本后，该如何安全地在多台苹果设备间同步、避免升级踩坑以及在断网异常时迅速自愈？下一篇也是本系列的收官篇，将完整讲解 iCloud 同步、备份策略与综合故障收敛清单。',
      ],
    },
  ],
  faq: [
    {
      q: '为什么我在 Surge 的 .sgmodule 模块里写了新节点却不显示？',
      a: '这是模块设计的明确边界。根据 Surge 官方手册说明，Modules 模块用于对主配置文件进行增量覆写，支持调整 [General]、[Rule]、[Host]、[URL Rewrite]、[Header Rewrite]、[Map Local]、[Script] 和 [MITM] 等段落，但不支持重新定义或新增 [Proxy] 与 [Proxy Group]。如需追加独立节点，应使用主配置文件或外部 policy-path 节点列表。',
    },
    {
      q: '只在 iPhone 描述文件里点了安装 Surge 证书，为什么抓包还是报错？',
      a: '苹果系统安全机制把“安装根证书描述文件”与“信任该根证书”拆成了两步。安装完毕后，必须手动打开 iOS 的设置、进入通用、选择关于本机、滑到最底部点开“证书信任设置”，再将对应 Surge 生成的根证书开关拨至开启，HTTPS 解密才能真正生效。',
    },
    {
      q: '能不能在 [MITM] 的 hostname 里直接写个星号省得每次手动添加域名？',
      a: '强烈反对这种做法。全局通配符会让设备上所有支持 HTTPS 的应用都尝试经过本地自签 CA 解密，不仅会瞬间触发银行、支付、社交及系统组件因证书锁定而集体断网，还会显著增加电量与 CPU 开销，同时带来严重隐私暴露隐患。务必按需填写精确测试域名。',
    },
    {
      q: '模块里的 %INSERT% 和 %APPEND% 符号分别起到什么作用？',
      a: '这两个修饰符用于控制模块向主配置列表写入项的位置，防止把主文件原有内容整行替换抹掉。%INSERT% 会把新条目插入到列表最前端，常用于需要抢先命中的 [Rule] 例外规则；%APPEND% 则把新条目安全追加到原有列表末尾，常用于补充 always-real-ip、skip-proxy 或 MITM hostname 等白名单清单。',
    },
  ],
  relatedLinks: [
    { label: '返回 Surge 客户端详情页', path: '/clients/surge/' },
    { label: '上一篇：DNS、增强模式与 Surge Ponte', path: '/clients/surge/dns-enhanced-mode-and-ponte/' },
    { label: '下一篇：iCloud 同步、备份与排障清单', path: '/clients/surge/icloud-sync-backup-and-fixes/' },
    { label: '对比同样注重脚本覆写的 Stash', path: '/clients/stash/' },
    { label: '对比轻量易上手的 Shadowrocket', path: '/clients/shadowrocket/' },
  ],
};
