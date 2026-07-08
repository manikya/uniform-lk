<?php
/**
 * Marketing, conversion, and analytics helpers for Uniform.lk.
 */

defined( 'ABSPATH' ) || exit;

/**
 * WhatsApp business number (E.164, no plus).
 */
function uniform_lk_whatsapp_number(): string {
	return '94777713314';
}

/**
 * Build a WhatsApp deep link with optional pre-filled message.
 *
 * @param string|null $message Pre-filled chat message.
 */
function uniform_lk_whatsapp_url( ?string $message = null ): string {
	$url = 'https://wa.me/' . uniform_lk_whatsapp_number();

	if ( null !== $message && '' !== trim( $message ) ) {
		$url = add_query_arg( 'text', $message, $url );
	}

	return $url;
}

/**
 * GA4 measurement ID from wp option or UNIFORM_LK_GA4_ID constant.
 */
function uniform_lk_ga4_measurement_id(): string {
	if ( defined( 'UNIFORM_LK_GA4_ID' ) && UNIFORM_LK_GA4_ID ) {
		return (string) UNIFORM_LK_GA4_ID;
	}

	return (string) get_option( 'uniform_lk_ga4_id', '' );
}

/**
 * Google Search Console HTML verification token.
 */
function uniform_lk_google_site_verification(): string {
	if ( defined( 'UNIFORM_LK_GOOGLE_SITE_VERIFICATION' ) && UNIFORM_LK_GOOGLE_SITE_VERIFICATION ) {
		return (string) UNIFORM_LK_GOOGLE_SITE_VERIFICATION;
	}

	return (string) get_option( 'uniform_lk_google_site_verification', '' );
}

/**
 * Sitewide FAQ entries for schema and on-page accordions.
 *
 * @return array<int, array{question: string, answer: string}>
 */
function uniform_lk_site_faq_entries(): array {
	return array(
		array(
			'question' => __( 'Do you deliver across Sri Lanka?', 'uniform-lk' ),
			'answer'   => __( 'Yes. Uniform.lk offers free islandwide delivery on all orders shipped within Sri Lanka.', 'uniform-lk' ),
		),
		array(
			'question' => __( 'What is the minimum order quantity?', 'uniform-lk' ),
			/* translators: %d: minimum quantity for best bulk rate */
			'answer'   => sprintf(
				__( 'Our best per-piece team rate starts from %1$d pieces per style. Smaller orders are still welcome — a small-order adjustment may apply at checkout. For large teams, request a bulk quote for volume discounts.', 'uniform-lk' ),
				UNIFORM_LK_BULK_MIN_QTY
			),
		),
		array(
			'question' => __( 'Can you add our company logo or embroidery?', 'uniform-lk' ),
			'answer'   => __( 'Yes. Upload your logo on the product page or attach artwork when requesting a bulk quote. We offer custom embroidery and logo printing on most uniforms.', 'uniform-lk' ),
		),
		array(
			'question' => __( 'How do I pay for my order?', 'uniform-lk' ),
			'answer'   => __( 'Checkout currently accepts direct bank transfer (BACS). Order details and payment instructions are emailed after you place an order. For quotes and large teams, contact us on WhatsApp.', 'uniform-lk' ),
		),
		array(
			'question' => __( 'How do I choose the right size?', 'uniform-lk' ),
			'answer'   => __( 'Use our online size guide and downloadable measurement chart. If you are ordering for a team, WhatsApp us your measurements and we will help you size each member.', 'uniform-lk' ),
		),
	);
}

/**
 * Product-specific FAQ entries.
 *
 * @param WC_Product $product Product.
 * @return array<int, array{question: string, answer: string}>
 */
