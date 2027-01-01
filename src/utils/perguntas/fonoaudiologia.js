import { Brain, Ear, MessageCircle, Stethoscope } from 'lucide-react';
import { COMPLEMENTO_GERAL, MOTIVO_DA_CONSULTA, recadoPara } from './consultaGeral';
import { FAMILIA_E_HABITOS, saudeGeralCom } from './saudeGeral';

const CRIANCA = {
  grupo: 'crianca',
  titulo: 'Desenvolvimento (se criança)',
  icone: Brain,
  perguntas: [
    {
      id: 'ehCrianca', tipo: 'simNao', obrigatoria: true, rotulo: 'É criança?', erro: 'se é criança',
      detalhe: [
        { id: 'idadeComecouFalar', tipo: 'texto', rotulo: 'Idade que começou a falar', erro: 'a idade que começou a falar' },
        { id: 'linguagemAdequada', tipo: 'simNao', rotulo: 'Desenvolvimento da linguagem adequado?', erro: 'se o desenvolvimento da linguagem é adequado' },
      ],
    },
  ],
};

const COMUNICACAO = {
  grupo: 'comunicacao',
  titulo: 'Comunicação e fala',
  icone: MessageCircle,
  opcional: true,
  perguntas: [
    { id: 'dificuldadeFala', tipo: 'simNao', rotulo: 'Dificuldade na fala?' },
    { id: 'trocaOmissao', tipo: 'simNao', rotulo: 'Troca ou omissão de letras?' },
    { id: 'dificuldadeCompreensao', tipo: 'simNao', rotulo: 'Dificuldade de compreensão?' },
  ],
};

const AUDICAO = {
  grupo: 'audicao',
  titulo: 'Audição',
  icone: Ear,
  opcional: true,
  perguntas: [
    { id: 'suspeitaPerdaAuditiva', tipo: 'simNao', rotulo: 'Suspeita de perda auditiva?' },
    { id: 'exameAuditivo', tipo: 'simNao', rotulo: 'Já realizou exame auditivo?' },
  ],
};

const FUNCOES_ORAIS = {
  grupo: 'funcoesOrais',
  titulo: 'Funções orais',
  icone: Stethoscope,
  opcional: true,
  perguntas: [
    { id: 'mastigarEngolir', tipo: 'simNao', rotulo: 'Dificuldade para mastigar ou engolir?' },
    { id: 'respiraPelaBoca', tipo: 'simNao', rotulo: 'Respira pela boca?' },
  ],
};

export const FONOAUDIOLOGIA = {
  tipoFormulario: 'saude_geral',
  tipoProfissional: 'fonoaudiologo',
  tipoAtendimento: 'fonoaudiologia',
  secoes: [
    MOTIVO_DA_CONSULTA, CRIANCA, saudeGeralCom('comorbidades', 'outraComorbidade', 'cirurgias', 'medicamentos', 'alergias'),
    COMUNICACAO, AUDICAO, FUNCOES_ORAIS, FAMILIA_E_HABITOS, ...COMPLEMENTO_GERAL, recadoPara('o fonoaudiólogo'),
  ],
};
