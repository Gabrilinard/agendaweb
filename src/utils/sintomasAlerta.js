// O servidor confere os mesmos ids (src/constants/sintomasAlerta.js da API).
// Mudou a lista ou o sentido de uma pergunta: aumente a versão nos dois lados.
const VERSAO = 1;

export const RISCO_DE_SE_MACHUCAR = 'risco_de_se_machucar';

export const SINTOMAS_ALERTA = [
  { id: 'dor_no_peito', texto: 'Dor ou aperto forte no peito' },
  { id: 'falta_de_ar', texto: 'Falta de ar forte, lábios roxos ou dificuldade para falar por falta de ar' },
  { id: 'sangramento', texto: 'Sangramento que não para' },
  { id: 'desmaio_convulsao', texto: 'Desmaio ou convulsão' },
  { id: 'sinais_de_avc', texto: 'Rosto caído, fraqueza de um lado do corpo, fala enrolada ou confusão repentina' },
  { id: 'batida_na_cabeca', texto: 'Batida forte na cabeça' },
  { id: 'dor_de_cabeca_subita', texto: 'Dor de cabeça súbita e muito forte, ou com nuca dura e febre' },
  { id: 'perda_de_visao', texto: 'Perda súbita da visão ou visão dupla' },
  { id: 'alergia_grave', texto: 'Inchaço na boca, na língua ou na garganta depois de alergia' },
  { id: 'envenenamento', texto: 'Envenenamento ou ingestão de remédio em excesso' },
  { id: 'ferimento_grave', texto: 'Queimadura grave, choque elétrico ou acidente com ferimento grave' },
  { id: 'gestante_em_risco', texto: 'Gestante com sangramento intenso, dor no peito ou falta de ar' },
  { id: RISCO_DE_SE_MACHUCAR, texto: 'Pensamento de se machucar ou tirar a própria vida' },
];

export const respostasSemSintomas = () => ({
  versao: VERSAO,
  respostas: Object.fromEntries(SINTOMAS_ALERTA.map(({ id }) => [id, false])),
});
