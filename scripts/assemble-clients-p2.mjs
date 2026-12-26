/**
 * 机场测一测 — 客户端第二阶段汇总脚本
 * 汇总 src/data/_client-p2/（17 份 19 模块档案 + 136 条 FAQ）与 src/content/client-tutorials/（97 篇独立教程）+ src/content/clients/（6 篇系统指南）
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const P2_DIR = path.join(ROOT, 'src/data/_client-p2');

function countHan(str = '') {
  return (String(str).match(/[\u4e00-\u9fff]/g) || []).length;
}

function measureArticleHan(art) {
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
  return countHan(parts.join('\n'));
}

async function main() {
  const platforms = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/client-platforms.json'), 'utf8'));
  const orderList = [];
  for (const p of platforms) {
    for (const cid of p.clientIds) if (!orderList.includes(cid)) orderList.push(cid);
  }
  const orderMap = new Map(orderList.map((id, i) => [id, i]));

  const allClients = [];
  const allFaqs = [];
  for (const cid of orderList) {
    const cObj = JSON.parse(await fs.readFile(path.join(P2_DIR, `${cid}.client.json`), 'utf8'));
    const fArr = JSON.parse(await fs.readFile(path.join(P2_DIR, `${cid}.faq.json`), 'utf8'));
    allClients.push(cObj);
    allFaqs.push(...fArr);
  }

  allClients.sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));
  allFaqs.sort((a, b) => (orderMap.get(a.clientId) ?? 999) - (orderMap.get(b.clientId) ?? 999) || String(a.id).localeCompare(String(b.id)));

  await fs.writeFile(path.join(ROOT, 'src/data/clients.json'), JSON.stringify(allClients, null, 2) + '\n', 'utf8');
  await fs.writeFile(path.join(ROOT, 'src/data/client-faq.json'), JSON.stringify(allFaqs, null, 2) + '\n', 'utf8');

  // 汇总 97 篇客户端独立教程 + 6 篇系统综合指南 = 103 篇真实关联
  const manifest = [];
  const tutDir = path.join(ROOT, 'src/content/client-tutorials');
  const tutFiles = (await fs.readdir(tutDir)).filter((f) => f.endsWith('.mjs')).sort();
  for (const file of tutFiles) {
    const mod = await import(pathToFileURL(path.join(tutDir, file)).href);
    const art = mod.default;
    if (!art?.url) continue;
    manifest.push({
      id: art.code || file.replace(/\.mjs$/, ''),
      code: art.code,
      type: 'client-tutorial',
      file: `src/content/client-tutorials/${file}`,
      url: art.url,
      hubPath: art.hubPath,
      clientId: art.clientId,
      clientIds: [art.clientId],
      seriesOrder: art.seriesOrder || 1,
      isPopular: Boolean(art.isPopular),
      title: art.title,
      summary: art.summary,
      badge: art.badge || art.category,
      verifiedAt: art.verifiedAt || '2026-12-26',
      effectiveHanChars: measureArticleHan(art),
    });
  }

  const osDir = path.join(ROOT, 'src/content/clients');
  const osFiles = (await fs.readdir(osDir)).filter((f) => f.endsWith('.mjs')).sort();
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
  for (const file of osFiles) {
    const mod = await import(pathToFileURL(path.join(osDir, file)).href);
    const art = mod.default;
    if (!art?.url) continue;
    const platMatch = art.hubPath.match(/^\/clients\/([^/]+)\/$/);
    const platformId = platMatch ? platMatch[1] : '';
    const fullHay = `${art.title} ${art.summary} ${JSON.stringify(art.sections || [])}`.toLowerCase();
    const clientIds = [];
    for (const c of allClients) {
      const pats = matchPatterns[c.id] || [c.id];
      const matched = pats.some((p) => (p === 'v2rayn' ? /\bv2rayn\b/.test(fullHay) : fullHay.includes(p)));
      if (matched && (c.platforms.includes(platformId) || (c.id === 'mihomo' && platformId === 'linux'))) {
        clientIds.push(c.id);
      }
    }
    manifest.push({
      id: art.code || file.replace(/\.mjs$/, ''),
      code: art.code,
      type: 'os-guide',
      file: `src/content/clients/${file}`,
      url: art.url,
      hubPath: art.hubPath,
      platformId,
      clientId: null,
      clientIds,
      seriesOrder: 0,
      isPopular: false,
      title: art.title,
      summary: art.summary,
      badge: art.badge || art.category,
      verifiedAt: art.verifiedAt || '2026-12-26',
      effectiveHanChars: measureArticleHan(art),
    });
  }

  manifest.sort((a, b) => a.type.localeCompare(b.type) || String(a.clientId || a.platformId).localeCompare(String(b.clientId || b.platformId)) || (a.seriesOrder || 0) - (b.seriesOrder || 0));
  await fs.writeFile(path.join(ROOT, 'src/data/client-articles.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  const tutCount = manifest.filter((m) => m.type === 'client-tutorial').length;
  const osCount = manifest.filter((m) => m.type === 'os-guide').length;
  console.log(
    `[assemble-clients-p2] 完成：\n` +
      `  - clients.json: ${allClients.length} 款（19 模块完整档案）\n` +
      `  - client-faq.json: ${allFaqs.length} 条独立 FAQ\n` +
      `  - client-articles.json: ${manifest.length} 篇（专属教程 ${tutCount} 篇 + 系统综合指南 ${osCount} 篇）`
  );
}

main().catch((err) => {
  console.error('[assemble-clients-p2] 失败:', err);
  process.exit(1);
});
