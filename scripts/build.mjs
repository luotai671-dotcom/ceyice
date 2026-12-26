/**
 * 机场测一测（https://jichangceyice.homes）静态站点生成器（零外部依赖）
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { SITE, HOME_META, ALL_NAV_ITEMS } from '../data/site.mjs';
import { CORE_PAGES } from '../data/pages-core.mjs';
import { TECH_PAGES } from '../data/pages-tech.mjs';
import { AI_CATEGORIES } from '../data/ai-categories.mjs';
import { AI_HUB_META, AI_HUB_FAQ } from '../data/ai-hub-content.mjs';
import { AI_CLIENTS_HUB_PAGE } from '../data/ai-clients-hub.mjs';
import { AI_AND_CLIENT_PAGES } from '../data/pages-clients.mjs';
import { GOVERNANCE_PAGES } from '../data/pages-governance.mjs';
import { RESEARCH_QUESTIONS } from '../data/research-questions.mjs';
import { pathToFileURL } from 'node:url';

import { renderLayout } from '../src/templates/layout.mjs';
import { renderAiHubPage } from '../src/templates/ai-hub.mjs';
import { renderAiBrandDetailPage } from '../src/templates/ai-brand-detail.mjs';
import { renderAiCategoryHubPage } from '../src/templates/ai-category-hub.mjs';
import { renderClientsHubPage } from '../src/templates/clients-hub.mjs';
import { renderClientDetailPage } from '../src/templates/client-detail.mjs';
import { renderClientTutorialPage } from '../src/templates/client-tutorial.mjs';
import {
  HOME_FAQ,
  renderHomePage,
  renderStandardPage,
  renderArticlePage,
  renderBrandProfilePage,
  renderBrandReviewPage,
  renderLongArticlePage,
  renderNotFoundPage,
} from '../src/templates/pages.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

async function writeOut(relPath, content) {
  const full = path.join(DIST, relPath);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, content, 'utf8');
}

function routeToFile(routePath) {
  const clean = routePath.replace(/^\/+|\/+$/g, '');
  if (!clean) return 'index.html';
  return path.join(clean, 'index.html');
}

async function copyStaticAssets() {
  const assetsOut = path.join(DIST, 'assets');
  await fs.mkdir(assetsOut, { recursive: true });
  await fs.copyFile(path.join(ROOT, 'src/styles/main.css'), path.join(assetsOut, 'main.css'));
  await fs.copyFile(path.join(ROOT, 'src/scripts/app.js'), path.join(assetsOut, 'app.js'));
  await fs.copyFile(path.join(ROOT, 'src/assets/logo.svg'), path.join(assetsOut, 'logo.svg'));
  await fs.copyFile(path.join(ROOT, 'src/assets/logo-light.svg'), path.join(assetsOut, 'logo-light.svg'));
  await fs.copyFile(path.join(ROOT, 'src/assets/favicon.svg'), path.join(assetsOut, 'favicon.svg'));
}

async function syncGoTargetsFromServices(services) {
  const targets = {};
  for (const s of services) {
    targets[s.id] = s.officialUrl;
  }
  const serverJson = {
    _comment:
      '服务端私有 302 重定向映射表（由 scripts/build.mjs 从 src/data/services.json 自动同步生成）。严禁复制或打包进入 dist/，严禁在前端明文暴露。',
    _updatedAt: SITE.updatedAt,
    targets,
  };
  await fs.writeFile(path.join(ROOT, 'server/go-targets.json'), JSON.stringify(serverJson, null, 2) + '\n', 'utf8');

  const offlineScript = `/* 本地私有 file:// 离线直达映射（严禁进入 dist/，HTTP/HTTPS 服务端返回 404） */\nwindow.__CY_OFFLINE_GO_MAP__ = ${JSON.stringify(targets, null, 2)};\n`;
  await fs.writeFile(path.join(ROOT, 'server/offline-go-map.js'), offlineScript, 'utf8');
}

async function loadContentDir(relDir) {
  const fullDir = path.join(ROOT, relDir);
  let files = [];
  try {
    files = (await fs.readdir(fullDir)).filter((f) => f.endsWith('.mjs')).sort();
  } catch {
    return [];
  }
  const list = [];
  for (const f of files) {
    const mod = await import(pathToFileURL(path.join(fullDir, f)).href);
    if (mod.default) list.push(mod.default);
  }
  return list;
}

async function build() {
  const buildYear = new Date().getFullYear();
  const airportsRaw = await fs.readFile(path.join(ROOT, 'data/airports.json'), 'utf8');
  const airportsData = JSON.parse(airportsRaw);
  const servicesRaw = await fs.readFile(path.join(ROOT, 'src/data/services.json'), 'utf8');
  const services = JSON.parse(servicesRaw).slice().sort((a, b) => a.rank - b.rank);

  // 加载 AI 第二层归一化 JSON 数据层（11 分类、76 品牌、608+ 独立 FAQ、文章关联清单）
  const aiCategoriesJson = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/ai-categories.json'), 'utf8'));
  const aiToolsJson = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/ai-tools.json'), 'utf8'));
  const aiFaqsJson = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/ai-faq.json'), 'utf8'));
  const aiArticlesManifest = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/ai-articles.json'), 'utf8'));

  const aiToolById = new Map(aiToolsJson.map((t) => [t.id, t]));
  const aiCatById = new Map(aiCategoriesJson.map((c) => [c.id, c]));
  const aiToolByUrl = new Map(aiToolsJson.map((t) => [t.url, t]));
  const aiCatByUrl = new Map(aiCategoriesJson.map((c) => [c.url, c]));

  const aiFaqsByBrand = new Map();
  for (const f of aiFaqsJson) {
    const list = aiFaqsByBrand.get(f.brandId) || [];
    list.push(f);
    aiFaqsByBrand.set(f.brandId, list);
  }
  const brandFaqCountMap = new Map(aiToolsJson.map((t) => [t.id, (aiFaqsByBrand.get(t.id) || []).length]));

  const brandArticleCountMap = new Map();
  for (const item of aiArticlesManifest) {
    if (item.primaryBrandId) {
      brandArticleCountMap.set(item.primaryBrandId, (brandArticleCountMap.get(item.primaryBrandId) || 0) + 1);
    }
  }

  // 加载客户端教程中心第一阶段归一化 JSON 数据层（6 平台、17 客户端、85+ FAQ、真实教程关联）
  const clientPlatformsJson = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/client-platforms.json'), 'utf8'));
  const clientsJson = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/clients.json'), 'utf8'));
  const clientFaqsJson = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/client-faq.json'), 'utf8'));
  const clientArticlesManifest = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/client-articles.json'), 'utf8'));

  const clientById = new Map(clientsJson.map((c) => [c.id, c]));
  const clientPlatformByUrl = new Map(clientPlatformsJson.map((p) => [p.url, p]));
  const clientFaqsByClient = new Map();
  for (const f of clientFaqsJson) {
    const list = clientFaqsByClient.get(f.clientId) || [];
    list.push(f);
    clientFaqsByClient.set(f.clientId, list);
  }
  // 加载第二阶段 97 篇独立客户端深度教程
  const clientTutorials = await loadContentDir('src/content/client-tutorials');
  const clientTutorialsByClient = new Map();
  for (const t of clientTutorials) {
    const list = clientTutorialsByClient.get(t.clientId) || [];
    list.push(t);
    clientTutorialsByClient.set(t.clientId, list);
  }
  for (const [cid, list] of clientTutorialsByClient.entries()) {
    list.sort((a, b) => (a.seriesOrder || 0) - (b.seriesOrder || 0));
    clientTutorialsByClient.set(cid, list);
  }

  const clientFaqCountMap = new Map(clientsJson.map((c) => [c.id, (clientFaqsByClient.get(c.id) || []).length]));
  const clientTutorialCountMap = new Map();
  for (const c of clientsJson) {
    clientTutorialCountMap.set(c.id, (clientTutorialsByClient.get(c.id) || []).length);
  }

  // 加载长篇专题/技术/客户端/AI/AI客户端与常见问题独立文章
  const phase4Articles = [
    ...(await loadContentDir('src/content/tech')),
    ...(await loadContentDir('src/content/clients')),
    ...(await loadContentDir('src/content/ai')),
    ...(await loadContentDir('src/content/ai-clients')),
    ...(await loadContentDir('src/content/topics')),
  ];
  const hubMap = new Map();
  for (const art of phase4Articles) {
    const list = hubMap.get(art.hubPath) || [];
    list.push(art);
    hubMap.set(art.hubPath, list);
  }
  const aiAllArticles = phase4Articles.filter((a) => a.domain === 'ai');
  const aiClientArticles = phase4Articles.filter((a) => a.domain === 'ai-client' && a.url !== '/ai-faq/');
  const clientAllArticles = phase4Articles.filter((a) => a.domain === 'client');

  // 加载第三阶段 46 篇独立内容模块（23 份品牌档案 + 23 篇独立深度测评）
  const brandContents = {};
  const reviewContents = {};
  const editorialSummaryMap = {};
  for (const s of services) {
    const bMod = await import(pathToFileURL(path.join(ROOT, `src/content/brands/${s.id}.mjs`)).href);
    const rMod = await import(pathToFileURL(path.join(ROOT, `src/content/reviews/${s.id}.mjs`)).href);
    brandContents[s.id] = bMod.default;
    reviewContents[s.id] = rMod.default;
    editorialSummaryMap[s.id] = {
      reviewHeadline: rMod.default.title,
      reviewVerdict: rMod.default.summary,
    };
  }

  await fs.rm(DIST, { recursive: true, force: true });
  await fs.mkdir(DIST, { recursive: true });
  await copyStaticAssets();
  await syncGoTargetsFromServices(services);

  const sitemapEntries = [];
  const registerUrl = (routePath, priority = '0.7', changefreq = 'monthly') => {
    sitemapEntries.push({
      loc: `${SITE.domain}${routePath}`,
      lastmod: SITE.updatedAt,
      priority,
      changefreq,
    });
  };

  // 1. 首页（总页数动态计算）
  const standardPages = [...CORE_PAGES, ...TECH_PAGES, ...AI_AND_CLIENT_PAGES, AI_CLIENTS_HUB_PAGE, ...GOVERNANCE_PAGES];
  const totalPagesCount =
    1 +
    standardPages.length +
    aiCategoriesJson.length +
    aiToolsJson.length +
    clientsJson.length +
    clientTutorials.length +
    RESEARCH_QUESTIONS.length +
    services.length * 2 +
    phase4Articles.length;
  const totalLongArticles =
    RESEARCH_QUESTIONS.length + services.length * 2 + phase4Articles.length + clientTutorials.length;
  const homeBody = renderHomePage({
    researchQuestions: RESEARCH_QUESTIONS,
    aiCategories: AI_CATEGORIES,
    services,
    editorialMap: editorialSummaryMap,
    phase4Articles,
    totalPages: totalPagesCount,
    totalLongArticles,
  });
  await writeOut(
    routeToFile('/'),
    renderLayout({
      pagePath: '/',
      activeNavPath: '/',
      activeGroupId: 'overview',
      metaTitle: HOME_META.title,
      metaDescription: HOME_META.description,
      breadcrumbs: [{ label: '首页', path: '/' }],
      bodyHtml: homeBody,
      faqItems: HOME_FAQ,
      mainClass: 'main-content--home',
      buildYear,
    })
  );
  registerUrl('/', '1.0', 'weekly');

  // 2. 其余 31 个一级导航页面（排除非文章业务页：推荐、排行榜、品牌库、测评库、文章索引；/ai-tools/ 升级为深度知识库首页）
  const NON_ARTICLE_STANDARD_PATHS = new Set([
    '/recommendations/',
    '/rankings/2027/',
    '/brands/',
    '/reviews/',
    '/articles/',
  ]);
  for (const page of standardPages) {
    const isAiHub = page.path === '/ai-tools/';
    const isClientsHub = page.path === '/clients/';
    const osPlatform = clientPlatformByUrl.get(page.path);
    const platformClients = osPlatform ? osPlatform.clientIds.map((id) => clientById.get(id)).filter(Boolean) : [];
    let hubArticles = hubMap.get(page.path) || [];
    if (page.path === '/ai-guides/') hubArticles = aiAllArticles;
    if (page.path === '/ai-clients/') hubArticles = aiClientArticles;
    if (page.path === '/clients/') hubArticles = clientAllArticles;
    const bodyHtml = isAiHub
      ? renderAiHubPage({
          aiAllArticles,
          aiCategories: aiCategoriesJson,
          aiTools: aiToolsJson,
          brandArticleCountMap,
          brandFaqCountMap,
        })
      : isClientsHub
      ? renderClientsHubPage({
          page,
          platforms: clientPlatformsJson,
          clients: clientsJson,
          clientTutorialCountMap,
          clientFaqCountMap,
          hubArticles,
        })
      : renderStandardPage({
          page,
          airportsData,
          aiCategories: AI_CATEGORIES,
          researchQuestions: RESEARCH_QUESTIONS,
          services,
          editorialMap: editorialSummaryMap,
          hubArticles,
          platformClients,
          clientTutorialCountMap,
          clientFaqCountMap,
        });
    const navGroupName =
      ALL_NAV_ITEMS.find((i) => i.path === page.path)?.groupLabel || '栏目';
    await writeOut(
      routeToFile(page.path),
      renderLayout({
        pagePath: page.path,
        activeNavPath: page.path,
        activeGroupId: page.groupId,
        metaTitle: isAiHub ? AI_HUB_META.metaTitle : page.metaTitle,
        metaDescription: isAiHub ? AI_HUB_META.metaDescription : page.metaDescription,
        breadcrumbs: [
          { label: '首页', path: '/' },
          { label: navGroupName, path: page.path },
          { label: page.navLabel, path: page.path },
        ].filter((c, i, arr) => i === 0 || c.label !== arr[i - 1].label),
        bodyHtml,
        pageType: isAiHub ? 'article' : osPlatform ? 'collection' : 'website',
        collectionItems: osPlatform ? platformClients.map((c) => ({ name: c.name, url: c.url })) : [],
        articleMeta: isAiHub
          ? {
              headline: AI_HUB_META.title,
              datePublished: SITE.updatedAt,
              dateModified: SITE.updatedAt,
            }
          : null,
        faqItems: isAiHub ? AI_HUB_FAQ : page.faq || [],
        mainClass:
          page.path === '/recommendations/'
            ? 'main-content--recommendations'
            : NON_ARTICLE_STANDARD_PATHS.has(page.path)
            ? ''
            : 'main-content--article',
        buildYear,
      })
    );
    registerUrl(page.path, '0.8', 'monthly');
  }

  // 2b. 17 款客户端 19 模块独立详情页（/clients/<slug>/）及 97 篇独立深度教程（/clients/<slug>/<tut>/）
  const phase4ByUrlEarly = new Map(phase4Articles.map((a) => [a.url, a]));
  for (const client of clientsJson) {
    const faqs = clientFaqsByClient.get(client.id) || [];
    const dedicatedArticles = clientTutorialsByClient.get(client.id) || [];
    const osGuides = clientArticlesManifest
      .filter((m) => m.type !== 'client-tutorial' && (m.clientIds || []).includes(client.id))
      .map((m) => phase4ByUrlEarly.get(m.url))
      .filter(Boolean);
    const relatedClients = (client.relatedClientIds || [])
      .map((id) => clientById.get(id))
      .filter((x) => x && x.id !== client.id)
      .slice(0, 4);
    const bodyHtml = renderClientDetailPage({
      client,
      platforms: clientPlatformsJson,
      faqs,
      dedicatedArticles,
      osGuides,
      relatedClients,
      clientTutorialCountMap,
      clientFaqCountMap,
    });
    await writeOut(
      routeToFile(client.url),
      renderLayout({
        pagePath: client.url,
        activeNavPath: '/clients/',
        activeGroupId: 'clients',
        metaTitle: client.seoTitle,
        metaDescription: client.metaDescription,
        breadcrumbs: [
          { label: '首页', path: '/' },
          { label: '客户端教程中心', path: '/clients/' },
          { label: client.name, path: client.url },
        ],
        bodyHtml,
        pageType: 'article',
        articleMeta: {
          headline: `${client.name}：完整使用手册、配置指南与独立教程库`,
          datePublished: client.verifiedAt || SITE.updatedAt,
          dateModified: client.verifiedAt || SITE.updatedAt,
        },
        faqItems: faqs,
        mainClass: 'main-content--article',
        buildYear,
      })
    );
    registerUrl(client.url, '0.78', 'monthly');

    for (let i = 0; i < dedicatedArticles.length; i++) {
      const tut = dedicatedArticles[i];
      const prevArticle = i > 0 ? dedicatedArticles[i - 1] : null;
      const nextArticle = i < dedicatedArticles.length - 1 ? dedicatedArticles[i + 1] : null;
      const tutHtml = renderClientTutorialPage({
        article: tut,
        client,
        totalInSeries: dedicatedArticles.length,
        prevArticle,
        nextArticle,
        platforms: clientPlatformsJson,
      });
      await writeOut(
        routeToFile(tut.url),
        renderLayout({
          pagePath: tut.url,
          activeNavPath: '/clients/',
          activeGroupId: 'clients',
          metaTitle: tut.seoTitle,
          metaDescription: tut.metaDescription,
          breadcrumbs: [
            { label: '首页', path: '/' },
            { label: '客户端教程中心', path: '/clients/' },
            { label: client.name, path: client.url },
            { label: tut.code, path: tut.url },
          ],
          bodyHtml: tutHtml,
          pageType: 'article',
          articleMeta: {
            headline: tut.title,
            datePublished: tut.verifiedAt || SITE.updatedAt,
            dateModified: tut.verifiedAt || SITE.updatedAt,
          },
          faqItems: tut.faq || [],
          mainClass: 'main-content--article',
          buildYear,
        })
      );
      registerUrl(tut.url, '0.76', 'monthly');
    }
  }

  // 3. 11 个 AI 工具分类合集页（CollectionPage 结构化数据）
  const phase4ByUrl = new Map(phase4Articles.map((a) => [a.url, a]));
  for (const category of aiCategoriesJson) {
    const brands = category.brandIds.map((id) => aiToolById.get(id)).filter(Boolean);
    const catArticleItems = aiArticlesManifest
      .filter((m) => m.categoryId === category.id)
      .map((m) => phase4ByUrl.get(m.url))
      .filter(Boolean);
    const bodyHtml = renderAiCategoryHubPage({
      category,
      allCategories: aiCategoriesJson,
      brands,
      categoryArticles: catArticleItems,
      brandArticleCountMap,
      brandFaqCountMap,
    });
    await writeOut(
      routeToFile(category.url),
      renderLayout({
        pagePath: category.url,
        activeNavPath: '/ai-tools/',
        activeGroupId: 'ai-hub',
        metaTitle: category.seoTitle,
        metaDescription: category.metaDescription,
        breadcrumbs: [
          { label: '首页', path: '/' },
          { label: 'AI工具导航', path: '/ai-tools/' },
          { label: category.name, path: category.url },
        ],
        bodyHtml,
        pageType: 'collection',
        collectionItems: brands.map((b) => ({ name: b.name, url: b.url })),
        mainClass: 'main-content--article',
        buildYear,
      })
    );
    registerUrl(category.url, '0.78', 'monthly');
  }

  // 3b. 76 个 AI 品牌独立详情页（9 大模块 + 8 条独立 FAQ）
  for (const tool of aiToolsJson) {
    const category = aiCatById.get(tool.categoryId);
    const faqs = aiFaqsByBrand.get(tool.id) || [];
    const dedicatedArticles = aiArticlesManifest
      .filter((m) => m.primaryBrandId === tool.id)
      .map((m) => phase4ByUrl.get(m.url))
      .filter(Boolean);
    const dedicatedUrls = new Set(dedicatedArticles.map((a) => a.url));
    const categoryArticles = aiArticlesManifest
      .filter((m) => m.categoryId === tool.categoryId && !dedicatedUrls.has(m.url))
      .slice(0, dedicatedArticles.length > 0 ? 3 : 6)
      .map((m) => phase4ByUrl.get(m.url))
      .filter(Boolean);
    const relatedTools = (tool.relatedBrandIds || [])
      .map((id) => aiToolById.get(id))
      .filter((x) => x && x.id !== tool.id)
      .slice(0, 4);

    const bodyHtml = renderAiBrandDetailPage({
      tool,
      category,
      faqs,
      brandArticles: dedicatedArticles,
      categoryArticles,
      relatedTools,
    });
    await writeOut(
      routeToFile(tool.url),
      renderLayout({
        pagePath: tool.url,
        activeNavPath: '/ai-tools/',
        activeGroupId: 'ai-hub',
        metaTitle: tool.seoTitle,
        metaDescription: tool.metaDescription,
        breadcrumbs: [
          { label: '首页', path: '/' },
          { label: 'AI工具导航', path: '/ai-tools/' },
          ...(category ? [{ label: category.name, path: category.url }] : []),
          { label: tool.name, path: tool.url },
        ],
        bodyHtml,
        pageType: 'article',
        articleMeta: {
          headline: `${tool.name}：功能解析、使用教程与常见问题`,
          datePublished: tool.verifiedAt || SITE.updatedAt,
          dateModified: tool.verifiedAt || SITE.updatedAt,
        },
        faqItems: faqs,
        mainClass: 'main-content--article',
        buildYear,
      })
    );
    registerUrl(tool.url, '0.76', 'monthly');
  }

  // 4. 20 篇核心研究文章页
  for (const article of RESEARCH_QUESTIONS) {
    const pagePath = `/articles/${article.slug}/`;
    const bodyHtml = renderArticlePage({ article, allArticles: RESEARCH_QUESTIONS });
    await writeOut(
      routeToFile(pagePath),
      renderLayout({
        pagePath,
        activeNavPath: '/articles/',
        activeGroupId: 'governance',
        metaTitle: `${article.title}｜机场测一测`,
        metaDescription: article.metaDescription,
        breadcrumbs: [
          { label: '首页', path: '/' },
          { label: '最新原创文章', path: '/articles/' },
          { label: article.code, path: pagePath },
        ],
        bodyHtml,
        pageType: 'article',
        articleMeta: {
          headline: article.title,
          datePublished: SITE.updatedAt,
          dateModified: SITE.updatedAt,
        },
        faqItems: article.faq || [],
        mainClass: 'main-content--article',
        buildYear,
      })
    );
    registerUrl(pagePath, '0.8', 'monthly');
  }

  // 5. 第三阶段：从 src/content/brands/ 与 src/content/reviews/ 生成 46 篇独立长篇页面
  for (const service of services) {
    const brandContent = brandContents[service.id];
    const reviewContent = reviewContents[service.id];
    if (!brandContent || !reviewContent) {
      throw new Error(`缺少品牌 ${service.id}（${service.name}）的独立档案或测评内容模块`);
    }

    const profilePath = service.brandProfileRoute;
    await writeOut(
      routeToFile(profilePath),
      renderLayout({
        pagePath: profilePath,
        activeNavPath: '/brands/',
        activeGroupId: 'overview',
        metaTitle: brandContent.seoTitle,
        metaDescription: brandContent.metaDescription,
        breadcrumbs: [
          { label: '首页', path: '/' },
          { label: '23家品牌档案', path: '/brands/' },
          { label: service.name, path: profilePath },
        ],
        bodyHtml: renderBrandProfilePage({ service, content: brandContent, allServices: services }),
        pageType: 'article',
        articleMeta: {
          headline: brandContent.title,
          datePublished: service.lastVerified,
          dateModified: service.lastVerified,
        },
        faqItems: brandContent.faq || [],
        mainClass: 'main-content--article',
        buildYear,
      })
    );
    registerUrl(profilePath, '0.75', 'monthly');

    const reviewPath = service.reviewRoute;
    await writeOut(
      routeToFile(reviewPath),
      renderLayout({
        pagePath: reviewPath,
        activeNavPath: '/reviews/',
        activeGroupId: 'overview',
        metaTitle: reviewContent.seoTitle,
        metaDescription: reviewContent.metaDescription,
        breadcrumbs: [
          { label: '首页', path: '/' },
          { label: '机场深度测评', path: '/reviews/' },
          { label: `${service.name}独立测评`, path: reviewPath },
        ],
        bodyHtml: renderBrandReviewPage({ service, content: reviewContent, allServices: services }),
        pageType: 'article',
        articleMeta: {
          headline: reviewContent.title,
          datePublished: service.lastVerified,
          dateModified: service.lastVerified,
        },
        faqItems: reviewContent.faq || [],
        mainClass: 'main-content--article',
        buildYear,
      })
    );
    registerUrl(reviewPath, '0.75', 'monthly');
  }

  // 5b. 生成全部专题/技术/客户端/AI/AI客户端与常见问题独立长篇页面
  for (const art of phase4Articles) {
    const navParent = ALL_NAV_ITEMS.find((i) => i.path === art.hubPath);
    const aiBrandParent = aiToolByUrl.get(art.hubPath);
    const aiCatParent = aiCatByUrl.get(art.hubPath);
    const parentLabel = navParent ? navParent.label : aiBrandParent ? aiBrandParent.name : aiCatParent ? aiCatParent.name : art.category;
    const crumbs =
      art.url === '/ai-faq/'
        ? [
            { label: '首页', path: '/' },
            { label: 'AI工具导航', path: '/ai-tools/' },
            { label: 'AI常见问题库', path: '/ai-faq/' },
          ]
        : aiBrandParent
        ? [
            { label: '首页', path: '/' },
            { label: 'AI工具导航', path: '/ai-tools/' },
            { label: aiBrandParent.name, path: aiBrandParent.url },
            { label: art.code, path: art.url },
          ]
        : aiCatParent
        ? [
            { label: '首页', path: '/' },
            { label: 'AI工具导航', path: '/ai-tools/' },
            { label: aiCatParent.name, path: aiCatParent.url },
            { label: art.code, path: art.url },
          ]
        : [
            { label: '首页', path: '/' },
            { label: parentLabel, path: art.hubPath },
            { label: art.code, path: art.url },
          ];
    await writeOut(
      routeToFile(art.url),
      renderLayout({
        pagePath: art.url,
        activeNavPath: art.activeNavPath || (art.domain === 'ai' ? '/ai-tools/' : art.hubPath),
        activeGroupId: art.groupId || 'tech-lab',
        metaTitle: art.seoTitle,
        metaDescription: art.metaDescription,
        breadcrumbs: crumbs,
        bodyHtml: renderLongArticlePage({ article: art }),
        pageType: 'article',
        articleMeta: {
          headline: art.title,
          datePublished: art.verifiedAt || SITE.updatedAt,
          dateModified: art.verifiedAt || SITE.updatedAt,
        },
        faqItems: art.faq || [],
        mainClass: 'main-content--article',
        buildYear,
      })
    );
    registerUrl(art.url, '0.78', 'monthly');
  }

  // 6. 404.html（使用根相对绝对路径保证任意嵌套未知路径样式正常）
  const notFoundHtml = renderLayout({
    pagePath: '/',
    activeNavPath: '',
    activeGroupId: '',
    metaTitle: '页面未找到（404）｜机场测一测',
    metaDescription: '请求的页面不存在，请返回机场测一测首页或通过左侧目录浏览现有栏目。',
    canonicalOverride: `${SITE.domain}/404.html`,
    robots: 'noindex, follow',
    breadcrumbs: [{ label: '首页', path: '/' }, { label: '404', path: '/' }],
    bodyHtml: renderNotFoundPage(),
    buildYear,
  })
    .replaceAll('href="./assets/', 'href="/assets/')
    .replaceAll('src="./assets/', 'src="/assets/')
    .replaceAll('href="./site.webmanifest"', 'href="/site.webmanifest"')
    .replaceAll('href="./"', 'href="/"')
    .replace(/href="\.\//g, 'href="/');
  await writeOut('404.html', notFoundHtml);

  // 7. sitemap.xml（仅供搜索引擎抓取，前台页脚与页面均不展示点击入口）
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (entry) => `  <url>
    <loc>${entry.loc}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
  await writeOut('sitemap.xml', sitemapXml);

  // 8. robots.txt
  const robotsTxt = `User-agent: *
Allow: /
Disallow: /go/
Disallow: /server/
Disallow: /src/
Disallow: /scripts/

Sitemap: ${SITE.domain}/sitemap.xml
`;
  await writeOut('robots.txt', robotsTxt);

  // 9. site.webmanifest
  const manifest = {
    name: SITE.brandName,
    short_name: SITE.brandName,
    description: SITE.tagline,
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF9F6',
    theme_color: '#B83227',
    icons: [
      {
        src: '/assets/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
  await writeOut('site.webmanifest', JSON.stringify(manifest, null, 2));

  // 10. Search Console & Bing Webmaster 验证文件占位说明
  await writeOut(
    'BingSiteAuth.xml',
    `<?xml version="1.0"?>\n<users>\n  <!-- 请在 Bing Webmaster Tools 获取真实验证码后替换 -->\n  <user>REPLACE_WITH_BING_VERIFICATION_CODE</user>\n</users>\n`
  );
  await writeOut(
    'google-site-verification-placeholder.txt',
    '请将 Google Search Console 提供的真实 HTML 验证文件放置于 dist/ 根目录，并删除本占位文件。\n'
  );

  // 11. Cloudflare Pages 缓存/安全响应头与规范域名 301 重定向配置
  const headersCfg = `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/*.html
  Cache-Control: public, max-age=600, stale-while-revalidate=86400

/sitemap.xml
  Cache-Control: public, max-age=3600

/robots.txt
  Cache-Control: public, max-age=3600
`;
  await writeOut('_headers', headersCfg);

  const redirectsCfg = `# Cloudflare Pages 规范域名 301 重定向（www → 主域名；HTTPS 由 Cloudflare Always Use HTTPS 强制保障）
https://www.jichangceyice.homes/* https://jichangceyice.homes/:splat 301
http://www.jichangceyice.homes/* https://jichangceyice.homes/:splat 301
http://jichangceyice.homes/* https://jichangceyice.homes/:splat 301
`;
  await writeOut('_redirects', redirectsCfg);

  // 12. 同步根目录 index.html 与 robots.txt（方便在项目根目录直接查看或双击打开，不污染 dist/ 部署目录）
  const distIndexHtml = await fs.readFile(path.join(DIST, 'index.html'), 'utf8');
  const rootIndexHtml = distIndexHtml
    .replaceAll('href="./assets/', 'href="./dist/assets/')
    .replaceAll('src="./assets/', 'src="./dist/assets/')
    .replaceAll('href="./site.webmanifest"', 'href="./dist/site.webmanifest"')
    .replace(/href="\.\/(?!dist\/|assets\/|go\/)([^"#]+)(#[^"]*)?"/g, (_m, relPath, hash = '') => `href="./dist/${relPath}${hash}"`);
  await fs.writeFile(path.join(ROOT, 'index.html'), rootIndexHtml, 'utf8');
  await fs.writeFile(path.join(ROOT, 'robots.txt'), robotsTxt, 'utf8');

  console.log(
    `[build] 机场测一测构建完成：共生成 ${sitemapEntries.length} 个正式页面 + 404.html + sitemap.xml + robots.txt + manifest + 根目录 index.html/robots.txt`
  );
}

build().catch((err) => {
  console.error('[build] 构建失败：', err);
  process.exit(1);
});
