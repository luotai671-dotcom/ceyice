export default {
  code: 'CY-CT-QTX3',
  clientId: 'quantumult-x',
  seriesOrder: 3,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/quantumult-x/',
  activeNavPath: '/clients/',
  url: '/clients/quantumult-x/rewrite-mitm-and-script-basics/',
  category: 'Quantumult X',
  badge: '重写调试',
  verifiedAt: '2026-12-26',
  title: 'Quantumult X 的 rewrite 重写、MITM 证书与 JS 脚本基础：边界、排查与防踩坑',
  seoTitle: 'Quantumult X rewrite 重写与 MITM 证书入门｜脚本安全与抓包排查｜机场测一测',
  metaDescription: '系统拆解 Quantumult X 最具辨识度的 HTTP 活动记录、rewrite_local 重写类型、MITM 证书窄范围信任原则与 task_local 定时脚本安全风险控制。',
  summary: '聚焦 Quantumult X 标志性的重写与脚本调试生态，清晰区分 filter 分流、rewrite 重写、MITM 证书解密与 task_local 定时任务的技术层级，演示窄范围 HTTPS 调试配置写法、银行应用证书锁定冲突排查以及防范高危第三方脚本的安全边界。',
  geoSnapshot: {
    whatIsIt: '面向进阶用户的 Quantumult X 请求改写、本地 CA 证书信任、网络活动抓包审查与脚本安全边界实操指南。',
    publicFacts: '配置内通过 rewrite_local、rewrite_remote、task_local 与 mitm 分节协同工作；HTTPS 内容级查看或改写必须安装并手动信任本地生成的 CA 根证书且显式声明目标 hostname。',
    checkFocus: '严禁使用全站通配符开展无差别 HTTPS 解密、避免安装来源不明的远程 JavaScript 脚本、防范证书锁定应用出现网络中断。',
    basis: '依据 Quantumult X 公开配置语法结构、iOS/iPadOS 系统根证书安全模型及常见移动端网络调试实务整理。',
    unknowns: '不同第三方 App 会随版本升级加强证书锁定或混淆接口结构，历史社区重写规则的实际有效性需以当前目标接口返回为准。'
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：明确区分调试需求与日常上网',
      paragraphs: [
        '在所有 iOS 代理工具里，Quantumult X 之所以能在老玩家群体中保持多年热度，很大一部分功劳来自它成熟的 rewrite 重写生态、直观的 HTTP 活动记录以及灵活的 JavaScript 脚本接口。然而也是这一套能力，让许多新手在还不了解加密原理时就贸然开启全局 HTTPS 解密、胡乱叠加几十个远程脚本仓库，最终导致网银闪退、耗电飙升甚至登录态暴露。',
        '在触碰任何一行 rewrite 或 mitm 配置前，先问自己一个实在问题：当前需求只是想查清某个接口打不开的原因，还是确实要对某个自己信任的非敏感域名执行请求头修正或响应净化？如果仅仅是为了正常查阅网页和使用流媒体，保持重写空置、不生成本地 CA 证书反而更安全也更省内存。如果确实需要调试自有接口或使用可信轻量重写片段，请先备份好当前无解密的稳定配置，以便随时一键回退。'
      ],
      list: [
        '确认已经熟悉基础分流规则（filter）与网络活动记录的开启方法，知道如何从日志中辨认目标域名。',
        '明确将要调试或重写的应用是否属于银行、政务、支付或核心办公系统，此类服务一律不要纳入解密名单。',
        '如需引用开源社区里的重写片段或脚本，务必提前打开纯文本地址人工扫读代码意图，拒绝看不懂的加密混淆 JS。',
        '了解在 iOS 系统设置中手动撤销根证书信任的操作路径，确保调试完成后能干净收尾。'
      ]
    },
    {
      id: 'env',
      heading: '适用环境与能力层级对照',
      paragraphs: [
        'Quantumult X 对网络流量的介入分为几个逐层加深的环节：最外层是只看域名或 IP 的 filter 分流，开销最小且不触及报文；往里一层是不解密状态下的 HTTP 活动元数据观察与明文 HTTP 请求改写；再往里才是配合自签 CA 证书工作的 HTTPS MITM 解密、rewrite 重写与脚本加工；而 task_local 则属于按 cron 时间表达式定期唤醒执行的后台脚本工具。在手机和 iPad 上同时启用多层介入时，内存和电量开销也会随之阶梯式上升。'
      ],
      table: {
        headers: ['功能模块', '是否需要 MITM 证书', '主要作用范围', '风险与资源开销'],
        rows: [
          ['filter_local / filter_remote', '不需要', '决定域名与 IP 走直连、拦截或代理组', '极低，日常常开首选'],
          ['rewrite 简单重定向或丢弃（明文 HTTP）', '仅 HTTP 无需解密', '针对明文路径执行 302 跳转或 reject', '低，但现代站点多数已全站 HTTPS'],
          ['HTTPS MITM 与脚本重写', '必须生成并信任 CA', '解密指定 hostname 的 HTTPS 报文头与正文', '高，易触发 SSL Pinning 且存在隐私风险'],
          ['task_local 定时脚本任务', '通常不需要', '按周期触发轻量 JS 拉取通知或状态信息', '中，高频复杂脚本会增加后台唤醒耗电']
        ]
      }
    },
    {
      id: 'steps',
      heading: '详细操作步骤：受控生成证书与窄范围调试流程',
      paragraphs: [
        '当确有合法合规的自查或网页元素净化需求，需要开启 HTTPS 解密并配合简单 rewrite 时，严格遵循窄范围、可逆、可审计的操作顺序至关重要。以下五步把风险锁死在单个已知测试域名之内。'
      ],
      list: [
        '第一步，在设置页进入重写与 MitM 区域，生成专属本地 CA 证书并导出安装描述文件。切记每台设备应独立生成自己的私有证书并妥善保管密码，不要图省事去网盘下载别人共享出来的 CA 证书文件，否则相当于把整台手机的加密钥匙交给了陌生人。',
        '第二步，前往 iOS 或 iPadOS 系统设置，先在“已下载描述文件”中完成安装，再依次打开“通用—关于本机—证书信任设置”，手动打开刚刚安装的 Quantumult X 根证书完全信任开关。缺少第二步系统信任时，所有命中解密名单的 HTTPS 请求都会直接报证书无效错误。',
        '第三步，回到 Quantumult X 配置文件中的 mitm 段落，仅填写当前要观察的极少数明确主机名（例如 api.example-test.com）。绝不要为了图省事写入星号通配符拦截全机所有域名。',
        '第四步，先不挂任何重写脚本，打开主界面网络活动记录并复现一次目标操作。在日志页点开刚刚捕获的对应域名请求，核查请求方法、路径、请求头与响应体结构是否符合预期，明确问题到底发生在哪个参数上。',
        '第五步，按最小改动原则在 rewrite_local 中补充一条针对该精确路径的规则（如重定向、响应拒绝或仅读取摘要的调试脚本），保存并复测效果；调试结束后如果不再需要长期运行，及时把域名从 hostname 移除或关闭全局 MitM 开关。'
      ]
    },
    {
      id: 'example',
      heading: '实际操作示例：精确匹配单个域名的重定向与日志调试',
      paragraphs: [
        '下面的示范片段演示了如何把 MITM 解密严格约束在自有测试子域名下，同时利用一条简洁的 url 302 重定向、一条精确路径 reject-200 空响应返回以及一条低频定时提醒骨架展示语法差别。所有地址均为教学占位符，实际操作时请替换成自己拥有调试权或明确可信的域名与路径。'
      ],
      codeBlock: `; Quantumult X 窄范围 rewrite 与 MITM 教学示例（占位域名，不可直接用于生产）

[mitm]
; 仅对明确的单个调试子域名启用解密，严禁写为 * 全站通配
hostname = debug-api.example.org

[rewrite_local]
; 1. 将旧版说明页路径 302 跳转至新版路径
^https:\/\/debug-api\.example\.org\/v1\/legacy-notice url 302 https://debug-api.example.org/v2/notice

; 2. 拦截特定测试遥测接口并返回空 HTTP 200，减少客户端报错重试
^https:\/\/debug-api\.example\.org\/telemetry\/ping$ url reject-200

; 3. 仅对确实核验过源码的本地调试脚本开放响应头/体检查
; ^https:\/\/debug-api\.example\.org\/v2\/status$ url script-response-body debug-status.js

[task_local]
; 每日上午 9 点执行一次低频轻量状态通知脚本（示例注释）
; 0 9 * * * my-daily-check.js, tag=日常状态检查, enabled=false`
    },
    {
      id: 'config-notes',
      heading: '配置说明：常见 rewrite 动作类型与正则收窄技巧',
      paragraphs: [
        '在 rewrite_local 语法里，每一行通常由“匹配正则、动作关键字、可选目标或脚本文件”组成。日常最轻量也最安全的动作是 reject、reject-200、reject-dict 与 url 302：reject 会直接断开命中请求，reject-200 则返回空白成功状态避免部分应用不断重连，reject-dict 返回空 JSON 对象兼容强校验响应格式的前端逻辑。相比之下，script-request-header 与 script-response-body 会启动内嵌 JavaScript 引擎并把报文内容交给脚本处理，因此无论是内存峰值还是代码审计成本都高出一截。',
        '撰写正则时尽量使用锚点符号收紧边界，精确写出协议、完整子域名与具体路径结尾，不要只写一个短关键词去横扫全部 HTTPS 流量。在 iOS 系统有限的后台资源下，几十条松散且反复触发回溯的正则表达式会明显拖慢网页首包解析，也会增加网络扩展异常重启的概率。至于 task_local 里的定时表达式，建议把非紧急任务设在每天一到两次即可，尽量避免每分钟唤醒的激进频率。'
      ]
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：证书锁定闪退与重写不生效排查',
      paragraphs: [
        '开启 MITM 后最常收到的求助是“某某银行、支付软件或大型社交 App 突然提示网络异常无法登录”。这并非节点坏了，而是这些应用启用了严谨的 SSL Pinning（证书锁定）防护机制：客户端内预置了官方公钥指纹，一旦检测到通信链路上出现了 Quantumult X 自签 CA 证书就立即中断握手以防中间人窃听。解决方式毫不复杂，检查 mitm 的 hostname 是否误覆盖了泛域名，或者把报错应用的相关域名立即移出解密列表并切回直连，网络就会恢复。',
        '反过来，如果一条重写规则始终没有触发预期效果，可以按四个核查点逐一排查：第一，确认顶部总开关以及设置中的“重写”与“MitM”总开关均已打开；第二，确认 iOS 系统证书信任设置里该证书仍处于开启状态（系统大版本更新后偶见需要复核）；第三，打开网络活动记录核对实际请求域名是否完全包含在 hostname 清单内且无漏掉二级前缀；第四，检查正则里的斜杠与点号转义是否写错，以及是否同时存在其他规则提前 reject 或走了缓存导致根本没发出网络请求。'
      ]
    },
    {
      id: 'security',
      heading: '安全注意事项：把第三方脚本与解密范围当成高危权限',
      paragraphs: [
        '开启 MITM 本质上是主动在自己的手机上引入了一个可控的中间人代理层。只要某一个域名被写进 hostname，而且同时运行着来历不明的远程 JS 脚本，该脚本理论上就能读取你在该域名下提交的账户 Cookie、会话令牌、表单字段乃至个人隐私响应体，并通过网络请求悄悄回传外部服务器。正因如此，行业内安全实践始终强调一条红线：绝对不要使用网上打包好的“全站通配解锁脚本”，也不要盲目订阅无法核验作者与源码变更历史的远程 rewrite_remote 地址。',
        '如果你的设备平时同时用于处理重要财务、工作邮件或公司代码仓库，更建议保持日常运行配置与临时调试配置彼此分离：日常主配置里彻底关闭 MITM 与所有非必要脚本，只有确实需要分析某个问题接口时，才短时切到测试配置并在定位完毕后立刻关掉解密开关。同时留意不要随意将包含抓包明文请求头（尤其是 Authorization 或 Cookie 字段）的截图分享给他人。'
      ]
    },
    {
      id: 'summary',
      heading: '总结',
      paragraphs: [
        'Quantumult X 的 rewrite、MITM 与 JavaScript 任务功能确实赋予了移动端罕见的网络可观测与定制深度，但能力越大越需要克制。牢记分流归分流、调试归调试的边界，只对明确知道目的的极少数非敏感主机名开启解密，坚持亲自核验每一份外部脚本与正则片段，就能在享受清晰活动日志和精准重写便利的同时，稳稳守住手机的安全与续航底线。'
      ]
    }
  ],
  faq: [
    {
      q: '为什么我在 Quantumult X 里安装好了 CA 证书描述文件，访问 HTTPS 仍报证书错误？',
      a: '在 iOS 和 iPadOS 上，安装描述文件只是把证书存进设备，默认并未赋予其签发可信 HTTPS 连接的权限。你还需要手动前往系统设置的“通用—关于本机—证书信任设置”页面，找到对应的 Quantumult X 根证书并打开完全信任开关。如果开启后依然报错，请确认当前应用是否启用了拒绝用户自签证书的 SSL Pinning 安全机制。'
    },
    {
      q: '可以使用别人导出分享现成的 MITM CA 证书和私钥直接导入吗？',
      a: '绝对不要这样做。CA 根证书的私钥一旦掌握在他人手中，任何同网段攻击者或证书泄露者都可能用它伪造几乎所有受你设备信任的加密网站证书。每台手机或平板都应当在本地独立生成属于自己的全新 CA 证书，并妥善保管对应的私钥密码，更换设备或重装时重新生成和信任最安全。'
    },
    {
      q: '只是想屏蔽个别简单网页元素或做直连分流，一定要开 MITM 吗？',
      a: '大多数情况下不需要。如果是基于域名的广告追踪拦截或站点分流，直接用 filter_local 或精简的 filter_remote 执行 reject 与策略指定即可，完全不需要触碰 HTTPS 解密证书。只有需要读取或改写加密通信的具体 URL 路径、请求头与响应 JSON 正文时，才不得不引入 MITM 与对应 rewrite 规则。'
    },
    {
      q: '怎么安全处理网上找到的某条远程 rewrite_remote 订阅规则？',
      a: '首先直接用浏览器打开该链接核对是否为可读的纯文本规则文件，查看它声明的 hostname 有没有越界通配符、指向了哪些外部 JS 脚本；其次最好把自己真正需要的那几行复制进本地 rewrite_local 固化下来，避免远程源站以后被篡改或转售域名时，不知情的情况下自动拉取并执行高风险新脚本。'
    }
  ],
  relatedLinks: [
    { label: 'Quantumult X 档案总览', path: '/clients/quantumult-x/' },
    { label: '节点订阅与策略组编排指南', path: '/clients/quantumult-x/nodes-subscriptions-and-policy/' },
    { label: '内存闪退排查与 iCloud 备份指南', path: '/clients/quantumult-x/memory-fixes-and-icloud-backup/' },
    { label: '协议边界与 DNS 精细设置', path: '/clients/quantumult-x/protocol-limits-and-dns-setup/' },
    { label: '对比 Surge 客户端档案', path: '/clients/surge/' },
    { label: '对比 Loon 客户端档案', path: '/clients/loon/' }
  ]
};
