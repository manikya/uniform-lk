<?php
/**
 * Uniform LK theme setup — WooCommerce, assets, SEO schema layer.
 */

defined( 'ABSPATH' ) || exit;

define( 'UNIFORM_LK_VERSION', '1.7.8' );
define( 'UNIFORM_LK_BULK_MIN_QTY', 10 );
define( 'UNIFORM_LK_SMALL_ORDER_MARKUP', 0.4 );

require_once get_theme_file_path( 'inc/marketing.php' );

/**
 * Theme logo asset URL.
 */
function uniform_lk_logo_uri(): string {
	return get_theme_file_uri( 'assets/images/logo.webp' );
}

/**
 * Official measurement chart PDF URL.
 */
function uniform_lk_size_chart_uri(): string {
	return get_theme_file_uri( 'assets/documents/uniformlk-measurement-chart.pdf' );
}

/**
 * Size guide page URL.
 */
function uniform_lk_size_guide_url(): string {
	return home_url( '/size-guide/' );
}

/**
 * Theme supports and editor styles.
 */
add_action(
	'after_setup_theme',
	function () {
		add_theme_support( 'title-tag' );
		add_theme_support( 'post-thumbnails' );
		add_theme_support( 'woocommerce' );
		add_theme_support( 'wp-block-styles' );
		add_theme_support( 'responsive-embeds' );
		add_theme_support( 'editor-styles' );
		add_editor_style( 'assets/css/main.css' );

		register_nav_menus(
			array(
				'primary' => __( 'Primary Menu', 'uniform-lk' ),
			)
		);
	}
);

/**
 * Front-end assets.
 */
add_action(
	'wp_enqueue_scripts',
	function () {
		wp_enqueue_style(
			'uniform-lk-main',
			get_theme_file_uri( 'assets/css/main.css' ),
			array(),
			UNIFORM_LK_VERSION
		);

		wp_enqueue_script(
			'uniform-lk-main',
			get_theme_file_uri( 'assets/js/main.js' ),
			array(),
			UNIFORM_LK_VERSION,
			array(
				'strategy'  => 'defer',
				'in_footer' => true,
			)
		);

		wp_localize_script(
			'uniform-lk-main',
			'uniformLkCart',
			array(
				'fragmentsUrl' => home_url( '/?wc-ajax=get_refreshed_fragments' ),
				'selector'     => '#ul-cart-count',
			)
		);

		wp_localize_script(
			'uniform-lk-main',
			'uniformLkSizeRun',
			array(
				'nonceUrl' => esc_url_raw( rest_url( 'uniform-lk/v1/size-run-nonce' ) ),
			)
		);

		wp_localize_script(
			'uniform-lk-main',
			'uniformLkPricing',
			array(
				'bulkMinQty'       => UNIFORM_LK_BULK_MIN_QTY,
				'smallOrderMarkup' => UNIFORM_LK_SMALL_ORDER_MARKUP,
				'cartQty'          => uniform_lk_cart_contents_count(),
				'modalMessage'     => uniform_lk_bulk_pricing_policy_html(),
				'okLabel'          => __( 'OK, continue', 'uniform-lk' ),
				'adjustLabel'      => __( 'Adjust quantity', 'uniform-lk' ),
			)
		);
	}
);

/**
 * Ensure WooCommerce session + cart are loaded (REST and early hooks).
 */
function uniform_lk_bootstrap_cart(): void {
	if ( ! function_exists( 'WC' ) || ! WC() ) {
		return;
	}

	if ( ! did_action( 'woocommerce_init' ) && method_exists( WC(), 'init' ) ) {
		WC()->init();
	}

	if ( null === WC()->cart ) {
		wc_load_cart();
	}
}

/**
 * Cart item count from the classic WooCommerce session cart.
 */
function uniform_lk_cart_contents_count(): int {
	if ( ! function_exists( 'WC' ) ) {
		return 0;
	}

	uniform_lk_bootstrap_cart();

	return WC()->cart ? (int) WC()->cart->get_cart_contents_count() : 0;
}

/**
 * Cart badge markup for the header and AJAX fragment refresh.
 */
function uniform_lk_cart_count_badge_html(): string {
	$cart_qty   = uniform_lk_cart_contents_count();
	$cart_label = $cart_qty > 99 ? '99+' : (string) $cart_qty;

	return sprintf(
		'<span class="ul-cart-count" id="ul-cart-count"%s>%s</span>',
		$cart_qty < 1 ? ' hidden' : '',
		esc_html( $cart_label )
	);
}

/**
 * REST endpoint for live cart count (reads classic WC cart, not Store API).
 */
add_action(
	'rest_api_init',
	function () {
		register_rest_route(
			'uniform-lk/v1',
			'/cart-count',
			array(
				'methods'             => 'GET',
				'permission_callback' => '__return_true',
				'callback'            => function () {
					if ( defined( 'LSCWP_V' ) ) {
						do_action( 'litespeed_control_set_nocache', 'uniform-lk cart count API' );
					}

					$response = new WP_REST_Response(
						array(
							'count' => uniform_lk_cart_contents_count(),
						)
					);
					$response->header( 'Cache-Control', 'no-store, no-cache, must-revalidate' );
					$response->header( 'X-LiteSpeed-Cache-Control', 'no-cache' );

					return $response;
				},
			)
		);
	}
);

/**
 * Never page-cache the cart-count REST route (LiteSpeed was serving count:0 to everyone).
 */
