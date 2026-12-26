/**
 * 机场测一测 — 11 大 AI 工具分类页模板（CollectionPage 结构化数据，按 brandIds 拉取品牌卡片）
 */
import { SITE } from '../../data/site.mjs';
import { escapeHtml, renderInline, relHref } from './helpers.mjs';
import { renderArticleLayout } from './article-layout.mjs';

export function renderAiCategoryHubPage({
  category,
  allCategories = [],
  brands = [],
  categoryArticles = [],
  brandArticleCountMap = new Map(),
  brandFaqCountMap = new Map(),
}) {
  const pagePath = category.url;
  const tocItems = [
    { id: 'cat-brands', label: `本分类品牌入口（${brands.length}款）`, level: 2 },
    { id: 'cat-overview', label: '分类定位与能力解析', level: 2 },
    { id: 'cat-articles', label: `深度教程与指南（${categoryArticles.length}篇）`, level: 2 },
    { id: 'cat-other', label: '切换其他 10 大分类', level: 2 },
  ];

  const headerHtml = `
    <header class="page-header profile-header">
      <div class="page-meta-row">
        <span class="badge badge-primary">分类 ${escapeHtml(category.index)} / 11</span>
        <span>${escapeHtml(category.shortTag)}</span>
        <span>共收录 ${brands.length} 个独立品牌档案</span>
        <span>核验日期：${escapeHtml(category.verifiedAt || SITE.updatedAt)}</span>
      </div>
      <h1>${escapeHtml(category.name)}：${brands.length} 款品牌独立档案、功能对比与教程</h1>
      <p class="page-lead">${escapeHtml(category.summary)}</p>
    </header>`;

  const brandsGridHtml = `
    <section class="section-block ai-brand-block" id="cat-brands" aria-labelledby="cat-brands-heading">
      <div class="section-head">
        <h2 id="cat-brands-heading">${escapeHtml(category.name)} 品牌入口（点击查看独立详情与 FAQ）</h2>
        <span class="mono" style="font-size:0.74rem;color:var(--ink-muted);">共 ${brands.length} 款</span>
      </div>
      <div class="ai-brand-grid">
        ${brands
          .map((brand) => {
            const artCount = brandArticleCountMap.get(brand.id) || 0;
            const faqCount = brandFaqCountMap.get(brand.id) || 0;
            return `
            <a class="ai-brand-card" href="${escapeHtml(relHref(pagePath, brand.url))}">
              <div class="ai-brand-card-top">
                <span class="ai-brand-name">${escapeHtml(brand.name)}</span>
                <span class="ai-brand-status ai-brand-status--${escapeHtml(brand.status || 'active')}">${escapeHtml(brand.statusLabel || '正常运行')}</span>
              </div>
              <div class="ai-brand-card-cat">${escapeHtml(brand.categoryName)}</div>
              <p class="ai-brand-card-desc">${escapeHtml(brand.shortSummary)}</p>
              <div class="ai-brand-card-meta">
                <span>${artCount > 0 ? `专属 ${artCount} 篇教程` : '含完整页内教程'}</span>
                <span>${faqCount} 条 FAQ</span>
              </div>
              <span class="ai-brand-card-link">进入品牌详情 →</span>
            </a>`;
          })
          .join('')}
      </div>
    </section>`;

  const overviewHtml = `
    <article class="prose-panel ai-brand-block" id="cat-overview">
      <section class="prose-section">
        <h2>分类定位与选型要点</h2>
        ${(category.overview || []).map((p) => `<p>${renderInline(p)}</p>`).join('')}
        <dl class="ai-cat-specs">
          <div><dt>适用人群</dt><dd>${renderInline(category.audience)}</dd></div>
          <div><dt>核心功能</dt><dd>${renderInline(category.coreFeatures)}</dd></div>
          <div><dt>典型使用场景</dt><dd>${renderInline(category.scenarios)}</dd></div>
          <div><dt>工具之间的差异</dt><dd>${renderInline(category.differences)}</dd></div>
          <div class="ai-cat-spec-full"><dt>使用注意事项</dt><dd>${renderInline(category.precautions)}</dd></div>
        </dl>
      </section>
    </article>`;

  const articlesHtml = `
    <section class="section-block ai-brand-block" id="cat-articles" aria-labelledby="cat-articles-heading">
      <div class="section-head">
        <h2 id="cat-articles-heading">本分类关联深度教学文章（${categoryArticles.length} 篇）</h2>
        <a class="section-head-link" href="${escapeHtml(relHref(pagePath, '/ai-guides/'))}">全部 AI 教程 →</a>
      </div>
      ${
        categoryArticles.length
          ? `<div class="questions-grid">
              ${categoryArticles
                .map(
                  (art) => `
                  <a class="question-card" href="${escapeHtml(relHref(pagePath, art.url))}">
                    <div class="q-meta">
                      <span class="q-code">${escapeHtml(art.code)}</span>
                      <span class="q-cat">${escapeHtml(art.badge || art.category)}</span>
                    </div>
                    <h3 class="q-title">${escapeHtml(art.title)}</h3>
                    <p class="q-summary">${escapeHtml(art.summary)}</p>
                  </a>`
                )
                .join('')}
            </div>`
          : `<p class="section-sub">请点击上方品牌卡片阅读各品牌详尽的页内教程与实战案例。</p>`
      }
    </section>`;

  const otherCatsHtml = `
    <section class="section-block ai-brand-block" id="cat-other" aria-labelledby="cat-other-heading">
      <div class="section-head">
        <h2 id="cat-other-heading">切换其他 AI 工具分类</h2>
        <a class="section-head-link" href="${escapeHtml(relHref(pagePath, '/ai-tools/'))}">返回 AI 工具导航首页 →</a>
      </div>
      <div class="ai-entry-grid ai-entry-grid--2">
        ${allCategories
          .filter((c) => c.id !== category.id)
          .map(
            (c) => `
            <a class="ai-entry-item" href="${escapeHtml(relHref(pagePath, c.url))}">
              <div class="ai-entry-top">
                <span class="ai-entry-title">${escapeHtml(c.index)} · ${escapeHtml(c.name)}</span>
                <span class="ai-entry-tag">${c.brandIds.length} 款品牌</span>
              </div>
              <p class="ai-entry-desc">${escapeHtml(c.summary)}</p>
            </a>`
          )
          .join('')}
      </div>
    </section>`;

  return renderArticleLayout({
    tocTitle: '分类目录',
    tocAriaLabel: `${category.name} 分类页目录`,
    tocItems,
    headerHtml,
    bodyHtml: `${brandsGridHtml}${overviewHtml}${articlesHtml}${otherCatsHtml}`,
  });
}
