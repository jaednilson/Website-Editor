<?php
declare(strict_types=1);

namespace App\Content;

/**
 * Camada Mobile geral (2026-12-15, etapa 1): todo ajuste do editor pode ter um valor só do celular, sem campo
 * "…Mobile" próprio. O editor grava no Mobile o que não tem versão própria em <componente>._mobile (o mesmo formato
 * do conteúdo, só com o que muda no celular). O site renderiza o componente duas vezes (Desktop e Mobile) e
 * transforma a diferença em CSS só do celular:
 *   - style="" diferente (cores, tamanhos: variáveis CSS)  → regra [data-ml="…"]{…!important} no @media do celular
 *   - <style> diferente (CSS gerado: Botão, CSS do bloco, cores do site) → a versão Mobile num @media logo depois
 *   - class diferente (colunas, alinhamento, texto claro/escuro) → data-ml-add / data-ml-rm: o script do fim troca
 *     as classes no celular (classList, sem mexer nas outras); a prévia de celular do editor faz o mesmo
 *     (frontend/editor/shell/MobilePreview.js). Sem JavaScript, o celular fica com as classes do Desktop.
 *   - estrutura diferente (mostrar/esconder, modelo, outros atributos): os filhos são alinhados (LCS por tag + id /
 *     bloco / elemento do editor / 1ª classe) e só o que difere sai em dobro: o que é só do Desktop ganha
 *     [data-ml-d] (some no celular), o que é só do Mobile entra como cópia [data-ml-m] (some no Desktop; sem id
 *     repetido; <style> de cada cópia só no seu tamanho de tela). aria-* não conta (fica o do Desktop).
 *     (etapa 2, 2026-12-15)
 * Header entrou em 2026-12-15 (os campos Mobile próprios dele continuam valendo; a camada usa 767.98 px, não o
 * ponto de quebra do menu ☰ do header). Fora: cookies.
 */
final class MobileLayer
{
    public const KEY = '_mobile';
    public const COMPONENTS = ['header', 'home', 'about', 'services', 'contact', 'footer', 'site'];
    public const MEDIA = '@media (max-width: 767.98px)';

    public static function supports(string $name): bool
    {
        return in_array($name, self::COMPONENTS, true) || SitePages::isCustomKey($name); // páginas novas (page-04…)
    }

    /** Conteúdo do celular: o do Desktop com o que muda no celular por cima. */
    public static function merge(array $data, array $mobile): array
    {
        unset($data[self::KEY]);
        return array_replace_recursive($data, $mobile);
    }

    /** Só o que o celular tem de diferente (folhas de $b que não são iguais em $a). */
    public static function diff(array $a, array $b): array
    {
        $out = [];
        foreach ($b as $k => $v) {
            if ($k === self::KEY) {
                continue;
            }
            $has = array_key_exists($k, $a);
            if (is_array($v) && $has && is_array($a[$k])) {
                $d = self::diff($a[$k], $v);
                if ($d !== []) {
                    $out[$k] = $d;
                }
            } elseif (!$has || $a[$k] !== $v) {
                $out[$k] = $v;
            }
        }
        return $out;
    }

    /**
     * Normaliza com a camada Mobile: valida o conteúdo do celular com o mesmo schema e guarda só a diferença.
     * @param callable(array): array{0: array, 1: array} $normalize
     * @return array{0: array, 1: array}
     */
    public static function normalize(string $name, array $input, callable $normalize): array
    {
        $mobile = $input[self::KEY] ?? null;
        unset($input[self::KEY]);
        [$data, $errors] = $normalize($input);
        if (!self::supports($name) || !is_array($mobile) || $mobile === []) {
            return [$data, $errors];
        }
        [$mData, $mErrors] = $normalize(array_replace_recursive($input, $mobile));
        foreach ($mErrors as $k => $msg) {
            $errors[$k] ??= $msg . ' (Mobile)';
        }
        $diff = self::diff($data, $mData);
        if ($diff !== []) {
            $data[self::KEY] = $diff;
        }
        return [$data, $errors];
    }