add_action(
	'litespeed_init',
	function () {
		$uri = isset( $_SERVER['REQUEST_URI'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '';
		if ( str_contains( $uri, '/wp-json/uniform-lk/v1/cart-count' ) || str_contains( $uri, '/wp-json/uniform-lk/v1/size-run-nonce' ) ) {
			do_action( 'litespeed_control_set_nocache', 'uniform-lk dynamic API' );
		}
	}
);

/**
 * Product pages embed add-to-cart nonces — do not serve them from full-page cache.
 * Stale LiteSpeed HTML was causing "Security check failed" on mobile add-to-cart.
 */
add_action(
	'template_redirect',
	function (): void {
		if ( ! function_exists( 'is_product' ) || ! is_product() ) {
			return;
		}

		if ( ! defined( 'DONOTCACHEPAGE' ) ) {
			define( 'DONOTCACHEPAGE', true );
		}

		nocache_headers();

		if ( defined( 'LSCWP_V' ) ) {
			do_action( 'litespeed_control_set_nocache', 'uniform-lk product page nonce form' );
		}
	},
	0
);

/**
 * Fresh size-run nonce for product forms (bypasses stale cached HTML).
 */
add_action(
	'rest_api_init',
	function () {
		register_rest_route(
			'uniform-lk/v1',
			'/size-run-nonce',
			array(
				'methods'             => 'GET',
				'permission_callback' => '__return_true',
				'callback'            => function () {
					if ( defined( 'LSCWP_V' ) ) {
						do_action( 'litespeed_control_set_nocache', 'uniform-lk size-run nonce API' );
					}

					$response = new WP_REST_Response(
						array(
							'nonce' => wp_create_nonce( 'uniform_lk_size_run' ),
						)
					);
					$response->header( 'Cache-Control', 'no-store, no-cache, must-revalidate' );
					$response->header( 'X-LiteSpeed-Cache-Control', 'no-cache' );

					return $response;
				},
			)
		);
	}
);

/**
 * Keep the header cart badge in sync after AJAX add-to-cart.
 */
add_filter(
	'woocommerce_add_to_cart_fragments',
	function ( array $fragments ): array {
		$fragments['#ul-cart-count'] = uniform_lk_cart_count_badge_html();
		return $fragments;
	}
);

/**
 * Front-end performance: drop unused scripts/styles on most pages.
 */
add_action(
	'wp_enqueue_scripts',
	function () {
		wp_dequeue_style( 'hostinger-reach-subscription-block-css' );
		wp_dequeue_script( 'hostinger-reach-subscription-block-view-js' );
		wp_dequeue_style( 'wc-blocks-style' );
		wp_dequeue_style( 'wc-blocks-style-coming-soon' );

		$is_store_context = ( function_exists( 'is_woocommerce' ) && is_woocommerce() )
			|| is_front_page()
			|| is_cart()
			|| is_checkout()
			|| ( function_exists( 'is_account_page' ) && is_account_page() );

		if ( ! $is_store_context ) {
			wp_dequeue_style( 'woocommerce-general' );
			wp_dequeue_style( 'woocommerce-layout' );
			wp_dequeue_style( 'woocommerce-smallscreen' );
			wp_dequeue_style( 'woocommerce-blocktheme' );
		}

		// Always load cart fragments — header badge is filled via live wc-ajax on cached pages.
		if ( ! is_admin() && function_exists( 'WC' ) ) {
			wp_enqueue_script( 'wc-cart-fragments' );
		}

		if ( ! is_product() ) {
			wp_dequeue_script( 'wc-add-to-cart' );
		}
	},
	100
);

/**
 * Trim WordPress front-end overhead for anonymous visitors.
 */
add_action(
	'init',
	function () {
		if ( is_admin() ) {
			return;
		}

		remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
		remove_action( 'wp_print_styles', 'print_emoji_styles' );
		remove_action( 'wp_print_scripts', 'print_emoji_detection_script' );
		wp_deregister_script( 'wp-embed' );

		if ( ! is_user_logged_in() ) {
			wp_deregister_script( 'heartbeat' );
		}
	},
	20
);

/**
 * Preload hero image on the front page only.
 */
add_action(
	'wp_head',
	function () {
		if ( ! is_front_page() ) {
			return;
		}

		$hero = get_theme_file_uri( 'assets/generated/images/site/homepage-hero.webp' );
		printf(
			'<link rel="preload" as="image" href="%s" fetchpriority="high">' . "\n",
			esc_url( $hero )
		);
	},
	1
);

/**
 * Theme favicon pack (favicon.io).
 */
add_action(
	'wp_head',
	function () {
		$base = get_theme_file_uri( 'assets/images/favicon' );
		$tags = array(
			array( 'rel' => 'icon', 'href' => $base . '/favicon.ico', 'sizes' => 'any' ),
			array( 'rel' => 'icon', 'type' => 'image/png', 'sizes' => '32x32', 'href' => $base . '/favicon-32x32.png' ),
			array( 'rel' => 'icon', 'type' => 'image/png', 'sizes' => '16x16', 'href' => $base . '/favicon-16x16.png' ),
			array( 'rel' => 'apple-touch-icon', 'sizes' => '180x180', 'href' => $base . '/apple-touch-icon.png' ),
			array( 'rel' => 'manifest', 'href' => $base . '/site.webmanifest' ),
		);

		foreach ( $tags as $tag ) {
			$href = $tag['href'];
			unset( $tag['href'] );
			$attrs = '';
			foreach ( $tag as $key => $value ) {
				if ( '' === $value ) {
					continue;
				}
				$attrs .= sprintf( ' %s="%s"', esc_attr( $key ), esc_attr( $value ) );
			}
			printf( '<link%s href="%s">' . "\n", $attrs, esc_url( $href ) );
		}

		printf( '<meta name="theme-color" content="%s">' . "\n", esc_attr( '#ffffff' ) );
	},
	2
);

/**
 * WooCommerce archive tuning.
 */
add_filter( 'loop_shop_columns', fn() => 4 );
add_filter( 'loop_shop_per_page', fn() => 12 );

/**
 * Uniform.lk does not track stock — all purchasable products are always available.
 */
add_filter( 'woocommerce_product_manage_stock', '__return_false', 99 );
add_filter( 'woocommerce_product_variation_manage_stock', '__return_false', 99 );
add_filter( 'woocommerce_product_is_in_stock', '__return_true', 99 );
add_filter( 'woocommerce_variation_is_active', '__return_true', 99 );
add_filter( 'woocommerce_product_backorders_allowed', '__return_true', 99 );

add_filter(
	'woocommerce_get_availability',
	function ( $availability, $product ) {
		unset( $product );

		return array(
			'availability' => '',
			'class'        => 'in-stock',
		);
	},
	99,
	2
);

remove_action( 'woocommerce_single_product_summary', 'woocommerce_template_single_availability', 10 );

/**
 * Hide product reviews on single product pages.
 */
add_filter( 'woocommerce_product_tabs', function ( $tabs ) {
	unset( $tabs['reviews'] );
	return $tabs;
}, 98 );

remove_action( 'woocommerce_single_product_summary', 'woocommerce_template_single_rating', 10 );
add_filter( 'woocommerce_product_review_enabled', '__return_false' );

remove_action( 'woocommerce_before_shop_loop_item', 'woocommerce_show_product_loop_sale_flash', 9 );
remove_action( 'woocommerce_before_shop_loop_item_title', 'woocommerce_show_product_loop_sale_flash', 10 );
add_action( 'woocommerce_before_shop_loop_item_title', 'woocommerce_show_product_loop_sale_flash', 11 );

add_filter(
	'woocommerce_currency_symbol',
	function ( $symbol, $currency ) {
		return 'LKR' === $currency ? 'Rs ' : $symbol;
	},
	10,
	2
);

add_filter( 'wc_get_price_decimals', fn() => 0 );

/**
 * Include WooCommerce products in site search results.
 *
 * @param WP_Query $query Main query.
 */
function uniform_lk_search_include_products( WP_Query $query ): void {
	if ( is_admin() || ! $query->is_main_query() || ! $query->is_search() ) {
		return;
	}

	$query->set(
		'post_type',
		array( 'post', 'page', 'product' )
	);
}

add_action( 'pre_get_posts', 'uniform_lk_search_include_products' );

/**
 * Product card and single-page add-to-cart button labels.
 *
 * @param string     $text    Button text.
 * @param WC_Product $product Product.
 * @return string
 */
function uniform_lk_add_to_cart_text( string $text, $product ): string {
	if ( ! $product instanceof WC_Product ) {
		return $text;
	}

	if ( $product->is_type( array( 'simple', 'variable' ) ) ) {
		return __( 'Order Now', 'uniform-lk' );
	}

	return $text;
}

add_filter( 'woocommerce_product_add_to_cart_text', 'uniform_lk_add_to_cart_text', 10, 2 );
add_filter( 'woocommerce_product_single_add_to_cart_text', 'uniform_lk_add_to_cart_text', 10, 2 );

/**
 * Simple products on shop grids link to the product page (not AJAX add-to-cart).
 *
 * @param string     $html    Add to cart link HTML.
 * @param WC_Product $product Product.
 * @return string
 */
function uniform_lk_loop_add_to_cart_link( string $html, WC_Product $product ): string {
	if ( ! $product->is_type( 'simple' ) ) {
		return $html;
	}

	return sprintf(
		'<a href="%s" class="button product_type_simple">%s</a>',
		esc_url( $product->get_permalink() ),
		esc_html( uniform_lk_add_to_cart_text( '', $product ) )
	);
}

add_filter( 'woocommerce_loop_add_to_cart_link', 'uniform_lk_loop_add_to_cart_link', 10, 2 );

/**
 * Bulk pricing info card on single product pages (after related products).
 */
add_action(
	'woocommerce_after_single_product_summary',
	function () {
		if ( ! is_product() ) {
			return;
		}

		$phone = '+' . uniform_lk_whatsapp_number();
		$wa    = uniform_lk_whatsapp_url();
		?>
		<section class="ul-bulk-card reveal" aria-label="<?php esc_attr_e( 'Bulk pricing', 'uniform-lk' ); ?>">
			<div class="ul-container">
				<div class="ul-bulk-card__inner">
					<div class="ul-bulk-card__copy">
						<p class="ul-eyebrow"><?php esc_html_e( 'Team orders', 'uniform-lk' ); ?></p>
						<h2><?php esc_html_e( 'Bulk pricing available', 'uniform-lk' ); ?></h2>
						<p><?php esc_html_e( 'Outfit teams of 20 to 2,000 with volume discounts up to 25%, custom embroidery, logo printing, and islandwide delivery across Sri Lanka.', 'uniform-lk' ); ?></p>
					</div>
					<div class="ul-bulk-card__actions">
						<a class="ul-btn ul-btn--primary" href="<?php echo esc_url( home_url( '/bulk-orders/#quote-form' ) ); ?>"><?php esc_html_e( 'Request a bulk quote', 'uniform-lk' ); ?></a>
						<a class="ul-btn ul-btn--ghost-light" href="<?php echo esc_url( $wa ); ?>" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'WhatsApp us', 'uniform-lk' ); ?></a>
						<p class="ul-bulk-card__phone"><a href="tel:<?php echo esc_attr( $phone ); ?>">+94 77 771 3314</a></p>
					</div>
				</div>
			</div>
		</section>
		<?php
	},
	25
);

/**
 * Islandwide delivery fee (flat_rate only). Currently free for all orders.
 *
 * @param array<string, mixed> $package WooCommerce shipping package.
 * @return int
 */
function uniform_lk_delivery_fee_for_package( array $package ): int {
	unset( $package );

	return 0;
}

add_filter(
	'woocommerce_package_rates',
	function ( $rates, $package ) {
		if ( ! is_array( $rates ) ) {
			return $rates;
		}

		$fee = uniform_lk_delivery_fee_for_package( $package );

		foreach ( $rates as $rate_id => $rate ) {
			if ( ! is_object( $rate ) || 'flat_rate' !== $rate->method_id ) {
				continue;
			}

			$rates[ $rate_id ]->cost  = $fee;
			$rates[ $rate_id ]->label = __( 'Free Islandwide Delivery', 'uniform-lk' );
		}

		return $rates;
	},
	20,
	2
);

/**
 * Sri Lanka–only checkout: free shipping, required phone/email, optional postcode.
 */
function uniform_lk_configure_store_countries(): void {
	if ( ! function_exists( 'WC' ) ) {
		return;
	}

	update_option( 'woocommerce_default_country', 'LK' );
	update_option( 'woocommerce_allowed_countries', 'specific' );
	update_option( 'woocommerce_specific_allowed_countries', array( 'LK' ) );
	update_option( 'woocommerce_ship_to_countries', 'specific' );
	update_option( 'woocommerce_specific_ship_to_countries', array( 'LK' ) );
	update_option( 'woocommerce_checkout_phone_field', 'required' );
	update_option( 'woocommerce_checkout_company_field', 'hidden' );
}

add_action( 'after_switch_theme', 'uniform_lk_configure_store_countries' );

add_filter(
	'woocommerce_countries_allowed_countries',
	function ( array $countries ): array {
		if ( isset( $countries['LK'] ) ) {
			return array( 'LK' => $countries['LK'] );
		}

		return array( 'LK' => __( 'Sri Lanka', 'woocommerce' ) );
	}
);

add_filter(
	'woocommerce_countries_shipping_countries',
	function ( array $countries ): array {
		if ( isset( $countries['LK'] ) ) {
			return array( 'LK' => $countries['LK'] );
		}

		return array( 'LK' => __( 'Sri Lanka', 'woocommerce' ) );
	}
);

add_filter(
	'woocommerce_get_country_locale',
	function ( array $locale ): array {
		$locale['LK']['postcode'] = array(
			'required' => false,
			'hidden'   => false,
			'label'    => __( 'Postal code', 'uniform-lk' ),
		);

		return $locale;
	}
);

add_filter(
	'woocommerce_default_address_fields',
	function ( array $fields ): array {
		if ( isset( $fields['postcode'] ) ) {
			$fields['postcode']['required'] = false;
			$fields['postcode']['label']    = __( 'Postal code', 'uniform-lk' );
		}

		return $fields;
	}
);

add_filter(
	'woocommerce_billing_fields',
	function ( array $fields ): array {
		if ( isset( $fields['billing_email'] ) ) {
			$fields['billing_email']['required'] = true;
		}

		if ( isset( $fields['billing_phone'] ) ) {
			$fields['billing_phone']['required'] = true;
			$fields['billing_phone']['label']    = __( 'Phone', 'uniform-lk' );
		}

		if ( isset( $fields['billing_postcode'] ) ) {
			$fields['billing_postcode']['required'] = false;
			$fields['billing_postcode']['label']    = __( 'Postal code', 'uniform-lk' );
		}

		return $fields;
	}
);

add_filter(
	'woocommerce_shipping_fields',
	function ( array $fields ): array {
		if ( isset( $fields['shipping_postcode'] ) ) {
			$fields['shipping_postcode']['required'] = false;
			$fields['shipping_postcode']['label']    = __( 'Postal code', 'uniform-lk' );
		}

		return $fields;
	}
);

add_action(
	'woocommerce_after_checkout_validation',
	function ( $data, $errors ): void {
		unset( $data );

		$phone = isset( $_POST['billing_phone'] ) ? sanitize_text_field( wp_unslash( $_POST['billing_phone'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing
		$email = isset( $_POST['billing_email'] ) ? sanitize_email( wp_unslash( $_POST['billing_email'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing

		if ( '' === trim( $phone ) ) {
			$errors->add( 'billing_phone', __( 'Please enter your phone number.', 'uniform-lk' ) );
		}

		if ( '' === trim( $email ) || ! is_email( $email ) ) {
			$errors->add( 'billing_email', __( 'Please enter a valid email address.', 'uniform-lk' ) );
		}
	},
	10,
	2
);

/**
 * Total item quantity in the cart.
 *
 * @param WC_Cart|null $cart Cart instance.
 * @return int
 */
function uniform_lk_cart_total_quantity( ?WC_Cart $cart = null ): int {
	$cart = $cart ?? ( function_exists( 'WC' ) ? WC()->cart : null );

	if ( ! $cart instanceof WC_Cart ) {
		return 0;
	}

	$qty = 0;

	foreach ( $cart->get_cart() as $item ) {
		$qty += (int) ( $item['quantity'] ?? 0 );
	}

	return $qty;
}

/**
 * Whether the small-order markup applies for a given quantity.
 *
 * @param int $quantity Total order quantity.
 * @return bool
 */
function uniform_lk_small_order_markup_applies( int $quantity ): bool {
	return $quantity > 0 && $quantity < UNIFORM_LK_BULK_MIN_QTY;
}

/**
 * Adjust a catalog unit price for the order quantity.
 *
 * @param float $base_price      Catalog unit price (10+ piece rate).
 * @param int   $order_quantity  Total order quantity.
 * @return float
 */
function uniform_lk_adjusted_unit_price( float $base_price, int $order_quantity ): float {
	if ( uniform_lk_small_order_markup_applies( $order_quantity ) ) {
		return round( $base_price * ( 1 + UNIFORM_LK_SMALL_ORDER_MARKUP ) );
	}

	return $base_price;
}

/**
 * Small-order markup as a whole-number percentage.
 */
function uniform_lk_small_order_markup_percent(): int {
	return (int) ( UNIFORM_LK_SMALL_ORDER_MARKUP * 100 );
}

/**
 * Sales copy: bulk pricing policy (product page, cart, checkout).
 */
function uniform_lk_bulk_pricing_policy_html(): string {
	return sprintf(
		/* translators: 1: minimum quantity, 2: surcharge percentage */
		__( '<strong>Team-rate pricing from %1$d pieces.</strong> The price shown is our best per-piece rate for orders of %1$d or more. Need fewer? We can still fulfil your order — a %2$d%% small-order adjustment applies at checkout. Add more pieces to unlock the lowest rate.', 'uniform-lk' ),
		UNIFORM_LK_BULK_MIN_QTY,
		uniform_lk_small_order_markup_percent()
	);
}

/**
 * Sales copy when the small-order surcharge is active.
 *
 * @param int $quantity Current cart quantity.
 */
function uniform_lk_bulk_pricing_surcharge_html( int $quantity ): string {
	$needed = max( 0, UNIFORM_LK_BULK_MIN_QTY - $quantity );

	return sprintf(
		/* translators: 1: current quantity, 2: pieces still needed, 3: minimum quantity, 4: surcharge percentage */
		__( '<strong>Small-order adjustment applied.</strong> You have %1$d piece(s) in your cart — add %2$d more to reach %3$d and unlock team-rate pricing. A %4$d%% adjustment is included in your unit prices today.', 'uniform-lk' ),
		$quantity,
		$needed,
		UNIFORM_LK_BULK_MIN_QTY,
		uniform_lk_small_order_markup_percent()
	);
}

/**
 * Sales copy when team-rate pricing is unlocked.
 */
function uniform_lk_bulk_pricing_unlocked_html(): string {
	return sprintf(
		/* translators: %d: minimum quantity */
		__( '<strong>You\'re getting team-rate pricing.</strong> Your order meets our %d-piece minimum — enjoy our best per-piece rate on every item.', 'uniform-lk' ),
		UNIFORM_LK_BULK_MIN_QTY
	);
}

/**
 * Render bulk-pricing callout for checkout when surcharge applies.
 */
function uniform_lk_render_bulk_pricing_callout(): void {
	if ( ! function_exists( 'WC' ) || ! WC()->cart || WC()->cart->is_empty() ) {
		return;
	}

	$quantity = uniform_lk_cart_total_quantity();

	if ( ! uniform_lk_small_order_markup_applies( $quantity ) ) {
		return;
	}
	?>
	<div class="ul-bulk-pricing-callout ul-bulk-pricing-callout--surcharge" role="status">
		<p class="ul-bulk-pricing-callout__lead"><?php echo wp_kses_post( uniform_lk_bulk_pricing_surcharge_html( $quantity ) ); ?></p>
		<p class="ul-bulk-pricing-callout__policy"><?php echo wp_kses_post( uniform_lk_bulk_pricing_policy_html() ); ?></p>
	</div>
	<?php
}

/**
 * Small-order pricing modal shell (product + cart).
 */
function uniform_lk_render_bulk_pricing_modal(): void {
	if ( ! is_product() && ! is_cart() ) {
		return;
	}
	?>
	<div class="ul-bulk-pricing-modal" id="ul-bulk-pricing-modal" hidden>
		<div class="ul-bulk-pricing-modal__backdrop" data-ul-bulk-dismiss></div>
		<div class="ul-bulk-pricing-modal__panel" role="dialog" aria-modal="true" aria-labelledby="ul-bulk-pricing-modal-title">
			<h2 class="ul-bulk-pricing-modal__title" id="ul-bulk-pricing-modal-title"><?php esc_html_e( 'Small-order pricing', 'uniform-lk' ); ?></h2>
			<div class="ul-bulk-pricing-modal__body"></div>
			<div class="ul-bulk-pricing-modal__actions">
				<button type="button" class="ul-btn ul-btn--ghost ul-bulk-pricing-modal__adjust"><?php esc_html_e( 'Adjust quantity', 'uniform-lk' ); ?></button>
				<button type="button" class="ul-btn ul-btn--primary ul-bulk-pricing-modal__ok"><?php esc_html_e( 'OK, continue', 'uniform-lk' ); ?></button>
			</div>
		</div>
	</div>
	<?php
}

/**
 * Read the current catalog unit price for a cart line product.
 *
 * @param WC_Product $product Product in cart.
 * @return float
 */
function uniform_lk_get_catalog_unit_price( WC_Product $product ): float {
	$fresh = wc_get_product( $product->get_id() );

	if ( $fresh instanceof WC_Product ) {
		return (float) $fresh->get_price();
	}

	return (float) $product->get_price( 'edit' );
}

add_action(
	'woocommerce_before_calculate_totals',
	function ( $cart ): void {
		if ( is_admin() && ! defined( 'DOING_AJAX' ) ) {
			return;
		}

		if ( ! $cart instanceof WC_Cart ) {
			return;
		}

		if ( did_action( 'woocommerce_before_calculate_totals' ) >= 2 ) {
			return;
		}

		$order_quantity = uniform_lk_cart_total_quantity( $cart );

		foreach ( $cart->get_cart() as $cart_item ) {
			$product = $cart_item['data'] ?? null;

			if ( ! $product instanceof WC_Product ) {
				continue;
			}

			$base_price = uniform_lk_get_catalog_unit_price( $product );
			$product->set_price( uniform_lk_adjusted_unit_price( $base_price, $order_quantity ) );
		}
	},
	20,
	1
);

/**
 * Bulk pricing messaging on checkout only (cart uses modal on update).
 */
add_action( 'woocommerce_before_checkout_form', 'uniform_lk_render_bulk_pricing_callout', 5 );
add_action( 'wp_footer', 'uniform_lk_render_bulk_pricing_modal', 20 );

/**
 * Social profile URLs for schema sameAs.
 *
 * @return string[]
 */
function uniform_lk_social_profiles(): array {
	return array(
		'https://wa.me/94777713314',
		'https://www.facebook.com/uniform.lk',
		'https://www.instagram.com/uniform.lk',
		'https://www.tiktok.com/@uniform.lk',
		'https://twitter.com/uniform.lk',
	);
}

/**
 * Fixed company description for Organization schema (not page-specific).
 */
function uniform_lk_organization_description(): string {
	return __( 'Uniform.lk manufactures and supplies professional uniforms for corporate, hospitality, healthcare, industrial and school teams across Sri Lanka.', 'uniform-lk' );
}

/**
 * Trim meta descriptions to SERP-friendly length.
 */
function uniform_lk_trim_meta_description( string $description, int $max = 155 ): string {
	$description = wp_strip_all_tags( $description );
	if ( mb_strlen( $description ) <= $max ) {
		return $description;
	}

	return rtrim( mb_substr( $description, 0, $max - 1 ) ) . '…';
}

/**
 * Whether the current request should be noindexed.
 */
function uniform_lk_should_noindex(): bool {
	if ( is_author() || is_search() || is_404() ) {
		return true;
	}

	if ( is_tax( array( 'pa_color', 'pa_size', 'product_tag' ) ) ) {
		return true;
	}

	if ( function_exists( 'is_cart' ) && is_cart() ) {
		return true;
	}

	if ( function_exists( 'is_checkout' ) && is_checkout() ) {
		return true;
	}

	if ( function_exists( 'is_account_page' ) && is_account_page() ) {
		return true;
	}

	return false;
}

/**
 * Resolve canonical URL for indexable views.
 */
function uniform_lk_canonical_url(): string {
	if ( is_singular() ) {
		$permalink = get_permalink();
		return $permalink ? $permalink : home_url( '/' );
	}

	if ( function_exists( 'is_shop' ) && is_shop() ) {
		return wc_get_page_permalink( 'shop' );
	}

	if ( is_product_category() || is_product_tag() ) {
		$term = get_queried_object();
		if ( $term instanceof WP_Term ) {
			$link = get_term_link( $term );
			if ( ! is_wp_error( $link ) ) {
				return $link;
			}
		}
	}

	if ( is_home() ) {
		$posts_page = (int) get_option( 'page_for_posts' );
		if ( $posts_page ) {
			$permalink = get_permalink( $posts_page );
			if ( $permalink ) {
				return $permalink;
			}
		}
	}

	$request = $GLOBALS['wp']->request ?? '';
	return home_url( $request ? '/' . ltrim( $request, '/' ) : '/' );
}

/**
 * Blog author display name for schema (avoid raw email addresses).
 */
function uniform_lk_blog_author_name( int $user_id ): string {
	$name = get_the_author_meta( 'display_name', $user_id );
	if ( '' === $name || str_contains( $name, '@' ) ) {
		return 'Uniform.lk Team';
	}

	return $name;
}

/**
 * Shorter document titles for SERP display.
 *
 * @param array<string, string> $parts Title parts.
 * @return array<string, string>
 */
function uniform_lk_document_title_parts( array $parts ): array {
	$parts['site'] = 'Uniform.lk';
	unset( $parts['tagline'] );

	if ( is_front_page() ) {
		$parts['title'] = __( 'Uniforms Sri Lanka | Professional Manufacturer & Supplier', 'uniform-lk' );
	} elseif ( function_exists( 'is_shop' ) && is_shop() ) {
		$parts['title'] = __( 'Buy Uniforms Online Sri Lanka', 'uniform-lk' );
	} elseif ( is_home() && ! is_front_page() ) {
		$parts['title'] = __( 'Uniform Guides & Industry Insights', 'uniform-lk' );
	}

	return $parts;
}

add_filter( 'document_title_parts', 'uniform_lk_document_title_parts' );
add_filter( 'document_title_separator', static fn() => '|' );

/**
 * Shop archive H1 — more descriptive than default "Shop".
 *
 * @param string $title Page title.
 */
function uniform_lk_woocommerce_page_title( string $title ): string {
	if ( function_exists( 'is_shop' ) && is_shop() && ! is_search() ) {
		return __( 'Professional Uniforms', 'uniform-lk' );
	}

	return $title;
}

add_filter( 'woocommerce_page_title', 'uniform_lk_woocommerce_page_title' );

/**
 * Canonical link for WooCommerce archives and blog home (core omits these).
 */
remove_action( 'wp_head', 'rel_canonical' );
add_action(
	'wp_head',
	function () {
		if ( uniform_lk_should_noindex() || is_search() || is_404() ) {
			return;
		}

		printf( '<link rel="canonical" href="%s">' . "\n", esc_url( uniform_lk_canonical_url() ) );
	},
	1
);

/**
 * Disable WooCommerce structured data (theme outputs its own JSON-LD).
 */
add_action(
	'woocommerce_init',
	function () {
		if ( ! isset( WC()->structured_data ) ) {
			return;
		}

		remove_action( 'wp_footer', array( WC()->structured_data, 'output_structured_data' ), 10 );
	}
);

/**
 * Exclude low-value archives from XML sitemaps.
 *
 * @param array<string, WP_Taxonomy> $taxonomies Registered taxonomies.
 * @return array<string, WP_Taxonomy>
 */
function uniform_lk_filter_sitemap_taxonomies( array $taxonomies ): array {
	unset( $taxonomies['pa_color'], $taxonomies['pa_size'], $taxonomies['product_tag'] );

	return $taxonomies;
}

add_filter( 'wp_sitemaps_taxonomies', 'uniform_lk_filter_sitemap_taxonomies' );

/**
 * Exclude author archives from XML sitemaps.
 *
 * @param WP_Sitemaps_Provider|false $provider Sitemap provider.
 * @param string                     $name     Provider name.
 * @return WP_Sitemaps_Provider|false
 */
function uniform_lk_filter_sitemap_users( $provider, string $name ) {
	if ( 'users' === $name ) {
		return false;
	}

	return $provider;
}

add_filter( 'wp_sitemaps_add_provider', 'uniform_lk_filter_sitemap_users', 10, 2 );

/**
 * Exclude WooCommerce utility pages from the pages sitemap (they are noindexed).
 *
 * @param array<string, mixed> $args      Query arguments.
 * @param string               $post_type Post type name.
 * @return array<string, mixed>
 */
function uniform_lk_filter_sitemap_posts_query_args( array $args, string $post_type ): array {
	if ( 'page' !== $post_type || ! function_exists( 'wc_get_page_id' ) ) {
		return $args;
	}

	$exclude = array_filter(
		array(
			wc_get_page_id( 'cart' ),
			wc_get_page_id( 'checkout' ),
			wc_get_page_id( 'myaccount' ),
		)
	);

	if ( empty( $exclude ) ) {
		return $args;
	}

	$args['post__not_in'] = array_values(
		array_unique(
			array_merge( $args['post__not_in'] ?? array(), $exclude )
		)
	);

	return $args;
}

add_filter( 'wp_sitemaps_posts_query_args', 'uniform_lk_filter_sitemap_posts_query_args', 10, 2 );

/**
 * Noindex thin author and attribute archive pages.
 *
 * @param array<string, bool|string> $robots Robots directives.
 * @return array<string, bool|string>
 */
function uniform_lk_noindex_thin_archives( array $robots ): array {
	if ( uniform_lk_should_noindex() ) {
		$robots['noindex'] = true;
		$robots['follow']  = true;
	}

	return $robots;
}

add_filter( 'wp_robots', 'uniform_lk_noindex_thin_archives' );

/**
 * Build Product/Offer schema for JSON-LD.
 *
 * @param WC_Product $product Product object.
 * @return array<string, mixed>
 */
function uniform_lk_product_offer_schema( WC_Product $product ): array {
	$availability = $product->is_in_stock() ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock';
	$url          = get_permalink( $product->get_id() );

	if ( $product->is_type( 'variable' ) ) {
		return array(
			'@type'         => 'AggregateOffer',
			'url'           => $url,
			'priceCurrency' => 'LKR',
			'lowPrice'      => wc_format_decimal( $product->get_variation_price( 'min', false ), 0 ),
			'highPrice'     => wc_format_decimal( $product->get_variation_price( 'max', false ), 0 ),
			'offerCount'    => count( $product->get_children() ),
			'availability'  => $availability,
		);
	}

	return array(
		'@type'         => 'Offer',
		'url'           => $url,
		'priceCurrency' => 'LKR',
		'price'         => wc_format_decimal( $product->get_price(), 0 ),
		'availability'  => $availability,
		'seller'        => array(
			'@type' => 'Organization',
			'name'  => 'Uniform.lk',
		),
	);
}

/**
 * Build meta description for current request.
 */
function uniform_lk_meta_description(): string {
	$description = '';

	if ( is_front_page() ) {
		$description = __( 'Uniforms Sri Lanka — shop corporate, hotel, healthcare and industrial uniforms from a local manufacturer. Bulk pricing, custom embroidery, free islandwide delivery.', 'uniform-lk' );
	} elseif ( is_home() && ! is_front_page() ) {
		$description = __( 'Uniform industry guides, sizing tips, fabric advice and bulk ordering insights for Sri Lankan businesses from Uniform.lk.', 'uniform-lk' );
	} elseif ( is_singular() ) {
		$post = get_queried_object();
		if ( $post instanceof WP_Post ) {
			$page_descriptions = array(
				'about'      => __( 'Uniform.lk is a Sri Lankan uniform manufacturer for corporate, hotel, healthcare, industrial and school teams. Bulk orders, custom embroidery and islandwide delivery.', 'uniform-lk' ),
				'size-guide' => __( 'Official Uniform.lk size chart for shirts, polos, trousers and coveralls. Download the measurement PDF or view sizing online before your bulk order.', 'uniform-lk' ),
			);

			if ( is_page() && isset( $page_descriptions[ $post->post_name ] ) ) {
				$description = $page_descriptions[ $post->post_name ];
			} elseif ( has_excerpt( $post ) ) {
				$description = get_the_excerpt( $post );
			} elseif ( ! empty( $post->post_content ) ) {
				$description = wp_trim_words( wp_strip_all_tags( $post->post_content ), 35, '…' );
			}
		}
	} elseif ( is_product_category() || is_product_tag() ) {
		$term = get_queried_object();
		if ( $term instanceof WP_Term && ! empty( $term->description ) ) {
			$description = wp_strip_all_tags( $term->description );
		} elseif ( $term instanceof WP_Term ) {
			/* translators: %s: product category name */
			$description = sprintf( __( 'Shop %s uniforms at Uniform.lk. Made in Sri Lanka with islandwide delivery and bulk discounts for team orders.', 'uniform-lk' ), $term->name );
		}
	} elseif ( is_post_type_archive( 'product' ) ) {
		$description = __( 'Browse professional uniforms and workwear at Uniform.lk. Corporate, hospitality, healthcare and industrial uniforms manufactured in Sri Lanka.', 'uniform-lk' );
	}

	if ( '' === $description ) {
		$description = get_bloginfo( 'description', 'display' );
	}

	if ( '' === $description ) {
		$description = __( 'Uniform.lk — Uniforms Designed for Excellence. Professional uniforms manufactured in Sri Lanka with islandwide delivery.', 'uniform-lk' );
	}

	return uniform_lk_trim_meta_description( $description );
}

/**
 * Resolve Open Graph / Twitter image URL.
 */
function uniform_lk_social_image_url(): string {
	if ( is_singular() && has_post_thumbnail() ) {
		$image = wp_get_attachment_image_url( get_post_thumbnail_id(), 'large' );
		if ( $image ) {
			return $image;
		}
	}

	return get_theme_file_uri( 'assets/generated/images/site/homepage-hero.webp' );
}

/**
 * Meta description + Open Graph + Twitter Card tags.
 */
add_action(
	'wp_head',
	function () {
		$title       = wp_get_document_title();
		$description = uniform_lk_meta_description();
		$url         = uniform_lk_canonical_url();
		$image       = uniform_lk_social_image_url();
		$site_name   = get_bloginfo( 'name', 'display' );

		printf( '<meta name="description" content="%s">' . "\n", esc_attr( $description ) );

		printf( '<meta property="og:type" content="%s">' . "\n", esc_attr( is_singular( 'post' ) ? 'article' : ( is_product() ? 'product' : 'website' ) ) );
		printf( '<meta property="og:title" content="%s">' . "\n", esc_attr( $title ) );
		printf( '<meta property="og:description" content="%s">' . "\n", esc_attr( $description ) );
		printf( '<meta property="og:url" content="%s">' . "\n", esc_url( $url ) );
		printf( '<meta property="og:site_name" content="%s">' . "\n", esc_attr( $site_name ) );
		printf( '<meta property="og:locale" content="%s">' . "\n", esc_attr( 'en_LK' ) );
		printf( '<meta property="og:image" content="%s">' . "\n", esc_url( $image ) );

		echo '<meta name="twitter:card" content="summary_large_image">' . "\n";
		echo '<meta name="twitter:site" content="@uniform.lk">' . "\n";
		printf( '<meta name="twitter:title" content="%s">' . "\n", esc_attr( $title ) );
		printf( '<meta name="twitter:description" content="%s">' . "\n", esc_attr( $description ) );
		printf( '<meta name="twitter:image" content="%s">' . "\n", esc_url( $image ) );
	},
	2
);

/**
 * Output JSON-LD script tag.
 *
 * @param array<string, mixed> $data Schema data.
 */
function uniform_lk_print_json_ld( array $data ): void {
	echo '<script type="application/ld+json">' . wp_json_encode( $data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . '</script>' . "\n";
}

/**
 * Sitewide Organization + WebSite schema.
 */
add_action(
	'wp_head',
	function () {
		$logo = uniform_lk_logo_uri();

		uniform_lk_print_json_ld(
			array(
				'@context' => 'https://schema.org',
				'@graph'   => array(
					array(
						'@type'            => array( 'Organization', 'LocalBusiness' ),
						'@id'              => home_url( '/#organization' ),
						'name'             => 'Uniform.lk',
						'url'              => home_url( '/' ),
						'logo'             => $logo,
						'description'      => uniform_lk_organization_description(),
						'telephone'        => '+94777713314',
						'email'            => 'info@uniform.lk',
						'address'          => array(
							'@type'           => 'PostalAddress',
							'streetAddress'   => 'Templers Road',
							'addressLocality' => 'Dehiwala-Mount Lavinia',
							'postalCode'      => '10350',
							'addressCountry'  => 'LK',
						),
						'areaServed'       => 'Sri Lanka',
						'priceRange'       => '$$',
						'sameAs'           => uniform_lk_social_profiles(),
					),
					array(
						'@type'           => 'WebSite',
						'@id'             => home_url( '/#website' ),
						'url'             => home_url( '/' ),
						'name'            => get_bloginfo( 'name', 'display' ),
						'publisher'       => array( '@id' => home_url( '/#organization' ) ),
						'potentialAction' => array(
							'@type'       => 'SearchAction',
							'target'      => home_url( '/shop/?s={search_term_string}' ),
							'query-input' => 'required name=search_term_string',
						),
					),
				),
			)
		);
	},
	5
);

/**
 * Product schema on single product pages.
 */
add_action(
	'wp_head',
	function () {
		if ( ! is_product() ) {
			return;
		}

		global $product;
		if ( ! $product instanceof WC_Product ) {
			return;
		}

		$image = wp_get_attachment_image_url( $product->get_image_id(), 'large' );
		if ( ! $image ) {
			$image = get_theme_file_uri( 'assets/generated/images/site/homepage-hero.webp' );
		}

		$schema = array(
			'@context'    => 'https://schema.org',
			'@type'       => 'Product',
			'name'        => $product->get_name(),
			'description' => wp_strip_all_tags( $product->get_short_description() ?: $product->get_description() ),
			'sku'         => $product->get_sku(),
			'image'       => $image,
			'url'         => get_permalink( $product->get_id() ),
			'brand'       => array(
				'@type' => 'Brand',
				'name'  => 'Uniform.lk',
			),
			'offers'      => uniform_lk_product_offer_schema( $product ),
		);

		uniform_lk_print_json_ld( $schema );
	},
	6
);

/**
 * BreadcrumbList schema on product and category pages.
 */
add_action(
	'wp_head',
	function () {
		if ( ! ( is_product() || is_product_category() || is_product_tag() || is_shop() ) ) {
			return;
		}

		$items   = array();
		$pos     = 1;
		$items[] = array(
			'@type'    => 'ListItem',
			'position' => $pos++,
			'name'     => __( 'Home', 'uniform-lk' ),
			'item'     => home_url( '/' ),
		);

		if ( is_shop() && ! is_product_category() ) {
			$items[] = array(
				'@type'    => 'ListItem',
				'position' => $pos++,
				'name'     => __( 'Shop', 'uniform-lk' ),
				'item'     => wc_get_page_permalink( 'shop' ),
			);
		}

		if ( is_product_category() ) {
			$term = get_queried_object();
			if ( $term instanceof WP_Term ) {
				$ancestors = get_ancestors( $term->term_id, 'product_cat', 'taxonomy' );
				$ancestors = array_reverse( $ancestors );
				foreach ( $ancestors as $ancestor_id ) {
					$ancestor = get_term( $ancestor_id, 'product_cat' );
					if ( $ancestor instanceof WP_Term && ! is_wp_error( $ancestor ) ) {
						$items[] = array(
							'@type'    => 'ListItem',
							'position' => $pos++,
							'name'     => $ancestor->name,
							'item'     => get_term_link( $ancestor ),
						);
					}
				}
				$items[] = array(
					'@type'    => 'ListItem',
					'position' => $pos++,
					'name'     => $term->name,
					'item'     => get_term_link( $term ),
				);
			}
		} elseif ( is_product() ) {
			global $product;
			if ( $product instanceof WC_Product ) {
				$items[] = array(
					'@type'    => 'ListItem',
					'position' => $pos++,
					'name'     => __( 'Shop', 'uniform-lk' ),
					'item'     => wc_get_page_permalink( 'shop' ),
				);

				$terms = get_the_terms( $product->get_id(), 'product_cat' );
				if ( is_array( $terms ) && ! empty( $terms ) ) {
					$term = $terms[0];
					$items[] = array(
						'@type'    => 'ListItem',
						'position' => $pos++,
						'name'     => $term->name,
						'item'     => get_term_link( $term ),
					);
				}

				$items[] = array(
					'@type'    => 'ListItem',
					'position' => $pos++,
					'name'     => $product->get_name(),
					'item'     => get_permalink( $product->get_id() ),
				);
			}
		}

		uniform_lk_print_json_ld(
			array(
				'@context'        => 'https://schema.org',
				'@type'           => 'BreadcrumbList',
				'itemListElement' => $items,
			)
		);
	},
	7
);

/**
 * BlogPosting schema on single posts.
 */
add_action(
	'wp_head',
	function () {
		if ( ! is_singular( 'post' ) ) {
			return;
		}

		$post_id = get_the_ID();
		if ( ! $post_id ) {
			return;
		}

		$image = get_the_post_thumbnail_url( $post_id, 'large' );
		if ( ! $image ) {
			$image = get_theme_file_uri( 'assets/generated/images/site/about-team.webp' );
		}

		uniform_lk_print_json_ld(
			array(
				'@context'         => 'https://schema.org',
				'@type'            => 'BlogPosting',
				'headline'         => get_the_title( $post_id ),
				'description'      => uniform_lk_meta_description(),
				'image'            => $image,
				'datePublished'    => get_the_date( DATE_W3C, $post_id ),
				'dateModified'     => get_the_modified_date( DATE_W3C, $post_id ),
				'author'           => array(
					'@type' => 'Organization',
					'name'  => uniform_lk_blog_author_name( (int) get_post_field( 'post_author', $post_id ) ),
				),
				'publisher'        => array(
					'@type' => 'Organization',
					'name'  => 'Uniform.lk',
					'logo'  => array(
						'@type' => 'ImageObject',
						'url'   => uniform_lk_logo_uri(),
					),
				),
				'mainEntityOfPage' => get_permalink( $post_id ),
			)
		);
	},
	8
);

/**
 * Single product: breadcrumb inside purchase panel, trust bullets, logo upload.
 */
remove_action( 'woocommerce_before_main_content', 'woocommerce_breadcrumb', 20 );
add_action( 'woocommerce_single_product_summary', 'woocommerce_breadcrumb', 1 );

add_action(
	'woocommerce_single_product_summary',
	function () {
		?>
		<ul class="ul-product-trust" aria-label="<?php esc_attr_e( 'Purchase benefits', 'uniform-lk' ); ?>">
			<li><?php esc_html_e( 'Free islandwide delivery', 'uniform-lk' ); ?></li>
			<li>
				<?php
				printf(
					/* translators: %d: minimum quantity for team-rate pricing */
					esc_html__( 'Best price from %d+ pieces', 'uniform-lk' ),
					UNIFORM_LK_BULK_MIN_QTY
				);
				?>
			</li>
			<li><?php esc_html_e( 'Made in Sri Lanka', 'uniform-lk' ); ?></li>
			<li><?php esc_html_e( 'Custom embroidery', 'uniform-lk' ); ?></li>
		</ul>
		<?php
	},
	35
);

/**
 * Allowed MIME types for customer logo uploads.
 *
 * @return array<string, string>
 */
function uniform_lk_logo_allowed_mimes(): array {
	return array(
		'png'  => 'image/png',
		'jpg'  => 'image/jpeg',
		'jpeg' => 'image/jpeg',
		'pdf'  => 'application/pdf',
	);
}

/**
 * Max logo upload size in bytes (5 MB).
 */
function uniform_lk_logo_max_bytes(): int {
	return 5 * 1024 * 1024;
}

/**
 * Handle a logo file upload; returns attachment data or WP_Error.
 *
 * @param string      $file_key $_FILES key.
 * @param string|null $sub_key  Optional nested key for multi-file inputs.
 * @return array<string, string>|WP_Error
 */
function uniform_lk_handle_logo_upload( string $file_key, ?string $sub_key = null ) {
	if ( empty( $_FILES[ $file_key ] ) || ! is_array( $_FILES[ $file_key ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
		return new WP_Error( 'no_file', __( 'No file uploaded.', 'uniform-lk' ) );
	}

	$files = $_FILES[ $file_key ]; // phpcs:ignore WordPress.Security.NonceVerification.Missing

	if ( null !== $sub_key ) {
		if ( empty( $files['name'][ $sub_key ] ) ) {
			return new WP_Error( 'no_file', __( 'No file uploaded.', 'uniform-lk' ) );
		}

		$file = array(
			'name'     => $files['name'][ $sub_key ],
			'type'     => $files['type'][ $sub_key ],
			'tmp_name' => $files['tmp_name'][ $sub_key ],
			'error'    => $files['error'][ $sub_key ],
			'size'     => $files['size'][ $sub_key ],
		);
	} else {
		$file = $files;
	}

	if ( UPLOAD_ERR_NO_FILE === (int) $file['error'] ) {
		return new WP_Error( 'no_file', __( 'No file uploaded.', 'uniform-lk' ) );
	}

	if ( UPLOAD_ERR_OK !== (int) $file['error'] ) {
		return new WP_Error( 'upload_error', __( 'File upload failed.', 'uniform-lk' ) );
	}

	if ( (int) $file['size'] > uniform_lk_logo_max_bytes() ) {
		return new WP_Error( 'file_too_large', __( 'Logo must be 5 MB or smaller.', 'uniform-lk' ) );
	}

	$check = wp_check_filetype_and_ext( $file['tmp_name'], $file['name'], uniform_lk_logo_allowed_mimes() );
	if ( empty( $check['type'] ) || ! in_array( $check['type'], uniform_lk_logo_allowed_mimes(), true ) ) {
		return new WP_Error( 'invalid_type', __( 'Logo must be PNG, JPG, or PDF.', 'uniform-lk' ) );
	}

	add_filter(
		'upload_dir',
		function ( $dirs ) {
			$subdir = '/customer-logos';
			$dirs['subdir'] = $subdir;
			$dirs['path']   = $dirs['basedir'] . $subdir;
			$dirs['url']    = $dirs['baseurl'] . $subdir;
			return $dirs;
		}
	);

	require_once ABSPATH . 'wp-admin/includes/file.php';
	$upload = wp_handle_upload( $file, array( 'test_form' => false, 'mimes' => uniform_lk_logo_allowed_mimes() ) );

	remove_all_filters( 'upload_dir' );

	if ( isset( $upload['error'] ) ) {
		return new WP_Error( 'upload_error', $upload['error'] );
	}

	return array(
		'url'  => $upload['url'],
		'file' => $upload['file'],
		'name' => sanitize_file_name( wp_basename( $upload['file'] ) ),
	);
}

/**
 * Fixed logo slots for apparel (shirts, tunics, etc.).
 *
 * @return array<string, string>
 */
function uniform_lk_apparel_logo_slots(): array {
	return array(
		'left_chest'   => __( 'Left chest', 'uniform-lk' ),
		'back'         => __( 'Back', 'uniform-lk' ),
		'left_sleeve'  => __( 'Left sleeve', 'uniform-lk' ),
		'right_sleeve' => __( 'Right sleeve', 'uniform-lk' ),
	);
}

/**
 * Whether the product supports multiple logo placements.
 *
 * @param WC_Product|null $product Product.
 */
function uniform_lk_supports_multiple_logos( ?WC_Product $product = null ): bool {
	return 'apparel' === uniform_lk_logo_product_type( $product );
}

/**
 * Normalize logo entries stored on a cart line.
 *
 * @param array<string, mixed> $cart_item Cart line.
 * @return array<int, array<string, string>>
 */
function uniform_lk_cart_item_logos( array $cart_item ): array {
	if ( ! empty( $cart_item['uniform_logos'] ) && is_array( $cart_item['uniform_logos'] ) ) {
		return $cart_item['uniform_logos'];
	}

	if ( ! empty( $cart_item['uniform_logo'] ) && is_array( $cart_item['uniform_logo'] ) ) {
		return array( $cart_item['uniform_logo'] );
	}

	return array();
}

/**
 * Build compact cart rows for uploaded designs.
 *
 * @param array<int, array<string, string>> $logos Logo entries.
 * @return array<int, array<string, string>>
 */
function uniform_lk_design_cart_rows( array $logos ): array {
	if ( empty( $logos ) ) {
		return array();
	}

	$rows          = array();
	$notes         = '';
	$placements    = array();
	$filename      = $logos[0]['filename'] ?? '';
	$single_design = true;

	foreach ( $logos as $logo ) {
		if ( ! empty( $logo['placement'] ) ) {
			$placements[] = $logo['placement'];
		}

		if ( '' === $notes && ! empty( $logo['notes'] ) ) {
			$notes = $logo['notes'];
		}

		if ( ( $logo['filename'] ?? '' ) !== $filename ) {
			$single_design = false;
		}
	}

	if ( $single_design && count( $logos ) > 1 ) {
		$rows[] = array(
			'key'   => __( 'Design', 'uniform-lk' ),
			'value' => esc_html( $filename ),
		);
		$rows[] = array(
			'key'   => __( 'Placements', 'uniform-lk' ),
			'value' => esc_html( implode( ', ', $placements ) ),
		);
	} else {
		foreach ( $logos as $logo ) {
			$rows[] = array(
				'key'   => $logo['placement'] ?? __( 'Design', 'uniform-lk' ),
				'value' => esc_html(
					sprintf(
						/* translators: 1: filename, 2: placement */
						__( '%1$s · %2$s', 'uniform-lk' ),
						$logo['filename'] ?? '',
						$logo['placement'] ?? ''
					)
				),
			);
		}
	}

	if ( '' !== $notes ) {
		$rows[] = array(
			'key'   => __( 'Design notes', 'uniform-lk' ),
			'value' => esc_html( $notes ),
		);
	}

	return $rows;
}

/**
 * Logo placement options for apparel (shirts, tunics, etc.).
 *
 * @return array<string, string>
 */
function uniform_lk_apparel_logo_placements(): array {
	return array(
		'left_chest'  => __( 'Left chest', 'uniform-lk' ),
		'right_chest' => __( 'Right chest', 'uniform-lk' ),
		'sleeve'      => __( 'Sleeve', 'uniform-lk' ),
		'back'        => __( 'Back', 'uniform-lk' ),
	);
}

/**
 * Logo placement options for towels, caps, ties, scarves and similar accessories.
 *
 * @return array<string, string>
 */
function uniform_lk_towel_logo_placements(): array {
	return array(
		'corner_embroidery' => __( 'Corner embroidery', 'uniform-lk' ),
		'border_band'       => __( 'Border / band embroidery', 'uniform-lk' ),
		'centre_monogram'   => __( 'Centre monogram', 'uniform-lk' ),
		'end_strip'         => __( 'End strip branding', 'uniform-lk' ),
	);
}

/**
 * Product categories that use towel-style logo placements (single-select).
 *
 * @return string[]
 */
function uniform_lk_towel_like_category_slugs(): array {
	return array(
		'spa-towels',
		'chef-caps-bandanas',
		'hotel-accessories',
	);
}

/**
 * Whether the product uses towel-style logo placements (towels, caps, ties, scarves).
 *
 * @param WC_Product|null $product Product.
 */
function uniform_lk_is_towel_product( ?WC_Product $product = null ): bool {
	$product = $product ?? wc_get_product();
	if ( ! $product ) {
		return false;
	}

	return has_term( uniform_lk_towel_like_category_slugs(), 'product_cat', $product->get_id() );
}

/**
 * Product category slugs that use trouser logo placements.
 *
 * @return string[]
 */
function uniform_lk_trouser_category_slugs(): array {
	return array(
		'corporate-trousers',
		'chef-trousers',
		'housekeeping-waiter-trousers',
		'nurse-ward-trousers',
		'spa-trousers',
		'work-trousers',
		'security-trousers',
		'school-trousers-skirts',
	);
}

/**
 * Logo placement options for trousers and skirts.
 *
 * @return array<string, string>
 */
function uniform_lk_trouser_logo_placements(): array {
	return array(
		'hip_pocket'    => __( 'Hip pocket', 'uniform-lk' ),
		'back_pocket'   => __( 'Back pocket', 'uniform-lk' ),
		'side_stripe'   => __( 'Side stripe', 'uniform-lk' ),
		'waistband'     => __( 'Waistband label', 'uniform-lk' ),
		'thigh_patch'   => __( 'Thigh patch', 'uniform-lk' ),
	);
}

/**
 * Whether the product belongs to a trousers subcategory.
 *
 * @param WC_Product|null $product Product.
 */
function uniform_lk_is_trouser_product( ?WC_Product $product = null ): bool {
	$product = $product ?? wc_get_product();
	if ( ! $product ) {
		return false;
	}

	return has_term( uniform_lk_trouser_category_slugs(), 'product_cat', $product->get_id() );
}

/**
 * Logo product type slug for UI and defaults.
 *
 * @param WC_Product|null $product Product.
 */
function uniform_lk_logo_product_type( ?WC_Product $product = null ): string {
	if ( uniform_lk_is_towel_product( $product ) ) {
		return 'towel';
	}

	if ( uniform_lk_is_trouser_product( $product ) ) {
		return 'trouser';
	}

	return 'apparel';
}

/**
 * Default logo placement key for a product type.
 *
 * @param WC_Product|null $product Product.
 */
function uniform_lk_logo_default_placement( ?WC_Product $product = null ): string {
	$defaults = array(
		'towel'   => 'corner_embroidery',
		'trouser' => 'hip_pocket',
		'apparel' => 'left_chest',
	);

	$type = uniform_lk_logo_product_type( $product );

	return $defaults[ $type ] ?? 'left_chest';
}

/**
 * Helper text under the placement selector.
 *
 * @param WC_Product|null $product Product.
 */
function uniform_lk_logo_placement_hint( ?WC_Product $product = null ): string {
	switch ( uniform_lk_logo_product_type( $product ) ) {
		case 'towel':
			return __( 'Upload your artwork and choose where the branding should be applied.', 'uniform-lk' );
		case 'trouser':
			return __( 'Upload your artwork and choose where the branding should go.', 'uniform-lk' );
		default:
			return __( 'Upload your artwork and choose where it should be applied.', 'uniform-lk' );
	}
}

/**
 * Render placement pills for the design upload form.
 *
 * @param WC_Product|null $product Product.
 * @param bool            $multi   Whether multiple placements are allowed.
 */
function uniform_lk_render_design_placement_pills( ?WC_Product $product = null, bool $multi = false ): void {
	$product = $product ?? wc_get_product();

	if ( $multi ) {
		foreach ( uniform_lk_apparel_logo_slots() as $slot_key => $slot_label ) {
			?>
			<label class="ul-logo-placement-card">
				<input type="checkbox" class="ul-logo-placement-card__input" name="uniform_logo_slot[<?php echo esc_attr( $slot_key ); ?>]" value="1">
				<span class="ul-logo-placement-card__inner">
					<span class="ul-logo-placement-card__check" aria-hidden="true"></span>
					<span class="ul-logo-placement-card__title"><?php echo esc_html( $slot_label ); ?></span>
				</span>
			</label>
			<?php
		}

		return;
	}

	$placements = uniform_lk_logo_placements_for_product( $product );
	$default    = uniform_lk_logo_default_placement( $product );

	foreach ( $placements as $value => $label ) {
		?>
		<label class="ul-logo-placement-card">
			<input
				type="radio"
				class="ul-logo-placement-card__input"
				name="uniform_logo_placement"
				value="<?php echo esc_attr( $value ); ?>"
				<?php checked( $value, $default ); ?>
			>
			<span class="ul-logo-placement-card__inner">
				<span class="ul-logo-placement-card__check" aria-hidden="true"></span>
				<span class="ul-logo-placement-card__title"><?php echo esc_html( $label ); ?></span>
			</span>
		</label>
		<?php
	}
}

/**
 * Render compact design upload fields for the add-to-cart form.
 *
 * @param WC_Product|null $product Product.
 */
function uniform_lk_render_logo_upload_fields( ?WC_Product $product = null ): void {
	$product = $product ?? wc_get_product();
	$type    = uniform_lk_logo_product_type( $product );
	$multi   = uniform_lk_supports_multiple_logos( $product );
	?>
	<div class="ul-logo-upload" id="ul-logo-upload" data-product-type="<?php echo esc_attr( $type ); ?>" data-multi-logo="<?php echo $multi ? '1' : '0'; ?>">
		<div class="ul-logo-upload__header">
			<div class="ul-logo-upload__heading">
				<span class="ul-logo-upload__title"><?php esc_html_e( 'Add custom design / Company Logo', 'uniform-lk' ); ?></span>
				<span class="ul-logo-upload__summary"><?php echo esc_html( uniform_lk_logo_placement_hint( $product ) ); ?></span>
			</div>
			<span class="ul-logo-upload__tag"><?php esc_html_e( 'Optional', 'uniform-lk' ); ?></span>
		</div>

		<div class="ul-logo-upload__panel" id="ul-logo-fields">
			<div class="ul-logo-upload__field">
				<div class="ul-variation-label">
					<span class="ul-variation-label__name"><?php esc_html_e( 'Design file', 'uniform-lk' ); ?></span>
				</div>
				<div class="ul-logo-upload__file-row">
					<input type="file" name="uniform_design_file" id="uniform_design_file" class="ul-logo-upload__file-input" accept=".png,.jpg,.jpeg,.pdf" hidden>
					<button type="button" class="ul-btn ul-btn--secondary ul-logo-upload__browse" id="uniform_design_browse">
						<?php esc_html_e( 'Upload design', 'uniform-lk' ); ?>
					</button>
					<span class="ul-logo-upload__filename" id="uniform_design_filename"><?php esc_html_e( 'No file chosen', 'uniform-lk' ); ?></span>
				</div>
				<p class="ul-logo-upload__file-hint"><?php esc_html_e( 'PNG, JPG or PDF · max 5 MB', 'uniform-lk' ); ?></p>
			</div>

			<div class="ul-logo-upload__field">
				<div class="ul-variation-label">
					<span class="ul-variation-label__name" id="uniform_logo_placement_label"><?php esc_html_e( 'Placement', 'uniform-lk' ); ?></span>
				</div>
				<div class="ul-logo-placement-grid" role="<?php echo $multi ? 'group' : 'radiogroup'; ?>" aria-labelledby="uniform_logo_placement_label">
					<?php uniform_lk_render_design_placement_pills( $product, $multi ); ?>
				</div>
			</div>

			<div class="ul-logo-upload__field">
				<div class="ul-variation-label">
					<label class="ul-variation-label__name" for="uniform_logo_notes"><?php esc_html_e( 'Notes', 'uniform-lk' ); ?></label>
				</div>
				<input
					type="text"
					name="uniform_logo_notes"
					id="uniform_logo_notes"
					class="ul-logo-upload__notes"
					placeholder="<?php esc_attr_e( 'Thread colour, size, special instructions…', 'uniform-lk' ); ?>"
				>
			</div>
		</div>
	</div>
	<?php
}

/**
 * Logo placement choices for the current (or given) product.
 *
 * @param WC_Product|null $product Product.
 * @return array<string, string>
 */
function uniform_lk_logo_placements_for_product( ?WC_Product $product = null ): array {
	if ( uniform_lk_is_towel_product( $product ) ) {
		return uniform_lk_towel_logo_placements();
	}

	if ( uniform_lk_is_trouser_product( $product ) ) {
		return uniform_lk_trouser_logo_placements();
	}

	return uniform_lk_apparel_logo_placements();
}

/**
 * Company logo upload fields on single product add-to-cart form.
 */
add_action(
	'woocommerce_before_add_to_cart_button',
	function () {
		uniform_lk_render_logo_upload_fields();
	},
	10
);

/**
 * Display logo info in cart and checkout.
 *
 * @param array<int, array<string, string>> $item_data Item data rows.
 * @param array<string, mixed>            $cart_item Cart item.
 * @return array<int, array<string, string>>
 */
add_filter(
	'woocommerce_get_item_data',
	function ( $item_data, $cart_item ) {
		$logos = uniform_lk_cart_item_logos( $cart_item );

		if ( empty( $logos ) ) {
			return $item_data;
		}

		return array_merge( $item_data, uniform_lk_design_cart_rows( $logos ) );
	},
	10,
	2
);

/**
 * Persist logo data on order line items.
 *
 * @param WC_Order_Item_Product $item          Order item.
 * @param string                $cart_item_key Cart item key.
 * @param array<string, mixed>  $values        Cart values.
 * @param WC_Order              $order         Order.
 */
add_action(
	'woocommerce_checkout_create_order_line_item',
	function ( $item, $cart_item_key, $values, $order ) {
		unset( $cart_item_key, $order );

		$logos = uniform_lk_cart_item_logos( $values );

		if ( empty( $logos ) ) {
			return;
		}

		$item->add_meta_data( '_uniform_logos', wp_json_encode( $logos ), true );

		$display_parts = array();

		foreach ( $logos as $index => $logo ) {
			$position = $index + 1;
			$item->add_meta_data( '_uniform_logo_' . $position . '_url', esc_url_raw( $logo['url'] ?? '' ), true );
			$item->add_meta_data( '_uniform_logo_' . $position . '_file', sanitize_text_field( $logo['file'] ?? '' ), true );
			$item->add_meta_data( '_uniform_logo_' . $position . '_filename', sanitize_text_field( $logo['filename'] ?? '' ), true );
			$item->add_meta_data( '_uniform_logo_' . $position . '_placement', sanitize_text_field( $logo['placement'] ?? '' ), true );

			if ( ! empty( $logo['notes'] ) ) {
				$item->add_meta_data( '_uniform_logo_' . $position . '_notes', sanitize_text_field( $logo['notes'] ), true );
			}

			$display_parts[] = sprintf(
				/* translators: 1: filename, 2: placement */
				__( 'Design: %1$s · %2$s', 'uniform-lk' ),
				$logo['filename'] ?? '',
				$logo['placement'] ?? ''
			);
		}

		// Backward compatibility for single-logo orders.
		if ( 1 === count( $logos ) ) {
			$logo = $logos[0];
			$item->add_meta_data( '_uniform_logo_url', esc_url_raw( $logo['url'] ?? '' ), true );
			$item->add_meta_data( '_uniform_logo_file', sanitize_text_field( $logo['file'] ?? '' ), true );
			$item->add_meta_data( '_uniform_logo_filename', sanitize_text_field( $logo['filename'] ?? '' ), true );
			$item->add_meta_data( '_uniform_logo_placement', sanitize_text_field( $logo['placement'] ?? '' ), true );

			if ( ! empty( $logo['notes'] ) ) {
				$item->add_meta_data( '_uniform_logo_notes', sanitize_text_field( $logo['notes'] ), true );
			}
		}

		$item->add_meta_data( __( 'Customization', 'uniform-lk' ), implode( ' | ', $display_parts ), true );
	},
	10,
	4
);

/**
 * Decode logo customization payload from order item meta.
 *
 * @param WC_Order_Item_Product $item Order item.
 * @return array<int, array<string, string>>
 */
function uniform_lk_order_item_logos( WC_Order_Item_Product $item ): array {
	$meta = $item->get_meta( '_uniform_logos', true );

	if ( is_string( $meta ) && '' !== $meta ) {
		$decoded = json_decode( $meta, true );
		if ( is_array( $decoded ) ) {
			return array_values(
				array_filter(
					$decoded,
					static function ( $logo ): bool {
						return is_array( $logo ) && ! empty( $logo['filename'] );
					}
				)
			);
		}
	}

	// Backward compatibility for older single-logo orders.
	$legacy_filename  = (string) $item->get_meta( '_uniform_logo_filename', true );
	$legacy_url       = (string) $item->get_meta( '_uniform_logo_url', true );
	$legacy_placement = (string) $item->get_meta( '_uniform_logo_placement', true );
	$legacy_notes     = (string) $item->get_meta( '_uniform_logo_notes', true );

	if ( '' === $legacy_filename && '' === $legacy_url ) {
		return array();
	}

	return array(
		array(
			'filename'  => $legacy_filename,
			'url'       => $legacy_url,
			'placement' => $legacy_placement,
			'notes'     => $legacy_notes,
		),
	);
}

/**
 * Admin order line item: render customization summary card.
 *
 * @param int                   $item_id Order item ID.
 * @param WC_Order_Item_Product $item    Order item.
 * @param WC_Product|false      $product Product object.
 */
add_action(
	'woocommerce_after_order_itemmeta',
	function ( int $item_id, $item, $product ): void {
		unset( $item_id, $product );

		if ( ! is_admin() || ! $item instanceof WC_Order_Item_Product ) {
			return;
		}

		$logos = uniform_lk_order_item_logos( $item );
		if ( empty( $logos ) ) {
			return;
		}
		?>
		<div class="ul-order-customization" style="margin-top:8px;padding:10px;border:1px solid #dcdcde;border-radius:6px;background:#fff;">
			<strong style="display:block;margin-bottom:6px;"><?php esc_html_e( 'Customization details', 'uniform-lk' ); ?></strong>
			<?php foreach ( $logos as $index => $logo ) : ?>
				<div style="margin-top:<?php echo 0 === $index ? '0' : '8px'; ?>;">
					<?php if ( ! empty( $logo['filename'] ) ) : ?>
						<div><strong><?php esc_html_e( 'Design file:', 'uniform-lk' ); ?></strong> <?php echo esc_html( $logo['filename'] ); ?></div>
					<?php endif; ?>
					<?php if ( ! empty( $logo['placement'] ) ) : ?>
						<div><strong><?php esc_html_e( 'Placement:', 'uniform-lk' ); ?></strong> <?php echo esc_html( $logo['placement'] ); ?></div>
					<?php endif; ?>
					<?php if ( ! empty( $logo['notes'] ) ) : ?>
						<div><strong><?php esc_html_e( 'Notes:', 'uniform-lk' ); ?></strong> <?php echo esc_html( $logo['notes'] ); ?></div>
					<?php endif; ?>
					<?php if ( ! empty( $logo['url'] ) ) : ?>
						<div>
							<strong><?php esc_html_e( 'File URL:', 'uniform-lk' ); ?></strong>
							<a href="<?php echo esc_url( $logo['url'] ); ?>" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Open file', 'uniform-lk' ); ?></a>
						</div>
					<?php endif; ?>
				</div>
			<?php endforeach; ?>
		</div>
		<?php
	},
	20,
	3
);

/**
 * Register quote_request custom post type.
 */
add_action(
	'init',
	function () {
		register_post_type(
			'quote_request',
			array(
				'labels'              => array(
					'name'          => __( 'Quote Requests', 'uniform-lk' ),
					'singular_name' => __( 'Quote Request', 'uniform-lk' ),
					'menu_name'     => __( 'Quote Requests', 'uniform-lk' ),
				),
				'public'              => false,
				'show_ui'             => true,
				'show_in_menu'        => true,
				'menu_icon'           => 'dashicons-clipboard',
				'capability_type'     => 'post',
				'map_meta_cap'        => true,
				'supports'            => array( 'title' ),
				'has_archive'         => false,
				'exclude_from_search' => true,
			)
		);
	}
);

/**
 * Admin columns for quote requests.
 *
 * @param array<string, string> $columns Columns.
 * @return array<string, string>
 */
add_filter(
	'manage_quote_request_posts_columns',
	function ( $columns ) {
		$new = array();
		foreach ( $columns as $key => $label ) {
			$new[ $key ] = $label;
			if ( 'title' === $key ) {
				$new['company']  = __( 'Company', 'uniform-lk' );
				$new['phone']    = __( 'Phone', 'uniform-lk' );
				$new['quantity'] = __( 'Quantity', 'uniform-lk' );
			}
		}
		return $new;
	}
);

/**
 * Render quote request admin column values.
 *
 * @param string $column  Column key.
 * @param int    $post_id Post ID.
 */
add_action(
	'manage_quote_request_posts_custom_column',
	function ( $column, $post_id ) {
		switch ( $column ) {
			case 'company':
				echo esc_html( get_post_meta( $post_id, '_quote_company', true ) ?: '—' );
				break;
			case 'phone':
				echo esc_html( get_post_meta( $post_id, '_quote_phone', true ) ?: '—' );
				break;
			case 'quantity':
				echo esc_html( get_post_meta( $post_id, '_quote_quantity', true ) ?: '—' );
				break;
		}
	},
	10,
	2
);

/**
 * Bulk quote form shortcode.
 *
 * @return string
 */
function uniform_lk_bulk_quote_form_html(): string {
	$categories = array(
		'corporate'     => __( 'Corporate', 'uniform-lk' ),
		'hotel'         => __( 'Hotel & Hospitality', 'uniform-lk' ),
		'hospital'      => __( 'Hospital & Healthcare', 'uniform-lk' ),
		'spa'           => __( 'Spa & Salon', 'uniform-lk' ),
		'industrial'    => __( 'Industrial', 'uniform-lk' ),
		'security'      => __( 'Security', 'uniform-lk' ),
		'school'        => __( 'School', 'uniform-lk' ),
		'tshirts'       => __( 'T-Shirts & Polos', 'uniform-lk' ),
		'mixed'         => __( 'Mixed / Other', 'uniform-lk' ),
	);

	$quantities = array(
		'20-49'   => __( '20–49', 'uniform-lk' ),
		'50-199'  => __( '50–199', 'uniform-lk' ),
		'200-499' => __( '200–499', 'uniform-lk' ),
		'500+' => __( '500+', 'uniform-lk' ),
	);

	$success = isset( $_GET['quote'] ) && 'sent' === sanitize_key( wp_unslash( $_GET['quote'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended

	ob_start();
	?>
	<div class="ul-quote-form-wrap" id="quote-form">
		<?php if ( $success ) : ?>
			<div class="ul-quote-success" role="status">
				<?php esc_html_e( 'Thank you — our team will contact you within one working day.', 'uniform-lk' ); ?>
			</div>
		<?php endif; ?>

		<form class="ul-quote-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" enctype="multipart/form-data">
			<input type="hidden" name="action" value="uniform_bulk_quote">
			<?php wp_nonce_field( 'uniform_bulk_quote', 'uniform_quote_nonce' ); ?>
			<p class="ul-quote-form__honeypot" aria-hidden="true">
				<label for="uniform_quote_website"><?php esc_html_e( 'Website', 'uniform-lk' ); ?></label>
				<input type="text" name="uniform_quote_website" id="uniform_quote_website" tabindex="-1" autocomplete="off">
			</p>

			<div class="ul-quote-form__grid">
				<p class="ul-quote-form__field">
					<label for="uniform_quote_name"><?php esc_html_e( 'Name', 'uniform-lk' ); ?> <span class="required">*</span></label>
					<input type="text" name="uniform_quote_name" id="uniform_quote_name" required>
				</p>
				<p class="ul-quote-form__field">
					<label for="uniform_quote_company"><?php esc_html_e( 'Company', 'uniform-lk' ); ?></label>
					<input type="text" name="uniform_quote_company" id="uniform_quote_company">
				</p>
				<p class="ul-quote-form__field">
					<label for="uniform_quote_email"><?php esc_html_e( 'Email', 'uniform-lk' ); ?> <span class="required">*</span></label>
					<input type="email" name="uniform_quote_email" id="uniform_quote_email" required>
				</p>
				<p class="ul-quote-form__field">
					<label for="uniform_quote_phone"><?php esc_html_e( 'Phone', 'uniform-lk' ); ?> <span class="required">*</span></label>
					<input type="tel" name="uniform_quote_phone" id="uniform_quote_phone" required>
				</p>
				<p class="ul-quote-form__field">
					<label for="uniform_quote_category"><?php esc_html_e( 'Uniform category', 'uniform-lk' ); ?></label>
					<select name="uniform_quote_category" id="uniform_quote_category">
						<?php foreach ( $categories as $value => $label ) : ?>
							<option value="<?php echo esc_attr( $value ); ?>"><?php echo esc_html( $label ); ?></option>
						<?php endforeach; ?>
					</select>
				</p>
				<p class="ul-quote-form__field">
					<label for="uniform_quote_quantity"><?php esc_html_e( 'Estimated quantity', 'uniform-lk' ); ?></label>
					<select name="uniform_quote_quantity" id="uniform_quote_quantity">
						<?php foreach ( $quantities as $value => $label ) : ?>
							<option value="<?php echo esc_attr( trim( $value ) ); ?>"><?php echo esc_html( $label ); ?></option>
						<?php endforeach; ?>
					</select>
				</p>
				<p class="ul-quote-form__field ul-quote-form__field--full">
					<label for="uniform_quote_artwork"><?php esc_html_e( 'Logo / artwork (optional)', 'uniform-lk' ); ?></label>
					<input type="file" name="uniform_quote_artwork" id="uniform_quote_artwork" accept=".png,.jpg,.jpeg,.pdf">
					<span class="ul-quote-form__hint"><?php esc_html_e( 'PNG, JPG or PDF — max 5 MB', 'uniform-lk' ); ?></span>
				</p>
				<p class="ul-quote-form__field ul-quote-form__field--full">
					<label for="uniform_quote_message"><?php esc_html_e( 'Message', 'uniform-lk' ); ?></label>
					<textarea name="uniform_quote_message" id="uniform_quote_message" rows="5"></textarea>
				</p>
			</div>

			<button type="submit" class="ul-btn ul-btn--primary ul-quote-form__submit"><?php esc_html_e( 'Submit quote request', 'uniform-lk' ); ?></button>
		</form>
	</div>
	<?php
	return (string) ob_get_clean();
}

add_shortcode( 'uniform_bulk_quote_form', 'uniform_lk_bulk_quote_form_html' );

/**
 * Process bulk quote form submission.
 */
function uniform_lk_process_bulk_quote(): void {
	if ( ! isset( $_POST['uniform_quote_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['uniform_quote_nonce'] ) ), 'uniform_bulk_quote' ) ) {
		wp_safe_redirect( wp_get_referer() ?: home_url( '/bulk-orders/' ) );
		exit;
	}

	$redirect = wp_get_referer() ?: home_url( '/bulk-orders/' );

	if ( ! empty( $_POST['uniform_quote_website'] ) ) { // Honeypot.
		wp_safe_redirect( add_query_arg( 'quote', 'sent', $redirect ) );
		exit;
	}

	$name     = isset( $_POST['uniform_quote_name'] ) ? sanitize_text_field( wp_unslash( $_POST['uniform_quote_name'] ) ) : '';
	$company  = isset( $_POST['uniform_quote_company'] ) ? sanitize_text_field( wp_unslash( $_POST['uniform_quote_company'] ) ) : '';
	$email    = isset( $_POST['uniform_quote_email'] ) ? sanitize_email( wp_unslash( $_POST['uniform_quote_email'] ) ) : '';
	$phone    = isset( $_POST['uniform_quote_phone'] ) ? sanitize_text_field( wp_unslash( $_POST['uniform_quote_phone'] ) ) : '';
	$category = isset( $_POST['uniform_quote_category'] ) ? sanitize_key( wp_unslash( $_POST['uniform_quote_category'] ) ) : '';
	$quantity = isset( $_POST['uniform_quote_quantity'] ) ? sanitize_text_field( wp_unslash( $_POST['uniform_quote_quantity'] ) ) : '';
	$message  = isset( $_POST['uniform_quote_message'] ) ? sanitize_textarea_field( wp_unslash( $_POST['uniform_quote_message'] ) ) : '';

	if ( '' === $name || '' === $email || '' === $phone || ! is_email( $email ) ) {
		wp_safe_redirect( add_query_arg( 'quote', 'error', $redirect ) );
		exit;
	}

	$post_id = wp_insert_post(
		array(
			'post_type'   => 'quote_request',
			'post_status' => 'publish',
			'post_title'  => sprintf(
				/* translators: 1: name, 2: company */
				__( 'Quote from %1$s (%2$s)', 'uniform-lk' ),
				$name,
				$company ?: __( 'Individual', 'uniform-lk' )
			),
		),
		true
	);

	if ( is_wp_error( $post_id ) ) {
		wp_safe_redirect( add_query_arg( 'quote', 'error', $redirect ) );
		exit;
	}

	update_post_meta( $post_id, '_quote_name', $name );
	update_post_meta( $post_id, '_quote_company', $company );
	update_post_meta( $post_id, '_quote_email', $email );
	update_post_meta( $post_id, '_quote_phone', $phone );
	update_post_meta( $post_id, '_quote_category', $category );
	update_post_meta( $post_id, '_quote_quantity', $quantity );
	update_post_meta( $post_id, '_quote_message', $message );

	if ( ! empty( $_FILES['uniform_quote_artwork']['name'] ) ) {
		$upload = uniform_lk_handle_logo_upload( 'uniform_quote_artwork' );
		if ( ! is_wp_error( $upload ) ) {
			update_post_meta( $post_id, '_quote_artwork_url', esc_url_raw( $upload['url'] ) );
			update_post_meta( $post_id, '_quote_artwork_file', sanitize_text_field( $upload['file'] ) );
			update_post_meta( $post_id, '_quote_artwork_name', sanitize_text_field( $upload['name'] ) );
		}
	}

	wp_safe_redirect( add_query_arg( 'quote', 'sent', $redirect ) );
	exit;
}

add_action( 'admin_post_nopriv_uniform_bulk_quote', 'uniform_lk_process_bulk_quote' );
add_action( 'admin_post_uniform_bulk_quote', 'uniform_lk_process_bulk_quote' );

/**
 * Resolve uploaded design file from POST.
 *
 * @return array<string, string>|WP_Error
 */
function uniform_lk_design_upload_from_post() {
	$upload = uniform_lk_handle_logo_upload( 'uniform_design_file' );

	if ( ! is_wp_error( $upload ) ) {
		return $upload;
	}

	if ( 'no_file' !== $upload->get_error_code() ) {
		return $upload;
	}

	return uniform_lk_handle_logo_upload( 'uniform_logo_file' );
}

/**
 * Build logo cart item payload from POST (upload once per request).
 *
 * @return array<string, mixed>
 */
function uniform_lk_logo_cart_item_data_from_post(): array {
	static $cached  = null;
	static $loaded = false;

	if ( $loaded ) {
		return is_array( $cached ) ? $cached : array();
	}

	$loaded = true;
	$cached = array();

	$product_id = absint( $_POST['product_id'] ?? $_POST['add-to-cart'] ?? 0 ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
	$product    = $product_id ? wc_get_product( $product_id ) : wc_get_product();
	$notes      = isset( $_POST['uniform_logo_notes'] ) ? sanitize_text_field( wp_unslash( $_POST['uniform_logo_notes'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing

	$upload = uniform_lk_design_upload_from_post();
	if ( is_wp_error( $upload ) ) {
		if ( 'no_file' === $upload->get_error_code() ) {
			return $cached;
		}

		wc_add_notice( $upload->get_error_message(), 'error' );
		return $cached;
	}

	if ( uniform_lk_supports_multiple_logos( $product ) ) {
		$slots_enabled = isset( $_POST['uniform_logo_slot'] ) && is_array( $_POST['uniform_logo_slot'] ) // phpcs:ignore WordPress.Security.NonceVerification.Missing
			? wp_unslash( $_POST['uniform_logo_slot'] ) // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
			: array();
		$logos         = array();

		foreach ( uniform_lk_apparel_logo_slots() as $slot_key => $slot_label ) {
			if ( empty( $slots_enabled[ $slot_key ] ) ) {
				continue;
			}

			$logos[] = array(
				'slot'      => $slot_key,
				'url'       => $upload['url'],
				'file'      => $upload['file'],
				'filename'  => $upload['name'],
				'placement' => $slot_label,
				'notes'     => $notes,
			);
		}

		if ( empty( $logos ) ) {
			wc_add_notice( __( 'Please select at least one placement for your design.', 'uniform-lk' ), 'error' );
			return $cached;
		}

		$cached = array(
			'uniform_logos' => $logos,
		);

		return $cached;
	}

	$placements    = uniform_lk_logo_placements_for_product( $product );
	$default       = uniform_lk_logo_default_placement( $product );
	$placement_key = isset( $_POST['uniform_logo_placement'] ) ? sanitize_key( wp_unslash( $_POST['uniform_logo_placement'] ) ) : $default; // phpcs:ignore WordPress.Security.NonceVerification.Missing
	$placement     = $placements[ $placement_key ] ?? $placements[ $default ];

	$cached = array(
		'uniform_logos' => array(
			array(
				'slot'      => $placement_key,
				'url'       => $upload['url'],
				'file'      => $upload['file'],
				'filename'  => $upload['name'],
				'placement' => $placement,
				'notes'     => $notes,
			),
		),
	);

	return $cached;
}

/**
 * Replace default logo cart filter body with shared upload helper.
 */
add_filter(
	'woocommerce_add_cart_item_data',
	function ( $cart_item_data, $product_id ) {
		unset( $product_id );

		$logo_data = uniform_lk_logo_cart_item_data_from_post();
		if ( empty( $logo_data['uniform_logos'] ) ) {
			return $cart_item_data;
		}

		$cart_item_data['uniform_logos'] = $logo_data['uniform_logos'];
		$cart_item_data['unique_key']   = md5( microtime() . wp_rand() ); // phpcs:ignore WordPress.WP.AlternativeFunctions.rand_wp_rand

		return $cart_item_data;
	},
	10,
	2
);

/**
 * Build variation map and ordered size list for size-run UI.
 *
 * @param WC_Product_Variable $product Variable product.
 * @return array{map: array<string, array<string, mixed>>, sizes: array<int, string>, size_labels: array<string, string>}
 */
function uniform_lk_build_variation_map( WC_Product_Variable $product ): array {
	$map          = array();
	$size_labels  = array();
	$variation_attrs = $product->get_variation_attributes();
	$size_slugs   = $variation_attrs['pa_size'] ?? array();

	foreach ( $size_slugs as $slug ) {
		$term = get_term_by( 'slug', $slug, 'pa_size' );
		$size_labels[ $slug ] = $term instanceof WP_Term ? $term->name : wc_clean( $slug );
	}

	foreach ( $product->get_available_variations() as $variation ) {
		$attrs = $variation['attributes'];
		$color = $attrs['attribute_pa_color'] ?? '';
		$size  = $attrs['attribute_pa_size'] ?? '';

		if ( '' === $color || '' === $size ) {
			continue;
		}

		$key = $color . '|' . $size;

		$is_available = ! empty( $variation['variation_is_active'] ) && ! empty( $variation['is_purchasable'] );

		$map[ $key ] = array(
			'variation_id'   => (int) $variation['variation_id'],
			'price'          => (float) $variation['display_price'],
			'in_stock'       => $is_available,
			'max_qty'        => $is_available ? 9999 : 0,
			'is_purchasable' => $is_available,
		);
	}

	return array(
		'map'          => $map,
		'sizes'        => array_values( $size_slugs ),
		'size_labels'  => $size_labels,
	);
}

/**
 * Resolve per-color product image URLs for the size-run UI.
 *
 * @param WC_Product_Variable $product Variable product.
 * @return array<string, string> Color slug => image URL.
 */
function uniform_lk_build_color_images( WC_Product_Variable $product ): array {
	$stored = get_post_meta( $product->get_id(), '_uniform_lk_color_images', true );

	if ( is_string( $stored ) ) {
		$decoded = json_decode( $stored, true );
		$stored  = is_array( $decoded ) ? $decoded : array();
	}

	$images = is_array( $stored ) ? $stored : array();

	$variation_attrs = $product->get_variation_attributes();
	$color_slugs     = $variation_attrs['pa_color'] ?? array();
	$featured        = wp_get_attachment_image_url( $product->get_image_id(), 'woocommerce_single' ) ?: '';

	foreach ( $product->get_available_variations() as $variation ) {
		$color = $variation['attributes']['attribute_pa_color'] ?? '';

		if ( '' === $color || isset( $images[ $color ] ) ) {
			continue;
		}

		if ( ! empty( $variation['image']['src'] ) ) {
			$images[ $color ] = $variation['image']['src'];
		}
	}

	foreach ( $color_slugs as $color_slug ) {
		if ( empty( $images[ $color_slug ] ) && $featured ) {
			$images[ $color_slug ] = $featured;
		}
	}

	return $images;
}

/**
 * Map a color name to a display hex, neutral gray fallback for unknown names.
 *
 * @param string $name Color name (term label).
 * @return string
 */
function uniform_lk_color_hex( string $name ): string {
	$map = array(
		'white'              => '#FFFFFF',
		'sky blue'           => '#7EB6E8',
		'navy'               => '#14213D',
		'charcoal'           => '#3C4450',
		'black'              => '#111111',
		'teal'               => '#1E7B8C',
		'sage green'         => '#9CAF88',
		'burgundy'           => '#6D1F2C',
		'ceil blue'          => '#92A8D1',
		'maroon'             => '#6E1423',
		'red'                => '#D62828',
		'royal blue'         => '#2455C3',
		'fluorescent yellow' => '#DFFF00',
		'espresso brown'     => '#4E342E',
		'stone'              => '#D6CFC4',
		'black check'        => '#2B2B2B',
		'lilac'              => '#C8A2C8',
		'sand'               => '#D8C3A5',
		'surgical green'     => '#4C9085',
		'mint green'         => '#A8D5BA',
		'blush pink'         => '#F4C2C2',
		'hi-vis orange'      => '#FF6E00',
		'khaki'              => '#C3B091',
		'silver gray'        => '#C0C4CC',
	);

	$key = strtolower( trim( $name ) );

	return $map[ $key ] ?? '#9AA3AF';
}

/**
 * Custom variable product add-to-cart: color swatches + quantity-per-size grid.
 */
function uniform_lk_variable_add_to_cart(): void {
	global $product;

	if ( ! $product instanceof WC_Product_Variable ) {
		return;
	}

	$variation_map = uniform_lk_build_variation_map( $product );
	$sizes         = $variation_map['sizes'];
	$size_labels   = $variation_map['size_labels'];
	$color_options = $product->get_variation_attributes()['pa_color'] ?? array();
	$defaults      = $product->get_default_attributes();
	$default_color = $defaults['pa_color'] ?? ( $color_options[0] ?? '' );

	$color_images = uniform_lk_build_color_images( $product );

	$json_data = wp_json_encode(
		array(
			'map'          => $variation_map['map'],
			'sizes'        => $sizes,
			'size_labels'  => $size_labels,
			'color_images' => $color_images,
		)
	);
	?>
	<form class="variations_form cart ul-size-run-form" action="<?php echo esc_url( apply_filters( 'woocommerce_add_to_cart_form_action', $product->get_permalink() ) ); ?>" method="post" enctype="multipart/form-data" data-ul-variations="<?php echo esc_attr( $json_data ); ?>">
		<?php do_action( 'woocommerce_before_add_to_cart_form' ); ?>

		<input type="hidden" name="uniform_lk_size_run" value="1">
		<input type="hidden" name="product_id" value="<?php echo esc_attr( (string) $product->get_id() ); ?>">
		<input type="hidden" name="uniform_selected_color" id="uniform_selected_color" value="<?php echo esc_attr( $default_color ); ?>">
		<?php wp_nonce_field( 'uniform_lk_size_run', 'uniform_lk_size_run_nonce' ); ?>

		<?php
		$color_labels = array();
		foreach ( $color_options as $color_slug ) {
			$term = get_term_by( 'slug', $color_slug, 'pa_color' );
			$color_labels[ $color_slug ] = $term instanceof WP_Term ? $term->name : wc_clean( $color_slug );
		}
		?>
		<div class="ul-size-run-color">
			<div class="ul-variation-label">
				<span class="ul-variation-label__name"><?php esc_html_e( 'Color', 'uniform-lk' ); ?> <span class="ul-color-selected"><?php echo esc_html( $color_labels[ $default_color ] ?? '' ); ?></span></span>
			</div>
			<div class="ul-run-swatches" role="group" aria-label="<?php esc_attr_e( 'Color', 'uniform-lk' ); ?>">
				<?php foreach ( $color_options as $color_slug ) : ?>
					<?php
					$label = $color_labels[ $color_slug ];
					$hex   = uniform_lk_color_hex( $label );
					?>
					<button
						type="button"
						class="ul-run-swatch<?php echo $color_slug === $default_color ? ' is-selected' : ''; ?>"
						data-value="<?php echo esc_attr( $color_slug ); ?>"
						data-image-url="<?php echo esc_attr( $color_images[ $color_slug ] ?? '' ); ?>"
						aria-pressed="<?php echo $color_slug === $default_color ? 'true' : 'false'; ?>"
					>
						<span class="ul-run-swatch__dot" style="background-color: <?php echo esc_attr( $hex ); ?>;" aria-hidden="true"></span>
						<span class="ul-run-swatch__name"><?php echo esc_html( $label ); ?></span>
					</button>
				<?php endforeach; ?>
			</div>
			<select id="pa_color" class="ul-size-run-color-select" name="attribute_pa_color" data-attribute_name="attribute_pa_color" hidden tabindex="-1" aria-hidden="true">
				<?php foreach ( $color_options as $color_slug ) : ?>
					<option value="<?php echo esc_attr( $color_slug ); ?>" <?php selected( $default_color, $color_slug ); ?>><?php echo esc_html( $color_labels[ $color_slug ] ); ?></option>
				<?php endforeach; ?>
			</select>
		</div>

		<div class="ul-size-run" id="ul-size-run">
			<div class="ul-variation-label ul-size-run__head">
				<span class="ul-variation-label__name"><?php esc_html_e( 'Quantity per size', 'uniform-lk' ); ?></span>
				<a class="ul-size-guide" href="<?php echo esc_url( uniform_lk_size_guide_url() ); ?>" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Size guide', 'uniform-lk' ); ?></a>
			</div>

			<div class="ul-size-run-grid" role="group" aria-label="<?php esc_attr_e( 'Quantity per size', 'uniform-lk' ); ?>">
				<?php foreach ( $sizes as $size_slug ) : ?>
					<?php $label = $size_labels[ $size_slug ] ?? $size_slug; ?>
					<div class="ul-size-run-cell" data-size="<?php echo esc_attr( $size_slug ); ?>">
						<span class="ul-size-run-cell__label"><?php echo esc_html( $label ); ?></span>
						<div class="quantity ul-size-run-cell__qty">
							<input
								type="number"
								class="input-text qty text"
								name="uniform_qty[<?php echo esc_attr( $size_slug ); ?>]"
								value="0"
								min="0"
								step="1"
								size="2"
								inputmode="numeric"
								aria-label="<?php echo esc_attr( sprintf( __( 'Quantity for size %s', 'uniform-lk' ), $label ) ); ?>"
							>
						</div>
						<span class="ul-size-run-cell__oos" hidden><?php esc_html_e( 'Out of stock', 'uniform-lk' ); ?></span>
					</div>
				<?php endforeach; ?>
			</div>

			<p class="ul-size-run-total" aria-live="polite">
				<?php esc_html_e( 'Total:', 'uniform-lk' ); ?>
				<strong><span class="ul-size-run-total__count">0</span> <?php esc_html_e( 'items', 'uniform-lk' ); ?></strong>
				<span aria-hidden="true"> — </span>
				<strong class="ul-size-run-total__price">Rs 0</strong>
			</p>
		</div>

		<?php do_action( 'woocommerce_before_add_to_cart_button' ); ?>

		<div class="ul-size-run-actions">
			<button type="submit" name="uniform_lk_add_size_run" value="1" class="single_add_to_cart_button button alt ul-size-run-submit" disabled>
				<?php echo esc_html( $product->single_add_to_cart_text() ); ?>
			</button>
		</div>

		<?php do_action( 'woocommerce_after_add_to_cart_button' ); ?>
		<?php do_action( 'woocommerce_after_add_to_cart_form' ); ?>
	</form>
	<?php
}

remove_action( 'woocommerce_variable_add_to_cart', 'woocommerce_variable_add_to_cart', 30 );
add_action( 'woocommerce_variable_add_to_cart', 'uniform_lk_variable_add_to_cart', 30 );

/**
 * Process multi-size add-to-cart submission for variable products.
 */
function uniform_lk_process_size_run_add_to_cart(): void {
	if ( empty( $_POST['uniform_lk_size_run'] ) || empty( $_POST['uniform_lk_add_size_run'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
		return;
	}

	if (
		empty( $_POST['uniform_lk_size_run_nonce'] ) ||
		! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['uniform_lk_size_run_nonce'] ) ), 'uniform_lk_size_run' )
	) {
		wc_add_notice( __( 'Security check failed. Please try again.', 'uniform-lk' ), 'error' );
		return;
	}

	$product_id = absint( $_POST['product_id'] ?? 0 );
	$product    = wc_get_product( $product_id );

	if ( ! $product instanceof WC_Product_Variable ) {
		wc_add_notice( __( 'Invalid product.', 'uniform-lk' ), 'error' );
		return;
	}

	$color = sanitize_title( wp_unslash( $_POST['uniform_selected_color'] ?? '' ) );
	if ( '' === $color ) {
		wc_add_notice( __( 'Please select a color.', 'uniform-lk' ), 'error' );
		return;
	}

	$qtys = isset( $_POST['uniform_qty'] ) && is_array( $_POST['uniform_qty'] ) ? wp_unslash( $_POST['uniform_qty'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized

	$added_products = array();
	$added_total    = 0;
	$data_store     = WC_Data_Store::load( 'product' );
	$variation_map  = uniform_lk_build_variation_map( $product );
	$size_labels    = $variation_map['size_labels'];

	foreach ( $qtys as $size_slug => $qty ) {
		$qty = absint( $qty );
		if ( $qty < 1 ) {
			continue;
		}

		$size_slug = sanitize_title( (string) $size_slug );
		$key       = $color . '|' . $size_slug;
		$mapped    = $variation_map['map'][ $key ] ?? null;

		if ( ! $mapped ) {
			$label = $size_labels[ $size_slug ] ?? $size_slug;
			/* translators: %s: size label */
			wc_add_notice( sprintf( __( '%s is not available in the selected color.', 'uniform-lk' ), $label ), 'error' );
			continue;
		}

		$variation_id = (int) $mapped['variation_id'];
		$variation    = wc_get_product( $variation_id );

		if ( ! $variation instanceof WC_Product_Variation || ! $variation->is_purchasable() ) {
			$label = $size_labels[ $size_slug ] ?? $size_slug;
			/* translators: %s: size label */
			wc_add_notice( sprintf( __( '%s is not available in the selected color.', 'uniform-lk' ), $label ), 'error' );
			continue;
		}

		$attributes = array(
			'attribute_pa_color' => $color,
			'attribute_pa_size'  => $size_slug,
		);

		$cart_item_key = WC()->cart->add_to_cart( $product_id, $qty, $variation_id, $attributes );

		if ( ! $cart_item_key ) {
			$label = $size_labels[ $size_slug ] ?? $size_slug;
			/* translators: %s: size label */
			wc_add_notice( sprintf( __( 'Could not add size %s to your cart.', 'uniform-lk' ), $label ), 'error' );
			continue;
		}

		$added_total += $qty;
		if ( ! isset( $added_products[ $product_id ] ) ) {
			$added_products[ $product_id ] = 0;
		}
		$added_products[ $product_id ] += $qty;
	}

	if ( $added_total > 0 ) {
		wc_add_to_cart_message( $added_products, true );
		wp_safe_redirect( wc_get_cart_url() );
		exit;
	}

	if ( 0 === $added_total && ! wc_notice_count( 'error' ) ) {
		wc_add_notice( __( 'Please enter a quantity for at least one size.', 'uniform-lk' ), 'error' );
	}
}

add_action( 'template_redirect', 'uniform_lk_process_size_run_add_to_cart', 5 );

/**
 * Resolve a category/tag URL — direct to the product when only one exists.
 *
 * @param WP_Term $term Category or tag term.
 * @return string
 */
function uniform_lk_menu_term_url( WP_Term $term ): string {
	static $cache = array();

	if ( isset( $cache[ $term->term_id ] ) ) {
		return $cache[ $term->term_id ];
	}

	$product_ids = get_posts(
		array(
			'post_type'      => 'product',
			'post_status'    => 'publish',
			'fields'         => 'ids',
			'posts_per_page' => 2,
			'tax_query'      => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
				array(
					'taxonomy'         => $term->taxonomy,
					'field'            => 'term_id',
					'terms'            => array( $term->term_id ),
					'include_children' => false,
				),
			),
		)
	);

	if ( 1 === count( $product_ids ) ) {
		$cache[ $term->term_id ] = get_permalink( $product_ids[0] );
		return $cache[ $term->term_id ];
	}

	$link = get_term_link( $term );
	$cache[ $term->term_id ] = is_wp_error( $link ) ? home_url( '/shop/' ) : $link;

	return $cache[ $term->term_id ];
}

/**
 * Profession nav items — keep in sync with scripts/profession-tags.mjs.
 *
 * @return array<int, array{slug: string, label: string}>
 */
function uniform_lk_profession_nav_items(): array {
	return array(
		array( 'slug' => 'chef', 'label' => 'Chef' ),
		array( 'slug' => 'doctor', 'label' => 'Doctor' ),
		array( 'slug' => 'nurse', 'label' => 'Nurse' ),
		array( 'slug' => 'front-office', 'label' => 'Front office' ),
		array( 'slug' => 'security-guard', 'label' => 'Security Guard' ),
		array( 'slug' => 'therapist', 'label' => 'Therapist' ),
		array( 'slug' => 'factory-worker', 'label' => 'Factory Worker' ),
		array( 'slug' => 'teacher-student', 'label' => 'Teacher & Student' ),
		array( 'slug' => 'office-staff', 'label' => 'Office Staff' ),
		array( 'slug' => 'waiter', 'label' => 'Waiter' ),
		array( 'slug' => 'housekeeping', 'label' => 'Housekeeping' ),
		array( 'slug' => 'restaurant-cafe', 'label' => 'Restaurant & Cafe' ),
		array( 'slug' => 'bartender', 'label' => 'Bartender' ),
		array( 'slug' => 'receptionist', 'label' => 'Receptionist' ),
		array( 'slug' => 'caregiver', 'label' => 'Caregiver' ),
		array( 'slug' => 'salon-stylist', 'label' => 'Salon Stylist' ),
		array( 'slug' => 'beauty-advisor', 'label' => 'Beauty Advisor' ),
		array( 'slug' => 'construction-worker', 'label' => 'Construction Worker' ),
		array( 'slug' => 'warehouse-staff', 'label' => 'Warehouse Staff' ),
		array( 'slug' => 'mechanic', 'label' => 'Mechanic' ),
		array( 'slug' => 'electrician', 'label' => 'Electrician' ),
		array( 'slug' => 'engineer-technician', 'label' => 'Engineer & Technician' ),
		array( 'slug' => 'driver', 'label' => 'Driver' ),
		array( 'slug' => 'air-hostess', 'label' => 'Air Hostess' ),
		array( 'slug' => 'event-crew', 'label' => 'Event Crew' ),
	);
}

/**
 * Resolve a profession tag archive URL.
 *
 * @param string $slug Profession tag slug.
 */
function uniform_lk_profession_tag_url( string $slug ): string {
	$tag = get_term_by( 'slug', $slug, 'product_tag' );
	if ( $tag instanceof WP_Term ) {
		$link = get_term_link( $tag );
		if ( ! is_wp_error( $link ) ) {
			return $link;
		}
	}

	return home_url( '/product-tag/' . $slug . '/' );
}

/**
 * Mega-menu navigation shortcode for header.
 *
 * @return string
 */
function uniform_lk_mega_nav_html(): string {
	$nav_categories = array(
		array(
			'label' => __( 'Corporate', 'uniform-lk' ),
			'slug'  => 'corporate-uniforms',
		),
		array(
			'label' => __( 'Hotel', 'uniform-lk' ),
			'slug'  => 'hotel-hospitality-uniforms',
		),
		array(
			'label' => __( 'Spa & Salon', 'uniform-lk' ),
			'slug'  => 'spa-salon-uniforms',
		),
		array(
			'label' => __( 'Industrial', 'uniform-lk' ),
			'slug'  => 'industrial-workwear',
		),
		array(
			'label' => __( 'Security', 'uniform-lk' ),
			'slug'  => 'security-uniforms',
		),
		array(
			'label' => __( 'Hospital', 'uniform-lk' ),
			'slug'  => 'healthcare-uniforms',
		),
		array(
			'label' => __( 'School', 'uniform-lk' ),
			'slug'  => 'school-uniforms',
		),
		array(
			'label' => __( 'T-Shirts', 'uniform-lk' ),
			'slug'  => 't-shirts-polos',
		),
	);

	ob_start();

	foreach ( $nav_categories as $item ) {
		$term = get_term_by( 'slug', $item['slug'], 'product_cat' );
		if ( ! $term instanceof WP_Term ) {
			continue;
		}

		$children = get_terms(
			array(
				'taxonomy'   => 'product_cat',
				'parent'     => $term->term_id,
				'hide_empty' => false,
			)
		);

		$link = get_term_link( $term );
		if ( is_wp_error( $link ) ) {
			continue;
		}

		if ( empty( $children ) || is_wp_error( $children ) ) {
			printf(
				'<a href="%s">%s</a>',
				esc_url( $link ),
				esc_html( $item['label'] )
			);
			continue;
		}

		$menu_id = 'ul-nav-menu-' . esc_attr( $item['slug'] );
		?>
		<div class="ul-nav__dropdown">
			<div class="ul-nav__dropdown-trigger">
				<a href="<?php echo esc_url( $link ); ?>"><?php echo esc_html( $item['label'] ); ?></a>
				<button class="ul-nav__dropdown-toggle" type="button" aria-expanded="false" aria-controls="<?php echo esc_attr( $menu_id ); ?>" aria-label="<?php echo esc_attr( sprintf( __( 'Expand %s menu', 'uniform-lk' ), $item['label'] ) ); ?>">
					<svg class="ul-nav__chevron" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4.5 6 8.5 10 4.5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>
				</button>
			</div>
			<div class="ul-nav__dropdown-menu" id="<?php echo esc_attr( $menu_id ); ?>">
				<?php foreach ( $children as $child ) : ?>
					<?php if ( ! $child instanceof WP_Term ) { continue; } ?>
					<a href="<?php echo esc_url( uniform_lk_menu_term_url( $child ) ); ?>"><?php echo esc_html( $child->name ); ?></a>
				<?php endforeach; ?>
			</div>
		</div>
		<?php
	}

	$profession_links = array();
	foreach ( uniform_lk_profession_nav_items() as $item ) {
		$profession_links[] = array(
			'name' => $item['label'],
			'url'  => uniform_lk_profession_tag_url( $item['slug'] ),
		);
	}

	if ( ! empty( $profession_links ) ) {
		?>
		<div class="ul-nav__dropdown ul-nav__dropdown--profession">
			<div class="ul-nav__dropdown-trigger">
				<span class="ul-nav__dropdown-label"><?php esc_html_e( 'By Profession', 'uniform-lk' ); ?></span>
				<button class="ul-nav__dropdown-toggle" type="button" aria-expanded="false" aria-controls="ul-profession-menu" aria-label="<?php esc_attr_e( 'Expand By Profession menu', 'uniform-lk' ); ?>">
					<svg class="ul-nav__chevron" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4.5 6 8.5 10 4.5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>
				</button>
			</div>
			<div class="ul-nav__dropdown-menu ul-nav__dropdown-menu--mega" id="ul-profession-menu">
				<?php foreach ( $profession_links as $link_item ) : ?>
					<a href="<?php echo esc_url( $link_item['url'] ); ?>"><?php echo esc_html( $link_item['name'] ); ?></a>
				<?php endforeach; ?>
			</div>
		</div>
		<?php
	} else {
		?>
		<a href="<?php echo esc_url( home_url( '/shop/' ) ); ?>"><?php esc_html_e( 'By Profession', 'uniform-lk' ); ?></a>
		<?php
	}
	?>
	<a class="ul-nav__cta ul-nav__cta--mobile" href="<?php echo esc_url( home_url( '/bulk-orders/' ) ); ?>"><?php esc_html_e( 'Bulk Orders', 'uniform-lk' ); ?></a>
	<?php
	$html = (string) ob_get_clean();
	$html = trim( preg_replace( '/>\s+</', '><', $html ) );
	$html = str_replace( array( '<p>', '</p>' ), '', $html );

	return '<div class="ul-nav__root" style="display:contents">' . $html . '</div>';
}

add_shortcode( 'ul_mega_nav', 'uniform_lk_mega_nav_html' );

/**
 * Site logo linked to the WordPress home URL.
 */
function uniform_lk_logo_html(): string {
	return sprintf(
		'<a class="ul-logo" href="%1$s" aria-label="%2$s"><img src="%3$s" alt="%4$s" width="180" height="54"></a>',
		esc_url( home_url( '/' ) ),
		esc_attr__( 'Uniform.lk home', 'uniform-lk' ),
		esc_url( uniform_lk_logo_uri() ),
		esc_attr__( 'Uniform.lk', 'uniform-lk' )
	);
}

add_shortcode( 'ul_logo', 'uniform_lk_logo_html' );

/**
 * Embedded measurement chart PDF with download link.
 */
function uniform_lk_size_chart_html(): string {
	$pdf_url = uniform_lk_size_chart_uri();

	ob_start();
	?>
	<section class="ul-size-chart" aria-label="<?php esc_attr_e( 'Measurement chart', 'uniform-lk' ); ?>">
		<div class="ul-size-chart__actions">
			<a class="ul-btn ul-btn--primary" href="<?php echo esc_url( $pdf_url ); ?>" download>
				<?php esc_html_e( 'Download measurement chart (PDF)', 'uniform-lk' ); ?>
			</a>
			<a class="ul-btn ul-btn--ghost" href="<?php echo esc_url( $pdf_url ); ?>" target="_blank" rel="noopener noreferrer">
				<?php esc_html_e( 'Open in new tab', 'uniform-lk' ); ?>
			</a>
		</div>
		<div class="ul-size-chart__viewer">
			<iframe
				class="ul-size-chart__frame"
				src="<?php echo esc_url( $pdf_url ); ?>#view=FitH"
				title="<?php esc_attr_e( 'Uniform.lk measurement chart', 'uniform-lk' ); ?>"
				loading="lazy"
			></iframe>
		</div>
	</section>
	<?php
	return (string) ob_get_clean();
}

add_shortcode( 'ul_size_chart', 'uniform_lk_size_chart_html' );
function uniform_lk_client_logos_html(): string {
	$manifest_path = get_theme_file_path( 'assets/images/client-logos/manifest.json' );
	$entries       = array();

	if ( is_readable( $manifest_path ) ) {
		$decoded = json_decode( (string) file_get_contents( $manifest_path ), true );
		if ( is_array( $decoded ) ) {
			$entries = $decoded;
		}
	}

	if ( empty( $entries ) ) {
		return '';
	}

	ob_start();
	?>
	<div class="ul-container">
		<div class="ul-client-logos reveal" role="list" aria-label="<?php esc_attr_e( 'Client logos', 'uniform-lk' ); ?>">
		<?php foreach ( $entries as $entry ) : ?>
			<?php
			$file = isset( $entry['file'] ) ? sanitize_file_name( (string) $entry['file'] ) : '';
			$name = isset( $entry['name'] ) ? sanitize_text_field( (string) $entry['name'] ) : __( 'Client brand', 'uniform-lk' );
			if ( '' === $file ) {
				continue;
			}

			$path = get_theme_file_path( 'assets/images/client-logos/' . $file );
			if ( ! is_readable( $path ) ) {
				continue;
			}
			?>
			<div class="ul-client-logos__item" role="listitem">
				<img src="<?php echo esc_url( get_theme_file_uri( 'assets/images/client-logos/' . $file ) ); ?>" alt="<?php echo esc_attr( $name ); ?>" loading="lazy" width="160" height="80">
			</div>
		<?php endforeach; ?>
		</div>
	</div>
	<?php
	return (string) ob_get_clean();
}

add_shortcode( 'ul_client_logos', 'uniform_lk_client_logos_html' );

/**
 * Header action buttons: bulk orders, search, cart, mobile menu toggle.
 */
function uniform_lk_header_actions_html(): string {
	ob_start();
	?>
	<div class="ul-header__actions">
		<a class="ul-btn ul-btn--primary ul-header__bulk" href="<?php echo esc_url( home_url( '/bulk-orders/' ) ); ?>"><?php esc_html_e( 'Bulk Orders', 'uniform-lk' ); ?></a>
		<a class="ul-icon-btn" href="<?php echo esc_url( home_url( '/?s=' ) ); ?>" aria-label="<?php esc_attr_e( 'Search', 'uniform-lk' ); ?>">
			<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
		</a>
		<a class="ul-cart-link" href="<?php echo esc_url( home_url( '/cart/' ) ); ?>" aria-label="<?php esc_attr_e( 'View cart', 'uniform-lk' ); ?>">
			<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
			<?php echo uniform_lk_cart_count_badge_html(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</a>
		<button class="ul-menu-toggle" id="ul-menu-toggle" type="button" aria-expanded="false" aria-controls="ul-nav" aria-label="<?php esc_attr_e( 'Toggle menu', 'uniform-lk' ); ?>">
			<svg class="ul-menu-toggle__icon ul-menu-toggle__icon--menu" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg>
			<svg class="ul-menu-toggle__icon ul-menu-toggle__icon--close" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12"/><path d="M18 6 6 18"/></svg>
		</button>
	</div>
	<?php
	return (string) ob_get_clean();
}

add_shortcode( 'ul_header_actions', 'uniform_lk_header_actions_html' );

add_filter(
	'do_shortcode_tag',
	function ( $output, $tag ) {
		if ( 'ul_header_actions' === $tag ) {
			return uniform_lk_clean_header_html( (string) $output );
		}

		return $output;
	},
	10,
	2
);

/**
 * Strip autop artifacts from header shortcode output.
 *
 * @param string $html Shortcode HTML.
 * @return string
 */
function uniform_lk_clean_header_html( string $html ): string {
	$html = trim( preg_replace( '/>\s+</', '><', $html ) );
	$html = str_replace( array( '<p>', '</p>', '<br>', '<br/>', '<br />' ), '', $html );

	return $html;
}

/**
 * Prevent shortcode blocks from wrapping header markup in paragraph tags.
 */
add_filter(
	'render_block',
	function ( $content, $block ) {
		if ( empty( $block['blockName'] ) || 'core/shortcode' !== $block['blockName'] ) {
			return $content;
		}

		$shortcodes = array( 'ul_logo', 'ul_mega_nav', 'ul_header_actions' );
		foreach ( $shortcodes as $tag ) {
			if ( false !== strpos( (string) ( $block['innerHTML'] ?? '' ), '[' . $tag . ']' ) ) {
				return uniform_lk_clean_header_html( do_shortcode( '[' . $tag . ']' ) );
			}
		}

		return $content;
	},
	9,
	2
);
