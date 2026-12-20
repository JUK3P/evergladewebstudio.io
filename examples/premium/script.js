// Tidewater Supply Co. — Premium package example
// Shared storefront logic: cart, product rendering, shop filters, journal, FAQ, contact form.
(function () {
  'use strict';

  var PRODUCTS = window.TIDEWATER_PRODUCTS || [];
  var CATEGORIES = window.TIDEWATER_CATEGORIES || [];
  var CART_KEY = 'tidewater_cart_v1';
  var PROMO_KEY = 'tidewater_promo_v1';
  var PROMO_CODES = { TIDE10: 0.10 };
  var FREE_SHIP_OVER = 75;
  var FLAT_SHIPPING = 8;

  // ---------- Small helpers ----------
  function $(selector, root) { return (root || document).querySelector(selector); }
  function $all(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }

  function escapeHTML(value) {
    return String(value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function priceLabel(amount) {
    return '$' + (Math.abs(amount - Math.round(amount)) < 0.005 ? String(Math.round(amount)) : amount.toFixed(2));
  }

  function money(amount) {
    return '$' + amount.toFixed(2);
  }

  function findProduct(id) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].id === id) return PRODUCTS[i];
    }
    return null;
  }

  function categoryLabel(key) {
    for (var i = 0; i < CATEGORIES.length; i++) {
      if (CATEGORIES[i].key === key) return CATEGORIES[i].label;
    }
    return key;
  }

  function defaultVariant(product) {
    return product.variants && product.variants.length ? product.variants[0].label : 'Standard';
  }

  function variantPrice(product, label) {
    var list = product.variants || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].label === label) return product.price + (list[i].delta || 0);
    }
    return product.price;
  }

  // ---------- Toast ----------
  var toastTimer = null;
  function showToast(message) {
    var toast = document.getElementById('tidewater-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'tidewater-toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 2800);
  }

  // ---------- Cart storage ----------
  function loadCart() {
    try {
      var raw = window.localStorage.getItem(CART_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (item) {
        return item && findProduct(item.id) && typeof item.qty === 'number' && item.qty > 0;
      });
    } catch (err) {
      return [];
    }
  }

  function saveCart(cart) {
    try { window.localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (err) { /* storage can be blocked */ }
  }

  function cartLineKey(id, variant) { return id + '|' + variant; }

  function cartCount(cart) {
    return cart.reduce(function (sum, item) { return sum + item.qty; }, 0);
  }

  function updateCartBadges() {
    var count = cartCount(loadCart());
    $all('[data-cart-count]').forEach(function (el) {
      el.textContent = String(count);
      el.classList.toggle('is-zero', count === 0);
    });
    $all('.cart-link').forEach(function (link) {
      link.setAttribute('aria-label', 'Open cart, ' + count + (count === 1 ? ' item' : ' items'));
    });
  }

  function addToCart(id, variant, qty) {
    var product = findProduct(id);
    if (!product) return;
    variant = variant || defaultVariant(product);
    qty = Math.max(1, parseInt(qty, 10) || 1);
    var cart = loadCart();
    var key = cartLineKey(id, variant);
    var existing = null;
    for (var i = 0; i < cart.length; i++) {
      if (cartLineKey(cart[i].id, cart[i].variant) === key) existing = cart[i];
    }
    if (existing) {
      existing.qty = Math.min(99, existing.qty + qty);
    } else {
      cart.push({ id: id, variant: variant, qty: Math.min(99, qty) });
    }
    saveCart(cart);
    updateCartBadges();
    showToast(product.name + ' added to cart');
  }

  // ---------- Product card (grids) ----------
  function productCardHTML(product) {
    var out = [];
    var url = 'product.html?id=' + encodeURIComponent(product.id);
    out.push('<article class="product-card">');
    out.push('  <a class="product-media" href="' + url + '" aria-label="View ' + escapeHTML(product.name) + '">');
    out.push('    <img src="' + product.image + '" alt="' + escapeHTML(product.alt) + '" loading="lazy" width="800" height="800">');
    if (product.badge) {
      out.push('    <span class="badge badge-' + (product.badgeType || 'navy') + '">' + escapeHTML(product.badge) + '</span>');
    }
    out.push('  </a>');
    out.push('  <div class="product-info">');
    out.push('    <div class="product-meta"><span class="product-cat">' + escapeHTML(categoryLabel(product.category)) + '</span><span class="product-price">' + priceLabel(product.price) + '</span></div>');
    out.push('    <h3><a href="' + url + '">' + escapeHTML(product.name) + '</a></h3>');
    out.push('    <p class="product-desc">' + escapeHTML(product.blurb) + '</p>');
    out.push('    <button class="btn btn-add" type="button" data-add="' + product.id + '">Quick add <span aria-hidden="true">+</span></button>');
    out.push('  </div>');
    out.push('</article>');
    return out.join('\n');
  }

  // Global quick-add handler (works for any grid on any page)
  document.addEventListener('click', function (event) {
    var btn = event.target.closest ? event.target.closest('[data-add]') : null;
    if (!btn) return;
    var product = findProduct(btn.getAttribute('data-add'));
    if (!product) return;
    addToCart(product.id, defaultVariant(product), 1);
    if (!btn.dataset.original) btn.dataset.original = btn.innerHTML;
    btn.innerHTML = 'Added <span aria-hidden="true">&#10003;</span>';
    btn.classList.add('is-added');
    setTimeout(function () {
      if (btn.dataset.original) btn.innerHTML = btn.dataset.original;
      btn.classList.remove('is-added');
    }, 1400);
  });

  // ---------- Mobile nav + header ----------
  var navToggle = $('.nav-toggle');
  var navLinks = $('#nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var open = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    $all('a', navLinks).forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  var header = $('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ---------- Reveal ----------
  var revealItems = $all('.reveal');
  if ('IntersectionObserver' in window && revealItems.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    revealItems.forEach(function (item) { observer.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add('is-visible'); });
  }

  // ---------- Accordions (generic) ----------
  function initAccordions(root) {
    var scope = root || document;
    $all('.acc-btn', scope).forEach(function (btn) {
      if (btn.dataset.bound === '1') return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', function () {
        var item = btn.closest('.acc-item');
        var open = btn.getAttribute('aria-expanded') === 'true';
        if (open) {
          closeAcc(btn);
        } else {
          // Close other open answers in the same accordion (all FAQ groups share one scope)
          var scopeNode = btn.closest('#faq-accordions') || btn.closest('.accordion');
          if (scopeNode) {
            $all('.acc-btn[aria-expanded="true"]', scopeNode).forEach(function (other) {
              if (other !== btn) closeAcc(other);
            });
          }
          openAcc(btn);
        }
      });
    });
  }
  function openAcc(btn) {
    btn.setAttribute('aria-expanded', 'true');
    var item = btn.closest('.acc-item');
    if (item) item.classList.add('is-open');
  }
  function closeAcc(btn) {
    btn.setAttribute('aria-expanded', 'false');
    var item = btn.closest('.acc-item');
    if (item) item.classList.remove('is-open');
  }
  $all('.acc-item').forEach(function (item) {
    var btn = $('.acc-btn', item);
    if (!btn) return;
    var open = btn.getAttribute('aria-expanded') === 'true';
    item.classList.toggle('is-open', open);
  });
  initAccordions(document);

  // ---------- Home: featured products ----------
  var featuredGrid = document.getElementById('featured-grid');
  if (featuredGrid) {
    var featured = PRODUCTS.filter(function (p) { return p.featured; }).slice(0, 4);
    featuredGrid.innerHTML = featured.map(productCardHTML).join('\n');
  }

  // ---------- Shop page ----------
  var shopGrid = document.getElementById('shop-grid');
  if (shopGrid) {
    var filtersWrap = document.getElementById('shop-filters');
    var searchInput = document.getElementById('shop-search');
    var sortSelect = document.getElementById('shop-sort');
    var countEl = document.getElementById('result-count');
    var emptyEl = document.getElementById('shop-empty');
    var clearBtn = document.getElementById('clear-filters');

    var params = new URLSearchParams(window.location.search);
    var urlCategory = params.get('category');
    var validCategory = CATEGORIES.some(function (c) { return c.key === urlCategory; }) ? urlCategory : 'all';

    var state = { category: validCategory, search: '', sort: 'featured' };

    // Category pills
    var pillHTML = ['<button class="pill' + (state.category === 'all' ? ' is-active' : '') + '" type="button" data-filter="all" aria-pressed="' + (state.category === 'all') + '">All <span>' + PRODUCTS.length + '</span></button>'];
    CATEGORIES.forEach(function (cat) {
      var n = PRODUCTS.filter(function (p) { return p.category === cat.key; }).length;
      var active = state.category === cat.key;
      pillHTML.push('<button class="pill' + (active ? ' is-active' : '') + '" type="button" data-filter="' + cat.key + '" aria-pressed="' + active + '">' + escapeHTML(cat.label) + ' <span>' + n + '</span></button>');
    });
    filtersWrap.innerHTML = pillHTML.join('');

    function renderShop() {
      var list = PRODUCTS.filter(function (p) {
        var matchCat = state.category === 'all' || p.category === state.category;
        var needle = state.search.trim().toLowerCase();
        var haystack = (p.name + ' ' + p.blurb + ' ' + categoryLabel(p.category) + ' ' + (p.badge || '')).toLowerCase();
        var matchSearch = !needle || haystack.indexOf(needle) !== -1;
        return matchCat && matchSearch;
      });

      if (state.sort === 'price-asc') list.sort(function (a, b) { return a.price - b.price; });
      else if (state.sort === 'price-desc') list.sort(function (a, b) { return b.price - a.price; });
      else if (state.sort === 'name') list.sort(function (a, b) { return a.name.localeCompare(b.name); });
      else list.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });

      shopGrid.innerHTML = list.map(productCardHTML).join('\n');
      shopGrid.classList.toggle('is-hidden', list.length === 0);
      emptyEl.classList.toggle('is-hidden', list.length !== 0);
      countEl.textContent = 'Showing ' + list.length + ' of ' + PRODUCTS.length + ' products';
    }

    filtersWrap.addEventListener('click', function (event) {
      var btn = event.target.closest ? event.target.closest('.pill') : null;
      if (!btn) return;
      state.category = btn.getAttribute('data-filter');
      $all('.pill', filtersWrap).forEach(function (p) {
        var active = p === btn;
        p.classList.toggle('is-active', active);
        p.setAttribute('aria-pressed', String(active));
      });
      renderShop();
    });

    searchInput.addEventListener('input', function () {
      state.search = searchInput.value;
      renderShop();
    });

    sortSelect.addEventListener('change', function () {
      state.sort = sortSelect.value;
      renderShop();
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        state.category = 'all';
        state.search = '';
        state.sort = 'featured';
        searchInput.value = '';
        sortSelect.value = 'featured';
        $all('.pill', filtersWrap).forEach(function (p) {
          var active = p.getAttribute('data-filter') === 'all';
          p.classList.toggle('is-active', active);
          p.setAttribute('aria-pressed', String(active));
        });
        renderShop();
      });
    }

    renderShop();
  }

  // ---------- Product detail page ----------
  var detailWrap = document.getElementById('product-detail');
  if (detailWrap) {
    var paramsP = new URLSearchParams(window.location.search);
    var product = findProduct(paramsP.get('id'));
    var relatedSection = document.getElementById('related-section');
    var missingBox = document.getElementById('product-missing');
    var crumbName = document.getElementById('crumb-name');

    if (!product) {
      detailWrap.classList.add('is-hidden');
      if (relatedSection) relatedSection.classList.add('is-hidden');
      if (missingBox) missingBox.classList.remove('is-hidden');
      if (crumbName) crumbName.textContent = 'Not found';
    } else {
      document.title = product.name + ' \u2014 Tidewater Supply Co.';
      if (crumbName) crumbName.textContent = product.name;

      var defaultVariantLabel = defaultVariant(product);
      var selectedVariant = defaultVariantLabel;
      var qty = 1;

      var detailsItems = (product.details || []).map(function (d) { return '<li>' + escapeHTML(d) + '</li>'; }).join('');
      var variantBtns = (product.variants || []).map(function (v, i) {
        return '<button type="button" class="variant-btn' + (i === 0 ? ' is-active' : '') + '" data-variant="' + escapeHTML(v.label) + '" data-delta="' + (v.delta || 0) + '" aria-pressed="' + (i === 0) + '">' + escapeHTML(v.label) + (v.delta ? ' <small>+' + priceLabel(v.delta) + '</small>' : '') + '</button>';
      }).join('');

      var badgeHTML = product.badge ? '<span class="badge badge-' + (product.badgeType || 'navy') + '">' + escapeHTML(product.badge) + '</span>' : '';

      detailWrap.innerHTML = [
        '<div class="product-layout">',
        '  <div class="p-media">',
        '    <div class="p-main" id="p-main">',
        '      <img src="' + product.image + '" alt="' + escapeHTML(product.alt) + '" width="800" height="800">',
        badgeHTML,
        '    </div>',
        '    <div class="p-thumbs" role="group" aria-label="Product views">',
        '      <button type="button" class="p-thumb is-active" data-tint="sand" aria-label="Sand background view" aria-pressed="true"><img src="' + product.image + '" alt=""></button>',
        '      <button type="button" class="p-thumb tint-seafoam" data-tint="seafoam" aria-label="Seafoam background view" aria-pressed="false"><img src="' + product.image + '" alt=""></button>',
        '      <button type="button" class="p-thumb tint-navy" data-tint="navy" aria-label="Navy background view" aria-pressed="false"><img src="' + product.image + '" alt=""></button>',
        '    </div>',
        '  </div>',
        '  <div class="p-info">',
        '    <p class="p-cat">' + escapeHTML(categoryLabel(product.category)) + '</p>',
        '    <h1>' + escapeHTML(product.name) + '</h1>',
        '    <p class="p-price" id="p-price">' + priceLabel(product.price) + '</p>',
        '    <p class="p-desc">' + escapeHTML(product.description) + '</p>',
        '    <div class="p-variants">',
        '      <span class="p-label">' + ((product.variants || []).length > 1 ? 'Choose an option' : 'Option') + '</span>',
        '      <div class="variant-row" role="group" aria-label="Product options">' + variantBtns + '</div>',
        '    </div>',
        '    <div class="p-buy">',
        '      <div class="qty" role="group" aria-label="Quantity">',
        '        <button type="button" data-p-qty="-1" aria-label="Decrease quantity">&minus;</button>',
        '        <span id="p-qty" aria-live="polite">1</span>',
        '        <button type="button" data-p-qty="1" aria-label="Increase quantity">+</button>',
        '      </div>',
        '      <button type="button" class="btn btn-coral btn-add-lg" id="add-to-cart">Add to cart \u2014 <span id="p-total">' + priceLabel(product.price) + '</span></button>',
        '    </div>',
        '    <ul class="p-perks">',
        '      <li>Free shipping on orders over $' + FREE_SHIP_OVER + '</li>',
        '      <li>30-day returns on unused items</li>',
        '      <li>Demo product &mdash; no real orders are placed</li>',
        '    </ul>',
        '    <div class="accordion p-accordion">',
        '      <div class="acc-item is-open">',
        '        <button class="acc-btn" type="button" aria-expanded="true" aria-controls="p-acc-details">Details &amp; materials<span class="acc-icon" aria-hidden="true"></span></button>',
        '        <div class="acc-panel" id="p-acc-details"><div class="acc-panel-inner"><ul class="detail-list">' + detailsItems + '</ul></div></div>',
        '      </div>',
        '      <div class="acc-item">',
        '        <button class="acc-btn" type="button" aria-expanded="false" aria-controls="p-acc-care">Care<span class="acc-icon" aria-hidden="true"></span></button>',
        '        <div class="acc-panel" id="p-acc-care"><div class="acc-panel-inner"><p>' + escapeHTML(product.care) + '</p></div></div>',
        '      </div>',
        '      <div class="acc-item">',
        '        <button class="acc-btn" type="button" aria-expanded="false" aria-controls="p-acc-ship">Shipping &amp; returns<span class="acc-icon" aria-hidden="true"></span></button>',
        '        <div class="acc-panel" id="p-acc-ship"><div class="acc-panel-inner"><p>Orders ship from Florida in 1 to 2 business days and arrive in 2 to 5 business days. Shipping is $' + FLAT_SHIPPING + ' on orders under $' + FREE_SHIP_OVER + ' and free above that. Unused items can be returned within 30 days. This demo store does not process real orders or payments.</p></div></div>',
        '      </div>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join('\n');

      var priceEl = document.getElementById('p-price');
      var totalEl = document.getElementById('p-total');
      var qtyEl = document.getElementById('p-qty');

      function refreshProductPrice() {
        var unit = variantPrice(product, selectedVariant);
        priceEl.textContent = priceLabel(unit);
        totalEl.textContent = priceLabel(unit * qty);
        qtyEl.textContent = String(qty);
      }

      detailWrap.addEventListener('click', function (event) {
        var target = event.target;
        var variantBtn = target.closest ? target.closest('.variant-btn') : null;
        if (variantBtn) {
          selectedVariant = variantBtn.getAttribute('data-variant');
          $all('.variant-btn', detailWrap).forEach(function (b) {
            var active = b === variantBtn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', String(active));
          });
          refreshProductPrice();
          return;
        }
        var stepBtn = target.closest ? target.closest('[data-p-qty]') : null;
        if (stepBtn) {
          var step = parseInt(stepBtn.getAttribute('data-p-qty'), 10) || 0;
          qty = Math.min(99, Math.max(1, qty + step));
          refreshProductPrice();
          return;
        }
        var thumb = target.closest ? target.closest('.p-thumb') : null;
        if (thumb) {
          var main = document.getElementById('p-main');
          main.classList.remove('tint-seafoam', 'tint-navy');
          var tint = thumb.getAttribute('data-tint');
          if (tint === 'seafoam' || tint === 'navy') main.classList.add('tint-' + tint);
          $all('.p-thumb', detailWrap).forEach(function (t) {
            var active = t === thumb;
            t.classList.toggle('is-active', active);
            t.setAttribute('aria-pressed', String(active));
          });
          return;
        }
        var addBtn = target.closest ? target.closest('#add-to-cart') : null;
        if (addBtn) {
          addToCart(product.id, selectedVariant, qty);
        }
      });

      initAccordions(detailWrap);

      // Related products
      var relatedGrid = document.getElementById('related-grid');
      if (relatedGrid) {
        var others = PRODUCTS.filter(function (p) { return p.id !== product.id; });
        others.sort(function (a, b) {
          var aScore = (a.category === product.category ? 2 : 0) + (a.featured ? 1 : 0);
          var bScore = (b.category === product.category ? 2 : 0) + (b.featured ? 1 : 0);
          return bScore - aScore;
        });
        relatedGrid.innerHTML = others.slice(0, 4).map(productCardHTML).join('\n');
      }
    }
  }

  // ---------- Cart page ----------
  var cartContent = document.getElementById('cart-content');
  if (cartContent) {
    var promoMsg = '';
    var promoError = false;

    function getPromo() {
      try { return window.sessionStorage.getItem(PROMO_KEY) || ''; } catch (err) { return ''; }
    }
    function setPromo(code) {
      try {
        if (code) window.sessionStorage.setItem(PROMO_KEY, code);
        else window.sessionStorage.removeItem(PROMO_KEY);
      } catch (err) { /* ignore */ }
    }

    function renderCart() {
      var cart = loadCart();
      if (!cart.length) {
        cartContent.innerHTML = [
          '<div class="cart-empty">',
          '  <div class="cart-empty-icon" aria-hidden="true"><svg viewBox="0 0 48 48" width="46" height="46" fill="none" stroke="#0F2C3C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 10h6l4 22h20l4-15H14"/><circle cx="19" cy="39" r="2.6"/><circle cx="34" cy="39" r="2.6"/></svg></div>',
          '  <h2>Your cart is empty.</h2>',
          '  <p>It looks like you have not added anything yet. The tote is a good place to start.</p>',
          '  <a class="btn btn-coral" href="shop.html">Shop the collection <span aria-hidden="true">&rarr;</span></a>',
          '</div>'
        ].join('\n');
        updateCartBadges();
        return;
      }

      var subtotal = 0;
      var rows = cart.map(function (item) {
        var p = findProduct(item.id);
        var unit = variantPrice(p, item.variant);
        var line = unit * item.qty;
        subtotal += line;
        var key = escapeHTML(cartLineKey(item.id, item.variant));
        return [
          '<div class="cart-row" data-key="' + key + '">',
          '  <div class="cart-prod">',
          '    <a class="cart-thumb" href="product.html?id=' + p.id + '" aria-label="View ' + escapeHTML(p.name) + '"><img src="' + p.image + '" alt="" width="96" height="96"></a>',
          '    <div class="cart-prod-info">',
          '      <a class="cart-name" href="product.html?id=' + p.id + '">' + escapeHTML(p.name) + '</a>',
          '      <p class="cart-var">' + escapeHTML(item.variant) + ' &middot; ' + priceLabel(unit) + ' each</p>',
          '      <button type="button" class="cart-remove" data-cart-remove>Remove</button>',
          '    </div>',
          '  </div>',
          '  <div class="qty" role="group" aria-label="Quantity for ' + escapeHTML(p.name) + '">',
          '    <button type="button" data-cart-step="-1" aria-label="Decrease quantity">&minus;</button>',
          '    <span>' + item.qty + '</span>',
          '    <button type="button" data-cart-step="1" aria-label="Increase quantity">+</button>',
          '  </div>',
          '  <div class="cart-line-price">' + money(line) + '</div>',
          '</div>'
        ].join('\n');
      }).join('\n');

      var code = getPromo();
      var discountRate = PROMO_CODES[code] || 0;
      var discount = subtotal * discountRate;
      var afterDiscount = subtotal - discount;
      var shipping = afterDiscount >= FREE_SHIP_OVER ? 0 : FLAT_SHIPPING;
      var total = afterDiscount + shipping;
      var remaining = FREE_SHIP_OVER - afterDiscount;

      var shipNote = shipping === 0
        ? 'Your order ships free.'
        : 'Add ' + money(remaining) + ' more to get free shipping.';

      cartContent.innerHTML = [
        '<div class="cart-layout">',
        '  <div class="cart-items">',
        '    <div class="cart-items-head"><span>Product</span><span>Qty</span><span>Total</span></div>',
        rows,
        '  </div>',
        '  <aside class="cart-summary" aria-label="Order summary">',
        '    <h2>Order summary</h2>',
        '    <dl class="totals">',
        '      <div><dt>Subtotal</dt><dd>' + money(subtotal) + '</dd></div>',
        '      <div class="discount-row' + (discount > 0 ? '' : ' is-hidden') + '"><dt>Discount (' + escapeHTML(code) + ')</dt><dd>&minus;' + money(discount) + '</dd></div>',
        '      <div><dt>Shipping</dt><dd>' + (shipping === 0 ? 'Free' : money(shipping)) + '</dd></div>',
        '      <div class="total-row"><dt>Total</dt><dd>' + money(total) + '</dd></div>',
        '    </dl>',
        '    <p class="ship-note">' + shipNote + '</p>',
        '    <form class="promo-form" id="promo-form" novalidate>',
        '      <label class="sr-only" for="promo-input">Promo code</label>',
        '      <input type="text" id="promo-input" name="promo" placeholder="Promo code (try TIDE10)" autocomplete="off" value="' + (discountRate ? '' : '') + '">',
        '      <button type="submit" class="btn btn-outline-light btn-small">' + (discountRate ? 'Change' : 'Apply') + '</button>',
        '    </form>',
        (discountRate ? '    <button type="button" class="promo-remove" data-remove-promo>Remove ' + escapeHTML(code) + '</button>' : ''),
        '    <p class="promo-msg' + (promoError ? ' is-error' : '') + '" id="promo-msg" role="status">' + escapeHTML(promoMsg) + '</p>',
        '    <button type="button" class="btn btn-coral btn-full" id="checkout-btn">Checkout <span aria-hidden="true">&rarr;</span></button>',
        '    <p class="checkout-notice" id="checkout-notice" role="status"></p>',
        '    <a href="shop.html" class="text-link center-link">&larr; Continue shopping</a>',
        '    <p class="cart-demo-note">Demo store: your cart and promo code are saved in this browser only. Checkout is not connected to a payment system.</p>',
        '  </aside>',
        '</div>'
      ].join('\n');
      updateCartBadges();
    }

    cartContent.addEventListener('click', function (event) {
      var target = event.target;
      var row = target.closest ? target.closest('.cart-row') : null;

      var removeBtn = target.closest ? target.closest('[data-cart-remove]') : null;
      if (removeBtn && row) {
        var key = row.getAttribute('data-key');
        var cart = loadCart().filter(function (item) { return escapeHTML(cartLineKey(item.id, item.variant)) !== key; });
        saveCart(cart);
        renderCart();
        showToast('Item removed from cart');
        return;
      }

      var stepBtn = target.closest ? target.closest('[data-cart-step]') : null;
      if (stepBtn && row) {
        var step = parseInt(stepBtn.getAttribute('data-cart-step'), 10) || 0;
        var rowKey = row.getAttribute('data-key');
        var current = loadCart();
        current.forEach(function (item) {
          if (escapeHTML(cartLineKey(item.id, item.variant)) === rowKey) {
            item.qty = Math.min(99, Math.max(1, item.qty + step));
          }
        });
        saveCart(current);
        renderCart();
        return;
      }

      if (target.closest && target.closest('[data-remove-promo]')) {
        setPromo('');
        promoMsg = 'Promo code removed.';
        promoError = false;
        renderCart();
        return;
      }

      if (target.closest && target.closest('#checkout-btn')) {
        var notice = document.getElementById('checkout-notice');
        if (notice) {
          notice.textContent = 'This is a demo store. Checkout is not connected to a payment system, so no order was placed.';
          notice.classList.add('is-visible');
        }
        return;
      }
    });

    cartContent.addEventListener('submit', function (event) {
      var promoForm = event.target.closest ? event.target.closest('#promo-form') : null;
      if (!promoForm) return;
      event.preventDefault();
      var input = document.getElementById('promo-input');
      var code = (input.value || '').trim().toUpperCase();
      if (PROMO_CODES[code]) {
        setPromo(code);
        promoMsg = 'Code applied: 10% off your order.';
        promoError = false;
        renderCart();
        showToast('Promo code ' + code + ' applied');
      } else {
        promoMsg = 'That code is not valid. Try TIDE10 for 10% off.';
        promoError = true;
        var msgEl = document.getElementById('promo-msg');
        if (msgEl) {
          msgEl.textContent = promoMsg;
          msgEl.classList.add('is-error');
        }
      }
    });

    renderCart();
  }

  // ---------- Journal ----------
  var journalGrid = document.getElementById('journal-grid');
  var POSTS = [
    {
      id: 'break-in-canvas-tote',
      cat: 'guides',
      catLabel: 'Guides',
      title: 'How to break in a canvas tote',
      read: '4 min read',
      date: 'Nov 18, 2026',
      image: 'images/tote.svg',
      imgAlt: 'Canvas tote bag illustration',
      excerpt: 'A new tote feels stiff for about a week. Here is how to soften the canvas and darken the leather handles the right way.',
      body: [
        'A new canvas tote feels a little like a paper bag for the first week. That is normal. The cotton fibers are tightly woven, and the leather handles have not had time to bend and darken with your hands. A few simple habits speed up the process.',
        'Carry something heavy in it for a few days. Groceries, books, or a water bottle will stretch the flat bottom into shape. Roll the top edge between your hands a few times to soften the hem, and fold the bag in half when you store it instead of hanging it.',
        'For the leather handles, a drop of leather conditioner once a month is plenty. Rub it in with your fingers, let it sit for ten minutes, then wipe off the extra. The handles will shift from pale tan to a deep honey brown over a few months of use.',
        'When the bag gets dirty, machine wash it cold on a gentle cycle and air dry it away from direct sun. Do not put it in the dryer. Cotton shrinks, leather hardens, and no tote deserves that.'
      ]
    },
    {
      id: 'five-beaches',
      cat: 'field-notes',
      catLabel: 'Field notes',
      title: 'Five quiet beaches we keep going back to',
      read: '6 min read',
      date: 'Nov 4, 2026',
      image: 'images/hero.svg',
      imgAlt: 'Coastal shoreline illustration',
      excerpt: 'No boardwalk, no crowds, no parking lot. These are the stretches of coast our team escapes to when the shop closes.',
      body: [
        'We spend a lot of time testing gear on the coast, which means we also spend a lot of time looking for places with room to spread out a blanket. These five beaches are not secret, but they are quiet enough on a weekday morning to feel like they are.',
        'The first sits at the end of a sandy two-track road, with a short walk over a dune covered in sea oats. Go at low tide: the hard sand near the waterline is perfect for a morning walk and there is plenty of room for a blanket and a mug of coffee.',
        'The second is a small cove with a rock jetty that keeps the waves gentle. It is a good spot for families and for anyone who wants to paddle without fighting a current. Bring water shoes, because the bottom is shelly.',
        'The other three are within an hour of Gainesville. We will not put all of them on a map here, but if you stop by the studio or send us a note, we are happy to share directions and the best tide window for each one. Pack out everything you bring, including small bits of trash others leave behind.'
      ]
    },
    {
      id: 'camp-coffee',
      cat: 'guides',
      catLabel: 'Guides',
      title: 'Camp coffee, minus the fuss',
      read: '4 min read',
      date: 'Oct 22, 2026',
      image: 'images/mug.svg',
      imgAlt: 'Enamel camp mug illustration',
      excerpt: 'All you need is an enamel mug, a small pot, and coffee ground for the right brew. A simple method that works on any camp stove.',
      body: [
        'Good camp coffee does not need a blender, a battery-powered machine, or a bag full of parts. Our favorite method uses one small pot and an enamel mug, and it works the same whether you are on a camp stove or a fire grate.',
        'Start with the right grind. Ask for a medium-coarse grind, close to what you would use for a French press. Too fine and the grounds turn the coffee bitter and gritty. Too coarse and the cup comes out weak.',
        'Heat about twelve ounces of water until small bubbles gather on the bottom of the pot. Take it off the heat, stir in two heaping tablespoons of coffee, and let it sit for four minutes. Pour it through a small cloth or paper filter into your mug, or pour slowly and let the grounds settle before drinking.',
        'For a stronger cup, use a little more coffee rather than more time. And warm your mug with a splash of hot water first. It sounds small, but a pre-warmed enamel mug keeps the last sip as hot as the first.'
      ]
    },
    {
      id: 'recycled-cotton',
      cat: 'field-notes',
      catLabel: 'Field notes',
      title: 'Why we use recycled cotton',
      read: '5 min read',
      date: 'Oct 8, 2026',
      image: 'images/blanket.svg',
      imgAlt: 'Striped beach blanket illustration',
      excerpt: 'Our blankets start as fabric scraps and end as the softest thing in your beach bag. Here is how that works.',
      body: [
        'Most cotton growing ends up as scraps at the cutting table. Instead of letting those scraps go to waste, mills shred the fabric back into fiber, blend it, and spin it into new yarn. That is the cotton in our Sandbar Beach Blanket.',
        'Recycled cotton uses far less water and energy than growing new cotton, and it keeps useful fabric out of landfills. The trade-off is that the fiber is shorter, so the yarn is a little thicker. We turn that into a feature: the tight weave makes our blanket soft, heavy enough to stay put in the wind, and very good at shaking off sand.',
        'Because the cotton is already dyed once, we pick colors carefully. Our terracotta and seafoam stripes come from yarn spun in small batches, so the shade shifts slightly from run to run. We think that is part of the charm.',
        'The blanket is machine washable, gets softer every time, and should last for years of beach days, picnics, and movie nights on the porch.'
      ]
    },
    {
      id: 'ten-minute-picnic',
      cat: 'kitchen',
      catLabel: 'Kitchen',
      title: 'The 10-minute beach picnic',
      read: '3 min read',
      date: 'Sep 26, 2026',
      image: 'images/towel.svg',
      imgAlt: 'Folded striped towel illustration',
      excerpt: 'A blanket, a cooler, and four things from the market. A simple picnic plan that leaves more time for the water.',
      body: [
        'The best beach picnic is the one you can put together in ten minutes. Skip the endless recipes and build a spread from things that travel well and taste even better with salt in the air.',
        'Start with something cold and easy to share: chilled melon slices, grapes, or a jar of pickles. Add a crunchy vegetable with a little cup of dip, some cheese, crackers, and a handful of something salty like olives or roasted almonds.',
        'Pack everything in one small cooler with a frozen water bottle at the bottom. Lay the towel out on top of the blanket so sand stays off food, and keep a second towel for drying hands. Bring one small bag for trash and crumbs.',
        'The last item is the most important: something sweet. A couple of cookies, a small bar of dark chocolate, or fresh strawberries will do. Eat it while the light turns gold. That is the whole recipe.'
      ]
    },
    {
      id: 'salt-air-weekend',
      cat: 'guides',
      catLabel: 'Guides',
      title: 'Packing for a salt-air weekend',
      read: '5 min read',
      date: 'Sep 12, 2026',
      image: 'images/cap.svg',
      imgAlt: 'Navy trucker cap illustration',
      excerpt: 'Two days, one small bag, and everything you need for sun, wind, and a surprise afternoon storm.',
      body: [
        'A weekend at the coast has its own packing rules. The sun is stronger than it feels, the wind carries salt and sand into everything, and afternoon storms show up out of nowhere. Pack for those three things and you are set.',
        'Clothes: two swimsuits, one quick-drying towel, two soft shirts, one warm layer for the evening, and a cap with a brim. A Turkish towel rolls up smaller than a terry towel and dries while you eat lunch. Bring a canvas tote for the beach and a dry bag for your phone and keys.',
        'Sun and sand: reef-safe sunscreen, lip balm with SPF, sunglasses with a strap, and a wide-brim hat if you burn easily. A small brush lives in the car for the sand you will bring back from the beach. A flat sheet makes a great sand barrier on a picnic blanket.',
        'Finally, leave a little room in your bag. You will come home with shells, a wet swimsuit, and maybe a new mug. That extra corner is where the good stuff goes.'
      ]
    }
  ];

  function renderJournalPost(post) {
    return [
      '<article class="journal-card" data-cat="' + post.cat + '">',
      '  <button type="button" class="journal-open" data-open="' + post.id + '" aria-label="Read article: ' + escapeHTML(post.title) + '">',
      '    <span class="journal-media"><img src="' + post.image + '" alt="' + escapeHTML(post.imgAlt) + '" loading="lazy" width="800" height="800"></span>',
      '    <span class="journal-body">',
      '      <span class="j-meta-top"><span class="j-cat">' + escapeHTML(post.catLabel) + '</span><span>' + escapeHTML(post.read) + '</span></span>',
      '      <span class="j-title">' + escapeHTML(post.title) + '</span>',
      '      <span class="j-excerpt">' + escapeHTML(post.excerpt) + '</span>',
      '      <span class="j-footer"><span>' + escapeHTML(post.date) + '</span><span class="j-arrow" aria-hidden="true">&rarr;</span></span>',
      '    </span>',
      '  </button>',
      '</article>'
    ].join('\n');
  }

  if (journalGrid) {
    var journalFilters = document.getElementById('journal-filters');
    var journalCards = [];
    journalGrid.innerHTML = POSTS.map(renderJournalPost).join('\n');
    journalCards = $all('.journal-card', journalGrid);

    if (journalFilters) {
      journalFilters.addEventListener('click', function (event) {
        var btn = event.target.closest ? event.target.closest('.pill') : null;
        if (!btn) return;
        var filter = btn.getAttribute('data-filter');
        $all('.pill', journalFilters).forEach(function (p) {
          var active = p === btn;
          p.classList.toggle('is-active', active);
          p.setAttribute('aria-pressed', String(active));
        });
        journalCards.forEach(function (card) {
          card.classList.toggle('is-hidden', !(filter === 'all' || card.getAttribute('data-cat') === filter));
        });
      });
    }

    var dialog = document.getElementById('post-dialog');
    var dialogBody = document.getElementById('post-dialog-body');
    var closeDialogBtn = document.getElementById('post-close');

    if (dialog && dialogBody) {
      journalGrid.addEventListener('click', function (event) {
        var opener = event.target.closest ? event.target.closest('[data-open]') : null;
        if (!opener) return;
        var postId = opener.getAttribute('data-open');
        var post = null;
        POSTS.forEach(function (p) { if (p.id === postId) post = p; });
        if (!post) return;
        dialogBody.innerHTML = [
          '<p class="j-cat">' + escapeHTML(post.catLabel) + ' &middot; ' + escapeHTML(post.read) + '</p>',
          '<h2 id="post-title">' + escapeHTML(post.title) + '</h2>',
          '<p class="j-date">' + escapeHTML(post.date) + '</p>',
          '<img class="dialog-img" src="' + post.image + '" alt="' + escapeHTML(post.imgAlt) + '" width="800" height="800">',
          post.body.map(function (para) { return '<p>' + escapeHTML(para) + '</p>'; }).join('\n'),
          '<p class="dialog-note">Demo journal article written for this example website.</p>'
        ].join('\n');
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
        document.body.classList.add('dialog-open');
      });
      if (closeDialogBtn) {
        closeDialogBtn.addEventListener('click', function () { dialog.close(); });
      }
      dialog.addEventListener('click', function (event) {
        if (event.target === dialog) dialog.close();
      });
      dialog.addEventListener('close', function () {
        document.body.classList.remove('dialog-open');
      });
    }
  }

  // ---------- FAQ page ----------
  var faqSearch = document.getElementById('faq-search');
  if (faqSearch) {
    var faqItems = $all('.faq-item');
    var faqCount = document.getElementById('faq-count');
    var faqEmpty = document.getElementById('faq-empty');
    var faqGroups = $all('.faq-group');

    function filterFaq() {
      var needle = faqSearch.value.trim().toLowerCase();
      var shown = 0;
      faqItems.forEach(function (item) {
        var match = !needle || item.textContent.toLowerCase().indexOf(needle) !== -1;
        item.classList.toggle('is-hidden', !match);
        if (match) shown += 1;
      });
      faqGroups.forEach(function (group) {
        var visible = $all('.faq-item', group).some(function (item) { return !item.classList.contains('is-hidden'); });
        group.classList.toggle('is-hidden', !visible);
      });
      if (faqCount) faqCount.textContent = needle ? 'Showing ' + shown + ' of ' + faqItems.length + ' questions' : faqItems.length + ' questions answered';
      if (faqEmpty) faqEmpty.classList.toggle('is-hidden', shown !== 0);
    }
    faqSearch.addEventListener('input', filterFaq);
    filterFaq();
  }

  // ---------- Contact form (contact.html) ----------
  var contactForm = document.getElementById('contact-form');
  if (contactForm) {
    var contactSuccess = document.getElementById('contact-success');
    var contactSuccessText = document.getElementById('contact-success-text');
    var contactReset = document.getElementById('contact-reset');
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    var contactRules = {
      name: function (v) { return v.trim().length >= 2; },
      email: function (v) { return emailRe.test(v.trim()); },
      topic: function (v) { return v !== ''; },
      message: function (v) { return v.trim().length >= 15; }
    };

    function validateContactField(name) {
      var input = contactForm.elements[name];
      var wrap = contactForm.querySelector('.field[data-field="' + name + '"]');
      if (!input || !wrap || !contactRules[name]) return true;
      var valid = contactRules[name](input.value);
      wrap.classList.toggle('invalid', !valid);
      input.setAttribute('aria-invalid', String(!valid));
      return valid;
    }

    Object.keys(contactRules).forEach(function (name) {
      var input = contactForm.elements[name];
      if (!input) return;
      input.addEventListener('blur', function () { validateContactField(name); });
      input.addEventListener('input', function () {
        var wrap = contactForm.querySelector('.field[data-field="' + name + '"]');
        if (wrap && wrap.classList.contains('invalid')) validateContactField(name);
      });
    });

    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var firstBad = null;
      Object.keys(contactRules).forEach(function (name) {
        if (!validateContactField(name) && !firstBad) firstBad = contactForm.elements[name];
      });
      if (firstBad) { firstBad.focus(); return; }

      var name = contactForm.elements.name.value.trim();
      var firstName = name.split(/\s+/)[0];
      contactSuccessText.textContent = 'Thanks, ' + firstName + '. This demo form accepted your message. On a live store, it would land in the Tidewater inbox and we would reply within one business day.';
      contactForm.classList.add('is-hidden');
      contactSuccess.classList.add('is-visible');
      contactSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    if (contactReset) {
      contactReset.addEventListener('click', function () {
        contactForm.reset();
        $all('.field', contactForm).forEach(function (wrap) { wrap.classList.remove('invalid'); });
        $all('[aria-invalid]', contactForm).forEach(function (input) { input.removeAttribute('aria-invalid'); });
        contactSuccess.classList.remove('is-visible');
        contactForm.classList.remove('is-hidden');
        var first = contactForm.elements.name;
        if (first) first.focus();
      });
    }
  }

  // ---------- Newsletter form (footer, all pages) ----------
  var newsForm = document.getElementById('newsletter-form');
  if (newsForm) {
    newsForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var input = newsForm.elements.email;
      var msg = document.getElementById('news-msg');
      var value = (input.value || '').trim();
      var emailRe2 = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailRe2.test(value)) {
        if (msg) {
          msg.textContent = 'Please enter a valid email address.';
          msg.className = 'news-msg is-error';
        }
        input.focus();
        return;
      }
      if (msg) {
        msg.textContent = 'You are on the list (demo). Watch for a welcome note.';
        msg.className = 'news-msg is-ok';
      }
      newsForm.reset();
    });
  }

  // ---------- Footer year + cart badges ----------
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  updateCartBadges();
})();