    /**
     * Renderiza com a camada Mobile: $render(dados) → HTML. Sem diferença no celular, um único render.
     * @param callable(array): string $render
     */
    public static function render(string $name, array $data, callable $render): string
    {
        $mobile = $data[self::KEY] ?? null;
        unset($data[self::KEY]);
        $desktop = $render($data);
        if (!self::supports($name) || !is_array($mobile) || $mobile === []) {
            return $desktop;
        }
        return self::html($desktop, $render(array_replace_recursive($data, $mobile)), $name);
    }

    /** Junta o HTML do Desktop com as diferenças do Mobile (só style="" e <style> nesta etapa). */
    public static function html(string $desktop, string $mobile, string $prefix): string
    {
        if ($desktop === $mobile) {
            return $desktop;
        }
        $d = self::load($desktop);
        $m = self::load($mobile);
        if ($d === null || $m === null) {
            return $desktop;
        }
        $state = (object) ['n' => 0, 'rules' => [], 'prefix' => $prefix, 'classes' => false, 'dup' => false];
        self::walk($d[1], $m[1], $d[0], $state);
        $css = $state->rules ? self::MEDIA . '{' . implode('', $state->rules) . '}' : '';
        if ($state->dup) {
            $css .= self::MEDIA . '{[data-ml-d]{display:none !important}}@media (min-width: 768px){[data-ml-m]{display:none !important}}';
        }
        // <style> e script da camada ficam DENTRO da raiz do componente, no fim (2026-12-15): a raiz continua sendo
        // o 1º elemento do HTML — o editor troca o componente pela 1ª tag da prévia (headerDom.replaceComponent);
        // com o <style> antes da raiz, a página inteira virava esse <style> (só header e footer sobravam).
        $root = null;
        foreach ($d[1]->childNodes as $node) {
            if ($node instanceof \DOMElement) {
                $root = $node;
                break;
            }
        }
        $tail = [];
        if ($css !== '') {
            $tail[] = $st = $d[0]->createElement('style');
            $st->appendChild($d[0]->createTextNode($css));
        }
        if ($state->classes) {
            $tail[] = $sc = $d[0]->createElement('script');
            $sc->appendChild($d[0]->createTextNode(self::CLASS_SCRIPT));
        }
        $before = '';
        foreach ($tail as $el) {
            if ($root !== null && !in_array(strtolower($root->nodeName), ['style', 'script', 'img', 'input', 'br', 'hr', 'meta', 'link'], true)) {
                $root->appendChild($el);
            } else {
                $before .= $d[0]->saveHTML($el); // sem raiz possível: antes, como antes
            }
        }
        $out = $before;
        foreach ($d[1]->childNodes as $node) {
            $out .= $d[0]->saveHTML($node);
        }
        return $out;
    }

    /** @return array{0: \DOMDocument, 1: \DOMElement}|null */
    private static function load(string $html): ?array
    {
        $doc = new \DOMDocument();
        $prev = libxml_use_internal_errors(true);
        $ok = $doc->loadHTML('<?xml encoding="UTF-8"?><div id="ml-root">' . $html . '</div>', LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD | LIBXML_NOERROR);
        libxml_clear_errors();
        libxml_use_internal_errors($prev);
        $root = $ok ? $doc->getElementById('ml-root') : null;
        if (!$root) {
            foreach ($doc->childNodes as $n) {
                if ($n instanceof \DOMElement && $n->getAttribute('id') === 'ml-root') {
                    $root = $n;
                }
            }
        }
        return $root ? [$doc, $root] : null;
    }

    /** Troca de classes no celular (data-ml-add / data-ml-rm), também quando a tela muda de tamanho. */
    private const CLASS_SCRIPT = '(function(){var q=matchMedia("(max-width: 767.98px)");function a(){var m=q.matches;'
        . 'document.querySelectorAll("[data-ml-add],[data-ml-rm]").forEach(function(e){'
        . '(e.getAttribute("data-ml-add")||"").split(" ").forEach(function(c){if(c)e.classList.toggle(c,m)});'
        . '(e.getAttribute("data-ml-rm")||"").split(" ").forEach(function(c){if(c)e.classList.toggle(c,!m)})})}'
        . 'a();if(!window.__mlOn){window.__mlOn=1;q.addEventListener("change",a)}})();';

