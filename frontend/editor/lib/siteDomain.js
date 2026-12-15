// Domínio do site para prévias (ex.: resultado do Google no SEO). No computador local vem da Configuração do
// projeto (#ed-boot › domain); publicado, é o próprio endereço aberto.
let cached = null;
export default function siteDomain() {
  const local = ['127.0.0.1', 'localhost', '::1', '[::1]'].includes(window.location.hostname);
  if (!local) return window.location.hostname.replace(/^www\./, '');
  if (cached === null) {
    try { cached = JSON.parse(document.getElementById('ed-boot')?.textContent || '{}').domain || ''; } catch { cached = ''; }
  }
  return cached || 'minhaempresa.com.br';
}
