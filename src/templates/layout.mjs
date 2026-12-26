/**
 * 全站公共布局模板（左侧编辑室可折叠目录 + 顶部工具栏 + 主区域 + 九大体系深炭黑页脚）
 */
import { SITE, NAV_GROUPS, FOOTER_SECTIONS } from '../../data/site.mjs';
import { escapeHtml, relHref, navIconSvg } from './helpers.mjs';

function buildJsonLd({ canonicalUrl, metaTitle, metaDescription, breadcrumbs, pageType, articleMeta, faqItems, collectionItems }) {
  const graph = [
    {
      '@type': 'Organization',
      '@id': `${SITE.domain}/#organization`,
      name: SITE.brandName,
      alternateName: SITE.englishName,
      url: `${SITE.domain}/`,
      logo: `${SITE.domain}/assets/logo.svg`,
      email: SITE.contactEmail,
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE.domain}/#website`,
      url: `${SITE.domain}/`,
      name: SITE.brandName,
      description: SITE.tagline,
      inLanguage: SITE.language,
      publisher: { '@id': `${SITE.domain}/#organization` },
    },
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: metaTitle,
      description: metaDescription,
      inLanguage: SITE.language,
      isPartOf: { '@id': `${SITE.domain}/#website` },
    },
  ];

  if (Array.isArray(breadcrumbs) && breadcrumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((crumb, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: crumb.label,
        item: crumb.path.startsWith('http') ? crumb.path : `${SITE.domain}${crumb.path}`,
      })),
    });
  }

  if (pageType === 'collection') {
    const colNode = {
      '@type': 'CollectionPage',
      '@id': `${canonicalUrl}#collection`,
      url: canonicalUrl,
      name: metaTitle,
      description: metaDescription,
      inLanguage: SITE.language,
      isPartOf: { '@id': `${SITE.domain}/#website` },
    };
    if (Array.isArray(collectionItems) && collectionItems.length > 0) {
      colNode.mainEntity = {
        '@type': 'ItemList',
        itemListElement: collectionItems.map((it, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: it.name,
          url: it.url.startsWith('http') ? it.url : `${SITE.domain}${it.url}`,
        })),
      };
    }
    graph.push(colNode);
  }

  if (pageType === 'article' && articleMeta) {
    graph.push({
      '@type': 'Article',
      headline: articleMeta.headline,
      description: metaDescription,
      datePublished: articleMeta.datePublished || SITE.updatedAt,
      dateModified: articleMeta.dateModified || SITE.updatedAt,
      mainEntityOfPage: canonicalUrl,
      inLanguage: SITE.language,
      author: { '@id': `${SITE.domain}/#organization` },
      publisher: { '@id': `${SITE.domain}/#organization` },
    });
  }

  if (Array.isArray(faqItems) && faqItems.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faqItems.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

export function renderLayout({
  pagePath,
  activeNavPath,
  activeGroupId,
  metaTitle,
  metaDescription,
  canonicalOverride,
  robots = 'index, follow',
  breadcrumbs = [],
  bodyHtml,
  pageType = 'website',
  articleMeta = null,
  faqItems = [],
  collectionItems = [],
  mainClass = '',
  buildYear = new Date().getFullYear(),
}) {
  const canonicalUrl = canonicalOverride || `${SITE.domain}${pagePath}`;
  const cssHref = relHref(pagePath, '/assets/main.css');
  const jsHref = relHref(pagePath, '/assets/app.js');
  const logoHref = relHref(pagePath, '/assets/logo.svg');
  const logoLightHref = relHref(pagePath, '/assets/logo-light.svg');
  const faviconHref = relHref(pagePath, '/assets/favicon.svg');
  const manifestHref = relHref(pagePath, '/site.webmanifest');
  const currentNav = activeNavPath || pagePath;

  const sidebarHtml = NAV_GROUPS.map((group) => {
    const isGroupActive = group.id === activeGroupId || group.items.some((item) => item.path === currentNav);
    const itemsHtml = group.items
      .map((item) => {
        const isCurrent = item.path === currentNav;
        return `<li><a class="nav-link" href="${escapeHtml(relHref(pagePath, item.path))}"${
          isCurrent ? ' aria-current="page"' : ''
        }>${navIconSvg(item.icon)}<span>${escapeHtml(item.label)}</span></a></li>`;
      })
      .join('');

    return `
      <div class="nav-group" data-group-id="${escapeHtml(group.id)}" data-open="true" data-active="${isGroupActive ? 'true' : 'false'}">
        <button class="nav-group-toggle" type="button" aria-expanded="true" aria-controls="nav-list-${escapeHtml(group.id)}">
          <span>${escapeHtml(group.label)}</span>
          <svg class="nav-group-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <polyline points="4 6 8 10 12 6"/>
          </svg>
        </button>
        <ul class="nav-group-list" id="nav-list-${escapeHtml(group.id)}">
          ${itemsHtml}
        </ul>
      </div>`;
  }).join('');

  const breadcrumbHtml = breadcrumbs
    .map((crumb, idx) => {
      const isLast = idx === breadcrumbs.length - 1;
      if (isLast) {
        return `<span class="breadcrumb-current" aria-current="page">${escapeHtml(crumb.label)}</span>`;
      }
      return `<a href="${escapeHtml(relHref(pagePath, crumb.path))}">${escapeHtml(crumb.label)}</a><span class="breadcrumb-sep" aria-hidden="true">/</span>`;
    })
    .join('');

  const footerGridHtml = FOOTER_SECTIONS.map(
    (section) => `
      <div class="footer-col">
        <h3>${escapeHtml(section.title)}</h3>
        <ul>
          ${section.links
            .map((link) => `<li><a href="${escapeHtml(relHref(pagePath, link.path))}">${escapeHtml(link.label)}</a></li>`)
            .join('')}
        </ul>
      </div>`
  ).join('');

  const jsonLd = buildJsonLd({
    canonicalUrl,
    metaTitle,
    metaDescription,
    breadcrumbs,
    pageType,
    articleMeta,
    faqItems,
    collectionItems,
  });

  return `<!doctype html>
<html lang="${SITE.language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(metaTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDescription)}">
  <meta name="robots" content="${escapeHtml(robots)}">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <link rel="icon" type="image/svg+xml" href="${escapeHtml(faviconHref)}">
  <link rel="manifest" href="${escapeHtml(manifestHref)}">
  <meta name="theme-color" content="#FAF9F6">
  <meta property="og:type" content="${pageType === 'article' ? 'article' : 'website'}">
  <meta property="og:site_name" content="${escapeHtml(SITE.brandName)}">
  <meta property="og:locale" content="${SITE.locale}">
  <meta property="og:title" content="${escapeHtml(metaTitle)}">
  <meta property="og:description" content="${escapeHtml(metaDescription)}">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${escapeHtml(metaTitle)}">
  <meta name="twitter:description" content="${escapeHtml(metaDescription)}">
  <link rel="stylesheet" href="${escapeHtml(cssHref)}">
  <script type="application/ld+json">${jsonLd}</script>
</head>
<body>
  <a class="skip-link" href="#main-content">跳至正文内容</a>
  <div class="app-shell">
    <aside class="sidebar" id="site-sidebar" aria-label="主目录导航">
      <div class="sidebar-header">
        <a class="brand-lockup" href="${escapeHtml(relHref(pagePath, '/'))}">
          <img class="brand-logo-img" src="${escapeHtml(logoHref)}" alt="${escapeHtml(SITE.brandName)}徽标" width="34" height="34">
          <span class="brand-text">
            <span class="brand-name">${escapeHtml(SITE.brandName)}</span>
            <span class="brand-sub">${escapeHtml(SITE.englishName)}</span>
          </span>
        </a>
        <button class="sidebar-close-btn" type="button" data-sidebar-close aria-label="关闭导航菜单">×</button>
      </div>
      <div class="sidebar-meta-bar">
        <span><span class="sidebar-meta-dot" aria-hidden="true"></span>6 组 · 34 项索引</span>
        <span>v2.0</span>
      </div>
      <nav class="sidebar-nav" aria-label="全站栏目">
        ${sidebarHtml}
      </nav>
      <div class="sidebar-footer">
        <span>域名标识</span>
        <a href="${escapeHtml(relHref(pagePath, '/about/'))}">jichangceyice.homes</a>
      </div>
    </aside>

    <div class="nav-backdrop" data-nav-backdrop aria-hidden="true"></div>

    <div class="main-column">
      <header class="topbar">
        <div class="topbar-left">
          <button class="icon-btn" type="button" data-sidebar-toggle aria-controls="site-sidebar" aria-expanded="true" aria-label="切换侧边导航栏">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
          <a class="mobile-brand-inline" href="${escapeHtml(relHref(pagePath, '/'))}">
            <img src="${escapeHtml(logoHref)}" alt="" width="24" height="24">
            <span>${escapeHtml(SITE.brandName)}</span>
          </a>
          <nav class="breadcrumb" aria-label="面包屑导航">
            ${breadcrumbHtml}
          </nav>
        </div>
        <div class="topbar-right">
          <span class="edition-pill">${escapeHtml(SITE.edition)}</span>
          <a class="topbar-quick-link" href="${escapeHtml(relHref(pagePath, '/articles/'))}">20篇核心研究</a>
        </div>
        <div class="reading-progress" data-reading-progress aria-hidden="true"></div>
      </header>

      <main class="main-content${mainClass ? ` ${escapeHtml(mainClass)}` : ''}" id="main-content">
        ${bodyHtml}
      </main>

      <footer class="site-footer" aria-label="全站页脚导航">
        <div class="footer-inner">
          <div class="footer-top">
            <div class="footer-brand-col">
              <div class="footer-brand-lockup">
                <img src="${escapeHtml(logoLightHref)}" alt="${escapeHtml(SITE.brandName)}反白徽标" width="34" height="34" loading="lazy" decoding="async">
                <div>
                  <div class="footer-brand-name">${escapeHtml(SITE.brandName)}</div>
                  <div class="footer-brand-sub">${escapeHtml(SITE.englishName)}</div>
                </div>
              </div>
              <p class="footer-desc">${escapeHtml(SITE.footerIntro)}</p>
              <div class="footer-domain">https://jichangceyice.homes · ${escapeHtml(SITE.contactEmail)}</div>
            </div>
            <nav class="footer-grid" aria-label="页脚专题导航">
              ${footerGridHtml}
            </nav>
          </div>
          <div class="footer-bottom">
            <span>© <span data-current-year>${buildYear}</span> <strong>${escapeHtml(SITE.brandName)}</strong>（jichangceyice.homes）保留所有权利。</span>
            <span>客观记录 · 拒绝固定排名宣称 · 数据更新：${escapeHtml(SITE.updatedAt)}</span>
          </div>
        </div>
      </footer>
    </div>
  </div>
  <div class="copy-toast" data-copy-toast role="status" aria-live="polite" hidden></div>
  <script src="${escapeHtml(jsHref)}" defer></script>
</body>
</html>`;
}
