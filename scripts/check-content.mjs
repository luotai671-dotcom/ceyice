/**
 * 第三阶段 46 篇独立长文完整性、有效字数、差异化与查重自动检查程序
 * 严格遵循：
 * - 有效正文中文字符仅统计 sections 内 paragraphs / list / subsections.paragraphs / subsections.list / table.rows
 *   （绝不把标题、H2/H3 题目、summary、geoSnapshot、免责声明、导航、页脚、缺失清单或 FAQ 计入）
 * - 每篇有效中文字符 >= 1500
 * - 任意两篇（1035 对）≥25 汉字句子 0 重复，8-gram 汉字 Shingle Jaccard 相似度 < 5%
 * - 标题、开头前 25 汉字、结尾后 25 汉字全部唯一
 * - 严禁包含 AFF URL/邀请码、固定排名宣传词或未经否定的虚构实测数据
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const ARTIFACT_AUDIT_PATH =
  'C:\\Users\\ASUS\\.gemini\\antigravity\\brain\\66075994-36c0-4f78-a9bc-8b920282945b\\scratch\\content-audit.json';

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

function getHeadingCounts(doc) {
  const h2 = (doc.sections || []).length;
  let h3 = 0;
  for (const sec of doc.sections || []) {
    h3 += (sec.subsections || []).length;
  }
  return { h2, h3 };
}

function buildShingles(text, k = 8) {
  const clean = hanOnly(text);
  const set = new Set();
  for (let i = 0; i <= clean.length - k; i++) {
    set.add(clean.slice(i, i + k));
  }
  return set;
}

function jaccard(a, b) {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  const [small, large] = a.size < b.size ? [a, b] : [b, a];
  for (const x of small) {
    if (large.has(x)) inter++;
  }
  return inter / (a.size + b.size - inter);
}

function extractSentences(chunks) {
  const sents = [];
  for (const c of chunks) {
    for (const part of String(c).split(/[。！？；\n]+/)) {
      const h = hanOnly(part);
      if (h.length >= 25) sents.push(h);
    }
  }
  return sents;
}

const VALID_STATIC_ROUTES = new Set([
  '/',
  '/recommendations/',
  '/rankings/2027/',
  '/brands/',
  '/reviews/',
  '/pricing/',
  '/topics/budget-airports/',
  '/topics/free-airport-risks/',
  '/tech/iepl/',
  '/tech/iplc/',
  '/tech/vless/',
  '/tech/reality/',
  '/tech/speed-benchmark/',
  '/ai-tools/',
  '/ai-guides/',
  '/clients/',
  '/clients/windows/',
  '/clients/macos/',
  '/clients/linux/',
  '/clients/android/',
  '/clients/ios/',
  '/diagnostics/',
  '/knowledge/',
  '/articles/',
  '/about/',
  '/methodology/',
  '/disclosure/',
  '/privacy/',
  '/contact/',
  '/ai-tools/chatgpt/',
  '/ai-tools/claude/',
  '/ai-tools/gemini/',
  '/ai-tools/perplexity/',
  '/ai-tools/cursor/',
  '/ai-tools/github-copilot/',
  '/ai-tools/codex/',
  '/ai-tools/coding/',
  '/ai-tools/image/',
  '/ai-tools/video/',
  '/ai-tools/voice/',
  '/articles/seven-day-airport-trial-logbook/',
  '/articles/native-ip-vs-broadcast-vs-relay-entry/',
  '/articles/why-dedicated-lines-feel-different/',
  '/articles/hidden-billing-multipliers-and-reset-days/',
  '/articles/decoding-airport-marketing-claims/',
  '/articles/free-subscription-pool-security-risks/',
  '/articles/gigabit-broadband-mtu-tcp-bottleneck/',
  '/articles/keepalive-and-nat-timeout-disconnects/',
  '/articles/udp-forwarding-quic-voice-impact/',
  '/articles/reading-node-naming-and-subscription-flags/',
  '/articles/multi-device-home-proxy-allocation/',
  '/articles/subscription-error-codes-explained/',
  '/articles/when-to-use-per-app-over-global-mode/',
  '/articles/isp-peering-and-regional-route-variance/',
  '/articles/observable-signals-of-provider-instability/',
  '/articles/reusable-speedtest-recording-template/',
  '/articles/developer-terminal-git-proxy-pitfalls/',
  '/articles/ai-account-region-mismatch-diagnosis/',
  '/articles/mobile-roaming-5g-hotel-wifi-proxy-habits/',
  '/articles/personal-proxy-backup-and-contingency-plan/',
]);

const FORBIDDEN_RANK_WORDS = [
  '固定第1名',
  '固定第 1 名',
  '固定第2名',
  '固定第7名',
  '固定席位',
  '第3—6名固定池',
  '年度主推席位',
  '永久主推',
];

const FABRICATED_PATTERNS = [
  { name: '虚构在线率百分比', re: /99\.\d+%\s*(在线率|可用率|SLA|稳定)/ },
  { name: '虚构具体延迟数值', re: /(实测|平均|晚高峰|测得).{0,8}\d{1,3}\s*ms/i },
  { name: '虚构具体带宽速度', re: /(实测|跑满|测得|下载速度|峰值).{0,8}\d{2,4}\s*Mbps/i },
];

async function main() {
  const services = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/services.json'), 'utf8'));
  const validRoutes = new Set(VALID_STATIC_ROUTES);
  const secrets = [];
  for (const s of services) {
    validRoutes.add(`/brands/${s.id}/`);
    validRoutes.add(`/reviews/${s.id}/`);
    const m = s.officialUrl.match(/code=([A-Za-z0-9_-]+)/);
    secrets.push({ id: s.id, name: s.name, url: s.officialUrl, code: m ? m[1] : '' });
  }

  const errors = [];
  const entries = [];

  for (const s of services) {
    for (const [kind, dir, expectedType] of [
      ['brand', 'src/content/brands', 'brand-profile'],
      ['review', 'src/content/reviews', 'brand-review'],
    ]) {
      const filePath = path.join(ROOT, dir, `${s.id}.mjs`);
      try {
        await fs.access(filePath);
      } catch {
        errors.push(`缺失文件：${dir}/${s.id}.mjs`);
        continue;
      }
      const mod = await import(`${pathToFileURL(filePath).href}?t=${Date.now()}`);
      const doc = mod.default;
      if (!doc || typeof doc !== 'object') {
        errors.push(`${dir}/${s.id}.mjs 未默认导出对象`);
        continue;
      }

      const rawText = await fs.readFile(filePath, 'utf8');
      for (const sec of secrets) {
        if (sec.code && rawText.includes(sec.code)) {
          errors.push(`AFF 邀请码泄露于 ${dir}/${s.id}.mjs (${sec.name})`);
        }
        if (rawText.includes(sec.url)) {
          errors.push(`完整 AFF URL 泄露于 ${dir}/${s.id}.mjs (${sec.name})`);
        }
      }

      const chunks = extractBodyChunks(doc);
      const bodyText = chunks.join('\n');
      const hanCount = countHan(bodyText);
      const fullHan = hanOnly(bodyText);
      const { h2, h3 } = getHeadingCounts(doc);
      const faqCount = (doc.faq || []).length;
      const relatedCount = (doc.relatedLinks || []).length;

      if (doc.id !== s.id) errors.push(`${kind}:${s.id} id 不匹配`);
      if (doc.type !== expectedType) errors.push(`${kind}:${s.id} type 应为 ${expectedType}`);
      if (!doc.title || doc.title.length < 14) errors.push(`${kind}:${s.id} title 过短或缺失`);
      if (/品牌介绍与使用指南$|机场深度测评$/.test(doc.title || '')) {
        errors.push(`${kind}:${s.id} title 套用禁止模板后缀：${doc.title}`);
      }
      if (!doc.seoTitle || doc.seoTitle.length < 14) errors.push(`${kind}:${s.id} seoTitle 缺失或过短`);
      if (!doc.metaDescription || doc.metaDescription.length < 30) {
        errors.push(`${kind}:${s.id} metaDescription 缺失或过短`);
      }
      if (!doc.summary || countHan(doc.summary) < 40) errors.push(`${kind}:${s.id} summary 中文不足 40 字`);

      for (const gk of ['whatIsIt', 'publicFacts', 'checkFocus', 'basis', 'unknowns']) {
        if (!doc.geoSnapshot?.[gk] || countHan(doc.geoSnapshot[gk]) < 12) {
          errors.push(`${kind}:${s.id} geoSnapshot.${gk} 缺失或过短`);
        }
      }

      if (hanCount < 1500) {
        errors.push(`${kind}:${s.id} 有效正文中文仅 ${hanCount} 字（要求 >= 1500）`);
      }
      const minH2 = kind === 'brand' ? 5 : 6;
      if (h2 < minH2) errors.push(`${kind}:${s.id} H2 数量 ${h2} < ${minH2}`);
      if (h3 < 4) errors.push(`${kind}:${s.id} H3 数量 ${h3} < 4`);
      if (faqCount < 4) errors.push(`${kind}:${s.id} FAQ 数量 ${faqCount} < 4`);
      for (const [fi, f] of (doc.faq || []).entries()) {
        if (!f.q || !f.a || countHan(f.a) < 45) {
          errors.push(`${kind}:${s.id} FAQ #${fi + 1} 回答过短`);
        }
      }

      if (relatedCount < 4) errors.push(`${kind}:${s.id} relatedLinks 数量 ${relatedCount} < 4`);
      const counterpart = kind === 'brand' ? `/reviews/${s.id}/` : `/brands/${s.id}/`;
      if (!(doc.relatedLinks || []).some((l) => l.path === counterpart)) {
        errors.push(`${kind}:${s.id} relatedLinks 未包含对应双轨链接 ${counterpart}`);
      }
      for (const l of doc.relatedLinks || []) {
        if (!validRoutes.has(l.path)) errors.push(`${kind}:${s.id} 无效站内链接：${l.path}`);
      }

      if (kind === 'brand') {
        if (!Array.isArray(doc.missingData) || doc.missingData.length < 3) {
          errors.push(`brand:${s.id} missingData 需至少 3 条`);
        }
        if (!Array.isArray(doc.unverifiedItems) || doc.unverifiedItems.length < 3) {
          errors.push(`brand:${s.id} unverifiedItems 需至少 3 条`);
        }
      } else {
        if (!Array.isArray(doc.pendingTests) || doc.pendingTests.length < 4) {
          errors.push(`review:${s.id} pendingTests 需至少 4 条`);
        }
        if (
          !doc.evidenceScope?.verifiedBasis?.length ||
          !doc.evidenceScope?.pendingTests?.length ||
          !doc.evidenceScope?.limitations
        ) {
          errors.push(`review:${s.id} evidenceScope 不完整`);
        }
      }

      const fullDocText = JSON.stringify(doc);
      // 事实一致性检查
      if (!fullDocText.includes(s.startingPrice) && !fullDocText.includes(String(s.startingPriceNum) + '元')) {
        errors.push(`${kind}:${s.id} 正文未提及起步价 ${s.startingPrice}`);
      }
      if (!fullDocText.includes('VLESS')) {
        errors.push(`${kind}:${s.id} 正文未提及 VLESS`);
      }

      // 违禁排名词检查
      for (const w of FORBIDDEN_RANK_WORDS) {
        if (fullDocText.includes(w)) {
          const idx = fullDocText.indexOf(w);
          const ctx = fullDocText.slice(Math.max(0, idx - 20), idx + w.length + 25);
          if (!/(禁止|不设|拒绝|不出售|不会|而非|严禁|并非|避免)/.test(ctx)) {
            errors.push(`${kind}:${s.id} 疑似违禁排名词「${w}」: ${ctx}`);
          }
        }
      }

      // 虚构性能指标扫描
      for (const fp of FABRICATED_PATTERNS) {
        if (fp.re.test(bodyText)) {
          const m = bodyText.match(fp.re);
          errors.push(`${kind}:${s.id} 触发${fp.name}嫌疑：${m[0]}`);
        }
      }

      entries.push({
        rank: s.rank,
        id: s.id,
        name: s.name,
        kind,
        url: kind === 'brand' ? s.brandProfileRoute : s.reviewRoute,
        title: doc.title,
        seoTitle: doc.seoTitle,
        metaDescription: doc.metaDescription,
        hanCount,
        h2,
        h3,
        faqCount,
        relatedCount,
        start25: fullHan.slice(0, 25),
        end25: fullHan.slice(-25),
        shingles: buildShingles(bodyText, 8),
        sentences: extractSentences(chunks),
        missingData: doc.missingData || [],
        unverifiedItems: doc.unverifiedItems || [],
        pendingTests: doc.pendingTests || [],
      });
    }
  }

  // 标题、SEO Title、开头、结尾唯一性检查
  const seenTitle = new Map();
  const seenSeo = new Map();
  const seenDesc = new Map();
  const seenStart = new Map();
  const seenEnd = new Map();

  for (const e of entries) {
    const tag = `${e.kind}:${e.id}`;
    if (seenTitle.has(e.title)) errors.push(`重复 H1 标题: ${seenTitle.get(e.title)} 与 ${tag} (${e.title})`);
    else seenTitle.set(e.title, tag);
    if (seenSeo.has(e.seoTitle)) errors.push(`重复 seoTitle: ${seenSeo.get(e.seoTitle)} 与 ${tag}`);
    else seenSeo.set(e.seoTitle, tag);
    if (seenDesc.has(e.metaDescription)) errors.push(`重复 metaDescription: ${seenDesc.get(e.metaDescription)} 与 ${tag}`);
    else seenDesc.set(e.metaDescription, tag);
    if (seenStart.has(e.start25)) errors.push(`重复开头 25 字: ${seenStart.get(e.start25)} 与 ${tag}`);
    else seenStart.set(e.start25, tag);
    if (seenEnd.has(e.end25)) errors.push(`重复结尾 25 字: ${seenEnd.get(e.end25)} 与 ${tag}`);
    else seenEnd.set(e.end25, tag);
  }

  // 全库两两句子重复与 8-gram Shingle Jaccard 相似度查重
  const sentOwner = new Map();
  let dupSentences = 0;
  for (const e of entries) {
    const tag = `${e.kind}:${e.id}`;
    const localSeen = new Set();
    for (const s of e.sentences) {
      if (localSeen.has(s)) continue;
      localSeen.add(s);
      if (sentOwner.has(s)) {
        dupSentences++;
        errors.push(`跨文完全重复长句(${sentOwner.get(s)} ↔ ${tag}): ${s.slice(0, 32)}…`);
      } else {
        sentOwner.set(s, tag);
      }
    }
  }

  let pairCount = 0;
  let simSum = 0;
  let maxSim = 0;
  let maxPair = '';
  const highPairs = [];

  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      const a = entries[i];
      const b = entries[j];
      const sim = jaccard(a.shingles, b.shingles);
      pairCount++;
      simSum += sim;
      if (sim > maxSim) {
        maxSim = sim;
        maxPair = `${a.kind}:${a.id} ↔ ${b.kind}:${b.id}`;
      }
      if (sim >= 0.05) {
        highPairs.push({ pair: `${a.kind}:${a.id} ↔ ${b.kind}:${b.id}`, sim });
        errors.push(`相似度超标(${(sim * 100).toFixed(2)}% >= 5%): ${a.kind}:${a.id} ↔ ${b.kind}:${b.id}`);
      }
    }
  }

  const brandEntries = entries.filter((e) => e.kind === 'brand');
  const reviewEntries = entries.filter((e) => e.kind === 'review');
  const hanCounts = entries.map((e) => e.hanCount);
  const summary = {
    totalArticles: entries.length,
    brandCount: brandEntries.length,
    reviewCount: reviewEntries.length,
    minHan: hanCounts.length ? Math.min(...hanCounts) : 0,
    maxHan: hanCounts.length ? Math.max(...hanCounts) : 0,
    avgHan: hanCounts.length ? Math.round(hanCounts.reduce((a, b) => a + b, 0) / hanCounts.length) : 0,
    totalHan: hanCounts.reduce((a, b) => a + b, 0),
    pairCount,
    avgSimPct: pairCount ? Number(((simSum / pairCount) * 100).toFixed(3)) : 0,
    maxSimPct: Number((maxSim * 100).toFixed(3)),
    maxPair,
    dupSentences,
    errorCount: errors.length,
  };

  const auditPayload = {
    checkedAt: new Date().toISOString(),
    summary,
    errors,
    highPairs,
    articles: entries.map(({ shingles, sentences, start25, end25, ...rest }) => rest),
  };
  await fs.mkdir(path.dirname(ARTIFACT_AUDIT_PATH), { recursive: true });
  await fs.writeFile(ARTIFACT_AUDIT_PATH, JSON.stringify(auditPayload, null, 2), 'utf8');

  console.log(
    `[check:content] 已检查 ${summary.totalArticles} 篇（档案 ${summary.brandCount} + 测评 ${summary.reviewCount}）\n` +
      `  有效正文中文字数：最低 ${summary.minHan} / 最高 ${summary.maxHan} / 平均 ${summary.avgHan} / 总计 ${summary.totalHan}\n` +
      `  两两查重（${summary.pairCount} 对）：平均相似度 ${summary.avgSimPct}% / 最大相似度 ${summary.maxSimPct}% (${summary.maxPair})\n` +
      `  跨文重复长句（≥25汉字）：${summary.dupSentences} 句\n` +
      `  问题数：${summary.errorCount}`
  );

  if (errors.length > 0) {
    console.error('[check:content] 发现以下问题：');
    for (const err of errors.slice(0, 60)) console.error('  -', err);
    if (errors.length > 60) console.error(`  ...其余 ${errors.length - 60} 项详见审计 JSON`);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[check:content] 运行异常：', err);
  process.exit(1);
});
