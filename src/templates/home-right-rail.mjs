/**
 * 机场测一测 — 首页右侧空白区域独立辅助信息栏组件（第二阶段）
 * 严格独立开发：零修改中央主体与左侧信息栏；全部数据均源自 services.json 与真实文章模块。
 */
import { SITE } from '../../data/site.mjs';
import { escapeHtml, relHref } from './helpers.mjs';

const LEFT_RAIL_ARTICLE_URLS = new Set([
  '/articles/seven-day-airport-trial-logbook/',
  '/tech/iplc/iplc-vs-iepl-architecture-tradeoffs/',
  '/articles/hidden-billing-multipliers-and-reset-days/',
  '/topics/budget-airports/budget-airport-rational-selection-guide/',
  '/articles/decoding-airport-marketing-claims/',
  '/tech/iepl/iepl-layer2-fundamentals/',
  '/tech/iplc/iplc-circuit-concept-explained/',
  '/tech/vless/vless-stateless-protocol-basics/',
  '/tech/reality/reality-handshake-concept/',
  '/tech/speed-benchmark/latency-jitter-loss-metrics/',
  '/tech/speed-benchmark/peak-hour-audit-methodology/',
]);

const RESEARCH_UPDATES_SPEC = [
  { label: '机场套餐价格核验', url: '/tech/iplc/iplc-cost-pricing-boundaries/' },
  { label: 'IEPL与IPLC线路研究', url: '/tech/iepl/iepl-prepurchase-verification/' },
  { label: 'VLESS协议兼容性', url: '/tech/vless/vless-config-fields-explained/' },
  { label: '跨境网络稳定性研究', url: '/tech/speed-benchmark/long-session-keepalive-testing/' },
  { label: '机场选购风险观察', url: '/topics/free-airport-risks/why-free-airports-fail-as-primary/' },
];

const EVALUATION_CRITERIA = [
  { label: '线路架构透明度', note: '核验公网中转与专线口径', href: '/methodology/#status-labels' },
  { label: '晚高峰连接稳定性', note: '须附时间窗与运营商前提', href: '/methodology/#test-metadata' },
  { label: '套餐价格透明度', note: '核对倍率与流量重置日', href: '/methodology/#status-labels' },
  { label: '协议与客户端兼容性', note: '注明测试内核与版本', href: '/methodology/#test-metadata' },
  { label: '售后及安全卫生', note: '禁止推广话术污染客观记录', href: '/methodology/#separation-rule' },
];

const WORTH_READING_SPEC = [
  { label: '机场购买前必须核对的五项参数', url: '/pricing/plan-structure-and-real-gb-cost/' },
  { label: 'IEPL与IPLC的主要区别', url: '/articles/why-dedicated-lines-feel-different/' },
  { label: '如何测试机场晚高峰稳定性', url: '/tech/speed-benchmark/long-term-stability-scorecard/' },
  { label: 'VLESS客户端兼容性指南', url: '/tech/vless/vless-client-ecosystem-matrix/' },
  { label: '低价机场套餐的常见风险', url: '/topics/one-yuan-airports/one-yuan-airport-cost-and-renewal-analysis/' },
];

const RISK_REMINDERS = [
  '参考起步价不等于最终成交价。',
  '优惠码不代表所有套餐均可使用。',
  '线路标签需要进一步核验。',
  '节点数量不能直接代表网络质量。',
  '未经实际测试的数据不能作为性能结论。',
  '购买前应确认退款规则和设备数量限制。',
];

function classifyDomain(art) {
  if (art.domain === 'client') return 'client';
  if (art.domain === 'ai') return 'ai';
  if (art.domain === 'topics') return 'topics';
  if (art.domain === 'research') return 'research';
  if (typeof art.url === 'string' && art.url.startsWith('/diagnostics/')) return 'diagnostics';
  return 'tech';
}

