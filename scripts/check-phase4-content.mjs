/**
 * 第四阶段 72 篇独立长文内容完整性、有效字数、FAQ 与跨库查重检查程序
 * 同时执行与第三阶段 46 篇及第一阶段 20 篇的跨阶段重复句与 8-gram 查重！
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { RESEARCH_QUESTIONS } from '../data/research-questions.mjs';
import { ALL_NAV_ITEMS } from '../data/site.mjs';
import { AI_CATEGORIES } from '../data/ai-categories.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const AUDIT_OUT =
  'C:\\Users\\ASUS\\.gemini\\antigravity\\brain\\66075994-36c0-4f78-a9bc-8b920282945b\\scratch\\phase4-audit.json';

const HAN_RE = /[\u4e00-\u9fff]/g;
const hanOnly = (s = '') => (String(s).match(HAN_RE) || []).join('');
const countHan = (s = '') => (String(s).match(HAN_RE) || []).length;

function extractBodyChunks(doc) {
  const chunks = [];
  for (const sec of doc.sections || []) {
    for (const p of sec.paragraphs || []) chunks.push(p);
    for (const li of sec.list || []) chunks.push(li);
    for (const sub of sec.subsections || []) {
      for (const p of sub.paragraphs || []) chunks.push(p);
      for (const li of sub.list || []) chunks.push(li);
    }
    if (sec.table && Array.isArray(sec.table.rows)) {
      for (const row of sec.table.rows) {
        for (const cell of row) chunks.push(cell);
      }
    }
  }
  return chunks;
}

function buildShingles(text, k = 8) {
  const clean = hanOnly(text);
  const set = new Set();
  for (let i = 0; i <= clean.length - k; i++) set.add(clean.slice(i, i + k));
  return set;
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  const [small, large] = a.size < b.size ? [a, b] : [b, a];
  for (const x of small) if (large.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}

function extractSentences(chunks) {
  const out = [];
  for (const c of chunks) {
    for (const part of String(c).split(/[。！？；\n]+/)) {
      const h = hanOnly(part);
      if (h.length >= 25) out.push(h);
    }
  }
  return out;
}

async function loadDir(relDir) {
  const full = path.join(ROOT, relDir);
  let files = [];
  try {
    files = (await fs.readdir(full)).filter((f) => f.endsWith('.mjs')).sort();
  } catch {
    return [];
  }
  const items = [];
  for (const f of files) {
    const mod = await import(`${pathToFileURL(path.join(full, f)).href}?t=${Date.now()}`);
    if (mod.default) items.push({ file: `${relDir}/${f}`, doc: mod.default });
  }
  return items;
}

const FORBIDDEN_RANK_WORDS = [
  '固定第1名', '固定第 1 名', '固定第2名', '固定第7名', '固定席位', '第3—6名固定池', '年度主推席位', '永久主推',
];

const FABRICATED_PATTERNS = [
  { name: '虚构在线率百分比', re: /99\.\d+%\s*(在线率|可用率|SLA|稳定)/ },
  { name: '虚构具体延迟数值', re: /(实测|平均|晚高峰|测得).{0,8}\d{1,3}\s*ms/i },
  { name: '虚构具体带宽速度', re: /(实测|跑满|测得|下载速度|峰值).{0,8}\d{2,4}\s*Mbps/i },
];

async function main() {
  const services = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/services.json'), 'utf8'));
  const secrets = services.map((s) => {
    const m = s.officialUrl.match(/code=([A-Za-z0-9_-]+)/);
    return { name: s.name, url: s.officialUrl, code: m ? m[1] : '' };
  });

  const p4Items = [
    ...(await loadDir('src/content/tech')),
    ...(await loadDir('src/content/clients')),
    ...(await loadDir('src/content/ai')),
    ...(await loadDir('src/content/topics')),
  ];

  // 构建合法站内路由集合
  const validRoutes = new Set([
    ...ALL_NAV_ITEMS.map((i) => i.path),
    ...AI_CATEGORIES.map((c) => `/ai-tools/${c.slug}/`),
    ...RESEARCH_QUESTIONS.map((q) => `/articles/${q.slug}/`),
    ...services.map((s) => s.brandProfileRoute),
    ...services.map((s) => s.reviewRoute),
    ...p4Items.map((x) => x.doc.url),
  ]);

  const errors = [];
  const entries = [];
  if (p4Items.length !== 72) {
    errors.push(`预期第四阶段新增 72 篇文章，实际检测到 ${p4Items.length} 篇`);
  }

  for (const { file, doc } of p4Items) {
    const raw = await fs.readFile(path.join(ROOT, file), 'utf8');
    for (const sec of secrets) {
      if (sec.code && raw.includes(sec.code)) errors.push(`AFF 邀请码泄露于 ${file}`);
      if (raw.includes(sec.url)) errors.push(`AFF URL 泄露于 ${file}`);
    }

    const chunks = extractBodyChunks(doc);
    const bodyText = chunks.join('\n');
    const hanCount = countHan(bodyText);
    const fullHan = hanOnly(bodyText);
    const h2 = (doc.sections || []).length;
    const h3 = (doc.sections || []).reduce((n, sec) => n + (sec.subsections || []).length, 0);
    const faqs = doc.faq || [];

    if (!doc.code || !doc.domain || !doc.hubPath || !doc.url || !doc.title || !doc.seoTitle || !doc.metaDescription) {
      errors.push(`${file} 缺少核心元数据字段`);
    }
    if (!doc.verifiedAt) errors.push(`${file} 缺少 verifiedAt 核验日期`);
    if (hanCount < 1500) errors.push(`${file} 有效正文中文仅 ${hanCount} 字 (< 1500)`);
    if (h2 < 6) errors.push(`${file} H2 数量 ${h2} < 6`);

    // 针对不同领域的 FAQ 严格检查
    if (doc.domain === 'tech' || doc.domain === 'knowledge' || doc.domain === 'diagnostics') {
      if (faqs.length < 5) errors.push(`${file} 技术类 FAQ 数量 ${faqs.length} < 5`);
      faqs.forEach((f, idx) => {
        if (countHan(f.a) < 200) errors.push(`${file} FAQ #${idx + 1} 回答仅 ${countHan(f.a)} 汉字 (< 200)`);
      });
    } else if (doc.domain === 'ai') {
      if (faqs.length < 4) errors.push(`${file} AI 类 FAQ 数量 ${faqs.length} < 4`);
      faqs.forEach((f, idx) => {
        if (countHan(f.a) < 200) errors.push(`${file} FAQ #${idx + 1} 回答仅 ${countHan(f.a)} 汉字 (< 200)`);
      });
    } else if (doc.domain === 'client') {
      if (faqs.length < 4) errors.push(`${file} 客户端类 FAQ 数量 ${faqs.length} < 4`);
      faqs.forEach((f, idx) => {
        if (countHan(f.a) < 120) errors.push(`${file} FAQ #${idx + 1} 回答仅 ${countHan(f.a)} 汉字 (< 120)`);
      });
    } else if (doc.domain === 'topic') {
      if (faqs.length < 4) errors.push(`${file} 专题类 FAQ 数量 ${faqs.length} < 4`);
      faqs.forEach((f, idx) => {
        if (countHan(f.a) < 150) errors.push(`${file} FAQ #${idx + 1} 回答仅 ${countHan(f.a)} 汉字 (< 150)`);
      });
    }

    for (const gk of ['whatIsIt', 'publicFacts', 'checkFocus', 'basis', 'unknowns']) {
      if (!doc.geoSnapshot?.[gk] || countHan(doc.geoSnapshot[gk]) < 12) {
        errors.push(`${file} geoSnapshot.${gk} 缺失或过短`);
      }
    }

    if (!(doc.relatedLinks || []).length) errors.push(`${file} 缺少 relatedLinks`);
    for (const l of doc.relatedLinks || []) {
      if (!validRoutes.has(l.path)) errors.push(`${file} 无效站内链接: ${l.path}`);
    }

    const fullDocText = JSON.stringify(doc);
    for (const w of FORBIDDEN_RANK_WORDS) {
      if (fullDocText.includes(w)) {
        const idx = fullDocText.indexOf(w);
        const ctx = fullDocText.slice(Math.max(0, idx - 20), idx + w.length + 25);
        if (!/(禁止|不设|拒绝|不出售|不会|而非|严禁|并非|避免)/.test(ctx)) {
          errors.push(`${file} 疑似违禁排名词「${w}」`);
        }
      }
    }
    for (const fp of FABRICATED_PATTERNS) {
      if (fp.re.test(bodyText)) {
        errors.push(`${file} 触发${fp.name}嫌疑：${bodyText.match(fp.re)[0]}`);
      }
    }

    entries.push({
      file,
      code: doc.code,
      domain: doc.domain,
      hubPath: doc.hubPath,
      url: doc.url,
      title: doc.title,
      seoTitle: doc.seoTitle,
      hanCount,
      h2,
      h3,
      faqCount: faqs.length,
      minFaqHan: faqs.length ? Math.min(...faqs.map((f) => countHan(f.a))) : 0,
      start25: fullHan.slice(0, 25),
      end25: fullHan.slice(-25),
      shingles: buildShingles(bodyText, 8),
      sentences: extractSentences(chunks),
    });
  }

  // 唯一性校验
  const seenUrl = new Map();
  const seenTitle = new Map();
  const seenSeo = new Map();
  const seenStart = new Map();
  const seenEnd = new Map();
  for (const e of entries) {
    if (seenUrl.has(e.url)) errors.push(`重复 URL: ${seenUrl.get(e.url)} ↔ ${e.code}`);
    else seenUrl.set(e.url, e.code);
    if (seenTitle.has(e.title)) errors.push(`重复 H1: ${seenTitle.get(e.title)} ↔ ${e.code}`);
    else seenTitle.set(e.title, e.code);
    if (seenSeo.has(e.seoTitle)) errors.push(`重复 seoTitle: ${seenSeo.get(e.seoTitle)} ↔ ${e.code}`);
    else seenSeo.set(e.seoTitle, e.code);
    if (seenStart.has(e.start25)) errors.push(`重复开头 25 字: ${seenStart.get(e.start25)} ↔ ${e.code}`);
    else seenStart.set(e.start25, e.code);
    if (seenEnd.has(e.end25)) errors.push(`重复结尾 25 字: ${seenEnd.get(e.end25)} ↔ ${e.code}`);
    else seenEnd.set(e.end25, e.code);
  }

  // 两两查重（第四期 72 篇内部 + 仅长句检测覆盖一/三期）
  const sentOwner = new Map();
  // 先登记一/三期句子
  for (const q of RESEARCH_QUESTIONS) {
    for (const s of extractSentences(q.sections.flatMap((sec) => [...(sec.paragraphs || []), ...(sec.list || [])]))) {
      sentOwner.set(s, `P1:${q.code}`);
    }
  }
  const p3Brands = await loadDir('src/content/brands');
  const p3Reviews = await loadDir('src/content/reviews');
  for (const { doc } of [...p3Brands, ...p3Reviews]) {
    for (const s of extractSentences(extractBodyChunks(doc))) {
      sentOwner.set(s, `P3:${doc.type}:${doc.id}`);
    }
  }

  let dupSentences = 0;
  for (const e of entries) {
    const local = new Set();
    for (const s of e.sentences) {
      if (local.has(s)) continue;
      local.add(s);
      if (sentOwner.has(s)) {
        dupSentences++;
        errors.push(`跨文重复长句(${sentOwner.get(s)} ↔ ${e.code}): ${s.slice(0, 30)}…`);
      } else {
        sentOwner.set(s, e.code);
      }
    }
  }

  let pairCount = 0;
  let simSum = 0;
  let maxSim = 0;
  let maxPair = '';
  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      const sim = jaccard(entries[i].shingles, entries[j].shingles);
      pairCount++;
      simSum += sim;
      if (sim > maxSim) {
        maxSim = sim;
        maxPair = `${entries[i].code} ↔ ${entries[j].code}`;
      }
      if (sim >= 0.05) {
        errors.push(`相似度超标(${(sim * 100).toFixed(2)}% >= 5%): ${entries[i].code} ↔ ${entries[j].code}`);
      }
    }
  }

  // 检查 11 个 AI 分类是否每个至少 2 篇
  for (const cat of AI_CATEGORIES) {
    const count = entries.filter((e) => e.domain === 'ai' && e.hubPath === `/ai-tools/${cat.slug}/`).length;
    if (count < 2) errors.push(`AI 分类 ${cat.slug} 仅有 ${count} 篇 (< 2)`);
  }

  // 检查 6 端客户端
  for (const pf of ['windows', 'macos', 'linux', 'android', 'ios', 'ipados']) {
    const count = entries.filter((e) => e.domain === 'client' && e.hubPath === `/clients/${pf}/`).length;
    if (count < 1) errors.push(`客户端 ${pf} 缺少 12 步实操长文`);
  }

  const hanArr = entries.map((e) => e.hanCount);
  const summary = {
    totalArticles: entries.length,
    minHan: hanArr.length ? Math.min(...hanArr) : 0,
    maxHan: hanArr.length ? Math.max(...hanArr) : 0,
    avgHan: hanArr.length ? Math.round(hanArr.reduce((a, b) => a + b, 0) / hanArr.length) : 0,
    totalHan: hanArr.reduce((a, b) => a + b, 0),
    pairCount,
    avgSimPct: pairCount ? Number(((simSum / pairCount) * 100).toFixed(3)) : 0,
    maxSimPct: Number((maxSim * 100).toFixed(3)),
    maxPair,
    dupSentences,
    errorCount: errors.length,
  };

  await fs.mkdir(path.dirname(AUDIT_OUT), { recursive: true });
  await fs.writeFile(
    AUDIT_OUT,
    JSON.stringify(
      { checkedAt: new Date().toISOString(), summary, errors, articles: entries.map(({ shingles, sentences, start25, end25, ...r }) => r) },
      null,
      2
    ),
    'utf8'
  );

  console.log(
    `[check:phase4] 已检查 ${summary.totalArticles} 篇第四期长文\n` +
      `  有效正文中文字数：最低 ${summary.minHan} / 最高 ${summary.maxHan} / 平均 ${summary.avgHan} / 总计 ${summary.totalHan}\n` +
      `  两两查重（${summary.pairCount} 对）：平均相似度 ${summary.avgSimPct}% / 最大相似度 ${summary.maxSimPct}% (${summary.maxPair})\n` +
      `  跨文重复长句（含对比一期/三期）：${summary.dupSentences} 句\n` +
      `  问题数：${summary.errorCount}`
  );
  if (errors.length) {
    console.error('[check:phase4] 发现问题（前 40 项）：');
    for (const err of errors.slice(0, 40)) console.error('  -', err);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[check:phase4] 异常：', err);
  process.exit(1);
});
