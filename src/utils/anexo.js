export const ANEXO_ACEITO = '.pdf,.jpg,.jpeg,.png';

const TIPOS_ACEITOS = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const EXTENSOES_ACEITAS = /\.(pdf|jpe?g|png)$/i;
const TAMANHO_MAXIMO_MB = 10;

const tipoAceito = (arquivo) => TIPOS_ACEITOS.has(arquivo.type) || EXTENSOES_ACEITAS.test(arquivo.name);

export const erroNoAnexo = (arquivo) => {
  if (!tipoAceito(arquivo)) return 'Envie um arquivo PDF, JPG ou PNG.';
  if (arquivo.size > TAMANHO_MAXIMO_MB * 1024 * 1024) return `O arquivo deve ter no máximo ${TAMANHO_MAXIMO_MB} MB.`;
  return null;
};
