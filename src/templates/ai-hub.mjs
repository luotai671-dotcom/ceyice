/**
 * 机场测一测 — AI 工具导航首页深度知识库模板（复用全站统一 ArticleLayout）
 * 涵盖 6 大模块：首页介绍、11 大分类深度解析、8 项横向选择指南、10 项客户端入口、8 项实战教学、动态最新 AI 教程 + FAQ
 */
import { SITE } from '../../data/site.mjs';
import {
  AI_HUB_META,
  AI_HUB_INTRO_SECTIONS,
  AI_HUB_ELEVEN_CATEGORIES,
  AI_HUB_SELECTION_GUIDES,
  AI_HUB_CLIENT_ENTRIES,
  AI_HUB_PRACTICAL_GUIDES,
  AI_HUB_FAQ,
} from '../../data/ai-hub-content.mjs';
import { escapeHtml, renderInline, relHref } from './helpers.mjs';
import { renderArticleLayout } from './article-layout.mjs';

function renderGeoCard(snapshot) {
  const rows = [
    ['知识库定位', snapshot.whatIsIt],
    ['当前收录范围', snapshot.publicFacts],
    ['核心核查重点', snapshot.checkFocus],
    ['整理依据', snapshot.basis],
    ['待核实与动态项', snapshot.unknowns],
  ];
  return `
    <section class="geo-card geo-card-review" aria-label="AI工具导航直答摘要">
      <div class="geo-card-title">AI 知识库直答卡（GEO 摘要）</div>
      <dl class="geo-grid">
        ${rows.map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join('')}
      </dl>
    </section>`;
}

function renderIntroModule() {
  return `
    <article class="prose-panel" id="ai-intro">
      ${AI_HUB_INTRO_SECTIONS.map(
        (sec) => `
        <section class="prose-section" id="${escapeHtml(sec.id)}">
          <h2>${escapeHtml(sec.heading)}</h2>
          ${sec.paragraphs.map((p) => `<p>${renderInline(p)}</p>`).join('')}
        </section>`
      ).join('')}
    </article>`;
}

