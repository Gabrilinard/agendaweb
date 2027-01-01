import { AlertTriangle, Baby, Bone, Droplets } from 'lucide-react';
import { formatarDataExibicao } from './formatters';

// Os mesmos tipos que a API devolve, em services/alertasSaude.js.
export const TIPOS_DE_ALERTA = {
  anticoagulante: { rotulo: 'Anticoagulante', icone: Droplets, fundo: '#FEE2E2', cor: '#991B1B' },
  alergia: { rotulo: 'Alergia', icone: AlertTriangle, fundo: '#FEF3C7', cor: '#854D0E' },
  protese: { rotulo: 'Prótese', icone: Bone, fundo: '#E0E7FF', cor: '#3730A3' },
  gestacao: { rotulo: 'Gestação', icone: Baby, fundo: '#FCE7F3', cor: '#9D174D' },
};

// No perfil de saúde, as respostas que viram alerta.
export const PERGUNTAS_DOS_ALERTAS = ['proteses', 'anticoagulantes', 'alergias', 'gestacao'];

const detalheLegivel = ({ tipo, detalhe }) => (
  tipo === 'gestacao' && /^\d+$/.test(detalhe || '') ? `${detalhe} semanas` : detalhe
);

export const textoDoAlerta = (item) => {
  const detalhe = detalheLegivel(item);
  return `${TIPOS_DE_ALERTA[item.tipo].rotulo}${detalhe ? `: ${detalhe}` : ''}`;
};

export const origemDosAlertas = ({ informadoEm, deOutraConsulta }) => (
  `Informado pelo paciente em ${formatarDataExibicao(new Date(informadoEm))}${deOutraConsulta ? ', em outra consulta com você' : ''}.`
);

export const textoDoQueFalta = ({ naoInformados }) => (
  naoInformados.length ? `Não informado: ${naoInformados.map((tipo) => TIPOS_DE_ALERTA[tipo].rotulo.toLowerCase()).join(', ')}.` : ''
);
