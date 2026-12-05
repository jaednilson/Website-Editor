<?php
/**
 * Componente Site — configurações globais (cores, fontes, largura, CSS global).
 * Só variáveis CSS: fica logo depois do header, então vale mais que tokens.css e que a cor do logo.
 * @var array $data      conteúdo normalizado (SiteSchema)
 * @var bool  $editable  usuário master logado: o editor troca este bloco na prévia
 */
use App\Content\SiteSchema;

?>
<div class="site-settings" hidden<?= $editable ? ed_attrs(['component' => 'site']) : '' ?>><style><?= SiteSchema::css($data) ?></style></div>
