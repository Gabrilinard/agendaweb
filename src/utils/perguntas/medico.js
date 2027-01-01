import { Stethoscope } from 'lucide-react';
import { COMPLEMENTO_GERAL, MOTIVO_DA_CONSULTA, recadoPara } from './consultaGeral';
import { FAMILIA_E_HABITOS, SAUDE_GERAL } from './saudeGeral';

const INFORMACOES_MEDICAS = {
  grupo: 'especifico',
  titulo: 'Informações médicas',
  icone: Stethoscope,
  opcional: true,
  perguntas: [
    { id: 'jaPassouAntes', tipo: 'simNao', rotulo: 'Já passou por esse problema antes?' },
    { id: 'acompanhamentoOutroMedico', tipo: 'simNao', rotulo: 'Está em acompanhamento com outro médico?' },
    { id: 'examesRecentes', tipo: 'simNao', rotulo: 'Possui exames recentes?' },
    { id: 'vacinacaoEmDia', tipo: 'simNao', rotulo: 'Vacinação em dia?' },
  ],
};

export const MEDICO = {
  tipoFormulario: 'saude_geral',
  tipoProfissional: 'medico',
  tipoAtendimento: 'medico',
  secoes: [MOTIVO_DA_CONSULTA, SAUDE_GERAL, INFORMACOES_MEDICAS, FAMILIA_E_HABITOS, ...COMPLEMENTO_GERAL, recadoPara('o médico')],
};
