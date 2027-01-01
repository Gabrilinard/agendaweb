// Não são mais feitas, mas os formulários já enviados continuam mostrando o nome delas.
export const PERGUNTAS_ANTIGAS = [
  {
    grupo: 'historicoSaude',
    perguntas: [
      {
        id: 'doencaDiagnosticada', tipo: 'simNao', rotulo: 'Possui alguma doença diagnosticada?',
        detalhe: { id: 'doencaQual', rotulo: 'Qual doença?' },
      },
      { id: 'cirurgias', rotulo: 'Cirurgias já realizadas' },
      { id: 'historicoFamiliar', rotulo: 'Doenças na família' },
    ],
  },
  {
    grupo: 'medicamentosAlergias',
    perguntas: [
      {
        id: 'usaMedicamento', tipo: 'simNao', rotulo: 'Usa algum medicamento?',
        detalhe: { id: 'medicamentosDetalhe', rotulo: 'Quais medicamentos?' },
      },
      { id: 'suplementos', rotulo: 'Usa suplementos?' },
      {
        id: 'alergiaMedicamento', tipo: 'simNao', rotulo: 'Tem alergia a medicamentos?',
        detalhe: { id: 'alergiaMedicamentoDetalhe', rotulo: 'Alergia a quê?' },
      },
    ],
  },
  { grupo: 'habitosVida', perguntas: [{ id: 'alcool', tipo: 'simNao', rotulo: 'Consumo de álcool' }, { id: 'fuma', tipo: 'simNao', rotulo: 'Fuma?' }] },
  {
    grupo: 'odontologia',
    perguntas: [
      {
        id: 'anticoagulantes', tipo: 'simNao', rotulo: 'Uso de medicamentos anticoagulantes',
        detalhe: { id: 'anticoagulantesDetalhe', rotulo: 'Quais anticoagulantes?' },
      },
      { id: 'problemasCardiacos', tipo: 'simNao', rotulo: 'Problemas cardíacos' },
    ],
  },
  { grupo: 'especifico', perguntas: [{ id: 'queixaPrincipal', rotulo: 'Queixa principal' }, { id: 'doencasCronicas', rotulo: 'Histórico de doenças crônicas' }] },
  { grupo: 'nutricao', perguntas: [{ id: 'problemasMetabolicos', rotulo: 'Problemas como diabetes, colesterol alto' }] },
];
