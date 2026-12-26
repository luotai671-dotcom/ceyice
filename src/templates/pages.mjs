/**
 * 机场测一测 — 全部页面渲染器（首页、栏目页、AI 11 分类页、20 篇研究文章、品牌档案/测评扩展、404）
 */
import { SITE, HOME_META } from '../../data/site.mjs';
import { escapeHtml, renderInline, relHref } from './helpers.mjs';
import { renderHomeRightRail } from './home-right-rail.mjs';
import { renderArticleLayout, extractTocItems } from './article-layout.mjs';
import { renderClientCard } from './clients-hub.mjs';

const NON_ARTICLE_STANDARD_PATHS = new Set([
  '/recommendations/',
  '/rankings/2027/',
  '/brands/',
  '/reviews/',
  '/ai-tools/',
  '/articles/',
]);

function renderFaqSection(faqItems = []) {
  if (!faqItems.length) return '';
  return `
    <section class="faq-section" id="faq" aria-labelledby="faq-heading">
      <h2 id="faq-heading">常见问题解答（FAQ）</h2>
      ${faqItems
        .map(
          (item, i) => `
          <details class="faq-item"${i === 0 ? ' open' : ''}>
            <summary>${escapeHtml(item.q)}</summary>
            <p class="faq-answer">${renderInline(item.a)}</p>
          </details>`
        )
        .join('')}
    </section>`;
}

function renderRelatedBox(pagePath, related = []) {
  if (!related.length) return '';
  return `
    <aside class="related-box" aria-label="相关阅读">
      <h2>延伸阅读与站内关联</h2>
      <ul class="related-links">
        ${related
          .map((item) => `<li><a href="${escapeHtml(relHref(pagePath, item.path))}">${escapeHtml(item.label)}</a></li>`)
          .join('')}
      </ul>
    </aside>`;
}

