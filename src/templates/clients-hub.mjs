/**
 * 机场测一测 — 客户端教程中心导航首页模板（6 大操作系统分类 + 17 款核验客户端卡片网格 + 实时检索）
 * 复用全站统一 ArticleLayout，保留原选型对照表、现代内核说明、订阅安全与 6 篇平台实操长文入口
 */
import { SITE } from '../../data/site.mjs';
import { escapeHtml, renderInline, relHref } from './helpers.mjs';
import { renderArticleLayout } from './article-layout.mjs';

export function renderClientIconBadge(client) {
  const tone = client.iconTone || 'slate';
  return `<span class="client-icon-badge client-icon-badge--${escapeHtml(tone)}" aria-hidden="true">${escapeHtml(client.monogram || client.name.slice(0, 2).toUpperCase())}</span>`;
}

export function renderClientCard({
  client,
  pagePath,
  tutorialCount = 0,
  faqCount = 0,
  showSearchBlob = false,
  platformId = '',
}) {
  const statusClass = `ai-brand-status ai-brand-status--${escapeHtml(client.status === 'archived' ? 'discontinued' : client.status || 'active')}`;
  const osTags = (client.platformLabels || []).slice(0, 4);
  const searchBlob = showSearchBlob
    ? `${client.name} ${client.id} ${client.coreEngine || ''} ${(client.platformLabels || []).join(' ')} ${(client.protocols || []).join(' ')} ${client.corePurpose || ''} ${client.shortSummary || ''} ${client.statusLabel || ''}`.toLowerCase()
    : '';
  const tutorialLabel = tutorialCount > 0 ? `${tutorialCount} 篇独立教程` : '含独立档案';

  return `
    <a class="client-card" href="${escapeHtml(relHref(pagePath, client.url))}"${
      showSearchBlob ? ` data-client-card data-client-text="${escapeHtml(searchBlob)}" data-client-os="${escapeHtml(platformId)}"` : ''
    }>
      <div class="client-card-head">
        <div class="client-card-identity">
          ${renderClientIconBadge(client)}
          <div class="client-card-title-wrap">
            <span class="client-card-name">${escapeHtml(client.name)}</span>
            <span class="client-card-engine">${escapeHtml(client.coreEngine || '')}</span>
          </div>
        </div>
        <span class="${statusClass}">${escapeHtml(client.statusLabel || '活跃维护')}</span>
      </div>
      <div class="client-os-tags" aria-label="适用系统">
        ${osTags.map((lbl) => `<span class="client-os-tag">${escapeHtml(lbl)}</span>`).join('')}
      </div>
      <p class="client-purpose"><strong>核心用途：</strong>${escapeHtml(client.corePurpose)}</p>
      <p class="client-card-desc">${escapeHtml(client.shortSummary)}</p>
      <div class="client-card-meta">
        <span>${tutorialLabel}</span>
        <span>${faqCount} 条 FAQ</span>
      </div>
      <span class="client-card-cta">进入客户端详情 →</span>
    </a>`;
}

