/**
 * 第三阶段全站 AI 知识库（67 页 = 1 导航首页 + 15 分类页 + 43 教程 + 1 AI 客户端中心 + 6 平台教程 + 1 AI FAQ）
 * 全量质量、字数、去重、SEO/GEO 与内链验收脚本
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const hanCount = (s) => (String(s || '').match(/[\u4e00-\u9fff]/g) || []).length;
const hanOnly = (s) => String(s || '').replace(/[^\u4e00-\u9fff]/g, '');

function collectBodyText(art) {
  const parts = [];
  for (const sec of art.sections || []) {
    for (const p of sec.paragraphs || []) parts.push(p);
    for (const li of sec.list || []) parts.push(li);
    if (sec.table) {
      for (const row of sec.table.rows || []) {
        for (const c of row) parts.push(c);
      }
    }
    for (const sub of sec.subsections || []) {
      for (const p of sub.paragraphs || []) parts.push(p);
      for (const li of sub.list || []) parts.push(li);
    }
  }
  return parts.join('\n');
}

async function loadDir(relDir) {
  const full = path.join(ROOT, relDir);
  const files = (await fs.readdir(full)).filter((f) => f.endsWith('.mjs')).sort();
  const out = [];
  for (const f of files) {
    const mod = (await import(pathToFileURL(path.join(full, f)).href)).default;
    out.push({ dir: relDir, file: f, ...mod });
  }
  return out;
}

const aiToolArticles = await loadDir('src/content/ai');
const aiClientArticles = await loadDir('src/content/ai-clients');
const allAiLong = [...aiToolArticles, ...aiClientArticles];

const errors = [];
const sentenceOwners = new Map();
const dupSentences = [];
const seenTitles = new Map();
const seenUrls = new Map();
const seenCodes = new Map();
const seenDescs = new Map();
const seenOpenings = new Map();
const seenClosings = new Map();

console.log(`=== 第三阶段 AI 知识库全量质检（共 ${allAiLong.length} 篇长文）===`);

for (const art of allAiLong) {
  const isClient = art.dir === 'src/content/ai-clients';
  const isFaq = art.url === '/ai-faq/';
  const body = collectBodyText(art);
  const bodyHan = hanCount(body);
  const minRequired = isFaq ? 2800 : isClient ? 2000 : 2000;
  if (bodyHan < minRequired) errors.push(`${art.file}: bodyHan=${bodyHan} < ${minRequired}`);
  if (/详情与使用指南/.test(art.title || '')) errors.push(`${art.file}: 标题命中禁用公式`);
  if (!art.geoSnapshot || !art.geoSnapshot.whatIsIt || !art.geoSnapshot.basis || !art.geoSnapshot.unknowns) {
    errors.push(`${art.file}: geoSnapshot 不完整（需区分定义/依据/待核验）`);
  }
  if ((art.relatedLinks || []).length < 4) errors.push(`${art.file}: relatedLinks < 4`);
  if (isFaq && (art.faq || []).length < 10) errors.push(`${art.file}: FAQ 数量 ${(art.faq || []).length} < 10`);

  for (const [map, val, name] of [
    [seenTitles, art.title, 'title'],
    [seenUrls, art.url, 'url'],
    [seenCodes, art.code, 'code'],
    [seenDescs, art.metaDescription, 'metaDescription'],
  ]) {
    if (!val) errors.push(`${art.file}: 缺少 ${name}`);
    else if (map.has(val)) errors.push(`重复 ${name}: ${art.file} vs ${map.get(val)}`);
    else map.set(val, art.file);
  }

  const firstPara = art.sections?.[0]?.paragraphs?.[0] || '';
  const firstSent = hanOnly(firstPara.split(/[。！？]/)[0]);
  const lastSec = art.sections?.[art.sections.length - 1];
  const lastPara = lastSec?.paragraphs?.[lastSec.paragraphs.length - 1] || '';
  const lastSent = hanOnly(lastPara.split(/[。！？]/).filter(Boolean).pop() || '');
  if (firstSent.length >= 12) {
    if (seenOpenings.has(firstSent)) errors.push(`雷同开篇首句: ${art.file} vs ${seenOpenings.get(firstSent)}`);
    else seenOpenings.set(firstSent, art.file);
  }
  if (lastSent.length >= 12) {
    if (seenClosings.has(lastSent)) errors.push(`雷同结尾末句: ${art.file} vs ${seenClosings.get(lastSent)}`);
    else seenClosings.set(lastSent, art.file);
  }

  for (const seg of body.split(/[。！？；\n]/)) {
    const c = hanOnly(seg);
    if (c.length >= 25) {
      if (sentenceOwners.has(c) && sentenceOwners.get(c) !== art.file) {
        dupSentences.push({ a: sentenceOwners.get(c), b: art.file, text: c.slice(0, 60) });
      } else {
        sentenceOwners.set(c, art.file);
      }
    }
  }
}

if (dupSentences.length) {
  errors.push(`跨 50 篇 AI 长文发现 ${dupSentences.length} 处重复长句 (>=25汉字)`);
  console.log(dupSentences.slice(0, 10));
}

// 核验新生成的 7 篇明细
console.log(`\n新增 7 篇 AI 客户端与常见问题知识库明细:`);
for (const art of aiClientArticles) {
  console.log(
    `  ${art.code.padEnd(13)} | ${String(hanCount(collectBodyText(art))).padStart(4)} 字 | ${(art.sections || []).length}节/${(art.faq || []).length}FAQ/${(art.relatedLinks || []).length}链 | ${art.url}`
  );
}

// 校验全部 67 个 AI 相关 dist HTML 页面 SEO/GEO
const aiRoutes = [
  '/ai-tools/',
  '/ai-clients/',
  '/ai-faq/',
  ...[
    'chatgpt', 'claude', 'gemini', 'perplexity', 'cursor', 'github-copilot', 'codex',
    'coding', 'image', 'video', 'voice', 'office', 'writing', 'design', 'productivity',
  ].map((s) => `/ai-tools/${s}/`),
  ...allAiLong.map((a) => a.url),
];
const uniqueAiRoutes = [...new Set(aiRoutes)];
for (const r of uniqueAiRoutes) {
  const f = path.join(DIST, r.replace(/^\/+|\/+$/g, ''), 'index.html');
  try {
    const html = await fs.readFile(f, 'utf8');
    if (!/<h1[\s>]/i.test(html)) errors.push(`DIST ${r}: 缺少 h1`);
    if (!/<link rel="canonical"/.test(html)) errors.push(`DIST ${r}: 缺少 canonical`);
    if (!html.includes('"@type":"BreadcrumbList"')) errors.push(`DIST ${r}: 缺少 BreadcrumbList`);
    if (!html.includes('2026-12-25')) errors.push(`DIST ${r}: 缺少核验日期 2026-12-25`);
    const bodyMatch = html.match(/<main[\s\S]*?<\/main>/i);
    const bodyLen = bodyMatch ? hanCount(bodyMatch[0].replace(/<[^>]+>/g, '')) : 0;
    if (bodyLen < 450) errors.push(`DIST ${r}: 渲染正文汉字不足 (${bodyLen})`);
  } catch {
    errors.push(`DIST ${r}: 文件不存在 ${f}`);
  }
}

const totalAiLongHan = allAiLong.reduce((s, a) => s + hanCount(collectBodyText(a)), 0);
console.log(`\n全库汇总: AI长文=${allAiLong.length} 篇（总有效汉字=${totalAiLongHan}） | AI相关独立HTML页面=${uniqueAiRoutes.length} 页 | 重复长句=${dupSentences.length}`);

if (errors.length) {
  console.error(`\n[check-ai-phase3] 未通过！共 ${errors.length} 项问题：`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log(`\n[check-ai-phase3] 全部 ${uniqueAiRoutes.length} 个 AI 页面 / ${allAiLong.length} 篇长文质检通过！`);
