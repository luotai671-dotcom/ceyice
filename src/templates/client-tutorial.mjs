/**
 * 机场测一测 — 客户端独立深度教程文章模板（第二阶段）
 * 路由：/clients/<clientId>/<slug>/
 * 具备：完整正文、真实 H2/H3 目录、面包屑、上一篇/下一篇、相关教程、返回客户端详情页
 */
import { SITE } from '../../data/site.mjs';
import { escapeHtml, renderInline, relHref } from './helpers.mjs';
import { renderArticleLayout, extractTocItems } from './article-layout.mjs';

function renderRichSections(sections = []) {
  return sections
    .map((sec) => {
      const paras = (sec.paragraphs || []).map((p) => `<p>${renderInline(p)}</p>`).join('');
      const list = sec.list ? `<ul>${sec.list.map((li) => `<li>${renderInline(li)}</li>`).join('')}</ul>` : '';
      const ordered = sec.ordered ? `<ol>${sec.ordered.map((li) => `<li>${renderInline(li)}</li>`).join('')}</ol>` : '';
      const code = sec.codeBlock
        ? `<pre class="code-block"><code>${escapeHtml(sec.codeBlock)}</code></pre>`
        : '';
      const table = sec.table
        ? `<div class="table-wrap"><table class="data-table"><thead><tr>${sec.table.headers
            .map((h) => `<th>${escapeHtml(h)}</th>`)
            .join('')}</tr></thead><tbody>${sec.table.rows
            .map((r) => `<tr>${r.map((cell) => `<td>${renderInline(cell)}</td>`).join('')}</tr>`)
            .join('')}</tbody></table></div>`
        : '';
      const subs = (sec.subsections || [])
        .map(
          (sub) => `
          <div class="prose-sub" id="${escapeHtml(sub.id)}">
            <h3>${escapeHtml(sub.heading)}</h3>
            ${(sub.paragraphs || []).map((p) => `<p>${renderInline(p)}</p>`).join('')}
            ${sub.list ? `<ul>${sub.list.map((li) => `<li>${renderInline(li)}</li>`).join('')}</ul>` : ''}
            ${sub.codeBlock ? `<pre class="code-block"><code>${escapeHtml(sub.codeBlock)}</code></pre>` : ''}
          </div>`
        )
        .join('');
      return `
        <section class="prose-section" id="${escapeHtml(sec.id)}">
          <h2>${escapeHtml(sec.heading)}</h2>
          ${paras}${list}${ordered}${code}${table}${subs}
        </section>`;
    })
    .join('');
}

