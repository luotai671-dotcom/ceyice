/**
 * Cloudflare Workers + Static Assets 入口（仅部署机场测一测）
 * 作用：
 *  1) 拦截 /go/<id>（GET/HEAD），读取加密环境变量 GO_TARGETS_JSON 执行无感 302 跳转（保留完整哈希与邀请码）；
 *  2) 其余请求直接交由绑定 ASSETS 的静态资源目录 ./dist 提供服务。
 */
const SECURITY_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
  'Pragma': 'no-cache',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff',
};

function handleGoRedirect(rawId, env, request) {
  const id = String(rawId || '').trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9_-]{0,63}$/.test(id)) {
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

  const target = targetMap[id];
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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (
      url.hostname === 'www.jichangceyice.homes' ||
      (url.hostname === 'jichangceyice.homes' && url.protocol === 'http:')
    ) {
      url.protocol = 'https:';
      url.hostname = 'jichangceyice.homes';
      return Response.redirect(url.toString(), 301);
    }

    if (
      (request.method === 'GET' || request.method === 'HEAD') &&
      url.pathname.startsWith('/go/')
    ) {
      const rawId = url.pathname.slice('/go/'.length).replace(/\/+$/, '');
      return handleGoRedirect(rawId, env, request);
    }

    if (env && env.ASSETS && typeof env.ASSETS.fetch === 'function') {
      return env.ASSETS.fetch(request);
    }

    return new Response('Not Found', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  },
};
