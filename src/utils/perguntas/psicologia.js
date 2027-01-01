import { Brain, Heart, MessageCircle, Pill, Shield, Target, Users } from 'lucide-react';
import { recadoPara } from './consultaGeral';
import { saudeGeralCom } from './saudeGeral';

const INTENSIDADES = [
  { valor: 'ausente', rotulo: 'Ausente' }, { valor: 'leve', rotulo: 'Leve' },
  { valor: 'moderado', rotulo: 'Moderado' }, { valor: 'intenso', rotulo: 'Intenso' },
];

const MOTIVO = {
  grupo: 'motivoBusca',
  titulo: 'Motivo da busca',
  icone: Brain,
  perguntas: [
    {
      id: 'motivoPrincipal', tipo: 'textoLongo', larga: true, obrigatoria: true, rotulo: 'O que te trouxe a buscar atendimento psicológico?',
      erro: 'o motivo da busca por atendimento', exemplo: 'Descreva com suas palavras o que está sentindo ou vivenciando...',
    },
    {
      id: 'tempoSintomas', tipo: 'texto', obrigatoria: true, rotulo: 'Há quanto tempo está vivenciando isso?', erro: 'há quanto tempo está vivenciando isso',
      exemplo: 'Ex: 2 semanas, 6 meses, alguns anos...',
    },
    {
      id: 'intensidade', tipo: 'escolha', obrigatoria: true, rotulo: 'Qual o impacto disso no seu dia a dia?', erro: 'o impacto disso no seu dia a dia',
      opcoes: [
        { valor: 'leve', rotulo: 'Leve — consigo funcionar normalmente' },
        { valor: 'moderado', rotulo: 'Moderado — afeta algumas áreas da minha vida' },
        { valor: 'intenso', rotulo: 'Intenso — compromete bastante meu dia a dia' },
        { valor: 'muito_intenso', rotulo: 'Muito intenso — estou em sofrimento significativo' },
      ],
    },
  ],
};

const TERAPIA_ANTERIOR = {
  grupo: 'historicoPsicologico',
  titulo: 'Terapia anterior',
  icone: Shield,
  perguntas: [
    {
      id: 'jaFezTerapia', tipo: 'simNao', obrigatoria: true, rotulo: 'Já fez terapia antes?', erro: 'se já fez terapia antes',
      detalhe: [
        { id: 'tempoTerapiaAnterior', tipo: 'texto', rotulo: 'Por quanto tempo? (opcional)', exemplo: 'Ex: 6 meses, 2 anos...' },
        { id: 'motivoEncerramento', tipo: 'texto', rotulo: 'Por que encerrou o atendimento anterior? (opcional)' },
      ],
    },
  ],
};

const DIAGNOSTICO = {
  grupo: 'historicoPsicologico',
  titulo: 'Diagnóstico',
  icone: Shield,
  opcional: true,
  perguntas: [
    {
      id: 'diagnosticoPrevio', tipo: 'escolha', rotulo: 'Possui algum diagnóstico psicológico ou psiquiátrico?',
      opcoes: [{ valor: 'sim', rotulo: 'Sim' }, { valor: 'nao', rotulo: 'Não' }, { valor: 'suspeita', rotulo: 'Tenho suspeita, mas sem diagnóstico' }],
      detalhe: { id: 'diagnosticoQual', tipo: 'texto', rotulo: 'Qual diagnóstico?', exemplo: 'Ansiedade, depressão, TDAH, TOC...' },
    },
  ],
};

const PSIQUIATRIA = {
  grupo: 'medicamentos',
  titulo: 'Medicamentos psiquiátricos',
  icone: Pill,
  opcional: true,
  perguntas: [
    {
      id: 'usaMedicamentoPsiq', tipo: 'simNao', rotulo: 'Usa algum medicamento psiquiátrico atualmente?',
      detalhe: { id: 'medicamentoPsiqDetalhe', tipo: 'texto', rotulo: 'Quais? (se souber as dosagens)', exemplo: 'Ex: Sertralina 50mg...' },
    },
    { id: 'acompanhamentoPsiquiatra', tipo: 'simNao', rotulo: 'Está em acompanhamento com psiquiatra?' },
  ],
};

const SAUDE_EMOCIONAL = {
  grupo: 'saudeEmocional',
  titulo: 'Saúde emocional atual',
  icone: Heart,
  opcional: true,
  perguntas: [
    { id: 'nivelAnsiedade', tipo: 'escolha', rotulo: 'Nível de ansiedade', opcoes: INTENSIDADES },
    { id: 'nivelDepressao', tipo: 'escolha', rotulo: 'Nível de tristeza / depressão', opcoes: INTENSIDADES },
    {
      id: 'qualidadeSono', tipo: 'escolha', rotulo: 'Qualidade do sono',
      opcoes: [
        { valor: 'boa', rotulo: 'Boa' }, { valor: 'regular', rotulo: 'Regular' },
        { valor: 'ruim', rotulo: 'Ruim — dificuldade para dormir ou acordar cedo' },
        { valor: 'muito_ruim', rotulo: 'Muito ruim — insônia ou sono excessivo' },
      ],
    },
    {
      id: 'nivelEstresse', tipo: 'escolha', rotulo: 'Nível de estresse',
      opcoes: [{ valor: 'baixo', rotulo: 'Baixo' }, { valor: 'medio', rotulo: 'Médio' }, { valor: 'alto', rotulo: 'Alto' }, { valor: 'muito_alto', rotulo: 'Muito alto' }],
    },
    {
      id: 'autoestima', tipo: 'escolha', rotulo: 'Como está sua autoestima?',
      opcoes: [{ valor: 'boa', rotulo: 'Boa' }, { valor: 'regular', rotulo: 'Regular' }, { valor: 'baixa', rotulo: 'Baixa' }, { valor: 'muito_baixa', rotulo: 'Muito baixa' }],
    },
    {
      id: 'pensamentosNegativoRecorrente', tipo: 'escolha', rotulo: 'Tem pensamentos negativos recorrentes?',
      opcoes: [
        { valor: 'nao', rotulo: 'Não' }, { valor: 'raramente', rotulo: 'Raramente' },
        { valor: 'frequentemente', rotulo: 'Frequentemente' }, { valor: 'quase_sempre', rotulo: 'Quase sempre' },
      ],
    },
  ],
};

