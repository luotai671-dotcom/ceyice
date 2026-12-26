/**
 * 机场测一测 — 轻量原生交互脚本
 * 支持：左侧分组折叠/展开、桌面端侧栏收起、移动端抽屉菜单、提纲高亮、动态版权年份、file:// 三端兼容直达
 */
(() => {
  const body = document.body;
  const sidebarToggle = document.querySelector('[data-sidebar-toggle]');
  const sidebarClose = document.querySelector('[data-sidebar-close]');
  const backdrop = document.querySelector('[data-nav-backdrop]');
  const isMobile = () => window.matchMedia('(max-width: 1024px)').matches;

  const closeMobileNav = () => {
    body.classList.remove('mobile-nav-open');
    if (sidebarToggle) sidebarToggle.setAttribute('aria-expanded', 'false');
  };

  const toggleNav = () => {
    if (isMobile()) {
      const opening = !body.classList.contains('mobile-nav-open');
      body.classList.toggle('mobile-nav-open', opening);
      if (sidebarToggle) sidebarToggle.setAttribute('aria-expanded', String(opening));
    } else {
      const collapsed = body.classList.toggle('sidebar-collapsed');
      if (sidebarToggle) sidebarToggle.setAttribute('aria-expanded', String(!collapsed));
      try {
        window.localStorage.setItem('cy_sidebar_collapsed', collapsed ? '1' : '0');
      } catch {
        /* 忽略存储受限环境 */
      }
    }
  };

  // 恢复桌面端折叠偏好
  try {
    if (!isMobile() && window.localStorage.getItem('cy_sidebar_collapsed') === '1') {
      body.classList.add('sidebar-collapsed');
      if (sidebarToggle) sidebarToggle.setAttribute('aria-expanded', 'false');
    }
  } catch {
    /* noop */
  }

  if (sidebarToggle) sidebarToggle.addEventListener('click', toggleNav);
  if (sidebarClose) sidebarClose.addEventListener('click', closeMobileNav);
  if (backdrop) backdrop.addEventListener('click', closeMobileNav);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && body.classList.contains('mobile-nav-open')) {
      closeMobileNav();
    }
  });

  // 一级分组手风琴展开/收起
  document.querySelectorAll('.nav-group-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = btn.closest('.nav-group');
      if (!group) return;
      const isOpen = group.getAttribute('data-open') !== 'false';
      group.setAttribute('data-open', isOpen ? 'false' : 'true');
      btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
    });
  });

  // 动态版权年份（永久规范十二）
  const yearNow = new Date().getFullYear();
  document.querySelectorAll('[data-current-year]').forEach((el) => {
    el.textContent = String(yearNow);
  });

  // 23 家服务商实时搜索、多维筛选与排序（支持协议/线路/价格/优惠码/默认顺序/价格升降序）
  document.querySelectorAll('[data-filter-controls]').forEach((bar) => {
    const scope = bar.getAttribute('data-filter-controls');
    const listWrap = document.querySelector(`[data-filter-list="${scope}"]`);
    if (!listWrap) return;
    const itemContainer = listWrap.querySelector('tbody') || listWrap;
    const items = Array.from(itemContainer.querySelectorAll('[data-filter-item]'));
    const qInput = bar.querySelector('[data-filter-query]');
    const routeSel = bar.querySelector('[data-filter-route]');
    const protocolSel = bar.querySelector('[data-filter-protocol]');
    const priceSel = bar.querySelector('[data-filter-price]');
    const couponSel = bar.querySelector('[data-filter-coupon]');
    const sortSel = bar.querySelector('[data-filter-sort]');
    const resetBtn = bar.querySelector('[data-filter-reset]');
    const countEl = bar.querySelector('[data-filter-count]');
    const emptyEl = bar.parentElement ? bar.parentElement.querySelector('[data-filter-empty]') : null;
    const quickPanel = document.querySelector(`[data-quick-filter-panel="${scope}"]`);
    const quickStatus = quickPanel ? quickPanel.querySelector(`[data-quick-filter-status="${scope}"]`) : null;
    const quickResetBtn = quickPanel ? quickPanel.querySelector(`[data-quick-filter-reset="${scope}"]`) : null;
    let quickPriceRange = null;

    const matchQuickPrice = (el) => {
      if (!quickPriceRange) return true;
      const p = Number(el.getAttribute('data-price-num') || 0);
      if (quickPriceRange === '8-10') return p >= 8 && p <= 10;
      if (quickPriceRange === '11-20') return p >= 11 && p <= 20;
      if (quickPriceRange === '21-30') return p >= 21 && p <= 30;
      return true;
    };

    const applyFilter = () => {
      const q = (qInput ? qInput.value : '').trim().toLowerCase();
      const route = routeSel ? routeSel.value : 'all';
      const protocol = protocolSel ? protocolSel.value : 'all';
      const price = priceSel ? priceSel.value : 'all';
      const coupon = couponSel ? couponSel.value : 'all';
      const sortMode = sortSel ? sortSel.value : 'rank-asc';

      const sorted = items.slice().sort((a, b) => {
        const ra = Number(a.getAttribute('data-rank') || 0);
        const rb = Number(b.getAttribute('data-rank') || 0);
        const pa = Number(a.getAttribute('data-price-num') || 0);
        const pb = Number(b.getAttribute('data-price-num') || 0);
        if (sortMode === 'price-asc') return pa - pb || ra - rb;
        if (sortMode === 'price-desc') return pb - pa || ra - rb;
        return ra - rb;
      });
      sorted.forEach((el) => itemContainer.appendChild(el));

      let visible = 0;
      sorted.forEach((el) => {
        const matchQ = !q || (el.getAttribute('data-search') || '').includes(q);
        const matchRoute = route === 'all' || el.getAttribute('data-route') === route;
        const matchProto =
          protocol === 'all' || (el.getAttribute('data-protocol') || '').split(',').includes(protocol);
        const matchPrice = quickPriceRange
          ? matchQuickPrice(el)
          : price === 'all' || el.getAttribute('data-price') === price;
        const matchCoupon = coupon === 'all' || el.getAttribute('data-coupon') === coupon;
        const show = matchQ && matchRoute && matchProto && matchPrice && matchCoupon;
        el.hidden = !show;
        if (show) visible++;
      });

      if (countEl) countEl.textContent = `显示 ${visible} / ${items.length} 家`;
      if (emptyEl) emptyEl.hidden = visible > 0;

      if (quickPanel) {
        quickPanel.querySelectorAll('[data-quick-price]').forEach((btn) => {
          btn.setAttribute('aria-pressed', String(quickPriceRange === btn.getAttribute('data-quick-price')));
        });
        quickPanel.querySelectorAll('[data-quick-route]').forEach((btn) => {
          btn.setAttribute('aria-pressed', String(route === btn.getAttribute('data-quick-route')));
        });
        quickPanel.querySelectorAll('[data-quick-coupon]').forEach((btn) => {
          btn.setAttribute('aria-pressed', String(coupon === btn.getAttribute('data-quick-coupon')));
        });
        const hasAnyFilter = Boolean(
          q || route !== 'all' || protocol !== 'all' || price !== 'all' || coupon !== 'all' || quickPriceRange
        );
        if (quickStatus) {
          quickStatus.textContent = hasAnyFilter
            ? `已筛出 ${visible} / ${items.length} 家`
            : `当前显示 ${visible} / ${items.length} 家`;
        }
        if (quickResetBtn) quickResetBtn.hidden = !hasAnyFilter;
      }
    };

    const resetAllFilters = () => {
      quickPriceRange = null;
      if (qInput) qInput.value = '';
      if (routeSel) routeSel.value = 'all';
      if (protocolSel) protocolSel.value = 'all';
      if (priceSel) priceSel.value = 'all';
      if (couponSel) couponSel.value = 'all';
      if (sortSel) sortSel.value = 'rank-asc';
      applyFilter();
    };

    if (qInput) qInput.addEventListener('input', applyFilter);
    if (routeSel) routeSel.addEventListener('change', applyFilter);
    if (protocolSel) protocolSel.addEventListener('change', applyFilter);
    if (priceSel) {
      priceSel.addEventListener('change', () => {
        quickPriceRange = null;
        applyFilter();
      });
    }
    if (couponSel) couponSel.addEventListener('change', applyFilter);
    if (sortSel) sortSel.addEventListener('change', applyFilter);
    if (resetBtn) resetBtn.addEventListener('click', resetAllFilters);

    if (quickPanel) {
      quickPanel.addEventListener('click', (e) => {
        const btn = e.target instanceof Element ? e.target.closest('button') : null;
        if (!btn) return;
        if (btn.hasAttribute('data-quick-price')) {
          const val = btn.getAttribute('data-quick-price');
          quickPriceRange = quickPriceRange === val ? null : val;
          if (priceSel) priceSel.value = 'all';
          applyFilter();
        } else if (btn.hasAttribute('data-quick-route')) {
          const val = btn.getAttribute('data-quick-route');
          if (routeSel) routeSel.value = routeSel.value === val ? 'all' : val;
          applyFilter();
        } else if (btn.hasAttribute('data-quick-coupon')) {
          const val = btn.getAttribute('data-quick-coupon');
          if (couponSel) couponSel.value = couponSel.value === val ? 'all' : val;
          applyFilter();
        } else if (btn.hasAttribute('data-quick-filter-reset')) {
          resetAllFilters();
        }
      });
    }
    applyFilter();
  });

  // 文章实时搜索（首页 20 核心研究、/articles/、/ai-guides/、专题目录等）
  document.querySelectorAll('[data-article-search]').forEach((bar) => {
    const scope = bar.getAttribute('data-article-search');
    const listWrap = document.querySelector(`[data-article-list="${scope}"]`);
    if (!listWrap) return;
    const items = Array.from(listWrap.querySelectorAll('[data-article-item]'));
    const qInput = bar.querySelector('[data-article-query]');
    const resetBtn = bar.querySelector('[data-article-reset]');
    const countEl = bar.querySelector('[data-article-count]');
    const emptyEl = bar.parentElement ? bar.parentElement.querySelector('[data-article-empty]') : null;

    const applyArticleFilter = () => {
      const q = (qInput ? qInput.value : '').trim().toLowerCase();
      let visible = 0;
      items.forEach((el) => {
        const show = !q || (el.getAttribute('data-article-text') || '').includes(q);
        el.hidden = !show;
        if (show) visible++;
      });
      if (countEl) countEl.textContent = q ? `匹配 ${visible} / ${items.length} 篇` : `共 ${items.length} 篇`;
      if (emptyEl) emptyEl.hidden = visible > 0;
    };

    if (qInput) qInput.addEventListener('input', applyArticleFilter);
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (qInput) qInput.value = '';
        applyArticleFilter();
        if (qInput) qInput.focus();
      });
    }
  });

  // 优惠码一键复制 + 即时提示条
  const toastEl = document.querySelector('[data-copy-toast]');
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2200);
  };

  document.addEventListener('click', async (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-copy-coupon]') : null;
    if (!btn) return;
    e.preventDefault();
    const code = btn.getAttribute('data-copy-coupon') || '';
    if (!code) return;
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = code;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }
    const origText = btn.getAttribute('data-orig-label') || btn.textContent;
    btn.setAttribute('data-orig-label', origText);
    btn.textContent = copied ? '已复制 ✓' : '复制失败';
    btn.classList.toggle('is-copied', copied);
    showToast(copied ? `优惠码 ${code} 已复制到剪贴板` : `请手动复制优惠码：${code}`);
    setTimeout(() => {
      btn.textContent = origText;
      btn.classList.remove('is-copied');
    }, 1800);
  });

  // 阅读进度条
  const progressBar = document.querySelector('[data-reading-progress]');
  if (progressBar) {
    let ticking = false;
    const updateProgress = () => {
      const doc = document.documentElement;
      const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100));
      progressBar.style.width = `${pct.toFixed(1)}%`;
      ticking = false;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateProgress);
        }
      },
      { passive: true }
    );
    updateProgress();
  }

  // 长文右侧提纲滚动高亮 + 点击即时高亮 + 移动端折叠目录点击自动收起
  const tocLinks = Array.from(document.querySelectorAll('.page-toc a[href^="#"]'));
  if (tocLinks.length > 0) {
    const setActiveToc = (hash) => {
      tocLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === hash);
      });
    };
    setActiveToc(window.location.hash && tocLinks.some((l) => l.getAttribute('href') === window.location.hash) ? window.location.hash : tocLinks[0].getAttribute('href'));
    tocLinks.forEach((link) => {
      link.addEventListener('click', () => {
        const hash = link.getAttribute('href');
        if (hash) setActiveToc(hash);
      });
    });
    if ('IntersectionObserver' in window) {
      const sections = tocLinks
        .map((a) => document.getElementById(a.getAttribute('href').slice(1)))
        .filter(Boolean);
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveToc(`#${entry.target.id}`);
            }
          });
        },
        { rootMargin: '-18% 0px -65% 0px', threshold: 0 }
      );
      sections.forEach((sec) => observer.observe(sec));
    }
  }

  document.querySelectorAll('.article-mobile-toc a[href^="#"], .rec-mobile-toc a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => {
      const details = link.closest('details');
      if (details) details.open = false;
    });
  });

  // AI 76 品牌即时搜索过滤
  document.querySelectorAll('[data-brand-search]').forEach((bar) => {
    const scope = bar.getAttribute('data-brand-search');
    const listWrap = document.querySelector(`[data-brand-list="${scope}"]`);
    if (!listWrap) return;
    const input = bar.querySelector('[data-brand-query]');
    const resetBtn = bar.querySelector('[data-brand-reset]');
    const countEl = bar.querySelector('[data-brand-count]');
    const emptyEl = bar.parentElement ? bar.parentElement.querySelector('[data-brand-empty]') : null;
    const cards = Array.from(listWrap.querySelectorAll('[data-brand-card]'));
    const chapters = Array.from(listWrap.querySelectorAll('[data-brand-chapter]'));

    const applyBrandSearch = () => {
      const q = (input ? input.value : '').trim().toLowerCase();
      let visible = 0;
      cards.forEach((card) => {
        const hay = card.getAttribute('data-brand-text') || '';
        const show = !q || hay.includes(q);
        card.hidden = !show;
        if (show) visible++;
      });
      chapters.forEach((chap) => {
        if (!q) {
          chap.hidden = false;
          return;
        }
        const anyMatch = Array.from(chap.querySelectorAll('[data-brand-card]')).some((c) => !c.hidden);
        chap.hidden = !anyMatch;
      });
      if (countEl) {
        countEl.textContent = q ? `匹配 ${visible} / ${cards.length} 款` : `共 ${cards.length} 款品牌`;
      }
      if (emptyEl) emptyEl.hidden = visible > 0;
    };

    if (input) input.addEventListener('input', applyBrandSearch);
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (input) input.value = '';
        applyBrandSearch();
        if (input) input.focus();
      });
    }
  });

  // 客户端中心 17 款独立客户端即时搜索过滤
  document.querySelectorAll('[data-client-search]').forEach((bar) => {
    const scope = bar.getAttribute('data-client-search');
    const listWrap = document.querySelector(`[data-client-list="${scope}"]`);
    if (!listWrap) return;
    const input = bar.querySelector('[data-client-query]');
    const resetBtn = bar.querySelector('[data-client-reset]');
    const countEl = bar.querySelector('[data-client-count]');
    const emptyEl = bar.parentElement ? bar.parentElement.querySelector('[data-client-empty]') : null;
    const cards = Array.from(listWrap.querySelectorAll('[data-client-card]'));
    const sections = Array.from(listWrap.querySelectorAll('[data-client-section]'));
    const uniqueTotal = new Set(cards.map((c) => c.getAttribute('href'))).size;

    const applyClientSearch = () => {
      const q = (input ? input.value : '').trim().toLowerCase();
      const matchedHrefs = new Set();
      cards.forEach((card) => {
        const hay = card.getAttribute('data-client-text') || '';
        const show = !q || hay.includes(q);
        card.hidden = !show;
        if (show) matchedHrefs.add(card.getAttribute('href'));
      });
      sections.forEach((sec) => {
        if (!q) {
          sec.hidden = false;
          return;
        }
        sec.hidden = !Array.from(sec.querySelectorAll('[data-client-card]')).some((c) => !c.hidden);
      });
      if (countEl) {
        countEl.textContent = q ? `匹配 ${matchedHrefs.size} / ${uniqueTotal} 款` : `共 ${uniqueTotal} 款独立客户端`;
      }
      if (emptyEl) emptyEl.hidden = matchedHrefs.size > 0;
    };

    if (input) input.addEventListener('input', applyClientSearch);
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (input) input.value = '';
        applyClientSearch();
        if (input) input.focus();
      });
    }
  });

  // file:// 本地离线预览兼容（永久规范八）：
  // 1) 仅在 file: 协议下动态加载不打包入 dist/ 的本地私有映射 server/offline-go-map.js；
  // 2) 为站内目录型相对链接自动补全 index.html，确保离线双击也可直接切换页面；
  // 3) 若点击 /go/<id> 链接，读取私有映射直达目标，零阻拦弹窗。
  if (window.location.protocol === 'file:') {
    const appScript = document.querySelector('script[src$="assets/app.js"]');
    if (appScript) {
      try {
        const mapUrl = new URL('../../server/offline-go-map.js', appScript.src);
        const s = document.createElement('script');
        s.src = mapUrl.href;
        s.async = false;
        document.head.appendChild(s);
      } catch {
        /* 忽略离线映射缺失 */
      }
    }
    document.querySelectorAll('a[href]').forEach((a) => {
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:')) {
        return;
      }
      if (href.includes('/go/') || a.hasAttribute('data-go-id')) {
        a.addEventListener('click', (e) => {
          const map = window.__CY_OFFLINE_GO_MAP__ || {};
          const explicitId = a.getAttribute('data-go-id');
          const match = href.match(/\/go\/([a-z0-9_-]+)/i);
          const id = (explicitId || (match ? match[1] : '')).toLowerCase();
          if (id && map[id]) {
            e.preventDefault();
            window.location.href = map[id];
          }
        });
        return;
      }
      const [pathPart, hashPart] = href.split('#');
      if (pathPart && pathPart.endsWith('/')) {
        a.setAttribute('href', `${pathPart}index.html${hashPart ? `#${hashPart}` : ''}`);
      }
    });
  }
})();
