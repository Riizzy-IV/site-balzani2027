<?php
/**
 * Plugin Name: Balzani CMS
 * Description: Conteúdo do site Balzani 2027 (headless): Cases, Parceiros, Números, Lideranças e Clientes por estado. Requer o plugin Advanced Custom Fields (gratuito).
 * Version: 1.1.0
 * Author: Balzani
 * Text Domain: balzani-cms
 */

if (!defined('ABSPATH')) exit;

/* ------------------------------------------------------------------
 * Tipos de conteúdo (aparecem no menu lateral e na API REST)
 * ------------------------------------------------------------------ */
add_action('init', function () {
	$tipos = [
		// slug        => [singular, plural, ícone, suporta]
		'bz_case'      => ['Case', 'Cases', 'dashicons-portfolio', ['title', 'thumbnail', 'page-attributes']],
		'bz_parceiro'  => ['Parceiro', 'Parceiros', 'dashicons-groups', ['title', 'thumbnail', 'page-attributes']],
		'bz_numero'    => ['Número', 'Números', 'dashicons-chart-bar', ['title', 'page-attributes']],
		'bz_lideranca' => ['Liderança', 'Lideranças', 'dashicons-businessperson', ['title', 'thumbnail', 'page-attributes']],
		'bz_estado'    => ['Estado (clientes)', 'Clientes por estado', 'dashicons-location', ['title']],
	];
	foreach ($tipos as $slug => [$um, $varios, $icone, $suporta]) {
		register_post_type($slug, [
			'labels' => [
				'name' => $varios,
				'singular_name' => $um,
				'add_new' => 'Adicionar',
				'add_new_item' => "Adicionar $um",
				'edit_item' => "Editar $um",
				'all_items' => $varios,
				'menu_name' => $varios,
			],
			'public' => false,          // sem páginas públicas no WordPress: o site é o React
			'show_ui' => true,
			'show_in_menu' => true,
			'show_in_rest' => true,     // /wp-json/wp/v2/<slug>
			'rest_base' => str_replace('bz_', '', $slug) . 's',
			'menu_icon' => $icone,
			'supports' => $suporta,
			'hierarchical' => false,
			'menu_position' => 20,
		]);
	}
});

/* "Ordem" (page-attributes) controla a sequência no site: listas ordenadas por ela no painel */
add_action('pre_get_posts', function ($q) {
	if (!is_admin() || !$q->is_main_query()) return;
	$pt = $q->get('post_type');
	if (is_string($pt) && str_starts_with($pt, 'bz_') && !$q->get('orderby')) {
		$q->set('orderby', 'menu_order');
		$q->set('order', 'ASC');
	}
});

/* ------------------------------------------------------------------
 * Campos (ACF gratuito: sem repetidor, um item = um post)
 * ------------------------------------------------------------------ */
