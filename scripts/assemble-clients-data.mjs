/**
 * 机场测一测 — 汇总 3 组客户端分片为正式 JSON 数据层，并生成 src/data/client-articles.json
 * 用法：node scripts/assemble-clients-data.mjs
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SHARD_DIR = path.join(ROOT, 'src/data/_client-shards');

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
  const platforms = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/client-platforms.json'), 'utf8'));
  const allClients = [];
  const allFaqs = [];

  for (const shard of ['shard1', 'shard2', 'shard3']) {
    const cList = JSON.parse(await fs.readFile(path.join(SHARD_DIR, `${shard}.clients.json`), 'utf8'));
    const fList = JSON.parse(await fs.readFile(path.join(SHARD_DIR, `${shard}.faq.json`), 'utf8'));
    allClients.push(...cList);
    allFaqs.push(...fList);
  }

  // 确定性顺序：按 client-platforms.json 首次出现顺序排序
  const orderList = [];
  for (const p of platforms) {
    for (const cid of p.clientIds) {
      if (!orderList.includes(cid)) orderList.push(cid);
    }
  }
  const orderMap = new Map(orderList.map((id, i) => [id, i]));
  allClients.sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));
  allFaqs.sort((a, b) => (orderMap.get(a.clientId) ?? 999) - (orderMap.get(b.clientId) ?? 999) || String(a.id).localeCompare(String(b.id)));

  await fs.writeFile(path.join(ROOT, 'src/data/clients.json'), JSON.stringify(allClients, null, 2) + '\n', 'utf8');
  await fs.writeFile(path.join(ROOT, 'src/data/client-faq.json'), JSON.stringify(allFaqs, null, 2) + '\n', 'utf8');

  // 扫描真实存在的 src/content/clients/*.mjs，按正文实际提及的客户端构建关联（严禁虚构文章数）
  const cliDir = path.join(ROOT, 'src/content/clients');
  const files = (await fs.readdir(cliDir)).filter((f) => f.endsWith('.mjs')).sort();
  const articlesManifest = [];

  const matchPatterns = {
    'clash-verge-rev': ['clash verge rev', 'clash verge'],
    v2rayn: ['v2rayn'],
    'mihomo-party': ['mihomo party', 'clash party'],
    flclash: ['flclash'],
    'sing-box': ['sing-box', 'singbox'],
    hiddify: ['hiddify'],
    nekoray: ['nekoray'],
    mihomo: ['mihomo', 'clash meta'],
    v2raya: ['v2raya'],
    v2rayng: ['v2rayng'],
    nekobox: ['nekobox'],
    surfboard: ['surfboard'],
    shadowrocket: ['shadowrocket', '小火箭'],
    stash: ['stash'],
    surge: ['surge'],
    'quantumult-x': ['quantumult x', 'quantumultx', '圈x'],
    loon: ['loon'],
  };

  for (const file of files) {
    const mod = await import(pathToFileURL(path.join(cliDir, file)).href);
    const art = mod.default;
    if (!art?.url) continue;
    const platMatch = art.hubPath.match(/^\/clients\/([^/]+)\/$/);
    const platformId = platMatch ? platMatch[1] : '';
    const fullHay = `${art.title} ${art.summary} ${JSON.stringify(art.sections || [])}`.toLowerCase();

    const clientIds = [];
    for (const c of allClients) {
      const pats = matchPatterns[c.id] || [c.id];
      const matched = pats.some((p) => {
        if (p === 'v2rayn') return /\bv2rayn\b/.test(fullHay);
        return fullHay.includes(p);
      });
      if (matched && (c.platforms.includes(platformId) || (c.id === 'mihomo' && platformId === 'linux'))) {
        clientIds.push(c.id);
      }
    }

    articlesManifest.push({
      id: art.code || file.replace(/\.mjs$/, ''),
      code: art.code,
      file,
      url: art.url,
      hubPath: art.hubPath,
      platformId,
      clientIds,
      title: art.title,
      summary: art.summary,
      badge: art.badge || art.category,
      verifiedAt: art.verifiedAt || '2026-12-26',
      effectiveHanChars: measureArticleHan(art),
    });
  }

  articlesManifest.sort((a, b) => a.platformId.localeCompare(b.platformId) || String(a.code).localeCompare(String(b.code)));
  await fs.writeFile(path.join(ROOT, 'src/data/client-articles.json'), JSON.stringify(articlesManifest, null, 2) + '\n', 'utf8');

  console.log(
    `[assemble-clients-data] 完成：\n` +
      `  - client-platforms.json: ${platforms.length} 大操作系统\n` +
      `  - clients.json: ${allClients.length} 款独立客户端\n` +
      `  - client-faq.json: ${allFaqs.length} 条独立 FAQ\n` +
      `  - client-articles.json: ${articlesManifest.length} 篇真实关联教程`
  );
  for (const a of articlesManifest) {
    console.log(`    * ${a.platformId} -> ${a.url} -> [${a.clientIds.join(', ')}]`);
  }
}

main().catch((err) => {
  console.error('[assemble-clients-data] 失败:', err);
  process.exit(1);
});
