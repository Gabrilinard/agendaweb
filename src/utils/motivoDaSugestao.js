import { formatarDataExibicao, parseDia } from './formatters';

const MS_POR_DIA = 24 * 60 * 60 * 1000;

export const motivoDaSugestao = ({ is_urgente: urgente, descricao_urgencia: descricao, dia }, diaDaVaga) => {
  if (urgente) return `Pediu urgência${descricao ? `: ${descricao}` : ''}`;
  const dias = Math.round((parseDia(dia) - parseDia(diaDaVaga)) / MS_POR_DIA);
  return `Tem consulta em ${formatarDataExibicao(dia)}. Nesta vaga, seria ${dias} ${dias === 1 ? 'dia' : 'dias'} antes.`;
};
