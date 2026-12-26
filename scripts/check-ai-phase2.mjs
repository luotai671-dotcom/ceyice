/**
 * 第二阶段 AI 工具 11 大分类 43 篇独立深度教学文章全量质检脚本
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const AI_DIR = path.join(ROOT, 'src/content/ai');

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

function get4Grams(text) {
  const clean = hanOnly(text);
  const set = new Set();
  for (let i = 0; i <= clean.length - 4; i++) {
    set.add(clean.slice(i, i + 4));
  }
  return set;
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}

const files = (await fs.readdir(AI_DIR)).filter((f) => f.endsWith('.mjs')).sort();
const articles = [];
for (const f of files) {
  const mod = (await import(pathToFileURL(path.join(AI_DIR, f)).href)).default;
  articles.push({ file: f, ...mod });
}

const errors = [];
const seen = {
  code: new Map(),
  url: new Map(),
  title: new Map(),
  seoTitle: new Map(),
  metaDescription: new Map(),
  firstSentence: new Map(),
  lastSentence: new Map(),
};
const hubCounts = new Map();
const sentenceOwners = new Map();
const dupSentences = [];
const gramList = [];
const summaryRows = [];

for (const art of articles) {
  const body = collectBodyText(art);
  const bodyHan = hanCount(body);
  const secCount = (art.sections || []).length;
  const faqCount = (art.faq || []).length;
  const relCount = (art.relatedLinks || []).length;
  const hasTableOrList = (art.sections || []).some(
    (s) => Boolean(s.table) || (Array.isArray(s.list) && s.list.length > 0) || (s.subsections || []).some((sub) => Array.isArray(sub.list) && sub.list.length > 0)
  );

  hubCounts.set(art.hubPath, (hubCounts.get(art.hubPath) || 0) + 1);
  summaryRows.push({ code: art.code, file: art.file, hub: art.hubPath, url: art.url, bodyHan, secCount, faqCount, relCount, title: art.title });

  if (bodyHan < 2000) errors.push(`${art.file}: 正文有效汉字 ${bodyHan} < 2000`);
  if (!art.geoSnapshot || !art.geoSnapshot.whatIsIt) errors.push(`${art.file}: 缺少 geoSnapshot`);
  if (secCount < 6) errors.push(`${art.file}: 章节数 ${secCount} < 6`);
  if (!hasTableOrList) errors.push(`${art.file}: 缺少表格或步骤清单`);
  if (faqCount < 4) errors.push(`${art.file}: FAQ 数量 ${faqCount} < 4`);
  for (const f of art.faq || []) {
    if (hanCount(f.a) < 40) errors.push(`${art.file}: FAQ 回答过短 (${hanCount(f.a)}字): ${f.q}`);
  }
  if (relCount < 4) errors.push(`${art.file}: relatedLinks 数量 ${relCount} < 4`);
  if (/详情与使用指南/.test(art.title || '')) errors.push(`${art.file}: 标题命中禁用公式「详情与使用指南」`);

  for (const field of ['code', 'url', 'title', 'seoTitle', 'metaDescription']) {
    const val = String(art[field] || '').trim();
    if (!val) errors.push(`${art.file}: 缺少 ${field}`);
    else if (seen[field].has(val)) errors.push(`重复 ${field}: ${art.file} 与 ${seen[field].get(val)} (${val})`);
    else seen[field].set(val, art.file);
  }

  const firstPara = art.sections?.[0]?.paragraphs?.[0] || '';
  const firstSent = hanOnly(firstPara.split(/[。！？]/)[0]);
  const lastSec = art.sections?.[art.sections.length - 1];
  const lastPara = lastSec?.paragraphs?.[lastSec.paragraphs.length - 1] || '';
  const lastSent = hanOnly(lastPara.split(/[。！？]/).filter(Boolean).pop() || '');
  if (firstSent.length >= 12) {
    if (seen.firstSentence.has(firstSent)) errors.push(`雷同开篇首句: ${art.file} 与 ${seen.firstSentence.get(firstSent)}`);
    else seen.firstSentence.set(firstSent, art.file);
  }
  if (lastSent.length >= 12) {
    if (seen.lastSentence.has(lastSent)) errors.push(`雷同结尾末句: ${art.file} 与 ${seen.lastSentence.get(lastSent)}`);
    else seen.lastSentence.set(lastSent, art.file);
  }

  // 重复长句检测（>= 25 连续汉字）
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

  gramList.push({ file: art.file, grams: get4Grams(body) });
}

// 4-gram Jaccard 相似度检测
let maxSim = 0;
let maxPair = null;
let sumSim = 0;
let pairCount = 0;
const highPairs = [];
for (let i = 0; i < gramList.length; i++) {
  for (let j = i + 1; j < gramList.length; j++) {
    const sim = jaccard(gramList[i].grams, gramList[j].grams);
    sumSim += sim;
    pairCount++;
    if (sim > maxSim) {
      maxSim = sim;
      maxPair = [gramList[i].file, gramList[j].file];
    }
    if (sim >= 0.04) {
      highPairs.push({ a: gramList[i].file, b: gramList[j].file, sim: Number((sim * 100).toFixed(2)) });
    }
  }
}

// 分类数量检查
const requiredHubs = [
  ['/ai-tools/chatgpt/', 3],
  ['/ai-tools/claude/', 3],
  ['/ai-tools/gemini/', 3],
  ['/ai-tools/perplexity/', 3],
  ['/ai-tools/cursor/', 3],
  ['/ai-tools/github-copilot/', 2],
  ['/ai-tools/codex/', 2],
  ['/ai-tools/coding/', 3],
  ['/ai-tools/image/', 3],
  ['/ai-tools/video/', 3],
  ['/ai-tools/voice/', 3],
  ['/ai-tools/office/', 3],
  ['/ai-tools/writing/', 3],
  ['/ai-tools/design/', 3],
  ['/ai-tools/productivity/', 3],
];
for (const [hub, minN] of requiredHubs) {
  const actual = hubCounts.get(hub) || 0;
  if (actual < minN) errors.push(`分类 ${hub} 预期 >= ${minN} 篇，实际 ${actual} 篇`);
}

if (articles.length !== 43) errors.push(`预期 43 篇文章，实际 ${articles.length}`);
if (dupSentences.length > 0) {
  errors.push(`发现 ${dupSentences.length} 处跨文章重复长句（>=25 汉字）`);
}

const totalHan = summaryRows.reduce((s, r) => s + r.bodyHan, 0);
const minHan = Math.min(...summaryRows.map((r) => r.bodyHan));
const maxHan = Math.max(...summaryRows.map((r) => r.bodyHan));
const avgHan = Math.round(totalHan / summaryRows.length);

console.log(`=== AI 第二阶段 43 篇质检报告 ===`);
console.log(`总篇数: ${articles.length} | 总有效汉字: ${totalHan} | 最低: ${minHan} | 最高: ${maxHan} | 平均: ${avgHan}`);
console.log(`两两比对: ${pairCount} 对 | 平均 4-gram 相似度: ${((sumSim / pairCount) * 100).toFixed(3)}% | 最高: ${(maxSim * 100).toFixed(3)}% (${maxPair ? maxPair.join(' vs ') : '-'})`);
console.log(`跨文章重复长句 (>=25汉字): ${dupSentences.length}`);
if (dupSentences.length) console.log(dupSentences.slice(0, 15));
if (highPairs.length) console.log(`较高相似度对 (>=4%):`, highPairs.slice(0, 10));
console.log(`\n分类分布:`);
for (const [hub, cnt] of [...hubCounts.entries()].sort()) {
  console.log(`  ${hub.padEnd(28)} ${cnt} 篇`);
}
console.log(`\n逐篇字数明细:`);
for (const r of summaryRows) {
  console.log(`  ${r.code.padEnd(11)} | ${String(r.bodyHan).padStart(4)} 字 | ${r.secCount}节/${r.faqCount}FAQ/${r.relCount}链 | ${r.file}`);
}

if (errors.length) {
  console.error(`\n[check-ai-phase2] 未通过！共 ${errors.length} 项问题：`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log(`\n[check-ai-phase2] 43 / 43 全部通过！`);