add_action('acf/init', function () {
	if (!function_exists('acf_add_local_field_group')) return;

	$grupo = function ($key, $titulo, $tipo, $campos) {
		acf_add_local_field_group([
			'key' => "group_bz_$key",
			'title' => $titulo,
			'fields' => array_map(function ($c) use ($key) {
				$c['key'] = "field_bz_{$key}_{$c['name']}";
				return $c;
			}, $campos),
			'location' => [[['param' => 'post_type', 'operator' => '==', 'value' => $tipo]]],
			'show_in_rest' => 1,   // campos saem em "acf" na API
			'position' => 'acf_after_title',
		]);
	};

	$grupo('case', 'Dados do case', 'bz_case', [
		['name' => 'slug_site', 'label' => 'Endereço no site', 'type' => 'text', 'required' => 1, 'prepend' => '/cases/', 'append' => '/', 'instructions' => 'Ex.: leman-view. Precisa bater com a página do case no site.'],
		['name' => 'resumo', 'label' => 'Resumo (card)', 'type' => 'textarea', 'rows' => 2, 'instructions' => 'Frase curta que aparece no card da Home e na página de cases.'],
		['name' => 'capa', 'label' => 'Capa (card)', 'type' => 'image', 'return_format' => 'url', 'preview_size' => 'medium', 'instructions' => 'Se ficar vazia, usa a Imagem destacada.'],
		['name' => 'youtube', 'label' => 'Vídeo conceito (YouTube)', 'type' => 'text', 'instructions' => 'Cole o link ou só o código do vídeo (ex.: 5yWJb4quoQE).'],
		['name' => 'conceito_titulo', 'label' => 'Conceito: título', 'type' => 'text'],
		['name' => 'conceito_texto', 'label' => 'Conceito: texto', 'type' => 'textarea', 'rows' => 5, 'new_lines' => '', 'instructions' => 'Uma linha em branco separa os parágrafos.'],
		['name' => 'feito', 'label' => 'O que foi feito', 'type' => 'textarea', 'rows' => 6, 'new_lines' => '', 'instructions' => 'Um item por linha (Key Visual, Landing Page...).'],
		['name' => 'instagram', 'label' => 'Instagram do empreendimento', 'type' => 'text', 'prepend' => '@'],
	]);

	$grupo('parceiro', 'Dados do parceiro', 'bz_parceiro', [
		['name' => 'logo', 'label' => 'Logo (branco, SVG ou PNG transparente)', 'type' => 'image', 'return_format' => 'url', 'preview_size' => 'medium', 'required' => 1],
		['name' => 'sobre', 'label' => 'Texto do balão (hover)', 'type' => 'textarea', 'rows' => 3],
	]);

	$grupo('numero', 'Número', 'bz_numero', [
		['name' => 'valor', 'label' => 'Valor', 'type' => 'number', 'required' => 1, 'step' => 'any', 'instructions' => 'Só o número. Ex.: 3.1 ou 3600.'],
		['name' => 'sufixo', 'label' => 'Sufixo', 'type' => 'text', 'instructions' => 'Ex.: " bi" ou " anos". Deixe vazio se não tiver.'],
		['name' => 'rotulo', 'label' => 'Legenda', 'type' => 'text', 'required' => 1, 'instructions' => 'Ex.: Unidades vendidas'],
	]);

	$grupo('lideranca', 'Dados da liderança', 'bz_lideranca', [
		['name' => 'sobrenome', 'label' => 'Sobrenome', 'type' => 'text', 'instructions' => 'O título do post é o primeiro nome.'],
		['name' => 'cargo', 'label' => 'Cargo', 'type' => 'text'],
		['name' => 'foto', 'label' => 'Foto', 'type' => 'image', 'return_format' => 'url', 'preview_size' => 'medium', 'instructions' => 'Se ficar vazia, usa a Imagem destacada.'],
		['name' => 'bio', 'label' => 'Bio', 'type' => 'textarea', 'rows' => 5],
	]);

	$grupo('estado', 'Clientes no estado', 'bz_estado', [
		['name' => 'sigla', 'label' => 'Sigla do estado', 'type' => 'text', 'required' => 1, 'maxlength' => 2, 'instructions' => 'Ex.: SP, MG, BA. O título pode ser o nome do estado.'],
		['name' => 'clientes', 'label' => 'Quantidade de clientes', 'type' => 'number', 'required' => 1, 'min' => 0, 'instructions' => 'Aparece no mapa como "+ de N clientes".'],
	]);
});

/* logos dos parceiros são SVG: libera o upload só para quem edita conteúdo (SVG pode conter script; não é aberto a visitantes) */
add_filter('upload_mimes', function ($m) {
	if (current_user_can('edit_posts')) $m['svg'] = 'image/svg+xml';
	return $m;
});
add_filter('wp_check_filetype_and_ext', function ($d, $file, $filename) {
	if (current_user_can('edit_posts') && strtolower(pathinfo($filename, PATHINFO_EXTENSION)) === 'svg') {
		$d['ext'] = 'svg';
		$d['type'] = 'image/svg+xml';
		$d['proper_filename'] = $filename;
	}
	return $d;
}, 10, 3);

