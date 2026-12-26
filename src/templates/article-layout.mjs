/**
 * 机场测一测 — 全站统一文章详情与文档阅读布局组件（ArticleLayout）
 * 支持：统一双栏比例、基于真实 H2/H3 生成的粘性右侧目录、短文自动隐藏目录、移动端可折叠目录
 */
import { escapeHtml } from './helpers.mjs';

export function extractTocItems(sections = [], extraItems = []) {
  const items = [];
  for (const sec of sections) {
    if (sec && sec.id && sec.heading) {
      items.push({ id: sec.id, label: sec.heading, level: 2 });
    }
    if (Array.isArray(sec?.subsections)) {
      for (const sub of sec.subsections) {
        if (sub && sub.id && sub.heading) {
          items.push({ id: sub.id, label: sub.heading, level: 3 });
        }
      }
    }
  }
  for (const extra of extraItems) {
    if (extra && extra.id && extra.label) {
      items.push({ id: extra.id, label: extra.label, level: extra.level || 2 });
    }
  }
  return items;
}

function renderTocListItems(tocItems) {
  return tocItems
    .map(
      (item) =>
        `<li${item.level === 3 ? ' class="toc-sub"' : ''}><a href="#${escapeHtml(item.id)}">${escapeHtml(item.label)}</a></li>`
    )
    .join('');
}

export function renderArticleLayout({
  tocTitle = '本页提纲',
  tocAriaLabel = '本页目录',
  tocItems = [],
  headerHtml = '',
  bodyHtml = '',
}) {
  const showToc = Array.isArray(tocItems) && tocItems.length >= 3;
  const listHtml = showToc ? renderTocListItems(tocItems) : '';

  const mobileTocHtml = showToc
    ? `<details class="article-mobile-toc" aria-label="${escapeHtml(tocAriaLabel)}（移动端）">
        <summary>${escapeHtml(tocTitle)}（展开 / 收起）</summary>
        <ol>${listHtml}</ol>
      </details>`
    : '';

  const desktopTocHtml = showToc
    ? `<aside class="page-toc article-toc" aria-label="${escapeHtml(tocAriaLabel)}">
        <p class="page-toc-title">${escapeHtml(tocTitle)}</p>
        <ol>${listHtml}</ol>
      </aside>`
    : '';

  return `
    <div class="article-layout${showToc ? '' : ' article-layout--no-toc'}">
      <div class="article-main-col">
        ${headerHtml}
        ${mobileTocHtml}
        ${bodyHtml}
      </div>
      ${desktopTocHtml}
    </div>`;
}
