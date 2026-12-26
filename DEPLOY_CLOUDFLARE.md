# Cloudflare Pages 部署与域名上线手册（机场测一测）

> **正式域名**：`https://jichangceyice.homes`  
> **隔离说明**：本项目独立使用 `jichangceyice` Pages 项目名称，严禁修改或覆盖其他历史博客项目的域名与部署配置。

## 一、部署前确认

1. 本地依次执行以下校验并确保全部退出码为 `0`：
   ```powershell
   npm run check:content
   npm run check:phase4
   npm run build
   npm run verify
   ```
2. 确认构建产物 `dist/` 内包含：
   - `181` 个正式静态 HTML 页面 + `404.html`
   - `_headers`（缓存与安全响应头，每条路径规则最多 1 个 `*` 通配符）
   - 不生成 `dist/_redirects`（Cloudflare Workers Static Assets 严禁在 `_redirects` 中使用绝对 URL，会触发 API 代码 `100324`；`www` / `http` → `https://jichangceyice.homes` 规范 301 已移至 `src/worker.js` 及 Cloudflare Dashboard 规则）
   - `sitemap.xml`、`robots.txt`、`site.webmanifest`
   - **不包含** `server/`、`services.json`、`go-targets.json`、`offline-go-map.js`

## 二、Cloudflare Workers + Static Assets 部署（推荐 · 匹配 `npx wrangler deploy`）

本项目根目录 `wrangler.toml` 已配置为 Cloudflare Workers + Static Assets 模式：

- 构建命令：`npm run build`
- 部署命令：`npx wrangler deploy`
- Worker 入口：`src/worker.js`（负责 `/go/<id>` 无感 302 跳转与安全头）
- 静态资源目录：`./dist`（绑定 `ASSETS`，`not_found_handling = "404-page"`，`run_worker_first = ["/go/*"]`）

若需改用传统 Cloudflare Pages 控制台手动部署，可执行 `wrangler pages deploy dist --project-name=jichangceyice`（对应 `functions/go/[id].js`）。

## 三、注入私有 `/go/<id>` 302 跳转环境变量

1. 在本地终端运行：
   ```powershell
   node scripts/print-cf-secret.mjs
   ```
2. 登录 Cloudflare Dashboard → **Workers & Pages** → **ceyice** → **Settings → Variables and Secrets**。
3. 新建 **Secret（加密）** 环境变量：
   - 变量名：`GO_TARGETS_JSON`
   - 变量值：上一步输出的单行 JSON（含全部 23 条官方入口与原始邀请码）
4. 保存后重新触发部署即可生效。

## 四、DNS、HTTPS 与主域名规范配置

1. 在 **Custom domains** 中绑定 `jichangceyice.homes`（主域名）与 `www.jichangceyice.homes`。
2. 在 Cloudflare **SSL/TLS**：
   - 加密模式设为 **Full (strict)**；
   - 开启 **Always Use HTTPS** 与 **Automatic HTTPS Rewrites**。
3. 在 Cloudflare **Rules / Redirect Rules** 确认 `www.jichangceyice.homes/*` 以 HTTP `301` 跳转至 `https://jichangceyice.homes/$1`（因为静态资源直出默认不经过 Worker，Dashboard Redirect Rules 是最稳妥的兜底；若请求经过 Worker，`src/worker.js` 也会自动执行相同 301）。

## 五、上线后实网核验清单

- `https://jichangceyice.homes/` 返回 HTTP `200` 且 SSL 证书有效。
- `https://www.jichangceyice.homes/` 返回 HTTP `301` 跳至主域名。
- `https://jichangceyice.homes/sitemap.xml` 与 `/robots.txt` 返回 HTTP `200`。
- 抽查及全量检测 `https://jichangceyice.homes/go/shandianshu` 等 23 条跳转路由返回 HTTP `302` 且 `Location` 含完整邀请码参数，响应头含 `Cache-Control: no-store`、`Referrer-Policy: no-referrer`、`X-Robots-Tag: noindex, nofollow`。

## 六、搜索引擎提交（Google Search Console / Bing Webmaster Tools）

1. 将 Google Search Console 提供的真实 HTML 验证文件放入 `dist/` 并移除占位文件 `google-site-verification-placeholder.txt`。
2. 将 Bing Webmaster Tools 真实验证码填入 `dist/BingSiteAuth.xml`。
3. 重新构建部署后，分别在两家站长平台提交 `https://jichangceyice.homes/sitemap.xml`，并在真实看到“已编入索引”后再对外说明收录状态。