function uniform_lk_product_faq_entries( WC_Product $product ): array {
	$name = $product->get_name();

	return array(
		array(
			'question' => __( 'Do you deliver this item islandwide?', 'uniform-lk' ),
			'answer'   => __( 'Yes — free delivery anywhere in Sri Lanka when you checkout on Uniform.lk.', 'uniform-lk' ),
		),
		array(
			'question' => __( 'Is bulk pricing available for this product?', 'uniform-lk' ),
			/* translators: 1: product name, 2: minimum bulk quantity */
			'answer'   => sprintf(
				__( '%1$s qualifies for team-rate pricing from %2$d pieces. Add quantities per size on this page or request a formal quote for larger orders.', 'uniform-lk' ),
				$name,
				UNIFORM_LK_BULK_MIN_QTY
			),
		),
		array(
			'question' => __( 'Can I upload my logo for this item?', 'uniform-lk' ),
			'answer'   => __( 'Yes. Use the logo upload field below the size selector before adding to cart, or send artwork when requesting a bulk quote.', 'uniform-lk' ),
		),
		array(
			'question' => __( 'What if I need help with sizing?', 'uniform-lk' ),
			'answer'   => __( 'Open the size guide link on this page or message us on WhatsApp with your team list — we will help you pick sizes before you order.', 'uniform-lk' ),
		),
	);
}

/**
 * Category-specific FAQ intro line.
 *
 * @param WP_Term $term Product category term.
 * @return array<int, array{question: string, answer: string}>
 */
function uniform_lk_category_faq_entries( WP_Term $term ): array {
	$base = uniform_lk_site_faq_entries();

	$base[0] = array(
		'question' => sprintf(
			/* translators: %s: product category name */
			__( 'Do you supply %s uniforms across Sri Lanka?', 'uniform-lk' ),
			$term->name
		),
		'answer'   => sprintf(
			/* translators: %s: product category name */
			__( 'Yes. Uniform.lk manufactures and supplies %s for teams across Sri Lanka with free islandwide delivery and bulk pricing for larger orders.', 'uniform-lk' ),
			$term->name
		),
	);

	return $base;
}

/**
 * Convert FAQ rows to FAQPage schema.
 *
 * @param array<int, array{question: string, answer: string}> $entries FAQ rows.
 * @return array<string, mixed>
 */
function uniform_lk_faq_schema( array $entries ): array {
	$entities = array();

	foreach ( $entries as $entry ) {
		$entities[] = array(
			'@type'          => 'Question',
			'name'           => $entry['question'],
			'acceptedAnswer' => array(
				'@type' => 'Answer',
				'text'  => wp_strip_all_tags( $entry['answer'] ),
			),
		);
	}

	return array(
		'@context'   => 'https://schema.org',
		'@type'      => 'FAQPage',
		'mainEntity' => $entities,
	);
}

/**
 * Render a compact FAQ accordion block.
 *
 * @param array<int, array{question: string, answer: string}> $entries FAQ rows.
 * @param string                                              $label   Accessible label.
 */
function uniform_lk_render_faq_block( array $entries, string $label ): void {
	if ( empty( $entries ) ) {
		return;
	}
	?>
	<section class="ul-faq reveal" aria-label="<?php echo esc_attr( $label ); ?>">
		<div class="ul-container">
			<h2 class="ul-faq__title"><?php esc_html_e( 'Frequently asked questions', 'uniform-lk' ); ?></h2>
			<div class="ul-faq__list">
				<?php foreach ( $entries as $index => $entry ) : ?>
					<details class="ul-faq__item"<?php echo 0 === $index ? ' open' : ''; ?>>
						<summary class="ul-faq__question"><?php echo esc_html( $entry['question'] ); ?></summary>
						<div class="ul-faq__answer">
							<p><?php echo esc_html( $entry['answer'] ); ?></p>
						</div>
					</details>
				<?php endforeach; ?>
			</div>
		</div>
	</section>
	<?php
}

/**
 * Product-page purchase help row (after add to cart).
 */
