/**
 * 机场测一测 — AI 工具品牌独立详情页模板（9 大模块，复用全站统一 ArticleLayout）
 * 所有品牌数据来自 src/data/ai-tools.json，FAQ 来自 src/data/ai-faq.json，关联文章来自 src/data/ai-articles.json
 */
import { SITE } from '../../data/site.mjs';
import { escapeHtml, renderInline, relHref } from './helpers.mjs';
import { renderArticleLayout } from './article-layout.mjs';

function renderStatusBanner(tool) {
  if (!tool.status || tool.status === 'active') return '';
  const statusTitleMap = {
    discontinued: '重要状态提醒：该服务已永久停运归档',
    rebranded: '重要状态提醒：该品牌已并入并更名',
    eol: '重要安全提醒：该项目已停止维护（EOL）',
    restricted: '重要使用提醒：该平台当前存在核心功能限制',
  };
  const title = statusTitleMap[tool.status] || '状态变更提醒';
  return `
    <div class="ai-status-callout ai-status-callout--${escapeHtml(tool.status)}" role="note" aria-label="产品状态提醒">
      <div class="ai-status-callout-title">${escapeHtml(title)}（核验日期：${escapeHtml(tool.verifiedAt || SITE.updatedAt)}）</div>
      <p>${renderInline(tool.statusNote || tool.statusLabel || '')}</p>
    </div>`;
}

function renderGeoCard(snapshot = {}) {
  const rows = [
    ['工具是什么', snapshot.whatIsIt],
    ['公开核验事实', snapshot.publicFacts],
    ['重点核查项', snapshot.checkFocus],
    ['整理依据', snapshot.basis],
    ['待确认与边界', snapshot.unknowns],
  ].filter(([, v]) => Boolean(v));
  if (!rows.length) return '';
  return `
    <section class="geo-card geo-card-review" aria-label="核心信息直答卡">
      <div class="geo-card-title">核心信息直答卡（GEO 摘要）</div>
      <dl class="geo-grid">
        ${rows.map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join('')}
      </dl>
    </section>`;
}

