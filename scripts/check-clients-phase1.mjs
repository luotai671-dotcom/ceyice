/**
 * 机场测一测 — 客户端教程中心第一阶段自动化质检脚本
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

function measureClientHan(c) {
  const parts = [
    c.corePurpose || '',
    c.shortSummary || '',
    ...(c.introParagraphs || []),
    ...(c.coreFeatures || []).flatMap((f) => [f.title || '', f.body || '']),
    c.platformSupportDetail || '',
    ...(c.quickSetupSteps || []).flatMap((s) => [s.title || '', s.body || '']),
    c.limitationsAndRisks || '',
  ];
  return { totalHan: countHan(parts.join('\n')), text: parts.join('\n') };
}

async function main() {
  const errors = [];
  const check = (cond, msg) => {
    if (!cond) errors.push(msg);
  };

  const platforms = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/client-platforms.json'), 'utf8'));
  const clients = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/clients.json'), 'utf8'));
  const faqs = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/client-faq.json'), 'utf8'));
  const articles = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/client-articles.json'), 'utf8'));

  check(platforms.length === 6, `预期 6 大操作系统分类，实际 ${platforms.length}`);
  check(clients.length === 17, `预期 17 款独立客户端，实际 ${clients.length}`);

  const platformSlugs = new Set(platforms.map((p) => p.slug));
  const clientById = new Map();
  const seenUrls = new Set();
  const seenSeoTitles = new Set();
  const seenDescs = new Set();
  const senOwner = new Map();
  const hanStats = [];

  for (const c of clients) {
    check(!clientById.has(c.id), `重复客户端 id: ${c.id}`);
    check(!platformSlugs.has(c.slug), `客户端 slug 与操作系统路由冲突: ${c.slug}`);
    clientById.set(c.id, c);
    check(c.url === `/clients/${c.slug}/`, `客户端 ${c.id} URL 不规范: ${c.url}`);
    check(!seenUrls.has(c.url), `重复客户端 URL: ${c.url}`);
    seenUrls.add(c.url);
    check(!seenSeoTitles.has(c.seoTitle), `重复客户端 seoTitle: ${c.id}`);
    seenSeoTitles.add(c.seoTitle);
    check(!seenDescs.has(c.metaDescription), `重复客户端 metaDescription: ${c.id}`);
    seenDescs.add(c.metaDescription);

    for (const [k, v] of [
      ['name', c.name],
      ['seoTitle', c.seoTitle],
      ['metaDescription', c.metaDescription],
      ['corePurpose', c.corePurpose],
      ['shortSummary', c.shortSummary],
    ]) {
      check(!String(v || '').includes('`'), `${c.id} 的 ${k} 含多余反引号`);
    }

    const { totalHan, text } = measureClientHan(c);
    hanStats.push({ id: c.id, han: totalHan });
    check(totalHan >= 1200, `客户端 ${c.id} 正文不足 1200 汉字（实际 ${totalHan}）`);
    for (const sen of splitLongHanSentences(text)) {
      if (senOwner.has(sen) && senOwner.get(sen) !== c.id) {
        errors.push(`跨客户端重复长句(>=25汉字): [${senOwner.get(sen)} vs ${c.id}] "${sen.slice(0, 32)}…"`);
      } else {
        senOwner.set(sen, c.id);
      }
    }
  }

  // 核验关键维护状态标志
  check(clientById.get('nekoray')?.status === 'discontinued', 'nekoray 状态必须为 discontinued');
  check(clientById.get('nekobox')?.status === 'archived', 'nekobox 状态必须为 archived');
  check(clientById.get('mihomo-party')?.status === 'rebranded', 'mihomo-party 状态必须为 rebranded');

  // 校验平台 clientIds 与 relatedClientIds 引用有效性
  for (const p of platforms) {
    check(p.clientIds.length >= 6, `平台 ${p.id} 客户端数量不足 6`);
    for (const cid of p.clientIds) check(clientById.has(cid), `平台 ${p.id} 引用未知客户端 ${cid}`);
  }
  for (const c of clients) {
    for (const rid of c.relatedClientIds || []) check(clientById.has(rid), `客户端 ${c.id} relatedClientIds 引用未知 ${rid}`);
  }

  // 校验 FAQ：每客户端 >= 5 条，零重复问题，每条答案 >= 55 汉字
  const faqByClient = new Map();
  const seenQ = new Set();
  for (const f of faqs) {
    check(clientById.has(f.clientId), `FAQ ${f.id} 引用未知客户端 ${f.clientId}`);
    check(!String(f.q || '').includes('`'), `FAQ ${f.id} 问题含多余反引号`);
    const qNorm = String(f.q || '').trim();
    check(!seenQ.has(qNorm), `重复 FAQ 问题: ${qNorm}`);
    seenQ.add(qNorm);
    const aHan = countHan(f.a);
    check(aHan >= 55, `FAQ ${f.id} 答案过短（${aHan} 汉字）`);
    const list = faqByClient.get(f.clientId) || [];
    list.push(f);
    faqByClient.set(f.clientId, list);
  }
  for (const c of clients) {
    const cnt = (faqByClient.get(c.id) || []).length;
    check(cnt >= 5, `客户端 ${c.id} FAQ 数量不足 5（实际 ${cnt}）`);
  }

  // 校验 client-articles.json 指向真实 .mjs 文件
  for (const a of articles) {
    await fs.access(path.join(ROOT, 'src/content/clients', a.file));
    check(Array.isArray(a.clientIds) && a.clientIds.length > 0, `文章 ${a.file} 未关联任何客户端`);
    for (const cid of a.clientIds) check(clientById.has(cid), `文章 ${a.file} 引用未知客户端 ${cid}`);
  }

  const minHan = Math.min(...hanStats.map((x) => x.han));
  const avgHan = Math.round(hanStats.reduce((s, x) => s + x.han, 0) / hanStats.length);

  if (errors.length) {
    console.error(`[check-clients-phase1] 失败！共 ${errors.length} 项问题：`);
    for (const e of errors) console.error('  -', e);
    process.exitCode = 1;
  } else {
    console.log(
      `[check-clients-phase1] 全部通过！\n` +
        `  - 操作系统分类：${platforms.length} 大平台\n` +
        `  - 独立客户端档案：${clients.length} 款（最低 ${minHan} 汉字，均值 ${avgHan} 汉字，0 跨客户端重复长句）\n` +
        `  - 独立 FAQ：${faqs.length} 条（每款 >= 5 条，0 重复问题）\n` +
        `  - 真实关联教程：${articles.length} 篇（0 虚构篇数）\n` +
        `  - 状态核验：nekoray=${clientById.get('nekoray')?.status}, nekobox=${clientById.get('nekobox')?.status}, mihomo-party=${clientById.get('mihomo-party')?.status}`
    );
  }
}

main().catch((err) => {
  console.error('[check-clients-phase1] 异常:', err);
  process.exit(1);
});