function uniform_lk_render_product_purchase_ctas(): void {
	if ( ! is_product() ) {
		return;
	}

	global $product;
	if ( ! $product instanceof WC_Product ) {
		return;
	}

	$message = sprintf(
		/* translators: %s: product name */
		__( 'Hi Uniform.lk — I have a question about %s (sizing / bulk quote).', 'uniform-lk' ),
		$product->get_name()
	);
	?>
	<div class="ul-product-purchase-ctas">
		<p class="ul-product-bulk-nudge">
			<?php
			printf(
				wp_kses(
					/* translators: 1: minimum bulk quantity */
					__( '<strong>Best price from %1$d+ pieces.</strong> Ordering fewer? You can still checkout — see pricing note above.', 'uniform-lk' ),
					array( 'strong' => array() )
				),
				UNIFORM_LK_BULK_MIN_QTY
			);
			?>
		</p>
		<div class="ul-product-purchase-ctas__actions">
			<a class="ul-btn ul-btn--whatsapp ul-btn--sm" href="<?php echo esc_url( uniform_lk_whatsapp_url( $message ) ); ?>" target="_blank" rel="noopener noreferrer">
				<?php esc_html_e( 'WhatsApp sizing help', 'uniform-lk' ); ?>
			</a>
			<a class="ul-btn ul-btn--ghost-dark ul-btn--sm" href="<?php echo esc_url( home_url( '/bulk-orders/#quote-form' ) ); ?>">
				<?php esc_html_e( 'Request bulk quote', 'uniform-lk' ); ?>
			</a>
		</div>
	</div>
	<?php
}

add_action( 'woocommerce_after_add_to_cart_button', 'uniform_lk_render_product_purchase_ctas', 12 );

/**
 * Category / shop conversion band below product grid.
 */
function uniform_lk_render_shop_conversion_band(): void {
	if ( ! ( is_shop() || is_product_category() || is_product_tag() ) ) {
		return;
	}

	$title = __( 'Outfitting a full team?', 'uniform-lk' );
	$copy  = __( 'Get volume pricing, logo embroidery, and delivery planning for hotels, corporates, healthcare, security, and schools across Sri Lanka.', 'uniform-lk' );

	if ( is_product_category() ) {
		$term = get_queried_object();
		if ( $term instanceof WP_Term ) {
			/* translators: %s: category name */
			$title = sprintf( __( 'Need %s for your team?', 'uniform-lk' ), $term->name );
		}
	}
	?>
	<section class="ul-shop-cta reveal" aria-label="<?php esc_attr_e( 'Bulk orders', 'uniform-lk' ); ?>">
		<div class="ul-shop-cta__inner">
			<div class="ul-shop-cta__copy">
				<p class="ul-eyebrow"><?php esc_html_e( 'Bulk orders', 'uniform-lk' ); ?></p>
				<h2><?php echo esc_html( $title ); ?></h2>
				<p><?php echo esc_html( $copy ); ?></p>
			</div>
			<div class="ul-shop-cta__actions">
				<a class="ul-btn ul-btn--primary" href="<?php echo esc_url( home_url( '/bulk-orders/#quote-form' ) ); ?>"><?php esc_html_e( 'Request a quote', 'uniform-lk' ); ?></a>
				<a class="ul-btn ul-btn--whatsapp" href="<?php echo esc_url( uniform_lk_whatsapp_url( __( 'Hi Uniform.lk — I would like a bulk uniform quote.', 'uniform-lk' ) ) ); ?>" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'WhatsApp us', 'uniform-lk' ); ?></a>
			</div>
		</div>
	</section>
	<?php
}

add_action( 'woocommerce_after_main_content', 'uniform_lk_render_shop_conversion_band', 8 );

/**
 * Sticky WhatsApp floating action button.
 */
