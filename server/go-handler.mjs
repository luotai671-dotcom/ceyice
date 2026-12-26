/**
 * 服务端无感 HTTP 302 跳转核心处理器（永久规范五 & 八）
 * 注意：仅在服务端 / 本地 HTTP 预览服务 / Edge Functions 中调用。
 */

const SECURITY_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
  'Pragma': 'no-cache',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff',
};

const VALID_ID_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/i;

export function normalizeGoId(rawId) {
  if (typeof rawId !== 'string') return '';
  return rawId.trim().toLowerCase();
}

export function isSafeHttpTarget(rawUrl, requestOrigin = '') {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { ok: false, reason: 'unsupported-protocol' };
    }
    if (requestOrigin && parsed.origin === requestOrigin && parsed.pathname.startsWith('/go/')) {
      return { ok: false, reason: 'redirect-loop' };
    }
    // 原样返回 rawUrl，避免 URL.toString() 重序列化改写 #/?code=... 或 #/register?code=... 参数
    return { ok: true, url: rawUrl };
  } catch {
    return { ok: false, reason: 'invalid-url' };
  }
}

export function resolveGoRedirect(rawId, targetMap = {}, requestOrigin = '') {
  const id = normalizeGoId(rawId);
  if (!id || !VALID_ID_RE.test(id)) {
    return {
      status: 400,
      headers: { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' },
      body: 'Invalid redirect identifier.',
    };
  }

  const target = targetMap[id];
  if (!target || typeof target !== 'string') {
    return {
      status: 404,
      headers: { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' },
      body: 'Target not configured for this identifier.',
    };
  }

  const check = isSafeHttpTarget(target, requestOrigin);
  if (!check.ok) {
    return {
      status: 502,
      headers: { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' },
      body: `Blocked unsafe target (${check.reason}).`,
    };
  }

  return {
    status: 302,
    headers: {
      ...SECURITY_HEADERS,
      Location: check.url,
    },
    body: '',
  };
}
