export default {
  code: 'CY-CT-CVR6',
  clientId: 'clash-verge-rev',
  seriesOrder: 6,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/clash-verge-rev/',
  activeNavPath: '/clients/',
  url: '/clients/clash-verge-rev/node-groups-and-policies/',
  category: 'Clash Verge Rev',
  badge: '策略分组',
  verifiedAt: '2026-12-26',
  title: 'Clash Verge Rev节点分组与策略组管理',
  seoTitle: 'Clash Verge Rev节点分组与策略组管理｜机场测一测',
  metaDescription: '详解 Clash Verge Rev 代理页面中的策略组机制，涵盖 select、url-test、fallback 与 load-balance 类型差异、延迟测速正确解读，以及利用 JS 扩展脚本自动构建地区分组。',
  summary: '帮助用户读懂机场订阅中层层嵌套的策略组逻辑，避免误信单纯低延迟测速与高倍率节点坑位，详解 select、url-test、fallback 与 load-balance 类型差异，并手把手演示如何借助正则筛选脚本把上百个杂乱节点整理成清爽实用的地区分组。',
  geoSnapshot: {
    whatIsIt: '指导 Clash Verge Rev 用户科学理解、切换与自动编排 mihomo 节点分组及策略组的进阶教程。',
    publicFacts: 'mihomo 原生支持 select 手动选择、url-test 自动测速优选、fallback 故障自动转移以及 load-balance 负载均衡等多类 proxy-groups 策略。',
    checkFocus: '理解自动测速组仅考察延迟而不代表解锁能力或真实单线程吞吐，区分主入口分组与子地区分组的嵌套关系，防范高倍率节点静默烧掉套餐流量。',
    basis: '依据 mihomo proxy-groups 官方配置字段、Clash Verge Rev 代理界面交互逻辑及多机场日常运维经验整理。',
    unknowns: '实际可用节点数量、倍率计费标准以及流媒体与 AI 平台风控解锁表现完全取决于所选机场服务商线路，客户端无法改变远端 IP 纯净度。',
  },
  sections: [
    {
      id: 'group-prep',
      heading: '使用前准备：走出节点数量与低延迟数字的误区',
      paragraphs: [
        '打开一份主流机场的订阅，代理页面上动辄出现四五十甚至上百个节点卡片，再叠加上自动选择、故障转移、流媒体、AI 服务、游戏加速、漏网之鱼等十来个策略组，很多新手第一眼看过去就会无从下手。更有不少人习惯闭着眼睛选那个测速数字最小的国家，或者任由自动测速组随意跳动，结果往往是流量莫名其妙见底、或者某个 AI 对话界面频繁触发验证退出。',
        '理顺策略组管理之前，先建立两条客观判断标准：第一，机场列表里的节点数量不等于真实独立机房数量，很多入口只是同一批落地机器挂了多条中转域名；第二，延迟测试（通常发送一次轻量 HEAD 或 HTTP 204 请求）只衡量往返速度，完全不能说明该节点是否支持 4K 视频持续高码率播放、是否属于低风控住宅型出口，以及它是不是按 3 倍或 5 倍流量倍率扣费。',
      ],
      list: [
        '登录机场控制台确认各节点命名里常见的倍率标识（如 0.5x、1x、2x、5x 或专线标签），先做到心中有数。',
        '在 Clash Verge Rev 代理页确认你能够顺利展开并折叠各策略组卡片，观察主分组中哪些选项指向其他子策略组而不是具体单节点。',
        '如准备自行编写脚本重排分组，提前记录当前订阅中 rules 规则所引用的原策略组名称，避免重命名后导致规则引用断裂。',
      ],
    },
    {
      id: 'group-types',
      heading: '适用环境：四类核心策略组的工作差异',
      paragraphs: [
        'Clash Verge Rev 代理页里呈现的每一张策略组卡片，背后都对应着 mihomo 配置中的一个 proxy-group 类型。弄清楚这四种常见机制的调度逻辑，才能根据你的实际用途挑选最合适的组合。',
      ],
      table: {
        headers: ['策略组类型（type）', '自动切换与选取机制', '最适合搭配的场景', '日常使用需要注意的隐患'],
        rows: [
          ['select（手动选择）', '完全由用户在界面点击锁定某一节点或子分组', 'AI 工具、远程办公 SSH、银行金融类固定出口需求', '节点突然故障时不会自己切换，需人工手动改选'],
          ['url-test（自动选择）', '按 interval 周期探测 url，自动选取延迟最低节点', '常规网页浏览、海外资料检索、短时轻量请求', '频繁切换不同国家或出口 IP，易触发对 IP 变动敏感的平台风控'],
          ['fallback（故障转移）', '按列表顺序逐个探测，首选可用就坚持用，挂了才切下一个', '希望主节点稳定不变、仅在彻底断流时自动接管备用线', '列表最靠前的节点如果虽然能通但很慢，不会主动让位给更快的'],
          ['load-balance（负载均衡）', '通过一致性哈希或轮询把并发连接分散到多个节点', '纯无状态并发抓取或少数明确允许分散出口的测试环境', '普通登录网站和视频平台可能因来源 IP 跳跃导致会话失效报错'],
        ],
      },
    },
    {
      id: 'group-steps',
      heading: '详细操作步骤：高效筛选、固定与测试策略组',
      paragraphs: [
        '不需要一上来就重写整份配置，日常使用只需按以下三个步骤梳理好主界面里的分组选择，就能大幅减少重复点击和无谓的流量浪费。',
      ],
      subsections: [
        {
          id: 'grp-step-1',
          heading: '第一步：辨认主业务分组与嵌套子组结构',
          paragraphs: [
            '许多机场会在顶层设置一个名为节点选择或 Proxies 的总开关组，其内部候选既包含具体的单个香港或日本节点，也包含自动选择、故障转移、香港节点、日本节点等子分组。当你给 AI 服务单独配了美国或新加坡节点组时，即便主节点选择组依然停留在低延迟的香港出口，访问 AI 平台的流量也会优先走 AI 组所锁定的地区，互不干扰。',
          ],
        },
        {
          id: 'grp-step-2',
          heading: '第二步：科学发起延迟测试并利用搜索与排序',
          paragraphs: [
            '点击某个策略组右上角的闪电测速图标，客户端只会针对当前分组内的节点发起批量延迟检测。测速结果返回后，留意节点列表上的颜色与毫秒值，同时也可用组内筛选框输入关键词（例如日本、新加坡、1x）快速收敛范围，或者按延迟升序排列。测试完毕后，别忘了结合自己的流量套餐排查是否误选中了标有高倍率的专线节点。',
          ],
        },
        {
          id: 'grp-step-3',
          heading: '第三步：保持关键业务出口固定并善用缓存记忆',
          paragraphs: [
            'Clash Verge Rev 会借助配置根目录下的 cache.db 自动记住你上次为每个 select 分组选中的节点，软件重启或电脑休眠唤醒后通常仍能保持一致。对于需要稳定地区 IP 的远程开发 SSH、海外 SaaS 后台与 AI 助手，建议一律固定在 select 分组中的优质单节点上；如果经常碰到晚高峰单一节点波动，更推荐把它放到只包含两三个同地区节点的 fallback 故障转移组里，兼顾 IP 地区一致与断线自动恢复。',
          ],
        },
      ],
    },
    {
      id: 'group-example',
      heading: '实际操作示例：用扩展脚本自动提取按地区分类的清爽分组',
      paragraphs: [
        '假如你的机场订阅只给了一个包含 80 个节点的混杂大列表，既没有区分香港、日本、美国，也没剔除高倍率试验线，每次切换节点都要滑半天滚轮。下面的 JavaScript 扩展脚本可以无损挂载在目标订阅上，自动按节点名称正则提取低倍率可用节点，生成香港、日本与新加坡三个故障转移或自动选择子组，同时保留原有规则所需的顶层组名。',
      ],
      codeBlock: `// Clash Verge Rev 扩展脚本示例：按地区正则自动构建子分组并过滤高倍率提示节点
function matchNodes(names, pattern) {
  return names.filter((n) => pattern.test(n) && !/剩余|到期|官网|3x|5x/i.test(n));
}

function main(config) {
  if (!config || !Array.isArray(config.proxies) || !Array.isArray(config["proxy-groups"])) {
    return config;
  }
  const allNames = config.proxies.map((p) => p.name).filter(Boolean);
  const hk = matchNodes(allNames, /香港|HK|Hong\\s*Kong/i);
  const jp = matchNodes(allNames, /日本|JP|Tokyo|Osaka/i);
  const sg = matchNodes(allNames, /新加坡|狮城|SG|Singapore/i);

  const customGroups = [];
  if (hk.length) {
    customGroups.push({
      name: "HK-自动优选",
      type: "url-test",
      url: "https://www.gstatic.com/generate_204",
      interval: 600,
      tolerance: 50,
      proxies: hk,
    });
  }
  if (jp.length) {
    customGroups.push({
      name: "JP-故障转移",
      type: "fallback",
      url: "https://www.gstatic.com/generate_204",
      interval: 300,
      proxies: jp,
    });
  }
  if (sg.length) {
    customGroups.push({
      name: "SG-手动锁定",
      type: "select",
      proxies: sg,
    });
  }

  // 把新建子组注入原列表，并挂入第一个主选择组最前面（不破坏原规则引用）
  const extraNames = customGroups.map((g) => g.name);
  const mainGroup = config["proxy-groups"][0];
  if (mainGroup && Array.isArray(mainGroup.proxies) && extraNames.length) {
    mainGroup.proxies = extraNames.concat(mainGroup.proxies);
  }
  config["proxy-groups"] = config["proxy-groups"].concat(customGroups);
  return config;
}`,
      list: [
        'tolerance: 50 参数对 url-test 非常关键：只有当新节点延迟比当前节点低出 50 毫秒以上时才会切换，避免因为两三毫秒的正常抖动而频繁跳来跳去。',
        '脚本里检测 interval 设在 300 到 600 秒较为温和，切勿为了追求实时把 interval 设为 5 秒或 10 秒，高频并发探测不仅耗电还会浪费流量甚至引发机场防火墙误封。',
        '注意示例没有删掉原订阅的顶层 proxies 或破坏原有主分组名称，因此原有规则里的引用链全部保持完好无损。',
      ],
    },
    {
      id: 'group-config-details',
      heading: '核心策略组参数与隐藏细节说明',
      paragraphs: [
        '当你翻阅机场配置或自己微调 YAML 时，有几个影响实际切换手感和性能的小参数经常被忽略，理解它们能让你对策略组行为拥有精准预期。',
      ],
      list: [
        'lazy 懒惰检测机制：在较新版本的 mihomo 中，url-test 与 fallback 默认启用 lazy 模式，意思是只有当某个分组确实被活跃流量选中时才会发起后台测速，极大减轻了多分组并发探测对本地宽带与电池的压力。',
        'hidden 隐藏辅助分组：有些机场会在 YAML 里把内部中转用的辅助组设为 hidden: true，因此在 Clash Verge Rev 界面中看不到它，这属于正常设计而非节点丢失。',
        'dialer-proxy 链式前置：在进阶玩法中，部分用户会利用节点的 dialer-proxy 字段指向另一个策略组，实现先通过高速国内入口中转再连接自定义落地机器，排查此类复杂链路时务必同步打开连接面板观察双跳节点状态。',
        '测速目标 url 选取：若所处网络环境屏蔽或限速了某个测速 URL，整个自动选择组可能会误以为所有节点全部超时；替换为稳定返回 204 状态码的通用探测地址能提高健康判断准确度。',
      ],
    },
    {
      id: 'group-troubleshooting',
      heading: '常见策略组与测速异常故障解决',
      paragraphs: [
        '在策略组操作中，用户遇到最多的困扰往往集中在测速数字与体感严重不符，或者脚本修改后无法生效。',
      ],
      list: [
        '某策略组测速全部显示 timeout，但单点节点直连似乎正常：检查该分组配置的探测 url 是否在当前网络或节点上不可达，可临时换用另一常用 204 测速地址并在日志中查看具体 HTTP 错误。',
        '明明手动切到了美国节点，打开 AI 网站却还是提示香港地区不支持：多半是你切换的是主节点选择组，而规则里为 AI 域名单独配了独立策略组，需在代理页面往下找到对应 AI 业务组单独修改。',
        '使用扩展脚本新建分组后，激活订阅提示 group not found 或空列表：这是正则表达式没匹配到任何节点导致 proxies 数组为空，务必像上方示例那样先判断 length 大于 0 再推入 proxy-groups。',
        '重启软件后手动选好的节点又跳回了列表第一项：检查 cache.db 是否拥有正常写入权限，或者确认机场刚刚刷新订阅修改了该节点的后缀名称（比如把流量或维护备注改写了，导致旧缓存名称失配）。',
      ],
    },
    {
      id: 'group-security',
      heading: '策略组编排中的安全与成本注意事项',
      paragraphs: [
        '从安全与账单两个角度出发，策略组管理同样有需要守住的底线。在成本上，尽量不要把按 3x 以上计费的高倍率专线混入无限制的 url-test 自动优选组中，因为一旦高倍率节点碰巧延迟低了 10 毫秒，所有大文件下载与视频缓存都会自动涌入该节点，一夜之间就能消耗掉大半个月的流量配额。',
        '在安全上，尽量少将他人分享的未知免费节点与主力付费订阅混编进同一个 fallback 或 load-balance 组里。不可信的公共出口不仅可能记录甚至篡改明文连接，还容易因为被大量用户滥用而牵连你的常用账号触发风控锁定。',
      ],
    },
    {
      id: 'group-summary',
      heading: '总结',
      paragraphs: [
        '好的节点分组设计追求的是“清晰、克制、可预测”：日常浏览交给带合理 tolerance 容差的低倍率自动优选组，AI 平台、SSH 与登录态敏感业务固定在单地区 select 或 fallback 组，高倍率专线单独隔离按需手动启用。善用正则筛选脚本整理杂乱节点后，Clash Verge Rev 的代理页面将变得清爽高效。当哪天即使选了正常节点依然整机失联时，请继续阅读下一篇日志分析及无法联网解决方案。',
      ],
    },
  ],
  faq: [
    {
      q: '为什么 url-test 自动选择组经常把节点切来切去，反而让网页加载更慢？',
      a: '这通常是因为配置里的 tolerance 容差值设得太小（甚至为 0），同时检测间隔 interval 又过于频繁。跨境线路本身存在十到三十毫秒的正常抖动，一旦新节点稍快一点内核就立刻切换出口，正在进行的 TLS 握手和长连接就会被迫重建。将 tolerance 调整至 50 到 100 毫秒、interval 放宽到 300 至 600 秒即可明显改善稳定性。',
    },
    {
      q: '代理页面里的延迟测试数字只有 40ms，为什么看 4K 视频依然不停转圈缓冲？',
      a: '延迟测速只反映本地发出一个小数据包到达远端并收到 204 响应的往返耗时，不代表这条节点在晚高峰时段拥有足够的持续下载吞吐或较低的丢包率。高带宽视频播放更依赖单线程持续速率与国际段拥堵控制，遇到延迟低却卡顿时，可以直接手动切换到同地区其他线路或低负载备选出口做真实播放对比。',
    },
    {
      q: '在 Clash Verge Rev 里能否把两家不同机场的节点放进同一个策略组里互备？',
      a: '可以，利用扩展脚本把另一份本地配置或远程 proxy-providers 中的节点拉入同一套配置，并在 proxy-groups 中通过 use 字段统一汇总即可。但操作前务必注意避免两家机场存在重名节点导致校验报错，并确认多份机场的订阅令牌与更新策略均在本地安全管控范围内。',
    },
  ],
  relatedLinks: [
    { label: 'Clash Verge Rev 详情页', path: '/clients/clash-verge-rev/' },
    { label: '上一篇：DNS 设置与解析故障处理', path: '/clients/clash-verge-rev/dns-config-and-troubleshooting/' },
    { label: '下一篇：日志分析及无法联网解决方案', path: '/clients/clash-verge-rev/logs-and-no-internet-fixes/' },
    { label: '延伸阅读：代理模式及规则模式实战', path: '/clients/clash-verge-rev/proxy-modes-and-rules/' },
    { label: '返回全部客户端教程', path: '/clients/' },
  ],
};