function uniform_lk_render_whatsapp_fab(): void {
	if ( is_admin() ) {
		return;
	}

	$label   = __( 'Chat on WhatsApp', 'uniform-lk' );
	$message = __( 'Hi Uniform.lk — I would like help with uniforms.', 'uniform-lk' );

	if ( is_product() ) {
		global $product;
		if ( $product instanceof WC_Product ) {
			$message = sprintf(
				/* translators: %s: product name */
				__( 'Hi Uniform.lk — I am interested in %s.', 'uniform-lk' ),
				$product->get_name()
			);
		}
	} elseif ( is_cart() || is_checkout() ) {
		$message = __( 'Hi Uniform.lk — I need help with my order.', 'uniform-lk' );
	}
	?>
	<a
		class="ul-whatsapp-fab"
		href="<?php echo esc_url( uniform_lk_whatsapp_url( $message ) ); ?>"
		target="_blank"
		rel="noopener noreferrer"
		aria-label="<?php echo esc_attr( $label ); ?>"
		title="<?php echo esc_attr( $label ); ?>"
	>
		<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>
	</a>
	<?php
}

add_action( 'wp_footer', 'uniform_lk_render_whatsapp_fab', 15 );

/**
 * Cookie consent banner markup.
 */
function uniform_lk_render_cookie_banner(): void {
	if ( is_admin() ) {
		return;
	}
	?>
	<div class="ul-cookie-banner" id="ul-cookie-banner" hidden role="dialog" aria-live="polite" aria-label="<?php esc_attr_e( 'Cookie consent', 'uniform-lk' ); ?>">
		<div class="ul-cookie-banner__inner">
			<p class="ul-cookie-banner__text">
				<?php esc_html_e( 'We use cookies for analytics and ads to improve our store. You can accept all cookies or continue with essential cookies only.', 'uniform-lk' ); ?>
				<a href="<?php echo esc_url( home_url( '/privacy-policy/' ) ); ?>"><?php esc_html_e( 'Privacy policy', 'uniform-lk' ); ?></a>
			</p>
			<div class="ul-cookie-banner__actions">
				<button type="button" class="ul-btn ul-btn--ghost-dark ul-btn--sm" data-ul-cookie-choice="essential"><?php esc_html_e( 'Essential only', 'uniform-lk' ); ?></button>
				<button type="button" class="ul-btn ul-btn--primary ul-btn--sm" data-ul-cookie-choice="accepted"><?php esc_html_e( 'Accept all', 'uniform-lk' ); ?></button>
			</div>
		</div>
	</div>
	<?php
}

add_action( 'wp_footer', 'uniform_lk_render_cookie_banner', 5 );

/**
 * Pass tracking config to front-end script.
 */
add_action(
	'wp_enqueue_scripts',
	function () {
		wp_localize_script(
			'uniform-lk-main',
			'uniformLkMarketing',
			array(
				'ga4Id'        => uniform_lk_ga4_measurement_id(),
				'consentKey'   => 'uniform_lk_cookie_consent',
				'consentEvent' => 'uniform_lk_cookie_consent',
			)
		);
	},
	20
);

/**
 * Google site verification meta tag.
 */
add_action(
	'wp_head',
	function () {
		$token = uniform_lk_google_site_verification();
		if ( '' !== $token ) {
			printf( '<meta name="google-site-verification" content="%s">' . "\n", esc_attr( $token ) );
		}
	},
	1
);

/**
 * FAQ schema in document head.
 */
add_action(
	'wp_head',
	function () {
		$entries = array();

		if ( is_product() ) {
			global $product;
			if ( $product instanceof WC_Product ) {
				$entries = uniform_lk_product_faq_entries( $product );
			}
		} elseif ( is_product_category() ) {
			$term = get_queried_object();
			if ( $term instanceof WP_Term ) {
				$entries = uniform_lk_category_faq_entries( $term );
			}
		} elseif ( is_shop() || is_page( 'bulk-orders' ) ) {
			$entries = uniform_lk_site_faq_entries();
		}

		if ( ! empty( $entries ) ) {
			uniform_lk_print_json_ld( uniform_lk_faq_schema( $entries ) );
		}
	},
	7
);

