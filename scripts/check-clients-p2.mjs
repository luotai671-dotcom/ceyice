/**
 * 机场测一测 — 客户端第二阶段全量质检脚本（17 款 19 模块详情、136 条 FAQ、97 篇独立教程）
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

function measureTutorialHan(art) {
  const parts = [art.summary || ''];
  if (art.geoSnapshot) parts.push(...Object.values(art.geoSnapshot));
  for (const s of art.sections || []) {
    if (s.paragraphs) parts.push(...s.paragraphs);
    if (s.list) parts.push(...s.list);
    if (s.ordered) parts.push(...s.ordered);
    if (s.table?.rows) parts.push(...s.table.rows.flat());
    for (const sub of s.subsections || []) {
      if (sub.paragraphs) parts.push(...sub.paragraphs);
      if (sub.list) parts.push(...sub.list);
    }
  }
  for (const f of art.faq || []) parts.push(f.q || '', f.a || '');
  return { totalHan: countHan(parts.join('\n')), text: parts.join('\n') };
}

const FLAGSHIPS = new Set(['clash-verge-rev', 'v2rayn', 'mihomo-party', 'shadowrocket']);
const REQUIRED_P2_FIELDS = [
  'developmentHistory', 'systemRequirements', 'downloadGuide', 'subscriptionGuide',
  'nodeManagement', 'protocolCompat', 'proxyModesAndRules', 'dnsConfig',
  'systemProxyAndTun', 'updateAndBackup', 'securityAndPrivacy', 'troubleshootingOverview',
];

async function main() {
  const errors = [];
  const check = (cond, msg) => {
    if (!cond) errors.push(msg);
  };

  const platforms = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/client-platforms.json'), 'utf8'));
  const clients = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/clients.json'), 'utf8'));
  const faqs = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/client-faq.json'), 'utf8'));

  check(platforms.length === 6, `预期 6 大操作系统分类，实际 ${platforms.length}`);
  check(clients.length === 17, `预期 17 款客户端，实际 ${clients.length}`);

  const clientById = new Map();
  const clientSenOwner = new Map();
  for (const c of clients) {
    clientById.set(c.id, c);
    for (const f of REQUIRED_P2_FIELDS) {
      check(Boolean(c[f] && countHan(c[f]) >= 40), `客户端 ${c.id} 缺失或过短模块字段 ${f}`);
    }
    const blob = REQUIRED_P2_FIELDS.map((f) => c[f] || '').concat(c.introParagraphs || []).join('\n');
    for (const sen of splitLongHanSentences(blob)) {
      if (clientSenOwner.has(sen) && clientSenOwner.get(sen) !== c.id) {
        errors.push(`跨客户端详情页重复长句(>=25汉字): [${clientSenOwner.get(sen)} vs ${c.id}] "${sen.slice(0, 32)}…"`);
      } else {
        clientSenOwner.set(sen, c.id);
      }
    }
  }
  check(clientById.get('nekoray')?.status === 'discontinued', 'nekoray 必须为 discontinued');
  check(clientById.get('nekobox')?.status === 'archived', 'nekobox 必须为 archived');
  check(clientById.get('mihomo-party')?.status === 'rebranded', 'mihomo-party 必须为 rebranded');

  // FAQ 校验：每款 >= 8 条，零重复问题
  const seenQ = new Set();
  const faqByClient = new Map();
  for (const f of faqs) {
    check(clientById.has(f.clientId), `FAQ ${f.id} 关联未知客户端 ${f.clientId}`);
    const q = String(f.q || '').trim();
    check(!seenQ.has(q), `重复 FAQ 问题: ${q}`);
    seenQ.add(q);
    check(!q.includes('`'), `FAQ ${f.id} 问题含反引号`);
    check(countHan(f.a) >= 55, `FAQ ${f.id} 答案不足 55 汉字（实际 ${countHan(f.a)}）`);
    faqByClient.set(f.clientId, (faqByClient.get(f.clientId) || 0) + 1);
  }
  for (const c of clients) {
    const cnt = faqByClient.get(c.id) || 0;
    check(cnt >= 8, `客户端 ${c.id} FAQ 数量不足 8（实际 ${cnt}）`);
  }

  // 97 篇独立教程校验
  const tutDir = path.join(ROOT, 'src/content/client-tutorials');
  const files = (await fs.readdir(tutDir)).filter((f) => f.endsWith('.mjs')).sort();
  check(files.length === 97, `预期 97 篇客户端独立教程，实际 ${files.length}`);

  const seenTitle = new Set();
  const seenUrl = new Set();
  const seenCode = new Set();
  const senOwner = new Map();
  const countByClient = new Map();
  const hanStats = [];

  for (const file of files) {
    const mod = await import(pathToFileURL(path.join(tutDir, file)).href);
    const art = mod.default;
    check(clientById.has(art.clientId), `${file} 关联未知 clientId=${art.clientId}`);
    check(!seenTitle.has(art.title), `重复教程标题: ${art.title} (${file})`);
    seenTitle.add(art.title);
    check(!seenUrl.has(art.url), `重复教程 URL: ${art.url} (${file})`);
    seenUrl.add(art.url);
    check(!seenCode.has(art.code), `重复教程 code: ${art.code} (${file})`);
    seenCode.add(art.code);

    for (const [k, v] of [['title', art.title], ['seoTitle', art.seoTitle], ['metaDescription', art.metaDescription], ['summary', art.summary]]) {
      check(!String(v || '').includes('`'), `${file} 的 ${k} 含多余反引号`);
    }
    for (const s of art.sections || []) {
      check(!String(s.heading || '').includes('`'), `${file} heading 含反引号: ${s.heading}`);
      for (const sub of s.subsections || []) check(!String(sub.heading || '').includes('`'), `${file} subheading 含反引号`);
    }
    for (const f of art.faq || []) check(!String(f.q || '').includes('`'), `${file} faq.q 含反引号`);

    const minReq = FLAGSHIPS.has(art.clientId) ? 2000 : 1500;
    const { totalHan, text } = measureTutorialHan(art);
    hanStats.push({ file, clientId: art.clientId, han: totalHan });
    check(totalHan >= minReq, `${file} 有效汉字不足 ${minReq}（实际 ${totalHan}）`);
    for (const sen of splitLongHanSentences(text)) {
      if (senOwner.has(sen) && senOwner.get(sen) !== file) {
        errors.push(`跨教程重复长句(>=25汉字): [${senOwner.get(sen)} vs ${file}] "${sen.slice(0, 32)}…"`);
      } else {
        senOwner.set(sen, file);
      }
    }
    countByClient.set(art.clientId, (countByClient.get(art.clientId) || 0) + 1);
  }

  for (const c of clients) {
    const exp = FLAGSHIPS.has(c.id) ? 8 : 5;
    const got = countByClient.get(c.id) || 0;
    check(got === exp, `客户端 ${c.id} 独立教程数量预期 ${exp}，实际 ${got}`);
  }

  const minHan = Math.min(...hanStats.map((x) => x.han));
  const maxHan = Math.max(...hanStats.map((x) => x.han));
  const avgHan = Math.round(hanStats.reduce((s, x) => s + x.han, 0) / hanStats.length);

  if (errors.length) {
    console.error(`[check-clients-p2] 失败！共 ${errors.length} 项问题：`);
    for (const e of errors.slice(0, 80)) console.error('  -', e);
    if (errors.length > 80) console.error(`  ...其余 ${errors.length - 80} 项省略`);
    process.exitCode = 1;
  } else {
    console.log(
      `[check-clients-p2] 全部通过！\n` +
        `  - 独立详情页（19 模块齐全）：${clients.length} 款\n` +
        `  - 独立 FAQ：${faqs.length} 条（每款 >= 8 条，0 重复问题）\n` +
        `  - 独立教程文章：${files.length} 篇（最低 ${minHan} 汉字，最高 ${maxHan} 汉字，均值 ${avgHan} 汉字，0 跨篇重复长句，0 标题反引号）\n` +
        `  - 重点客户端篇数：CVR=${countByClient.get('clash-verge-rev')}, v2rayN=${countByClient.get('v2rayn')}, MihomoParty=${countByClient.get('mihomo-party')}, Shadowrocket=${countByClient.get('shadowrocket')}`
    );
  }
}

main().catch((err) => {
  console.error('[check-clients-p2] 异常:', err);
  process.exit(1);
});