    /** Atributos que mudam a estrutura (além de class e style); data-ml* e aria-* (acessibilidade, nada visual: fica o do Desktop) não contam. */
    private static function attrs(\DOMElement $e): array
    {
        $out = [];
        foreach ($e->attributes as $a) {
            $n = $a->nodeName;
            if ($n !== 'class' && $n !== 'style' && !str_starts_with($n, 'data-ml') && !str_starts_with($n, 'aria-')) {
                $out[$n] = $a->nodeValue;
            }
        }
        ksort($out);
        return $out;
    }

    /** Assinatura de um nó para alinhar Desktop × Mobile (tag + id / bloco / elemento do editor / 1ª classe). */
    private static function sig(\DOMNode $n): string
    {
        if (!$n instanceof \DOMElement) {
            return $n->nodeName;
        }
        foreach (['id', 'data-block-id', 'data-ed-type', 'data-cel'] as $a) {
            if ($n->getAttribute($a) !== '') {
                return $n->nodeName . '|' . $a . '=' . $n->getAttribute($a);
            }
        }
        return $n->nodeName . '|' . (preg_split('/\s+/', trim($n->getAttribute('class')))[0] ?? '');
    }

    /**
     * Alinha os filhos (LCS pelas assinaturas): pares [Desktop, Mobile]; [nó, null] = só no Desktop;
     * [null, nó] = só no Mobile. Assim, um elemento que some ou aparece só no celular não desalinha os vizinhos.
     * @return list<array{0: ?\DOMNode, 1: ?\DOMNode}>
     */
    private static function align(array $dk, array $mk): array
    {
        $a = array_map([self::class, 'sig'], $dk);
        $b = array_map([self::class, 'sig'], $mk);
        $n = count($a);
        $m = count($b);
        $L = array_fill(0, $n + 1, array_fill(0, $m + 1, 0));
        for ($i = $n - 1; $i >= 0; $i--) {
            for ($j = $m - 1; $j >= 0; $j--) {
                $L[$i][$j] = $a[$i] === $b[$j] ? $L[$i + 1][$j + 1] + 1 : max($L[$i + 1][$j], $L[$i][$j + 1]);
            }
        }
        $out = [];
        $i = $j = 0;
        while ($i < $n && $j < $m) {
            if ($a[$i] === $b[$j]) {
                $out[] = [$dk[$i++], $mk[$j++]];
            } elseif ($L[$i + 1][$j] >= $L[$i][$j + 1]) {
                $out[] = [$dk[$i++], null];
            } else {
                $out[] = [null, $mk[$j++]];
            }
        }
        for (; $i < $n; $i++) {
            $out[] = [$dk[$i], null];
        }
        for (; $j < $m; $j++) {
            $out[] = [null, $mk[$j]];
        }
        return $out;
    }

    /** Insere a cópia Mobile de um nó depois de $after (ou no começo de $parent). */
    private static function insertMobile(\DOMNode $parent, ?\DOMNode $after, \DOMElement $mn, \DOMDocument $doc, object $state): \DOMNode
    {
        $state->dup = true;
        $copy = $doc->importNode($mn, true);
        self::markCopy($copy, 'm', $doc);
        $ref = $after ? $after->nextSibling : $parent->firstChild;
        $parent->insertBefore($copy, $ref);
        return $copy;
    }

    /** Marca a cópia (d = Desktop, m = Mobile): <style> só no seu tamanho de tela; na Mobile, sem id repetido. */
    private static function markCopy(\DOMElement $e, string $which, \DOMDocument $doc): void
    {
        $media = $which === 'm' ? self::MEDIA : '@media (min-width: 768px)';
        $styles = strtolower($e->nodeName) === 'style' ? [$e] : iterator_to_array($e->getElementsByTagName('style'));
        foreach ($styles as $s) {
            $css = $s->textContent;
            while ($s->firstChild) {
                $s->removeChild($s->firstChild);
            }
            $s->appendChild($doc->createTextNode($media . '{' . $css . '}'));
        }
        if (strtolower($e->nodeName) === 'style') {
            return;
        }
        $e->setAttribute('data-ml-' . $which, '');
        if ($which === 'm') {
            $e->removeAttribute('id');
            foreach ((new \DOMXPath($doc))->query('.//*[@id]', $e) as $n) {
                $n->removeAttribute('id');
            }
        }
    }

