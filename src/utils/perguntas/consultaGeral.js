import { Brain, Building2, FileText, Heart, Stethoscope } from 'lucide-react';

// Perguntas que o médico, a fisioterapia e a fonoaudiologia têm em comum.
export const MOTIVO_DA_CONSULTA = {
  grupo: 'geral',
  titulo: 'Motivo da consulta',
  icone: Stethoscope,
  perguntas: [
    { id: 'motivoPrincipal', tipo: 'textoLongo', larga: true, obrigatoria: true, rotulo: 'Qual o principal motivo da consulta?', erro: 'o principal motivo da consulta' },
    { id: 'sintomas', tipo: 'textoLongo', larga: true, obrigatoria: true, rotulo: 'Quais sintomas você está sentindo?', erro: 'os sintomas que está sentindo' },
    {
      id: 'inicioSintomas', tipo: 'texto', obrigatoria: true, rotulo: 'Há quanto tempo os sintomas começaram?', erro: 'há quanto tempo os sintomas começaram',
      exemplo: 'Ex: 2 dias, 1 semana, 3 meses',
    },
    {
      id: 'intensidade', tipo: 'escolha', obrigatoria: true, rotulo: 'Intensidade', erro: 'a intensidade',
      opcoes: [{ valor: 'leve', rotulo: 'Leve' }, { valor: 'moderada', rotulo: 'Moderada' }, { valor: 'grave', rotulo: 'Grave' }],
    },
    {
      id: 'outrosSintomas', tipo: 'varias', rotulo: 'Está sentindo mais alguma coisa? (opcional)',
      opcoes: ['Febre', 'Tontura', 'Falta de ar', 'Náusea', 'Dor persistente'],
    },
  ],
};

const BOA_REGULAR_RUIM = [{ valor: 'boa', rotulo: 'Boa' }, { valor: 'regular', rotulo: 'Regular' }, { valor: 'ruim', rotulo: 'Ruim' }];

const HISTORICO = {
  grupo: 'historicoSaude',
  titulo: 'Histórico de saúde',
  icone: Building2,
  opcional: true,
  perguntas: [{ id: 'internacao', tipo: 'simNao', rotulo: 'Já foi internado?' }],
};

const HABITOS = {
  grupo: 'habitosVida',
  titulo: 'Hábitos de vida',
  icone: Heart,
  opcional: true,
  perguntas: [
    { id: 'alimentacao', tipo: 'escolha', rotulo: 'Alimentação', opcoes: BOA_REGULAR_RUIM },
    { id: 'atividadeFisicaFrequencia', tipo: 'texto', rotulo: 'Atividade física: quantas vezes por semana?', exemplo: 'Ex: 3x por semana' },
    { id: 'sono', tipo: 'escolha', rotulo: 'Qualidade do sono', opcoes: BOA_REGULAR_RUIM },
    { id: 'suplementos', tipo: 'texto', rotulo: 'Usa suplementos? Quais?' },
  ],
};

const SAUDE_EMOCIONAL = {
  grupo: 'saudeEmocional',
  titulo: 'Saúde emocional',
  icone: Brain,
  opcional: true,
  perguntas: [
    {
      id: 'estresse', tipo: 'escolha', rotulo: 'Nível de estresse',
      opcoes: [{ valor: 'baixo', rotulo: 'Baixo' }, { valor: 'medio', rotulo: 'Médio' }, { valor: 'alto', rotulo: 'Alto' }],
    },
    { id: 'ansiedadeDepressao', tipo: 'simNao', rotulo: 'Ansiedade ou depressão diagnosticada?' },
    { id: 'acompanhamentoPsicologico', tipo: 'simNao', rotulo: 'Faz acompanhamento psicológico?' },
  ],
};

export const COMPLEMENTO_GERAL = [HISTORICO, HABITOS, SAUDE_EMOCIONAL];

export const recadoPara = (profissional) => ({
  grupo: 'recado',
  titulo: 'Observações',
  icone: FileText,
  opcional: true,
  perguntas: [{ id: 'observacoes', tipo: 'textoLongo', larga: true, rotulo: `Quer contar mais alguma coisa para ${profissional}?` }],
});