export function renderClientTutorialPage({
  article,
  client,
  totalInSeries = 1,
  prevArticle = null,
  nextArticle = null,
  platforms = [],
}) {
  const pagePath = article.url;
  const tocItems = extractTocItems(
    article.sections,
    article.faq?.length ? [{ id: 'faq', label: '常见问题解答', level: 2 }] : []
  );
  const osLinks = (client?.platforms || [])
    .map((pid) => platforms.find((p) => p.id === pid))
    .filter(Boolean);

  const statusBanner =
    client && client.status && client.status !== 'active'
      ? `<div class="ai-status-callout ai-status-callout--${escapeHtml(client.status === 'archived' ? 'discontinued' : client.status)}" role="note">
          <div class="ai-status-callout-title">维护状态提醒：${escapeHtml(client.statusLabel)}（核验日期：${escapeHtml(client.verifiedAt || SITE.updatedAt)}）</div>
          <p>${renderInline(client.statusNote || '')}</p>
        </div>`
      : '';

  const geoSnap = article.geoSnapshot || {};
  const geoRows = [
    ['核心目标', geoSnap.whatIsIt],
    ['适用前提', geoSnap.publicFacts],
    ['核查重点', geoSnap.checkFocus],
    ['整理依据', geoSnap.basis],
    ['限制边界', geoSnap.unknowns],
  ].filter(([, v]) => Boolean(v));
  const geoHtml = geoRows.length
    ? `<section class="geo-card geo-card-review" aria-label="本篇教程直答卡">
        <div class="geo-card-title">教程直答卡（GEO 摘要）</div>
        <dl class="geo-grid">${geoRows.map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join('')}</dl>
      </section>`
    : '';

  const headerHtml = `
    <header class="page-header profile-header">
      <div class="page-meta-row">
        <span class="badge badge-primary">${escapeHtml(client?.name || article.category)}</span>
        <span class="mono">${escapeHtml(article.code)}</span>
        <span>系列第 ${article.seriesOrder || 1} / ${totalInSeries} 篇</span>
        <span>核验日期：${escapeHtml(article.verifiedAt || SITE.updatedAt)}</span>
      </div>
      <h1>${escapeHtml(article.title)}</h1>
      <p class="page-lead">${escapeHtml(article.summary)}</p>
    </header>`;

  const faqHtml = (article.faq || []).length
    ? `<section class="faq-section ai-brand-block" id="faq" aria-labelledby="faq-heading">
        <h2 id="faq-heading">本篇常见问题解答（FAQ）</h2>
        ${article.faq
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

  const prevNextHtml =
    prevArticle || nextArticle
      ? `<nav class="article-prev-next" aria-label="同系列教程翻页">
          ${
            prevArticle
              ? `<a class="prev-next-card is-prev" href="${escapeHtml(relHref(pagePath, prevArticle.url))}">
                  <span class="prev-next-label">← 上一篇</span>
                  <span class="prev-next-title">${escapeHtml(prevArticle.title)}</span>
                </a>`
              : `<div class="prev-next-card is-empty"><span class="prev-next-label">← 上一篇</span><span class="prev-next-title">已是本系列第 1 篇</span></div>`
          }
          ${
            nextArticle
              ? `<a class="prev-next-card is-next" href="${escapeHtml(relHref(pagePath, nextArticle.url))}">
                  <span class="prev-next-label">下一篇 →</span>
                  <span class="prev-next-title">${escapeHtml(nextArticle.title)}</span>
                </a>`
              : `<div class="prev-next-card is-empty is-next"><span class="prev-next-label">下一篇 →</span><span class="prev-next-title">已是本系列最后 1 篇</span></div>`
          }
        </nav>`
      : '';

  const relatedHtml = (article.relatedLinks || []).length
    ? `<section class="related-box ai-brand-block" aria-label="相关教程推荐">
        <h3>相关教程与延伸阅读</h3>
        <div class="related-links">
          ${article.relatedLinks
            .map((lnk) => `<a class="related-chip" href="${escapeHtml(relHref(pagePath, lnk.path))}">${escapeHtml(lnk.label)}</a>`)
            .join('')}
        </div>
      </section>`
    : '';

  const backHtml = `
    <nav class="ai-brand-nav-footer" aria-label="返回客户端详情页">
      <div class="ai-brand-nav-actions">
        ${
          client
            ? `<a class="btn btn-primary" href="${escapeHtml(relHref(pagePath, client.url))}">← 返回 ${escapeHtml(client.name)} 详情页（全部 ${totalInSeries} 篇）</a>`
            : ''
        }
        <a class="btn btn-outline" href="${escapeHtml(relHref(pagePath, '/clients/'))}">客户端教程中心</a>
        ${osLinks
          .slice(0, 2)
          .map((p) => `<a class="btn btn-outline" href="${escapeHtml(relHref(pagePath, p.url))}">${escapeHtml(p.name)}</a>`)
          .join('')}
      </div>
    </nav>`;

  return renderArticleLayout({
    tocTitle: '教程目录',
    tocAriaLabel: `${article.title} 目录`,
    tocItems,
    headerHtml,
    bodyHtml: `${statusBanner}${geoHtml}<article class="prose-panel">${renderRichSections(article.sections)}</article>${faqHtml}${prevNextHtml}${relatedHtml}${backHtml}`,
  });
}
