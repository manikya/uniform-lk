<?php
/**
 * Uniform LK theme setup — WooCommerce, assets, SEO schema layer.
 */

defined( 'ABSPATH' ) || exit;

define( 'UNIFORM_LK_VERSION', '1.3.6' );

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
	}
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
 * Theme favicon (red U logo on navy).
 */
add_action(
	'wp_head',
	function () {
		$base = get_theme_file_uri( 'assets/images/favicon' );
		$tags = array(
			array( 'rel' => 'icon', 'type' => 'image/png', 'sizes' => '32x32', 'href' => $base . '/favicon-32x32.png' ),
			array( 'rel' => 'icon', 'type' => 'image/png', 'sizes' => '16x16', 'href' => $base . '/favicon-16x16.png' ),
			array( 'rel' => 'apple-touch-icon', 'sizes' => '180x180', 'href' => $base . '/apple-touch-icon.png' ),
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
	},
	2
);

/**
 * WooCommerce archive tuning.
 */
add_filter( 'loop_shop_columns', fn() => 4 );
add_filter( 'loop_shop_per_page', fn() => 12 );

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

	if ( $product->is_type( 'variable' ) ) {
		return __( 'Order Now', 'uniform-lk' );
	}

	if ( $product->is_type( 'simple' ) ) {
		return __( 'Add to Cart', 'uniform-lk' );
	}

	return $text;
}

add_filter( 'woocommerce_product_add_to_cart_text', 'uniform_lk_add_to_cart_text', 10, 2 );
add_filter( 'woocommerce_product_single_add_to_cart_text', 'uniform_lk_add_to_cart_text', 10, 2 );

/**
 * Bulk pricing info card on single product pages (after related products).
 */
add_action(
	'woocommerce_after_single_product_summary',
	function () {
		if ( ! is_product() ) {
			return;
		}

		$phone = '+94777713314';
		$wa    = 'https://wa.me/94777713314';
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
 * Quantity-based islandwide delivery fee (flat_rate only).
 *
 * @param array<string, mixed> $package WooCommerce shipping package.
 * @return int
 */
function uniform_lk_delivery_fee_for_package( array $package ): int {
	$qty = 0;

	foreach ( $package['contents'] as $item ) {
		$qty += (int) ( $item['quantity'] ?? 0 );
	}

	if ( $qty <= 0 ) {
		return 0;
	}

	if ( $qty <= 10 ) {
		return 2350;
	}

	if ( $qty <= 30 ) {
		return 5450;
	}

	$extra_blocks = (int) ceil( ( $qty - 30 ) / 10 );

	return 5450 + ( $extra_blocks * 200 );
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
			$rates[ $rate_id ]->label = sprintf(
				/* translators: %s: formatted delivery fee in LKR */
				__( 'Islandwide Delivery (Rs %s)', 'uniform-lk' ),
				number_format_i18n( $fee )
			);
		}

		return $rates;
	},
	20,
	2
);

/**
 * Build meta description for current request.
 */
