import { Activity } from 'lucide-react';
import { COMPLEMENTO_GERAL, MOTIVO_DA_CONSULTA, recadoPara } from './consultaGeral';
import { FAMILIA_E_HABITOS, SAUDE_GERAL } from './saudeGeral';

const LOCAL_DA_DOR = {
  grupo: 'especifico',
  titulo: 'Onde é o problema',
  icone: Activity,
  perguntas: [
    {
      id: 'localDorOuLimitacao', tipo: 'texto', larga: true, obrigatoria: true, rotulo: 'Local da dor ou limitação', erro: 'o local da dor ou limitação',
      exemplo: 'Coluna, joelho, ombro...',
    },
  ],
};

const MAIS_SOBRE_A_DOR = {
  grupo: 'especifico',
  titulo: 'Mais sobre a dor',
  icone: Activity,
  opcional: true,
  perguntas: [
    { id: 'senteDor', tipo: 'simNao', rotulo: 'Sente dor?' },
    { id: 'nivelDor', tipo: 'numero', min: 0, max: 10, rotulo: 'Nível da dor (0 a 10)', exemplo: '0 a 10' },
    { id: 'pioraComMovimento', tipo: 'texto', larga: true, rotulo: 'A dor piora com movimento?' },
    { id: 'dificuldadeAtividadesDia', tipo: 'textoLongo', larga: true, rotulo: 'Tem dificuldade para realizar atividades do dia a dia?' },
    { id: 'lesoesTraumas', tipo: 'textoLongo', larga: true, rotulo: 'Já sofreu lesões ou traumas?' },
    { id: 'fezFisioAntes', tipo: 'simNao', rotulo: 'Já fez fisioterapia antes?' },
    { id: 'diagnostico', tipo: 'texto', rotulo: 'Possui diagnóstico? Qual?', exemplo: 'Hérnia de disco, tendinite...' },
  ],
};

export const FISIOTERAPIA = {
  tipoFormulario: 'saude_geral',
  tipoProfissional: 'fisioterapeuta',
  tipoAtendimento: 'fisioterapia',
  secoes: [MOTIVO_DA_CONSULTA, LOCAL_DA_DOR, SAUDE_GERAL, MAIS_SOBRE_A_DOR, FAMILIA_E_HABITOS, ...COMPLEMENTO_GERAL, recadoPara('o fisioterapeuta')],
};