    /** Percorre Desktop e Mobile juntos, filho a filho (alinhados por align). */
    private static function walk(\DOMNode $d, \DOMNode $m, \DOMDocument $doc, object $state): void
    {
        $last = null; // último nó do Desktop já tratado (a cópia Mobile entra depois dele)
        foreach (self::align(self::kids($d), self::kids($m)) as [$dn, $mn]) {
            if ($dn === null) { // só no Mobile
                if ($mn instanceof \DOMElement) {
                    $last = self::insertMobile($d, $last, $mn, $doc, $state);
                }
                continue;
            }
            if ($mn === null) { // só no Desktop
                if ($dn instanceof \DOMElement) {
                    $state->dup = true;
                    self::markCopy($dn, 'd', $doc);
                }
                $last = $dn;
                continue;
            }
            $last = $dn;
            if (!$dn instanceof \DOMElement || !$mn instanceof \DOMElement) {
                continue;
            }
            // Outros atributos diferentes (src, hidden, aria…): este elemento sai duas vezes
            if (self::attrs($dn) !== self::attrs($mn)) {
                $state->dup = true;
                self::markCopy($dn, 'd', $doc);
                $last = self::insertMobile($d, $dn, $mn, $doc, $state);
                continue;
            }
            self::pair($dn, $mn, $doc, $state);
        }
    }

    /** Mesmo elemento nos dois: classes, <style> e style="" diferentes; depois, os filhos. */
    private static function pair(\DOMElement $dn, \DOMElement $mn, \DOMDocument $doc, object $state): void
    {
            // Classes diferentes: troca no celular (script no fim do componente)
            $dc = preg_split('/\s+/', trim($dn->getAttribute('class'))) ?: [];
            $mc = preg_split('/\s+/', trim($mn->getAttribute('class'))) ?: [];
            $add = array_values(array_filter(array_diff($mc, $dc)));
            $rm = array_values(array_filter(array_diff($dc, $mc)));
            if ($add || $rm) {
                $state->classes = true;
                if ($add) {
                    $dn->setAttribute('data-ml-add', implode(' ', $add));
                }
                if ($rm) {
                    $dn->setAttribute('data-ml-rm', implode(' ', $rm));
                }
            }
            $tag = strtolower($dn->nodeName);
            if ($tag === 'style') {
                if (trim($dn->textContent) !== trim($mn->textContent)) {
                    $extra = $doc->createElement('style');
                    $extra->appendChild($doc->createTextNode(self::MEDIA . '{' . $mn->textContent . '}'));
                    $dn->parentNode->insertBefore($extra, $dn->nextSibling);
                }
                return;
            }
            if ($tag === 'script') {
                return;
            }
            $ds = self::decls($dn->getAttribute('style'));
            $ms = self::decls($mn->getAttribute('style'));
            if ($ds !== $ms) {
                $set = [];
                foreach ($ms as $p => $v) {
                    if (($ds[$p] ?? null) !== $v) {
                        $set[] = "{$p}:{$v} !important";
                    }
                }
                foreach ($ds as $p => $v) {
                    if (!array_key_exists($p, $ms)) {
                        $set[] = $p . ':' . (str_starts_with($p, '--') ? 'initial' : 'unset') . ' !important';
                    }
                }
                if ($set) {
                    $id = $dn->getAttribute('data-ml');
                    if ($id === '') {
                        $id = $state->prefix . '-' . (++$state->n);
                        $dn->setAttribute('data-ml', $id);
                    }
                    $state->rules[] = '[data-ml="' . $id . '"]{' . implode(';', $set) . '}';
                }
            }
            self::walk($dn, $mn, $doc, $state);
    }

    /** @return list<\DOMNode> filhos sem texto em branco e sem comentários */
    private static function kids(\DOMNode $n): array
    {
        $out = [];
        foreach ($n->childNodes as $c) {
            if ($c instanceof \DOMComment || ($c instanceof \DOMText && trim($c->textContent) === '')) {
                continue;
            }
            $out[] = $c;
        }
        return $out;
    }

    /** @return array<string, string> declarações do style="" (propriedade → valor) */
    private static function decls(string $style): array
    {
        $out = [];
        foreach (preg_split('/;(?![^(]*\))/', $style) ?: [] as $part) {
            $pos = strpos($part, ':');
            if ($pos === false) {
                continue;
            }
            $p = trim(substr($part, 0, $pos));
            if ($p !== '') {
                $out[$p] = trim(substr($part, $pos + 1));
            }
        }
        return $out;
    }
}
