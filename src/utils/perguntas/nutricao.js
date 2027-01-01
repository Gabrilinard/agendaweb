import { Activity, Scale, Utensils } from 'lucide-react';
import { recadoPara } from './consultaGeral';
import { FAMILIA_E_HABITOS, saudeGeralCom } from './saudeGeral';

const grupo = 'nutricao';

const entre = (minimo, maximo) => (valor) => Number(valor) >= minimo && Number(valor) <= maximo;

const OBJETIVO = {
  grupo,
  titulo: 'Objetivo',
  icone: Scale,
  perguntas: [
    {
      id: 'objetivo', tipo: 'textoLongo', larga: true, obrigatoria: true, rotulo: 'Qual seu objetivo?', erro: 'seu objetivo',
      exemplo: 'Emagrecimento, ganho de massa, saúde, etc.',
    },
    {
      id: 'pesoAtual', tipo: 'numero', min: 1, max: 300, passo: 0.1, obrigatoria: true, rotulo: 'Peso atual, em kg', erro: 'seu peso atual',
      exemplo: 'Ex: 68.5', valida: entre(1, 300), erroInvalida: 'Informe um peso válido, entre 1 e 300 kg.',
    },
    {
      id: 'altura', tipo: 'numero', min: 30, max: 300, passo: 0.1, obrigatoria: true, rotulo: 'Altura, em cm', erro: 'sua altura',
      exemplo: 'Ex: 170', valida: entre(30, 300), erroInvalida: 'Informe uma altura válida, entre 30 e 300 cm.',
    },
    {
      id: 'restricoes', tipo: 'texto', larga: true, obrigatoria: true, rotulo: 'Restrições alimentares', erro: 'suas restrições alimentares',
      exemplo: "Lactose, glúten, etc. Se não houver, informe 'nenhuma'.",
    },
  ],
};

const ALIMENTACAO = {
  grupo,
  titulo: 'Alimentação',
  icone: Utensils,
  opcional: true,
  perguntas: [
    { id: 'refeicoesPorDia', tipo: 'escolha', rotulo: 'Quantas refeições faz por dia?', opcoes: ['1', '2', '3', '4', '5', { valor: '6_ou_mais', rotulo: '6 ou mais' }] },
    {
      id: 'aguaDiaria', tipo: 'escolha', rotulo: 'Consumo de água diário',
      opcoes: [
        { valor: 'menos_1l', rotulo: 'Menos de 1L' }, { valor: '1_2l', rotulo: '1–2L' },
        { valor: '2_3l', rotulo: '2–3L' }, { valor: 'mais_3l', rotulo: 'Mais de 3L' },
      ],
    },
    { id: 'preferenciasAversoes', tipo: 'textoLongo', larga: true, rotulo: 'Preferências ou aversões alimentares' },
    { id: 'horariosRefeicoes', tipo: 'textoLongo', larga: true, rotulo: 'Horários de refeições' },
    { id: 'suplementos', tipo: 'texto', larga: true, rotulo: 'Uso de suplementos' },
  ],
};

const ESTILO_DE_VIDA = {
  grupo,
  titulo: 'Estilo de vida',
  icone: Activity,
  opcional: true,
  perguntas: [
    {
      id: 'atividadeFisica', tipo: 'escolha', rotulo: 'Prática de atividade física',
      opcoes: [
        { valor: 'nao', rotulo: 'Não pratico' }, { valor: '1_2', rotulo: '1–2x por semana' },
        { valor: '3_4', rotulo: '3–4x por semana' }, { valor: '5_ou_mais', rotulo: '5x ou mais' },
      ],
    },
    {
      id: 'rotinaTrabalho', tipo: 'escolha', rotulo: 'Rotina de trabalho',
      opcoes: [{ valor: 'sedentario', rotulo: 'Sedentário' }, { valor: 'misto', rotulo: 'Misto' }, { valor: 'ativo', rotulo: 'Ativo' }],
    },
  ],
};

export const NUTRICAO = {
  tipoFormulario: 'nutricionista',
  mensagem: 'Formulário de nutrição enviado com sucesso!',
  secoes: [
    OBJETIVO, saudeGeralCom('comorbidades', 'outraComorbidade', 'cirurgias', 'medicamentos', 'alergias', 'gestacao'),
    ALIMENTACAO, ESTILO_DE_VIDA, FAMILIA_E_HABITOS, recadoPara('o nutricionista'),
  ],
};
