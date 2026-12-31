import { AlertCircle, ClipboardList, Smile } from 'lucide-react';
import { dataPassadaValida, FAMILIA_E_HABITOS, SAUDE_GERAL, SOBRE_VOCE } from './saudeGeral';

const grupo = 'odontologia';

const SAUDE_BUCAL = {
  grupo,
  titulo: 'Saúde Bucal',
  icone: Smile,
  perguntas: [
    { id: 'motivoConsulta', tipo: 'textoLongo', obrigatoria: true, rotulo: 'Motivo da consulta', erro: 'o motivo da consulta', exemplo: 'Dor, limpeza, estética, etc.' },
    {
      id: 'escovacaoFrequencia', tipo: 'escolha', obrigatoria: true, rotulo: 'Frequência de escovação diária', erro: 'a frequência de escovação diária',
      opcoes: [
        { valor: '1x', rotulo: '1x ao dia' }, { valor: '2x', rotulo: '2x ao dia' },
        { valor: '3x', rotulo: '3x ao dia' }, { valor: '4x_ou_mais', rotulo: '4x ou mais' },
      ],
    },
    { id: 'dor', tipo: 'simNao', obrigatoria: true, rotulo: 'Sente dor nos dentes ou gengiva?', erro: 'se sente dor nos dentes ou gengiva' },
    { id: 'sangramento', tipo: 'simNao', obrigatoria: true, rotulo: 'Sangramento gengival?', erro: 'se há sangramento gengival' },
    { id: 'sensibilidade', tipo: 'simNao', obrigatoria: true, rotulo: 'Sensibilidade (frio / quente)?', erro: 'se há sensibilidade a frio ou quente' },
    { id: 'fioDental', tipo: 'simNao', obrigatoria: true, rotulo: 'Uso de fio dental', erro: 'se usa fio dental' },
  ],
};

const HISTORICO = {
  grupo,
  titulo: 'Histórico Odontológico',
  icone: ClipboardList,
  perguntas: [
    {
      id: 'ultimaConsulta', tipo: 'data', obrigatoria: true, rotulo: 'Última consulta ao dentista', erro: 'a data da última consulta ao dentista',
      valida: dataPassadaValida,
      erroInvalida: 'Informe uma data válida para a última consulta ao dentista (não pode ser no futuro nem excessivamente antiga).',
    },
    { id: 'tratamentoCanal', tipo: 'simNao', obrigatoria: true, rotulo: 'Já fez tratamento de canal?', erro: 'se já fez tratamento de canal' },
    { id: 'aparelhoOrto', tipo: 'simNao', obrigatoria: true, rotulo: 'Uso de aparelho ortodôntico', erro: 'se usa aparelho ortodôntico' },
    { id: 'bruxismo', tipo: 'simNao', obrigatoria: true, rotulo: 'Bruxismo (ranger os dentes)', erro: 'se possui bruxismo' },
  ],
};

const CUIDADOS = {
  grupo,
  titulo: 'Informações Importantes',
  icone: AlertCircle,
  perguntas: [
    {
      id: 'alergiaAnestesia', tipo: 'simNao', obrigatoria: true, rotulo: 'Alergia a anestesia?', erro: 'se possui alergia a anestesia',
      detalhe: { id: 'alergiaAnestesiaDetalhe', rotulo: 'A qual anestesia?', erro: 'a qual anestesia tem alergia' },
    },
    {
      id: 'anticoagulantes', tipo: 'simNao', obrigatoria: true, rotulo: 'Uso de medicamentos anticoagulantes', erro: 'se usa medicamentos anticoagulantes',
      detalhe: { id: 'anticoagulantesDetalhe', rotulo: 'Quais anticoagulantes?', erro: 'quais anticoagulantes utiliza' },
    },
    { id: 'problemasCardiacos', tipo: 'simNao', obrigatoria: true, rotulo: 'Problemas cardíacos', erro: 'se possui problemas cardíacos' },
  ],
};

export const PERGUNTAS_ODONTOLOGIA = [SAUDE_BUCAL, HISTORICO, CUIDADOS, SAUDE_GERAL, FAMILIA_E_HABITOS, SOBRE_VOCE];
