/**
 * 辅助工具：将本地私有 server/go-targets.json 输出为单行 JSON，
 * 便于安全粘贴到 Cloudflare Pages 控制台环境变量 GO_TARGETS_JSON 中。
 * 切勿将输出提交到公开代码仓库或写入 dist/。
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const raw = await fs.readFile(path.join(ROOT, 'server/go-targets.json'), 'utf8');
const parsed = JSON.parse(raw);
console.log(JSON.stringify(parsed.targets || {}));
