import { FORMULARIOS } from './formularios';
import { PERGUNTAS_ANTIGAS } from './perguntasAntigas';
import { detalhesDe, detalhesPedidos, opcoesDe, vazia } from './respostas';

const TITULOS = {
  geral: 'Motivo da consulta',
  historicoSaude: 'Histórico de saúde',
  medicamentosAlergias: 'Medicamentos e alergias',
  habitosVida: 'Hábitos de vida',
  saudeEmocional: 'Saúde emocional',
  especifico: 'Sobre o atendimento',
  comunicacao: 'Comunicação e fala',
  audicao: 'Audição',
  funcoesOrais: 'Funções orais',
  crianca: 'Desenvolvimento (se criança)',
  nutricao: 'Nutrição',
  odontologia: 'Odontologia',
  motivoBusca: 'Motivo da busca',
  historicoPsicologico: 'Histórico psicológico',
  medicamentos: 'Medicamentos psiquiátricos',
  contextoVida: 'Contexto de vida',
  trauma: 'Eventos e experiências',
  objetivos: 'Objetivos com a terapia',
  saudeGeral: 'Saúde geral',
  familiaEHabitos: 'Família e hábitos',
  sobreVoce: 'Sobre o paciente',
  recado: 'Observações',
};

const secoes = [...Object.values(FORMULARIOS).flatMap((formulario) => formulario.secoes), ...PERGUNTAS_ANTIGAS];

const PERGUNTAS_POR_GRUPO = secoes.reduce((grupos, { grupo, perguntas }) => ({
  ...grupos,
  [grupo]: [...(grupos[grupo] || []), ...perguntas.flatMap((pergunta) => [pergunta, ...detalhesDe(pergunta)])],
}), {});

const ORDEM_DOS_GRUPOS = Object.keys(TITULOS);

export const tituloDoGrupo = (grupo) => TITULOS[grupo];

const buscarPergunta = (grupo, id) => PERGUNTAS_POR_GRUPO[grupo]?.find((pergunta) => pergunta.id === id);

export const rotuloDaPergunta = (grupo, id) => buscarPergunta(grupo, id)?.rotulo.replace(' (opcional)', '');

export const rotuloDaResposta = (grupo, id, resposta) => {
  const pergunta = buscarPergunta(grupo, id);
  return (pergunta && opcoesDe(pergunta).find(({ valor }) => valor === resposta)?.rotulo) || resposta;
};

// Na mesma ordem do formulário (sem grupo, ordena os próprios grupos); o que não está na lista vai para o fim.
export const ordenarRespostas = (grupo, entradas) => {
  const ordem = grupo ? PERGUNTAS_POR_GRUPO[grupo]?.map(({ id }) => id) : ORDEM_DOS_GRUPOS;
  if (!ordem) return entradas;
  const posicao = ([id]) => (ordem.includes(id) ? ordem.indexOf(id) : ordem.length);
  return [...entradas].sort((a, b) => posicao(a) - posicao(b));
};

const respostaPorExtenso = (pergunta, resposta) => (
  [resposta].flat().map((valor) => opcoesDe(pergunta).find((opcao) => opcao.valor === valor)?.rotulo || valor).join(', ')
);

export const resumoDasRespostas = (secoesDoResumo, respostas) => secoesDoResumo
  .flatMap(({ perguntas }) => perguntas)
  .flatMap((pergunta) => [pergunta, ...detalhesPedidos(pergunta, respostas)])
  .filter(({ id }) => !vazia(respostas[id]))
  .map((pergunta) => ({
    id: pergunta.id,
    rotulo: pergunta.rotulo.replace(' (opcional)', ''),
    resposta: respostaPorExtenso(pergunta, respostas[pergunta.id]),
  }));