function selectRecentUpdates(pool, excludedUrls, limit = 5) {
  const candidates = pool
    .filter((a) => a && a.url && !excludedUrls.has(a.url))
    .slice()
    .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(a.url).localeCompare(String(b.url)));

  const domainPriority = ['diagnostics', 'client', 'ai', 'tech', 'topics', 'research'];
  const picked = [];
  const usedUrls = new Set();

  for (const dom of domainPriority) {
    if (picked.length >= limit) break;
    const found = candidates.find((a) => classifyDomain(a) === dom && !usedUrls.has(a.url));
    if (found) {
      picked.push(found);
      usedUrls.add(found.url);
    }
  }

  for (const item of candidates) {
    if (picked.length >= limit) break;
    if (!usedUrls.has(item.url)) {
      picked.push(item);
      usedUrls.add(item.url);
    }
  }

  return picked;
}

export function renderHomeRightRail({ services = [], phase4Articles = [], researchQuestions = [] }) {
  const articlePool = [
    ...phase4Articles.map((art) => ({
      url: art.url,
      title: art.title,
      domain: art.domain || 'tech',
      date: art.verifiedAt || SITE.updatedAt,
    })),
    ...researchQuestions.map((q) => ({
      url: `/articles/${q.slug}/`,
      title: q.title,
      domain: 'research',
      date: q.updatedAt || SITE.updatedAt,
    })),
  ];

  const articleByUrl = new Map(articlePool.map((a) => [a.url, a]));

  const resolveRequired = (spec, groupName) =>
    spec.map((item) => {
      const found = articleByUrl.get(item.url);
      if (!found) {
        throw new Error(`[home-right-rail] ${groupName} 引用了不存在的真实文章路径：${item.url}`);
      }
      return { ...item, date: found.date, fullTitle: found.title };
    });

  const researchUpdates = resolveRequired(RESEARCH_UPDATES_SPEC, '研究动态');
  const worthReading = resolveRequired(WORTH_READING_SPEC, '值得阅读');

  const excludedForRecent = new Set([
    ...LEFT_RAIL_ARTICLE_URLS,
    ...researchUpdates.map((i) => i.url),
    ...worthReading.map((i) => i.url),
  ]);
  const recentUpdates = selectRecentUpdates(articlePool, excludedForRecent, 5);

  // 动态价格观察统计（严格源自 services.json 统一数据源）
  const prices = services.map((s) => Number(s.startingPriceNum)).filter((n) => Number.isFinite(n) && n > 0);
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const maxPrice = prices.length ? Math.max(...prices) : 0;
  const band8_10 = services.filter((s) => s.startingPriceNum >= 8 && s.startingPriceNum <= 10).length;
  const band11_20 = services.filter((s) => s.startingPriceNum >= 11 && s.startingPriceNum <= 20).length;
  const band21_30 = services.filter((s) => s.startingPriceNum >= 21 && s.startingPriceNum <= 30).length;
  const countIEPL = services.filter((s) => s.routeType && s.routeType.includes('IEPL')).length;
  const countIPLC = services.filter((s) => s.routeType && s.routeType.includes('IPLC')).length;
  const countUnmarked = services.filter(
    (s) => !s.routeType || (!s.routeType.includes('IEPL') && !s.routeType.includes('IPLC'))
  ).length;

  return `
    <div class="home-right-rail-track" aria-label="首页右侧研究动态与参考观察栏">
      <aside class="home-right-rail">
        <section class="rail-section" aria-labelledby="rrail-updates-heading">
          <h2 class="rail-section-head" id="rrail-updates-heading">
            <span class="rail-section-num rail-section-num--primary">R1</span>
            <span>研究动态</span>
          </h2>
          <ul class="rail-update-list">
            ${researchUpdates
              .map(
                (item) => `
                <li>
                  <a class="rail-update-link" href="${escapeHtml(relHref('/', item.url))}" title="${escapeHtml(item.fullTitle)}">
                    <span class="rail-update-title">${escapeHtml(item.label)}</span>
                    <span class="rail-update-date">${escapeHtml(item.date)}</span>
                  </a>
                </li>`
              )
              .join('')}
          </ul>
        </section>

        <section class="rail-section" aria-labelledby="rrail-criteria-heading">
          <h2 class="rail-section-head" id="rrail-criteria-heading">
            <span class="rail-section-num rail-section-num--primary">R2</span>
            <span>独立评测标准</span>
          </h2>
          <ul class="rail-criteria-list">
            ${EVALUATION_CRITERIA.map(
              (item) => `
              <li>
                <a class="rail-criteria-link" href="${escapeHtml(relHref('/', item.href))}">
                  <span class="rail-criteria-name">${escapeHtml(item.label)}</span>
                  <span class="rail-criteria-note">${escapeHtml(item.note)}</span>
                </a>
              </li>`
            ).join('')}
          </ul>
          <a class="rail-more-link" href="${escapeHtml(relHref('/', '/methodology/'))}">查看完整评测标准 →</a>
        </section>

        <section class="rail-section" aria-labelledby="rrail-price-heading">
          <h2 class="rail-section-head" id="rrail-price-heading">
            <span class="rail-section-num rail-section-num--primary">R3</span>
            <span>机场价格观察</span>
          </h2>
          <dl class="rail-stat-list">
            <div><dt>最低参考起步价</dt><dd>${minPrice} 元/月</dd></div>
            <div><dt>最高参考起步价</dt><dd>${maxPrice} 元/月</dd></div>
            <div><dt>8–10 元/月</dt><dd>${band8_10} 家</dd></div>
            <div><dt>11–20 元/月</dt><dd>${band11_20} 家</dd></div>
            <div><dt>21–30 元/月</dt><dd>${band21_30} 家</dd></div>
            <div><dt>IEPL 标注</dt><dd>${countIEPL} 家</dd></div>
            <div><dt>IPLC 标注</dt><dd>${countIPLC} 家</dd></div>
            <div><dt>暂无明确线路标注</dt><dd>${countUnmarked} 家</dd></div>
          </dl>
          <p class="rail-stat-note">统计口径：仅基于本站收录的 ${services.length} 家品牌公开资料汇总（更新：${escapeHtml(SITE.updatedAt)}），不代表整个市场定价或实测结果。</p>
        </section>

        <section class="rail-section" aria-labelledby="rrail-worth-heading">
          <h2 class="rail-section-head" id="rrail-worth-heading">
            <span class="rail-section-num rail-section-num--primary">R4</span>
            <span>值得阅读</span>
          </h2>
          <ul class="rail-list rail-list--reading">
            ${worthReading
              .map(
                (item) =>
                  `<li><a href="${escapeHtml(relHref('/', item.url))}" title="${escapeHtml(item.fullTitle)}">${escapeHtml(item.label)}</a></li>`
              )
              .join('')}
          </ul>
        </section>

        <section class="rail-section" aria-labelledby="rrail-risk-heading">
          <h2 class="rail-section-head" id="rrail-risk-heading">
            <span class="rail-section-num rail-section-num--primary">R5</span>
            <span>购买前请注意</span>
          </h2>
          <ul class="rail-risk-list">
            ${RISK_REMINDERS.map((text) => `<li>${escapeHtml(text)}</li>`).join('')}
          </ul>
        </section>

        <section class="rail-section" aria-labelledby="rrail-recent-heading">
          <h2 class="rail-section-head" id="rrail-recent-heading">
            <span class="rail-section-num rail-section-num--primary">R6</span>
            <span>最近更新</span>
          </h2>
          <ul class="rail-update-list rail-update-list--recent">
            ${recentUpdates
              .map(
                (item) => `
                <li>
                  <a class="rail-update-link" href="${escapeHtml(relHref('/', item.url))}" title="${escapeHtml(item.title)}">
                    <span class="rail-update-title rail-clamp-2">${escapeHtml(item.title)}</span>
                    <span class="rail-update-date">${escapeHtml(item.date)}</span>
                  </a>
                </li>`
              )
              .join('')}
          </ul>
        </section>
      </aside>
    </div>`;
}
