const SIM_NAO = [{ valor: 'sim', rotulo: 'Sim' }, { valor: 'nao', rotulo: 'Não' }];

export const opcoesDe = ({ tipo, opcoes = [] }) => (
  tipo === 'simNao' ? SIM_NAO : opcoes.map((opcao) => (typeof opcao === 'string' ? { valor: opcao, rotulo: opcao } : opcao))
);

export const detalhesDe = ({ detalhe }) => [detalhe].flat().filter(Boolean);

// Os detalhes ("Quais remédios?") só valem quando a pergunta foi respondida com "Sim".
export const detalhesPedidos = (pergunta, respostas) => (respostas[pergunta.id] === 'sim' ? detalhesDe(pergunta) : []);

export const vazia = (resposta) => (Array.isArray(resposta) ? resposta.length === 0 : !String(resposta ?? '').trim());

const perguntasDe = (secoes) => secoes.flatMap(({ perguntas }) => perguntas);

const erroNaPergunta = ({ id, obrigatoria, erro, valida, erroInvalida }, respostas) => {
  if (vazia(respostas[id])) return obrigatoria ? `Informe ${erro}.` : null;
  return valida && !valida(respostas[id]) ? erroInvalida : null;
};

export const primeiroErro = (secoes, respostas) => {
  for (const pergunta of perguntasDe(secoes)) {
    const detalhes = detalhesPedidos(pergunta, respostas).map((detalhe) => ({ ...detalhe, obrigatoria: Boolean(detalhe.erro) }));
    const erro = [pergunta, ...detalhes].map((item) => erroNaPergunta(item, respostas)).find(Boolean);
    if (erro) return erro;
  }
  return null;
};

export const temResposta = (secoes, respostas) => perguntasDe(secoes).some(({ id }) => !vazia(respostas[id]));

export const obrigatoriasRespondidas = (secoes, respostas) => (
  perguntasDe(secoes).filter(({ obrigatoria }) => obrigatoria).every(({ id }) => !vazia(respostas[id]))
);

// { odontologia: {...}, saudeGeral: {...} }, sem as perguntas que ficaram em branco.
export const respostasPorGrupo = (secoes, respostas) => {
  const grupos = {};
  secoes.forEach(({ grupo, perguntas }) => perguntas.forEach((pergunta) => {
    [pergunta, ...detalhesPedidos(pergunta, respostas)]
      .filter(({ id }) => !vazia(respostas[id]))
      .forEach(({ id }) => { grupos[grupo] = { ...grupos[grupo], [id]: respostas[id] }; });
  }));
  return grupos;
};

// O mesmo que respostasPorGrupo, mas tudo junto: { comorbidades: [...], alergias: 'nao' }.
export const somenteRespostasDe = (secoes, respostas) => Object.assign({}, ...Object.values(respostasPorGrupo(secoes, respostas)));
