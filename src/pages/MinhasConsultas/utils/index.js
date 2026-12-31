import { formatarDataExibicao } from '../../../utils/formatters';
import { ordenarRespostas, rotuloDaPergunta, rotuloDaResposta, tituloDoGrupo } from '../../../utils/perguntas';
import { MUTED } from '../styles';

export const humanize = (key) =>
  key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());

const SKIP_KEYS = new Set(['createdAt', 'profissional', 'tipoProfissional', 'tipoAtendimento', 'reservaIds', 'paciente']);

const respostaLegivel = (grupo, id, valor) => {
  if (Array.isArray(valor)) return valor.join(', ');
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return formatarDataExibicao(valor);
  return String(rotuloDaResposta(grupo, id, valor));
};

export const flattenConteudo = (obj, grupo) => {
  const entries = [];
  for (const [key, val] of ordenarRespostas(grupo, Object.entries(obj || {}))) {
    if (SKIP_KEYS.has(key)) continue;
    const pergunta = rotuloDaPergunta(grupo, key) || humanize(key);
    const label = grupo ? `${tituloDoGrupo(grupo) || humanize(grupo)} › ${pergunta}` : pergunta;
    if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
      entries.push(...flattenConteudo(val, key));
    } else if (typeof val === 'boolean') {
      if (val) entries.push({ label, value: 'Sim' });
    } else if (val !== '' && val !== null && val !== undefined) {
      entries.push({ label, value: respostaLegivel(grupo, key, val) });
    }
  }
  return entries;
};

export const statusStyle = (status) => {
  switch (status) {
    case 'confirmado':                      return { bg: '#D4F0DE', color: '#1A5C3C', label: 'Confirmada' };
    case 'pendente':                        return { bg: '#FEF0CC', color: '#A05800', label: 'Aguardando confirmação' };
    case 'aguardando_confirmacao_paciente': return { bg: '#FEE2CC', color: '#C2410C', label: 'Novo horário proposto' };
    case 'atendido':                        return { bg: '#D4F0DE', color: '#1A5C3C', label: 'Realizada' };
    case 'cancelado':
    case 'negado':                          return { bg: '#FDDEDE', color: '#C53030', label: 'Cancelada' };
    case 'ausente':                         return { bg: '#FDDEDE', color: '#C53030', label: 'Não compareceu' };
    default:                                return { bg: '#EDEAE4', color: MUTED, label: status };
  }
};

export const getToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};