const CONTEXTO = {
  grupo: 'contextoVida',
  titulo: 'Contexto de vida',
  icone: Users,
  opcional: true,
  perguntas: [
    {
      id: 'situacaoTrabalho', tipo: 'escolha', rotulo: 'Situação profissional',
      opcoes: [
        { valor: 'empregado', rotulo: 'Empregado(a)' }, { valor: 'autonomo', rotulo: 'Autônomo(a) / Freelancer' },
        { valor: 'desempregado', rotulo: 'Desempregado(a)' }, { valor: 'estudante', rotulo: 'Estudante' },
        { valor: 'aposentado', rotulo: 'Aposentado(a)' }, { valor: 'licenca', rotulo: 'De licença' },
      ],
    },
    {
      id: 'relacionamentoFamiliar', tipo: 'escolha', rotulo: 'Como está seu relacionamento familiar?',
      opcoes: [
        { valor: 'muito_bom', rotulo: 'Muito bom' }, { valor: 'bom', rotulo: 'Bom' }, { valor: 'regular', rotulo: 'Regular' },
        { valor: 'ruim', rotulo: 'Ruim / Conflituoso' }, { valor: 'distante', rotulo: 'Distante / Sem contato' },
      ],
    },
    {
      id: 'relacionamentoSocial', tipo: 'escolha', rotulo: 'Tem rede de apoio social (amigos, colegas)?',
      opcoes: [
        { valor: 'sim_forte', rotulo: 'Sim, tenho boas amizades' }, { valor: 'sim_limitada', rotulo: 'Sim, mas é limitada' },
        { valor: 'nao', rotulo: 'Não / Sinto-me isolado(a)' },
      ],
    },
    {
      id: 'relacaoAmorosa', tipo: 'escolha', rotulo: 'Está em relacionamento amoroso?',
      opcoes: [
        { valor: 'sim_bem', rotulo: 'Sim, está bem' }, { valor: 'sim_dificuldades', rotulo: 'Sim, com dificuldades' },
        { valor: 'nao', rotulo: 'Não' }, { valor: 'prefiro_nao_dizer', rotulo: 'Prefiro não informar' },
      ],
    },
  ],
};

const EXPERIENCIAS = {
  grupo: 'trauma',
  titulo: 'Eventos e experiências',
  icone: MessageCircle,
  opcional: true,
  perguntas: [
    {
      id: 'eventoTraumatico', tipo: 'escolha', rotulo: 'Passou por algum evento traumático ou muito estressante?',
      opcoes: [{ valor: 'sim', rotulo: 'Sim' }, { valor: 'nao', rotulo: 'Não' }, { valor: 'prefiro_nao_dizer', rotulo: 'Prefiro não informar agora' }],
      detalhe: {
        id: 'eventoTraumaticoDetalhe', tipo: 'textoLongo', larga: true, rotulo: 'Se quiser compartilhar, descreva brevemente',
        exemplo: 'Apenas o que você se sentir confortável em compartilhar',
      },
    },
  ],
};

const OBJETIVOS = {
  grupo: 'objetivos',
  titulo: 'Objetivos com a terapia',
  icone: Target,
  opcional: true,
  perguntas: [
    {
      id: 'objetivos', tipo: 'textoLongo', larga: true, rotulo: 'O que você espera alcançar com o acompanhamento psicológico?',
      exemplo: 'Ex: Reduzir a ansiedade, melhorar relacionamentos, me conhecer melhor...',
    },
    { id: 'expectativasTerapia', tipo: 'textoLongo', larga: true, rotulo: 'Tem alguma expectativa específica sobre a terapia?' },
  ],
};

export const PSICOLOGIA = {
  tipoFormulario: 'psicologia',
  tipoProfissional: 'psicologo',
  tipoAtendimento: 'psicologia',
  convite: 'Responda só o que quiser. O que preferir, conte na consulta.',
  rotuloDoAnexo: 'Anexar exame ou laudo recente (opcional)',
  secoes: [
    MOTIVO, TERAPIA_ANTERIOR, saudeGeralCom('medicamentos'),
    DIAGNOSTICO, PSIQUIATRIA, SAUDE_EMOCIONAL, CONTEXTO, EXPERIENCIAS, OBJETIVOS, recadoPara('o psicólogo'),
  ],
};
