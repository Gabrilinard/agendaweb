import { formatarDataBrasil, formatarDataExibicao } from './formatters';

// Períodos no formato da API: [{ inicio: '2027-01-10', fim: '2027-01-20' }], com os dois dias incluídos.
export const periodoFechadoEm = (data, periodos = []) => {
  const dia = formatarDataBrasil(data);
  return periodos.find(({ inicio, fim }) => inicio <= dia && dia <= fim) || null;
};

export const descreverPeriodo = ({ inicio, fim }) => (
  inicio === fim ? `em ${formatarDataExibicao(inicio)}` : `de ${formatarDataExibicao(inicio)} a ${formatarDataExibicao(fim)}`
);
