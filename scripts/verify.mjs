/**
 * 机场测一测 — 自动化全站验收脚本（第一阶段 + 第二阶段 23 家数据层与 302 跳转全量校验）
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { SITE, ALL_NAV_ITEMS } from '../data/site.mjs';
import { RESEARCH_QUESTIONS } from '../data/research-questions.mjs';
import { resolveGoRedirect } from '../server/go-handler.mjs';
import { createPreviewServer } from './preview.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const FORBIDDEN_RANK_TERMS = [
  '固定第1名',
  '固定第 1 名',
  '固定第2名',
  '固定第7名',
  '固定席位',
  '第3—6名固定池',
  '年度主推席位',
  '永久主推',
];

// 第二阶段 23 家基准核对清单（用于防止任何漏录、错序、错价或截断邀请码）
const EXPECTED_SERVICES = [
  [1, 'shandianshu', '闪电鼠', true, 'https://chenpin.shandianshuaff.com/#/?code=m28TvPVX', 'sd88', '8元/月', 'IEPL+内网专线'],
  [2, 'dalaoyun', '大佬云', false, 'https://chenpin01.dalaoyunaff.com/#/?code=GQ6CL6Km', 'dly88', '8元/月', 'IEPL'],
  [3, 'shenxingjiasu', '神行加速', false, 'https://chenpingan01.shenxingaff.com/#/?code=RZ48f9wP', 'sx0077', '8元/月', 'IEPL'],
  [4, 'yunjiexian', '云界线', false, 'https://chenpinga.yunjiexianaff.com/#/?code=rTCMGvQT', 'yjx888', '8元/月', 'IEPL'],
  [5, 'huanqiuti', '环球梯', false, 'https://chenpingan01.huanqiutiaff.com/#/?code=FGCcYdFo', 'hq66', '8元/月', '内网专线+IEPL'],
  [6, 'liulianyun', '榴莲云', false, 'https://chenpingan.liulianyunaff.com/#/?code=7pdjs9zt', 'll88', '8元/月', 'IEPL'],
  [7, 'jilianyun', '极连云', false, 'https://haozevpn.jlyvipaff.com/#/?code=6h2TMD5b', 'jly888', '18元/月', 'IEPL'],
  [8, 'guangnianti', '光年梯', false, 'https://gnt001.gntvipaff.cc/#/?code=rN3ybxa7', '未提供', '15元/月', 'IEPL'],
  [9, 'feiv', '飞V', false, 'https://xz.flyvaff.com/#/?code=MfoDYZhb', 'fly1111', '25元/月', 'IEPL'],
  [10, 'langwang', '浪网', false, 'https://sa.wavenetaff.com/#/?code=SYKgKyc7', 'lw888', '30元/月', 'IPLC专线'],
  [11, 'guangsuyun', '光速云', false, 'https://hu8jnfv.gsyvipaff.com/#/?code=vELLETdq', '未提供', '24元/月', 'IPLC专线'],
  [12, 'shanyue', '闪跃', false, 'https://koolykh88.flashleapaff.com/#/?code=vIqdvntr', 'shanyue', '24元/月', 'IEPL'],
  [13, 'sujie', '速界', false, 'https://pygllc.speedworldaff.cc/#/?code=ll8LjYBJ', 'sujie80', '15元/月', 'IPLC专线'],
  [14, 'ermaoyun', '二猫云', false, 'https://server.ermaotztz3.homes/#/?code=Vf45aB7S', '未提供', '25元/月', 'IEPL'],
  [15, 'lingdongyun', '灵动云', false, 'https://xv.lingdongaff.com/#/?code=o90hdEVFl', 'ld888', '20元/月', 'IPLC专线'],
  [16, 'xingdaomeng', '星岛梦', false, 'https://rweqr.xdmttt4.click/#/?code=lSVhHFnY', '未提供', '20元/月', 'IPLC专线'],
  [17, 'yinxingren', '隐形人', false, 'https://lw.invisibleaff.com/#/?code=8msgQBgl', 'yxr888', '24元/月', 'IPLC专线'],
  [18, 'kunpengjiasu', '鲲鹏加速', false, 'https://kunpengjiasu.com/#/register?code=oBWoiCcv', '未提供', '15元/月', 'IPLC专线'],
  [19, 'muguangjiasu', '暮光加速', false, 'https://njn.twilightaff.com/#/?code=AwUDlUfF', 'mm88', '20元/月', 'IPLC专线'],
  [20, 'bianyuanjiedian', '边缘节点', false, 'https://wep.edgenovaaff.com/#/?code=papME7sh', 'xk808', '22元/月', '未提供'],
  [21, 'shunyun', '瞬云', false, 'https://ddd.jichang.best/#/register?code=weN73kGq', '未提供', '20元/月', 'IPLC专线'],
  [22, 'tiziyun', '梯子云', false, 'https://hz.ladderaff.com/#/?code=F0toRraB', '2hy85', '25元/月', 'IPLC专线'],
  [23, 'yuntu', '云图', false, 'https://super.ytjcok.org/#/register?code=BKvuyYJI', '未提供', '20元/月', 'IPLC专线'],
];

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getAllAttrs(html, tagRe, attrName) {
  const results = [];
  let match;
  while ((match = tagRe.exec(html)) !== null) {
    const attrs = match[1];
    const attrRe = new RegExp(`${attrName}=["']([^"']+)["']`, 'i');
    const attrMatch = attrs.match(attrRe);
    if (attrMatch) results.push(attrMatch[1]);
  }
  return results;
}

async function scanFilesRecursive(dir) {
  const results = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await scanFilesRecursive(full)));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

async function run() {
  const errors = [];
  const check = (cond, msg) => {
    if (!cond) errors.push(msg);
  };

  // 1. 强制文档检查
  for (const doc of ['BLOG_MASTER_COMMAND.md', 'TITLE_DIFFERENTIATION_LIST.md']) {
    try {
      const text = await fs.readFile(path.join(ROOT, doc), 'utf8');
      check(text.length > 500, `文档 ${doc} 内容过短`);
    } catch {
      errors.push(`缺少强制文档：${doc}`);
    }
  }

  // 2. 校验 src/data/services.json 23 家完整性、唯一性与逐字准确性
  const services = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/services.json'), 'utf8'));
  check(Array.isArray(services) && services.length === 23, `services.json 预期 23 家，实际 ${services.length}`);
  const seenIds = new Set();
  const seenNames = new Set();
  const seenRanks = new Set();
  const seenUrls = new Set();
  const seenDescs = new Set();
  const requiredFields = [
    'id', 'name', 'rank', 'isFeatured', 'officialUrl', 'couponCode',
    'startingPrice', 'routeType', 'protocols', 'description',
    'brandProfileRoute', 'reviewRoute', 'status', 'lastVerified',
  ];

  for (let i = 0; i < EXPECTED_SERVICES.length; i++) {
    const [eRank, eId, eName, eFeat, eUrl, eCoupon, ePrice, eRoute] = EXPECTED_SERVICES[i];
    const s = services[i];
    if (!s) {
      errors.push(`缺少第 ${eRank} 家品牌 ${eName}`);
      continue;
    }
    for (const f of requiredFields) {
      check(f in s && s[f] !== undefined && s[f] !== null && s[f] !== '', `${eName} 缺少必填字段 ${f}`);
    }
    check(s.rank === eRank, `${eName} rank 错乱：预期 ${eRank}，实际 ${s.rank}`);
    check(s.id === eId, `第 ${eRank} 家 id 不符：预期 ${eId}，实际 ${s.id}`);
    check(s.name === eName, `第 ${eRank} 家 name 不符：预期 ${eName}，实际 ${s.name}`);
    check(s.isFeatured === eFeat, `${eName} isFeatured 不符：预期 ${eFeat}，实际 ${s.isFeatured}`);
    check(s.officialUrl === eUrl, `${eName} officialUrl 或邀请码被篡改：${s.officialUrl}`);
    check(s.couponCode === eCoupon, `${eName} couponCode 不符：预期 ${eCoupon}，实际 ${s.couponCode}`);
    check(s.startingPrice === ePrice, `${eName} startingPrice 不符：预期 ${ePrice}，实际 ${s.startingPrice}`);
    check(s.routeType === eRoute, `${eName} routeType 不符：预期 ${eRoute}，实际 ${s.routeType}`);
    check(Array.isArray(s.protocols) && s.protocols.includes('VLESS'), `${eName} protocols 缺失 VLESS`);
    check(s.brandProfileRoute === `/brands/${eId}/`, `${eName} 档案路由不规范`);
    check(s.reviewRoute === `/reviews/${eId}/`, `${eName} 测评路由不规范`);

    check(!seenIds.has(s.id), `重复 id: ${s.id}`);
    check(!seenNames.has(s.name), `重复 name: ${s.name}`);
    check(!seenRanks.has(s.rank), `重复 rank: ${s.rank}`);
    check(!seenUrls.has(s.officialUrl), `重复 officialUrl: ${s.officialUrl}`);
    check(!seenDescs.has(s.description), `重复 description（禁止共用简介）: ${s.name}`);
    seenIds.add(s.id);
    seenNames.add(s.name);
    seenRanks.add(s.rank);
    seenUrls.add(s.officialUrl);
    seenDescs.add(s.description);
  }

  // 3. 确认私有映射文件未进入 dist/
  const distEntries = await fs.readdir(DIST);
  check(!distEntries.includes('server'), 'dist/ 不应包含 server/ 目录');
  check(!distEntries.includes('services.json'), 'dist/ 不应包含 services.json');
  check(!distEntries.includes('go-targets.json'), 'dist/ 不应包含 go-targets.json');
  check(!distEntries.includes('offline-go-map.js'), 'dist/ 不应包含 offline-go-map.js');

  // 4. 全站 dist/ 扫描：严禁泄露任何一条 AFF 域名或邀请码参数
  const allDistFiles = await scanFilesRecursive(DIST);
  const secrets = services.map((s) => {
    const codeMatch = s.officialUrl.match(/code=([A-Za-z0-9_-]+)/);
    return { name: s.name, code: codeMatch ? codeMatch[1] : '', url: s.officialUrl };
  });
  for (const file of allDistFiles) {
    if (!/\.(html|css|js|xml|txt|json|webmanifest|svg)$/i.test(file)) continue;
    const text = await fs.readFile(file, 'utf8');
    const rel = path.relative(DIST, file);
    for (const sec of secrets) {
      if (sec.code && text.includes(sec.code)) {
        errors.push(`AFF 邀请码泄露于 dist/${rel} (${sec.name}: ${sec.code})`);
      }
      if (text.includes(sec.url)) {
        errors.push(`完整 AFF 链接泄露于 dist/${rel} (${sec.name})`);
      }
    }
  }

  // 5. 302 处理器单元测试（含防循环与参数原样保留）
  const testMap = {
    demo: 'https://example.com/#/register?code=CYTEST2026&from=lab',
    loop: 'http://127.0.0.1:4173/go/loop',
  };
  const r302 = resolveGoRedirect('demo', testMap, 'http://127.0.0.1:4173');
  check(r302.status === 302 && r302.headers.Location === testMap.demo, 'resolveGoRedirect 未原样保留 #/register?code 参数');
  const rLoop = resolveGoRedirect('loop', testMap, 'http://127.0.0.1:4173');
  check(rLoop.status === 502, 'resolveGoRedirect 应拦截循环跳转');

  async function loadP4Urls(relDir) {
    const full = path.join(ROOT, relDir);
    let files = [];
    try {
      files = (await fs.readdir(full)).filter((f) => f.endsWith('.mjs')).sort();
    } catch {
      return [];
    }
    const urls = [];
    for (const f of files) {
      const mod = await import(pathToFileURL(path.join(full, f)).href);
      if (mod.default?.url) urls.push(mod.default.url);
    }
    return urls;
  }
  const p4Routes = [
    ...(await loadP4Urls('src/content/tech')),
    ...(await loadP4Urls('src/content/clients')),
    ...(await loadP4Urls('src/content/ai')),
    ...(await loadP4Urls('src/content/ai-clients')),
    ...(await loadP4Urls('src/content/topics')),
  ];

  // 6. 动态加载 AI 第二层 + 客户端第一阶段分类与品牌路由，构建全站正式路由清单
  const aiCatsJson = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/ai-categories.json'), 'utf8'));
  const aiToolsJson = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/ai-tools.json'), 'utf8'));
  const aiCatUrlSet = new Set(aiCatsJson.map((c) => c.url));
  const aiBrandUrlSet = new Set(aiToolsJson.map((t) => t.url));

  const clientPlatsJson = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/client-platforms.json'), 'utf8'));
  const clientsJson = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/clients.json'), 'utf8'));
  const clientTutUrls = await loadP4Urls('src/content/client-tutorials');
  const clientPlatUrlSet = new Set(clientPlatsJson.map((p) => p.url));
  const clientDetailUrlSet = new Set(clientsJson.map((c) => c.url));
  const clientTutUrlSet = new Set(clientTutUrls);

  const expectedRoutes = [
    ...ALL_NAV_ITEMS.map((i) => i.path),
    ...aiCatsJson.map((c) => c.url),
    ...aiToolsJson.map((t) => t.url),
    ...clientsJson.map((c) => c.url),
    ...clientTutUrls,
    ...RESEARCH_QUESTIONS.map((q) => `/articles/${q.slug}/`),
    ...services.map((s) => s.brandProfileRoute),
    ...services.map((s) => s.reviewRoute),
    ...p4Routes,
  ];
  const uniqueRoutes = [...new Set(expectedRoutes)];
  check(uniqueRoutes.length === 431, `预期 431 个正式路由，实际为 ${uniqueRoutes.length}`);

  // 7. 启动本地预览服务器执行 HTTP 全量检验
  const server = await createPreviewServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 7a. 校验私有文件与未知路径严格 404
    for (const secretPath of ['/server/go-targets.json', '/server/offline-go-map.js', '/definitely-missing-page/']) {
      const res = await fetch(`${baseUrl}${secretPath}`);
      check(res.status === 404, `路径 ${secretPath} 预期 HTTP 404，实际 ${res.status}`);
    }

    // 7b. 实测全部 23 条 /go/<id> HTTP 302 无感跳转（不跟随重定向）
    let redirectOk = 0;
    for (const s of services) {
      const res = await fetch(`${baseUrl}/go/${s.id}`, { redirect: 'manual' });
      const loc = res.headers.get('location') || '';
      const cc = res.headers.get('cache-control') || '';
      const rp = res.headers.get('referrer-policy') || '';
      const xrt = res.headers.get('x-robots-tag') || '';
      const ok =
        res.status === 302 &&
        loc === s.officialUrl &&
        /no-store/.test(cc) &&
        rp === 'no-referrer' &&
        xrt === 'noindex, nofollow';
      if (ok) redirectOk++;
      else {
        errors.push(
          `/go/${s.id} 302 检验失败：status=${res.status}, loc=${loc}, expected=${s.officialUrl}, cc=${cc}, rp=${rp}, xrt=${xrt}`
        );
      }
    }

    // 7c. 校验全部 106 个正式路由（含无尾斜杠）
    const titles = new Map();
    const descriptions = new Map();
    const pageAssets = new Set();
    const linkPairs = [];
    const htmlCache = new Map();

    for (const route of uniqueRoutes) {
      const res = await fetch(`${baseUrl}${route}`);
      check(res.status === 200, `路由 ${route} 预期 HTTP 200，实际 ${res.status}`);
      const html = await res.text();
      htmlCache.set(route, html);

      if (route !== '/') {
        const noSlash = route.replace(/\/+$/, '');
        const resNoSlash = await fetch(`${baseUrl}${noSlash}`);
        check(resNoSlash.status === 200, `无尾斜杠路由 ${noSlash} 预期 HTTP 200，实际 ${resNoSlash.status}`);
      }

      const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
      const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
      const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
      const h1Matches = html.match(/<h1[\s>]/gi) || [];
      const ldMatch = html.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);

      check(Boolean(titleMatch), `${route} 缺少 <title>`);
      check(Boolean(descMatch), `${route} 缺少 meta description`);
      check(Boolean(canonMatch), `${route} 缺少 canonical`);
      check(h1Matches.length === 1, `${route} 预期 1 个 <h1>，实际 ${h1Matches.length}`);
      check(Boolean(ldMatch), `${route} 缺少 JSON-LD 结构化数据`);
      if (ldMatch) {
        try {
          const ld = JSON.parse(ldMatch[1]);
          const types = (ld['@graph'] || []).map((n) => n['@type']);
          check(types.includes('Organization') && types.includes('WebSite'), `${route} 缺少 Organization/WebSite Schema`);
          check(types.includes('BreadcrumbList'), `${route} 缺少 BreadcrumbList Schema`);
          if (types.includes('FAQPage')) {
            check(/<section class="faq-section/.test(html), `${route} 含 FAQPage Schema 但页面未展示 FAQ 区块`);
          }
          if (aiCatUrlSet.has(route)) {
            check(types.includes('CollectionPage'), `${route} 分类合集页缺少 CollectionPage Schema`);
          }
          if (aiBrandUrlSet.has(route)) {
            check(types.includes('FAQPage'), `${route} 品牌详情页缺少 FAQPage Schema`);
            const faqCount = (html.match(/<details class="faq-item"/g) || []).length;
            check(faqCount >= 8, `${route} 品牌详情页 FAQ 展示不足 8 条（实际 ${faqCount}）`);
          }
          if (clientPlatUrlSet.has(route)) {
            check(types.includes('CollectionPage'), `${route} 客户端系统页缺少 CollectionPage Schema`);
          }
          if (clientDetailUrlSet.has(route)) {
            check(types.includes('FAQPage'), `${route} 客户端详情页缺少 FAQPage Schema`);
            const faqCount = (html.match(/<details class="faq-item"/g) || []).length;
            check(faqCount >= 8, `${route} 客户端详情页 FAQ 展示不足 8 条（实际 ${faqCount}）`);
          }
          if (clientTutUrlSet.has(route)) {
            check(/article-prev-next/.test(html), `${route} 独立教程页缺少上一篇/下一篇导航`);
            check(/返回 .* 详情页/.test(html), `${route} 独立教程页缺少返回客户端详情页按钮`);
          }
        } catch {
          errors.push(`${route} JSON-LD 解析失败`);
        }
      }

      if (titleMatch) {
        const t = titleMatch[1].trim();
        if (titles.has(t)) errors.push(`重复 <title>: "${t}" (${titles.get(t)} 与 ${route})`);
        titles.set(t, route);
      }
      if (descMatch) {
        const d = descMatch[1].trim();
        if (descriptions.has(d)) errors.push(`重复 meta description: ${descriptions.get(d)} 与 ${route}`);
        descriptions.set(d, route);
      }
      if (canonMatch) {
        const expectedCanon = `${SITE.domain}${route}`;
        check(canonMatch[1] === expectedCanon, `${route} canonical 不符：${canonMatch[1]} !== ${expectedCanon}`);
      }

      check(!/file:\/\/\//i.test(html), `${route} 包含非法 file:/// 路径`);
      check(!/<a[^>]+href=["'][^"']*sitemap\.xml["']/i.test(html), `${route} 前台不应暴露 sitemap.xml 点击入口`);
      check(!/\balert\s*\(|\bconfirm\s*\(/.test(html), `${route} 不应包含 alert/confirm 调用`);

      const mainMatch = html.match(/<main[\s\S]*?<\/main>/i);
      const mainText = mainMatch ? stripTags(mainMatch[0]) : '';
      check(mainText.length >= 450, `${route} 正文内容过短（${mainText.length} 字）`);

      if (route.startsWith('/articles/') && route !== '/articles/') {
        const faqAnswers = [...html.matchAll(/<p class="faq-answer">([\s\S]*?)<\/p>/gi)].map((m) =>
          stripTags(m[1])
        );
        const totalFaqChars = faqAnswers.reduce((sum, s) => sum + s.length, 0);
        check(faqAnswers.length >= 3, `${route} FAQ 数量少于 3 条`);
        check(totalFaqChars >= 200, `${route} FAQ 回答合计不足 200 字`);
      }

      for (const term of FORBIDDEN_RANK_TERMS) {
        if (html.includes(term)) {
          const idx = html.indexOf(term);
          const ctx = html.slice(Math.max(0, idx - 30), idx + term.length + 36);
          if (!/(禁止|不设|拒绝|不提供|不出售|不会|告别|而非|严禁|单一的|这类|「|出现.*拦截)/.test(ctx)) {
            errors.push(`${route} 疑似出现固定排名宣传词「${term}」: ${ctx}`);
          }
        }
      }

      for (const src of getAllAttrs(html, /<(?:img|script)\s+([^>]+)>/gi, 'src')) {
        if (!/^https?:/.test(src)) pageAssets.add(new URL(src, `${baseUrl}${route}`).pathname);
      }
      for (const href of getAllAttrs(html, /<link\s+([^>]*rel=["'](?:stylesheet|icon|manifest)["'][^>]*)>/gi, 'href')) {
        if (!/^https?:/.test(href)) pageAssets.add(new URL(href, `${baseUrl}${route}`).pathname);
      }
      for (const href of getAllAttrs(html, /<a\s+([^>]+)>/gi, 'href')) {
        if (/^(https?:|mailto:)/.test(href)) continue;
        linkPairs.push({ from: route, href });
      }
    }

    // 7d. 校验全部多页固定顺序与品牌一致（零随机排序）
    const expectedIdOrder = services.map((s) => s.id).join(',');
    const fullListPages = ['/recommendations/', '/rankings/2027/', '/brands/', '/reviews/', '/pricing/'];
    for (const p of fullListPages) {
      const html = htmlCache.get(p) || '';
      const ids = [...html.matchAll(/data-service-id="([^"]+)"/g)].map((m) => m[1]);
      check(ids.join(',') === expectedIdOrder, `${p} 品牌顺序与 services.json 固定顺序不一致：${ids.join(',')}`);
    }
    const homeIds = [...(htmlCache.get('/') || '').matchAll(/data-service-id="([^"]+)"/g)].map((m) => m[1]);
    check(
      homeIds.join(',') === expectedIdOrder,
      `首页 23 家顺序与 services.json 固定顺序不一致：${homeIds.join(',')}`
    );
    // 校验 Cloudflare Workers Static Assets _headers 合规，且不存在会触发 Error 100324 的绝对 URL _redirects
    const headersFile = await fs.readFile(path.join(DIST, '_headers'), 'utf8');
    check(headersFile.includes('Cache-Control:'), 'dist/_headers 缺少缓存配置');
    for (const line of headersFile.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (trimmed.startsWith('/')) {
        const starCount = (trimmed.match(/\*/g) || []).length;
        check(starCount <= 1, `dist/_headers 路径规则含多个通配符 *: ${trimmed}`);
      }
    }
    let hasRedirects = false;
    try {
      const redirectsFile = await fs.readFile(path.join(DIST, '_redirects'), 'utf8');
      hasRedirects = true;
      for (const line of redirectsFile.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        check(!/^https?:\/\//i.test(trimmed), `dist/_redirects 含 Workers Assets 禁用的绝对 URL 规则（代码 100324）: ${trimmed}`);
      }
    } catch {
      hasRedirects = false;
    }
    check(!hasRedirects, 'Workers Assets 模式下不应生成 dist/_redirects（规范域名 301 已移至 Worker 与 Cloudflare Redirect Rules）');
    const budgetIds = [...(htmlCache.get('/topics/budget-airports/') || '').matchAll(/data-service-id="([^"]+)"/g)].map(
      (m) => m[1]
    );
    check(
      budgetIds.join(',') === services.filter((s) => s.startingPriceNum <= 15).map((s) => s.id).join(','),
      `便宜机场专题顺序或筛选不符：${budgetIds.join(',')}`
    );

    // 7e. 验证所有静态资源 HTTP 200
    for (const assetPath of pageAssets) {
      const res = await fetch(`${baseUrl}${assetPath}`);
      check(res.status === 200, `静态资源 ${assetPath} 预期 HTTP 200，实际 ${res.status}`);
    }

    // 7f. 验证全站内部链接与 #anchor（跳过 /go/<id>，已单独做 302 验收）
    let checkedLinks = 0;
    for (const { from, href } of linkPairs) {
      checkedLinks++;
      if (href.startsWith('#')) {
        const id = href.slice(1);
        const srcHtml = htmlCache.get(from) || '';
        check(
          new RegExp(`id=["']${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`).test(srcHtml),
          `${from} 页内锚点 ${href} 找不到对应 id`
        );
        continue;
      }
      const targetUrl = new URL(href, `${baseUrl}${from}`);
      if (targetUrl.pathname.startsWith('/go/')) continue;
      const normPath = targetUrl.pathname.endsWith('/') ? targetUrl.pathname : `${targetUrl.pathname}/`;
      if (!htmlCache.has(normPath) && !htmlCache.has(targetUrl.pathname)) {
        const res = await fetch(targetUrl.toString());
        check(res.status === 200, `${from} 内部链接 ${href} 返回 HTTP ${res.status}`);
      }
      if (targetUrl.hash) {
        const targetHtml = htmlCache.get(normPath) || '';
        const id = targetUrl.hash.slice(1);
        check(
          new RegExp(`id=["']${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`).test(targetHtml),
          `${from} 跨页锚点 ${href} 目标页不存在 id="${id}"`
        );
      }
    }

    // 7g. 校验 app.js 无弹窗且无 Math.random
    const appJs = await fs.readFile(path.join(DIST, 'assets/app.js'), 'utf8');
    check(!/\balert\s*\(|\bconfirm\s*\(/.test(appJs), 'app.js 不得包含 alert/confirm');
    check(!/Math\.random/.test(appJs), 'app.js 严禁使用 Math.random 进行运行时随机排序');

    // 7h. 校验 server/offline-go-map.js 包含全部 23 家且映射准确
    const offlineRaw = await fs.readFile(path.join(ROOT, 'server/offline-go-map.js'), 'utf8');
    for (const s of services) {
      check(offlineRaw.includes(`"${s.id}": "${s.officialUrl}"`), `offline-go-map.js 缺失或篡改 ${s.id}`);
    }

    // 7i. 校验 sitemap.xml 与 robots.txt
    const sitemapRes = await fetch(`${baseUrl}/sitemap.xml`);
    check(sitemapRes.status === 200, 'sitemap.xml 必须返回 HTTP 200');
    const sitemapXml = await sitemapRes.text();
    const locCount = (sitemapXml.match(/<loc>/g) || []).length;
    check(locCount === uniqueRoutes.length, `sitemap.xml 预期 ${uniqueRoutes.length} 条 URL，实际 ${locCount}`);
    for (const route of uniqueRoutes) {
      check(sitemapXml.includes(`<loc>${SITE.domain}${route}</loc>`), `sitemap.xml 缺失 ${route}`);
    }

    const robotsRes = await fetch(`${baseUrl}/robots.txt`);
    const robotsTxt = await robotsRes.text();
    check(robotsRes.status === 200 && robotsTxt.includes(`Sitemap: ${SITE.domain}/sitemap.xml`), 'robots.txt Sitemap 异常');
    check(!/Disallow:\s*\/articles\//.test(robotsTxt), 'robots.txt 不得屏蔽 /articles/');

    if (errors.length > 0) {
      console.error(`[verify] 失败！共发现 ${errors.length} 项问题：`);
      for (const e of errors) console.error('  -', e);
      process.exitCode = 1;
    } else {
      console.log(
        `[verify] 全站验收通过！已校验：\n` +
          `  - 正式路由（含无尾斜杠）：${uniqueRoutes.length} 页（含 23 份档案 + 23 份独立测评）\n` +
          `  - 静态资源 HTTP 200：${pageAssets.size} 个\n` +
          `  - 内部链接/锚点：${checkedLinks} 条零错误\n` +
          `  - /go/<id> 服务端 HTTP 302 精确跳转：${redirectOk} / 23（含完整哈希邀请码与安全头）\n` +
          `  - dist/ AFF 泄露扫描：0 处泄露\n` +
          `  - sitemap.xml：${locCount} 条全部收录\n` +
          `  - 固定顺序一致性：首页/推荐/2027榜/档案/测评/价格/便宜专题 100% 与 services.json 一致`
      );
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

run().catch((err) => {
  console.error('[verify] 执行异常：', err);
  process.exit(1);
});
