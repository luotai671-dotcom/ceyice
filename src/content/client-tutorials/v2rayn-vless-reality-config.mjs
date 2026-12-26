export default {
  code: 'CY-CT-V2N3',
  clientId: 'v2rayn',
  seriesOrder: 3,
  isPopular: true,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/v2rayn/',
  activeNavPath: '/clients/',
  url: '/clients/v2rayn/vless-reality-config/',
  category: 'v2rayN',
  badge: '协议配置',
  verifiedAt: '2026-12-26',
  title: 'v2rayN VLESS配置完整教程：XTLS-Vision、Reality握手参数与双核切换详解',
  seoTitle: 'v2rayN VLESS配置完整教程：Reality参数含义、uTLS指纹与排错｜机场测一测',
  metaDescription: '系统拆解v2rayN手动与导入配置VLESS协议的全部核心字段，重点说明XTLS-Vision流控、Reality公钥与ShortId、SNI伪装域名、uTLS指纹及Xray与sing-box双核切换。',
  summary: 'VLESS叠加Reality已成为当前主流轻量化传输组合。本文深入v2rayN的VLESS编辑界面，逐项解释encryption、flow、publicKey、shortId、fingerprint与传输层的填写规则，对比Xray-core与sing-box支持差异，并提供标准脱敏示例与握手排错指南。',
  geoSnapshot: {
    whatIsIt: '面向v2rayN用户的VLESS协议与Reality/TLS传输层参数精讲与排错手册。',
    publicFacts: 'VLESS本身不自带载荷加密，通常配合TLS或Reality提供机密性与抗主动探测；Xray-core对该生态参数（如Vision、XHTTP）保持原生同步，sing-box亦支持常规VLESS+Reality组合。',
    checkFocus: '核对UUID、encryption固定为none、flow流控匹配、Reality的pbk/sid/sni严格一致以及系统时钟误差。',
    basis: '依据Xray-core与sing-box公开协议规范及v2rayN节点编辑表单字段结构整理。',
    unknowns: '不同服务商可能采用差异化目标SNI回落策略与传输层封装（TCP/Vision、gRPC或XHTTP），参数须与服务端保持严格对应。',
  },
  sections: [
    {
      id: 'vless-prep',
      heading: '使用前准备：理清VLESS依赖边界与获取完整参数',
      paragraphs: [
        '相比早期的VMess协议，VLESS去掉了冗余的内层对称加密和复杂时间校验机制，把传输安全完全交给外层TLS或Reality通道承担，从而减少双重加解密带来的CPU开销。也正因为这个设计，单独裸奔的VLESS不具备保密性，在实际部署中必须搭配TLS证书或XTLS-Reality才能安全工作。',
        '在打开v2rayN编辑器前，请确保手里拿到了服务端给出的完整参数清单，哪怕漏掉一个短ID字符或混淆了流控大小写都会直接导致握手中断。同时提前检查核心目录里的Xray-core是否处于较新版本，老旧核心可能无法识别新的传输模式（例如XHTTP）或新版uTLS指纹标识。',
      ],
      list: [
        '基础身份项：服务器地址、端口（常见443）、用户ID（标准UUID格式）。',
        '安全传输项：TLS或Reality开关、SNI（目标伪装域名）、uTLS浏览器指纹（fingerprint）。',
        'Reality专属项：公钥（publicKey / pbk）、短ID（shortId / sid）以及可选蜘蛛路径（spiderX / spx）。',
        '传输协议项：tcp、grpc、ws、xhttp 等具体类型及对应路径或服务名，Vision模式下流控通常为 xtls-rprx-vision。',
      ],
    },
    {
      id: 'vless-env',
      heading: '适用环境：何时选Xray-core，何时尝试sing-box',
      paragraphs: [
        '在v2rayN里配置VLESS节点前，先弄清后端核心分工非常关键。项目默认对VLESS优先映射Xray-core，因为XTLS-Reality、xtls-rprx-vision流控以及XHTTP等传输特性本身源自Xray生态，字段更新最及时且兼容性最稳妥。',
        '如果你在同一节点池里混用Hysteria2和TUIC，或者希望利用sing-box的全局路由与TUN堆栈统一接管，可以在核心类型设置里按协议分别指派：让VLESS继续交由Xray-core驱动，而把QUIC类新协议交给sing-box；也可以在特定排错时临时将VLESS切换至sing-box做对照测试，验证问题是否出在单核心实现差异上。',
      ],
      table: {
        headers: ['特性或参数', 'Xray-core', 'sing-box', '配置建议'],
        rows: [
          ['VLESS + TCP + Reality + Vision', '原生首发支持', '良好支持', '日常主力推荐绑定Xray-core'],
          ['VLESS + gRPC / WebSocket + TLS', '完全支持', '完全支持', '两核均稳健，注意path与serviceName写法'],
          ['VLESS + XHTTP 新型传输', '原生持续迭代', '视版本支持范围', '优先使用新版Xray-core运行'],
          ['uTLS 指纹（chrome/firefox/safari）', '完整支持', '完整支持', '建议选用常规主流浏览器指纹如chrome'],
        ],
      },
    },
    {
      id: 'vless-steps',
      heading: '详细操作步骤：手工录入与编辑器核对全流程',
      paragraphs: [
        '尽管大多数时候我们可以直接粘贴服务商提供的vless://分享链接，但在自建测试或某一项字段解析出错时，必须掌握在v2rayN表单中逐项核对和手工填写的方法。',
      ],
      ordered: [
        '打开v2rayN主界面，点击顶部菜单“服务器”并选择“添加[VLESS]服务器”，弹出节点参数编辑窗口。',
        '依次填入别名备注、服务器地址（域名或IP）、端口号以及完整的UUID，确保字符串首尾没有多出空格或不可见换行符。',
        '确认加密方式（encryption）保持为 none（若服务端未启用其他实验加密选项，不要随便改动此项），并在流控（flow）下拉框中选择与服务端一致的值：TCP叠加Reality或TLS的常见推荐配置为 xtls-rprx-vision，而WebSocket或gRPC传输则必须留空。',
        '切换传输协议（network）：直连Vision场景选 tcp，伪装类型保持 none；CDN或反代场景按服务端选择 ws、grpc 或 xhttp，并严格补齐对应的伪装域名（host）与路径（path或serviceName）。',
        '设置传输层安全（TLS）：选择 reality（若为传统自有证书站点则选 tls）。在SNI栏填入服务端指定的伪装域名，在Fingerprint栏选择常见浏览器指纹（如 chrome 或 firefox），避免盲目填入随机未知字符串。',
        '若安全层为 reality，继续填写 publicKey（即分享链接里的pbk参数，注意是公钥而非服务端私钥）、shortId（即sid参数，若服务端为空则留空），保存后先对该单节点执行真连接延迟探测，观察底部日志确认无握手报错。',
      ],
    },
    {
      id: 'vless-example',
      heading: '实际操作示例：脱敏URI到客户端表单的一一映射',
      paragraphs: [
        '下面给出一份完整的脱敏VLESS + Reality + Vision分享链接，以及它在v2rayN生成的核心配置片段中的大致映射逻辑。通过对照这组样本，你可以立刻判断任何一条导入链接是否缺失关键参数，也可以直接用于排错核对。',
      ],
      codeBlock: `# 脱敏 VLESS + Reality + Vision 分享链接示例
vless://11111111-2222-4333-8444-555555555555@example-edge.invalid:443?encryption=none&flow=xtls-rprx-vision&security=reality&sni=www.example.com&fp=chrome&pbk=DEMO_PUBLIC_KEY_BASE64URL_STRING&sid=a1b2c3d4&type=tcp#Reality-Sample

# 关键字段对应关系：
# id (UUID)      -> 11111111-2222-4333-8444-555555555555
# encryption     -> none
# flow           -> xtls-rprx-vision（仅限 tcp + tls/reality）
# network (type) -> tcp
# security       -> reality
# sni            -> www.example.com（必须与服务端 dest 匹配的域名）
# fingerprint    -> chrome（uTLS 客户端握手指纹）
# publicKey(pbk) -> DEMO_PUBLIC_KEY_BASE64URL_STRING（公钥，严禁填私钥）
# shortId (sid)  -> a1b2c3d4（十六进制短ID）`,
    },
    {
      id: 'vless-fields',
      heading: '配置说明：易错字段边界与传输组合约束',
      paragraphs: [
        'VLESS节点之所以容易出现“参数看起来都填了却死活连不上”，很大程度上是因为部分选项之间存在严格的互斥关系，或者老旧客户端不支持新引入的字段组合。',
      ],
      list: [
        'allowInsecure 跳过证书校验：在使用Reality时该选项没有意义且应保持false；使用传统TLS自有证书时也应尽量修复域名证书链，而不是长期打开跳过校验降低抗中间人攻击能力。',
        'flow 与传输层互斥：xtls-rprx-vision 只适用于裸TCP叠加TLS或Reality的组合。如果你在WebSocket、gRPC或者Hysteria类节点上强行填写了Vision流控，核心启动时会直接报错拒绝运行。',
        'Mux 多路复用开关：在启用了 xtls-rprx-vision 流控的VLESS节点上，不要同时强行开启传统Mux多路复用，二者机制冲突会引发断流或吞吐骤降。',
        'ALPN 设置：Reality模式通常由目标伪装站自动协商，常规留空即可；传统TLS搭配gRPC时往往需要h2，而WebSocket则常见http/1.1或留空自动协商。',
        '传输层附加参数对照：使用WebSocket时必须核对host请求头与path斜杠开头格式；使用gRPC时须区分serviceName与多路复用模式；使用XHTTP时应与服务端保持mode（如auto、stream-one或packet-up）一致，避免出现静默超时。',
        'spiderX 路径边界：部分Reality分享链接附带spx=/之类参数，它主要用于控制未通过校验时的爬虫探测行为路径，常规客户端填入服务端给出的默认值或保留默认斜杠即可，不必自行杜撰长路径。',
      ],
    },
    {
      id: 'vless-fix',
      heading: '常见故障解决：Reality握手失败、超时与核心报错',
      paragraphs: [
        '遇到VLESS节点真连接测试返回-1时，打开v2rayN底部的日志信息面板（必要时临时把日志级别调至warning或info），根据关键词就能迅速锁定根因。切记一次只改动一个字段后重新测试，避免同时调整flow、核心版本和SNI反而掩盖真正的报错原因。',
      ],
      list: [
        '日志提示 invalid publicKey 或 base64 解码错误：通常是复制分享链接时截断了pbk参数，或者误将带等号填充的标准Base64与Base64URL混填，甚至误填了服务端私钥。',
        'TCP端口通畅但TLS握手立刻被重置或超时：重点核查SNI域名拼写、shortId是否与服务端列表完全匹配，以及目标伪装站点本身在服务端网络上是否仍支持TLS 1.3和正常响应。',
        '核心报错不支持 xhttp 或 unknown field：说明当前bin\\xray目录下的Xray-core版本过旧，通过客户端内置更新功能升级对应核心后再重新测试即可。',
        '间歇性出现 authentication failed 或握手拒绝：检查Windows本机系统时钟偏差是否过大；即便VLESS弱化了时间窗口依赖，外层TLS与部分配套认证仍要求时间处于合理范围。',
      ],
    },
    {
      id: 'vless-security',
      heading: '安全注意事项：严控私钥边界与明文节点风险',
      paragraphs: [
        '配置自建VLESS节点时，绝对要区分公钥与私钥的存放位置：客户端的v2rayN表单永远只填公钥（publicKey），服务端配置文件里的privateKey绝不能下发给终端或写入分享链接。同时，切勿为了排查方便就把 security 改为 none 去明文传输流量，那样不仅失去所有加密保护，还会令通信特征彻底暴露。',
        '使用公共或机场提供的Reality节点时，也不要盲目追求所谓“冷门小站SNI”而随意自行篡改SNI参数，因为客户端的SNI必须与服务端白名单严格一致，擅自修改不仅无法正常握手，还会引发额外的异常探测风险。',
      ],
    },
    {
      id: 'vless-summary',
      heading: '总结',
      paragraphs: [
        '掌握VLESS与Reality在v2rayN中的配置逻辑，关键在于看懂四组核心关系：加密与TLS解耦、flow与TCP传输绑定、pbk/sid/sni与服务端严格对齐，以及按协议灵活指派Xray-core与sing-box核心。养成先核对字段互斥再做真连接探测、遇到失败直接查日志关键词的习惯，就能高效排查绝大多数协议握手故障。接下来可继续学习v2rayN路由规则与分流设置，让国内外流量各行其道。',
      ],
    },
  ],
  faq: [
    {
      q: '在v2rayN中把VLESS节点的encryption改成auto或aes-128-gcm会更安全吗？',
      a: '不会，反而会直接导致连接失败。VLESS协议的原生设计就是取消协议层重复加密，标准客户端与服务端默认都约定 encryption 为 none，真正的机密性和完整性完全由外层TLS或Reality负责保护。强行把该字段改成VMess里常见的加密算法名称会导致核心校验报错或协议解析失败。',
    },
    {
      q: '使用VLESS + Reality时，需要自己买域名并申请SSL证书吗？',
      a: '不需要自己购买域名或部署Let’s Encrypt证书。Reality机制的核心特征之一就是借用合法可信的目标外部站点完成TLS 1.3握手伪装，只需在客户端准确填写服务端指定的SNI、公钥和短ID即可。如果是机场订阅用户，这些参数都已经由服务商自动生成，导入后直接测试即可使用。',
    },
    {
      q: '为什么同一条VLESS节点用Xray-core能连通，切到sing-box却提示失败？',
      a: '不同核心对新兴传输参数和字段默认值的跟进速度并不完全同步。例如部分最新的XHTTP参数、特定uTLS指纹或非标准查询串组合，在Xray-core中原生支持，而旧版本sing-box可能忽略或拒绝识别。排查时可以先对比binConfigs下生成的临时JSON，确认是核心版本过旧还是传输类型暂不兼容。',
    },
    {
      q: 'Reality里的fingerprint（uTLS指纹）选chrome和randomized有什么区别？',
      a: '选chrome会稳定模拟Chrome浏览器的TLS ClientHello握手特征，兼容性最好且符合大多数桌面用户的真实流量画像；选randomized会随机生成指纹特征，理论上增加变化但极少数严格站点可能对非主流组合敏感。日常在Windows桌面端使用，优先保持为chrome或firefox通常最为稳妥。',
    },
  ],
  relatedLinks: [
    { label: '返回 v2rayN 详情页', path: '/clients/v2rayn/' },
    { label: '上一篇：节点添加与订阅管理', path: '/clients/v2rayn/servers-and-subscriptions/' },
    { label: '下一篇：路由规则与分流设置', path: '/clients/v2rayn/routing-rules-and-split/' },
    { label: '连接失败、超时和DNS排错', path: '/clients/v2rayn/connection-timeout-and-dns/' },
    { label: '了解通用核心 sing-box', path: '/clients/sing-box/' },
    { label: 'Windows 客户端总览', path: '/clients/windows/' },
  ],
};