/**
 * Visible FAQ blocks on key templates.
 */
add_action(
	'woocommerce_after_single_product_summary',
	function () {
		global $product;
		if ( ! $product instanceof WC_Product ) {
			return;
		}

		uniform_lk_render_faq_block(
			uniform_lk_product_faq_entries( $product ),
			__( 'Product FAQs', 'uniform-lk' )
		);
	},
	35
);

add_action(
	'woocommerce_after_main_content',
	function () {
		if ( is_product_category() ) {
			$term = get_queried_object();
			if ( $term instanceof WP_Term ) {
				uniform_lk_render_faq_block(
					uniform_lk_category_faq_entries( $term ),
					__( 'Category FAQs', 'uniform-lk' )
				);
			}
		} elseif ( is_shop() ) {
			uniform_lk_render_faq_block(
				uniform_lk_site_faq_entries(),
				__( 'Shop FAQs', 'uniform-lk' )
			);
		}
	},
	12
);

/**
 * Checkout honeypot field (bots fill hidden inputs).
 */
add_action(
	'woocommerce_after_checkout_billing_form',
	function () {
		?>
		<p class="ul-checkout-honeypot" aria-hidden="true">
			<label for="uniform_checkout_website"><?php esc_html_e( 'Website', 'uniform-lk' ); ?></label>
			<input type="text" name="uniform_checkout_website" id="uniform_checkout_website" tabindex="-1" autocomplete="off" value="">
		</p>
		<?php
	}
);

add_action(
	'woocommerce_after_checkout_validation',
	function ( $data, $errors ): void {
		unset( $data );

		if ( ! empty( $_POST['uniform_checkout_website'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
			$errors->add( 'uniform_spam', __( 'Unable to process this order. Please contact us if you need assistance.', 'uniform-lk' ) );
		}
	},
	5,
	2
);

/**
 * Improve empty product image alt text for SEO and accessibility.
 *
 * @param array<string, string> $attr       Image attributes.
 * @param WP_Post               $attachment Attachment post.
 * @return array<string, string>
 */
function uniform_lk_product_image_alt( array $attr, WP_Post $attachment ): array {
	if ( is_admin() || ! empty( $attr['alt'] ) ) {
		return $attr;
	}

	if ( 'product' !== get_post_type() ) {
		return $attr;
	}

	$product = wc_get_product( get_the_ID() );
	if ( ! $product instanceof WC_Product ) {
		return $attr;
	}

	$attr['alt'] = sprintf(
		/* translators: %s: product name */
		__( '%s — professional uniform by Uniform.lk, Sri Lanka', 'uniform-lk' ),
		$product->get_name()
	);

	return $attr;
}

add_filter( 'wp_get_attachment_image_attributes', 'uniform_lk_product_image_alt', 20, 2 );

/**
 * Delay third-party marketing scripts until cookie consent (Clarity / Meta plugin tags).
 *
 * @param string $tag    Script tag HTML.
 * @param string $handle Script handle.
 * @param string $src    Script source URL.
 */
function uniform_lk_gate_marketing_script_tag( string $tag, string $handle, string $src ): string {
	unset( $handle );

	$needles = array( 'clarity.ms', 'connect.facebook.net', 'fbevents.js', 'google-analytics.com', 'googletagmanager.com' );
	$match   = false;

	foreach ( $needles as $needle ) {
		if ( false !== strpos( $src, $needle ) ) {
			$match = true;
			break;
		}
	}

	if ( ! $match ) {
		return $tag;
	}

	if ( false !== strpos( $tag, 'data-ul-requires-consent' ) ) {
		return $tag;
	}

	return str_replace( ' src=', ' data-ul-requires-consent="marketing" type="text/plain" data-src=', $tag );
}

add_filter( 'script_loader_tag', 'uniform_lk_gate_marketing_script_tag', 20, 3 );
