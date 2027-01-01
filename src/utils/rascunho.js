const PREFIXO = 'rascunho_formulario_';
const VALIDADE_MS = 24 * 60 * 60 * 1000;

const comArmazenamento = (acao) => {
  try {
    return acao(window.localStorage);
  } catch {
    return null;
  }
};

const ler = (armazenamento, chave) => {
  const { salvoEm, ...rascunho } = JSON.parse(armazenamento.getItem(chave) || '{}');
  return Date.now() - salvoEm < VALIDADE_MS ? rascunho : null;
};

const apagarOnde = (armazenamento, condicao) => (
  Object.keys(armazenamento).filter((chave) => chave.startsWith(PREFIXO) && condicao(chave)).forEach((chave) => armazenamento.removeItem(chave))
);

export const chaveDoRascunho = (usuarioId, tipo, profissionalId) => `${PREFIXO}${usuarioId}_${tipo}_${profissionalId}`;

export const guardarRascunho = (chave, rascunho) => comArmazenamento((armazenamento) => (
  armazenamento.setItem(chave, JSON.stringify({ ...rascunho, salvoEm: Date.now() }))
));

export const lerRascunho = (chave) => comArmazenamento((armazenamento) => ler(armazenamento, chave));

export const apagarRascunho = (chave) => comArmazenamento((armazenamento) => armazenamento.removeItem(chave));

export const apagarRascunhos = () => comArmazenamento((armazenamento) => apagarOnde(armazenamento, () => true));

// São respostas de saúde: não ficam no aparelho depois do prazo.
export const apagarRascunhosVencidos = () => comArmazenamento((armazenamento) => (
  apagarOnde(armazenamento, (chave) => !ler(armazenamento, chave))
));