function renderElevenCategoriesModule({ aiCategories = [], aiTools = [], brandArticleCountMap = new Map(), brandFaqCountMap = new Map() }) {
  const toolById = new Map(aiTools.map((t) => [t.id, t]));
  const catById = new Map(aiCategories.map((c) => [c.id, c]));
  const hubCatMap = {
    'cat-general-chat': 'general-chat',
    'cat-ai-search': 'ai-search',
    'cat-ai-coding': 'ai-coding',
    'cat-ai-coding-tools': 'coding',
    'cat-ai-image': 'image',
    'cat-ai-video': 'video',
    'cat-ai-voice': 'voice',
    'cat-ai-office': 'office',
    'cat-ai-writing': 'writing',
    'cat-ai-design': 'design',
    'cat-ai-productivity': 'productivity',
  };
  const totalBrands = aiTools.length;

  return `
    <section class="section-block ai-hub-block" id="ai-categories" aria-labelledby="ai-categories-heading">
      <div class="section-head">
        <h2 id="ai-categories-heading">11 大 AI 工具分类与 ${totalBrands} 个品牌入口</h2>
        <span class="mono" style="font-size:0.74rem;color:var(--ink-muted);">核验日期：${SITE.updatedAt}</span>
      </div>
      <p class="section-sub">点击任意品牌卡片即可进入对应的独立品牌详情页，查阅功能解析、实操教程、实战案例与 8 条独立 FAQ；点击分类入口可进入该分类合集页。</p>
      ${
        totalBrands > 0
          ? `<div class="filter-bar ai-brand-search-bar" data-brand-search="ai-hub-brands" aria-label="检索 76 个 AI 品牌">
              <label class="filter-field filter-search">
                <span class="sr-only">搜索 AI 品牌</span>
                <input type="search" data-brand-query placeholder="搜索 ChatGPT、DeepSeek、Cursor、Windsurf、PlayHT、Google Stitch 等品牌…" autocomplete="off">
              </label>
              <button type="button" class="filter-reset-btn" data-brand-reset>清空</button>
              <span class="filter-count" data-brand-count>共 ${totalBrands} 款品牌</span>
            </div>
            <p class="filter-empty" data-brand-empty hidden>未检索到匹配的 AI 工具品牌，请尝试更换名称或点击清空。</p>`
          : ''
      }
      <div class="ai-cat-chapters" data-brand-list="ai-hub-brands">
        ${AI_HUB_ELEVEN_CATEGORIES.map((cat) => {
          const catId = hubCatMap[cat.id];
          const catJson = catById.get(catId);
          const brands = catJson ? catJson.brandIds.map((id) => toolById.get(id)).filter(Boolean) : [];
          return `
          <article class="ai-cat-chapter" id="${escapeHtml(cat.id)}" data-brand-chapter>
            <div class="ai-cat-head">
              <div class="ai-cat-title-row">
                <span class="ai-cat-num">${escapeHtml(cat.index)}</span>
                <h3>${escapeHtml(cat.name)}</h3>
              </div>
              <div class="ai-cat-head-right">
                <span class="badge">${escapeHtml(cat.toolsTag)}</span>
                ${
                  catJson
                    ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(relHref('/ai-tools/', catJson.url))}">进入分类合集（${brands.length}）→</a>`
                    : ''
                }
              </div>
            </div>
            ${
              brands.length
                ? `<div class="ai-brand-grid" aria-label="${escapeHtml(cat.name)} 品牌列表">
                    ${brands
                      .map((brand) => {
                        const artCount = brandArticleCountMap.get(brand.id) || 0;
                        const faqCount = brandFaqCountMap.get(brand.id) || 0;
                        const searchBlob = `${brand.name} ${brand.englishName || ''} ${brand.id} ${brand.categoryName} ${brand.statusLabel || ''} ${brand.shortSummary} ${(brand.keywords || []).join(' ')}`.toLowerCase();
                        return `
                        <a class="ai-brand-card" data-brand-card data-brand-text="${escapeHtml(searchBlob)}" href="${escapeHtml(relHref('/ai-tools/', brand.url))}">
                          <div class="ai-brand-card-top">
                            <span class="ai-brand-name">${escapeHtml(brand.name)}</span>
                            <span class="ai-brand-status ai-brand-status--${escapeHtml(brand.status || 'active')}">${escapeHtml(brand.statusLabel || '正常运行')}</span>
                          </div>
                          <div class="ai-brand-card-cat">${escapeHtml(brand.categoryName)}</div>
                          <p class="ai-brand-card-desc">${escapeHtml(brand.shortSummary)}</p>
                          <div class="ai-brand-card-meta">
                            <span>${artCount > 0 ? `专属 ${artCount} 篇教程` : '含页内教程'}</span>
                            <span>${faqCount} 条 FAQ</span>
                          </div>
                          <span class="ai-brand-card-link">查看独立详情 →</span>
                        </a>`;
                      })
                      .join('')}
                  </div>`
                : ''
            }
            <div class="ai-cat-overview">
              ${cat.overview.map((p) => `<p>${renderInline(p)}</p>`).join('')}
            </div>
            <dl class="ai-cat-specs">
              <div><dt>适用人群</dt><dd>${renderInline(cat.audience)}</dd></div>
              <div><dt>核心功能</dt><dd>${renderInline(cat.coreFeatures)}</dd></div>
              <div><dt>典型使用场景</dt><dd>${renderInline(cat.scenarios)}</dd></div>
              <div><dt>工具之间的差异</dt><dd>${renderInline(cat.differences)}</dd></div>
              <div class="ai-cat-spec-full"><dt>使用注意事项</dt><dd>${renderInline(cat.precautions)}</dd></div>
            </dl>
            <div class="ai-cat-links">
              <div class="ai-cat-link-group">
                <span class="ai-cat-link-label">分类专题</span>
                ${catJson ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(relHref('/ai-tools/', catJson.url))}">${escapeHtml(catJson.name)} 合集页</a>` : ''}
                ${cat.categoryLinks
                  .map((lnk) => `<a class="btn btn-outline btn-sm" href="${escapeHtml(relHref('/ai-tools/', lnk.path))}">${escapeHtml(lnk.label)}</a>`)
                  .join('')}
              </div>
              <div class="ai-cat-link-group">
                <span class="ai-cat-link-label">深度教程</span>
                ${cat.articleLinks
                  .map((lnk) => `<a class="ai-cat-article-link" href="${escapeHtml(relHref('/ai-tools/', lnk.path))}">${escapeHtml(lnk.label)}</a>`)
                  .join('')}
              </div>
            </div>
          </article>`;
        }).join('')}
      </div>
    </section>`;
}

