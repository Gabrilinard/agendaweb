// Os mesmos tipos que a API aceita, em constants/documentos.js.
export const TIPOS_DE_EXAME = [
  { valor: 'hemograma', rotulo: 'Hemograma' },
  { valor: 'glicemia', rotulo: 'Glicemia (açúcar no sangue)' },
  { valor: 'inr', rotulo: 'INR (coagulação do sangue)' },
  { valor: 'colesterol', rotulo: 'Colesterol' },
  { valor: 'urina', rotulo: 'Urina' },
  { valor: 'raio_x', rotulo: 'Raio-X' },
  { valor: 'ultrassom', rotulo: 'Ultrassom' },
  { valor: 'tomografia_ressonancia', rotulo: 'Tomografia ou ressonância' },
  { valor: 'eletrocardiograma', rotulo: 'Eletrocardiograma' },
  { valor: 'laudo', rotulo: 'Laudo ou relatório' },
  { valor: 'receita', rotulo: 'Receita' },
  { valor: 'outro', rotulo: 'Outro' },
];
export const TAMANHO_DO_NOME = 80;

export const nomeDoExame = ({ tipo, descricao }) => (
  tipo === 'outro' && descricao ? descricao : TIPOS_DE_EXAME.find(({ valor }) => valor === tipo)?.rotulo || tipo
);

// Do mais novo para o mais antigo.
export const ordenarExames = (exames) => [...exames].sort((a, b) => b.dataExame.localeCompare(a.dataExame) || b.id - a.id);

// Junta os repetidos, como o INR de cada mês, sem mudar a ordem por data.
export const agruparExames = (exames) => {
  const grupos = new Map();
  ordenarExames(exames).forEach((exame) => {
    const nome = nomeDoExame(exame);
    const chave = nome.trim().toLowerCase();
    if (!grupos.has(chave)) grupos.set(chave, { nome, exames: [] });
    grupos.get(chave).exames.push(exame);
  });
  return [...grupos.values()];
};

export const erroNoExame = ({ tipo, descricao, dataExame, arquivo }, hoje) => {
  if (!arquivo) return 'Escolha o arquivo do exame.';
  if (!tipo) return 'Escolha o tipo do exame.';
  if (tipo === 'outro' && !descricao.trim()) return 'Diga qual é o exame.';
  if (!dataExame) return 'Informe a data do exame.';
  if (dataExame > hoje) return 'A data do exame não pode ser no futuro.';
  return null;
};
