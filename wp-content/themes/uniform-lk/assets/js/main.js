/**
 * Uniform LK front-end: nav, reveals, cart count, product UX enhancements.
 */
(function () {
	'use strict';

	var COLOR_MAP = {
		white: '#ffffff',
		'white': '#ffffff',
		'sky blue': '#7EB6E8',
		'sky-blue': '#7EB6E8',
		navy: '#152A4A',
		charcoal: '#3C4450',
		black: '#111111',
		teal: '#1E7B8C',
		'sage green': '#9CAF88',
		'sage-green': '#9CAF88',
		burgundy: '#6D1F2C',
		'ceil blue': '#92A8D1',
		'ceil-blue': '#92A8D1',
		maroon: '#6E1423',
		red: '#D62828',
		'royal blue': '#2455C3',
		'royal-blue': '#2455C3',
		'fluorescent yellow': '#DFFF00',
		'fluorescent-yellow': '#DFFF00',
		'espresso brown': '#4E342E',
		'espresso-brown': '#4E342E',
		stone: '#D6CFC4'
	};

	var LIGHT_COLORS = ['white', '#ffffff', '#fff', '#DFFF00', '#D6CFC4', '#92A8D1', '#7EB6E8', '#9CAF88'];

	var siteHeader = document.getElementById('ul-site-header');
	var toggle = document.getElementById('ul-menu-toggle');
	var nav = document.getElementById('ul-nav');

	if (siteHeader) {
		var onScroll = function () {
			siteHeader.classList.toggle('is-scrolled', window.scrollY > 8);
		};
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
	}

	if (toggle && nav) {
		toggle.addEventListener('click', function () {
			var open = nav.classList.toggle('is-open');
			toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
			document.body.style.overflow = open ? 'hidden' : '';
		});

		nav.addEventListener('click', function (e) {
			var link = e.target.closest('a');
			if (link && !e.target.closest('.ul-nav__dropdown-toggle')) {
				nav.classList.remove('is-open');
				toggle.setAttribute('aria-expanded', 'false');
				document.body.style.overflow = '';
			}
		});
	}

	var navDropdowns = document.querySelectorAll('.ul-nav__dropdown');
	var desktopNavMq = window.matchMedia('(min-width: 1024px)');

	function isDesktopNav() {
		return desktopNavMq.matches;
	}

	function setDropdownOpen(dropdown, open) {
		var dropdownToggle = dropdown.querySelector('.ul-nav__dropdown-toggle');
		dropdown.classList.toggle('is-open', open);
		if (dropdownToggle) {
			dropdownToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
		}
	}

	function closeAllDropdowns(except) {
		navDropdowns.forEach(function (dropdown) {
			if (except && dropdown === except) {
				return;
			}
			dropdown.classList.remove('is-open', 'is-pinned');
			setDropdownOpen(dropdown, false);
		});
	}

	navDropdowns.forEach(function (dropdown) {
		var dropdownToggle = dropdown.querySelector('.ul-nav__dropdown-toggle');
		if (!dropdownToggle) {
			return;
		}

		var closeTimer = null;

		function openDropdown() {
			clearTimeout(closeTimer);
			setDropdownOpen(dropdown, true);
		}

		function closeDropdown() {
			if (dropdown.classList.contains('is-pinned')) {
				return;
			}
			setDropdownOpen(dropdown, false);
		}

		function scheduleClose() {
			clearTimeout(closeTimer);
			closeTimer = setTimeout(closeDropdown, 140);
		}

		dropdown.addEventListener('mouseenter', function () {
			if (!isDesktopNav()) {
				return;
			}
			openDropdown();
		});

		dropdown.addEventListener('mouseleave', function () {
			if (!isDesktopNav()) {
				return;
			}
			scheduleClose();
		});

		dropdownToggle.addEventListener('click', function (e) {
			e.preventDefault();
			e.stopPropagation();

			if (isDesktopNav()) {
				var pinned = dropdown.classList.toggle('is-pinned');
				if (pinned) {
					closeAllDropdowns(dropdown);
					openDropdown();
				} else {
					closeDropdown();
				}
				return;
			}

			var open = !dropdown.classList.contains('is-open');
			closeAllDropdowns();
			setDropdownOpen(dropdown, open);
		});
	});

	document.addEventListener('click', function (e) {
		if (e.target.closest('.ul-nav__dropdown')) {
			return;
		}
		closeAllDropdowns();
	});

	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape') {
			closeAllDropdowns();
		}
	});

	var revealEls = document.querySelectorAll('.reveal');
	if (revealEls.length && 'IntersectionObserver' in window) {
		var observer = new IntersectionObserver(
			function (entries) {
				entries.forEach(function (entry) {
					if (entry.isIntersecting) {
						entry.target.classList.add('is-visible');
						observer.unobserve(entry.target);
					}
				});
			},
			{ threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
		);

		revealEls.forEach(function (el) {
			observer.observe(el);
		});
	} else {
		revealEls.forEach(function (el) {
			el.classList.add('is-visible');
		});
	}

	var cartConfig = window.uniformLkCart || {};
	var cartSelector = cartConfig.selector || '#ul-cart-count';

	function getCartBadge() {
		return document.querySelector(cartSelector);
	}

	function applyCartBadgeHtml(html) {
		var current = getCartBadge();
		if (!current || !html) {
			return;
		}

		var wrapper = document.createElement('div');
		wrapper.innerHTML = html.trim();
		var next = wrapper.querySelector('.ul-cart-count');
		if (next && current.parentNode) {
			current.parentNode.replaceChild(next, current);
		}
	}

	function syncFragmentStorage(data) {
		if (!data || !data.fragments) {
			return;
		}

		try {
			var params = window.wc_cart_fragments_params;
			if (params) {
				sessionStorage.setItem(params.fragment_name, JSON.stringify(data.fragments));
				if (data.cart_hash) {
					sessionStorage.setItem(params.cart_hash_key, data.cart_hash);
					sessionStorage.setItem('wc_cart_created', String(Date.now()));
				}
			}
		} catch (e) {
			/* storage unavailable */
		}
	}

	function refreshCartBadge() {
		var url = cartConfig.fragmentsUrl || '/?wc-ajax=get_refreshed_fragments';

		return fetch(url, {
			method: 'POST',
			credentials: 'same-origin',
			cache: 'no-store',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
			body: 'time=' + Date.now(),
		})
			.then(function (res) {
				return res.ok ? res.json() : null;
			})
			.then(function (data) {
				if (data && data.fragments && data.fragments[cartSelector]) {
					applyCartBadgeHtml(data.fragments[cartSelector]);
					syncFragmentStorage(data);
				}
			})
			.catch(function () {
				/* keep last known badge */
			});
	}

	if (getCartBadge()) {
		refreshCartBadge();

		window.addEventListener('pageshow', function () {
			refreshCartBadge();
		});

		document.addEventListener('visibilitychange', function () {
			if (!document.hidden) {
				refreshCartBadge();
			}
		});

		if (window.jQuery) {
			window.jQuery(document.body).on(
				'added_to_cart removed_from_cart updated_cart_totals updated_wc_div wc_fragments_refreshed wc_fragments_loaded',
				function (_event, fragments) {
					if (fragments && fragments[cartSelector]) {
						applyCartBadgeHtml(fragments[cartSelector]);
						return;
					}
					refreshCartBadge();
				}
			);
		}

		document.addEventListener('click', function (e) {
			if (e.target.closest('.add_to_cart_button, .ajax_add_to_cart, .single_add_to_cart_button')) {
				window.setTimeout(refreshCartBadge, 800);
			}
		});

		document.addEventListener('submit', function (e) {
			if (e.target.closest('form.cart, .ul-size-run-form')) {
				window.setTimeout(refreshCartBadge, 1500);
			}
		});
	}

	function normalizeColorKey(label) {
		return String(label || '').trim().toLowerCase();
	}

	function colorHexForLabel(label) {
		var key = normalizeColorKey(label);
		if (COLOR_MAP[key]) {
			return COLOR_MAP[key];
		}
		var slug = key.replace(/\s+/g, '-');
		if (COLOR_MAP[slug]) {
			return COLOR_MAP[slug];
		}
		return '#cccccc';
	}

	function isLightColor(hex) {
		return LIGHT_COLORS.indexOf(hex.toLowerCase()) !== -1 || hex.toLowerCase() === '#ffffff' || hex.toLowerCase() === '#fff';
	}

	function enhanceQuantity(quantityEl) {
		if (!quantityEl || quantityEl.dataset.ulQtyEnhanced) {
			return;
		}

		var input = quantityEl.querySelector('input.qty');
		if (!input) {
			return;
		}

		quantityEl.dataset.ulQtyEnhanced = '1';

		var minus = document.createElement('button');
		minus.type = 'button';
		minus.className = 'ul-qty-btn ul-qty-btn--minus';
		minus.setAttribute('aria-label', 'Decrease quantity');
		minus.textContent = '−';

		var plus = document.createElement('button');
		plus.type = 'button';
		plus.className = 'ul-qty-btn ul-qty-btn--plus';
		plus.setAttribute('aria-label', 'Increase quantity');
		plus.textContent = '+';

		quantityEl.insertBefore(minus, input);
		quantityEl.appendChild(plus);

		var step = parseFloat(input.step) || 1;

		// Read bounds at click time: the size-run grid updates min/max
		// dynamically when the selected color changes.
		var getMin = function () {
			return input.min !== '' ? parseFloat(input.min) : 1;
		};
		var getMax = function () {
			return input.max !== '' ? parseFloat(input.max) : Infinity;
		};

		var triggerChange = function () {
			input.dispatchEvent(new Event('change', { bubbles: true }));
		};

		minus.addEventListener('click', function () {
			var min = getMin();
			var val = parseFloat(input.value) || min;
			val = Math.max(min, val - step);
			input.value = val;
			triggerChange();
		});

		plus.addEventListener('click', function () {
			var min = getMin();
			var val = parseFloat(input.value) || min;
			val = Math.min(getMax(), val + step);
			input.value = val;
			triggerChange();
		});
	}

	function syncPillStates(select, pills) {
		Array.prototype.forEach.call(select.options, function (option) {
			var pill = pills.querySelector('[data-value="' + CSS.escape(option.value) + '"]');
			if (!pill) {
				return;
			}
			var disabled = option.disabled || option.value === '';
			pill.disabled = disabled && option.value !== '';
			pill.classList.toggle('is-disabled', disabled && option.value !== '');
			pill.classList.toggle('is-selected', option.selected && option.value !== '');
		});
	}

	function syncSwatchStates(select, swatches, selectedLabel) {
		Array.prototype.forEach.call(select.options, function (option) {
			var swatch = swatches.querySelector('[data-value="' + CSS.escape(option.value) + '"]');
			if (!swatch) {
				return;
			}
			var disabled = option.disabled || option.value === '';
			swatch.disabled = disabled && option.value !== '';
			swatch.classList.toggle('is-disabled', disabled && option.value !== '');
			swatch.classList.toggle('is-selected', option.selected && option.value !== '');
		});

		if (selectedLabel) {
			selectedLabel.textContent = select.value ? select.options[select.selectedIndex].text : '';
		}
	}

	function enhanceSizeSelect(select) {
		if (!select || select.dataset.ulEnhanced) {
			return;
		}

		select.dataset.ulEnhanced = '1';
		var row = select.closest('tr');
		if (!row) {
			return;
		}

		var labelCell = row.querySelector('.label');
		if (labelCell) {
			labelCell.innerHTML =
				'<div class="ul-variation-label">' +
				'<span class="ul-variation-label__name">Size</span>' +
				'<a class="ul-size-guide" href="/size-guide/">Size guide</a>' +
				'</div>';
		}

		var valueCell = row.querySelector('.value');
		if (!valueCell) {
			return;
		}

		var pills = document.createElement('div');
		pills.className = 'ul-size-pills';
		pills.setAttribute('role', 'group');
		pills.setAttribute('aria-label', 'Size');

		Array.prototype.forEach.call(select.options, function (option) {
			if (!option.value) {
				return;
			}
			var pill = document.createElement('button');
			pill.type = 'button';
			pill.className = 'ul-size-pill';
			pill.textContent = option.text;
			pill.dataset.value = option.value;
			pill.addEventListener('click', function () {
				if (pill.disabled) {
					return;
				}
				select.value = option.value;
				select.dispatchEvent(new Event('change', { bubbles: true }));
			});
			pills.appendChild(pill);
		});

		valueCell.insertBefore(pills, select);
		syncPillStates(select, pills);

		select.addEventListener('change', function () {
			syncPillStates(select, pills);
		});
	}

	function enhanceColorSelect(select) {
		if (!select || select.dataset.ulEnhanced) {
			return;
		}

		select.dataset.ulEnhanced = '1';
		var row = select.closest('tr');
		if (!row) {
			return;
		}

		var selectedLabel = document.createElement('span');
		selectedLabel.className = 'ul-color-selected';

		var labelCell = row.querySelector('.label');
		if (labelCell) {
			labelCell.innerHTML =
				'<div class="ul-variation-label">' +
				'<span class="ul-variation-label__name">Color <span class="ul-color-selected"></span></span>' +
				'</div>';
			selectedLabel = labelCell.querySelector('.ul-color-selected');
		}

		var valueCell = row.querySelector('.value');
		if (!valueCell) {
			return;
		}

		var swatches = document.createElement('div');
		swatches.className = 'ul-color-swatches';
		swatches.setAttribute('role', 'group');
		swatches.setAttribute('aria-label', 'Color');

		Array.prototype.forEach.call(select.options, function (option) {
			if (!option.value) {
				return;
			}
			var hex = colorHexForLabel(option.text);
			var swatch = document.createElement('button');
			swatch.type = 'button';
			swatch.className = 'ul-color-swatch';
			swatch.style.backgroundColor = hex;
			swatch.title = option.text;
			swatch.setAttribute('aria-label', option.text);
			swatch.dataset.value = option.value;
			if (isLightColor(hex)) {
				swatch.classList.add('is-light');
			}
			swatch.addEventListener('click', function () {
				if (swatch.disabled) {
					return;
				}
				select.value = option.value;
				select.dispatchEvent(new Event('change', { bubbles: true }));
			});
			swatches.appendChild(swatch);
		});

		valueCell.insertBefore(swatches, select);
		syncSwatchStates(select, swatches, selectedLabel);

		select.addEventListener('change', function () {
			syncSwatchStates(select, swatches, selectedLabel);
		});
	}

	function updateVariationHint(form) {
		if (!form || !form.classList.contains('variations_form')) {
			return;
		}

		var btn = form.querySelector('.single_add_to_cart_button');
		if (!btn) {
			return;
		}

		var hint = form.querySelector('.ul-variation-hint');
		if (!hint) {
			hint = document.createElement('span');
			hint.className = 'ul-variation-hint';
			hint.textContent = 'Select a size and color';
			btn.parentNode.insertBefore(hint, btn.nextSibling);
		}

		var needsSelection = btn.classList.contains('disabled') ||
			btn.classList.contains('wc-variation-selection-needed') ||
			btn.disabled;
		hint.hidden = !needsSelection;
	}

	function formatPrice(amount) {
		var rounded = Math.round(amount);
		return 'Rs ' + rounded.toLocaleString('en-LK');
	}

	var pricingConfig = window.uniformLkPricing || {};
	var bulkMinQty = parseInt(pricingConfig.bulkMinQty, 10) || 10;
	var smallOrderMarkup = parseFloat(pricingConfig.smallOrderMarkup);
	if (Number.isNaN(smallOrderMarkup)) {
		smallOrderMarkup = 0.4;
	}
	var cartQty = parseInt(pricingConfig.cartQty, 10) || 0;

	function smallOrderMultiplier(itemCount) {
		var totalQty = cartQty + itemCount;
		if (totalQty > 0 && totalQty < bulkMinQty) {
			return 1 + smallOrderMarkup;
		}
		return 1;
	}

	function smallOrderApplies(quantity) {
		return quantity > 0 && quantity < bulkMinQty;
	}

	function getProductFormQuantity(form) {
		if (form.classList.contains('ul-size-run-form')) {
			var count = 0;
			form.querySelectorAll('.ul-size-run-cell input.qty').forEach(function (input) {
				count += parseInt(input.value, 10) || 0;
			});
			return cartQty + count;
		}

		var qtyInput = form.querySelector('input.qty');
		var addQty = qtyInput ? parseInt(qtyInput.value, 10) || 1 : 1;
		return cartQty + addQty;
	}

	function getCartFormQuantity(form) {
		var total = 0;
		form.querySelectorAll('input.qty').forEach(function (input) {
			total += parseInt(input.value, 10) || 0;
		});
		return total;
	}

	function focusFormQuantity(form) {
		if (!form) {
			return;
		}

		var target = form.querySelector('.ul-size-run-grid input.qty:not([disabled]), input.qty:not([disabled])');
		var scrollTarget = form.querySelector('.ul-size-run') || form.querySelector('.quantity') || form;

		if (scrollTarget && scrollTarget.scrollIntoView) {
			scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });
		}

		if (target) {
			target.focus();
			if (typeof target.select === 'function') {
				target.select();
			}
		}
	}

	function showBulkPricingModal(onConfirm, onAdjust) {
		var modal = document.getElementById('ul-bulk-pricing-modal');
		if (!modal) {
			if (typeof onConfirm === 'function') {
				onConfirm();
			}
			return;
		}

		var body = modal.querySelector('.ul-bulk-pricing-modal__body');
		var okBtn = modal.querySelector('.ul-bulk-pricing-modal__ok');
		var adjustBtn = modal.querySelector('.ul-bulk-pricing-modal__adjust');
		var backdrop = modal.querySelector('[data-ul-bulk-dismiss]');
		var message = pricingConfig.modalMessage || '';

		if (body) {
			body.innerHTML = message;
		}
		if (okBtn && pricingConfig.okLabel) {
			okBtn.textContent = pricingConfig.okLabel;
		}
		if (adjustBtn && pricingConfig.adjustLabel) {
			adjustBtn.textContent = pricingConfig.adjustLabel;
		}

		function close() {
			modal.hidden = true;
			document.body.classList.remove('ul-modal-open');
			okBtn.removeEventListener('click', handleOk);
			if (adjustBtn) {
				adjustBtn.removeEventListener('click', handleAdjust);
			}
			if (backdrop) {
				backdrop.removeEventListener('click', handleAdjust);
			}
			document.removeEventListener('keydown', handleKeydown);
		}

		function handleOk() {
			close();
			if (typeof onConfirm === 'function') {
				onConfirm();
			}
		}

		function handleAdjust() {
			close();
			if (typeof onAdjust === 'function') {
				onAdjust();
			}
		}

		function handleKeydown(event) {
			if (event.key === 'Escape') {
				handleAdjust();
			}
		}

		modal.hidden = false;
		document.body.classList.add('ul-modal-open');
		okBtn.addEventListener('click', handleOk);
		if (adjustBtn) {
			adjustBtn.addEventListener('click', handleAdjust);
		}
		if (backdrop) {
			backdrop.addEventListener('click', handleAdjust);
		}
		document.addEventListener('keydown', handleKeydown);
		if (adjustBtn) {
			adjustBtn.focus();
		} else {
			okBtn.focus();
		}
	}

	function submitFormAfterBulkConfirm(form, submitter) {
		form.dataset.ulBulkConfirmed = '1';

		var trigger = submitter && form.contains(submitter)
			? submitter
			: form.querySelector(
				'button[name="uniform_lk_add_size_run"], button[name="update_cart"], button[name="add-to-cart"], button[type="submit"], input[type="submit"]'
			);

		if (typeof form.requestSubmit === 'function' && trigger) {
			form.requestSubmit(trigger);
			return;
		}

		if (trigger && trigger.name) {
			var hidden = document.createElement('input');
			hidden.type = 'hidden';
			hidden.name = trigger.name;
			hidden.value = trigger.value || '1';
			form.appendChild(hidden);
			form.submit();
			form.removeChild(hidden);
			return;
		}

		form.submit();
	}

	function bindBulkPricingGuard(form, getQuantity) {
		if (!form || form.dataset.ulBulkGuardInit) {
			return;
		}

		form.dataset.ulBulkGuardInit = '1';
		form.addEventListener('submit', function (event) {
			if (form.dataset.ulBulkConfirmed === '1') {
				form.dataset.ulBulkConfirmed = '';
				return;
			}

			var quantity = getQuantity(form);
			if (!smallOrderApplies(quantity)) {
				return;
			}

			event.preventDefault();
			var submitter = event.submitter || null;
			showBulkPricingModal(
				function () {
					submitFormAfterBulkConfirm(form, submitter);
				},
				function () {
					focusFormQuantity(form);
				}
			);
		});
	}

	function initCartBulkPricing() {
		var cartForm = document.querySelector('form.woocommerce-cart-form');
		bindBulkPricingGuard(cartForm, getCartFormQuantity);
	}

	function swapProductImage(url) {
		if (!url) {
			return;
		}

		var gallery = document.querySelector('.woocommerce-product-gallery');
		if (!gallery) {
			return;
		}

		var images = gallery.querySelectorAll(
			'.woocommerce-product-gallery__image img, .woocommerce-product-gallery__wrapper img, img.wp-post-image'
		);

		images.forEach(function (img) {
			img.src = url;
			img.srcset = '';
			img.removeAttribute('data-src');
			img.removeAttribute('data-large_image');
			img.removeAttribute('data-srcset');
		});
	}

	function refreshSizeRunNonce(form) {
		var config = window.uniformLkSizeRun || {};
		var url = config.nonceUrl;
		if (!url || !form) {
			return Promise.resolve(false);
		}

		return fetch(url, {
			credentials: 'same-origin',
			cache: 'no-store',
			headers: { Accept: 'application/json' },
		})
			.then(function (res) {
				if (!res.ok) {
					throw new Error('nonce fetch failed');
				}
				return res.json();
			})
			.then(function (data) {
				if (!data || !data.nonce) {
					return false;
				}
				var field = form.querySelector('input[name="uniform_lk_size_run_nonce"]');
				if (field) {
					field.value = data.nonce;
				}
				return true;
			})
			.catch(function () {
				return false;
			});
	}

	function initSizeRunForm(form) {
		if (!form || form.dataset.ulSizeRunInit) {
			return;
		}
		form.dataset.ulSizeRunInit = '1';

		var raw = form.getAttribute('data-ul-variations');
		var data = {};
		try {
			data = raw ? JSON.parse(raw) : {};
		} catch (err) {
			data = {};
		}

		var map = data.map || {};
		var colorImages = data.color_images || {};
		var colorSelect = form.querySelector('select[name="attribute_pa_color"]');
		var hiddenColor = form.querySelector('#uniform_selected_color');
		var grid = form.querySelector('.ul-size-run-grid');
		var submitBtn = form.querySelector('.ul-size-run-submit');
		var totalCount = form.querySelector('.ul-size-run-total__count');
		var totalPrice = form.querySelector('.ul-size-run-total__price');

		if (!grid) {
			return;
		}

		// Cached product HTML can carry an expired nonce — refresh before use.
		refreshSizeRunNonce(form);

		form.addEventListener('submit', function (event) {
			if (form.dataset.ulNonceReady === '1') {
				return;
			}
			event.preventDefault();
			if (submitBtn) {
				submitBtn.disabled = true;
			}
			refreshSizeRunNonce(form).finally(function () {
				form.dataset.ulNonceReady = '1';
				if (typeof form.requestSubmit === 'function') {
					form.requestSubmit(submitBtn || undefined);
				} else {
					HTMLFormElement.prototype.submit.call(form);
				}
			});
		});

		grid.querySelectorAll('.quantity').forEach(enhanceQuantity);

		function getSelectedColor() {
			return colorSelect ? colorSelect.value : '';
		}

		function syncHiddenColor() {
			if (hiddenColor && colorSelect) {
				hiddenColor.value = colorSelect.value;
			}
		}

		function updateProductImage() {
			var color = getSelectedColor();
			var url = colorImages[color] || '';
			if (!url) {
				var selected = form.querySelector('.ul-run-swatch.is-selected');
				url = selected && selected.dataset.imageUrl ? selected.dataset.imageUrl : '';
			}
			swapProductImage(url);
		}

		function updateTotal() {
			var color = getSelectedColor();
			var count = 0;
			var price = 0;

			grid.querySelectorAll('.ul-size-run-cell').forEach(function (cell) {
				var input = cell.querySelector('input.qty');
				if (!input || input.disabled) {
					cell.classList.remove('has-qty');
					return;
				}

				var qty = parseInt(input.value, 10) || 0;
				cell.classList.toggle('has-qty', qty > 0);

				if (qty > 0 && color) {
					var key = color + '|' + cell.dataset.size;
					var variation = map[key];
					if (variation) {
						count += qty;
						price += qty * variation.price;
					}
				}
			});

			if (totalCount) {
				totalCount.textContent = String(count);
			}
			if (totalPrice) {
				totalPrice.textContent = formatPrice(price * smallOrderMultiplier(count));
			}
			if (submitBtn) {
				submitBtn.disabled = count < 1 || !color;
			}
		}

		function updateAvailability() {
			var color = getSelectedColor();
			syncHiddenColor();

			grid.querySelectorAll('.ul-size-run-cell').forEach(function (cell) {
				var size = cell.dataset.size;
				var key = color ? color + '|' + size : '';
				var variation = key ? map[key] : null;
				var outOfStock = !color || !variation || !variation.in_stock;
				var input = cell.querySelector('input.qty');
				var oosLabel = cell.querySelector('.ul-size-run-cell__oos');
				var buttons = cell.querySelectorAll('.ul-qty-btn');

				cell.classList.toggle('is-out-of-stock', outOfStock);

				if (input) {
					if (outOfStock) {
						input.value = 0;
						input.disabled = true;
						if (variation && variation.max_qty) {
							input.removeAttribute('max');
						}
					} else {
						input.disabled = false;
						if (variation.max_qty && variation.max_qty < 9999) {
							input.max = variation.max_qty;
						} else {
							input.removeAttribute('max');
						}
					}
				}

				buttons.forEach(function (btn) {
					btn.disabled = outOfStock;
				});

				if (oosLabel) {
					oosLabel.hidden = !outOfStock;
				}
			});

			updateTotal();
		}

		var swatchButtons = form.querySelectorAll('.ul-run-swatch');
		var selectedColorName = form.querySelector('.ul-color-selected');

		function syncSwatches() {
			var color = getSelectedColor();
			swatchButtons.forEach(function (btn) {
				var selected = btn.dataset.value === color;
				btn.classList.toggle('is-selected', selected);
				btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
				if (selected && selectedColorName) {
					var name = btn.querySelector('.ul-run-swatch__name');
					selectedColorName.textContent = name ? name.textContent : '';
				}
			});
			updateProductImage();
		}

		swatchButtons.forEach(function (btn) {
			btn.addEventListener('click', function () {
				if (btn.disabled || !colorSelect) {
					return;
				}
				colorSelect.value = btn.dataset.value;
				colorSelect.dispatchEvent(new Event('change', { bubbles: true }));
			});
		});

		if (colorSelect) {
			colorSelect.addEventListener('change', function () {
				syncSwatches();
				updateAvailability();
			});
		}

		grid.addEventListener('change', updateTotal);
		grid.addEventListener('input', updateTotal);

		syncSwatches();
		updateAvailability();
		updateProductImage();
	}

	function initVariationsForm(form) {
		if (!form || form.dataset.ulVariationsInit) {
			return;
		}
		form.dataset.ulVariationsInit = '1';

		if (form.classList.contains('ul-size-run-form')) {
			initSizeRunForm(form);
			return;
		}

		var sizeSelect = form.querySelector('select[name="attribute_pa_size"]');
		var colorSelect = form.querySelector('select[name="attribute_pa_color"]');

		if (sizeSelect) {
			enhanceSizeSelect(sizeSelect);
		}
		if (colorSelect) {
			enhanceColorSelect(colorSelect);
		}

		var qty = form.querySelector('.quantity');
		if (qty) {
			enhanceQuantity(qty);
		}

		updateVariationHint(form);

		if (window.jQuery) {
			window.jQuery(form).on(
				'woocommerce_update_variation_values found_variation reset_data show_variation hide_variation',
				function () {
					if (sizeSelect) {
						var pills = form.querySelector('.ul-size-pills');
						if (pills) {
							syncPillStates(sizeSelect, pills);
						}
					}
					if (colorSelect) {
						var swatches = form.querySelector('.ul-color-swatches');
						var selectedLabel = form.querySelector('.ul-color-selected');
						if (swatches) {
							syncSwatchStates(colorSelect, swatches, selectedLabel);
						}
					}
					updateVariationHint(form);
				}
			);
		}

		form.addEventListener('change', function () {
			setTimeout(function () {
				updateVariationHint(form);
			}, 50);
		});
	}

	function initProductForm() {
		var form = document.querySelector('form.cart');
		if (!form) {
			return;
		}

		form.enctype = 'multipart/form-data';

		if (form.classList.contains('variations_form')) {
			initVariationsForm(form);
		} else {
			var qty = form.querySelector('.quantity');
			if (qty) {
				enhanceQuantity(qty);
			}
		}

		var logoUpload = document.getElementById('ul-logo-upload');
		if (logoUpload && !logoUpload.dataset.ulLogoInit) {
			logoUpload.dataset.ulLogoInit = '1';

			var browseBtn = document.getElementById('uniform_design_browse');
			var designFile = document.getElementById('uniform_design_file');
			var designFilename = document.getElementById('uniform_design_filename');
			var emptyLabel = designFilename ? designFilename.textContent : 'No file chosen';

			if (browseBtn && designFile) {
				browseBtn.addEventListener('click', function () {
					designFile.click();
				});
			}

			if (designFile) {
				designFile.addEventListener('change', function () {
					var file = designFile.files && designFile.files[0];

					if (!designFilename) {
						return;
					}

					if (!file) {
						designFilename.textContent = emptyLabel;
						designFilename.classList.remove('has-file');
						logoUpload.classList.remove('has-design');
						return;
					}

					designFilename.textContent = file.name;
					designFilename.classList.add('has-file');
					logoUpload.classList.add('has-design');
				});
			}
		}

		bindBulkPricingGuard(form, getProductFormQuantity);
	}

	document.querySelectorAll('.woocommerce .quantity').forEach(function (quantityEl) {
		if (!quantityEl.closest('form.cart')) {
			enhanceQuantity(quantityEl);
		}
	});

	initProductForm();
	initCartBulkPricing();

	if (window.MutationObserver) {
		var mo = new MutationObserver(function () {
			initProductForm();
			initCartBulkPricing();
			document.querySelectorAll('.woocommerce-cart-form .quantity, .woocommerce .quantity').forEach(enhanceQuantity);
		});
		mo.observe(document.body, { childList: true, subtree: true });
	}

	function initCookieConsent() {
		var config = window.uniformLkMarketing || {};
		var storageKey = config.consentKey || 'uniform_lk_cookie_consent';
		var banner = document.getElementById('ul-cookie-banner');
		var existing = '';

		try {
			existing = window.localStorage.getItem(storageKey) || '';
		} catch (e) {
			existing = 'accepted';
		}

		function loadGa4() {
			var ga4Id = config.ga4Id;
			if (!ga4Id || window.uniformLkGa4Loaded) {
				return;
			}

			window.uniformLkGa4Loaded = true;
			window.dataLayer = window.dataLayer || [];
			window.gtag = window.gtag || function () {
				window.dataLayer.push(arguments);
			};

			var script = document.createElement('script');
			script.async = true;
			script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ga4Id);
			script.onload = function () {
				window.gtag('js', new Date());
				window.gtag('config', ga4Id, { anonymize_ip: true });
			};
			document.head.appendChild(script);
		}

		function activateDeferredScripts() {
			document.querySelectorAll('script[data-ul-requires-consent][data-src]').forEach(function (node) {
				var script = document.createElement('script');
				script.async = true;
				script.src = node.getAttribute('data-src');
				document.head.appendChild(script);
			});
		}

		function applyConsent(choice) {
			try {
				window.localStorage.setItem(storageKey, choice);
			} catch (e) {
				// Ignore storage failures.
			}

			if (banner) {
				banner.hidden = true;
			}

			if (choice === 'accepted') {
				loadGa4();
				activateDeferredScripts();
			}

			document.dispatchEvent(new CustomEvent(config.consentEvent || 'uniform_lk_cookie_consent', {
				detail: { choice: choice }
			}));
		}

		if (existing === 'accepted') {
			applyConsent('accepted');
			return;
		}

		if (existing === 'essential') {
			if (banner) {
				banner.hidden = true;
			}
			return;
		}

		if (!banner) {
			return;
		}

		banner.hidden = false;

		banner.addEventListener('click', function (event) {
			var button = event.target.closest('[data-ul-cookie-choice]');
			if (!button) {
				return;
			}

			applyConsent(button.getAttribute('data-ul-cookie-choice') || 'essential');
		});
	}

	initCookieConsent();
})();
