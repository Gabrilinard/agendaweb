import { HeartPulse, Leaf, UserRound } from 'lucide-react';

export const NENHUMA = 'Nenhuma';

const DIAS_NO_ANO = 365.25;
const DIA_MS = 24 * 60 * 60 * 1000;

// Serve para datas de nascimento e de consultas antigas: nada no futuro nem há mais de 120 anos.
export const dataPassadaValida = (dia) => {
  const idade = (Date.now() - new Date(`${dia}T00:00:00`).getTime()) / DIA_MS / DIAS_NO_ANO;
  return idade >= 0 && idade <= 120;
};

// As respostas destas duas seções podem ser guardadas no perfil de saúde, para não digitar de novo.
// Pergunta nova aqui também entra em src/constants/perfilSaude.js, na API.
export const SAUDE_GERAL = {
  grupo: 'saudeGeral',
  titulo: 'Sua saúde',
  icone: HeartPulse,
  doPerfil: true,
  perguntas: [
    {
      id: 'comorbidades', tipo: 'varias', obrigatoria: true, rotulo: 'Doenças ou condições de saúde', erro: 'se tem alguma doença ou condição de saúde',
      opcoes: [
        'Diabetes', 'Pressão alta', 'Colesterol alto', 'Problema no coração', 'Asma ou bronquite', 'Problema de coagulação', 'Doença nos rins', 'Doença no fígado ou hepatite',
        'Osteoporose', 'Epilepsia', 'Câncer (agora ou antes)', NENHUMA,
      ],
    },
    { id: 'outraComorbidade', tipo: 'texto', larga: true, rotulo: 'Outra doença ou condição (opcional)' },
    {
      id: 'proteses', tipo: 'varias', obrigatoria: true, rotulo: 'Próteses ou implantes', erro: 'se tem alguma prótese ou implante',
      opcoes: ['Válvula no coração', 'Marca-passo', 'Quadril, joelho ou outra articulação', 'Dentadura ou implante dentário', 'Outra', NENHUMA],
    },
    {
      id: 'cirurgias', tipo: 'simNao', obrigatoria: true, rotulo: 'Já fez alguma cirurgia?', erro: 'se já fez alguma cirurgia',
      detalhe: { id: 'cirurgiasDetalhe', rotulo: 'Quais cirurgias e quando?', erro: 'quais cirurgias já fez' },
    },
    {
      id: 'medicamentos', tipo: 'simNao', obrigatoria: true, rotulo: 'Toma algum remédio todos os dias?', erro: 'se toma algum remédio todos os dias',
      detalhe: { id: 'medicamentosDetalhe', rotulo: 'Quais remédios?', erro: 'quais remédios toma' },
    },
    {
      id: 'anticoagulantes', tipo: 'simNao', obrigatoria: true, rotulo: 'Usa remédio para afinar o sangue (anticoagulante)?', erro: 'se usa remédio para afinar o sangue',
      detalhe: { id: 'anticoagulantesDetalhe', rotulo: 'Qual anticoagulante?', erro: 'qual anticoagulante usa' },
    },
    {
      id: 'alergias', tipo: 'simNao', obrigatoria: true, rotulo: 'Tem alergia a remédio, látex, alimento ou outra coisa?', erro: 'se tem alguma alergia',
      detalhe: { id: 'alergiasDetalhe', rotulo: 'Alergia a quê?', erro: 'a que tem alergia' },
    },
    {
      id: 'gestacao', tipo: 'escolha', obrigatoria: true, rotulo: 'Está grávida?', erro: 'se está grávida',
      opcoes: [
        { valor: 'nao_se_aplica', rotulo: 'Não se aplica a mim' }, { valor: 'nao', rotulo: 'Não' },
        { valor: 'sim', rotulo: 'Sim' }, { valor: 'talvez', rotulo: 'Talvez, ainda não sei' },
      ],
      detalhe: { id: 'gestacaoDetalhe', rotulo: 'De quantas semanas? (opcional)' },
    },
  ],
};

// Cada profissional recebe só o que a área dele precisa.
export const saudeGeralCom = (...ids) => ({
  ...SAUDE_GERAL,
  perguntas: SAUDE_GERAL.perguntas.filter(({ id }) => ids.includes(id)),
});

export const FAMILIA_E_HABITOS = {
  grupo: 'familiaEHabitos',
  titulo: 'Família e hábitos',
  icone: Leaf,
  opcional: true,
  doPerfil: true,
  perguntas: [
    {
      id: 'historicoFamiliar', tipo: 'varias', rotulo: 'Doenças na família (pais, irmãos ou avós)',
      opcoes: ['Diabetes', 'Pressão alta', 'Doença do coração', 'Câncer', 'Doença na gengiva ou perda de dentes', NENHUMA],
    },
    { id: 'fumo', tipo: 'escolha', rotulo: 'Fuma?', opcoes: ['Nunca fumei', 'Parei de fumar', 'Fumo às vezes', 'Fumo todos os dias'] },
    { id: 'alcool', tipo: 'escolha', rotulo: 'Bebe álcool?', opcoes: ['Não bebo', 'Às vezes', 'Toda semana', 'Todos os dias'] },
    { id: 'acucar', tipo: 'escolha', rotulo: 'Come doces ou toma refrigerante?', opcoes: ['Quase nunca', 'Algumas vezes por semana', 'Todos os dias'] },
  ],
};

export const PERGUNTAS_DO_PERFIL = [SAUDE_GERAL, FAMILIA_E_HABITOS];

export const SOBRE_VOCE = {
  grupo: 'sobreVoce',
  titulo: 'Sobre você',
  icone: UserRound,
  opcional: true,
  perguntas: [
    {
      id: 'nascimento', tipo: 'data', rotulo: 'Data de nascimento',
      valida: dataPassadaValida, erroInvalida: 'Informe uma data de nascimento válida.',
    },
    {
      id: 'escolaridade', tipo: 'escolha', rotulo: 'Escolaridade',
      opcoes: ['Não estudei', 'Ensino fundamental', 'Ensino médio', 'Ensino superior', 'Pós-graduação', 'Prefiro não informar'],
    },
    { id: 'ocupacao', tipo: 'texto', rotulo: 'Com o que trabalha?' },
    { id: 'cidade', tipo: 'texto', rotulo: 'Cidade onde mora' },
  ],
};
