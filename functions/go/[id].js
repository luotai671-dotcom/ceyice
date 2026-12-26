/**
 * Cloudflare Pages Functions 生产 HTTPS /go/<id> 无感 302 路由
 * 私有映射请通过环境变量 GO_TARGETS_JSON 注入（JSON 对象），严禁将 AFF 链接提交至公开静态目录。
 */
const SECURITY_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
  'Pragma': 'no-cache',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff',
};

export async function onRequestGet(context) {
  const { params, env, request } = context;
  const rawId = typeof params?.id === 'string' ? params.id.trim().toLowerCase() : '';
  if (!/^[a-z0-9][a-z0-9_-]{0,63}$/.test(rawId)) {
    return new Response('Invalid redirect identifier.', {
      status: 400,
      headers: { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  let targetMap = {};
  if (env && typeof env.GO_TARGETS_JSON === 'string' && env.GO_TARGETS_JSON.trim()) {
    try {
      const parsed = JSON.parse(env.GO_TARGETS_JSON);
      if (parsed && typeof parsed === 'object') {
        targetMap = parsed.targets && typeof parsed.targets === 'object' ? parsed.targets : parsed;
      }
    } catch {
      return new Response('Redirect configuration error.', {
        status: 500,
        headers: { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }
  }

  const target = targetMap[rawId];
  if (!target || typeof target !== 'string') {
    return new Response('Target not configured.', {
      status: 404,
      headers: { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  try {
    const targetUrl = new URL(target);
    const reqUrl = new URL(request.url);
    if (
      (targetUrl.protocol !== 'https:' && targetUrl.protocol !== 'http:') ||
      (targetUrl.origin === reqUrl.origin && targetUrl.pathname.startsWith('/go/'))
    ) {
      return new Response('Blocked unsafe redirect.', {
        status: 502,
        headers: { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }
    return new Response(null, {
      status: 302,
      headers: {
        ...SECURITY_HEADERS,
        Location: target,
      },
    });
  } catch {
    return new Response('Invalid target URL.', {
      status: 502,
      headers: { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}
