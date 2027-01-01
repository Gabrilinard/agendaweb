import { AlertCircle, ClipboardList, Smile } from 'lucide-react';
import { recadoPara } from './consultaGeral';
import { dataPassadaValida, FAMILIA_E_HABITOS, SAUDE_GERAL, SOBRE_VOCE } from './saudeGeral';

const grupo = 'odontologia';

const MOTIVO = {
  grupo,
  titulo: 'Motivo da consulta',
  icone: Smile,
  perguntas: [
    { id: 'motivoConsulta', tipo: 'textoLongo', larga: true, obrigatoria: true, rotulo: 'Motivo da consulta', erro: 'o motivo da consulta', exemplo: 'Dor, limpeza, estética, etc.' },
    { id: 'dor', tipo: 'simNao', obrigatoria: true, rotulo: 'Sente dor nos dentes ou gengiva?', erro: 'se sente dor nos dentes ou gengiva' },
    {
      id: 'alergiaAnestesia', tipo: 'simNao', obrigatoria: true, rotulo: 'Alergia a anestesia?', erro: 'se possui alergia a anestesia',
      detalhe: { id: 'alergiaAnestesiaDetalhe', rotulo: 'A qual anestesia?', erro: 'a qual anestesia tem alergia' },
    },
  ],
};

const SAUDE_BUCAL = {
  grupo,
  titulo: 'Saúde bucal',
  icone: AlertCircle,
  opcional: true,
  perguntas: [
    {
      id: 'escovacaoFrequencia', tipo: 'escolha', rotulo: 'Frequência de escovação diária',
      opcoes: [
        { valor: '1x', rotulo: '1x ao dia' }, { valor: '2x', rotulo: '2x ao dia' },
        { valor: '3x', rotulo: '3x ao dia' }, { valor: '4x_ou_mais', rotulo: '4x ou mais' },
      ],
    },
    { id: 'fioDental', tipo: 'simNao', rotulo: 'Uso de fio dental' },
    { id: 'sangramento', tipo: 'simNao', rotulo: 'Sangramento gengival?' },
    { id: 'sensibilidade', tipo: 'simNao', rotulo: 'Sensibilidade (frio / quente)?' },
  ],
};

const HISTORICO = {
  grupo,
  titulo: 'Histórico odontológico',
  icone: ClipboardList,
  opcional: true,
  perguntas: [
    {
      id: 'ultimaConsulta', tipo: 'data', rotulo: 'Última consulta ao dentista',
      valida: dataPassadaValida,
      erroInvalida: 'Informe uma data válida para a última consulta ao dentista (não pode ser no futuro nem excessivamente antiga).',
    },
    { id: 'tratamentoCanal', tipo: 'simNao', rotulo: 'Já fez tratamento de canal?' },
    { id: 'aparelhoOrto', tipo: 'simNao', rotulo: 'Uso de aparelho ortodôntico' },
    { id: 'bruxismo', tipo: 'simNao', rotulo: 'Bruxismo (ranger os dentes)' },
  ],
};

export const ODONTOLOGIA = {
  tipoFormulario: 'dentista',
  mensagem: 'Formulário odontológico enviado com sucesso!',
  secoes: [MOTIVO, SAUDE_GERAL, SAUDE_BUCAL, HISTORICO, FAMILIA_E_HABITOS, SOBRE_VOCE, recadoPara('o dentista')],
};