export function renderAiBrandDetailPage({
  tool,
  category,
  faqs = [],
  brandArticles = [],
  categoryArticles = [],
  relatedTools = [],
}) {
  const pagePath = tool.url;
  const hasDedicatedArticles = brandArticles.length > 0;
  const hasRelatedArticles = categoryArticles.length > 0;

  const tocItems = [
    { id: 'brand-intro', label: '1. 品牌基本介绍', level: 2 },
    { id: 'core-analysis', label: '2. 核心功能深度解析', level: 2 },
    { id: 'detailed-tutorial', label: '3. 详细使用教程', level: 2 },
    { id: 'brand-articles', label: '4. 独立深度教学文章', level: 2 },
    { id: 'practical-case', label: '5. 实战案例', level: 2 },
    { id: 'faq', label: `6. 常见问题 FAQ（${faqs.length}条）`, level: 2 },
    { id: 'related-tools', label: '7. 相关 AI 工具推荐', level: 2 },
    { id: 'official-sources', label: '8. 官方资料与参考来源', level: 2 },
    { id: 'back-navigation', label: '9. 返回 AI 工具导航', level: 2 },
  ];

  const statusBadgeClass = `ai-brand-status ai-brand-status--${escapeHtml(tool.status || 'active')}`;
  const rawName = String(tool.name || '').trim();
  const rawEn = String(tool.englishName || '').trim();
  const showEn = rawEn && !rawName.toLowerCase().includes(rawEn.toLowerCase()) && !rawEn.toLowerCase().includes(rawName.replace(/（.*?）/g, '').trim().toLowerCase());
  const h1Display = showEn ? `${rawName}（${rawEn}）` : rawName;
  const headerHtml = `
    <header class="page-header profile-header">
      <div class="page-meta-row">
        <span class="badge badge-primary">${escapeHtml(category?.name || tool.categoryName)}</span>
        <span class="${statusBadgeClass}">${escapeHtml(tool.statusLabel || '正常运行')}</span>
        <span>核验日期：${escapeHtml(tool.verifiedAt || SITE.updatedAt)}</span>
      </div>
      <h1>${escapeHtml(h1Display)}：功能解析、使用教程与常见问题</h1>
      <p class="page-lead">${escapeHtml(tool.positioning || tool.shortSummary)}</p>
    </header>`;

  const module1Intro = `
    ${renderStatusBanner(tool)}
    ${renderGeoCard(tool.geoSnapshot)}
    <article class="prose-panel" id="brand-intro">
      <section class="prose-section">
        <h2>1. 品牌基本介绍</h2>
        <dl class="ai-brand-spec-grid">
          <div><dt>品牌名称</dt><dd>${escapeHtml(tool.name)}</dd></div>
          <div><dt>所属分类</dt><dd><a href="${escapeHtml(relHref(pagePath, category?.url || '/ai-tools/'))}">${escapeHtml(category?.name || tool.categoryName)}</a></dd></div>
          <div><dt>当前状态</dt><dd><span class="${statusBadgeClass}">${escapeHtml(tool.statusLabel || '正常运行')}</span></dd></div>
          <div><dt>官方网站</dt><dd><a href="${escapeHtml(tool.officialUrl)}" target="_blank" rel="noopener noreferrer nofollow">${escapeHtml(tool.officialUrl)}</a></dd></div>
          <div><dt>支持平台</dt><dd>${escapeHtml(Array.isArray(tool.platforms) ? tool.platforms.join('、') : (tool.platforms || '请以官方公告为准'))}</dd></div>
          <div><dt>核验日期</dt><dd>${escapeHtml(tool.verifiedAt || SITE.updatedAt)}</dd></div>
          <div class="ai-spec-full"><dt>产品定位</dt><dd>${escapeHtml(tool.positioning)}</dd></div>
          <div class="ai-spec-full"><dt>主要功能</dt><dd>${escapeHtml((tool.mainFeatures || []).join('；'))}</dd></div>
          <div class="ai-spec-full"><dt>适用人群</dt><dd>${escapeHtml(tool.audience)}</dd></div>
          <div class="ai-spec-full"><dt>主要使用场景</dt><dd>${escapeHtml(tool.scenarios)}</dd></div>
        </dl>
        ${(tool.introParagraphs || []).map((p) => `<p>${renderInline(p)}</p>`).join('')}
      </section>
    </article>`;

  const analysis = tool.coreAnalysis || {};
  const module2Analysis = `
    <article class="prose-panel ai-brand-block" id="core-analysis">
      <section class="prose-section">
        <h2>2. 核心功能深度解析</h2>
        ${
          Array.isArray(analysis.featuresDetail) && analysis.featuresDetail.length
            ? `<div class="ai-feature-list">
                ${analysis.featuresDetail
                  .map(
                    (f, idx) => `
                    <div class="ai-feature-item">
                      <h3><span class="mono ai-qa-num">0${idx + 1}</span>${escapeHtml(f.title)}</h3>
                      <p>${renderInline(f.body)}</p>
                    </div>`
                  )
                  .join('')}
              </div>`
            : ''
        }
        ${analysis.usageMethods ? `<h3>功能使用方法</h3><p>${renderInline(analysis.usageMethods)}</p>` : ''}
        ${analysis.realScenarios ? `<h3>实际应用场景</h3><p>${renderInline(analysis.realScenarios)}</p>` : ''}
        ${analysis.limitations ? `<h3>功能限制与边界</h3><p>${renderInline(analysis.limitations)}</p>` : ''}
        ${analysis.peerDifferences ? `<h3>与同类工具的区别</h3><p>${renderInline(analysis.peerDifferences)}</p>` : ''}
        ${analysis.suitableUsers ? `<h3>适合哪些用户</h3><p>${renderInline(analysis.suitableUsers)}</p>` : ''}
      </section>
    </article>`;

  const tutorial = tool.detailedTutorial || {};
  const module3Tutorial = `
    <article class="prose-panel ai-brand-block" id="detailed-tutorial">
      <section class="prose-section">
        <h2>3. 详细使用教程</h2>
        ${tutorial.intro ? `<p>${renderInline(tutorial.intro)}</p>` : ''}
        ${
          Array.isArray(tutorial.steps) && tutorial.steps.length
            ? `<ol class="ai-tutorial-steps">
                ${tutorial.steps
                  .map(
                    (st) => `
                    <li>
                      <h3>${escapeHtml(st.title)}</h3>
                      <p>${renderInline(st.body)}</p>
                    </li>`
                  )
                  .join('')}
              </ol>`
            : ''
        }
        ${
          tutorial.networkAndEnvTips
            ? `<div class="ai-env-note"><strong>环境与网络核查要点：</strong>${renderInline(tutorial.networkAndEnvTips)}</div>`
            : ''
        }
      </section>
    </article>`;

  const renderArticleCardList = (items, labelText) => `
    <div class="questions-grid ai-brand-article-grid">
      ${items
        .map(
          (art) => `
          <a class="question-card" href="${escapeHtml(relHref(pagePath, art.url))}">
            <div class="q-meta">
              <span class="q-code">${escapeHtml(art.code)}</span>
              <span class="q-cat">${escapeHtml(labelText || art.badge || art.category)}</span>
            </div>
            <h3 class="q-title">${escapeHtml(art.title)}</h3>
            <p class="q-summary">${escapeHtml(art.summary)}</p>
            <span class="ai-card-meta-foot">更新：${escapeHtml(art.verifiedAt || SITE.updatedAt)} · 阅读完整教程 →</span>
          </a>`
        )
        .join('')}
    </div>`;

  const module4Articles = `
    <section class="section-block ai-brand-block" id="brand-articles" aria-labelledby="brand-articles-heading">
      <div class="section-head">
        <h2 id="brand-articles-heading">4. 独立深度教学文章列表</h2>
        <span class="mono" style="font-size:0.74rem;color:var(--ink-muted);">
          ${hasDedicatedArticles ? `专属 ${brandArticles.length} 篇` : ''}${hasDedicatedArticles && hasRelatedArticles ? ' · ' : ''}${hasRelatedArticles ? `同分类关联 ${categoryArticles.length} 篇` : ''}
        </span>
      </div>
      ${
        hasDedicatedArticles
          ? `<h3 class="ai-sub-group-title">${escapeHtml(tool.name)} 专属深度教程（共 ${brandArticles.length} 篇）</h3>
             ${renderArticleCardList(brandArticles, '专属教程')}`
          : ''
      }
      ${
        hasRelatedArticles
          ? `<h3 class="ai-sub-group-title">${hasDedicatedArticles ? '同分类延伸阅读教程' : `同分类关联深度教程（${escapeHtml(category?.name || tool.categoryName)}）`}</h3>
             ${renderArticleCardList(categoryArticles, '分类关联')}`
          : ''
      }
      ${
        !hasDedicatedArticles && !hasRelatedArticles
          ? `<p class="section-sub">暂未挂载独立长文，可先参阅本页上方详细使用教程，或返回 <a href="${escapeHtml(relHref(pagePath, '/ai-guides/'))}">AI 工具深度教程中心</a>。</p>`
          : ''
      }
    </section>`;

  const pCase = tool.practicalCase || {};
  const module5Case = `
    <article class="prose-panel ai-brand-block ai-brand-case" id="practical-case">
      <section class="prose-section">
        <h2>5. 实战案例：${escapeHtml(pCase.title || `${tool.name} 典型任务流程`)}</h2>
        ${pCase.background ? `<p><strong>任务背景：</strong>${renderInline(pCase.background)}</p>` : ''}
        ${
          Array.isArray(pCase.steps) && pCase.steps.length
            ? `<h3>执行步骤</h3>
               <ol>${pCase.steps.map((s) => `<li>${renderInline(s)}</li>`).join('')}</ol>`
            : ''
        }
        ${pCase.verification ? `<p><strong>结果验收：</strong>${renderInline(pCase.verification)}</p>` : ''}
        ${pCase.pitfallsAvoided ? `<p><strong>规避的常见误区：</strong>${renderInline(pCase.pitfallsAvoided)}</p>` : ''}
      </section>
    </article>`;

  const module6Faq = `
    <section class="faq-section ai-brand-block" id="faq" aria-labelledby="faq-heading">
      <h2 id="faq-heading">6. 常见问题 FAQ（${faqs.length} 条独立问答）</h2>
      ${faqs
        .map(
          (item, i) => `
          <details class="faq-item"${i === 0 ? ' open' : ''}>
            <summary>${escapeHtml(item.q)}</summary>
            <p class="faq-answer">${renderInline(item.a)}</p>
          </details>`
        )
        .join('')}
    </section>`;

  const module7Related = `
    <section class="section-block ai-brand-block" id="related-tools" aria-labelledby="related-tools-heading">
      <div class="section-head">
        <h2 id="related-tools-heading">7. 相关 AI 工具推荐</h2>
        <a class="section-head-link" href="${escapeHtml(relHref(pagePath, category?.url || '/ai-tools/'))}">浏览 ${escapeHtml(category?.name || tool.categoryName)} 全部品牌 →</a>
      </div>
      <div class="ai-brand-grid ai-brand-grid--compact">
        ${relatedTools
          .map(
            (rel) => `
            <a class="ai-brand-card" href="${escapeHtml(relHref(pagePath, rel.url))}">
              <div class="ai-brand-card-top">
                <span class="ai-brand-name">${escapeHtml(rel.name)}</span>
                <span class="ai-brand-status ai-brand-status--${escapeHtml(rel.status || 'active')}">${escapeHtml(rel.statusLabel || '正常运行')}</span>
              </div>
              <div class="ai-brand-card-cat">${escapeHtml(rel.categoryName)}</div>
              <p class="ai-brand-card-desc">${escapeHtml(rel.shortSummary)}</p>
              <span class="ai-brand-card-link">查看独立档案 →</span>
            </a>`
          )
          .join('')}
      </div>
    </section>`;

  const sources = Array.isArray(tool.officialSources) ? tool.officialSources : [];
  const module8Sources = `
    <article class="prose-panel ai-brand-block" id="official-sources">
      <section class="prose-section">
        <h2>8. 官方资料与参考来源</h2>
        <ul>
          ${sources
            .map(
              (src) =>
                `<li><a href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer nofollow">${escapeHtml(src.label)}</a> — ${escapeHtml(src.note || '核验参考')}</li>`
            )
            .join('')}
        </ul>
        <p class="ai-source-disclaimer">本页面资料由「机场测一测」于 ${escapeHtml(tool.verifiedAt || SITE.updatedAt)} 依据公开官方信息与技术文档整理核验，不构成任何商业背书或收费代理建议。具体订阅价格、模型配额与支持地区政策请以官方站点实时公告为准。</p>
      </section>
    </article>`;

  const module9Nav = `
    <nav class="ai-brand-nav-footer" id="back-navigation" aria-label="返回 AI 工具导航">
      <h2>9. 返回 AI 工具导航</h2>
      <div class="ai-brand-nav-actions">
        <a class="btn btn-primary" href="${escapeHtml(relHref(pagePath, '/ai-tools/'))}">返回 AI 工具导航首页（76 品牌）</a>
        <a class="btn btn-outline" href="${escapeHtml(relHref(pagePath, category?.url || '/ai-tools/'))}">返回「${escapeHtml(category?.name || tool.categoryName)}」分类页</a>
        <a class="btn btn-outline" href="${escapeHtml(relHref(pagePath, '/ai-clients/'))}">AI 客户端全平台教程</a>
        <a class="btn btn-outline" href="${escapeHtml(relHref(pagePath, '/ai-faq/'))}">AI 常见问题知识库</a>
      </div>
    </nav>`;

  const bodyHtml = [
    module1Intro,
    module2Analysis,
    module3Tutorial,
    module4Articles,
    module5Case,
    module6Faq,
    module7Related,
    module8Sources,
    module9Nav,
  ].join('\n');

  return renderArticleLayout({
    tocTitle: '品牌档案目录',
    tocAriaLabel: `${tool.name} 页面目录`,
    tocItems,
    headerHtml,
    bodyHtml,
  });
}