function renderSelectionGuidesModule() {
  return `
    <section class="prose-panel ai-hub-block" id="ai-selection-guides" aria-labelledby="ai-selection-heading">
      <div class="section-head" style="margin-bottom:1.15rem;">
        <h2 id="ai-selection-heading">AI 工具横向选择指南（8 大高频问题）</h2>
      </div>
      <div class="ai-qa-list">
        ${AI_HUB_SELECTION_GUIDES.map(
          (item, i) => `
          <section class="ai-qa-item" id="${escapeHtml(item.id)}">
            <h3><span class="mono ai-qa-num">0${i + 1}</span>${escapeHtml(item.q)}</h3>
            <p>${renderInline(item.a)}</p>
          </section>`
        ).join('')}
      </div>
    </section>`;
}

function renderEntriesModule({ id, heading, sub, items, columns = 2 }) {
  return `
    <section class="section-block ai-hub-block" id="${escapeHtml(id)}" aria-labelledby="${escapeHtml(id)}-heading">
      <div class="section-head">
        <h2 id="${escapeHtml(id)}-heading">${escapeHtml(heading)}</h2>
      </div>
      ${sub ? `<p class="section-sub">${escapeHtml(sub)}</p>` : ''}
      <div class="ai-entry-grid ai-entry-grid--${columns}">
        ${items
          .map(
            (item) => `
            <a class="ai-entry-item" href="${escapeHtml(relHref('/ai-tools/', item.path))}">
              <div class="ai-entry-top">
                <span class="ai-entry-title">${escapeHtml(item.label)}</span>
                <span class="ai-entry-tag">${escapeHtml(item.tag)}</span>
              </div>
              <p class="ai-entry-desc">${escapeHtml(item.desc)}</p>
            </a>`
          )
          .join('')}
      </div>
    </section>`;
}

function renderLatestTutorialsModule(aiAllArticles = []) {
  const sorted = aiAllArticles
    .slice()
    .sort((a, b) => String(b.verifiedAt || SITE.updatedAt).localeCompare(String(a.verifiedAt || SITE.updatedAt)) || String(a.code).localeCompare(String(b.code)));

  return `
    <section class="section-block ai-hub-block" id="ai-latest" aria-labelledby="ai-latest-heading">
      <div class="section-head" style="flex-wrap:wrap;">
        <h2 id="ai-latest-heading">最新 AI 教程（动态收录 ${sorted.length} 篇真实长文）</h2>
        <a class="section-head-link" href="${escapeHtml(relHref('/ai-tools/', '/ai-guides/'))}">打开教程中心 →</a>
      </div>
      <div class="filter-bar article-search-bar" data-article-search="ai-hub-latest" aria-label="检索 AI 教程">
        <label class="filter-field filter-search">
          <span class="sr-only">搜索 AI 教程</span>
          <input type="search" data-article-query placeholder="搜索 ChatGPT、Claude、Cursor、UDP、版权或分类关键词…" autocomplete="off">
        </label>
        <button type="button" class="filter-reset-btn" data-article-reset>清空</button>
        <span class="filter-count" data-article-count>共 ${sorted.length} 篇</span>
      </div>
      <p class="filter-empty" data-article-empty hidden>未检索到匹配的 AI 教程，请尝试更换关键词或点击清空。</p>
      <div class="ai-latest-list" data-article-list="ai-hub-latest">
        ${sorted
          .map(
            (art) => `
            <article class="ai-latest-item" data-article-item data-article-text="${escapeHtml(`${art.code} ${art.badge || art.category} ${art.title} ${art.summary}`.toLowerCase())}">
              <div class="ai-latest-meta">
                <span class="q-code">${escapeHtml(art.code)}</span>
                <span class="q-cat">${escapeHtml(art.badge || art.category)}</span>
                <span class="ai-latest-date">更新：${escapeHtml(art.verifiedAt || SITE.updatedAt)}</span>
              </div>
              <h3><a href="${escapeHtml(relHref('/ai-tools/', art.url))}">${escapeHtml(art.title)}</a></h3>
              <p>${escapeHtml(art.summary)}</p>
              <a class="ai-latest-read" href="${escapeHtml(relHref('/ai-tools/', art.url))}">阅读完整教程 →</a>
            </article>`
          )
          .join('')}
      </div>
    </section>`;
}

