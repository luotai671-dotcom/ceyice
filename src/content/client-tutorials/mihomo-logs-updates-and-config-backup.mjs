export default {
  code: 'CY-CT-MHM5',
  clientId: 'mihomo',
  seriesOrder: 5,
  isPopular: false,
  domain: 'client-tutorial',
  groupId: 'clients',
  hubPath: '/clients/mihomo/',
  activeNavPath: '/clients/',
  url: '/clients/mihomo/logs-updates-and-config-backup/',
  category: 'Mihomo',
  badge: '运维升级',
  verifiedAt: '2026-12-26',
  title: 'Mihomo 日志排障、REST API 控制升级与配置脱敏备份实践',
  seoTitle: 'Mihomo 日志排障、REST API 控制升级与配置脱敏备份实践｜机场测一测',
  metaDescription: '面向长期运行的 Linux Mihomo 守护服务，讲解 journald 与 /logs 结构化检索、/connections 诊断、原子化核心升级回滚、Geo 库刷新以及脱敏备份策略。',
  summary: '把服务搭起来只是第一步，能从容应对半年后的异常断连、安全补丁升级和整机迁移，才算真正吃透了 Mihomo 运维。本篇汇总日志双通道排查、RESTful 接口日常维护、无痛原子替换升级以及可安全版本化的备份清单。',
  geoSnapshot: {
    whatIsIt: '面向 Linux 常驻 Mihomo 节点的全生命周期运维手册，涵盖实时日志与连接审计、API 触发更新、手工校验原子升级与脱敏备份回滚方案。',
    publicFacts: 'Mihomo RESTful API 官方公开提供 GET/WS /logs（支持 level 与 format=structured）、GET/WS /connections、DELETE /connections、POST /upgrade、POST /upgrade/ui 与 POST /upgrade/geo 等接口。',
    checkFocus: '核查日常日志级别是否合理避免打爆磁盘、升级前是否保留旧版二进制可一键回退、备份归档是否已剔除真实订阅令牌与 API secret。',
    basis: '依据 wiki.metacubex.one RESTful API 手册与 Linux systemd 日志及原子替换部署最佳实践整理。',
    unknowns: 'API 触发的在线更新受宿主网络连通 GitHub 情况与二进制文件权限限制；当运行于只读沙箱且属主为 root 时，推荐通过外部脚本完成校验与替换。'
  },
  sections: [
    {
      id: 'prep',
      heading: '使用前准备：划分运维工具与权限边界',
      paragraphs: [
        '常驻运行数月的 Linux 代理节点最容易面临三类运维窘境：一是平时图省事把 log-level 一直开在 debug 导致系统盘被日志撑满；二是一键盲目升级新版本后遇到规则语法微调或旧 CPU 指令集冲突却没留旧包；三是硬盘故障重装系统时才发现既没备份 systemd 单元，也忘了自定义内网跳过表写了哪些域名。',
        '在梳理长期维护流程前，先准备好 curl 与 jq（用于格式化解析 RESTful API 返回的 JSON 数据），确认你清楚工作目录（/etc/mihomo）与主程序（/usr/local/bin/mihomo）的属主分离关系。记得本系列第一篇特意将主程序属主设为 root、运行用户设为 mihomo，这种设计在提升安全性的同时也意味着核心升级应当由拥有管理员权限的运维流程显式完成，而不是任由守护进程自己覆写自身。'
      ],
      list: [
        '安装命令行 JSON 处理工具：如未预装，运行 sudo apt install -y jq curl（或对应发行版包管理命令）。',
        '核对磁盘剩余空间与 journald 占用：使用 df -h / /var/log 与 journalctl --disk-usage 排查是否有日志堆积苗头。',
        '准备独立备份目标目录：例如 /var/backups/mihomo，并严格限制该目录权限为仅 root 可读写（chmod 0700）。',
        '备妥环境变量或凭据引用：在调试终端中用临时变量保存 API 密钥（如 export MH_SECRET=...），避免把真实密钥反复留在 shell 历史记录里。'
      ]
    },
    {
      id: 'env',
      heading: '适用环境：双通道日志与四层维护对象',
      paragraphs: [
        '排查无桌面 Mihomo 时，运维者拥有两条互补的观测通道：systemd 的 journald 负责记录进程启停、崩溃堆栈、权限异常与常规输出；RESTful API 的 /logs 与 /connections 接口则提供运行期毫秒级过滤、结构化 JSON 字段以及精确到单条连接 ID 的强制切断能力。',
        '从维护生命周期来看，整套系统其实由四类彼此独立的资产构成，更新频率与回滚风险各不相同。切忌把所有组件混为一谈，下表清晰拆解了各自最稳妥的更新节奏。'
      ],
      table: {
        headers: ['维护对象', '所在典型路径', '推荐更新方式', '回滚与安全要点'],
        rows: [
          ['Mihomo 主程序二进制', '/usr/local/bin/mihomo', '临时目录下载 -> 校验哈希 -> -t 预检 -> 原子替换重启', '务必保留上一个稳定版本为 .prev 备份文件'],
          ['Geo 数据库与 mrs 规则集', '/etc/mihomo/rules/ 或缓存目录', '规则 provider 自动 interval 更新或调用 POST /upgrade/geo', '更新后检查文件体积非零且未触发解析报错'],
          ['外部 Web 面板静态文件', '/etc/mihomo/ui/', 'API 调用 POST /upgrade/ui 或手工解压覆盖', '留意解压目录层级，确保 index.html 直接位于 ui 下'],
          ['config.yaml 与 systemd 单元', '/etc/mihomo/ 与 /etc/systemd/system/', '人工变更 -> Git 脱敏追踪 -> 加密全量打包', '提交版本库前绝对剥离真实订阅令牌与 secret']
        ]
      }
    },
    {
      id: 'steps',
      heading: '详细操作步骤：日常排障与无痛原子升级',
      paragraphs: [
        '当你发现某个新域名异常卡顿、或者收到官方安全修补发版通知时，照着下面两套标准化动作执行，就能把人工失误压到最低。',
        '日常诊断先从轻到重：先通过 /logs 确认是否存在连接拒绝或 DNS 超时，再查阅 /connections 核对具体域名命中哪条规则以及实际走哪个节点；如果某条异常长连接长期卡住不释放（例如切换完节点后旧 TCP 会话仍留在老出口），直接调用 DELETE /connections/:id 即可精准踢掉，无须粗暴重启整个守护服务。',
        '版本升级坚持“先备后验、原子替换”：千万不要直接往正在运行的 /usr/local/bin/mihomo 上解压覆盖（会报错 Text file busy 且中途中断容易损坏文件）。正确做法是先在临时目录解压验证新包，用新包对现有配置跑一次 -t 预检，接着备份旧二进制并用 mv 同分区原子替换，最后重启并观察日志。'
      ],
      list: [
        '诊断步骤一：平时保持 config.yaml 中 log-level: info 或 warning；需要临时深挖时，无需修改重启主配置，直接通过 /logs?level=debug&format=structured 在终端实时抓流观察。',
        '诊断步骤二：用 jq 过滤 /connections 返回的活动列表，重点核对 rule、rulePayload、chains（出口链路）与 upload/download 字节增长。',
        '升级步骤一：前往 MetaCubeX/mihomo Releases 核查新版变更说明，确认是否存在废弃字段或架构命名调整，下载匹配压缩包并核对 SHA256。',
        '升级步骤二：解压至 /tmp/mihomo.new，赋予 0755 权限后执行 /tmp/mihomo.new -v 与 sudo -u mihomo /tmp/mihomo.new -t -d /etc/mihomo -f /etc/mihomo/config.yaml。',
        '升级步骤三：将现网二进制 cp -a 留存为 /usr/local/bin/mihomo.prev，随后用 sudo mv -f /tmp/mihomo.new /usr/local/bin/mihomo 完成替换并执行 sudo systemctl restart mihomo。',
        '升级步骤四：观察一分钟内的 journald 与核心业务连通性；一旦发现异常，立刻 mv 回 .prev 文件并重启服务，十秒内完成回滚。'
      ]
    },
    {
      id: 'example',
      heading: '实际操作示例：API 运维命令与脱敏备份脚本',
      paragraphs: [
        '下面汇总了日常高频用到的几组真实 RESTful API 调用指令（均严格对应官方 wiki.metacubex.one 接口规范），以及一段适合定期执行或变更前手动触发的安全备份命令片段。记得把 MH_SECRET 设置为你在本地 config.yaml 里配置的真实密钥。'
      ],
      codeBlock: `# 先在当前终端会话安全读入密钥（前导空格避免写入 shell 历史）
 read -r -s -p "Mihomo API Secret: " MH_SECRET; echo
export MH_SECRET

# 1. 实时查看结构化调试日志（不改 config.yaml 即可临时抓取）
curl -sS -N -H "Authorization: Bearer $MH_SECRET" \\
  "http://127.0.0.1:9090/logs?level=warning&format=structured" | head -n 10

# 2. 查看活跃连接总数、内存占用与命中链路（借助 jq 精简输出）
curl -sS -H "Authorization: Bearer $MH_SECRET" \\
  "http://127.0.0.1:9090/connections" | jq '{
    uploadTotal, downloadTotal, memory,
    activeCount: (.connections | length),
    sample: (.connections[:5] | map({host: .metadata.host, rule: .rule, chains: .chains}))
  }'

# 3. 精准关闭单个异常连接，或清空全部现有长连接（切换出口后常用）
# curl -X DELETE -H "Authorization: Bearer $MH_SECRET" "http://127.0.0.1:9090/connections/<id>"
# curl -X DELETE -H "Authorization: Bearer $MH_SECRET" "http://127.0.0.1:9090/connections"

# 4. 通过官方 API 触发 Geo 数据与静态面板刷新
curl -sS -X POST -H "Authorization: Bearer $MH_SECRET" \\
  "http://127.0.0.1:9090/upgrade/geo"
curl -sS -X POST -H "Authorization: Bearer $MH_SECRET" \\
  "http://127.0.0.1:9090/upgrade/ui"

# 5. 受控本地全量配置备份（排除易变缓存，严控归档权限）
STAMP=$(date +%Y%m%d-%H%M%S)
sudo mkdir -p /var/backups/mihomo && sudo chmod 0700 /var/backups/mihomo
sudo tar --exclude='cache.db' --exclude='providers/*.yaml' \\
  -czf "/var/backups/mihomo/mihomo-conf-\${STAMP}.tar.gz" \\
  /etc/mihomo/config.yaml \\
  /etc/mihomo/rules \\
  /etc/systemd/system/mihomo.service
sudo chmod 0600 "/var/backups/mihomo/mihomo-conf-\${STAMP}.tar.gz"
ls -lh /var/backups/mihomo/`
    },
    {
      id: 'config-notes',
      heading: '配置说明：API 在线更新边界与日志容量治理',
      paragraphs: [
        '细心的读者可能会问：既然官方 API 提供了 POST /upgrade（支持 ?channel= 与 ?force=true 参数）用于在线更新内核，为什么生产环境仍建议人工原子替换？原因很直接——安全隔离。我们在第一篇教程里把主程序属主设为 root、把 ProtectSystem 设为 strict，本身就是为了阻止运行中的网络进程随意修改可执行文件。此时调用 POST /upgrade 会因为权限不足而被安全拦截，这恰恰说明最小权限沙箱正在正常工作。若确有家庭实验室环境希望纯靠 API 更新，也必须清楚评估进程自更新带来的权限放宽代价。',
        '日志管理方面，长期运行在树莓派 SD 卡或小容量云盘上的节点，建议在 /etc/systemd/journald.conf.d/mihomo.conf 中设置 SystemMaxUse=200M 之类上限，避免海量连接日志拖垮根分区；同时 config.yaml 里的 log-level 平时维持 info 即可，只有主动抓故障时再通过 API 查询参数临时拉取 debug 流。'
      ],
      table: {
        headers: ['RESTful 接口', 'HTTP 方法与参数', '返回与作用', '常见失败原因'],
        rows: [
          ['/logs', 'GET/WS（level, format=structured）', '实时流式读取日志，支持 JSON 结构化输出', '未携带正确 Authorization 头返回 401'],
          ['/connections', 'GET/WS 或 DELETE（含 /:id）', '读取活动连接与内存占用，或强制断开指定会话', '连接 ID 已自然关闭时会返回空或 404'],
          ['/configs', 'PUT（?force=true）', '从 path 或 payload 热重载主配置文件', 'path 不在 SAFE_PATHS 允许目录内会被安全拒绝'],
          ['/upgrade', 'POST（?channel=, ?force=true）', '触发官方渠道内核自更新（返回 status: ok）', '无写权限、沙箱只读或主机无法连通 GitHub'],
          ['/upgrade/geo', 'POST（亦可兼容 /configs/geo）', '异步触发 GeoIP/GeoSite 数据库重新拉取', '远端源超时或缓存目录磁盘空间不足'],
          ['/upgrade/ui', 'POST', '按 external-ui-url 更新静态 Web 控制台', '未配置 external-ui 或 ui 目录只读']
        ]
      }
    },
    {
      id: 'troubleshooting',
      heading: '常见故障解决：API 401/403 与升级后异常回退',
      paragraphs: [
        '问题一：调用 REST API 始终返回 401 Unauthorized。除了检查 secret 拼写外，重点确认 HTTP 请求头格式是否为标准的 Authorization: Bearer <密钥>，且注意不要把外层引号一并放进变量里；同时若你使用浏览器控制台访问，清空浏览器旧缓存或重新新建连接档案即可消除过期口令干扰。',
        '问题二：升级新版本核心后，配置测试突然提示某个历史字段已弃用或策略组校验失败。这时切忌硬改配置凑合上线，正确动作是先用保留的 /usr/local/bin/mihomo.prev 恢复服务，再对照官方 Releases 变更日志与 wiki.metacubex.one 文档逐项迁移新语法，并在离线副本上跑通 -t 校验后再次切换。',
        '问题三：发现内存占用随运行时间缓慢抬高。先借助 /connections 接口查看 activeCount 是否堆积了大量长超时死连接，以及 cache.db 文件是否异常膨胀。合理缩减非必要的超大明文规则集（迁移到 mrs 格式），并检查是否存在某个后台脚本在疯狂发起无复用的并发请求。'
      ]
    },
    {
      id: 'security',
      heading: '安全注意事项：脱敏版本控制与备份加密',
      paragraphs: [
        '一份完整的 Mihomo 备份里同时含有你的机场订阅链接、节点鉴权凭据以及控制台 secret。如果打算用 Git 追踪分流规则和 systemd 模板的变更历史，务必准备一份脱敏的 config.example.yaml（所有令牌统一替换为占位符）进入仓库，把真实 config.yaml 写进 .gitignore；若需把真实备份传出本机放到网盘或对象存储，必须先使用 age 或 gpg 做强加密归档。',
        '此外，每次完成密钥轮换、成员变动或怀疑旧备份文件可能外泄时，第一时间同步在机场后台重置订阅 URL，并更换 config.yaml 中的 external-controller secret，随后通过 PUT /configs 重载并删除旧有明文归档，形成完整的安全闭环。'
      ]
    },
    {
      id: 'summary',
      heading: '总结：构建可持续演进的 Linux 代理节点',
      paragraphs: [
        '到这里，你已经完整走通了 Mihomo 在无桌面 Linux 环境下的全套工程实践：从第一篇的架构核验与最小权限守护，到第二篇的订阅解耦与 VLESS Reality 调优，第三篇的 Fake-IP 防泄漏与 mrs 二进制规则集，第四篇的透明代理网关与零暴露面板接入，再到本篇的结构化日志诊断、原子化升级与脱敏备份。',
        '真正好用的运维体系从不追求炫技或过度复杂，而是把每一步改动都控制在可验证、可观测、十秒可回退的边界内。只要坚持“改前备份、改后 -t 校验、不裸露控制端口、定期核查规则源”这四条习惯，你的 Mihomo 节点就能长期保持安静、稳定与安全。'
      ]
    }
  ],
  faq: [
    {
      q: '想临时看看某个域名走了哪条规则，必须把 config.yaml 的 log-level 改成 debug 并重启吗？',
      a: '完全不必重启。一方面可以直接打开 metacubexd 面板的连接页面实时检索域名与命中规则；另一方面也可以保持主配置为 info 级别，随时在终端请求 /logs?level=debug&format=structured 接口动态接收调试日志流，排查完毕按 Ctrl+C 断开即可，既不扰动现有长连接也不浪费磁盘空间。'
    },
    {
      q: '为什么我按教程调用 PUT /configs 时接口返回 400 或提示路径不在安全范围？',
      a: '这是 Mihomo 针对热重载接口设计的 SAFE_PATHS 安全防线，默认只允许加载工作目录（-d 指定目录）内部的配置文件。如果你把待切换的测试 YAML 放在了 /tmp 或 /opt 下，就会被内核直接拒绝。把文件放回 /etc/mihomo 或在 systemd 单元中把目标目录显式追加进 SAFE_PATHS 环境变量即可解决。'
    },
    {
      q: '为什么不建议把 providers/ 目录下拉取的订阅缓存文件也一并打包进 Git 备份？',
      a: '一方面 proxy-providers 缓存文件包含机场全部节点的真实域名、端口、密码与 UUID，极度敏感；另一方面它本身就是随时可从远端重新拉取的动态衍生数据，版本追踪毫无意义。备份策略只需盯住主配置骨架、自定义规则片段与 systemd 单元，动态节点缓存交给内核按周期拉取即可。'
    },
    {
      q: '在切换策略组主力节点后，为什么旧的 SSH 或下载连接依然走原来的老节点？',
      a: 'Mihomo 的策略切换默认主要影响之后新建的连接请求，已经建立并持续传输数据的老连接不会自动被强行迁移到新出口。如果你想立刻把所有会话切到新选定的节点上，可以在控制台里点击关闭旧连接，或者直接调用 DELETE /connections 接口清空活动连接池，触发应用重新握手建连。'
    }
  ],
  relatedLinks: [
    { label: 'TUN、TProxy 与 Web 控制台部署', path: '/clients/mihomo/tun-tproxy-and-web-dashboard/' },
    { label: 'Mihomo 安装与 systemd 守护', path: '/clients/mihomo/linux-install-and-systemd-daemon/' },
    { label: 'YAML 配置与 VLESS Reality 实战', path: '/clients/mihomo/yaml-config-and-vless-reality/' },
    { label: 'Mihomo 客户端档案总览', path: '/clients/mihomo/' },
    { label: '客户端库总览', path: '/clients/' }
  ]
};