/* aviso se o ACF não estiver ativo */
add_action('admin_notices', function () {
	if (!function_exists('acf_add_local_field_group')) {
		echo '<div class="notice notice-error"><p><strong>Balzani CMS:</strong> ative o plugin <em>Advanced Custom Fields</em> para os campos aparecerem.</p></div>';
	}
});

/* ------------------------------------------------------------------
 * Publicação automática: ao salvar, chama o Deploy Hook da Vercel, que recompila o site
 * já com o conteúdo novo (Configurações → Balzani CMS). Sem a URL configurada, não faz nada.
 * ------------------------------------------------------------------ */
add_action('admin_menu', function () {
	add_options_page('Balzani CMS', 'Balzani CMS', 'manage_options', 'balzani-cms', 'bz_cms_pagina_config');
});
add_action('admin_init', function () {
	register_setting('bz_cms', 'bz_cms_hook', ['sanitize_callback' => 'esc_url_raw']);
});

function bz_cms_pagina_config() {
	if (!current_user_can('manage_options')) return;
	$ultima = get_option('bz_cms_ultima_publicacao');
	?>
	<div class="wrap">
		<h1>Balzani CMS</h1>
		<p>Ao salvar um Case, Parceiro, Número, Liderança ou Estado, o site é recompilado na Vercel e publicado (leva 1–2 minutos).</p>
		<form method="post" action="options.php">
			<?php settings_fields('bz_cms'); ?>
			<table class="form-table">
				<tr><th><label for="bz_cms_hook">Deploy Hook da Vercel</label></th>
					<td><input id="bz_cms_hook" name="bz_cms_hook" type="password" class="large-text" autocomplete="off" placeholder="https://api.vercel.com/v1/integrations/deploy/..." value="<?php echo esc_attr(get_option('bz_cms_hook')); ?>">
					<p class="description">Vercel → projeto → Settings → Git → Deploy Hooks (branch <code>main</code>). Quem tiver essa URL consegue disparar builds: não compartilhe.</p></td></tr>
			</table>
			<?php submit_button('Salvar'); ?>
		</form>
		<?php if ($ultima): ?><p>Último pedido de publicação: <?php echo esc_html($ultima); ?></p><?php endif; ?>
		<form method="post">
			<?php wp_nonce_field('bz_cms_publicar'); ?>
			<?php submit_button('Publicar o site agora', 'secondary', 'bz_cms_publicar_agora'); ?>
		</form>
	</div>
	<?php
}

function bz_cms_disparar_build($motivo = 'conteudo') {
	$hook = get_option('bz_cms_hook');
	if (!$hook || !str_starts_with($hook, 'https://api.vercel.com/')) return false;
	$r = wp_remote_post($hook, ['timeout' => 10, 'headers' => ['User-Agent' => 'balzani-cms']]);
	$code = is_wp_error($r) ? 0 : wp_remote_retrieve_response_code($r);
	$ok = $code >= 200 && $code < 300;
	update_option('bz_cms_ultima_publicacao', current_time('d/m/Y H:i') . " ($motivo) — " . ($ok ? 'enviado' : 'falhou' . ($code ? " ($code)" : '')));
	return $ok;
}

add_action('admin_init', function () {
	if (isset($_POST['bz_cms_publicar_agora']) && check_admin_referer('bz_cms_publicar') && current_user_can('manage_options')) {
		bz_cms_disparar_build('manual');
	}
});

/* dispara na hora (o WP-Cron só roda com visitas); a trava de 30 s junta os dois "salvar" seguidos do editor (post + campos) */
function bz_cms_agendar_build($post_id) {
	$tipo = get_post_type($post_id);
	if (!$tipo || !str_starts_with($tipo, 'bz_') || wp_is_post_revision($post_id) || wp_is_post_autosave($post_id)) return;
	if (get_post_status($post_id) === 'auto-draft' || get_transient('bz_cms_trava')) return;
	set_transient('bz_cms_trava', 1, 30);
	bz_cms_disparar_build('conteudo');
}
add_action('save_post', 'bz_cms_agendar_build', 99);
add_action('trashed_post', 'bz_cms_agendar_build');
