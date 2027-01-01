const IGNORAR = 'script, style, svg, [aria-hidden="true"], [data-nao-ler]';
const CAMPOS = 'input, select, textarea';
const EMBUTIDOS = new Set(['inline', 'inline-block', 'inline-flex', 'contents']);

const valorDoCampo = (campo) => {
  if (['password', 'file', 'hidden'].includes(campo.type)) return '';
  if (['checkbox', 'radio'].includes(campo.type)) return campo.checked ? 'marcado' : 'não marcado';
  if (campo.tagName === 'SELECT') return campo.selectedOptions[0]?.text || '';
  return campo.value;
};

const blocoDe = (elemento) => {
  let bloco = elemento;
  while (bloco.parentElement && EMBUTIDOS.has(getComputedStyle(bloco).display)) bloco = bloco.parentElement;
  return bloco;
};

const visivel = (elemento) => elemento.checkVisibility?.({ visibilityProperty: true }) ?? elemento.getClientRects().length > 0;

const aceitar = (no) => {
  if (no.parentElement?.closest(CAMPOS)) return NodeFilter.FILTER_REJECT;
  if (no.nodeType === Node.TEXT_NODE) return no.data.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
  if (no.matches(IGNORAR) || !visivel(no)) return NodeFilter.FILTER_REJECT;
  return no.matches(CAMPOS) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
};

// Devolve os trechos na ordem da tela, um por bloco, para a voz fazer pausa entre eles.
export const trechosDaTela = (raiz) => {
  const trechos = [];
  const nos = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, aceitar);
  let blocoAtual = null;
  while (nos.nextNode()) {
    const no = nos.currentNode;
    const campo = no.nodeType === Node.ELEMENT_NODE;
    const texto = (campo ? valorDoCampo(no) : no.data).replace(/\s+/g, ' ').trim();
    const bloco = campo ? no : blocoDe(no.parentElement);
    if (!texto) continue;
    if (bloco === blocoAtual) trechos.push(`${trechos.pop()} ${texto}`);
    else trechos.push(texto);
    blocoAtual = bloco;
  }
  return trechos;
};