function uniform_lk_meta_description(): string {
	$description = '';

	if ( is_singular() ) {
		$post = get_queried_object();
		if ( $post instanceof WP_Post ) {
			if ( has_excerpt( $post ) ) {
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

	return wp_strip_all_tags( $description );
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
		$url         = is_singular() ? get_permalink() : home_url( add_query_arg( array(), $GLOBALS['wp']->request ?? '' ) );
		$image       = uniform_lk_social_image_url();
		$site_name   = get_bloginfo( 'name', 'display' );

		printf( '<meta name="description" content="%s">' . "\n", esc_attr( $description ) );

		printf( '<meta property="og:type" content="%s">' . "\n", esc_attr( is_singular( 'post' ) ? 'article' : ( is_product() ? 'product' : 'website' ) ) );
		printf( '<meta property="og:title" content="%s">' . "\n", esc_attr( $title ) );
		printf( '<meta property="og:description" content="%s">' . "\n", esc_attr( $description ) );
		printf( '<meta property="og:url" content="%s">' . "\n", esc_url( $url ) );
		printf( '<meta property="og:site_name" content="%s">' . "\n", esc_attr( $site_name ) );
		printf( '<meta property="og:image" content="%s">' . "\n", esc_url( $image ) );

		echo '<meta name="twitter:card" content="summary_large_image">' . "\n";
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
		$logo = get_theme_file_uri( 'assets/images/logo.webp' );

		uniform_lk_print_json_ld(
			array(
				'@context' => 'https://schema.org',
				'@graph'   => array(
					array(
						'@type'            => 'Organization',
						'@id'              => home_url( '/#organization' ),
						'name'             => 'Uniform.lk',
						'url'              => home_url( '/' ),
						'logo'             => $logo,
						'description'      => uniform_lk_meta_description(),
						'telephone'        => '+94777713314',
						'email'            => 'info@uniform.lk',
						'address'          => array(
							'@type'           => 'PostalAddress',
							'addressCountry'  => 'LK',
							'addressLocality' => 'Colombo',
						),
						'areaServed'       => 'Sri Lanka',
						'sameAs'           => array(
							'https://wa.me/94777713314',
						),
					),
					array(
						'@type'           => 'WebSite',
						'@id'             => home_url( '/#website' ),
						'url'             => home_url( '/' ),
						'name'            => get_bloginfo( 'name', 'display' ),
						'publisher'       => array( '@id' => home_url( '/#organization' ) ),
						'potentialAction' => array(
							'@type'       => 'SearchAction',
							'target'      => home_url( '/?s={search_term_string}' ),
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

		$availability = $product->is_in_stock() ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock';
		$image        = wp_get_attachment_image_url( $product->get_image_id(), 'large' );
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
			'offers'      => array(
				'@type'         => 'Offer',
				'url'           => get_permalink( $product->get_id() ),
				'priceCurrency' => 'LKR',
				'price'         => wc_format_decimal( $product->get_price(), 0 ),
				'availability'  => $availability,
				'seller'        => array(
					'@type' => 'Organization',
					'name'  => 'Uniform.lk',
				),
			),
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
					'@type' => 'Person',
					'name'  => get_the_author_meta( 'display_name', (int) get_post_field( 'post_author', $post_id ) ),
				),
				'publisher'        => array(
					'@type' => 'Organization',
					'name'  => 'Uniform.lk',
					'logo'  => array(
						'@type' => 'ImageObject',
						'url'   => get_theme_file_uri( 'assets/images/logo.webp' ),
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
			<li><?php esc_html_e( 'Islandwide delivery', 'uniform-lk' ); ?></li>
			<li><?php esc_html_e( 'Bulk discounts 20+', 'uniform-lk' ); ?></li>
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
 * @param string $file_key $_FILES key.
 * @return array<string, string>|WP_Error
 */
function uniform_lk_handle_logo_upload( string $file_key ) {
	if ( empty( $_FILES[ $file_key ] ) || ! is_array( $_FILES[ $file_key ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
		return new WP_Error( 'no_file', __( 'No file uploaded.', 'uniform-lk' ) );
	}

	$file = $_FILES[ $file_key ]; // phpcs:ignore WordPress.Security.NonceVerification.Missing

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
 * Logo placement options for towels and linens.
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
 * Whether the product belongs to the spa-towels category.
 *
 * @param WC_Product|null $product Product.
 */
function uniform_lk_is_towel_product( ?WC_Product $product = null ): bool {
	$product = $product ?? wc_get_product();
	if ( ! $product ) {
		return false;
	}

	return has_term( 'spa-towels', 'product_cat', $product->get_id() );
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
			return __( 'Typical for towels: corner embroidery or a woven border band.', 'uniform-lk' );
		case 'trouser':
			return __( 'Typical for trousers: hip pocket, back pocket, or a side stripe.', 'uniform-lk' );
		default:
			return __( 'Typical for shirts and tunics: left chest or sleeve.', 'uniform-lk' );
	}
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
		$placements = uniform_lk_logo_placements_for_product();
		$type       = uniform_lk_logo_product_type();
		?>
		<div class="ul-logo-upload" id="ul-logo-upload" data-product-type="<?php echo esc_attr( $type ); ?>">
			<div class="ul-logo-upload__head">
				<h3><?php esc_html_e( 'Add your company logo', 'uniform-lk' ); ?></h3>
				<span class="ul-logo-upload__tag"><?php esc_html_e( 'Optional', 'uniform-lk' ); ?></span>
			</div>
			<label class="ul-logo-upload__check">
				<input type="checkbox" name="uniform_logo_enabled" value="1" id="uniform_logo_enabled">
				<span><?php esc_html_e( 'I want to add my company logo to this order', 'uniform-lk' ); ?></span>
			</label>
			<div class="ul-logo-upload__fields" id="ul-logo-fields" hidden>
				<p class="ul-logo-upload__field">
					<label for="uniform_logo_file"><?php esc_html_e( 'Logo file', 'uniform-lk' ); ?></label>
					<input type="file" name="uniform_logo_file" id="uniform_logo_file" accept=".png,.jpg,.jpeg,.pdf">
					<span class="ul-logo-upload__hint"><?php esc_html_e( 'PNG, JPG or PDF — max 5 MB', 'uniform-lk' ); ?></span>
				</p>
				<p class="ul-logo-upload__field">
					<label for="uniform_logo_placement"><?php esc_html_e( 'Placement', 'uniform-lk' ); ?></label>
					<select name="uniform_logo_placement" id="uniform_logo_placement">
						<?php foreach ( $placements as $value => $label ) : ?>
							<option value="<?php echo esc_attr( $value ); ?>"><?php echo esc_html( $label ); ?></option>
						<?php endforeach; ?>
					</select>
					<span class="ul-logo-upload__hint"><?php echo esc_html( uniform_lk_logo_placement_hint() ); ?></span>
				</p>
				<p class="ul-logo-upload__field">
					<label for="uniform_logo_notes"><?php esc_html_e( 'Notes', 'uniform-lk' ); ?></label>
					<input type="text" name="uniform_logo_notes" id="uniform_logo_notes" placeholder="<?php esc_attr_e( 'Thread colour, size preference, etc.', 'uniform-lk' ); ?>">
				</p>
			</div>
		</div>
		<?php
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
		if ( empty( $cart_item['uniform_logo'] ) ) {
			return $item_data;
		}

		$logo = $cart_item['uniform_logo'];
		$text = sprintf(
			/* translators: 1: filename, 2: placement */
			__( 'Logo: %1$s · Placement: %2$s', 'uniform-lk' ),
			$logo['filename'],
			$logo['placement']
		);

		$item_data[] = array(
			'key'   => __( 'Customization', 'uniform-lk' ),
			'value' => esc_html( $text ),
		);

		if ( ! empty( $logo['notes'] ) ) {
			$item_data[] = array(
				'key'   => __( 'Logo notes', 'uniform-lk' ),
				'value' => esc_html( $logo['notes'] ),
			);
		}

		return $item_data;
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

		if ( empty( $values['uniform_logo'] ) ) {
			return;
		}

		$logo = $values['uniform_logo'];
		$item->add_meta_data( '_uniform_logo_url', esc_url_raw( $logo['url'] ), true );
		$item->add_meta_data( '_uniform_logo_file', sanitize_text_field( $logo['file'] ), true );
		$item->add_meta_data( '_uniform_logo_filename', sanitize_text_field( $logo['filename'] ), true );
		$item->add_meta_data( '_uniform_logo_placement', sanitize_text_field( $logo['placement'] ), true );
		if ( ! empty( $logo['notes'] ) ) {
			$item->add_meta_data( '_uniform_logo_notes', sanitize_text_field( $logo['notes'] ), true );
		}

		$display = sprintf(
			/* translators: 1: filename, 2: placement */
			__( 'Logo: %1$s · Placement: %2$s', 'uniform-lk' ),
			$logo['filename'],
			$logo['placement']
		);
		$item->add_meta_data( __( 'Customization', 'uniform-lk' ), $display, true );
	},
	10,
	4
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

	if ( empty( $_POST['uniform_logo_enabled'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
		return $cached;
	}

	$placements = uniform_lk_logo_placements_for_product();
	$default    = uniform_lk_logo_default_placement();

	$placement_key = isset( $_POST['uniform_logo_placement'] ) ? sanitize_key( wp_unslash( $_POST['uniform_logo_placement'] ) ) : $default; // phpcs:ignore WordPress.Security.NonceVerification.Missing
	$placement     = $placements[ $placement_key ] ?? $placements[ $default ];
	$notes         = isset( $_POST['uniform_logo_notes'] ) ? sanitize_text_field( wp_unslash( $_POST['uniform_logo_notes'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Missing

	$upload = uniform_lk_handle_logo_upload( 'uniform_logo_file' );
	if ( is_wp_error( $upload ) ) {
		wc_add_notice( $upload->get_error_message(), 'error' );
		return $cached;
	}

	$cached = array(
		'uniform_logo' => array(
			'url'       => $upload['url'],
			'file'      => $upload['file'],
			'filename'  => $upload['name'],
			'placement' => $placement,
			'notes'     => $notes,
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
		if ( empty( $logo_data['uniform_logo'] ) ) {
			return $cart_item_data;
		}

		$cart_item_data['uniform_logo'] = $logo_data['uniform_logo'];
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

		$max_qty = '';
		if ( ! empty( $variation['max_qty'] ) ) {
			$max_qty = (int) $variation['max_qty'];
		} elseif ( ! empty( $variation['variation_is_active'] ) && ! empty( $variation['is_in_stock'] ) ) {
			$max_qty = 9999;
		} else {
			$max_qty = 0;
		}

		$map[ $key ] = array(
			'variation_id' => (int) $variation['variation_id'],
			'price'        => (float) $variation['display_price'],
			'in_stock'     => (bool) $variation['is_in_stock'],
			'max_qty'      => $max_qty,
			'is_purchasable' => (bool) $variation['is_purchasable'],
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
				<a class="ul-size-guide" href="<?php echo esc_url( home_url( '/size-guide/' ) ); ?>"><?php esc_html_e( 'Size guide', 'uniform-lk' ); ?></a>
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

		if ( ! $variation instanceof WC_Product_Variation || ! $variation->is_purchasable() || ! $variation->is_in_stock() ) {
			$label = $size_labels[ $size_slug ] ?? $size_slug;
			/* translators: %s: size label */
			wc_add_notice( sprintf( __( '%s is out of stock for the selected color.', 'uniform-lk' ), $label ), 'error' );
			continue;
		}

		if ( $variation->managing_stock() ) {
			$stock_qty = $variation->get_stock_quantity();
			if ( null !== $stock_qty && $qty > $stock_qty ) {
				$label = $size_labels[ $size_slug ] ?? $size_slug;
				/* translators: 1: size label, 2: available quantity */
				wc_add_notice( sprintf( __( 'Only %2$d of size %1$s are available.', 'uniform-lk' ), $label, $stock_qty ), 'error' );
				continue;
			}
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

	$profession_slugs = array(
		'chef',
		'doctor',
		'nurse',
		'front-office',
		'security-guard',
		'therapist',
		'factory-worker',
		'teacher-student',
		'office-staff',
		'waiter',
		'housekeeping',
		'restaurant-cafe',
		'bartender',
		'receptionist',
		'caregiver',
		'salon-stylist',
		'beauty-advisor',
		'construction-worker',
		'warehouse-staff',
		'mechanic',
		'electrician',
		'engineer-technician',
		'driver',
		'air-hostess',
		'event-crew',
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
	foreach ( $profession_slugs as $slug ) {
		$tag = get_term_by( 'slug', $slug, 'product_tag' );
		if ( ! $tag instanceof WP_Term ) {
			continue;
		}
		$tag_link = get_term_link( $tag );
		if ( is_wp_error( $tag_link ) ) {
			continue;
		}
		$profession_links[] = array(
			'name' => $tag->name,
			'url'  => $tag_link,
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
		'<a class="ul-logo" href="%1$s" aria-label="%2$s"><img src="%3$s" alt="%4$s" width="160" height="40"></a>',
		esc_url( home_url( '/' ) ),
		esc_attr__( 'Uniform.lk home', 'uniform-lk' ),
		esc_url( get_theme_file_uri( 'assets/images/logo.webp' ) ),
		esc_attr__( 'Uniform.lk', 'uniform-lk' )
	);
}

add_shortcode( 'ul_logo', 'uniform_lk_logo_html' );

/**
 * Client logo grid sourced from uniform.lk notable alliances.
 */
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
			<span class="ul-cart-count" id="ul-cart-count" hidden>0</span>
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
