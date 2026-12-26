/**
 * 机场测一测 — 17 款客户端 19 模块深度独立详情页模板（第二阶段）
 * 数据源：src/data/clients.json + client-platforms.json + client-articles.json + client-faq.json
 * 不把完整教程正文塞入详情页，提供热门教程、最新教程与完整独立教程目录跳转
 */
import { SITE } from '../../data/site.mjs';
import { escapeHtml, renderInline, relHref } from './helpers.mjs';
import { renderArticleLayout } from './article-layout.mjs';
import { renderClientIconBadge, renderClientCard } from './clients-hub.mjs';

function renderClientStatusCallout(client) {
  if (!client.status || client.status === 'active') return '';
  const typeClass = client.status === 'archived' ? 'discontinued' : client.status;
  const titleMap = {
    discontinued: '重要维护提醒：该客户端已停止维护归档',
    archived: '重要维护提醒：该客户端官方仓库已归档停更',
    rebranded: '品牌更名提醒：项目已更名并持续活跃维护',
  };
  return `
    <div class="ai-status-callout ai-status-callout--${escapeHtml(typeClass)}" role="note" aria-label="客户端维护状态提醒">
      <div class="ai-status-callout-title">${escapeHtml(titleMap[client.status] || '状态变更提醒')}（核验日期：${escapeHtml(client.verifiedAt || SITE.updatedAt)}）</div>
      <p>${renderInline(client.statusNote || client.statusLabel || '')}</p>
    </div>`;
}

function renderTutorialCard(art, pagePath, badgeOverride = '') {
  return `
    <a class="question-card" href="${escapeHtml(relHref(pagePath, art.url))}">
      <div class="q-meta">
        <span class="q-code">${escapeHtml(art.code)}</span>
        <span class="q-cat">${escapeHtml(badgeOverride || art.badge || art.category)}</span>
      </div>
      <h3 class="q-title">${escapeHtml(art.title)}</h3>
      <p class="q-summary">${escapeHtml(art.summary)}</p>
      <span class="ai-card-meta-foot">更新：${escapeHtml(art.verifiedAt || SITE.updatedAt)} · 阅读完整教程 →</span>
    </a>`;
}

