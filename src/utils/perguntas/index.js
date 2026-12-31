import { PERGUNTAS_ODONTOLOGIA } from './odontologia';
import { NENHUMA } from './saudeGeral';

export { NENHUMA };

const SIM_NAO = [{ valor: 'sim', rotulo: 'Sim' }, { valor: 'nao', rotulo: 'Não' }];

export const opcoesDe = ({ tipo, opcoes = [] }) => (
  tipo === 'simNao' ? SIM_NAO : opcoes.map((opcao) => (typeof opcao === 'string' ? { valor: opcao, rotulo: opcao } : opcao))
);

const vazia = (resposta) => (Array.isArray(resposta) ? resposta.length === 0 : !String(resposta ?? '').trim());

const erroNaPergunta = ({ id, obrigatoria, erro, detalhe, valida, erroInvalida }, respostas) => {
  if (vazia(respostas[id])) return obrigatoria ? `Informe ${erro}.` : null;
  if (valida && !valida(respostas[id])) return erroInvalida;
  if (detalhe && respostas[id] === 'sim' && vazia(respostas[detalhe.id])) return `Informe ${detalhe.erro}.`;
  return null;
};

export const primeiroErro = (secoes, respostas) => {
  for (const pergunta of secoes.flatMap(({ perguntas }) => perguntas)) {
    const erro = erroNaPergunta(pergunta, respostas);
    if (erro) return erro;
  }
  return null;
};

// { odontologia: {...}, saudeGeral: {...} }, sem as perguntas que ficaram em branco.
export const respostasPorGrupo = (secoes, respostas) => {
  const grupos = {};
  secoes.forEach(({ grupo, perguntas }) => perguntas.forEach(({ id, detalhe }) => {
    const ids = detalhe && respostas[id] === 'sim' ? [id, detalhe.id] : [id];
    ids.filter((chave) => !vazia(respostas[chave])).forEach((chave) => {
      grupos[grupo] = { ...grupos[grupo], [chave]: respostas[chave] };
    });
  }));
  return grupos;
};

const TITULOS = { odontologia: 'Odontologia', saudeGeral: 'Saúde geral', familiaEHabitos: 'Família e hábitos', sobreVoce: 'Sobre o paciente' };

const PERGUNTAS_POR_GRUPO = PERGUNTAS_ODONTOLOGIA.reduce((grupos, { grupo, perguntas }) => ({
  ...grupos,
  [grupo]: [...(grupos[grupo] || []), ...perguntas.flatMap(({ detalhe, ...pergunta }) => (detalhe ? [pergunta, detalhe] : [pergunta]))],
}), {});

export const tituloDoGrupo = (grupo) => TITULOS[grupo];

const buscarPergunta = (grupo, id) => PERGUNTAS_POR_GRUPO[grupo]?.find((pergunta) => pergunta.id === id);

export const rotuloDaPergunta = (grupo, id) => buscarPergunta(grupo, id)?.rotulo.replace(' (opcional)', '');

export const rotuloDaResposta = (grupo, id, resposta) => {
  const pergunta = buscarPergunta(grupo, id);
  return (pergunta && opcoesDe(pergunta).find(({ valor }) => valor === resposta)?.rotulo) || resposta;
};

// Na mesma ordem do formulário (sem grupo, ordena os próprios grupos); o que não está na lista vai para o fim.
export const ordenarRespostas = (grupo, entradas) => {
  const ordem = grupo ? PERGUNTAS_POR_GRUPO[grupo]?.map(({ id }) => id) : Object.keys(PERGUNTAS_POR_GRUPO);
  if (!ordem) return entradas;
  const posicao = ([id]) => (ordem.includes(id) ? ordem.indexOf(id) : ordem.length);
  return [...entradas].sort((a, b) => posicao(a) - posicao(b));
};