export function renderClientsHubPage({
  page,
  platforms = [],
  clients = [],
  clientTutorialCountMap = new Map(),
  clientFaqCountMap = new Map(),
  hubArticles = [],
}) {
  const pagePath = page.path;
  const clientById = new Map(clients.map((c) => [c.id, c]));

  const tocItems = [
    { id: 'client-directory', label: `六大系统 · ${clients.length} 款客户端`, level: 2 },
    ...platforms.map((p) => ({ id: `os-${p.id}`, label: `${p.index} ${p.name}（${p.clientIds.length}）`, level: 3 })),
    ...(hubArticles.length ? [{ id: 'hub-articles', label: `六端实操长文（${hubArticles.length}篇）`, level: 2 }] : []),
    ...page.sections.map((s) => ({ id: s.id, label: s.heading, level: 2 })),
    ...(page.faq?.length ? [{ id: 'faq', label: '常见问题解答', level: 2 }] : []),
  ];

  const headerHtml = `
    <header class="page-header profile-header">
      <div class="page-meta-row">
        <span class="badge badge-primary">六大系统 · ${clients.length} 款核验档案</span>
        <span>CLIENT KNOWLEDGE BASE</span>
        <span>核验日期：2026-12-26</span>
      </div>
      <h1>客户端教程中心：六大操作系统客户端导航、状态核验与配置指南</h1>
      <p class="page-lead">进入本中心即可按 Windows、macOS、Linux、Android、iOS 与 iPadOS 直接找到具体客户端入口。每款软件均建有独立详情页、兼容说明与 5 条专属 FAQ，并如实标注已停更/归档或更名状态（如 Mihomo Party → Clash Party、NekoBox 2026-11-21 归档、NekoRay 已停更）。</p>
    </header>`;

  const geoCard = `
    <section class="geo-card geo-card-review" aria-label="客户端导航直答卡">
      <div class="geo-card-title">客户端知识库直答卡（GEO 摘要）</div>
      <dl class="geo-grid">
        <div><dt>覆盖系统</dt><dd>Windows、macOS、Linux、Android、iOS、iPadOS 六大操作系统独立分类与跳转页。</dd></div>
        <div><dt>收录规模</dt><dd>17 款去重后的独立客户端档案页（跨平台软件在对应系统下复用同一规范 URL）、${Array.from(clientFaqCountMap.values()).reduce((a, b) => a + b, 0)} 条独立 FAQ 及 ${hubArticles.length} 篇已上线 12 步长文。</dd></div>
        <div><dt>维护状态核验</dt><dd>截至 2026-12-26，已明确标注 NekoRay 停止维护、NekoBoxForAndroid 于 2026-11-21 归档只读、Mihomo Party 更名 Clash Party。</dd></div>
        <div><dt>数量披露原则</dt><dd>卡片显示的教程数严格取自 src/data/client-articles.json 中实际存在的长文关联，不虚构任何未撰写篇目。</dd></div>
      </dl>
    </section>`;

  const jumpBar = `
    <nav class="client-platform-jumps" aria-label="按操作系统快速定位">
      ${platforms
        .map(
          (p) =>
            `<a class="client-jump-chip" href="#os-${escapeHtml(p.id)}"><span class="mono">${escapeHtml(p.index)}</span><span>${escapeHtml(p.name.replace('客户端', ''))}</span><span class="client-jump-cnt">${p.clientIds.length}</span></a>`
        )
        .join('')}
    </nav>`;

  const directoryHtml = `
    <section class="section-block ai-brand-block" id="client-directory" aria-labelledby="client-dir-heading">
      <div class="section-head">
        <h2 id="client-dir-heading">六大操作系统客户端导航（共 ${clients.length} 款独立档案）</h2>
        <span class="mono" style="font-size:0.74rem;color:var(--ink-muted);">核验日期：2026-12-26</span>
      </div>
      <p class="section-sub">点击任意客户端卡片进入对应独立详情页，查看底层内核、协议支持、平台安装要点、关联平台教程与 5 条专属 FAQ；支持按名称、系统、核心或协议即时检索。</p>
      ${jumpBar}
      <div class="filter-bar ai-brand-search-bar" data-client-search="clients-hub" aria-label="检索客户端">
        <label class="filter-field filter-search">
          <span class="sr-only">搜索客户端</span>
          <input type="search" data-client-query placeholder="搜索 Clash Verge Rev、v2rayN、sing-box、Shadowrocket、mihomo、NekoBox…" autocomplete="off">
        </label>
        <button type="button" class="filter-reset-btn" data-client-reset>清空</button>
        <span class="filter-count" data-client-count>共 ${clients.length} 款独立客户端</span>
      </div>
      <p class="filter-empty" data-client-empty hidden>未找到匹配的客户端，请尝试更换关键词或点击清空。</p>

      <div class="client-platform-sections" data-client-list="clients-hub">
        ${platforms
          .map((plat) => {
            const platClients = plat.clientIds.map((id) => clientById.get(id)).filter(Boolean);
            return `
            <article class="client-platform-section" id="os-${escapeHtml(plat.id)}" data-client-section>
              <div class="client-platform-head">
                <div>
                  <div class="ai-cat-title-row">
                    <span class="ai-cat-num">${escapeHtml(plat.index)}</span>
                    <h3>${escapeHtml(plat.name)}</h3>
                  </div>
                  <p class="client-platform-sub">${escapeHtml(plat.summary)}</p>
                </div>
                <div class="client-platform-head-right">
                  <span class="badge">${escapeHtml(plat.shortTag)}</span>
                  <a class="btn btn-outline btn-sm" href="${escapeHtml(relHref(pagePath, plat.url))}">进入系统专题 →</a>
                </div>
              </div>
              <div class="client-platform-meta"><strong>接管机制：</strong>${escapeHtml(plat.takeoverMechanism)}</div>
              <div class="client-grid" aria-label="${escapeHtml(plat.name)} 列表">
                ${platClients
                  .map((c) =>
                    renderClientCard({
                      client: c,
                      pagePath,
                      tutorialCount: clientTutorialCountMap.get(c.id) || 0,
                      faqCount: clientFaqCountMap.get(c.id) || 0,
                      showSearchBlob: true,
                      platformId: plat.id,
                    })
                  )
                  .join('')}
              </div>
            </article>`;
          })
          .join('')}
      </div>
    </section>`;

  const hubArticlesHtml = hubArticles.length
    ? `<section class="section-block ai-brand-block" id="hub-articles" aria-labelledby="hub-articles-heading">
        <div class="section-head">
          <h2 id="hub-articles-heading">六端完整 12 步实操长文（共 ${hubArticles.length} 篇）</h2>
          <span class="mono" style="font-size:0.74rem;color:var(--ink-muted);">更新：${SITE.updatedAt}</span>
        </div>
        <div class="questions-grid">
          ${hubArticles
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
        </div>
      </section>`
    : '';

  const proseSectionsHtml = page.sections
    .map((sec) => {
      const paragraphs = (sec.paragraphs || []).map((p) => `<p>${renderInline(p)}</p>`).join('');
      const list = sec.list ? `<ul>${sec.list.map((li) => `<li>${renderInline(li)}</li>`).join('')}</ul>` : '';
      const table = sec.table
        ? `<div class="table-wrap"><table class="data-table"><thead><tr>${sec.table.headers
            .map((h) => `<th>${escapeHtml(h)}</th>`)
            .join('')}</tr></thead><tbody>${sec.table.rows
            .map((r) => `<tr>${r.map((cell) => `<td>${renderInline(cell)}</td>`).join('')}</tr>`)
            .join('')}</tbody></table></div>`
        : '';
      return `<section class="prose-section" id="${escapeHtml(sec.id)}"><h2>${escapeHtml(sec.heading)}</h2>${paragraphs}${list}${table}</section>`;
    })
    .join('');

  const faqHtml = (page.faq || []).length
    ? `<section class="faq-section ai-brand-block" id="faq" aria-labelledby="faq-heading">
        <h2 id="faq-heading">客户端中心常见问题解答</h2>
        ${page.faq
          .map(
            (item, i) => `
            <details class="faq-item"${i === 0 ? ' open' : ''}>
              <summary>${escapeHtml(item.q)}</summary>
              <p class="faq-answer">${renderInline(item.a)}</p>
            </details>`
          )
          .join('')}
      </section>`
    : '';

  return renderArticleLayout({
    tocTitle: '客户端目录',
    tocAriaLabel: '客户端教程中心目录',
    tocItems,
    headerHtml,
    bodyHtml: `${geoCard}${directoryHtml}${hubArticlesHtml}<article class="prose-panel ai-brand-block">${proseSectionsHtml}</article>${faqHtml}`,
  });
}