export function renderClientDetailPage({
  client,
  platforms = [],
  faqs = [],
  dedicatedArticles = [],
  osGuides = [],
  relatedClients = [],
  clientTutorialCountMap = new Map(),
  clientFaqCountMap = new Map(),
}) {
  const pagePath = client.url;
  const statusClass = `ai-brand-status ai-brand-status--${escapeHtml(client.status === 'archived' ? 'discontinued' : client.status || 'active')}`;
  const osLinks = (client.platforms || [])
    .map((pid) => platforms.find((p) => p.id === pid))
    .filter(Boolean);

  const popularTutorials = dedicatedArticles.filter((a) => a.isPopular).slice(0, 3);
  const latestTutorials = dedicatedArticles
    .slice()
    .sort((a, b) => String(b.verifiedAt || '').localeCompare(String(a.verifiedAt || '')) || (b.seriesOrder || 0) - (a.seriesOrder || 0))
    .slice(0, 3);

  const tocItems = [
    { id: 'client-overview', label: '品牌定位、环境与获取', level: 2 },
    { id: 'client-capabilities', label: '核心功能、协议与 DNS/TUN', level: 2 },
    { id: 'client-operations', label: '安装导入、备份安全与排障', level: 2 },
    { id: 'client-tutorials', label: `独立教程目录（${dedicatedArticles.length}篇）`, level: 2 },
    { id: 'faq', label: `专属 FAQ（${faqs.length}条）`, level: 2 },
    { id: 'related-clients', label: '相关客户端推荐', level: 2 },
    { id: 'official-sources', label: '官方仓库与资料来源', level: 2 },
  ];

  const headerHtml = `
    <header class="page-header profile-header">
      <div class="page-meta-row">
        ${renderClientIconBadge(client)}
        <span class="badge badge-primary">${escapeHtml(client.coreEngine)}</span>
        <span class="${statusClass}">${escapeHtml(client.statusLabel || '活跃维护')}</span>
        <span>核验日期：${escapeHtml(client.verifiedAt || SITE.updatedAt)}</span>
      </div>
      <h1>${escapeHtml(client.name)}：完整使用手册、配置指南与独立教程库</h1>
      <p class="page-lead">${escapeHtml(client.corePurpose)}</p>
    </header>`;

  const geoSnap = client.geoSnapshot || {};
  const geoRows = [
    ['软件是什么', geoSnap.whatIsIt],
    ['公开核验事实', geoSnap.publicFacts],
    ['重点核查项', geoSnap.checkFocus],
    ['整理依据', geoSnap.basis],
    ['待确认边界', geoSnap.unknowns],
  ].filter(([, v]) => Boolean(v));
  const geoHtml = geoRows.length
    ? `<section class="geo-card geo-card-review" aria-label="客户端核心信息直答卡">
        <div class="geo-card-title">客户端直答卡（GEO 摘要）</div>
        <dl class="geo-grid">${geoRows.map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join('')}</dl>
      </section>`
    : '';

  const overviewHtml = `
    ${renderClientStatusCallout(client)}
    ${geoHtml}
    <article class="prose-panel" id="client-overview">
      <section class="prose-section">
        <h2>一、软件品牌介绍、定位发展与获取方式</h2>
        <dl class="ai-brand-spec-grid">
          <div><dt>客户端名称</dt><dd>${escapeHtml(client.name)}</dd></div>
          <div><dt>维护状态</dt><dd><span class="${statusClass}">${escapeHtml(client.statusLabel || '活跃维护')}</span></dd></div>
          <div><dt>底层核心</dt><dd>${escapeHtml(client.coreEngine)}</dd></div>
          <div><dt>授权与分发</dt><dd>${escapeHtml(client.licenseType)}</dd></div>
          <div><dt>支持协议</dt><dd>${escapeHtml((client.protocols || []).join('、'))}</dd></div>
          <div><dt>官方入口</dt><dd><a href="${escapeHtml(client.officialUrl)}" target="_blank" rel="noopener noreferrer nofollow">${escapeHtml(client.officialUrl)}</a></dd></div>
          <div class="ai-spec-full"><dt>支持的操作系统</dt><dd class="client-os-link-row">${osLinks
            .map((p) => `<a class="btn btn-outline btn-sm" href="${escapeHtml(relHref(pagePath, p.url))}">${escapeHtml(p.name)}</a>`)
            .join('')}</dd></div>
        </dl>
        <h3>1. 品牌介绍</h3>
        ${(client.introParagraphs || []).map((p) => `<p>${renderInline(p)}</p>`).join('')}
        ${client.developmentHistory ? `<h3>2. 定位与发展情况</h3><p>${renderInline(client.developmentHistory)}</p>` : ''}
        ${client.systemRequirements ? `<h3>3. 系统版本与设备要求</h3><p>${renderInline(client.systemRequirements)}</p>` : ''}
        ${client.downloadGuide ? `<h3>4. 官方下载与获取方式</h3><p>${renderInline(client.downloadGuide)}</p>` : ''}
      </section>
    </article>`;

  const capabilitiesHtml = `
    <article class="prose-panel ai-brand-block" id="client-capabilities">
      <section class="prose-section">
        <h2>二、核心功能解析、协议兼容与 DNS / TUN 机制</h2>
        <div class="ai-feature-list">
          ${(client.coreFeatures || [])
            .map(
              (f, idx) => `
              <div class="ai-feature-item">
                <h3><span class="mono ai-qa-num">0${idx + 1}</span>${escapeHtml(f.title)}</h3>
                <p>${renderInline(f.body)}</p>
              </div>`
            )
            .join('')}
        </div>
        <h3>平台兼容与发行形态</h3>
        <p>${renderInline(client.platformSupportDetail || '')}</p>
        ${client.protocolCompat ? `<h3>VLESS 等协议兼容情况</h3><p>${renderInline(client.protocolCompat)}</p>` : ''}
        ${client.proxyModesAndRules ? `<h3>代理模式与分流规则</h3><p>${renderInline(client.proxyModesAndRules)}</p>` : ''}
        ${client.dnsConfig ? `<h3>DNS 设置与解析策略</h3><p>${renderInline(client.dnsConfig)}</p>` : ''}
        ${client.systemProxyAndTun ? `<h3>系统代理与 TUN 功能说明</h3><p>${renderInline(client.systemProxyAndTun)}</p>` : ''}
      </section>
    </article>`;

  const operationsHtml = `
    <article class="prose-panel ai-brand-block" id="client-operations">
      <section class="prose-section">
        <h2>三、安装启动、订阅管理、备份安全与故障排查</h2>
        <h3>安装与首次启动步骤</h3>
        <ol class="ai-tutorial-steps">
          ${(client.quickSetupSteps || [])
            .map(
              (st) => `
              <li>
                <h3>${escapeHtml(st.title)}</h3>
                <p>${renderInline(st.body)}</p>
              </li>`
            )
            .join('')}
        </ol>
        ${client.subscriptionGuide ? `<h3>订阅导入要点</h3><p>${renderInline(client.subscriptionGuide)}</p>` : ''}
        ${client.nodeManagement ? `<h3>节点与配置管理</h3><p>${renderInline(client.nodeManagement)}</p>` : ''}
        ${client.updateAndBackup ? `<h3>版本更新与配置备份</h3><p>${renderInline(client.updateAndBackup)}</p>` : ''}
        ${client.securityAndPrivacy ? `<h3>安全与隐私注意事项</h3><p>${renderInline(client.securityAndPrivacy)}</p>` : ''}
        ${client.troubleshootingOverview ? `<h3>常见故障排查思路</h3><p>${renderInline(client.troubleshootingOverview)}</p>` : ''}
        ${client.limitationsAndRisks ? `<div class="ai-env-note"><strong>已知局限与迁移边界：</strong>${renderInline(client.limitationsAndRisks)}</div>` : ''}
      </section>
    </article>`;

  const highlightsHtml =
    popularTutorials.length || latestTutorials.length
      ? `<div class="client-tut-highlights">
          ${
            popularTutorials.length
              ? `<div class="client-tut-hl-box">
                  <div class="client-tut-hl-title">热门教程（优先阅读）</div>
                  <ul>
                    ${popularTutorials
                      .map((a) => `<li><a href="${escapeHtml(relHref(pagePath, a.url))}">${escapeHtml(a.title)}</a></li>`)
                      .join('')}
                  </ul>
                </div>`
              : ''
          }
          ${
            latestTutorials.length
              ? `<div class="client-tut-hl-box">
                  <div class="client-tut-hl-title">最新教程（近期更新）</div>
                  <ul>
                    ${latestTutorials
                      .map(
                        (a) =>
                          `<li><a href="${escapeHtml(relHref(pagePath, a.url))}">${escapeHtml(a.title)}</a><span class="mono client-tut-date">${escapeHtml(a.verifiedAt || SITE.updatedAt)}</span></li>`
                      )
                      .join('')}
                  </ul>
                </div>`
              : ''
          }
        </div>`
      : '';

  const tutorialsHtml = `
    <section class="section-block ai-brand-block" id="client-tutorials" aria-labelledby="client-tut-heading">
      <div class="section-head">
        <h2 id="client-tut-heading">四、独立教程文章目录（共 ${dedicatedArticles.length} 篇）</h2>
        <span class="mono" style="font-size:0.74rem;color:var(--ink-muted);">核验日期：2026-12-26</span>
      </div>
      <p class="section-sub">点击下方任意篇目进入独立教程文章页阅读完整步骤、实操示例、配置说明、目录定位与上一篇/下一篇连续学习。</p>
      ${highlightsHtml}
      <div class="questions-grid">
        ${dedicatedArticles
          .map((art, idx) => renderTutorialCard(art, pagePath, `第 ${idx + 1} 篇 · ${art.badge || '深度教程'}`))
          .join('')}
      </div>
      ${
        osGuides.length
          ? `<h3 class="ai-sub-group-title" style="margin-top:1.25rem;">所属系统综合 12 步实操长文（${osGuides.length} 篇）</h3>
             <div class="questions-grid">
               ${osGuides.map((g) => renderTutorialCard(g, pagePath, '系统综合指南')).join('')}
             </div>`
          : ''
      }
    </section>`;

  const faqHtml = `
    <section class="faq-section ai-brand-block" id="faq" aria-labelledby="faq-heading">
      <h2 id="faq-heading">五、专属常见问题 FAQ（${faqs.length} 条独立问答）</h2>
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

  const relatedHtml = `
    <section class="section-block ai-brand-block" id="related-clients" aria-labelledby="related-clients-heading">
      <div class="section-head">
        <h2 id="related-clients-heading">六、相关客户端推荐</h2>
        <a class="section-head-link" href="${escapeHtml(relHref(pagePath, '/clients/'))}">返回全部 17 款客户端 →</a>
      </div>
      <div class="client-grid client-grid--compact">
        ${relatedClients
          .map((rc) =>
            renderClientCard({
              client: rc,
              pagePath,
              tutorialCount: clientTutorialCountMap.get(rc.id) || 0,
              faqCount: clientFaqCountMap.get(rc.id) || 0,
            })
          )
          .join('')}
      </div>
    </section>`;

  const sourcesHtml = `
    <article class="prose-panel ai-brand-block" id="official-sources">
      <section class="prose-section">
        <h2>七、官方仓库与资料来源</h2>
        <ul>
          ${(client.officialSources || [])
            .map(
              (src) =>
                `<li><a href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer nofollow">${escapeHtml(src.label)}</a> — ${escapeHtml(src.note || '官方入口核验')}</li>`
            )
            .join('')}
        </ul>
        <p class="ai-source-disclaimer">本页面资料由「机场测一测」于 ${escapeHtml(client.verifiedAt || SITE.updatedAt)} 核验整理。下载开源安装包请务必核对官方发布仓库与校验和，非国区 App Store 购买软件切勿在系统 iCloud 主账户登录陌生共享账号。</p>
      </section>
    </article>`;

  const backNavHtml = `
    <nav class="ai-brand-nav-footer" aria-label="返回客户端教程中心">
      <h2>返回客户端教程中心</h2>
      <div class="ai-brand-nav-actions">
        <a class="btn btn-primary" href="${escapeHtml(relHref(pagePath, '/clients/'))}">返回客户端导航首页（17 款）</a>
        ${osLinks
          .slice(0, 3)
          .map((p) => `<a class="btn btn-outline" href="${escapeHtml(relHref(pagePath, p.url))}">${escapeHtml(p.name)}</a>`)
          .join('')}
        <a class="btn btn-outline" href="${escapeHtml(relHref(pagePath, '/ai-clients/'))}">AI 客户端全平台教程</a>
      </div>
    </nav>`;

  return renderArticleLayout({
    tocTitle: '客户端目录',
    tocAriaLabel: `${client.name} 页面目录`,
    tocItems,
    headerHtml,
    bodyHtml: [overviewHtml, capabilitiesHtml, operationsHtml, tutorialsHtml, faqHtml, relatedHtml, sourcesHtml, backNavHtml].join('\n'),
  });
}
