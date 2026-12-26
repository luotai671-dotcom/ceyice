/**
 * 机场测一测 — 汇总 11 组 AI 品牌分片为正式 JSON 数据层，并同步生成 src/data/ai-articles.json
 * 用法：node scripts/assemble-ai-data.mjs
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SHARD_DIR = path.join(ROOT, 'src/data/_ai-shards');

function countHan(str = '') {
  return (String(str).match(/[\u4e00-\u9fff]/g) || []).length;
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
  return countHan(parts.join('\n'));
}

async function main() {
  const categories = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/ai-categories.json'), 'utf8'));
  const allTools = [];
  const allFaqs = [];

  for (const cat of categories) {
    const toolsPath = path.join(SHARD_DIR, `${cat.id}.tools.json`);
    const faqPath = path.join(SHARD_DIR, `${cat.id}.faq.json`);
    const catTools = JSON.parse(await fs.readFile(toolsPath, 'utf8'));
    const catFaqs = JSON.parse(await fs.readFile(faqPath, 'utf8'));
    allTools.push(...catTools);
    allFaqs.push(...catFaqs);
  }

  // 按 ai-categories.json 的顺序重新排列 tools 与 faqs，保证输出确定性
  const catOrder = new Map(categories.map((c, idx) => [c.id, idx]));
  const brandOrder = new Map();
  for (const cat of categories) {
    cat.brandIds.forEach((bid, idx) => brandOrder.set(bid, catOrder.get(cat.id) * 100 + idx));
  }

  allTools.sort((a, b) => (brandOrder.get(a.id) ?? 9999) - (brandOrder.get(b.id) ?? 9999));
  allFaqs.sort((a, b) => (brandOrder.get(a.brandId) ?? 9999) - (brandOrder.get(b.brandId) ?? 9999) || String(a.id).localeCompare(String(b.id)));

  // 写入正式 JSON
  await fs.writeFile(path.join(ROOT, 'src/data/ai-tools.json'), JSON.stringify(allTools, null, 2) + '\n', 'utf8');
  await fs.writeFile(path.join(ROOT, 'src/data/ai-faq.json'), JSON.stringify(allFaqs, null, 2) + '\n', 'utf8');

  // 从 src/content/ai/*.mjs 生成 src/data/ai-articles.json
  const toolIds = new Set(allTools.map((t) => t.id));
  const catIds = new Set(categories.map((c) => c.id));
  const aiDir = path.join(ROOT, 'src/content/ai');
  const files = (await fs.readdir(aiDir)).filter((f) => f.endsWith('.mjs')).sort();

  const articlesManifest = [];
  for (const file of files) {
    const mod = await import(pathToFileURL(path.join(aiDir, file)).href);
    const art = mod.default;
    if (!art?.url) continue;

    // 从 hubPath 推断主归属 brandId 与 categoryId
    const hubMatch = art.hubPath.match(/^\/ai-tools\/([^/]+)\/$/);
    const hubSlug = hubMatch ? hubMatch[1] : '';
    let categoryId = 'general-chat';
    let primaryBrandId = null;
    const brandIds = [];

    if (toolIds.has(hubSlug)) {
      primaryBrandId = hubSlug;
      brandIds.push(hubSlug);
      const t = allTools.find((x) => x.id === hubSlug);
      if (t) categoryId = t.categoryId;
    } else if (catIds.has(hubSlug)) {
      categoryId = hubSlug;
    }

    // 根据文章 URL / 标题 / 分类自动补充交叉关联 brandIds
    const textHay = `${art.url} ${art.title} ${art.category} ${art.summary}`.toLowerCase();
    for (const tool of allTools) {
      if (tool.id === primaryBrandId) continue;
      const slugNorm = tool.id.replaceAll('-', ' ');
      const hitById = tool.id.length >= 4 && textHay.includes(tool.id);
      const hitByName = tool.name && tool.name.length >= 2 && textHay.includes(tool.name.toLowerCase());
      const hitBySlugSpaced = slugNorm.length >= 5 && textHay.includes(slugNorm);
      if ((hitById || hitByName || hitBySlugSpaced) && brandIds.length < 6) {
        if (!['canva'].includes(tool.id) || (tool.id === 'canva' && categoryId === 'office')) {
          if (!brandIds.includes(tool.id)) brandIds.push(tool.id);
        }
      }
    }

    articlesManifest.push({
      id: art.code || file.replace(/\.mjs$/, ''),
      code: art.code,
      file,
      url: art.url,
      hubPath: art.hubPath,
      title: art.title,
      summary: art.summary,
      categoryId,
      primaryBrandId,
      brandIds,
      badge: art.badge || art.category,
      verifiedAt: art.verifiedAt || '2026-12-26',
      effectiveHanChars: measureArticleHan(art),
    });
  }

  articlesManifest.sort((a, b) => a.categoryId.localeCompare(b.categoryId) || String(a.code).localeCompare(String(b.code)));
  await fs.writeFile(path.join(ROOT, 'src/data/ai-articles.json'), JSON.stringify(articlesManifest, null, 2) + '\n', 'utf8');

  console.log(
    `[assemble-ai-data] 完成：\n` +
      `  - ai-categories.json: ${categories.length} 个分类\n` +
      `  - ai-tools.json: ${allTools.length} 个品牌\n` +
      `  - ai-faq.json: ${allFaqs.length} 条 FAQ\n` +
      `  - ai-articles.json: ${articlesManifest.length} 篇深度文章`
  );
}

main().catch((err) => {
  console.error('[assemble-ai-data] 失败:', err);
  process.exit(1);
});
