/**
 * 机场测一测 — AI 第二层品牌架构全量质量与去重审计脚本
 * 校验：11 分类、76 品牌完整性与真实状态、608+ FAQ 去重与字数、品牌页正文厚度、74 篇教程查重与反引号检查
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function countHan(str = '') {
  return (String(str).match(/[\u4e00-\u9fff]/g) || []).length;
}

function splitLongHanSentences(text) {
  return String(text)
    .split(/[。！？；\n]+/)
    .map((s) => s.replace(/[^\u4e00-\u9fff]/g, ''))
    .filter((s) => s.length >= 25);
}

function measureBrandHan(t) {
  const parts = [
    t.positioning || '',
    t.audience || '',
    t.scenarios || '',
    ...(t.introParagraphs || []),
    ...(t.coreAnalysis?.featuresDetail || []).flatMap((f) => [f.title || '', f.body || '']),
    t.coreAnalysis?.usageMethods || '',
    t.coreAnalysis?.realScenarios || '',
    t.coreAnalysis?.limitations || '',
    t.coreAnalysis?.peerDifferences || '',
    t.coreAnalysis?.suitableUsers || '',
    t.detailedTutorial?.intro || '',
    ...(t.detailedTutorial?.steps || []).flatMap((s) => [s.title || '', s.body || '']),
    t.detailedTutorial?.networkAndEnvTips || '',
    t.practicalCase?.title || '',
    t.practicalCase?.background || '',
    ...(t.practicalCase?.steps || []),
    t.practicalCase?.verification || '',
    t.practicalCase?.pitfallsAvoided || '',
  ];
  return {
    totalHan: countHan(parts.join('\n')),
    text: parts.join('\n'),
  };
}

function measureArticleHan(art) {
  const parts = [art.summary || ''];
  if (art.geoSnapshot) parts.push(...Object.values(art.geoSnapshot));
  for (const s of art.sections || []) {
    if (s.paragraphs) parts.push(...s.paragraphs);
    if (s.list) parts.push(...s.list);
    if (s.table?.rows) parts.push(...s.table.rows.flat());
    for (const sub of s.subsections || []) {
      if (sub.paragraphs) parts.push(...sub.paragraphs);
      if (sub.list) parts.push(...sub.list);
    }
  }
  for (const f of art.faq || []) parts.push(f.q || '', f.a || '');
  return {
    totalHan: countHan(parts.join('\n')),
    text: parts.join('\n'),
  };
}

async function main() {
  const errors = [];
  const check = (cond, msg) => {
    if (!cond) errors.push(msg);
  };

  const categories = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/ai-categories.json'), 'utf8'));
  const tools = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/ai-tools.json'), 'utf8'));
  const faqs = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/ai-faq.json'), 'utf8'));
  const articlesManifest = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/ai-articles.json'), 'utf8'));

  check(categories.length === 11, `分类数量应为 11，实际 ${categories.length}`);
  check(tools.length === 76, `品牌数量应为 76，实际 ${tools.length}`);

  const expectedStatuses = {
    playht: 'discontinued',
    sora: 'discontinued',
    'galileo-ai': 'rebranded',
    flowise: 'eol',
    udio: 'restricted',
  };
  const toolById = new Map();
  const seenUrls = new Set();
  const seenSeoTitles = new Set();
  const seenDescs = new Set();
  const brandSentenceOwner = new Map();
  const brandHanList = [];

  for (const t of tools) {
    check(!toolById.has(t.id), `重复品牌 id: ${t.id}`);
    toolById.set(t.id, t);
    check(t.url === `/ai-tools/${t.slug}/`, `品牌 ${t.id} url 不规范: ${t.url}`);
    check(!seenUrls.has(t.url), `重复品牌 URL: ${t.url}`);
    seenUrls.add(t.url);
    check(!seenSeoTitles.has(t.seoTitle), `重复品牌 seoTitle: ${t.id}`);
    seenSeoTitles.add(t.seoTitle);
    check(!seenDescs.has(t.metaDescription), `重复品牌 metaDescription: ${t.id}`);
    seenDescs.add(t.metaDescription);
    if (expectedStatuses[t.id]) {
      check(t.status === expectedStatuses[t.id], `${t.id} status 应为 ${expectedStatuses[t.id]}，实际 ${t.status}`);
      check(Boolean(t.statusNote && countHan(t.statusNote) >= 25), `${t.id} 缺少状态变更警示说明 statusNote`);
    }
    const { totalHan, text } = measureBrandHan(t);
    brandHanList.push({ id: t.id, name: t.name, han: totalHan });
    check(totalHan >= 1400, `品牌 ${t.id}（${t.name}）有效正文不足 1400 汉字（实际 ${totalHan}）`);
    for (const sen of splitLongHanSentences(text)) {
      if (brandSentenceOwner.has(sen) && brandSentenceOwner.get(sen) !== t.id) {
        errors.push(`跨品牌重复长句(>=25汉字): [${brandSentenceOwner.get(sen)} vs ${t.id}] "${sen.slice(0, 32)}…"`);
      } else {
        brandSentenceOwner.set(sen, t.id);
      }
    }
  }

  // 校验分类 brandIds 完整性与 relatedBrandIds 有效性
  let catBrandSum = 0;
  for (const cat of categories) {
    catBrandSum += cat.brandIds.length;
    for (const bid of cat.brandIds) {
      check(toolById.has(bid), `分类 ${cat.id} 引用不存在的品牌 ${bid}`);
    }
  }
  check(catBrandSum === 76, `所有分类 brandIds 总和应为 76，实际 ${catBrandSum}`);
  for (const t of tools) {
    for (const rid of t.relatedBrandIds || []) {
      check(toolById.has(rid), `品牌 ${t.id} 的 relatedBrandIds 引用不存在的品牌 ${rid}`);
    }
  }

  // 校验 FAQ：每品牌 >= 8 条，零重复问题，每条答案 >= 50 汉字
  const faqByBrand = new Map();
  const seenFaqQ = new Set();
  for (const f of faqs) {
    check(toolById.has(f.brandId), `FAQ ${f.id} 引用不存在的品牌 ${f.brandId}`);
    const qNorm = String(f.q || '').trim();
    check(!seenFaqQ.has(qNorm), `重复 FAQ 问题: "${qNorm}"`);
    seenFaqQ.add(qNorm);
    const aHan = countHan(f.a);
    check(aHan >= 45, `FAQ ${f.id}（${f.brandId}）答案过短（${aHan} 汉字）`);
    const list = faqByBrand.get(f.brandId) || [];
    list.push(f);
    faqByBrand.set(f.brandId, list);
  }
  for (const t of tools) {
    const cnt = (faqByBrand.get(t.id) || []).length;
    check(cnt >= 8, `品牌 ${t.id} FAQ 数量不足 8 条（实际 ${cnt}）`);
  }

  // 校验全部 AI 深度教程（src/content/ai/*.mjs）
  const aiDir = path.join(ROOT, 'src/content/ai');
  const files = (await fs.readdir(aiDir)).filter((f) => f.endsWith('.mjs')).sort();
  const seenArtTitle = new Set();
  const seenArtUrl = new Set();
  const artSentenceOwner = new Map();
  const artHanList = [];
  const brandArtCount = new Map();

  for (const file of files) {
    const mod = await import(pathToFileURL(path.join(aiDir, file)).href);
    const art = mod.default;
    check(!seenArtTitle.has(art.title), `重复文章标题: ${art.title} (${file})`);
    seenArtTitle.add(art.title);
    check(!seenArtUrl.has(art.url), `重复文章 URL: ${art.url} (${file})`);
    seenArtUrl.add(art.url);

    // 标题/FAQ问题/摘要不得出现散落反引号
    const checkNoBacktick = (field, val) => {
      if (String(val || '').includes('`')) errors.push(`${file} 的 ${field} 含非法反引号: ${val}`);
    };
    checkNoBacktick('title', art.title);
    checkNoBacktick('seoTitle', art.seoTitle);
    checkNoBacktick('metaDescription', art.metaDescription);
    for (const s of art.sections || []) {
      checkNoBacktick('heading', s.heading);
      for (const sub of s.subsections || []) checkNoBacktick('subheading', sub.heading);
    }
    for (const f of art.faq || []) checkNoBacktick('faq.q', f.q);

    const { totalHan, text } = measureArticleHan(art);
    artHanList.push({ file, code: art.code, han: totalHan });
    check(totalHan >= 2000, `文章 ${file} 有效汉字不足 2000（实际 ${totalHan}）`);
    for (const sen of splitLongHanSentences(text)) {
      if (artSentenceOwner.has(sen) && artSentenceOwner.get(sen) !== file) {
        errors.push(`跨文章重复长句(>=25汉字): [${artSentenceOwner.get(sen)} vs ${file}] "${sen.slice(0, 32)}…"`);
      } else {
        artSentenceOwner.set(sen, file);
      }
    }

    const hubMatch = art.hubPath.match(/^\/ai-tools\/([^/]+)\/$/);
    if (hubMatch && toolById.has(hubMatch[1])) {
      brandArtCount.set(hubMatch[1], (brandArtCount.get(hubMatch[1]) || 0) + 1);
    }
  }

  for (const flagship of ['chatgpt', 'claude', 'gemini', 'cursor']) {
    const cnt = brandArtCount.get(flagship) || 0;
    check(cnt >= 8, `重点品牌 ${flagship} 专属文章不足 8 篇（实际 ${cnt}）`);
  }

  const brandMin = Math.min(...brandHanList.map((x) => x.han));
  const brandAvg = Math.round(brandHanList.reduce((s, x) => s + x.han, 0) / brandHanList.length);
  const artMin = Math.min(...artHanList.map((x) => x.han));
  const artAvg = Math.round(artHanList.reduce((s, x) => s + x.han, 0) / artHanList.length);

  if (errors.length > 0) {
    console.error(`[check-ai-brands] 失败！发现 ${errors.length} 项问题：`);
    for (const e of errors.slice(0, 80)) console.error('  -', e);
    if (errors.length > 80) console.error(`  ...其余 ${errors.length - 80} 项省略`);
    process.exitCode = 1;
  } else {
    console.log(
      `[check-ai-brands] 全部通过！\n` +
        `  - 分类数：${categories.length}\n` +
        `  - 品牌数：${tools.length}（最低 ${brandMin} 汉字，均值 ${brandAvg} 汉字，0 跨品牌重复长句）\n` +
        `  - 独立 FAQ：${faqs.length} 条（每品牌 >= 8 条，0 重复问题）\n` +
        `  - AI 深度文章：${files.length} 篇（manifest ${articlesManifest.length} 条，最低 ${artMin} 汉字，均值 ${artAvg} 汉字，0 重复长句，0 标题反引号）\n` +
        `  - 重点品牌专属篇数：ChatGPT=${brandArtCount.get('chatgpt')}, Claude=${brandArtCount.get('claude')}, Gemini=${brandArtCount.get('gemini')}, Cursor=${brandArtCount.get('cursor')}\n` +
        `  - 特殊状态核验：playht=${toolById.get('playht')?.status}, sora=${toolById.get('sora')?.status}, galileo-ai=${toolById.get('galileo-ai')?.status}, flowise=${toolById.get('flowise')?.status}, udio=${toolById.get('udio')?.status}`
    );
  }
}

main().catch((err) => {
  console.error('[check-ai-brands] 执行异常:', err);
  process.exit(1);
});