function renderFaqModule() {
  return `
    <section class="faq-section" id="faq" aria-labelledby="faq-heading">
      <h2 id="faq-heading">常见问题解答（FAQ）</h2>
      ${AI_HUB_FAQ.map(
        (item, i) => `
        <details class="faq-item"${i === 0 ? ' open' : ''}>
          <summary>${escapeHtml(item.q)}</summary>
          <p class="faq-answer">${renderInline(item.a)}</p>
        </details>`
      ).join('')}
    </section>`;
}

export function renderAiHubPage({
  aiAllArticles = [],
  aiCategories = [],
  aiTools = [],
  brandArticleCountMap = new Map(),
  brandFaqCountMap = new Map(),
}) {
  const tocItems = [
    { id: 'ai-intro', label: '知识库导览与选型方法', level: 2 },
    { id: 'ai-categories', label: `11 大分类 · ${aiTools.length || 76} 品牌`, level: 2 },
    ...AI_HUB_ELEVEN_CATEGORIES.map((cat) => ({ id: cat.id, label: `${cat.index} ${cat.name}`, level: 3 })),
    { id: 'ai-selection-guides', label: 'AI 工具横向选择指南', level: 2 },
    { id: 'ai-clients', label: 'AI 客户端教程入口', level: 2 },
    { id: 'ai-practical', label: 'AI 工具实战教学', level: 2 },
    { id: 'ai-latest', label: `最新 AI 教程（${aiAllArticles.length}篇）`, level: 2 },
    { id: 'faq', label: '常见问题解答', level: 2 },
  ];

  const headerHtml = `
    <header class="page-header profile-header">
      <div class="page-meta-row">
        <span class="badge badge-primary">${escapeHtml(AI_HUB_META.badge)}</span>
        <span>${escapeHtml(AI_HUB_META.eyebrow)}</span>
        <span>收录 ${aiTools.length || 76} 款核验品牌</span>
        <span>核验日期：2026-12-26</span>
      </div>
      <h1>${escapeHtml(AI_HUB_META.title)}</h1>
      <p class="page-lead">${escapeHtml(AI_HUB_META.lead)}</p>
    </header>`;

  const bodyHtml = `
    ${renderGeoCard(AI_HUB_META.geoSnapshot)}
    ${renderIntroModule()}
    ${renderElevenCategoriesModule({ aiCategories, aiTools, brandArticleCountMap, brandFaqCountMap })}
    ${renderSelectionGuidesModule()}
    ${renderEntriesModule({
      id: 'ai-clients',
      heading: 'AI 客户端教程入口（10 项全平台实操与排障）',
      sub: '覆盖 Windows、macOS、Linux、Android、iOS、iPadOS 六端客户端、浏览器扩展、形态对比、账号安全与五层故障排查。',
      items: AI_HUB_CLIENT_ENTRIES,
      columns: 2,
    })}
    ${renderEntriesModule({
      id: 'ai-practical',
      heading: 'AI 工具实战教学（8 大高频应用场景）',
      sub: '每项专题入口均直连本站原创长篇深度教程，避免停留在概念口号。',
      items: AI_HUB_PRACTICAL_GUIDES,
      columns: 2,
    })}
    ${renderLatestTutorialsModule(aiAllArticles)}
    ${renderFaqModule()}`;

  return renderArticleLayout({
    tocTitle: '知识库目录',
    tocAriaLabel: 'AI工具导航目录',
    tocItems,
    headerHtml,
    bodyHtml,
  });
}