function renderTable(table) {
  if (!table) return '';
  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>${table.headers.map((h) => `<th scope="col">${escapeHtml(h)}</th>`).join('')}</tr>
        </thead>
        <tbody>
          ${table.rows
            .map((row) => `<tr>${row.map((cell) => `<td>${renderInline(cell)}</td>`).join('')}</tr>`)
            .join('')}
        </tbody>
      </table>
    </div>`;
}

function formatCoupon(code) {
  return !code || code === '未提供' ? '暂无公开优惠码' : code;
}

function renderCouponWithCopy(code, label = '') {
  const text = formatCoupon(code);
  if (!code || code === '未提供') {
    return `<span class="coupon-empty">${escapeHtml(text)}</span>`;
  }
  return `<span class="coupon-inline"><code class="coupon-code">${escapeHtml(text)}</code><button type="button" class="copy-btn" data-copy-coupon="${escapeHtml(text)}" aria-label="复制${escapeHtml(label ? `${label} ` : '')}优惠码 ${escapeHtml(text)}">复制</button></span>`;
}

function formatRoute(routeType) {
  return !routeType || routeType === '未提供' ? '未公开标注（待核实）' : routeType;
}

function formatRank(rank) {
  return String(rank).padStart(2, '0');
}

function renderDisclosureNotice(extra = '') {
  return `
    <div class="disclosure-banner" role="note">
      <strong>编辑展示与商业合作披露：</strong>
      本页品牌顺序为本站固定编辑展示顺序，不代表第三方权威机构排名或已完成独立实测评分。页面中的“前往品牌官网”入口均通过站内 <code>/go/&lt;id&gt;</code> 路由直达对应页面，可能包含商业推广返佣关系；未核实指标均已如实标注待核实。${extra ? ` ${escapeHtml(extra)}` : ''}
    </div>`;
}

function renderFilterBar({ scope, showPrice = true, showRoute = true, showProtocol = true, showCoupon = true, showSort = true, totalCount = 23 }) {
  return `
    <div class="filter-bar" data-filter-controls="${escapeHtml(scope)}" aria-label="关键词、筛选与排序">
      <label class="filter-field filter-search">
        <span class="sr-only">搜索品牌名称或说明</span>
        <input type="search" data-filter-query placeholder="搜索品牌名称、线路或说明…" autocomplete="off">
      </label>
      ${
        showRoute
          ? `<label class="filter-field">
              <span class="sr-only">按线路标注筛选</span>
              <select data-filter-route>
                <option value="all">全部线路</option>
                <option value="IEPL">IEPL 含混合</option>
                <option value="IPLC">IPLC 专线</option>
                <option value="未提供">未公开标注</option>
              </select>
            </label>`
          : ''
      }
      ${
        showProtocol
          ? `<label class="filter-field">
              <span class="sr-only">按协议筛选</span>
              <select data-filter-protocol>
                <option value="all">全部协议</option>
                <option value="VLESS">VLESS</option>
              </select>
            </label>`
          : ''
      }
      ${
        showPrice
          ? `<label class="filter-field">
              <span class="sr-only">按参考起步价筛选</span>
              <select data-filter-price>
                <option value="all">全部价格带</option>
                <option value="8">8 元档</option>
                <option value="15-18">15–18 元档</option>
                <option value="20-25">20–25 元档</option>
                <option value="30">30 元档</option>
              </select>
            </label>`
          : ''
      }
      ${
        showCoupon
          ? `<label class="filter-field">
              <span class="sr-only">按公开优惠码筛选</span>
              <select data-filter-coupon>
                <option value="all">优惠码不限</option>
                <option value="has">有公开优惠码</option>
                <option value="none">暂无公开优惠码</option>
              </select>
            </label>`
          : ''
      }
      ${
        showSort
          ? `<label class="filter-field">
              <span class="sr-only">排序方式</span>
              <select data-filter-sort>
                <option value="rank-asc">默认编辑顺序 (#01→#23)</option>
                <option value="price-asc">参考起步价：低→高</option>
                <option value="price-desc">参考起步价：高→低</option>
              </select>
            </label>`
          : ''
      }
      <button type="button" class="filter-reset-btn" data-filter-reset>重置</button>
      <span class="filter-count" data-filter-count>显示 ${totalCount} / ${totalCount} 家</span>
    </div>
    <p class="filter-empty" data-filter-empty hidden>未找到符合当前筛选条件的品牌，请点击“重置”恢复完整列表。</p>`;
}

function renderArticleSearchBar({ scope, totalCount, placeholder = '搜索文章标题、编号、分类或摘要…' }) {
  return `
    <div class="filter-bar article-search-bar" data-article-search="${escapeHtml(scope)}" aria-label="文章实时搜索">
      <label class="filter-field filter-search">
        <span class="sr-only">搜索文章</span>
        <input type="search" data-article-query placeholder="${escapeHtml(placeholder)}" autocomplete="off">
      </label>
      <button type="button" class="filter-reset-btn" data-article-reset>清空</button>
      <span class="filter-count" data-article-count>共 ${totalCount} 篇</span>
    </div>
    <p class="filter-empty" data-article-empty hidden>未检索到匹配文章，请尝试更换关键词或清空条件。</p>`;
}

function priceBucket(num) {
  if (num <= 8) return '8';
  if (num <= 18) return '15-18';
  if (num <= 25) return '20-25';
  return '30';
}

function serviceDataAttrs(s) {
  const hasCoupon = s.couponCode && s.couponCode !== '未提供' ? 'has' : 'none';
  const routeKey =
    !s.routeType || s.routeType === '未提供'
      ? '未提供'
      : s.routeType.includes('IPLC')
      ? 'IPLC'
      : 'IEPL';
  const protocolsStr = (s.protocols || []).join(',').toUpperCase();
  const searchBlob = `${s.name} ${s.id} ${s.routeType} ${s.startingPrice} ${formatCoupon(s.couponCode)} ${protocolsStr} ${s.description}`.toLowerCase();
  return `data-filter-item data-service-id="${escapeHtml(s.id)}" data-rank="${s.rank}" data-price-num="${s.startingPriceNum}" data-route="${escapeHtml(routeKey)}" data-protocol="${escapeHtml(protocolsStr)}" data-price="${priceBucket(s.startingPriceNum)}" data-coupon="${hasCoupon}" data-search="${escapeHtml(searchBlob)}"`;
}

function renderServiceCards({ services, mode = 'profile', pagePath, editorialMap = {}, filterScope = '' }) {
  const cards = services
    .map((s) => {
      const ed = editorialMap[s.id] || {};
      const routeText = formatRoute(s.routeType);
      const isReview = mode === 'review';
      const isRec = mode === 'recommend';
      const primaryHref = isReview ? s.reviewRoute : s.brandProfileRoute;
      const summary = isReview ? ed.reviewVerdict || s.description : s.description;
      const heading = isReview ? ed.reviewHeadline || `${s.name} 独立深度测评` : s.name;
      return `
        <article class="brand-card${s.isFeatured ? ' is-featured-card' : ''}" ${serviceDataAttrs(s)}>
          <div class="q-meta">
            <span class="q-code">编辑序列 #${formatRank(s.rank)}${s.isFeatured ? ' · 重点关注（含合作披露）' : ''}</span>
            <span class="q-cat">${escapeHtml(s.startingPrice)}</span>
          </div>
          <h3><a href="${escapeHtml(relHref(pagePath, primaryHref))}">${escapeHtml(heading)}</a></h3>
          <p class="brand-card-desc">${escapeHtml(summary)}</p>
          <dl class="brand-spec-mini">
            <div><dt>公开线路</dt><dd>${escapeHtml(routeText)}</dd></div>
            <div><dt>协议支持</dt><dd>${escapeHtml((s.protocols || []).join(' / '))}</dd></div>
            <div><dt>优惠码</dt><dd>${renderCouponWithCopy(s.couponCode, s.name)}</dd></div>
            <div><dt>核验状态</dt><dd>待独立实测</dd></div>
          </dl>
          <div class="brand-card-actions">
            <a class="btn btn-outline btn-sm" href="${escapeHtml(relHref(pagePath, s.brandProfileRoute))}">查看品牌档案</a>
            <a class="btn btn-outline btn-sm" href="${escapeHtml(relHref(pagePath, s.reviewRoute))}">查看独立测评</a>
            ${
              isRec || mode === 'profile'
                ? `<a class="btn btn-primary btn-sm" href="${escapeHtml(relHref(pagePath, `/go/${s.id}`))}" data-go-id="${escapeHtml(s.id)}" rel="nofollow sponsored noopener" target="_blank">前往品牌官网</a>`
                : ''
            }
          </div>
        </article>`;
    })
    .join('');

  return `
    ${filterScope ? renderFilterBar({ scope: filterScope, totalCount: services.length }) : ''}
    <div class="brand-cards-grid" ${filterScope ? `data-filter-list="${escapeHtml(filterScope)}"` : ''}>
      ${cards}
    </div>`;
}

function renderServiceTable({ services, pagePath, filterScope = '', showCouponCol = true, showRouteControls = true }) {
  const rows = services
    .map((s) => {
      const routeText = formatRoute(s.routeType);
      return `
        <tr ${serviceDataAttrs(s)}>
          <td class="mono" style="white-space:nowrap;"><strong>${formatRank(s.rank)}</strong></td>
          <td style="white-space:nowrap;">
            <strong><a href="${escapeHtml(relHref(pagePath, s.brandProfileRoute))}">${escapeHtml(s.name)}</a></strong>
            ${s.isFeatured ? '<span class="mini-tag">重点关注</span>' : ''}
          </td>
          <td class="mono" style="white-space:nowrap;">${escapeHtml(s.startingPrice)}</td>
          <td>${escapeHtml(routeText)}</td>
          <td class="mono">${escapeHtml((s.protocols || []).join(' / '))}</td>
          ${showCouponCol ? `<td class="mono" style="white-space:nowrap;">${renderCouponWithCopy(s.couponCode, s.name)}</td>` : ''}
          <td style="white-space:nowrap;"><span class="badge badge-warn">待实测</span></td>
          <td class="table-actions">
            <a href="${escapeHtml(relHref(pagePath, s.brandProfileRoute))}">档案</a>
            <a href="${escapeHtml(relHref(pagePath, s.reviewRoute))}">测评</a>
            <a href="${escapeHtml(relHref(pagePath, `/go/${s.id}`))}" data-go-id="${escapeHtml(s.id)}" rel="nofollow sponsored noopener" target="_blank">官网</a>
          </td>
        </tr>`;
    })
    .join('');

  return `
    ${filterScope ? renderFilterBar({ scope: filterScope, showRoute: showRouteControls, totalCount: services.length }) : ''}
    <div class="table-wrap" ${filterScope ? `data-filter-list="${escapeHtml(filterScope)}"` : ''}>
      <table class="services-table">
        <thead>
          <tr>
            <th scope="col">序号</th>
            <th scope="col">品牌名称</th>
            <th scope="col">参考起步价</th>
            <th scope="col">线路公开标注</th>
            <th scope="col">协议</th>
            ${showCouponCol ? '<th scope="col">公开优惠码</th>' : ''}
            <th scope="col">状态</th>
            <th scope="col">入口</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function renderRegistryPanel({ mode, services, editorialMap, pagePath }) {
  const scope = mode === 'review' ? 'reviews-registry' : 'brands-registry';
  return `
    ${renderDisclosureNotice()}
    ${renderServiceCards({ services, mode, pagePath, editorialMap, filterScope: scope })}`;
}

export const HOME_FAQ = [
  {
    q: '机场测一测展示的 23 家机场顺序代表实测排名吗？',
    a: '不代表。前台 01 至 23 的序号为本站明确披露的固定编辑展示顺序，并非第三方权威机构排名，也不代表已经完成多运营商晚高峰连续实测。所有尚未取得实测证据的项目均已如实标注待核实状态。',
  },
  {
    q: '主推品牌闪电鼠和其余 22 家品牌采用同一套档案和测评标准吗？',
    a: '是的。闪电鼠在首页拥有独立焦点展示面板并显式披露商业合作关系，但其品牌档案与独立深度测评同样遵循统一的字段规范，明确列出已登记参数、缺失资料与待验证项，不会隐藏限制条款或虚构性能分数。',
  },
  {
    q: '为什么把「品牌档案」和「独立深度测评」拆成两套完全不同的页面？',
    a: '品牌档案专注于记录可核实的客观参数（参考起步价、优惠码、公开线路标注、协议支持与待核实清单）；深度测评则侧重分析选型风险、适用人群、核验步骤与结论限制。严格分离有助于读者分清事实与分析。',
  },
  {
    q: '没有公开优惠码的品牌怎么识别？点击复制优惠码会跳转吗？',
    a: '没有公开优惠码的品牌统一标注为「暂无公开优惠码」，不会杜撰虚假折扣；有公开优惠码的条目均配备一键复制按钮，点击仅复制优惠码并给出即时反馈，不会触发任何意外跳转。',
  },
  {
    q: '新手首次选购机场服务，最建议从本站哪几个栏目开始看？',
    a: '建议按三步走：先读《机场推荐》与《机场价格研究》理清预算和倍率公式，再用《23家品牌档案》与首页筛选器圈定 1–2 个候选做首月试错，最后参照《客户端教程中心》六端实操手册完成正确配置与分流。',
  },
];

export function renderHomePage({ researchQuestions, aiCategories, services = [], editorialMap = {}, phase4Articles = [], totalPages = 181, totalLongArticles = 138 }) {
  const featured = services.find((s) => s.isFeatured) || services[0];
  const topFive = services.slice(0, 5);
  const priceCounts = {
    t8: services.filter((s) => s.startingPriceNum <= 8).length,
    t15: services.filter((s) => s.startingPriceNum >= 15 && s.startingPriceNum <= 18).length,
    t20: services.filter((s) => s.startingPriceNum >= 20 && s.startingPriceNum <= 25).length,
    t30: services.filter((s) => s.startingPriceNum >= 30).length,
  };

  const qPrice8_10 = services.filter((s) => s.startingPriceNum >= 8 && s.startingPriceNum <= 10).length;
  const qPrice11_20 = services.filter((s) => s.startingPriceNum >= 11 && s.startingPriceNum <= 20).length;
  const qPrice21_30 = services.filter((s) => s.startingPriceNum >= 21 && s.startingPriceNum <= 30).length;
  const qRouteIEPL = services.filter((s) => s.routeType && s.routeType.includes('IEPL')).length;
  const qRouteIPLC = services.filter((s) => s.routeType && s.routeType.includes('IPLC')).length;
  const qRouteOther = services.filter(
    (s) => !s.routeType || (!s.routeType.includes('IEPL') && !s.routeType.includes('IPLC'))
  ).length;
  const qCouponHas = services.filter((s) => s.couponCode && s.couponCode !== '未提供').length;
  const qCouponNone = services.filter((s) => !s.couponCode || s.couponCode === '未提供').length;

  const leftRailHtml = `
    <div class="home-left-rail-track" aria-label="首页左侧专业研究与快速筛选栏">
      <aside class="home-left-rail">
        <section class="rail-section" aria-labelledby="rail-dir-heading">
          <h2 class="rail-section-head" id="rail-dir-heading">
            <span class="rail-section-num">01</span>
            <span>机场研究目录</span>
          </h2>
          <ul class="rail-list">
            ${[
              ['机场推荐', '/recommendations/'],
              ['2027机场排行榜', '/rankings/2027/'],
              ['23家机场品牌档案', '/brands/'],
              ['23家机场深度测评', '/reviews/'],
              ['机场价格对比', '/pricing/'],
              ['便宜机场专题', '/topics/budget-airports/'],
              ['免费机场风险研究', '/topics/free-airport-risks/'],
              ['IEPL线路研究', '/tech/iepl/'],
              ['IPLC线路研究', '/tech/iplc/'],
              ['VLESS协议研究', '/tech/vless/'],
              ['Reality协议研究', '/tech/reality/'],
              ['跨境测速研究', '/tech/speed-benchmark/'],
            ]
              .map(([label, href]) => `<li><a href="${escapeHtml(relHref('/', href))}">${escapeHtml(label)}</a></li>`)
              .join('')}
          </ul>
        </section>

        <section class="rail-section" aria-labelledby="rail-filter-heading" data-quick-filter-panel="home-all-23">
          <h2 class="rail-section-head" id="rail-filter-heading">
            <span class="rail-section-num">02</span>
            <span>机场快速筛选</span>
          </h2>
          <div class="rail-filter-group">
            <div class="rail-filter-label">参考价格带</div>
            <div class="rail-filter-chips">
              <button type="button" class="rail-filter-btn" data-quick-price="8-10" aria-pressed="false"><span>8-10元/月</span><span class="rail-count">${qPrice8_10}</span></button>
              <button type="button" class="rail-filter-btn" data-quick-price="11-20" aria-pressed="false"><span>11-20元/月</span><span class="rail-count">${qPrice11_20}</span></button>
              <button type="button" class="rail-filter-btn" data-quick-price="21-30" aria-pressed="false"><span>21-30元/月</span><span class="rail-count">${qPrice21_30}</span></button>
            </div>
          </div>
          <div class="rail-filter-group">
            <div class="rail-filter-label">线路公开标注</div>
            <div class="rail-filter-chips">
              <button type="button" class="rail-filter-btn" data-quick-route="IEPL" aria-pressed="false"><span>IEPL线路</span><span class="rail-count">${qRouteIEPL}</span></button>
              <button type="button" class="rail-filter-btn" data-quick-route="IPLC" aria-pressed="false"><span>IPLC线路</span><span class="rail-count">${qRouteIPLC}</span></button>
              <button type="button" class="rail-filter-btn" data-quick-route="未提供" aria-pressed="false"><span>其他线路</span><span class="rail-count">${qRouteOther}</span></button>
            </div>
          </div>
          <div class="rail-filter-group">
            <div class="rail-filter-label">公开优惠码</div>
            <div class="rail-filter-chips">
              <button type="button" class="rail-filter-btn" data-quick-coupon="has" aria-pressed="false"><span>支持优惠码</span><span class="rail-count">${qCouponHas}</span></button>
              <button type="button" class="rail-filter-btn" data-quick-coupon="none" aria-pressed="false"><span>暂无公开优惠码</span><span class="rail-count">${qCouponNone}</span></button>
            </div>
          </div>
          <div class="rail-filter-footer">
            <span class="rail-filter-status" data-quick-filter-status="home-all-23">当前显示 ${services.length} / ${services.length} 家</span>
            <div class="rail-filter-actions">
              <a class="rail-filter-jump" href="#all-brands">查看列表 ↓</a>
              <button type="button" class="rail-filter-reset" data-quick-filter-reset="home-all-23" hidden>重置</button>
            </div>
          </div>
        </section>

        <section class="rail-section" aria-labelledby="rail-guide-heading">
          <h2 class="rail-section-head" id="rail-guide-heading">
            <span class="rail-section-num">03</span>
            <span>新手选购指南</span>
          </h2>
          <ul class="rail-list rail-list--reading">
            ${[
              ['第一次选择机场需要注意什么？', '/articles/seven-day-airport-trial-logbook/'],
              ['如何看懂IEPL与IPLC？', '/tech/iplc/iplc-vs-iepl-architecture-tradeoffs/'],
              ['机场套餐中的倍率是什么意思？', '/articles/hidden-billing-multipliers-and-reset-days/'],
              ['低价机场有哪些需要核验的风险？', '/topics/budget-airports/budget-airport-rational-selection-guide/'],
              ['购买机场前应该检查哪些条款？', '/articles/decoding-airport-marketing-claims/'],
            ]
              .map(([label, href]) => `<li><a href="${escapeHtml(relHref('/', href))}">${escapeHtml(label)}</a></li>`)
              .join('')}
          </ul>
        </section>

        <section class="rail-section" aria-labelledby="rail-tech-heading">
          <h2 class="rail-section-head" id="rail-tech-heading">
            <span class="rail-section-num">04</span>
            <span>技术知识速查</span>
          </h2>
          <ul class="rail-list rail-list--reading">
            ${[
              ['IEPL是什么？', '/tech/iepl/iepl-layer2-fundamentals/'],
              ['IPLC是什么？', '/tech/iplc/iplc-circuit-concept-explained/'],
              ['VLESS是什么？', '/tech/vless/vless-stateless-protocol-basics/'],
              ['Reality是什么？', '/tech/reality/reality-handshake-concept/'],
              ['延迟和丢包有什么区别？', '/tech/speed-benchmark/latency-jitter-loss-metrics/'],
              ['晚高峰为什么需要单独测试？', '/tech/speed-benchmark/peak-hour-audit-methodology/'],
            ]
              .map(([label, href]) => `<li><a href="${escapeHtml(relHref('/', href))}">${escapeHtml(label)}</a></li>`)
              .join('')}
          </ul>
        </section>

        <section class="rail-section" aria-labelledby="rail-topics-heading">
          <h2 class="rail-section-head" id="rail-topics-heading">
            <span class="rail-section-num">05</span>
            <span>研究专题入口</span>
          </h2>
          <ul class="rail-list">
            ${[
              ['线路技术研究', '/knowledge/'],
              ['套餐价格研究', '/pricing/'],
              ['跨境测速研究', '/tech/speed-benchmark/'],
              ['网络故障诊断', '/diagnostics/'],
              ['客户端教程中心', '/clients/'],
            ]
              .map(([label, href]) => `<li><a href="${escapeHtml(relHref('/', href))}">${escapeHtml(label)}</a></li>`)
              .join('')}
          </ul>
        </section>
      </aside>
    </div>`;

  const rightRailHtml = renderHomeRightRail({ services, phase4Articles, researchQuestions });

  return `${leftRailHtml}${rightRailHtml}
    <!-- 1. 品牌首屏介绍 -->
    <section class="home-hero" aria-labelledby="home-title">
      <p class="hero-eyebrow">${escapeHtml(HOME_META.eyebrow)}</p>
      <h1 id="home-title">${escapeHtml(HOME_META.h1)}</h1>
      <p class="hero-lead">${escapeHtml(HOME_META.lead)}</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="#all-brands">浏览 23 家机场卡片</a>
        <a class="btn btn-outline" href="${escapeHtml(relHref('/', '/recommendations/'))}">查看选型指南</a>
        <a class="btn btn-outline" href="#core-questions">阅读 20 个核心研究问题</a>
      </div>
      <div class="lab-strip" aria-label="站点内容规模指标">
        <div class="lab-metric">
          <div class="lab-metric-val">34</div>
          <div class="lab-metric-label">一级导航真实栏目</div>
        </div>
        <div class="lab-metric">
          <div class="lab-metric-val">${totalPages}</div>
          <div class="lab-metric-label">全站正式静态页面</div>
        </div>
        <div class="lab-metric">
          <div class="lab-metric-val">${services.length} / 23</div>
          <div class="lab-metric-label">品牌双轨档案已就绪</div>
        </div>
        <div class="lab-metric">
          <div class="lab-metric-val">${totalLongArticles}</div>
          <div class="lab-metric-label">独立原创深度长文</div>
        </div>
      </div>
    </section>

    <!-- 2. 机场推荐快速入口条 -->
    <section class="home-entry-strip" aria-label="机场推荐快速入口">
      <div>
        <strong>第一次选机场？</strong>
        <span>先用五分钟看懂直连、中转与专线取舍，再按倍率与重置日筛选。</span>
      </div>
      <div class="home-entry-actions">
        <a class="btn btn-outline btn-sm" href="${escapeHtml(relHref('/', '/recommendations/'))}">进入机场推荐</a>
        <a class="btn btn-outline btn-sm" href="${escapeHtml(relHref('/', '/methodology/'))}">了解评测标准</a>
      </div>
    </section>

    <!-- 3. 主推品牌独立展示（闪电鼠，显式商业合作披露） -->
    ${
      featured
        ? `<section class="section-block" id="featured-spotlight" aria-labelledby="featured-heading">
            <div class="section-head">
              <h2 id="featured-heading">编辑重点关注品牌（商业合作披露）</h2>
              <a class="section-head-link" href="${escapeHtml(relHref('/', '/disclosure/'))}">查看商业披露 →</a>
            </div>
            <div class="spotlight-panel">
              <div class="spotlight-main">
                <div class="page-meta-row" style="margin-bottom:0.45rem;">
                  <span class="badge badge-primary">编辑序列 #${formatRank(featured.rank)} · 重点关注</span>
                  <span class="badge badge-warn">含商业合作披露</span>
                  <span class="badge">待独立实测</span>
                </div>
                <h3><a href="${escapeHtml(relHref('/', featured.brandProfileRoute))}">${escapeHtml(featured.name)}</a></h3>
                <p>${escapeHtml(featured.description)}</p>
                <p class="spotlight-disclosure">透明提示：本站重点展示位与商业合作关系已如实披露；不代表已完成多时段实测或第三方权威排名，建议首购先以月付验证本地网络体感。</p>
                <div class="brand-card-actions">
                  <a class="btn btn-primary" href="${escapeHtml(relHref('/', `/go/${featured.id}`))}" data-go-id="${escapeHtml(featured.id)}" rel="nofollow sponsored noopener" target="_blank">前往官方网站</a>
                  <a class="btn btn-outline" href="${escapeHtml(relHref('/', featured.brandProfileRoute))}">查看品牌档案</a>
                  <a class="btn btn-outline" href="${escapeHtml(relHref('/', featured.reviewRoute))}">查看独立测评</a>
                </div>
              </div>
              <dl class="spotlight-specs">
                <div><dt>参考起步价</dt><dd>${escapeHtml(featured.startingPrice)}</dd></div>
                <div><dt>公开线路标注</dt><dd>${escapeHtml(formatRoute(featured.routeType))}</dd></div>
                <div><dt>协议支持</dt><dd>${escapeHtml((featured.protocols || []).join(' / '))}</dd></div>
                <div><dt>公开优惠码</dt><dd>${renderCouponWithCopy(featured.couponCode, featured.name)}</dd></div>
              </dl>
            </div>
          </section>`
        : ''
    }

    <!-- 4. 23 家机场全量推荐展示（含 6 维筛选、排序与复制优惠码） -->
    <section class="section-block" id="all-brands" aria-labelledby="all-brands-heading">
      <div class="section-head">
        <h2 id="all-brands-heading">23 家机场推荐展示（固定编辑展示顺序）</h2>
        <a class="section-head-link" href="${escapeHtml(relHref('/', '/recommendations/'))}">打开推荐专题页 →</a>
      </div>
      ${renderDisclosureNotice('支持按名称、线路、协议、价格带、优惠码实时筛选，并可按默认序列或起步价排序；刷新页面始终恢复 #01→#23 固定顺序。')}
      ${renderServiceCards({ services, mode: 'recommend', pagePath: '/', editorialMap, filterScope: 'home-all-23' })}
    </section>

    <!-- 5. 2027 机场排行榜预览 & 6. 机场价格对比 -->
    <section class="section-block" aria-labelledby="rank-price-heading">
      <div class="section-head">
        <h2 id="rank-price-heading">2027 机场排行榜预览与价格带分布</h2>
        <a class="section-head-link" href="${escapeHtml(relHref('/', '/rankings/2027/'))}">完整 23 家对比表 →</a>
      </div>
      <div class="dual-track-grid">
        <article class="track-panel is-review">
          <div class="track-label">RANKINGS PREVIEW · 前 5 条</div>
          <h3>2027 机场排行榜</h3>
          <div class="table-wrap" style="margin:0.65rem 0 0.9rem;">
            <table style="min-width:0;">
              <thead>
                <tr><th>序</th><th>品牌</th><th>起步价</th><th>线路</th><th>入口</th></tr>
              </thead>
              <tbody>
                ${topFive
                  .map(
                    (s) => `<tr>
                      <td class="mono"><strong>${formatRank(s.rank)}</strong></td>
                      <td><strong>${escapeHtml(s.name)}</strong></td>
                      <td class="mono">${escapeHtml(s.startingPrice)}</td>
                      <td>${escapeHtml(formatRoute(s.routeType))}</td>
                      <td><a href="${escapeHtml(relHref('/', s.brandProfileRoute))}">档案</a></td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
          <a class="btn btn-outline btn-sm" href="${escapeHtml(relHref('/', '/rankings/2027/'))}">查看完整 23 家排行榜</a>
        </article>
        <article class="track-panel">
          <div class="track-label">PRICING TIERS · 23 家分布</div>
          <h3>机场价格对比与低价专题</h3>
          <ul class="price-dist-list">
            <li><span>8 元入门档</span><strong class="mono">${priceCounts.t8} 家</strong></li>
            <li><span>15–18 元过渡档</span><strong class="mono">${priceCounts.t15} 家</strong></li>
            <li><span>20–25 元主流档</span><strong class="mono">${priceCounts.t20} 家</strong></li>
            <li><span>30 元高预算档</span><strong class="mono">${priceCounts.t30} 家</strong></li>
          </ul>
          <ul class="pillar-links" style="margin-bottom:0.8rem;">
            <li><a href="${escapeHtml(relHref('/', '/pricing/'))}">价格研究</a></li>
            <li><a href="${escapeHtml(relHref('/', '/topics/budget-airports/'))}">便宜机场</a></li>
            <li><a href="${escapeHtml(relHref('/', '/topics/one-yuan-airports/'))}">一元机场</a></li>
            <li><a href="${escapeHtml(relHref('/', '/topics/one-cent-airports/'))}">一分机场</a></li>
            <li><a href="${escapeHtml(relHref('/', '/topics/free-airport-risks/'))}">免费风险</a></li>
          </ul>
          <a class="btn btn-outline btn-sm" href="${escapeHtml(relHref('/', '/pricing/'))}">打开横向价格对比</a>
        </article>
      </div>
    </section>

    <!-- 7. 品牌档案入口 & 8. 独立深度测评入口 -->
    <section class="section-block" aria-labelledby="dual-track-heading">
      <div class="section-head">
        <h2 id="dual-track-heading">品牌档案与独立深度测评（严格分离）</h2>
        <a class="section-head-link" href="${escapeHtml(relHref('/', '/methodology/'))}">了解评测方法论 →</a>
      </div>
      <div class="dual-track-grid">
        <article class="track-panel">
          <div class="track-label">A 类 · 23 篇独立建档</div>
          <h3>23 家机场品牌档案入口</h3>
          <p>按统一事实字段归档公开起步价、线路标注、协议支持、优惠码与缺失资料边界，不混入主观打分。</p>
          <a class="btn btn-outline btn-sm" href="${escapeHtml(relHref('/', '/brands/'))}">进入 23 家品牌档案库</a>
        </article>
        <article class="track-panel is-review">
          <div class="track-label">B 类 · 23 篇独立评测</div>
          <h3>23 家独立深度测评入口</h3>
          <p>围绕真实使用场景、风险边界、核验步骤与结论限制独立撰写，明确标注待实测项目，杜绝虚构测速。</p>
          <a class="btn btn-outline btn-sm" href="${escapeHtml(relHref('/', '/reviews/'))}">进入 23 篇深度测评库</a>
        </article>
      </div>
    </section>

    <!-- 9. IEPL/IPLC & 10. VLESS/Reality & 11. 跨境测速研究 -->
    <section class="section-block" aria-labelledby="tech-home-heading">
      <div class="section-head">
        <h2 id="tech-home-heading">底层技术知识库与测速基准</h2>
        <a class="section-head-link" href="${escapeHtml(relHref('/', '/knowledge/'))}">查阅网络知识库 →</a>
      </div>
      <div class="pillar-grid">
        <article class="pillar-card">
          <div class="pillar-code">IEPL / IPLC · 16 篇</div>
          <h3>专线技术知识</h3>
          <p>拆解 IEPL 二层以太网透传、IPLC 点对点电路、三段链路瓶颈及共享复用与宣传误区。</p>
          <ul class="pillar-links">
            <li><a href="${escapeHtml(relHref('/', '/tech/iepl/'))}">IEPL 专题（8篇）</a></li>
            <li><a href="${escapeHtml(relHref('/', '/tech/iplc/'))}">IPLC 专题（8篇）</a></li>
          </ul>
        </article>
        <article class="pillar-card">
          <div class="pillar-code">VLESS / Reality · 9 篇</div>
          <h3>协议与握手研究</h3>
          <p>详解无状态协议头、加密解耦、五端核心兼容、pbk/sid/uTLS 配置及常见握手故障排错。</p>
          <ul class="pillar-links">
            <li><a href="${escapeHtml(relHref('/', '/tech/vless/'))}">VLESS 研究（5篇）</a></li>
            <li><a href="${escapeHtml(relHref('/', '/tech/reality/'))}">Reality 研究（4篇）</a></li>
          </ul>
        </article>
        <article class="pillar-card">
          <div class="pillar-code">BENCHMARK &amp; DIAG · 14 篇</div>
          <h3>跨境测速与故障诊断</h3>
          <p>覆盖延迟/抖动/丢包、单流与多流差异、晚高峰采样规范、知识词典与五层排障法。</p>
          <ul class="pillar-links">
            <li><a href="${escapeHtml(relHref('/', '/tech/speed-benchmark/'))}">测速基准（8篇）</a></li>
            <li><a href="${escapeHtml(relHref('/', '/diagnostics/'))}">故障诊断（3篇）</a></li>
          </ul>
        </article>
      </div>
    </section>

    <!-- 12. 六端客户端教程 -->
    <section class="section-block" aria-labelledby="clients-home-heading">
      <div class="section-head">
        <h2 id="clients-home-heading">六端客户端教程中心（12 步实操指南）</h2>
        <a class="section-head-link" href="${escapeHtml(relHref('/', '/clients/'))}">打开教程总览 →</a>
      </div>
      <div class="client-chip-grid">
        ${[
          ['Windows', 'Clash Verge Rev / v2rayN', '/clients/windows/'],
          ['macOS', 'Apple Silicon / Network Extension', '/clients/macos/'],
          ['Linux', 'sing-box + systemd 守护', '/clients/linux/'],
          ['Android', 'v2rayNG / 分应用与私人 DNS', '/clients/android/'],
          ['iOS', 'Shadowrocket / 规则精简', '/clients/ios/'],
          ['iPadOS', '台前调度 / 扩展坞适配', '/clients/ipados/'],
        ]
          .map(
            ([name, desc, href]) => `
            <a class="client-chip" href="${escapeHtml(relHref('/', href))}">
              <strong>${escapeHtml(name)}</strong>
              <span>${escapeHtml(desc)}</span>
            </a>`
          )
          .join('')}
      </div>
    </section>

    <!-- 13. AI 工具导航 -->
    <section class="section-block" aria-labelledby="ai-home-heading">
      <div class="section-head">
        <h2 id="ai-home-heading">AI 工具导航（11 大分类 · 43 篇深度教程）</h2>
        <a class="section-head-link" href="${escapeHtml(relHref('/', '/ai-guides/'))}">查看全部 43 篇教程 →</a>
      </div>
      <div class="ai-grid">
        ${aiCategories
          .map(
            (cat) => `
            <a class="ai-card" href="${escapeHtml(relHref('/', `/ai-tools/${cat.slug}/`))}">
              <span class="ai-tag">${escapeHtml(cat.groupTag)}</span>
              <h3>${escapeHtml(cat.name)}</h3>
              <p>${escapeHtml(cat.summary)}</p>
            </a>`
          )
          .join('')}
      </div>
    </section>

    <!-- 14. 最新原创文章（20 核心研究问题 + 实时搜索） -->
    <section class="section-block" id="core-questions" aria-labelledby="questions-heading">
      <div class="section-head">
        <h2 id="questions-heading">最新原创文章：20 个核心研究问题</h2>
        <a class="section-head-link" href="${escapeHtml(relHref('/', '/articles/'))}">独立索引页 →</a>
      </div>
      <p class="section-sub">涵盖七日试用日志、原生/广播 IP、倍率公式、状态码排错与个人应急备份，支持关键词即时检索。</p>
      ${renderArticleSearchBar({ scope: 'home-articles', totalCount: researchQuestions.length, placeholder: '搜索 20 篇核心研究问题标题、编号或分类…' })}
      <div class="questions-grid" data-article-list="home-articles">
        ${researchQuestions
          .map(
            (q) => `
            <a class="question-card" data-article-item data-article-text="${escapeHtml(`${q.code} ${q.category} ${q.title} ${q.summary}`.toLowerCase())}" href="${escapeHtml(relHref('/', `/articles/${q.slug}/`))}">
              <div class="q-meta">
                <span class="q-code">${escapeHtml(q.code)}</span>
                <span class="q-cat">${escapeHtml(q.category)}</span>
              </div>
              <h3 class="q-title">${escapeHtml(q.title)}</h3>
              <p class="q-summary">${escapeHtml(q.summary)}</p>
            </a>`
          )
          .join('')}
      </div>
    </section>

    <!-- 15. 热门问题解答 -->
    ${renderFaqSection(HOME_FAQ)}
  `;
}

function renderHubArticlesList(pagePath, hubArticles = [], heading = '本专题独立深度文章') {
  if (!hubArticles.length) return '';
  const scope = `hub-${pagePath.replace(/[^a-z0-9]/gi, '-')}`;
  const showSearch = hubArticles.length >= 6;
  return `
    <section class="section-block hub-articles-section" id="hub-articles" aria-labelledby="hub-articles-heading">
      <div class="section-head" style="flex-wrap:wrap;">
        <h2 id="hub-articles-heading">${escapeHtml(heading)}（共 ${hubArticles.length} 篇）</h2>
        <span class="mono" style="font-size:0.75rem;color:var(--ink-muted);white-space:nowrap;">核验日期：${SITE.updatedAt}</span>
      </div>
      ${showSearch ? renderArticleSearchBar({ scope, totalCount: hubArticles.length }) : ''}
      <div class="questions-grid"${showSearch ? ` data-article-list="${escapeHtml(scope)}"` : ''}>
        ${hubArticles
          .map(
            (art) => `
            <a class="question-card"${showSearch ? ` data-article-item data-article-text="${escapeHtml(`${art.code} ${art.badge || art.category} ${art.title} ${art.summary}`.toLowerCase())}"` : ''} href="${escapeHtml(relHref(pagePath, art.url))}">
              <div class="q-meta">
                <span class="q-code">${escapeHtml(art.code)}</span>
                <span class="q-cat">${escapeHtml(art.badge || art.category)}</span>
              </div>
              <h3 class="q-title">${escapeHtml(art.title)}</h3>
              <p class="q-summary">${escapeHtml(art.summary)}</p>
            </a>`
          )
          .join('')}
      </div>
    </section>`;
}

export function renderStandardPage({
  page,
  airportsData,
  aiCategories,
  researchQuestions,
  services = [],
  editorialMap = {},
  hubArticles = [],
  platformClients = [],
  clientTutorialCountMap = new Map(),
  clientFaqCountMap = new Map(),
}) {
  const isRecPage = page.path === '/recommendations/';
  const tocItems = [];
  if (isRecPage) tocItems.push({ id: 'recommendations-list', label: '23 家机场筛选与列表' });
  if (platformClients.length) tocItems.push({ id: 'platform-clients', label: `本系统客户端入口（${platformClients.length}款）` });
  if (hubArticles.length) tocItems.push({ id: 'hub-articles', label: `深度文章目录（${hubArticles.length}篇）` });
  for (const s of page.sections) tocItems.push({ id: s.id, label: s.heading });
  if (page.faq?.length) tocItems.push({ id: 'faq', label: '常见问题解答' });

  const tocHtml = `
    <aside class="page-toc" aria-label="本页目录">
      <p class="page-toc-title">本页提纲</p>
      <ol>
        ${tocItems.map((t) => `<li><a href="#${escapeHtml(t.id)}">${escapeHtml(t.label)}</a></li>`).join('')}
      </ol>
    </aside>`;

  const mobileTocHtml = isRecPage
    ? `<details class="rec-mobile-toc">
        <summary>本页目录（展开 / 收起）</summary>
        <ol>
          ${tocItems.map((t) => `<li><a href="#${escapeHtml(t.id)}">${escapeHtml(t.label)}</a></li>`).join('')}
        </ol>
      </details>`
    : '';

  const budgetServices = services.filter((s) => s.startingPriceNum <= 15);
  const hubHeading = page.path.startsWith('/clients/')
    ? '本平台完整实操教程'
    : page.path === '/ai-guides/'
    ? '11 大分类 AI 深度教程总览'
    : '本专题核心研究文章';
  const hubListHtml = renderHubArticlesList(page.path, hubArticles, hubHeading);

  const platformClientsHtml = platformClients.length
    ? `<section class="section-block ai-brand-block" id="platform-clients" style="margin-bottom:1.5rem;" aria-labelledby="platform-clients-heading">
        <div class="section-head" style="flex-wrap:wrap;">
          <h2 id="platform-clients-heading">${escapeHtml(page.navLabel.replace('教程', ''))} 客户端入口（点击查看独立详情与 FAQ）</h2>
          <a class="section-head-link" href="${escapeHtml(relHref(page.path, '/clients/'))}">返回全部六端客户端 →</a>
        </div>
        <div class="client-grid">
          ${platformClients
            .map((c) =>
              renderClientCard({
                client: c,
                pagePath: page.path,
                tutorialCount: clientTutorialCountMap.get(c.id) || 0,
                faqCount: clientFaqCountMap.get(c.id) || 0,
              })
            )
            .join('')}
        </div>
      </section>`
    : '';

  const extraTop =
    platformClientsHtml ||
    (page.path === '/recommendations/'
      ? `<section class="section-block" id="recommendations-list" style="margin-bottom:1.6rem;">
           ${renderDisclosureNotice()}
           ${renderServiceCards({ services, mode: 'recommend', pagePath: page.path, editorialMap, filterScope: 'recommendations-all' })}
         </section>`
      : page.path === '/rankings/2027/'
      ? `<section class="section-block" id="ranking-table-2027" style="margin-bottom:1.6rem;">
           ${renderDisclosureNotice()}
           ${renderServiceTable({ services, pagePath: page.path, filterScope: 'rankings-2027' })}
         </section>`
      : page.path === '/topics/budget-airports/'
      ? `<section class="section-block" id="budget-brands-table" style="margin-bottom:1.6rem;">
           ${renderDisclosureNotice('本表自动从核心数据源筛选参考起步价 ≤ 15 元/月的品牌（共 ' + budgetServices.length + ' 家，维持编辑展示顺序）。')}
           ${renderServiceTable({ services: budgetServices, pagePath: page.path, filterScope: '' })}
         </section>`
      : page.showBrandsRegistry
      ? renderRegistryPanel({ mode: 'profile', services, editorialMap, pagePath: page.path })
      : page.showReviewsRegistry
      ? renderRegistryPanel({ mode: 'review', services, editorialMap, pagePath: page.path })
      : page.showAiDirectory
      ? `<div class="ai-grid" style="margin-bottom:1.5rem;">${aiCategories
          .map(
            (cat) => `
            <a class="ai-card" href="${escapeHtml(relHref(page.path, `/ai-tools/${cat.slug}/`))}">
              <span class="ai-tag">${escapeHtml(cat.groupTag)}</span>
              <h3>${escapeHtml(cat.name)}</h3>
              <p>${escapeHtml(cat.summary)}</p>
            </a>`
          )
          .join('')}</div>`
      : page.showPriceTiers
      ? `<div class="tier-grid">${airportsData.priceTiers
          .map(
            (t) => `
            <article class="tier-card">
              <h3>${escapeHtml(t.label)}</h3>
              <div class="tier-range">${escapeHtml(t.range)}</div>
              <p><strong>适用：</strong>${escapeHtml(t.typicalUse)}</p>
              <p><strong>留意：</strong>${escapeHtml(t.riskNote)}</p>
            </article>`
          )
          .join('')}</div>
         <section class="section-block" id="pricing-comparison-23" style="margin-bottom:1.6rem;">
           ${renderDisclosureNotice('以下横向价格对比表直接读取 src/data/services.json，支持按价格带与优惠码筛选，始终维持固定顺序。')}
           ${renderServiceTable({ services, pagePath: page.path, filterScope: 'pricing-compare' })}
         </section>`
      : page.showArticlesIndex
      ? `${renderArticleSearchBar({ scope: 'articles-index', totalCount: researchQuestions.length, placeholder: '搜索 20 篇原创文章标题、编号或分类…' })}
         <div class="questions-grid" data-article-list="articles-index" style="margin-bottom:1.5rem;">${researchQuestions
          .map(
            (q) => `
            <a class="question-card" data-article-item data-article-text="${escapeHtml(`${q.code} ${q.category} ${q.title} ${q.summary}`.toLowerCase())}" href="${escapeHtml(relHref(page.path, `/articles/${q.slug}/`))}">
              <div class="q-meta">
                <span class="q-code">${escapeHtml(q.code)}</span>
                <span class="q-cat">${escapeHtml(q.category)}</span>
              </div>
              <h3 class="q-title">${escapeHtml(q.title)}</h3>
              <p class="q-summary">${escapeHtml(q.summary)}</p>
            </a>`
          )
          .join('')}</div>`
      : ''
    );

  const sectionsHtml = page.sections
    .map((sec) => {
      const paragraphs = (sec.paragraphs || []).map((p) => `<p>${renderInline(p)}</p>`).join('');
      const list = sec.list ? `<ul>${sec.list.map((li) => `<li>${renderInline(li)}</li>`).join('')}</ul>` : '';
      const table = sec.table ? renderTable(sec.table) : '';
      const dimensionsTable = sec.dimensionsFromData
        ? renderTable({
            headers: ['维度编号', '核验维度', '性质标签', '核查要点'],
            rows: airportsData.evaluationDimensions.map((d) => [d.code, d.name, d.weightLabel, d.criteria]),
          })
        : '';

      return `
        <section class="prose-section" id="${escapeHtml(sec.id)}">
          <h2>${escapeHtml(sec.heading)}</h2>
          ${paragraphs}
          ${list}
          ${table}
          ${dimensionsTable}
        </section>`;
    })
    .join('');

  const useArticleLayout = !NON_ARTICLE_STANDARD_PATHS.has(page.path);
  const headerHtml = `<header class="page-header">
          <div class="page-meta-row">
            <span class="badge badge-primary">${escapeHtml(page.badge)}</span>
            <span>${escapeHtml(page.eyebrow)}</span>
            <span>更新于 ${escapeHtml(page.updatedAt || SITE.updatedAt)}</span>
          </div>
          <h1>${escapeHtml(page.title)}</h1>
          <p class="page-lead">${escapeHtml(page.lead)}</p>
        </header>`;
  const contentBodyHtml = `${extraTop}
        ${hubListHtml}
        <article class="prose-panel">
          ${sectionsHtml}
        </article>
        ${renderFaqSection(page.faq)}
        ${renderRelatedBox(page.path, page.related)}`;

  if (useArticleLayout) {
    return renderArticleLayout({
      tocTitle: '本页提纲',
      tocAriaLabel: '本页目录',
      tocItems: tocItems.map((t) => ({ ...t, level: 2 })),
      headerHtml,
      bodyHtml: contentBodyHtml,
    });
  }

  return `
    <div class="content-with-toc${isRecPage ? ' is-recommendations' : ''}">
      <div class="article-body-col">
        ${headerHtml}
        ${mobileTocHtml}
        ${contentBodyHtml}
      </div>
      ${tocHtml}
    </div>`;
}

export function renderAiCategoryPage({ cat, allCategories, catArticles = [] }) {
  const pagePath = `/ai-tools/${cat.slug}/`;
  const otherCats = allCategories
    .filter((c) => c.slug !== cat.slug)
    .slice(0, 6)
    .map((c) => ({ label: `${c.name}（${c.groupTag}）`, path: `/ai-tools/${c.slug}/` }));
  const catArticlesHtml = renderHubArticlesList(pagePath, catArticles, `${cat.name} 深度教程（网页与客户端双轨）`);

  const aiTocItems = [];
  if (catArticles.length) {
    aiTocItems.push({ id: 'hub-articles', label: `${cat.name} 深度教程（${catArticles.length}篇）`, level: 2 });
  }
  aiTocItems.push(
    { id: 'positioning', label: '核心适用场景', level: 2 },
    { id: 'network-focus', label: '网络访问关注重点', level: 2 },
    { id: 'pitfalls', label: '常见踩坑与风险提醒', level: 2 },
    { id: 'checklist', label: '快速核查清单', level: 2 }
  );
  if (cat.faq?.length) aiTocItems.push({ id: 'faq', label: '常见问题解答', level: 2 });

  return renderArticleLayout({
    tocTitle: '本页提纲',
    tocAriaLabel: '本页目录',
    tocItems: aiTocItems,
    headerHtml: `<header class="page-header">
          <div class="page-meta-row">
            <span class="badge">${escapeHtml(cat.groupTag)}</span>
            <span>AI 工具分类专题</span>
            <span>更新于 ${SITE.updatedAt}</span>
          </div>
          <h1>${escapeHtml(cat.name)}：使用定位、网络配置要点与常见问题</h1>
          <p class="page-lead">${escapeHtml(cat.summary)}</p>
        </header>`,
    bodyHtml: `${catArticlesHtml}

        <article class="prose-panel">
          <section class="prose-section" id="positioning">
            <h2>核心适用场景</h2>
            <p>${escapeHtml(cat.primaryUse)}。</p>
            <p>${
              catArticles.length
                ? `本页面属于「机场测一测」AI 工具导航的独立分类专题，上方已收录本分类下 ${catArticles.length} 篇分别聚焦网页版工作流与客户端/网络配置的原创深度教程。`
                : '本页面属于「机场测一测」AI 工具导航的独立综合应用专题，下方整理了与该场景直接匹配的原创深度教程入口与跨平台网络排查指南。'
            }</p>
          </section>

          <section class="prose-section" id="network-focus">
            <h2>跨境网络访问关注重点</h2>
            <p>${renderInline(cat.networkFocus)}</p>
          </section>

          <section class="prose-section" id="pitfalls">
            <h2>常见踩坑与风险提醒</h2>
            <ul>
              ${cat.pitfalls.map((item) => `<li>${renderInline(item)}</li>`).join('')}
            </ul>
          </section>

          <section class="prose-section" id="checklist">
            <h2>使用前快速核查清单</h2>
            <ul>
              ${cat.checklist.map((item) => `<li>${renderInline(item)}</li>`).join('')}
            </ul>
          </section>
        </article>

        ${renderFaqSection(cat.faq)}
        ${renderRelatedBox(
          pagePath,
          cat.recommendedArticles && cat.recommendedArticles.length
            ? [
                ...cat.recommendedArticles,
                { label: 'AI 客户端全平台教程中心', path: '/ai-clients/' },
                { label: 'AI 常见问题知识库', path: '/ai-faq/' },
              ]
            : [
                { label: '返回 AI 工具导航总览', path: '/ai-tools/' },
                { label: 'AI 客户端全平台教程中心', path: '/ai-clients/' },
                { label: 'AI 常见问题知识库', path: '/ai-faq/' },
                { label: 'AI 工具深度教程', path: '/ai-guides/' },
                ...otherCats.slice(0, 2),
              ]
        )}`,
  });
}

export function renderArticlePage({ article, allArticles }) {
  const pagePath = `/articles/${article.slug}/`;
  const tocItems = article.sections.map((s, idx) => ({ id: `sec-${idx + 1}`, label: s.heading }));
  if (article.faq?.length) tocItems.push({ id: 'faq', label: '常见问题解答' });

  const related = (article.relatedPaths || []).map((target) => {
    const foundArticle = allArticles.find((a) => `/articles/${a.slug}/` === target);
    if (foundArticle) return { label: foundArticle.title, path: target };
    const mapLabels = {
      '/recommendations/': '机场推荐筛选指南',
      '/tech/speed-benchmark/': '跨境测速与稳态基准',
      '/knowledge/': '网络知识库',
      '/tech/iepl/': 'IEPL 技术研究',
      '/tech/iplc/': 'IPLC 技术研究',
      '/tech/vless/': 'VLESS 协议研究',
      '/tech/reality/': 'Reality 协议研究',
      '/pricing/': '机场价格研究模型',
      '/topics/budget-airports/': '便宜机场专题核查',
      '/topics/free-airport-risks/': '免费机场风险专题',
      '/methodology/': '评测标准',
      '/privacy/': '隐私政策与免责说明',
      '/diagnostics/': '网络故障诊断手册',
      '/clients/': '客户端教程中心',
      '/clients/windows/': 'Windows 客户端教程',
      '/clients/macos/': 'macOS 客户端教程',
      '/clients/linux/': 'Linux 客户端教程',
      '/clients/android/': 'Android 客户端教程',
      '/clients/ios/': 'iOS 客户端教程',
      '/ai-tools/': 'AI 工具导航（11 类）',
      '/ai-guides/': 'AI 工具深度教程',
      '/ai-tools/voice/': 'AI 语音工具专题',
      '/ai-tools/cursor/': 'Cursor 专题',
      '/ai-tools/codex/': 'Codex 专题',
      '/ai-tools/claude/': 'Claude 专题',
      '/ai-tools/gemini/': 'Gemini 专题',
    };
    return { label: mapLabels[target] || target, path: target };
  });

  const sectionsHtml = article.sections
    .map(
      (sec, idx) => `
      <section class="prose-section" id="sec-${idx + 1}">
        <h2>${escapeHtml(sec.heading)}</h2>
        ${(sec.paragraphs || []).map((p) => `<p>${renderInline(p)}</p>`).join('')}
        ${sec.list ? `<ul>${sec.list.map((li) => `<li>${renderInline(li)}</li>`).join('')}</ul>` : ''}
        ${sec.table ? renderTable(sec.table) : ''}
      </section>`
    )
    .join('');

  return renderArticleLayout({
    tocTitle: '文章提纲',
    tocAriaLabel: '本页目录',
    tocItems: tocItems.map((t) => ({ ...t, level: 2 })),
    headerHtml: `<header class="page-header">
          <div class="page-meta-row">
            <span class="badge badge-primary">${escapeHtml(article.code)}</span>
            <span class="badge">${escapeHtml(article.category)}</span>
            <span>发布于 ${SITE.updatedAt}</span>
          </div>
          <h1>${escapeHtml(article.title)}</h1>
          <p class="page-lead">${escapeHtml(article.summary)}</p>
        </header>`,
    bodyHtml: `<article class="prose-panel">
          <p class="article-intro">${renderInline(article.intro)}</p>
          ${sectionsHtml}
          <div class="article-outro">${renderInline(article.outro)}</div>
        </article>

        ${renderFaqSection(article.faq)}
        ${renderRelatedBox(pagePath, related)}`,
  });
}

function renderRichSections(sections = []) {
  return sections
    .map((sec) => {
      const paragraphs = (sec.paragraphs || []).map((p) => `<p>${renderInline(p)}</p>`).join('');
      const list = sec.list ? `<ul>${sec.list.map((li) => `<li>${renderInline(li)}</li>`).join('')}</ul>` : '';
      const table = sec.table ? renderTable(sec.table) : '';
      const subs = (sec.subsections || [])
        .map(
          (sub) => `
          <div class="prose-sub" id="${escapeHtml(sub.id)}">
            <h3>${escapeHtml(sub.heading)}</h3>
            ${(sub.paragraphs || []).map((p) => `<p>${renderInline(p)}</p>`).join('')}
            ${sub.list ? `<ul>${sub.list.map((li) => `<li>${renderInline(li)}</li>`).join('')}</ul>` : ''}
          </div>`
        )
        .join('');
      return `
        <section class="prose-section" id="${escapeHtml(sec.id)}">
          <h2>${escapeHtml(sec.heading)}</h2>
          ${paragraphs}
          ${list}
          ${table}
          ${subs}
        </section>`;
    })
    .join('');
}

function renderTocList(sections = [], extraItems = []) {
  return sections
    .map((sec) => {
      const subLinks = (sec.subsections || [])
        .map((sub) => `<li class="toc-sub"><a href="#${escapeHtml(sub.id)}">${escapeHtml(sub.heading)}</a></li>`)
        .join('');
      return `<li><a href="#${escapeHtml(sec.id)}">${escapeHtml(sec.heading)}</a></li>${subLinks}`;
    })
    .concat(extraItems.map((t) => `<li><a href="#${escapeHtml(t.id)}">${escapeHtml(t.label)}</a></li>`))
    .join('');
}

function renderGeoSnapshot(snapshot, variant = 'profile') {
  if (!snapshot) return '';
  const isArticle = variant === 'article' || variant === 'article-ai';
  const rows = isArticle
    ? [
        ['核心定义', snapshot.whatIsIt],
        ['当前公开资料', snapshot.publicFacts],
        ['重点核查项', snapshot.checkFocus],
        ['判断依据', snapshot.basis],
        ['待核实/未知项', snapshot.unknowns],
      ]
    : [
        ['品牌是什么', snapshot.whatIsIt],
        ['当前公开资料', snapshot.publicFacts],
        ['重点核查项', snapshot.checkFocus],
        ['判断依据', snapshot.basis],
        ['仍未知/待验证', snapshot.unknowns],
      ];
  const cardTitle =
    variant === 'review'
      ? '测评信息直答卡（GEO 摘要）'
      : variant === 'article-ai'
      ? 'AI 工具直答卡（GEO 摘要）'
      : variant === 'article'
      ? '核心概念直答卡（GEO 摘要）'
      : '品牌档案直答卡（GEO 摘要）';
  return `
    <section class="geo-card ${variant === 'review' || variant === 'article-ai' ? 'geo-card-review' : 'geo-card-profile'}" aria-label="核心信息直答摘要">
      <div class="geo-card-title">${cardTitle}</div>
      <dl class="geo-grid">
        ${rows.map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join('')}
      </dl>
    </section>`;
}

export function renderBrandProfilePage({ service, content, allServices }) {
  const pagePath = service.brandProfileRoute;
  const couponText = formatCoupon(service.couponCode);
  const routeText = formatRoute(service.routeType);
  const peers = allServices
    .filter((s) => s.id !== service.id && Math.abs(s.startingPriceNum - service.startingPriceNum) <= 5)
    .slice(0, 3)
    .map((s) => ({ label: `${s.name}（${s.startingPrice}）品牌档案`, path: s.brandProfileRoute }));

  const related = (content.relatedLinks || []).length
    ? content.relatedLinks
    : [
        { label: `${service.name} 独立深度测评`, path: service.reviewRoute },
        { label: '返回 23 家品牌档案库', path: '/brands/' },
        ...peers,
      ];

  const profileTocItems = [
    { id: 'facts-table', label: '公开基础参数表', level: 2 },
    ...extractTocItems(content.sections, [
      { id: 'missing-boundary', label: '缺失与待核实清单', level: 2 },
      ...(content.faq?.length ? [{ id: 'faq', label: '常见问题解答', level: 2 }] : []),
    ]),
  ];

  return renderArticleLayout({
    tocTitle: '档案提纲',
    tocAriaLabel: '档案目录',
    tocItems: profileTocItems,
    headerHtml: `<header class="page-header profile-header">
          <div class="page-meta-row">
            <span class="badge">A 类 · 品牌客观档案</span>
            <span class="mono">编辑序列 #${formatRank(service.rank)}</span>
            ${service.isFeatured ? '<span class="badge badge-primary">重点关注</span>' : ''}
            <span>核查日期：${escapeHtml(service.lastVerified)}</span>
          </div>
          <h1>${escapeHtml(content.title)}</h1>
          <p class="page-lead">${escapeHtml(content.summary)}</p>
        </header>`,
    bodyHtml: `${renderDisclosureNotice('本页为品牌客观资料归档，与独立深度测评页面完全分离。')}
        ${renderGeoSnapshot(content.geoSnapshot, 'profile')}

        <section class="prose-panel profile-facts-box" id="facts-table">
          <h2 class="sub-panel-title">公开基础参数登记表</h2>
          ${renderTable({
            headers: ['参数字段', '当前登记值', '核验说明'],
            rows: [
              ['品牌名称', service.name, `编辑展示序列 #${formatRank(service.rank)}（非第三方排名）`],
              ['参考起步价', service.startingPrice, '未含可能存在的通道手续费与续费差异'],
              ['公开优惠码', couponText, service.couponCode === '未提供' ? '官方暂未公开可用折扣码' : '使用范围与周期限制以结算页为准'],
              ['线路公开标注', routeText, service.routeType === '未提供' ? '原始资料未标注，购前须主动核实' : '为公开宣称标注，实际晚高峰表现待独立实测'],
              ['协议支持', (service.protocols || []).join(' / '), '建议搭配支持 VLESS 的现代开源客户端'],
              ['核查状态', service.status, `最近登记日期 ${service.lastVerified}`],
            ],
          })}
          <div class="brand-card-actions" style="margin-top:0.85rem;align-items:center;">
            <a class="btn btn-primary" href="${escapeHtml(relHref(pagePath, `/go/${service.id}`))}" data-go-id="${escapeHtml(service.id)}" rel="nofollow sponsored noopener" target="_blank">前往品牌官网</a>
            <a class="btn btn-outline" href="${escapeHtml(relHref(pagePath, service.reviewRoute))}">阅读 ${escapeHtml(service.name)} 独立深度测评</a>
            ${service.couponCode && service.couponCode !== '未提供' ? `<button type="button" class="btn btn-outline" data-copy-coupon="${escapeHtml(service.couponCode)}">复制优惠码：${escapeHtml(service.couponCode)}</button>` : ''}
          </div>
        </section>

        <article class="prose-panel">
          ${renderRichSections(content.sections)}
        </article>

        <section class="dual-boundary-grid" id="missing-boundary" aria-label="缺失资料与待核实边界">
          <div class="boundary-card">
            <h3>缺失公开资料清单</h3>
            <ul>
              ${(content.missingData || []).map((item) => `<li>${renderInline(item)}</li>`).join('')}
            </ul>
          </div>
          <div class="boundary-card is-warn">
            <h3>尚待核实事项</h3>
            <ul>
              ${(content.unverifiedItems || []).map((item) => `<li>${renderInline(item)}</li>`).join('')}
            </ul>
          </div>
        </section>

        ${renderFaqSection(content.faq || [])}
        ${renderRelatedBox(pagePath, related)}`,
  });
}

export function renderBrandReviewPage({ service, content, allServices }) {
  const pagePath = service.reviewRoute;
  const peers = allServices
    .filter((s) => s.id !== service.id && Math.abs(s.startingPriceNum - service.startingPriceNum) <= 5)
    .slice(0, 3)
    .map((s) => ({ label: `${s.name}（${s.startingPrice}）独立测评`, path: s.reviewRoute }));

  const related = (content.relatedLinks || []).length
    ? content.relatedLinks
    : [
        { label: `${service.name} 品牌客观档案`, path: service.brandProfileRoute },
        { label: '评测标准与状态标签说明', path: '/methodology/' },
        ...peers,
      ];

  const ev = content.evidenceScope || {};

  const reviewTocItems = [
    { id: 'evidence-scope', label: '评测依据与限制', level: 2 },
    ...extractTocItems(content.sections, [
      { id: 'pending-tests', label: '待实测项目清单', level: 2 },
      ...(content.faq?.length ? [{ id: 'faq', label: '常见问题解答', level: 2 }] : []),
    ]),
  ];

  return renderArticleLayout({
    tocTitle: '测评提纲',
    tocAriaLabel: '测评目录',
    tocItems: reviewTocItems,
    headerHtml: `<header class="page-header review-header">
          <div class="page-meta-row">
            <span class="badge badge-primary">B 类 · 独立深度测评</span>
            <span class="badge badge-warn">待多时段独立实测</span>
            <span>核查日期：${escapeHtml(service.lastVerified)}</span>
          </div>
          <h1>${escapeHtml(content.title)}</h1>
          <p class="page-lead">${escapeHtml(content.summary)}</p>
        </header>`,
    bodyHtml: `${renderDisclosureNotice('本页为独立评测与风险分析报告，与品牌档案页内容完全分开；所有未测项目均明确列为待验证。')}

        <section class="evidence-panel" id="evidence-scope" aria-label="评测依据与限制">
          <div class="evidence-col">
            <h3>当前已有客观依据</h3>
            <ul>${(ev.verifiedBasis || []).map((x) => `<li>${renderInline(x)}</li>`).join('')}</ul>
          </div>
          <div class="evidence-col is-pending">
            <h3>尚待实际测试验证</h3>
            <ul>${(ev.pendingTests || []).map((x) => `<li>${renderInline(x)}</li>`).join('')}</ul>
          </div>
          <p class="evidence-limit"><strong>结论限制说明：</strong>${escapeHtml(ev.limitations || '')}</p>
        </section>

        ${renderGeoSnapshot(content.geoSnapshot, 'review')}

        <article class="prose-panel review-prose">
          ${renderRichSections(content.sections)}
          <div class="brand-card-actions" style="margin-top:1.4rem;padding-top:1rem;border-top:1px solid var(--border-hairline);align-items:center;">
            <a class="btn btn-outline" href="${escapeHtml(relHref(pagePath, service.brandProfileRoute))}">对照 ${escapeHtml(service.name)} 品牌档案</a>
            <a class="btn btn-primary" href="${escapeHtml(relHref(pagePath, `/go/${service.id}`))}" data-go-id="${escapeHtml(service.id)}" rel="nofollow sponsored noopener" target="_blank">前往品牌官网</a>
            ${service.couponCode && service.couponCode !== '未提供' ? `<button type="button" class="btn btn-outline" data-copy-coupon="${escapeHtml(service.couponCode)}">复制优惠码：${escapeHtml(service.couponCode)}</button>` : ''}
          </div>
        </article>

        <section class="notice-box" id="pending-tests">
          <strong>待实际测试清单（未完成前不作实测结论）：</strong>
          <ul style="margin:0.45rem 0 0;padding-left:1.2rem;">
            ${(content.pendingTests || []).map((x) => `<li>${escapeHtml(x)}</li>`).join('')}
          </ul>
        </section>

        ${renderFaqSection(content.faq || [])}
        ${renderRelatedBox(pagePath, related)}`,
  });
}

export function renderLongArticlePage({ article }) {
  const pagePath = article.url;
  const longTocItems = extractTocItems(
    article.sections,
    article.faq?.length ? [{ id: 'faq', label: '常见问题解答', level: 2 }] : []
  );

  return renderArticleLayout({
    tocTitle: '文章提纲',
    tocAriaLabel: '本页目录',
    tocItems: longTocItems,
    headerHtml: `<header class="page-header profile-header">
          <div class="page-meta-row">
            <span class="badge badge-primary">${escapeHtml(article.code)}</span>
            <span class="badge">${escapeHtml(article.badge || article.category)}</span>
            <span>核验日期：${escapeHtml(article.verifiedAt || SITE.updatedAt)}</span>
          </div>
          <h1>${escapeHtml(article.title)}</h1>
          <p class="page-lead">${escapeHtml(article.summary)}</p>
        </header>`,
    bodyHtml: `${renderGeoSnapshot(article.geoSnapshot, article.domain === 'ai' ? 'article-ai' : 'article')}

        <article class="prose-panel">
          ${renderRichSections(article.sections)}
        </article>

        ${renderFaqSection(article.faq || [])}
        ${renderRelatedBox(pagePath, article.relatedLinks || [])}`,
  });
}

export function renderNotFoundPage() {
  return `
    <div class="error-card">
      <p class="error-code">404</p>
      <h1 style="font-family:var(--font-serif);margin:0 0 0.7rem;">未找到请求的页面</h1>
      <p style="color:var(--ink-secondary);margin:0 0 1.4rem;">该地址可能已调整、不存在，或尚在后续阶段规划中。你可以通过左侧导航栏浏览现有 29 个栏目，或返回首页查阅 20 个核心研究问题。</p>
      <div class="hero-actions" style="margin-top:0;">
        <a class="btn btn-primary" href="/">返回首页</a>
        <a class="btn btn-outline" href="/articles/">浏览 20 篇原创文章</a>
      </div>
    </div>`;
}
